# Recipe Book - Architecture Documentation

## System Overview

This application follows a modern Next.js App Router architecture with clear separation between server and client components. The system uses Drizzle ORM to manage a PostgreSQL database with three related tables.

### Architecture Pattern

```mermaid
graph TB
    subgraph Client["Client Layer"]
        UI[User Interface]
        ClientComp[Client Components]
        Forms[RecipeForm, FilterBar]
    end

    subgraph Server["Server Layer"]
        ServerComp[Server Components]
        Actions[Server Actions]
        Validation[Input Validation]
    end

    subgraph Data["Data Layer"]
        Drizzle[Drizzle ORM]
        Transactions[Transaction Manager]
        Schema[Database Schema]
    end

    subgraph Database["PostgreSQL"]
        Recipes[(recipes)]
        Ingredients[(ingredients)]
        Instructions[(instructions)]
    end

    UI --> ClientComp
    ClientComp --> Actions
    Forms --> Actions
    Actions --> Validation
    Validation --> Drizzle
    Drizzle --> Transactions
    Transactions --> Schema
    Schema --> Recipes
    Schema --> Ingredients
    Schema --> Instructions

    ServerComp --> Drizzle
    Actions -.revalidate.-> ServerComp
```

### Key Characteristics

- **Server-First:** Default to Server Components for data fetching and rendering
- **Client Interactivity:** Use Client Components only for forms, filters, and user interactions
- **Transactional Integrity:** Multi-table operations wrapped in database transactions
- **Type Safety:** End-to-end TypeScript with Drizzle's inferred types
- **Optimistic UI:** Revalidation triggers automatic UI updates after mutations

---

## Folder Structure

```
day9-recipe-book/
├── app/
│   ├── actions/              # Server Actions (use server)
│   │   ├── recipes.ts        # Recipe CRUD operations
│   │   └── stats.ts          # Statistics aggregation
│   │
│   ├── components/           # React components
│   │   ├── recipe-form.tsx   # Client: Form with dynamic fields
│   │   ├── recipe-list.tsx   # Server: Fetches and displays recipes
│   │   ├── recipe-card.tsx   # Client: Interactive card with actions
│   │   ├── recipe-detail.tsx # Server: Full recipe display
│   │   ├── ingredient-list.tsx # Ordered ingredient display
│   │   └── filter-bar.tsx    # Client: Search and filter controls
│   │
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts      # Drizzle client configuration
│   │   │   └── schema.ts     # Database schema (3 tables)
│   │   ├── constants.ts      # Categories, difficulties, time ranges
│   │   └── utils.ts          # Utility functions (cn, formatters)
│   │
│   ├── types/
│   │   └── recipe.ts         # TypeScript type definitions
│   │
│   └── page.tsx              # Main page (Server Component)
│
├── drizzle/
│   └── migrations/           # Generated SQL migration files
│
├── components/               # shadcn/ui components
│   └── ui/                   # button, input, dialog, etc.
│
├── lib/
│   └── utils.ts              # shadcn/ui utility (cn function)
│
├── drizzle.config.ts         # Drizzle configuration
├── components.json           # shadcn/ui configuration
├── .env                      # Database connection string
└── docs/
    ├── PRD.md                # Product Requirements
    └── ARCHITECTURE.md       # This file
```

### Directory Explanations

**`app/actions/`**
Server Actions implementing business logic. All functions start with `'use server'`. Handle validation, database transactions, and path revalidation.

**`app/components/`**
React components split into Server (data fetching) and Client (interactivity). Server components call actions directly; client components trigger actions through form submissions or event handlers.

**`app/lib/db/`**
Drizzle ORM configuration and schema. The schema defines three tables with foreign key relationships and CASCADE delete behavior. The client exports a type-safe database connection.

**`app/types/`**
Centralized TypeScript types extending Drizzle's inferred types. Includes domain types (Category, Difficulty), input types (RecipeInput), and composite types (RecipeWithDetails).

---

## Component Hierarchy

```mermaid
graph TD
    Page[page.tsx - Server]

    Stats[Stats Display - Server]
    FilterBar[FilterBar - Client]
    RecipeList[RecipeList - Server]
    CreateButton[Create Button - Client]

    RecipeCard1[RecipeCard - Client]
    RecipeCard2[RecipeCard - Client]
    RecipeCardN[RecipeCard - Client]

    RecipeForm[RecipeForm Dialog - Client]
    IngredientFields[Dynamic Ingredient Fields]
    InstructionFields[Dynamic Instruction Fields]

    RecipeDetail[RecipeDetail Modal - Server]
    IngredientList[IngredientList]
    InstructionList[InstructionList]
    RecipeActions[Action Buttons - Client]

    Page --> Stats
    Page --> FilterBar
    Page --> RecipeList
    Page --> CreateButton

    RecipeList --> RecipeCard1
    RecipeList --> RecipeCard2
    RecipeList --> RecipeCardN

    CreateButton -.opens.-> RecipeForm
    RecipeCard1 -.opens.-> RecipeForm
    RecipeCard1 -.opens.-> RecipeDetail

    RecipeForm --> IngredientFields
    RecipeForm --> InstructionFields

    RecipeDetail --> IngredientList
    RecipeDetail --> InstructionList
    RecipeDetail --> RecipeActions

    classDef server fill:#e1f5ff,stroke:#0066cc
    classDef client fill:#fff4e1,stroke:#cc8800

    class Page,Stats,RecipeList,RecipeDetail server
    class FilterBar,CreateButton,RecipeCard1,RecipeCard2,RecipeCardN,RecipeForm,RecipeActions client
```

### Component Breakdown

**Server Components** (Blue)
- `page.tsx`: Main page, orchestrates layout and data flow
- `RecipeList`: Fetches filtered recipes via server action
- `RecipeDetail`: Fetches single recipe with all related data
- Stats Display: Shows aggregate statistics

**Client Components** (Orange)
- `FilterBar`: Search input and filter controls, updates URL params
- `RecipeForm`: Dialog with dynamic arrays for ingredients/instructions
- `RecipeCard`: Interactive card with favorite toggle, edit, delete
- Action Buttons: Favorite toggle, edit, delete operations

---

## Data Flow

### Recipe Creation Flow

```mermaid
sequenceDiagram
    actor User
    participant Form as RecipeForm (Client)
    participant Action as createRecipe (Server)
    participant DB as Drizzle ORM
    participant PG as PostgreSQL
    participant UI as Page (Server)

    User->>Form: Fill form + Add ingredients + Add steps
    User->>Form: Click Submit
    Form->>Action: Call createRecipe(data)

    Action->>Action: Validate input
    Action->>DB: Begin transaction

    DB->>PG: INSERT INTO recipes
    PG-->>DB: Return recipe.id

    loop For each ingredient
        DB->>PG: INSERT INTO ingredients (recipeId, order)
    end

    loop For each instruction
        DB->>PG: INSERT INTO instructions (recipeId, step)
    end

    DB->>PG: COMMIT transaction
    PG-->>DB: Success

    Action->>Action: revalidatePath('/')
    Action-->>Form: Success response

    Form->>Form: Close dialog
    UI->>UI: Auto-refresh (RSC)
    UI->>User: Show updated recipe list
```

### Recipe Update Flow

```mermaid
sequenceDiagram
    actor User
    participant Form as RecipeForm (Client)
    participant Action as updateRecipe (Server)
    participant DB as Drizzle ORM
    participant PG as PostgreSQL

    User->>Form: Edit recipe
    Form->>Action: Call updateRecipe(id, data)

    Action->>DB: Begin transaction

    DB->>PG: UPDATE recipes SET ... WHERE id = ?
    DB->>PG: DELETE FROM ingredients WHERE recipe_id = ?
    DB->>PG: DELETE FROM instructions WHERE recipe_id = ?

    loop For each new ingredient
        DB->>PG: INSERT INTO ingredients
    end

    loop For each new instruction
        DB->>PG: INSERT INTO instructions
    end

    DB->>PG: COMMIT transaction
    Action->>Action: revalidatePath('/')
    Action-->>Form: Success
```

### Filter & Search Flow

```mermaid
sequenceDiagram
    actor User
    participant Filter as FilterBar (Client)
    participant Router as Next.js Router
    participant Page as page.tsx (Server)
    participant Action as getRecipes (Server)
    participant DB as Drizzle ORM

    User->>Filter: Type search / Select filters
    Filter->>Router: Update URL params
    Router->>Page: Re-render with new params
    Page->>Action: getRecipes(filters)

    Action->>DB: Build WHERE clauses
    DB->>DB: Apply filters (category, difficulty, time)
    DB->>DB: Apply search (ILIKE on title, description)
    DB->>DB: Join ingredients for search

    DB-->>Action: Filtered recipes
    Action-->>Page: Return recipes
    Page-->>User: Render filtered list
```

---

## Drizzle ORM Architecture

### Schema Design

**Three-Table Structure:**
```typescript
recipes (1) ─┬→ (N) ingredients
             └→ (N) instructions
```

**Key Features:**
- UUID primary keys for all tables
- Enum types for category and difficulty (type-safe)
- Foreign keys with `onDelete: 'cascade'`
- Timestamps for audit trail
- Order fields for maintaining list sequence

### Table Relationships

```mermaid
erDiagram
    RECIPES ||--o{ INGREDIENTS : contains
    RECIPES ||--o{ INSTRUCTIONS : contains

    RECIPES {
        uuid id PK
        text title
        text description
        enum category
        enum difficulty
        int prep_time
        int cook_time
        int servings
        text image_url
        bool is_favorite
        timestamp created_at
        timestamp updated_at
    }

    INGREDIENTS {
        uuid id PK
        uuid recipe_id FK
        text name
        text amount
        text unit
        int order
    }

    INSTRUCTIONS {
        uuid id PK
        uuid recipe_id FK
        int step
        text description
    }
```

### Transaction Strategy

**Multi-Table Operations:**
```typescript
// Create Recipe (3 inserts in 1 transaction)
await db.transaction(async (tx) => {
  const [recipe] = await tx.insert(recipes).values(recipeData).returning()

  await tx.insert(ingredients).values(
    ingredientsData.map((ing, idx) => ({
      ...ing,
      recipeId: recipe.id,
      order: idx
    }))
  )

  await tx.insert(instructions).values(
    instructionsData.map(inst => ({
      ...inst,
      recipeId: recipe.id
    }))
  )
})
```

**Benefits:**
- Atomicity: All inserts succeed or all fail
- Consistency: No orphaned ingredients/instructions
- Isolation: Concurrent operations don't interfere
- Durability: Data persisted reliably

### Query Patterns

**Filtered Queries:**
```typescript
const query = db.select().from(recipes)

// Dynamic WHERE clauses
if (category !== 'all') {
  query.where(eq(recipes.category, category))
}

// Full-text search
if (search) {
  query.where(
    or(
      ilike(recipes.title, `%${search}%`),
      ilike(recipes.description, `%${search}%`)
    )
  )
}
```

**Joined Queries:**
```typescript
const recipe = await db
  .select()
  .from(recipes)
  .where(eq(recipes.id, id))
  .leftJoin(ingredients, eq(ingredients.recipeId, recipes.id))
  .leftJoin(instructions, eq(instructions.recipeId, recipes.id))
  .orderBy(asc(ingredients.order), asc(instructions.step))
```

---

## Tech Stack Details

### Next.js 14 Features

**App Router:**
- File-based routing with Server Components by default
- Nested layouts for consistent UI structure
- Streaming and suspense for progressive loading

**Server Components:**
- Direct database access (no API route needed)
- Reduced client JavaScript bundle
- Automatic request memoization

**Server Actions:**
- Type-safe RPC-style mutations
- Integrated with React's useFormState/useFormStatus
- Automatic revalidation after mutations

### Drizzle ORM vs Prisma

**Why Drizzle:**
- Thinner abstraction layer (closer to SQL)
- Better TypeScript performance (faster compilation)
- No schema.prisma file (schema in TypeScript)
- Lighter runtime bundle
- SQL-like query builder

**Trade-offs:**
- Less mature ecosystem than Prisma
- Fewer built-in utilities (no middleware)
- Manual migration management (vs Prisma's auto-migrate)

### PostgreSQL Relationships

**CASCADE Delete:**
```sql
-- When recipe deleted, all related data auto-deleted
DELETE FROM recipes WHERE id = ?
-- Automatically cascades to ingredients and instructions
```

**Indexes for Performance:**
```sql
-- Optimize filter queries
CREATE INDEX idx_recipes_category ON recipes(category);
CREATE INDEX idx_recipes_difficulty ON recipes(difficulty);
CREATE INDEX idx_recipes_favorite ON recipes(is_favorite);

-- Optimize joins
CREATE INDEX idx_ingredients_recipe ON ingredients(recipe_id);
CREATE INDEX idx_instructions_recipe ON instructions(recipe_id);
```

### shadcn/ui Components

**Used Components:**
- `Dialog`: Recipe form modal
- `Input`: Text and number inputs
- `Textarea`: Long text (description, instructions)
- `Select`: Dropdowns (category, difficulty)
- `Button`: Actions and submissions
- `Card`: Recipe display container
- `Badge`: Category and difficulty indicators

**Benefits:**
- Copy-paste components (no NPM package)
- Full customization (owns the code)
- Tailwind CSS integration
- Radix UI accessibility primitives

---

## Key Design Decisions

### 1. Server vs Client Components

**Decision:** Use Server Components by default, Client Components only for interactivity.

**Rationale:**
- Reduces JavaScript sent to client
- Direct database access in Server Components
- Better SEO and initial page load
- Client Components only where state/events needed

**Examples:**
- `RecipeList` (Server): Fetches data, renders cards
- `RecipeCard` (Client): Click handlers, favorite toggle
- `RecipeDetail` (Server): Fetches recipe with relations
- `RecipeForm` (Client): Form state, dynamic field arrays

### 2. Transaction Strategy

**Decision:** Wrap all multi-table operations in database transactions.

**Rationale:**
- Prevents partial recipe creation (e.g., recipe saved but ingredients fail)
- Ensures data consistency
- Simplifies error handling (rollback on failure)

**Implementation:**
```typescript
// ALL create/update operations use transactions
await db.transaction(async (tx) => {
  // Multiple inserts/updates here
})
```

### 3. Dynamic Form Fields

**Decision:** Use React state to manage arrays of ingredients/instructions.

**Approach:**
```typescript
const [ingredients, setIngredients] = useState([
  { name: '', amount: '', unit: '' }
])

const addIngredient = () => {
  setIngredients([...ingredients, { name: '', amount: '', unit: '' }])
}

const removeIngredient = (index) => {
  setIngredients(ingredients.filter((_, i) => i !== index))
}
```

**Benefits:**
- Flexible number of inputs
- Preserves order during add/remove
- Simple validation (check for empty fields)

### 4. Order Management

**Decision:** Use explicit `order` field for ingredients, `step` field for instructions.

**Rationale:**
- Array indexes not reliable across operations
- Database has no inherent order without explicit field
- Allows future drag-and-drop reordering
- Consistent ordering in queries

**Implementation:**
```typescript
// Save with explicit order
ingredients.map((ing, idx) => ({
  ...ing,
  order: idx
}))

// Query with order
await db.select()
  .from(ingredients)
  .orderBy(asc(ingredients.order))
```

### 5. Filter Architecture

**Decision:** Use URL search params for filter state.

**Benefits:**
- Shareable URLs with active filters
- Browser back/forward works correctly
- Server Component can read params directly
- No need for client-side state management

**Implementation:**
```typescript
// Client: Update URL
const router = useRouter()
router.push(`/?category=${category}&search=${search}`)

// Server: Read params
export default async function Page({ searchParams }) {
  const recipes = await getRecipes(searchParams)
}
```

### 6. Type Safety Strategy

**Decision:** Infer types from Drizzle schema, extend for domain types.

**Approach:**
```typescript
// Base types from Drizzle
export type Recipe = typeof recipes.$inferSelect
export type NewRecipe = typeof recipes.$inferInsert

// Domain types
export type Category = 'korean' | 'western' | ...
export type RecipeInput = { ... }  // For form submissions
export type RecipeWithDetails = Recipe & {
  ingredients: Ingredient[]
  instructions: Instruction[]
}
```

**Benefits:**
- Single source of truth (database schema)
- Compile-time validation
- IDE autocomplete
- Refactoring safety

### 7. Error Handling

**Decision:** Try-catch in Server Actions, return error objects instead of throwing.

**Pattern:**
```typescript
export async function createRecipe(data: RecipeInput) {
  try {
    await db.transaction(...)
    revalidatePath('/')
    return { success: true }
  } catch (error) {
    return { success: false, error: 'Failed to create recipe' }
  }
}
```

**Benefits:**
- Client can display error messages
- No unhandled promise rejections
- Transaction auto-rolls back on error
- Clear error boundaries

### 8. Revalidation Strategy

**Decision:** Revalidate root path after all mutations.

**Implementation:**
```typescript
import { revalidatePath } from 'next/cache'

export async function createRecipe(...) {
  // ... mutation logic
  revalidatePath('/')  // Triggers Server Component re-render
}
```

**Effect:**
- Automatic UI update after mutations
- No manual cache invalidation
- No stale data
- Works with Server Components

---

## Performance Considerations

**Database Indexes:**
- Index on foreign keys (recipe_id)
- Index on filter columns (category, difficulty, is_favorite)
- Index on created_at for sorting

**Query Optimization:**
- Use SELECT with specific columns (not SELECT *)
- Limit/offset for pagination (future)
- Avoid N+1 queries (use joins or batch)

**Bundle Optimization:**
- Server Components reduce client JS
- Dynamic imports for heavy components
- shadcn/ui tree-shakeable

**Caching:**
- Next.js automatically caches fetch() calls
- React Server Component deduplication
- Database connection pooling

---

## Future Enhancements

**Pagination:**
- Add LIMIT/OFFSET to queries
- Implement infinite scroll or page numbers

**Search Optimization:**
- PostgreSQL full-text search (tsvector)
- Search index on ingredients table
- Highlight matching terms

**Image Upload:**
- Replace image URL with file upload
- Store in cloud storage (S3, Cloudinary)
- Image optimization and resizing

**Recipe Sharing:**
- Public/private recipe toggle
- Share links with slug URLs
- Social preview metadata

**Tagging System:**
- Add tags table (many-to-many)
- Tag-based filtering
- Popular tags display

**User Authentication:**
- Multiple users with recipes
- User-specific favorites
- Recipe ownership and permissions

---

## Development Workflow

**1. Database Changes:**
```bash
# Modify schema.ts
# Generate migration
npx drizzle-kit generate

# Apply migration
npx drizzle-kit push

# View data
npx drizzle-kit studio
```

**2. Component Development:**
```bash
# Add shadcn/ui component
npx shadcn-ui@latest add button

# Development server
npm run dev
```

**3. Type Safety:**
```bash
# Type check
npx tsc --noEmit

# Build (includes type check)
npm run build
```

---

## Debugging Tips

**Drizzle Studio:**
```bash
npx drizzle-kit studio
```
- View all tables and data
- Execute custom SQL queries
- Verify CASCADE deletes

**Server Component Logs:**
- `console.log` output appears in terminal (not browser)
- Check for SQL query logs
- Verify data structure

**Client Component Debugging:**
- Use React DevTools
- Check Network tab for Server Action calls
- Verify form data structure

**Database Issues:**
```bash
# Connect to PostgreSQL
docker exec -it [container] psql -U postgres

# View schema
\dt
\d recipes
```

---

**Document Version:** 1.0
**Last Updated:** 2026-01-10
**Related:** See `PRD.md` for requirements, `DATABASE.md` for schema details
