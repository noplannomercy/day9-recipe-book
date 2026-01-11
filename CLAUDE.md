# Recipe Book - Implementation Guide

## Project Status
✅ **PRODUCTION READY** - All 6 phases completed, fully tested, TypeScript clean

## Tech Stack (Actual)
- **Next.js**: 16.1.1 (Turbopack) - App Router
- **TypeScript**: Strict mode, zero errors
- **Database**: PostgreSQL (Docker) with Drizzle ORM
- **UI**: shadcn/ui + Tailwind CSS
- **Node.js**: v22.15.0

## Quick Start
```bash
npm run dev                 # Dev server: http://localhost:3000
npx drizzle-kit studio      # Database GUI: https://local.drizzle.studio
npx tsc --noEmit           # TypeScript check
```

## Database Connection
```env
DATABASE_URL=postgresql://budget:budget123@localhost:5432/recipe_book
```

## Project Architecture

### Folder Structure (Implemented)
```
app/
├── actions/
│   ├── recipes.ts          # 6 CRUD functions (createRecipe, getRecipes, etc.)
│   └── stats.ts            # Statistics (not yet used)
├── components/             # 11 components total
│   ├── header.tsx          # Client: App header with "+ 새 레시피"
│   ├── filter-bar.tsx      # Client: Search + filters with URL state
│   ├── recipe-form.tsx     # Client: Dynamic form with validation
│   ├── recipe-list.tsx     # Server: Fetches recipes
│   ├── recipe-list-client.tsx  # Client: Edit state management
│   ├── recipe-card.tsx     # Client: Card with favorite/edit/delete
│   ├── recipe-detail.tsx   # Server: Full recipe display
│   ├── ingredient-list.tsx # Server: Ordered ingredients
│   └── instruction-list.tsx # Server: Numbered steps
├── recipes/[id]/
│   ├── page.tsx           # Dynamic route for recipe detail
│   └── not-found.tsx      # 404 page
└── page.tsx               # Home page with filters + list

lib/
├── db/
│   ├── schema.ts          # 3 tables, 6 indexes
│   └── index.ts           # Connection pooling (max: 10)
├── constants.ts           # CATEGORIES, DIFFICULTIES, TIME_RANGES
└── utils.ts               # shadcn/ui cn() utility

types/
└── recipe.ts              # All TypeScript types + ActionResult<T>

components/ui/             # shadcn/ui components (10 components)

docs/
├── PRD.md                 # Product requirements
├── ARCHITECTURE.md        # System design
├── DATABASE.md            # Schema documentation
├── PHASE3-TESTS.md        # Form testing results
└── PHASE6-FINAL.md        # Final verification report

specs/
├── IMPLEMENTATION.md      # All phases completed (✅)
└── CLAUDE.md             # This file
```

## Database Schema (3 Tables)

### recipes
- id (uuid, PK), title, description, category (enum), difficulty (enum)
- prepTime, cookTime, servings, imageUrl, isFavorite
- createdAt, updatedAt
- **Indexes**: category, difficulty, isFavorite, createdAt DESC

### ingredients
- id (uuid, PK), recipeId (FK → CASCADE), name, amount, unit, order
- **Index**: recipeId

### instructions
- id (uuid, PK), recipeId (FK → CASCADE), description, step
- **Index**: recipeId

## Key Implementation Patterns

### 1. Server vs Client Components
**Server Components (Default):**
- `recipe-list.tsx` - Fetches recipes with filters
- `recipe-detail.tsx` - Fetches recipe by ID
- `ingredient-list.tsx`, `instruction-list.tsx` - Display only

**Client Components ('use client'):**
- `header.tsx` - Form dialog state
- `filter-bar.tsx` - URL state management with useRouter
- `recipe-form.tsx` - Form state + validation
- `recipe-list-client.tsx` - Edit state management
- `recipe-card.tsx` - Favorite/delete UI state

### 2. Server Actions Pattern
**File**: `app/actions/recipes.ts`

All functions return `ActionResult<T>`:
```typescript
type ActionResult<T = void> = {
  success: boolean
  error?: string
  data?: T
}
```

**Transaction Pattern** (createRecipe, updateRecipe):
```typescript
try {
  return await db.transaction(async (tx) => {
    // Multi-table operations
    const [recipe] = await tx.insert(recipes).values(...).returning()
    await tx.insert(ingredients).values(...)
    await tx.insert(instructions).values(...)
    return { success: true, data: recipe }
  })
} catch (error) {
  return { success: false, error: 'Error message' }
}
```

**Always**: Call `revalidatePath('/')` after mutations

### 3. Dynamic Form Fields Pattern
**File**: `app/components/recipe-form.tsx`

```typescript
// State
const [ingredients, setIngredients] = useState<IngredientField[]>([...])
const [isSubmitting, setIsSubmitting] = useState(false)

// Handlers
const addIngredient = () => setIngredients([...ingredients, { name: '', amount: '', unit: '' }])
const removeIngredient = (index: number) => setIngredients(ingredients.filter((_, i) => i !== index))
const updateIngredient = (index: number, field: string, value: string) => {
  const updated = [...ingredients]
  updated[index][field] = value
  setIngredients(updated)
}

// Submit with filtering
const handleSubmit = async () => {
  if (isSubmitting) return  // Prevent duplicates
  setIsSubmitting(true)

  const cleanedIngredients = ingredients.filter(ing => ing.name && ing.amount)
  const result = await createRecipe({ ...data, ingredients: cleanedIngredients })

  setIsSubmitting(false)
}
```

### 4. URL State Management Pattern
**File**: `app/components/filter-bar.tsx`

```typescript
const router = useRouter()
const searchParams = useSearchParams()

// Read from URL
const [search, setSearch] = useState(searchParams.get('search') || '')

// Debounced update (300ms)
useEffect(() => {
  const timer = setTimeout(() => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    router.push(params.toString() ? `/?${params}` : '/', { scroll: false })
  }, 300)
  return () => clearTimeout(timer)
}, [search])
```

**Server reads URL params**:
```typescript
// app/page.tsx
export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams
  const filters: FilterState = {
    search: params.search as string,
    category: params.category as Category,
    // ...
  }
  return <RecipeList filters={filters} />
}
```

### 5. Filtering with EXISTS Subquery
**File**: `app/actions/recipes.ts`

```typescript
// Search by ingredient name
if (filters?.search) {
  const ingredientMatch = exists(
    db.select().from(ingredients)
      .where(and(
        eq(ingredients.recipeId, recipes.id),
        ilike(ingredients.name, `%${search}%`)
      ))
  )
  conditions.push(or(
    ilike(recipes.title, `%${search}%`),
    ingredientMatch
  ))
}
```

### 6. Edit Flow Pattern
**RecipeCard → RecipeListClient → RecipeForm**

```typescript
// recipe-card.tsx (Client)
<Button onClick={() => onEdit?.(recipe.id)}>수정</Button>

// recipe-list-client.tsx (Client)
const handleEdit = async (recipeId: string) => {
  const recipe = await getRecipeById(recipeId)  // Fetch full data
  setEditingRecipe(recipe)
  setFormOpen(true)
}

// recipe-form.tsx (Client)
<RecipeForm recipe={editingRecipe} open={formOpen} />
// Pre-fills all fields from recipe prop
```

## Critical Implementation Rules

### DO's ✅
1. **Transactions**: Use for multi-table operations (create/update)
2. **CASCADE**: Set on all foreign keys for automatic cleanup
3. **Empty Filtering**: Always filter empty items before insert
4. **Duplicate Prevention**: Use `isSubmitting` state + `disabled` prop
5. **URL State**: Store filters in URL for shareability
6. **Debounce**: 300ms for all filter changes
7. **Error Handling**: Wrap actions in try-catch, return ActionResult
8. **Validation**: Client-side before submission
9. **Order Fields**: Use `order` for ingredients, `step` for instructions
10. **revalidatePath**: Call after mutations

### DON'Ts ❌
1. ❌ Query database in Client Components
2. ❌ Forget 'use server' in actions
3. ❌ Skip transactions for multi-table ops
4. ❌ Hardcode enums (use constants.ts)
5. ❌ Use `any` type
6. ❌ Skip empty item filtering
7. ❌ Forget CASCADE on foreign keys
8. ❌ Skip duplicate submission prevention
9. ❌ Use `scroll: true` when updating URL
10. ❌ Query ingredients/instructions without ORDER BY

## Testing Guide

### Manual Testing
1. **CRUD**: Create, edit, delete recipes
2. **Search**: Type in search box, verify debounce
3. **Filters**: Test each filter independently and combined
4. **Validation**: Try empty fields, invalid data
5. **Responsive**: Test on 320px, 768px, 1024px+
6. **URL**: Copy URL with filters, open in new tab

### Database Verification (Drizzle Studio)
```bash
npx drizzle-kit studio
```
1. Check CASCADE: Delete recipe → ingredients/instructions gone
2. Check order fields: ingredients.order (0,1,2...), instructions.step (1,2,3...)
3. Check updatedAt: Updates on edit
4. Check no orphans: No ingredients/instructions without recipes

### TypeScript Check
```bash
npx tsc --noEmit  # Should be clean (0 errors)
```

## Performance Optimizations

1. **Connection Pooling**: max 10 connections (lib/db/index.ts)
2. **Indexes**: 6 indexes on frequently queried columns
3. **Debounce**: 300ms on filter changes
4. **No N+1**: Single query for list, 3 queries for detail (acceptable)
5. **Suspense**: Loading states with skeletons
6. **Image Optimization**: Next.js Image with onError fallback

## Common Issues & Solutions

### Issue: Image 404 errors
**Solution**: Expected with test data. Fallback to category icons works.

### Issue: Hydration warning
**Solution**: Browser extension (Testim). Disable or ignore (doesn't affect functionality).

### Issue: Port 3000 in use
**Solution**: Server auto-switches to 3001. Check output for actual port.

### Issue: revalidatePath error in tests
**Solution**: Expected outside Next.js runtime. Test in browser instead.

## File Size Reference
- **Components**: ~2,100 lines total
- **Largest Component**: recipe-form.tsx (451 lines)
- **Server Actions**: recipes.ts (300 lines)
- **Database Schema**: schema.ts (150 lines)
- **Total Project**: ~2,600 lines of code

## Development Timeline
- Phase 1 (Database): 20 min
- Phase 2 (Actions): 30 min
- Phase 3 (Form): 25 min
- Phase 4 (Display): 25 min
- Phase 5 (Filters): 20 min
- Phase 6 (Polish): 15 min
- **Total**: 135 minutes (~2h 15min)

## Success Criteria (All Met ✅)
- [x] CRUD operations with transactions
- [x] Search by title/description/ingredients
- [x] 5 filters with URL state
- [x] Responsive design (mobile/tablet/desktop)
- [x] Form validation with error messages
- [x] Duplicate submission prevention
- [x] Empty state handling
- [x] Loading states (Suspense + isSubmitting)
- [x] TypeScript strict mode (0 errors)
- [x] Performance optimized (indexes, debounce, pooling)

## Next Steps (If Extending)
1. **Pagination**: Add limit/offset to getRecipes
2. **Image Upload**: Replace URL input with file upload
3. **Tags**: Add many-to-many tags table
4. **User Auth**: Add user_id to recipes table
5. **Recipe Stats**: Use stats.ts actions
6. **Optimistic UI**: Add for create/delete
7. **Real-time**: WebSocket for live updates
8. **Export**: PDF/print recipes

## Resources
- **Documentation**: docs/ folder (5 files)
- **Test Results**: docs/PHASE3-TESTS.md, docs/PHASE6-FINAL.md
- **Implementation Plan**: specs/IMPLEMENTATION.md (all tasks ✅)
- **Git History**: 9 commits documenting all phases

---

**Last Updated**: 2026-01-11
**Status**: Production Ready ✅
**TypeScript**: Clean (0 errors)
**All Tests**: Passed ✅
