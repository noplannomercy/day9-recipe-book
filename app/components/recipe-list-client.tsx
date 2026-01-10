'use client'

import { useState } from 'react'
import { RecipeCard } from './recipe-card'
import { RecipeForm } from './recipe-form'
import type { Recipe } from '@/lib/db/schema'
import type { RecipeWithDetails } from '@/types/recipe'

interface RecipeListClientProps {
  recipes: Recipe[]
}

export function RecipeListClient({ recipes }: RecipeListClientProps) {
  const [editingRecipe, setEditingRecipe] = useState<RecipeWithDetails | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  const handleEdit = async (recipeId: string) => {
    // Fetch full recipe details for editing
    const { getRecipeById } = await import('@/app/actions/recipes')
    const recipe = await getRecipeById(recipeId)
    if (recipe) {
      setEditingRecipe(recipe)
      setFormOpen(true)
    }
  }

  const handleFormClose = () => {
    setFormOpen(false)
    setEditingRecipe(null)
  }

  if (recipes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="text-6xl mb-4">🍳</div>
        <h2 className="text-2xl font-semibold mb-2">레시피가 없습니다</h2>
        <p className="text-muted-foreground">첫 번째 레시피를 추가해보세요!</p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} onEdit={handleEdit} />
        ))}
      </div>

      <RecipeForm
        recipe={editingRecipe || undefined}
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) {
            setEditingRecipe(null)
          }
        }}
      />
    </>
  )
}
