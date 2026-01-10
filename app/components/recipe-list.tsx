import { getRecipes } from '@/app/actions/recipes'
import { RecipeListClient } from './recipe-list-client'
import type { FilterState } from '@/types/recipe'

interface RecipeListProps {
  filters?: FilterState
}

export async function RecipeList({ filters }: RecipeListProps) {
  const recipes = await getRecipes(filters)

  return <RecipeListClient recipes={recipes} />
}
