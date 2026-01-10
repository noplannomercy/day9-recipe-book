# Recipe Book - Product Requirements Document

## Project Overview

**Name:** Recipe Book  
**Type:** Recipe Management App  
**Target:** Home cooks, food enthusiasts  
**Timeline:** Day 9 (60-75 minutes)  
**Level:** 2 (Medium)

---

## Tech Stack

**Framework & Language:**
- Next.js 14 (App Router)
- TypeScript
- React Server Components

**Database:**
- PostgreSQL (Docker, shared)
- Drizzle ORM

**UI:**
- shadcn/ui (button, input, select, card, dialog, textarea, badge)
- Tailwind CSS

**Structure:**
```
app/
├── actions/
│   ├── recipes.ts          (CRUD)
│   └── stats.ts           (통계)
├── components/
│   ├── recipe-form.tsx
│   ├── recipe-list.tsx
│   ├── recipe-card.tsx
│   ├── recipe-detail.tsx
│   ├── ingredient-list.tsx
│   └── filter-bar.tsx
├── lib/
│   ├── db/
│   │   ├── index.ts       (Drizzle client)
│   │   └── schema.ts      (DB schema)
│   ├── constants.ts       (categories, difficulties)
│   └── utils.ts
└── page.tsx

drizzle/
└── migrations/
```

---

## Features

### 1. Recipe Management

**Create/Edit Recipe:**
```
Title: Text (required)
Description: Text (optional)
Category: Select (한식/양식/중식/일식/디저트/기타)
Difficulty: Select (쉬움/보통/어려움)
Prep Time: Number (minutes)
Cook Time: Number (minutes)
Servings: Number
Image URL: Text (optional)
Ingredients: Array of {name, amount, unit}
Instructions: Array of {step, description}
Favorite: Boolean
```

**Recipe List:**
- Grid/List view
- Show: title, image, category, difficulty, time
- Edit/Delete actions
- Filter and search

**Categories:**
```
🍜 한식 (Korean)
🍝 양식 (Western)
🥟 중식 (Chinese)
🍱 일식 (Japanese)
🍰 디저트 (Dessert)
🔪 기타 (Other)
```

**Difficulty Levels:**
```
⭐ 쉬움 (Easy)
⭐⭐ 보통 (Medium)
⭐⭐⭐ 어려움 (Hard)
```

### 2. Recipe Detail View

**Display:**
```
┌─────────────────────────────────────┐
│ [Image]                             │
│                                     │
│ 김치찌개                            │
│ 🍜 한식 · ⭐⭐ 보통                 │
│ ⏱️ 준비 15분 · 조리 30분 · 2인분   │
│                                     │
│ [재료]                              │
│ - 김치 300g                         │
│ - 돼지고기 200g                     │
│ - 두부 1/2모                        │
│                                     │
│ [조리법]                            │
│ 1. 김치를 먹기 좋게 썬다            │
│ 2. 돼지고기를 볶는다                │
│ 3. 물을 넣고 끓인다                 │
│                                     │
│ [⭐ 즐겨찾기] [✏️ 수정] [🗑️ 삭제]  │
└─────────────────────────────────────┘
```

### 3. Search & Filter

**Search:**
- Full-text search (title, description, ingredients)
- Real-time filtering

**Filter:**
```
Category: All / 한식 / 양식 / 중식 / 일식 / 디저트 / 기타
Difficulty: All / 쉬움 / 보통 / 어려움
Time: All / < 30min / 30-60min / > 60min
Favorites: Show all / Favorites only
```

### 4. Statistics

**Dashboard:**
```
Total Recipes: 50
By Category: 한식 20, 양식 15, ...
By Difficulty: 쉬움 25, 보통 15, 어려움 10
Favorites: 12
Average Cook Time: 45분
```

---

## Database Schema (Drizzle)

```typescript
// lib/db/schema.ts
import { pgTable, text, integer, boolean, timestamp, uuid, pgEnum } from 'drizzle-orm/pg-core'

export const categoryEnum = pgEnum('category', [
  'korean', 'western', 'chinese', 'japanese', 'dessert', 'other'
])

export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard'])

export const recipes = pgTable('recipes', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  category: categoryEnum('category').notNull(),
  difficulty: difficultyEnum('difficulty').notNull(),
  prepTime: integer('prep_time').notNull(), // minutes
  cookTime: integer('cook_time').notNull(), // minutes
  servings: integer('servings').notNull(),
  imageUrl: text('image_url'),
  isFavorite: boolean('is_favorite').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const ingredients = pgTable('ingredients', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipeId: uuid('recipe_id').references(() => recipes.id, { onDelete: 'cascade' }).notNull(),
  name: text('name').notNull(),
  amount: text('amount').notNull(),
  unit: text('unit'), // optional
  order: integer('order').notNull(), // display order
})

export const instructions = pgTable('instructions', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipeId: uuid('recipe_id').references(() => recipes.id, { onDelete: 'cascade' }).notNull(),
  step: integer('step').notNull(),
  description: text('description').notNull(),
})

export type Recipe = typeof recipes.$inferSelect
export type NewRecipe = typeof recipes.$inferInsert
export type Ingredient = typeof ingredients.$inferSelect
export type NewIngredient = typeof ingredients.$inferInsert
export type Instruction = typeof instructions.$inferSelect
export type NewInstruction = typeof instructions.$inferInsert
```

**Indexes:**
```sql
CREATE INDEX idx_recipes_category ON recipes(category);
CREATE INDEX idx_recipes_difficulty ON recipes(difficulty);
CREATE INDEX idx_recipes_favorite ON recipes(is_favorite);
CREATE INDEX idx_recipes_created ON recipes(created_at DESC);
CREATE INDEX idx_ingredients_recipe ON ingredients(recipe_id);
CREATE INDEX idx_instructions_recipe ON instructions(recipe_id);
```

---

## TypeScript Types

```typescript
// types/recipe.ts
export type Category = 'korean' | 'western' | 'chinese' | 'japanese' | 'dessert' | 'other'
export type Difficulty = 'easy' | 'medium' | 'hard'

export type RecipeInput = {
  title: string
  description?: string
  category: Category
  difficulty: Difficulty
  prepTime: number
  cookTime: number
  servings: number
  imageUrl?: string
  ingredients: Array<{
    name: string
    amount: string
    unit?: string
  }>
  instructions: Array<{
    step: number
    description: string
  }>
}

export type RecipeWithDetails = Recipe & {
  ingredients: Ingredient[]
  instructions: Instruction[]
}

export type FilterState = {
  search?: string
  category?: Category | 'all'
  difficulty?: Difficulty | 'all'
  timeRange?: 'all' | 'under30' | '30to60' | 'over60'
  favoritesOnly?: boolean
}

export type RecipeStats = {
  total: number
  byCategory: Record<Category, number>
  byDifficulty: Record<Difficulty, number>
  favorites: number
  avgCookTime: number
}
```

---

## Server Actions

**File:** `app/actions/recipes.ts`

```typescript
'use server'

export async function createRecipe(data: RecipeInput) {
  // Begin transaction
  // Insert recipe
  // Insert ingredients
  // Insert instructions
  // Revalidate path
}

export async function getRecipes(filters: FilterState) {
  // Build query with filters
  // Join with ingredients count
  // Return recipes
}

export async function getRecipeById(id: string) {
  // Get recipe
  // Get ingredients (ordered)
  // Get instructions (ordered by step)
  // Return combined
}

export async function updateRecipe(id: string, data: RecipeInput) {
  // Begin transaction
  // Update recipe
  // Delete old ingredients/instructions
  // Insert new ones
  // Revalidate
}

export async function deleteRecipe(id: string) {
  // Delete recipe (cascade to ingredients/instructions)
  // Revalidate
}

export async function toggleFavorite(id: string) {
  // Get current state
  // Toggle
  // Revalidate
}
```

**File:** `app/actions/stats.ts`

```typescript
'use server'

export async function getRecipeStats() {
  // Count total
  // Group by category
  // Group by difficulty
  // Count favorites
  // Calculate average cook time
}
```

---

## Component Structure

### RecipeForm (Client Component)
```typescript
'use client'

export default function RecipeForm({ recipe }: Props) {
  // State: form data, ingredients[], instructions[]
  // Add/Remove ingredient/instruction
  // Form validation
  // Submit → Server Action
  // shadcn/ui: Dialog, Input, Textarea, Select, Button
}
```

### RecipeList (Server Component)
```typescript
export default async function RecipeList({ filters }: Props) {
  const recipes = await getRecipes(filters)
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {recipes.map(recipe => (
        <RecipeCard key={recipe.id} recipe={recipe} />
      ))}
    </div>
  )
}
```

### RecipeCard (Client Component)
```typescript
'use client'

export function RecipeCard({ recipe }: Props) {
  // Display: image, title, category badge, difficulty, time
  // Click → navigate to detail
  // Quick actions: favorite, edit, delete
}
```

### RecipeDetail (Server Component)
```typescript
export default async function RecipeDetail({ id }: Props) {
  const recipe = await getRecipeById(id)
  
  return (
    <>
      <RecipeHeader recipe={recipe} />
      <IngredientList ingredients={recipe.ingredients} />
      <InstructionList instructions={recipe.instructions} />
      <RecipeActions recipeId={id} />
    </>
  )
}
```

### FilterBar (Client Component)
```typescript
'use client'

export function FilterBar({ onChange }: Props) {
  // Search input
  // Category select
  // Difficulty select
  // Time range select
  // Favorites toggle
  // Update URL params
}
```

---

## Implementation Phases

### Phase 1: Database Setup (8 min)
- Create Drizzle schema (3 tables)
- Configure Drizzle
- Run migration
- Set up DB client
- Test with Drizzle Studio

### Phase 2: Server Actions (12 min)
- Recipe CRUD actions
- Transaction handling (create/update with ingredients/instructions)
- Filter/search logic
- Stats aggregation
- Error handling

### Phase 3: Recipe Form (15 min)
- Form component (Dialog)
- Dynamic ingredient fields
- Dynamic instruction fields
- Validation
- Submit handling

### Phase 4: Recipe Display (15 min)
- RecipeList component
- RecipeCard component
- RecipeDetail component
- IngredientList component
- InstructionList component

### Phase 5: Filtering & Search (10 min)
- FilterBar component
- Search implementation
- URL state management
- Filter logic

### Phase 6: Polish & Testing (10 min)
- Favorites toggle
- Responsive design
- Loading states
- Error handling
- Manual testing

---

## UI Layout

```
┌─────────────────────────────────────────────────────┐
│ Recipe Book                       [+ Add Recipe]    │
├─────────────────────────────────────────────────────┤
│                                                     │
│ 📊 총 50개 · 🌟 12개 즐겨찾기 · ⏱️ 평균 45분      │
│                                                     │
│ [Search...] [Category ▼] [Difficulty ▼] [⭐ Only]  │
│                                                     │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐              │
│ │ [Image] │ │ [Image] │ │ [Image] │              │
│ │         │ │         │ │         │              │
│ │김치찌개  │ │파스타   │ │마파두부  │              │
│ │🍜 한식  │ │🍝 양식  │ │🥟 중식  │              │
│ │⭐⭐ 보통│ │⭐ 쉬움  │ │⭐⭐⭐   │              │
│ │⏱️ 45분  │ │⏱️ 25분  │ │⏱️ 35분  │              │
│ │[⭐][✏️] │ │[☆][✏️] │ │[⭐][✏️] │              │
│ └─────────┘ └─────────┘ └─────────┘              │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## Critical Rules

**IMPORTANT:**
- Server Actions MUST have `'use server'`
- Client Components MUST have `'use client'`
- CASCADE delete for ingredients/instructions
- Drizzle transactions for create/update
- Order field MUST be maintained for ingredients/instructions

**YOU MUST:**
- Use TypeScript strict mode
- Validate all inputs (title not empty, times > 0)
- Handle Drizzle errors gracefully
- Revalidate after mutations
- Maintain order for ingredients/instructions
- Use transactions for multi-table operations

**NEVER:**
- Query DB in Client Components
- Use `any` type
- Forget CASCADE on foreign keys
- Skip order field for list items
- Hardcode categories/difficulties

**ALWAYS:**
- Use Drizzle's typed queries
- Show loading states
- Handle empty states (no recipes)
- Validate form inputs
- Use Drizzle Studio for debugging
- Order ingredients/instructions by order field

---

## Success Criteria

**Functional:**
- [ ] Add recipe with ingredients & instructions
- [ ] Edit recipe (all fields)
- [ ] Delete recipe (cascades)
- [ ] Search by title/description/ingredients
- [ ] Filter by category/difficulty/time
- [ ] Toggle favorites
- [ ] View recipe detail
- [ ] Data persists

**Non-Functional:**
- [ ] No TypeScript errors
- [ ] No console errors
- [ ] Responsive (mobile 320px+)
- [ ] Fast interactions (< 500ms)
- [ ] Drizzle Studio shows data correctly

**Database:**
- [ ] Migrations applied
- [ ] Indexes created
- [ ] CASCADE delete works
- [ ] Transactions work

---

## Testing Checklist

**Recipes:**
- [ ] Add recipe with 3 ingredients, 5 steps
- [ ] Edit recipe (change category, add ingredient)
- [ ] Delete recipe (verify cascade)
- [ ] Add recipe with no image
- [ ] Very long title/description

**Ingredients/Instructions:**
- [ ] Add 10+ ingredients
- [ ] Reorder ingredients
- [ ] Delete middle ingredient
- [ ] Add 15 steps
- [ ] Reorder steps

**Search:**
- [ ] Search by title
- [ ] Search by ingredient name
- [ ] No results
- [ ] Partial match

**Filters:**
- [ ] Filter by category
- [ ] Filter by difficulty
- [ ] Filter by time range
- [ ] Favorites only
- [ ] Combined filters

**Favorites:**
- [ ] Toggle favorite on/off
- [ ] Filter favorites only
- [ ] Favorites persist

**Edge Cases:**
- [ ] Empty title (should fail validation)
- [ ] Zero prep/cook time (should fail)
- [ ] Zero servings (should fail)
- [ ] No ingredients (should warn or fail)
- [ ] No instructions (should warn or fail)
- [ ] Duplicate recipe titles (allowed)

---

## Constants

```typescript
// lib/constants.ts
export const CATEGORIES = {
  korean: { label: '한식', icon: '🍜' },
  western: { label: '양식', icon: '🍝' },
  chinese: { label: '중식', icon: '🥟' },
  japanese: { label: '일식', icon: '🍱' },
  dessert: { label: '디저트', icon: '🍰' },
  other: { label: '기타', icon: '🔪' },
} as const

export const DIFFICULTIES = {
  easy: { label: '쉬움', stars: '⭐' },
  medium: { label: '보통', stars: '⭐⭐' },
  hard: { label: '어려움', stars: '⭐⭐⭐' },
} as const

export const TIME_RANGES = {
  all: '전체',
  under30: '30분 이내',
  '30to60': '30-60분',
  over60: '60분 이상',
} as const
```

---

## File Checklist

```
day9-recipe-book/
├── app/
│   ├── actions/
│   │   ├── recipes.ts              ✓
│   │   └── stats.ts               ✓
│   ├── components/
│   │   ├── recipe-form.tsx         ✓
│   │   ├── recipe-list.tsx         ✓
│   │   ├── recipe-card.tsx         ✓
│   │   ├── recipe-detail.tsx       ✓
│   │   ├── ingredient-list.tsx     ✓
│   │   └── filter-bar.tsx          ✓
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts            ✓
│   │   │   └── schema.ts           ✓
│   │   ├── constants.ts            ✓
│   │   └── utils.ts                ✓
│   ├── types/
│   │   └── recipe.ts               ✓
│   └── page.tsx                    ✓
├── drizzle/
│   └── migrations/                 ✓
├── docker-compose.yml              ✓
├── drizzle.config.ts               ✓
├── .env                            ✓
├── docs/
│   ├── PRD.md                      ✓
│   ├── ARCHITECTURE.md             ⏳
│   └── DATABASE.md                 ⏳
└── CLAUDE.md                       ⏳
```

---

**Target:** 60-75 minutes  
**Difficulty:** ⭐⭐☆☆☆ (Level 2)  
**Focus:** Drizzle transactions, multi-table relationships, dynamic forms

---

**Save to:** `docs/PRD.md`# Recipe Book - Product Requirements Document

## Project Overview

**Name:** Recipe Book  
**Type:** Recipe Management App  
**Target:** Home cooks, food enthusiasts  
**Timeline:** Day 9 (60-75 minutes)  
**Level:** 2 (Medium)

---

## Tech Stack

**Framework & Language:**
- Next.js 14 (App Router)
- TypeScript
- React Server Components

**Database:**
- PostgreSQL (Docker, shared)
- Drizzle ORM

**UI:**
- shadcn/ui (button, input, select, card, dialog, textarea, badge)
- Tailwind CSS

**Structure:**
```
app/
├── actions/
│   ├── recipes.ts          (CRUD)
│   └── stats.ts           (통계)
├── components/
│   ├── recipe-form.tsx
│   ├── recipe-list.tsx
│   ├── recipe-card.tsx
│   ├── recipe-detail.tsx
│   ├── ingredient-list.tsx
│   └── filter-bar.tsx
├── lib/
│   ├── db/
│   │   ├── index.ts       (Drizzle client)
│   │   └── schema.ts      (DB schema)
│   ├── constants.ts       (categories, difficulties)
│   └── utils.ts
└── page.tsx

drizzle/
└── migrations/
```

---

## Features

### 1. Recipe Management

**Create/Edit Recipe:**
```
Title: Text (required)
Description: Text (optional)
Category: Select (한식/양식/중식/일식/디저트/기타)
Difficulty: Select (쉬움/보통/어려움)
Prep Time: Number (minutes)
Cook Time: Number (minutes)
Servings: Number
Image URL: Text (optional)
Ingredients: Array of {name, amount, unit}
Instructions: Array of {step, description}
Favorite: Boolean
```

**Recipe List:**
- Grid/List view
- Show: title, image, category, difficulty, time
- Edit/Delete actions
- Filter and search

**Categories:**
```
🍜 한식 (Korean)
🍝 양식 (Western)
🥟 중식 (Chinese)
🍱 일식 (Japanese)
🍰 디저트 (Dessert)
🔪 기타 (Other)
```

**Difficulty Levels:**
```
⭐ 쉬움 (Easy)
⭐⭐ 보통 (Medium)
⭐⭐⭐ 어려움 (Hard)
```

### 2. Recipe Detail View

**Display:**
```
┌─────────────────────────────────────┐
│ [Image]                             │
│                                     │
│ 김치찌개                            │
│ 🍜 한식 · ⭐⭐ 보통                 │
│ ⏱️ 준비 15분 · 조리 30분 · 2인분   │
│                                     │
│ [재료]                              │
│ - 김치 300g                         │
│ - 돼지고기 200g                     │
│ - 두부 1/2모                        │
│                                     │
│ [조리법]                            │
│ 1. 김치를 먹기 좋게 썬다            │
│ 2. 돼지고기를 볶는다                │
│ 3. 물을 넣고 끓인다                 │
│                                     │
│ [⭐ 즐겨찾기] [✏️ 수정] [🗑️ 삭제]  │
└─────────────────────────────────────┘
```

### 3. Search & Filter

**Search:**
- Full-text search (title, description, ingredients)
- Real-time filtering

**Filter:**
```
Category: All / 한식 / 양식 / 중식 / 일식 / 디저트 / 기타
Difficulty: All / 쉬움 / 보통 / 어려움
Time: All / < 30min / 30-60min / > 60min
Favorites: Show all / Favorites only
```

### 4. Statistics

**Dashboard:**
```
Total Recipes: 50
By Category: 한식 20, 양식 15, ...
By Difficulty: 쉬움 25, 보통 15, 어려움 10
Favorites: 12
Average Cook Time: 45분
```

---

## Database Schema (Drizzle)

```typescript
// lib/db/schema.ts
import { pgTable, text, integer, boolean, timestamp, uuid, pgEnum } from 'drizzle-orm/pg-core'

export const categoryEnum = pgEnum('category', [
  'korean', 'western', 'chinese', 'japanese', 'dessert', 'other'
])

export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard'])

export const recipes = pgTable('recipes', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  category: categoryEnum('category').notNull(),
  difficulty: difficultyEnum('difficulty').notNull(),
  prepTime: integer('prep_time').notNull(), // minutes
  cookTime: integer('cook_time').notNull(), // minutes
  servings: integer('servings').notNull(),
  imageUrl: text('image_url'),
  isFavorite: boolean('is_favorite').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const ingredients = pgTable('ingredients', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipeId: uuid('recipe_id').references(() => recipes.id, { onDelete: 'cascade' }).notNull(),
  name: text('name').notNull(),
  amount: text('amount').notNull(),
  unit: text('unit'), // optional
  order: integer('order').notNull(), // display order
})

export const instructions = pgTable('instructions', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipeId: uuid('recipe_id').references(() => recipes.id, { onDelete: 'cascade' }).notNull(),
  step: integer('step').notNull(),
  description: text('description').notNull(),
})

export type Recipe = typeof recipes.$inferSelect
export type NewRecipe = typeof recipes.$inferInsert
export type Ingredient = typeof ingredients.$inferSelect
export type NewIngredient = typeof ingredients.$inferInsert
export type Instruction = typeof instructions.$inferSelect
export type NewInstruction = typeof instructions.$inferInsert
```

**Indexes:**
```sql
CREATE INDEX idx_recipes_category ON recipes(category);
CREATE INDEX idx_recipes_difficulty ON recipes(difficulty);
CREATE INDEX idx_recipes_favorite ON recipes(is_favorite);
CREATE INDEX idx_recipes_created ON recipes(created_at DESC);
CREATE INDEX idx_ingredients_recipe ON ingredients(recipe_id);
CREATE INDEX idx_instructions_recipe ON instructions(recipe_id);
```

---

## TypeScript Types

```typescript
// types/recipe.ts
export type Category = 'korean' | 'western' | 'chinese' | 'japanese' | 'dessert' | 'other'
export type Difficulty = 'easy' | 'medium' | 'hard'

export type RecipeInput = {
  title: string
  description?: string
  category: Category
  difficulty: Difficulty
  prepTime: number
  cookTime: number
  servings: number
  imageUrl?: string
  ingredients: Array<{
    name: string
    amount: string
    unit?: string
  }>
  instructions: Array<{
    step: number
    description: string
  }>
}

export type RecipeWithDetails = Recipe & {
  ingredients: Ingredient[]
  instructions: Instruction[]
}

export type FilterState = {
  search?: string
  category?: Category | 'all'
  difficulty?: Difficulty | 'all'
  timeRange?: 'all' | 'under30' | '30to60' | 'over60'
  favoritesOnly?: boolean
}

export type RecipeStats = {
  total: number
  byCategory: Record<Category, number>
  byDifficulty: Record<Difficulty, number>
  favorites: number
  avgCookTime: number
}
```

---

## Server Actions

**File:** `app/actions/recipes.ts`

```typescript
'use server'

export async function createRecipe(data: RecipeInput) {
  // Begin transaction
  // Insert recipe
  // Insert ingredients
  // Insert instructions
  // Revalidate path
}

export async function getRecipes(filters: FilterState) {
  // Build query with filters
  // Join with ingredients count
  // Return recipes
}

export async function getRecipeById(id: string) {
  // Get recipe
  // Get ingredients (ordered)
  // Get instructions (ordered by step)
  // Return combined
}

export async function updateRecipe(id: string, data: RecipeInput) {
  // Begin transaction
  // Update recipe
  // Delete old ingredients/instructions
  // Insert new ones
  // Revalidate
}

export async function deleteRecipe(id: string) {
  // Delete recipe (cascade to ingredients/instructions)
  // Revalidate
}

export async function toggleFavorite(id: string) {
  // Get current state
  // Toggle
  // Revalidate
}
```

**File:** `app/actions/stats.ts`

```typescript
'use server'

export async function getRecipeStats() {
  // Count total
  // Group by category
  // Group by difficulty
  // Count favorites
  // Calculate average cook time
}
```

---

## Component Structure

### RecipeForm (Client Component)
```typescript
'use client'

export default function RecipeForm({ recipe }: Props) {
  // State: form data, ingredients[], instructions[]
  // Add/Remove ingredient/instruction
  // Form validation
  // Submit → Server Action
  // shadcn/ui: Dialog, Input, Textarea, Select, Button
}
```

### RecipeList (Server Component)
```typescript
export default async function RecipeList({ filters }: Props) {
  const recipes = await getRecipes(filters)
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {recipes.map(recipe => (
        <RecipeCard key={recipe.id} recipe={recipe} />
      ))}
    </div>
  )
}
```

### RecipeCard (Client Component)
```typescript
'use client'

export function RecipeCard({ recipe }: Props) {
  // Display: image, title, category badge, difficulty, time
  // Click → navigate to detail
  // Quick actions: favorite, edit, delete
}
```

### RecipeDetail (Server Component)
```typescript
export default async function RecipeDetail({ id }: Props) {
  const recipe = await getRecipeById(id)
  
  return (
    <>
      <RecipeHeader recipe={recipe} />
      <IngredientList ingredients={recipe.ingredients} />
      <InstructionList instructions={recipe.instructions} />
      <RecipeActions recipeId={id} />
    </>
  )
}
```

### FilterBar (Client Component)
```typescript
'use client'

export function FilterBar({ onChange }: Props) {
  // Search input
  // Category select
  // Difficulty select
  // Time range select
  // Favorites toggle
  // Update URL params
}
```

---

## Implementation Phases

### Phase 1: Database Setup (8 min)
- Create Drizzle schema (3 tables)
- Configure Drizzle
- Run migration
- Set up DB client
- Test with Drizzle Studio

### Phase 2: Server Actions (12 min)
- Recipe CRUD actions
- Transaction handling (create/update with ingredients/instructions)
- Filter/search logic
- Stats aggregation
- Error handling

### Phase 3: Recipe Form (15 min)
- Form component (Dialog)
- Dynamic ingredient fields
- Dynamic instruction fields
- Validation
- Submit handling

### Phase 4: Recipe Display (15 min)
- RecipeList component
- RecipeCard component
- RecipeDetail component
- IngredientList component
- InstructionList component

### Phase 5: Filtering & Search (10 min)
- FilterBar component
- Search implementation
- URL state management
- Filter logic

### Phase 6: Polish & Testing (10 min)
- Favorites toggle
- Responsive design
- Loading states
- Error handling
- Manual testing

---

## UI Layout

```
┌─────────────────────────────────────────────────────┐
│ Recipe Book                       [+ Add Recipe]    │
├─────────────────────────────────────────────────────┤
│                                                     │
│ 📊 총 50개 · 🌟 12개 즐겨찾기 · ⏱️ 평균 45분      │
│                                                     │
│ [Search...] [Category ▼] [Difficulty ▼] [⭐ Only]  │
│                                                     │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐              │
│ │ [Image] │ │ [Image] │ │ [Image] │              │
│ │         │ │         │ │         │              │
│ │김치찌개  │ │파스타   │ │마파두부  │              │
│ │🍜 한식  │ │🍝 양식  │ │🥟 중식  │              │
│ │⭐⭐ 보통│ │⭐ 쉬움  │ │⭐⭐⭐   │              │
│ │⏱️ 45분  │ │⏱️ 25분  │ │⏱️ 35분  │              │
│ │[⭐][✏️] │ │[☆][✏️] │ │[⭐][✏️] │              │
│ └─────────┘ └─────────┘ └─────────┘              │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## Critical Rules

**IMPORTANT:**
- Server Actions MUST have `'use server'`
- Client Components MUST have `'use client'`
- CASCADE delete for ingredients/instructions
- Drizzle transactions for create/update
- Order field MUST be maintained for ingredients/instructions

**YOU MUST:**
- Use TypeScript strict mode
- Validate all inputs (title not empty, times > 0)
- Handle Drizzle errors gracefully
- Revalidate after mutations
- Maintain order for ingredients/instructions
- Use transactions for multi-table operations

**NEVER:**
- Query DB in Client Components
- Use `any` type
- Forget CASCADE on foreign keys
- Skip order field for list items
- Hardcode categories/difficulties

**ALWAYS:**
- Use Drizzle's typed queries
- Show loading states
- Handle empty states (no recipes)
- Validate form inputs
- Use Drizzle Studio for debugging
- Order ingredients/instructions by order field

---

## Success Criteria

**Functional:**
- [ ] Add recipe with ingredients & instructions
- [ ] Edit recipe (all fields)
- [ ] Delete recipe (cascades)
- [ ] Search by title/description/ingredients
- [ ] Filter by category/difficulty/time
- [ ] Toggle favorites
- [ ] View recipe detail
- [ ] Data persists

**Non-Functional:**
- [ ] No TypeScript errors
- [ ] No console errors
- [ ] Responsive (mobile 320px+)
- [ ] Fast interactions (< 500ms)
- [ ] Drizzle Studio shows data correctly

**Database:**
- [ ] Migrations applied
- [ ] Indexes created
- [ ] CASCADE delete works
- [ ] Transactions work

---

## Testing Checklist

**Recipes:**
- [ ] Add recipe with 3 ingredients, 5 steps
- [ ] Edit recipe (change category, add ingredient)
- [ ] Delete recipe (verify cascade)
- [ ] Add recipe with no image
- [ ] Very long title/description

**Ingredients/Instructions:**
- [ ] Add 10+ ingredients
- [ ] Reorder ingredients
- [ ] Delete middle ingredient
- [ ] Add 15 steps
- [ ] Reorder steps

**Search:**
- [ ] Search by title
- [ ] Search by ingredient name
- [ ] No results
- [ ] Partial match

**Filters:**
- [ ] Filter by category
- [ ] Filter by difficulty
- [ ] Filter by time range
- [ ] Favorites only
- [ ] Combined filters

**Favorites:**
- [ ] Toggle favorite on/off
- [ ] Filter favorites only
- [ ] Favorites persist

**Edge Cases:**
- [ ] Empty title (should fail validation)
- [ ] Zero prep/cook time (should fail)
- [ ] Zero servings (should fail)
- [ ] No ingredients (should warn or fail)
- [ ] No instructions (should warn or fail)
- [ ] Duplicate recipe titles (allowed)

---

## Constants

```typescript
// lib/constants.ts
export const CATEGORIES = {
  korean: { label: '한식', icon: '🍜' },
  western: { label: '양식', icon: '🍝' },
  chinese: { label: '중식', icon: '🥟' },
  japanese: { label: '일식', icon: '🍱' },
  dessert: { label: '디저트', icon: '🍰' },
  other: { label: '기타', icon: '🔪' },
} as const

export const DIFFICULTIES = {
  easy: { label: '쉬움', stars: '⭐' },
  medium: { label: '보통', stars: '⭐⭐' },
  hard: { label: '어려움', stars: '⭐⭐⭐' },
} as const

export const TIME_RANGES = {
  all: '전체',
  under30: '30분 이내',
  '30to60': '30-60분',
  over60: '60분 이상',
} as const
```

---

## File Checklist

```
day9-recipe-book/
├── app/
│   ├── actions/
│   │   ├── recipes.ts              ✓
│   │   └── stats.ts               ✓
│   ├── components/
│   │   ├── recipe-form.tsx         ✓
│   │   ├── recipe-list.tsx         ✓
│   │   ├── recipe-card.tsx         ✓
│   │   ├── recipe-detail.tsx       ✓
│   │   ├── ingredient-list.tsx     ✓
│   │   └── filter-bar.tsx          ✓
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts            ✓
│   │   │   └── schema.ts           ✓
│   │   ├── constants.ts            ✓
│   │   └── utils.ts                ✓
│   ├── types/
│   │   └── recipe.ts               ✓
│   └── page.tsx                    ✓
├── drizzle/
│   └── migrations/                 ✓
├── docker-compose.yml              ✓
├── drizzle.config.ts               ✓
├── .env                            ✓
├── docs/
│   ├── PRD.md                      ✓
│   ├── ARCHITECTURE.md             ⏳
│   └── DATABASE.md                 ⏳
└── CLAUDE.md                       ⏳
```

---

**Target:** 60-75 minutes  
**Difficulty:** ⭐⭐☆☆☆ (Level 2)  
**Focus:** Drizzle transactions, multi-table relationships, dynamic forms