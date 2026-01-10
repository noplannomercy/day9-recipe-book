# Recipe Book - Database Documentation

## Schema Design

### Entity Relationship Diagram

```mermaid
erDiagram
    RECIPES ||--o{ INGREDIENTS : "has many"
    RECIPES ||--o{ INSTRUCTIONS : "has many"

    RECIPES {
        uuid id PK "defaultRandom()"
        text title "NOT NULL"
        text description "nullable"
        category_enum category "NOT NULL"
        difficulty_enum difficulty "NOT NULL"
        integer prep_time "NOT NULL, minutes"
        integer cook_time "NOT NULL, minutes"
        integer servings "NOT NULL"
        text image_url "nullable"
        boolean is_favorite "DEFAULT false"
        timestamp created_at "DEFAULT now()"
        timestamp updated_at "DEFAULT now()"
    }

    INGREDIENTS {
        uuid id PK "defaultRandom()"
        uuid recipe_id FK "NOT NULL, CASCADE"
        text name "NOT NULL"
        text amount "NOT NULL"
        text unit "nullable"
        integer order "NOT NULL, display order"
    }

    INSTRUCTIONS {
        uuid id PK "defaultRandom()"
        uuid recipe_id FK "NOT NULL, CASCADE"
        integer step "NOT NULL"
        text description "NOT NULL"
    }
```

### Drizzle Schema

```typescript
// lib/db/schema.ts
import { pgTable, text, integer, boolean, timestamp, uuid, pgEnum } from 'drizzle-orm/pg-core'

// Enums
export const categoryEnum = pgEnum('category', [
  'korean', 'western', 'chinese', 'japanese', 'dessert', 'other'
])

export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard'])

// Tables
export const recipes = pgTable('recipes', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  category: categoryEnum('category').notNull(),
  difficulty: difficultyEnum('difficulty').notNull(),
  prepTime: integer('prep_time').notNull(),
  cookTime: integer('cook_time').notNull(),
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
  unit: text('unit'),
  order: integer('order').notNull(),
})

export const instructions = pgTable('instructions', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipeId: uuid('recipe_id').references(() => recipes.id, { onDelete: 'cascade' }).notNull(),
  step: integer('step').notNull(),
  description: text('description').notNull(),
})

// Type Inference
export type Recipe = typeof recipes.$inferSelect
export type NewRecipe = typeof recipes.$inferInsert
export type Ingredient = typeof ingredients.$inferSelect
export type NewIngredient = typeof ingredients.$inferInsert
export type Instruction = typeof instructions.$inferSelect
export type NewInstruction = typeof instructions.$inferInsert
```

---

## Tables

### recipes

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, defaultRandom() | Unique identifier |
| title | text | NOT NULL | Recipe name |
| description | text | nullable | Recipe description |
| category | category_enum | NOT NULL | Food category |
| difficulty | difficulty_enum | NOT NULL | Cooking difficulty |
| prep_time | integer | NOT NULL | Preparation time (minutes) |
| cook_time | integer | NOT NULL | Cooking time (minutes) |
| servings | integer | NOT NULL | Number of servings |
| image_url | text | nullable | Recipe image URL |
| is_favorite | boolean | NOT NULL, DEFAULT false | Favorite flag |
| created_at | timestamp | NOT NULL, DEFAULT now() | Creation timestamp |
| updated_at | timestamp | NOT NULL, DEFAULT now() | Last update timestamp |

### ingredients

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, defaultRandom() | Unique identifier |
| recipe_id | uuid | FK, NOT NULL, CASCADE | Reference to recipes |
| name | text | NOT NULL | Ingredient name |
| amount | text | NOT NULL | Quantity (e.g., "300g") |
| unit | text | nullable | Unit (optional) |
| order | integer | NOT NULL | Display order (0-indexed) |

### instructions

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PK, defaultRandom() | Unique identifier |
| recipe_id | uuid | FK, NOT NULL, CASCADE | Reference to recipes |
| step | integer | NOT NULL | Step number (1-indexed) |
| description | text | NOT NULL | Step description |

---

## Enums

### categoryEnum

```sql
CREATE TYPE category AS ENUM (
  'korean',   -- 한식
  'western',  -- 양식
  'chinese',  -- 중식
  'japanese', -- 일식
  'dessert',  -- 디저트
  'other'     -- 기타
);
```

| Value | Label | Icon |
|-------|-------|------|
| korean | 한식 | 🍜 |
| western | 양식 | 🍝 |
| chinese | 중식 | 🥟 |
| japanese | 일식 | 🍱 |
| dessert | 디저트 | 🍰 |
| other | 기타 | 🔪 |

### difficultyEnum

```sql
CREATE TYPE difficulty AS ENUM ('easy', 'medium', 'hard');
```

| Value | Label | Display |
|-------|-------|---------|
| easy | 쉬움 | ⭐ |
| medium | 보통 | ⭐⭐ |
| hard | 어려움 | ⭐⭐⭐ |

---

## Indexes

```sql
-- Recipe filtering
CREATE INDEX idx_recipes_category ON recipes(category);
CREATE INDEX idx_recipes_difficulty ON recipes(difficulty);
CREATE INDEX idx_recipes_favorite ON recipes(is_favorite);
CREATE INDEX idx_recipes_created ON recipes(created_at DESC);

-- Foreign key lookups
CREATE INDEX idx_ingredients_recipe ON ingredients(recipe_id);
CREATE INDEX idx_instructions_recipe ON instructions(recipe_id);
```

### Index Usage

| Index | Purpose | Query Pattern |
|-------|---------|---------------|
| idx_recipes_category | Filter by category | `WHERE category = 'korean'` |
| idx_recipes_difficulty | Filter by difficulty | `WHERE difficulty = 'easy'` |
| idx_recipes_favorite | Filter favorites | `WHERE is_favorite = true` |
| idx_recipes_created | Sort by newest | `ORDER BY created_at DESC` |
| idx_ingredients_recipe | Join ingredients | `WHERE recipe_id = ?` |
| idx_instructions_recipe | Join instructions | `WHERE recipe_id = ?` |

---

## Foreign Keys & CASCADE

### Relationship Rules

```mermaid
flowchart LR
    subgraph Delete["DELETE recipes WHERE id = X"]
        R[recipes]
    end

    subgraph Cascade["AUTO-CASCADE"]
        I[ingredients]
        S[instructions]
    end

    R -->|"ON DELETE CASCADE"| I
    R -->|"ON DELETE CASCADE"| S
```

### Definition

```typescript
// ingredients FK
recipeId: uuid('recipe_id')
  .references(() => recipes.id, { onDelete: 'cascade' })
  .notNull()

// instructions FK
recipeId: uuid('recipe_id')
  .references(() => recipes.id, { onDelete: 'cascade' })
  .notNull()
```

### Behavior

| Operation | recipes | ingredients | instructions |
|-----------|---------|-------------|--------------|
| INSERT recipe | Created | - | - |
| INSERT ingredient | - | Created (requires recipe_id) | - |
| INSERT instruction | - | - | Created (requires recipe_id) |
| DELETE recipe | Deleted | Auto-deleted | Auto-deleted |
| UPDATE recipe.id | - | Updated (if cascading updates enabled) | Updated |

---

## Transaction Patterns

### Create Recipe

```typescript
await db.transaction(async (tx) => {
  // 1. Insert recipe
  const [recipe] = await tx
    .insert(recipes)
    .values({
      title: data.title,
      description: data.description,
      category: data.category,
      difficulty: data.difficulty,
      prepTime: data.prepTime,
      cookTime: data.cookTime,
      servings: data.servings,
      imageUrl: data.imageUrl,
    })
    .returning()

  // 2. Insert ingredients with order
  if (data.ingredients.length > 0) {
    await tx.insert(ingredients).values(
      data.ingredients.map((ing, idx) => ({
        recipeId: recipe.id,
        name: ing.name,
        amount: ing.amount,
        unit: ing.unit,
        order: idx,
      }))
    )
  }

  // 3. Insert instructions with step
  if (data.instructions.length > 0) {
    await tx.insert(instructions).values(
      data.instructions.map((inst) => ({
        recipeId: recipe.id,
        step: inst.step,
        description: inst.description,
      }))
    )
  }

  return recipe
})
```

### Update Recipe

```typescript
await db.transaction(async (tx) => {
  // 1. Update recipe
  await tx
    .update(recipes)
    .set({
      title: data.title,
      description: data.description,
      category: data.category,
      difficulty: data.difficulty,
      prepTime: data.prepTime,
      cookTime: data.cookTime,
      servings: data.servings,
      imageUrl: data.imageUrl,
      updatedAt: new Date(),
    })
    .where(eq(recipes.id, id))

  // 2. Delete existing ingredients/instructions
  await tx.delete(ingredients).where(eq(ingredients.recipeId, id))
  await tx.delete(instructions).where(eq(instructions.recipeId, id))

  // 3. Insert new ingredients/instructions
  await tx.insert(ingredients).values(...)
  await tx.insert(instructions).values(...)
})
```

### Delete Recipe

```typescript
// Simple delete - CASCADE handles related records
await db.delete(recipes).where(eq(recipes.id, id))

// Equivalent SQL:
// DELETE FROM recipes WHERE id = ?
// (ingredients and instructions auto-deleted via CASCADE)
```

### Toggle Favorite

```typescript
// Read current state
const [recipe] = await db
  .select({ isFavorite: recipes.isFavorite })
  .from(recipes)
  .where(eq(recipes.id, id))

// Toggle
await db
  .update(recipes)
  .set({ isFavorite: !recipe.isFavorite })
  .where(eq(recipes.id, id))
```

---

## Query Patterns

### Get Recipe with Details

```typescript
// Option 1: Separate queries
const recipe = await db.select().from(recipes).where(eq(recipes.id, id))
const recipeIngredients = await db
  .select()
  .from(ingredients)
  .where(eq(ingredients.recipeId, id))
  .orderBy(asc(ingredients.order))
const recipeInstructions = await db
  .select()
  .from(instructions)
  .where(eq(instructions.recipeId, id))
  .orderBy(asc(instructions.step))

// Option 2: Join query
const result = await db
  .select()
  .from(recipes)
  .leftJoin(ingredients, eq(ingredients.recipeId, recipes.id))
  .leftJoin(instructions, eq(instructions.recipeId, recipes.id))
  .where(eq(recipes.id, id))
```

### Filter Recipes

```typescript
import { eq, and, or, ilike, gte, lte } from 'drizzle-orm'

let query = db.select().from(recipes)
const conditions = []

// Category filter
if (filters.category && filters.category !== 'all') {
  conditions.push(eq(recipes.category, filters.category))
}

// Difficulty filter
if (filters.difficulty && filters.difficulty !== 'all') {
  conditions.push(eq(recipes.difficulty, filters.difficulty))
}

// Favorites filter
if (filters.favoritesOnly) {
  conditions.push(eq(recipes.isFavorite, true))
}

// Time range filter
const totalTime = sql`${recipes.prepTime} + ${recipes.cookTime}`
if (filters.timeRange === 'under30') {
  conditions.push(lte(totalTime, 30))
} else if (filters.timeRange === '30to60') {
  conditions.push(and(gte(totalTime, 30), lte(totalTime, 60)))
} else if (filters.timeRange === 'over60') {
  conditions.push(gte(totalTime, 60))
}

// Apply conditions
if (conditions.length > 0) {
  query = query.where(and(...conditions))
}

// Sort by newest
query = query.orderBy(desc(recipes.createdAt))
```

### Search Recipes

```typescript
import { ilike, or, exists, and } from 'drizzle-orm'

if (filters.search) {
  const searchTerm = `%${filters.search}%`

  // Search in title and description
  const titleMatch = ilike(recipes.title, searchTerm)
  const descMatch = ilike(recipes.description, searchTerm)

  // Search in ingredients (subquery)
  const ingredientMatch = exists(
    db.select()
      .from(ingredients)
      .where(
        and(
          eq(ingredients.recipeId, recipes.id),
          ilike(ingredients.name, searchTerm)
        )
      )
  )

  query = query.where(or(titleMatch, descMatch, ingredientMatch))
}
```

### Get Statistics

```typescript
import { count, avg, sql } from 'drizzle-orm'

// Total recipes
const [{ total }] = await db
  .select({ total: count() })
  .from(recipes)

// By category
const byCategory = await db
  .select({
    category: recipes.category,
    count: count(),
  })
  .from(recipes)
  .groupBy(recipes.category)

// By difficulty
const byDifficulty = await db
  .select({
    difficulty: recipes.difficulty,
    count: count(),
  })
  .from(recipes)
  .groupBy(recipes.difficulty)

// Favorites count
const [{ favorites }] = await db
  .select({ favorites: count() })
  .from(recipes)
  .where(eq(recipes.isFavorite, true))

// Average cook time
const [{ avgTime }] = await db
  .select({ avgTime: avg(recipes.cookTime) })
  .from(recipes)
```

---

## Migration Commands

```bash
# Generate migration from schema changes
npx drizzle-kit generate

# Push schema to database (development)
npx drizzle-kit push

# Run migrations (production)
npx drizzle-kit migrate

# Open Drizzle Studio
npx drizzle-kit studio
```

---

## Sample Data

```sql
-- Sample recipe
INSERT INTO recipes (id, title, description, category, difficulty, prep_time, cook_time, servings, is_favorite)
VALUES (
  gen_random_uuid(),
  '김치찌개',
  '얼큰하고 맛있는 김치찌개',
  'korean',
  'medium',
  15,
  30,
  2,
  true
);

-- Sample ingredients (using the recipe id)
INSERT INTO ingredients (id, recipe_id, name, amount, unit, "order")
VALUES
  (gen_random_uuid(), '<recipe_id>', '김치', '300', 'g', 0),
  (gen_random_uuid(), '<recipe_id>', '돼지고기', '200', 'g', 1),
  (gen_random_uuid(), '<recipe_id>', '두부', '1/2', '모', 2);

-- Sample instructions
INSERT INTO instructions (id, recipe_id, step, description)
VALUES
  (gen_random_uuid(), '<recipe_id>', 1, '김치를 먹기 좋게 썬다'),
  (gen_random_uuid(), '<recipe_id>', 2, '돼지고기를 볶는다'),
  (gen_random_uuid(), '<recipe_id>', 3, '물을 넣고 끓인다');
```

---

**Document Version:** 1.0
**Last Updated:** 2026-01-10
**Related:** See `ARCHITECTURE.md` for system design, `PRD.md` for requirements
