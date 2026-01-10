# Recipe Book - Implementation Plan

**Total Time:** 60-75 minutes
**Approach:** TDD (Test → Code → Verify)

---

## Phase 1: Database Setup (8 min)

### TDD Approach
1. Define expected schema structure
2. Create schema files
3. Verify with Drizzle Studio

### Tasks
- [ ] Create `.env` with DATABASE_URL
  ```
  DATABASE_URL=postgresql://postgres:postgres@localhost:5432/recipe_book
  ```
- [ ] Create `lib/db/schema.ts`
  - [ ] `categoryEnum` (korean, western, chinese, japanese, dessert, other)
  - [ ] `difficultyEnum` (easy, medium, hard)
  - [ ] `recipes` table (12 columns)
  - [ ] `ingredients` table (FK + CASCADE + order field)
  - [ ] `instructions` table (FK + CASCADE + step field)
  - [ ] Export inferred types
- [ ] Create `drizzle.config.ts`
- [ ] Create `lib/db/index.ts` (Drizzle client)
  - [ ] Connection pooling 설정
- [ ] Run: `npx drizzle-kit generate`
- [ ] Run: `npx drizzle-kit push`
- [ ] Create indexes (migration 또는 수동)
  ```sql
  CREATE INDEX idx_recipes_category ON recipes(category);
  CREATE INDEX idx_recipes_difficulty ON recipes(difficulty);
  CREATE INDEX idx_recipes_favorite ON recipes(is_favorite);
  CREATE INDEX idx_recipes_created ON recipes(created_at DESC);
  CREATE INDEX idx_ingredients_recipe ON ingredients(recipe_id);
  CREATE INDEX idx_instructions_recipe ON instructions(recipe_id);
  ```

### Test (Phase 1)
- [ ] Run: `npx drizzle-kit studio`
- [ ] Verify: 3 tables exist
- [ ] Verify: 2 enums exist
- [ ] Verify: 6 indexes exist
- [ ] Test CASCADE: Insert recipe → Insert ingredient → Delete recipe → Ingredient gone
- [ ] Verify: No orphan records

---

## Phase 2: Server Actions (12 min)

### TDD Approach
1. Define TypeScript types first
2. Write action function signatures
3. Implement and test each action
4. Verify data in Drizzle Studio

### Tasks
- [ ] Create `types/recipe.ts`
  - [ ] Category, Difficulty types
  - [ ] RecipeInput type
  - [ ] RecipeWithDetails type
  - [ ] FilterState type
  - [ ] RecipeStats type
  - [ ] ActionResult type `{ success: boolean, error?: string, data?: T }`
- [ ] Create `lib/constants.ts`
  - [ ] CATEGORIES (label, icon)
  - [ ] DIFFICULTIES (label, stars)
  - [ ] TIME_RANGES
- [ ] Create `app/actions/recipes.ts` (`'use server'`)

#### createRecipe (Transaction)
```typescript
try {
  return await db.transaction(async (tx) => {
    const [recipe] = await tx.insert(recipes).values(...).returning()
    await tx.insert(ingredients).values(
      data.ingredients
        .filter(ing => ing.name && ing.amount) // 빈 항목 제거
        .map((ing, idx) => ({ ...ing, recipeId: recipe.id, order: idx }))
    )
    await tx.insert(instructions).values(
      data.instructions
        .filter(inst => inst.description) // 빈 항목 제거
        .map((inst, idx) => ({ ...inst, recipeId: recipe.id, step: idx + 1 }))
    )
    return { success: true, data: recipe }
  })
} catch (error) {
  console.error('Transaction failed:', error)
  return { success: false, error: 'Failed to create recipe' }
}
```

#### getRecipes (Filtered + Search)
- [ ] Dynamic WHERE clauses
- [ ] Ingredient search with subquery (EXISTS)
  ```typescript
  if (search) {
    const ingredientMatch = exists(
      db.select().from(ingredients)
        .where(and(
          eq(ingredients.recipeId, recipes.id),
          ilike(ingredients.name, `%${search}%`)
        ))
    )
    conditions.push(or(
      ilike(recipes.title, `%${search}%`),
      ilike(recipes.description, `%${search}%`),
      ingredientMatch
    ))
  }
  ```
- [ ] ORDER BY created_at DESC
- [ ] TODO: Pagination (limit/offset) for future

#### getRecipeById (Join)
- [ ] Query recipe by id
- [ ] Query ingredients ORDER BY order ASC
- [ ] Query instructions ORDER BY step ASC
- [ ] Return combined RecipeWithDetails

#### updateRecipe (Transaction)
```typescript
try {
  return await db.transaction(async (tx) => {
    await tx.update(recipes)
      .set({ ...data, updatedAt: new Date() }) // updatedAt 수동 갱신
      .where(eq(recipes.id, id))
    await tx.delete(ingredients).where(eq(ingredients.recipeId, id))
    await tx.delete(instructions).where(eq(instructions.recipeId, id))
    // Insert new with order recalculation
    await tx.insert(ingredients).values(
      data.ingredients
        .filter(ing => ing.name && ing.amount)
        .map((ing, idx) => ({ ...ing, recipeId: id, order: idx }))
    )
    await tx.insert(instructions).values(
      data.instructions
        .filter(inst => inst.description)
        .map((inst, idx) => ({ ...inst, recipeId: id, step: idx + 1 }))
    )
    return { success: true }
  })
} catch (error) {
  console.error('Transaction failed:', error)
  return { success: false, error: 'Failed to update recipe' }
}
```

#### deleteRecipe
- [ ] DELETE FROM recipes WHERE id (CASCADE handles rest)
- [ ] revalidatePath('/')
- [ ] Return ActionResult

#### toggleFavorite
- [ ] SELECT current isFavorite
- [ ] UPDATE SET isFavorite = !current
- [ ] revalidatePath('/')

- [ ] Create `app/actions/stats.ts` (`'use server'`)
  - [ ] `getRecipeStats` (COUNT, GROUP BY, AVG)

### Test (Phase 2)
- [ ] Test createRecipe: Insert recipe with 3 ingredients, 3 instructions
- [ ] Verify Drizzle Studio: All data saved correctly
- [ ] Test getRecipes: Verify filters work
- [ ] Test getRecipes: Search by ingredient name works
- [ ] Test updateRecipe: Old ingredients deleted, new inserted
- [ ] Test updateRecipe: updatedAt 갱신 확인
- [ ] Test deleteRecipe: CASCADE works, no orphan records
- [ ] Test toggleFavorite: State toggles
- [ ] Test error handling: Invalid data returns error

---

## Phase 3: Recipe Form (15 min)

### TDD Approach
1. Define form validation rules
2. Build form with state management
3. Test form submission
4. Verify data persistence

### Tasks
- [ ] Install shadcn components: `dialog input textarea select button label`
- [ ] Create `app/components/recipe-form.tsx` (`'use client'`)
  - [ ] Form state (title, description, category, difficulty, times, servings, imageUrl)
  - [ ] Dynamic ingredients array (add/remove/update)
  - [ ] Dynamic instructions array (add/remove/update)
  - [ ] Loading and error states
  - [ ] **isSubmitting state for 중복 제출 방지**
- [ ] Implement validation
  - [ ] Title required (min 1 char)
  - [ ] Times > 0, Servings > 0
  - [ ] At least 1 ingredient with name/amount
  - [ ] At least 1 instruction with description
  - [ ] Image URL format validation (optional)
- [ ] Submit handler
  ```typescript
  const handleSubmit = async () => {
    if (isSubmitting) return // 중복 제출 방지
    setIsSubmitting(true)
    try {
      // Filter empty items before submit
      const cleanedIngredients = ingredients.filter(i => i.name && i.amount)
      const cleanedInstructions = instructions.filter(i => i.description)
      const result = await createRecipe({ ...formData,
        ingredients: cleanedIngredients,
        instructions: cleanedInstructions
      })
      if (result.success) {
        onClose()
        resetForm()
      } else {
        setError(result.error)
      }
    } finally {
      setIsSubmitting(false)
    }
  }
  ```
- [ ] Dialog integration (open/close, edit mode)
- [ ] **Button disabled={isSubmitting}**

### Test (Phase 3)
- [ ] Open form, fill all fields
- [ ] Add 3 ingredients, 3 instructions
- [ ] Submit → Verify in Drizzle Studio
- [ ] Test validation errors (empty title, zero times)
- [ ] Test edit mode: Load recipe, modify, save
- [ ] Test 중복 클릭: Button disabled 확인
- [ ] Test 빈 ingredient: 자동 필터링 확인

---

## Phase 4: Recipe Display (15 min)

### TDD Approach
1. Define component props/interfaces
2. Build components with mock data
3. Connect to real data
4. Verify rendering

### Tasks
- [ ] Create `app/components/recipe-list.tsx` (Server)
  - [ ] Accept filters prop
  - [ ] Call getRecipes(filters)
  - [ ] Render grid (1/2/3 columns responsive)
  - [ ] Empty state: "No recipes found"
  - [ ] **Suspense boundary for loading**
- [ ] Create `app/components/recipe-card.tsx` (`'use client'`)
  - [ ] Display: image, title, category badge, difficulty, time
  - [ ] Quick actions: favorite toggle, edit, delete
  - [ ] **Delete confirmation dialog**
  - [ ] **isDeleting state for 중복 클릭 방지**
- [ ] Create `app/components/recipe-detail.tsx` (Server)
  - [ ] Call getRecipeById
  - [ ] Display all recipe info
  - [ ] Include IngredientList, InstructionList
  - [ ] Handle recipe not found (404)
- [ ] Create `app/components/ingredient-list.tsx`
  - [ ] Ordered list: "name amount unit"
- [ ] Create `app/components/instruction-list.tsx`
  - [ ] Numbered steps
- [ ] Update `app/page.tsx`
  - [ ] Header with "Add Recipe" button
  - [ ] FilterBar + RecipeList
  - [ ] Suspense wrapper

### Test (Phase 4)
- [ ] View recipe list with data
- [ ] Click card → View detail
- [ ] Verify ingredients in order
- [ ] Verify instructions by step
- [ ] Test empty state
- [ ] Test responsive grid
- [ ] Test delete confirmation
- [ ] Test recipe not found

---

## Phase 5: Filtering & Search (10 min)

### TDD Approach
1. Define filter state structure
2. Implement URL param management
3. Test each filter independently
4. Test combined filters

### Tasks
- [ ] Create `app/components/filter-bar.tsx` (`'use client'`)
  - [ ] Search input (debounce 300ms)
  - [ ] Category select (All + 6 categories)
  - [ ] Difficulty select (All + 3 levels)
  - [ ] Time range select (All, <30, 30-60, >60)
  - [ ] Favorites toggle
  - [ ] **Clear filters button**
- [ ] URL state management
  - [ ] useRouter, useSearchParams
  - [ ] Update URL: `router.push()` with `{ scroll: false }`
  - [ ] Combine params correctly
  - [ ] **Debounce all filter changes (not just search)**

### Test (Phase 5)
- [ ] Search: Type query → Filtered results
- [ ] Search by ingredient name → Works
- [ ] Category: Select → Filtered results
- [ ] Difficulty: Select → Filtered results
- [ ] Time range: Select → Filtered results
- [ ] Favorites: Toggle → Only favorites
- [ ] Combined: Multiple filters together
- [ ] URL sharing: Copy URL, paste in new tab → Same filters
- [ ] Clear filters: Reset to show all

---

## Phase 6: Polish & Testing (10 min)

### TDD Approach
1. Define edge cases
2. Test each scenario
3. Fix issues
4. Final verification

### Tasks
- [ ] Responsive design
  - [ ] Mobile 320px+: Single column
  - [ ] Tablet 768px+: 2 columns
  - [ ] Desktop 1024px+: 3 columns
- [ ] Loading states
  - [ ] Suspense fallback for list
  - [ ] Button loading on submit
- [ ] Error handling
  - [ ] Try-catch in actions
  - [ ] Display error messages (toast or inline)
  - [ ] Network error handling
- [ ] Empty states
  - [ ] No recipes: "Add your first recipe!"
  - [ ] No results: "No recipes match"
- [ ] Edit/Delete polish
  - [ ] Delete confirmation dialog
  - [ ] Edit pre-fills form
  - [ ] Success feedback (toast)

### Edge Cases Checklist
- [ ] 이미지 URL 유효성: 잘못된 URL 시 placeholder 표시
- [ ] 중복 제출 방지: Form/Delete 버튼 disabled
- [ ] 긴 텍스트: Title truncate, description 줄바꿈
- [ ] 특수문자 검색: SQL injection 방지 (Drizzle 자동 처리 확인)
- [ ] 빈 ingredients/instructions 필터링

### Performance Checklist
- [ ] Connection pooling 설정 확인
- [ ] N+1 쿼리 없음 확인 (getRecipes에서 count 조회 시)
- [ ] Debounce 적용 확인
- [ ] Index 사용 확인 (EXPLAIN ANALYZE)

### Final Test Checklist
- [ ] Create recipe with 3 ingredients, 5 steps
- [ ] Edit recipe: change category, add ingredient
- [ ] Delete recipe: verify cascade in Drizzle Studio
- [ ] Search by title and ingredient name
- [ ] All filters work correctly
- [ ] Combined filters work
- [ ] Toggle favorites
- [ ] 중복 클릭 시 중복 제출 안됨
- [ ] 빈 항목 자동 필터링됨
- [ ] No TypeScript errors: `npx tsc --noEmit`
- [ ] No console errors
- [ ] Responsive on all breakpoints

---

## File Checklist

```
lib/
├── db/
│   ├── index.ts                [ ] (connection pooling)
│   └── schema.ts               [ ] (3 tables + indexes)
├── constants.ts                [ ]
└── utils.ts                    [ ]

types/
└── recipe.ts                   [ ] (ActionResult 포함)

app/
├── actions/
│   ├── recipes.ts              [ ] (error handling 포함)
│   └── stats.ts                [ ]
├── components/
│   ├── recipe-form.tsx         [ ] (isSubmitting 포함)
│   ├── recipe-list.tsx         [ ]
│   ├── recipe-card.tsx         [ ] (delete confirmation)
│   ├── recipe-detail.tsx       [ ]
│   ├── ingredient-list.tsx     [ ]
│   ├── instruction-list.tsx    [ ]
│   └── filter-bar.tsx          [ ] (debounce all)
└── page.tsx                    [ ] (Suspense)

.env                            [ ]
drizzle.config.ts               [ ]
```

---

## Success Criteria

### Must Have
- [ ] Add recipe with ingredients & instructions
- [ ] Edit recipe (all fields, updatedAt 갱신)
- [ ] Delete recipe (cascades, no orphans)
- [ ] Search by title/description/ingredients
- [ ] Filter by category/difficulty/time
- [ ] Toggle favorites
- [ ] View recipe detail
- [ ] Data persists in PostgreSQL

### Quality
- [ ] No TypeScript errors
- [ ] No console errors
- [ ] Responsive design works
- [ ] 중복 제출 방지 작동
- [ ] Error messages 표시

### Performance
- [ ] Indexes created
- [ ] Connection pooling 설정
- [ ] No N+1 queries
- [ ] Fast interactions (< 500ms)

### Database
- [ ] Migrations applied
- [ ] CASCADE delete works
- [ ] Transactions work (rollback on error)
- [ ] No orphan records

---

## Future Enhancements (Out of Scope)
- Pagination (limit/offset)
- Drag-and-drop reorder
- Image upload (vs URL)
- Optimistic updates
- Real-time sync

---

**Last Updated:** 2026-01-10
