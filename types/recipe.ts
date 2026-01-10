import type { Recipe, Ingredient, Instruction } from '@/lib/db/schema'

// Domain Types
export type Category = 'korean' | 'western' | 'chinese' | 'japanese' | 'dessert' | 'other'
export type Difficulty = 'easy' | 'medium' | 'hard'

// Input Types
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

// Combined Types
export type RecipeWithDetails = Recipe & {
  ingredients: Ingredient[]
  instructions: Instruction[]
}

// Filter Types
export type FilterState = {
  search?: string
  category?: Category | 'all'
  difficulty?: Difficulty | 'all'
  timeRange?: 'all' | 'under30' | '30to60' | 'over60'
  favoritesOnly?: boolean
}

// Stats Types
export type RecipeStats = {
  total: number
  byCategory: Record<Category, number>
  byDifficulty: Record<Difficulty, number>
  favorites: number
  avgCookTime: number
}

// Action Result Types
export type ActionResult<T = void> = {
  success: boolean
  error?: string
  data?: T
}
