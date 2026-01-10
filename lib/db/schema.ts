import { pgTable, text, integer, boolean, timestamp, uuid, pgEnum, index } from 'drizzle-orm/pg-core'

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
}, (table) => [
  index('idx_recipes_category').on(table.category),
  index('idx_recipes_difficulty').on(table.difficulty),
  index('idx_recipes_favorite').on(table.isFavorite),
  index('idx_recipes_created').on(table.createdAt),
])

export const ingredients = pgTable('ingredients', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipeId: uuid('recipe_id').references(() => recipes.id, { onDelete: 'cascade' }).notNull(),
  name: text('name').notNull(),
  amount: text('amount').notNull(),
  unit: text('unit'),
  order: integer('order').notNull(),
}, (table) => [
  index('idx_ingredients_recipe').on(table.recipeId),
])

export const instructions = pgTable('instructions', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipeId: uuid('recipe_id').references(() => recipes.id, { onDelete: 'cascade' }).notNull(),
  step: integer('step').notNull(),
  description: text('description').notNull(),
}, (table) => [
  index('idx_instructions_recipe').on(table.recipeId),
])

// Type Inference
export type Recipe = typeof recipes.$inferSelect
export type NewRecipe = typeof recipes.$inferInsert
export type Ingredient = typeof ingredients.$inferSelect
export type NewIngredient = typeof ingredients.$inferInsert
export type Instruction = typeof instructions.$inferSelect
export type NewInstruction = typeof instructions.$inferInsert
