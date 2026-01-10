# Recipe Book

## Tech Stack
Next.js 14 (App Router) | TypeScript (strict) | PostgreSQL | Drizzle ORM | shadcn/ui

## Commands
```bash
npm run dev                    # Development server
npx drizzle-kit generate       # Generate migrations
npx drizzle-kit push           # Apply migrations
npx drizzle-kit studio         # Database GUI
```

## Database
Shared PostgreSQL `budget-tracker-db:5432`. Connection: `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/recipe_book`

## Project Structure
`app/actions/` Server Actions | `app/components/` React | `app/lib/db/` Drizzle (3 tables) | `app/types/` TypeScript

## TDD Workflow
CRITICAL: Test-Driven Development - Write test FIRST, then implement, then refactor.
Each Phase: Test → Code → Verify

YOU MUST:
- Write tests before implementation
- Run tests after each feature
- Phase 1: Schema validation (Drizzle Studio)
- Phase 2: Server Action tests (manual/console)
- Phase 3-6: Component tests (browser)

## Next.js Rules
IMPORTANT: Server Components by default. `'use client'` only for interactivity.
- `'use server'` required for Server Actions
- NEVER query database in Client Components
- ALWAYS use revalidatePath() after mutations

## Drizzle Rules
YOU MUST: Use transactions for multi-table ops | CASCADE on FKs | `order` field for lists
NEVER: Skip transactions | Forget CASCADE | Hardcode enums (use constants.ts)

## TypeScript Rules
strict mode | NEVER use `any` | Use Drizzle inferred types: `typeof recipes.$inferSelect`

## Component Pattern
Server: RecipeList, RecipeDetail | Client: RecipeForm, FilterBar, RecipeCard

## Testing Checklist
1. Manual browser testing
2. Drizzle Studio data verification
3. CASCADE delete (recipe → ingredients/instructions gone)
4. Transaction rollback on error

## Critical Rules
- Validate: title required, times > 0, servings > 0
- Handle empty states | Order by order/step field | URL params for filters

## Docs
`docs/PRD.md` | `docs/ARCHITECTURE.md` | `docs/DATABASE.md`
