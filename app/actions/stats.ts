'use server'

import { eq, count, avg, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { recipes } from '@/lib/db/schema'
import type { RecipeStats, Category, Difficulty } from '@/types/recipe'

export async function getRecipeStats(): Promise<RecipeStats> {
  try {
    // Total recipes
    const [{ total }] = await db
      .select({ total: count() })
      .from(recipes)

    // By category
    const byCategoryResults = await db
      .select({
        category: recipes.category,
        count: count(),
      })
      .from(recipes)
      .groupBy(recipes.category)

    const byCategory: Record<Category, number> = {
      korean: 0,
      western: 0,
      chinese: 0,
      japanese: 0,
      dessert: 0,
      other: 0,
    }
    byCategoryResults.forEach((row) => {
      byCategory[row.category as Category] = row.count
    })

    // By difficulty
    const byDifficultyResults = await db
      .select({
        difficulty: recipes.difficulty,
        count: count(),
      })
      .from(recipes)
      .groupBy(recipes.difficulty)

    const byDifficulty: Record<Difficulty, number> = {
      easy: 0,
      medium: 0,
      hard: 0,
    }
    byDifficultyResults.forEach((row) => {
      byDifficulty[row.difficulty as Difficulty] = row.count
    })

    // Favorites count
    const [{ favorites }] = await db
      .select({ favorites: count() })
      .from(recipes)
      .where(eq(recipes.isFavorite, true))

    // Average cook time
    const [{ avgTime }] = await db
      .select({ avgTime: avg(recipes.cookTime) })
      .from(recipes)

    return {
      total,
      byCategory,
      byDifficulty,
      favorites,
      avgCookTime: Math.round(Number(avgTime) || 0),
    }
  } catch (error) {
    console.error('Failed to get recipe stats:', error)
    return {
      total: 0,
      byCategory: { korean: 0, western: 0, chinese: 0, japanese: 0, dessert: 0, other: 0 },
      byDifficulty: { easy: 0, medium: 0, hard: 0 },
      favorites: 0,
      avgCookTime: 0,
    }
  }
}
