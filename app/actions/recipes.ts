'use server'

import { revalidatePath } from 'next/cache'
import { eq, and, or, ilike, gte, lte, desc, asc, sql, exists } from 'drizzle-orm'
import { db } from '@/lib/db'
import { recipes, ingredients, instructions } from '@/lib/db/schema'
import type { RecipeInput, FilterState, RecipeWithDetails, ActionResult } from '@/types/recipe'

// Create Recipe with Transaction
export async function createRecipe(data: RecipeInput): Promise<ActionResult<{ id: string }>> {
  try {
    const result = await db.transaction(async (tx) => {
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

      // 2. Insert ingredients with order (filter empty items)
      const cleanedIngredients = data.ingredients.filter(
        (ing) => ing.name && ing.amount
      )
      if (cleanedIngredients.length > 0) {
        await tx.insert(ingredients).values(
          cleanedIngredients.map((ing, idx) => ({
            recipeId: recipe.id,
            name: ing.name,
            amount: ing.amount,
            unit: ing.unit,
            order: idx,
          }))
        )
      }

      // 3. Insert instructions with step (filter empty items)
      const cleanedInstructions = data.instructions.filter(
        (inst) => inst.description
      )
      if (cleanedInstructions.length > 0) {
        await tx.insert(instructions).values(
          cleanedInstructions.map((inst, idx) => ({
            recipeId: recipe.id,
            step: idx + 1,
            description: inst.description,
          }))
        )
      }

      return recipe
    })

    revalidatePath('/')
    return { success: true, data: { id: result.id } }
  } catch (error) {
    console.error('Failed to create recipe:', error)
    return { success: false, error: 'Failed to create recipe' }
  }
}

// Get Recipes with Filters
export async function getRecipes(filters?: FilterState) {
  try {
    const conditions = []

    // Category filter
    if (filters?.category && filters.category !== 'all') {
      conditions.push(eq(recipes.category, filters.category))
    }

    // Difficulty filter
    if (filters?.difficulty && filters.difficulty !== 'all') {
      conditions.push(eq(recipes.difficulty, filters.difficulty))
    }

    // Favorites filter
    if (filters?.favoritesOnly) {
      conditions.push(eq(recipes.isFavorite, true))
    }

    // Time range filter
    if (filters?.timeRange && filters.timeRange !== 'all') {
      const totalTime = sql<number>`${recipes.prepTime} + ${recipes.cookTime}`
      if (filters.timeRange === 'under30') {
        conditions.push(lte(totalTime, 30))
      } else if (filters.timeRange === '30to60') {
        conditions.push(and(gte(totalTime, 30), lte(totalTime, 60)))
      } else if (filters.timeRange === 'over60') {
        conditions.push(gte(totalTime, 60))
      }
    }

    // Search filter (title, description, ingredients)
    if (filters?.search) {
      const searchTerm = `%${filters.search}%`
      const titleMatch = ilike(recipes.title, searchTerm)
      const descMatch = ilike(recipes.description, searchTerm)

      // Ingredient search with subquery
      const ingredientMatch = exists(
        db
          .select()
          .from(ingredients)
          .where(
            and(
              eq(ingredients.recipeId, recipes.id),
              ilike(ingredients.name, searchTerm)
            )
          )
      )

      conditions.push(or(titleMatch, descMatch, ingredientMatch))
    }

    // Build query
    const query = db
      .select()
      .from(recipes)
      .orderBy(desc(recipes.createdAt))

    // Apply conditions
    const result = conditions.length > 0
      ? await query.where(and(...conditions))
      : await query

    return result
  } catch (error) {
    console.error('Failed to get recipes:', error)
    return []
  }
}

// Get Recipe by ID with Details
export async function getRecipeById(id: string): Promise<RecipeWithDetails | null> {
  try {
    const [recipe] = await db
      .select()
      .from(recipes)
      .where(eq(recipes.id, id))

    if (!recipe) return null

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

    return {
      ...recipe,
      ingredients: recipeIngredients,
      instructions: recipeInstructions,
    }
  } catch (error) {
    console.error('Failed to get recipe:', error)
    return null
  }
}

// Update Recipe with Transaction
export async function updateRecipe(
  id: string,
  data: RecipeInput
): Promise<ActionResult> {
  try {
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

      // 2. Delete existing ingredients and instructions
      await tx.delete(ingredients).where(eq(ingredients.recipeId, id))
      await tx.delete(instructions).where(eq(instructions.recipeId, id))

      // 3. Insert new ingredients with order recalculation
      const cleanedIngredients = data.ingredients.filter(
        (ing) => ing.name && ing.amount
      )
      if (cleanedIngredients.length > 0) {
        await tx.insert(ingredients).values(
          cleanedIngredients.map((ing, idx) => ({
            recipeId: id,
            name: ing.name,
            amount: ing.amount,
            unit: ing.unit,
            order: idx,
          }))
        )
      }

      // 4. Insert new instructions with step recalculation
      const cleanedInstructions = data.instructions.filter(
        (inst) => inst.description
      )
      if (cleanedInstructions.length > 0) {
        await tx.insert(instructions).values(
          cleanedInstructions.map((inst, idx) => ({
            recipeId: id,
            step: idx + 1,
            description: inst.description,
          }))
        )
      }
    })

    revalidatePath('/')
    return { success: true }
  } catch (error) {
    console.error('Failed to update recipe:', error)
    return { success: false, error: 'Failed to update recipe' }
  }
}

// Delete Recipe (CASCADE handles relations)
export async function deleteRecipe(id: string): Promise<ActionResult> {
  try {
    await db.delete(recipes).where(eq(recipes.id, id))
    revalidatePath('/')
    return { success: true }
  } catch (error) {
    console.error('Failed to delete recipe:', error)
    return { success: false, error: 'Failed to delete recipe' }
  }
}

// Toggle Favorite
export async function toggleFavorite(id: string): Promise<ActionResult> {
  try {
    const [recipe] = await db
      .select({ isFavorite: recipes.isFavorite })
      .from(recipes)
      .where(eq(recipes.id, id))

    if (!recipe) {
      return { success: false, error: 'Recipe not found' }
    }

    await db
      .update(recipes)
      .set({ isFavorite: !recipe.isFavorite })
      .where(eq(recipes.id, id))

    revalidatePath('/')
    return { success: true }
  } catch (error) {
    console.error('Failed to toggle favorite:', error)
    return { success: false, error: 'Failed to toggle favorite' }
  }
}
