import type { RecipeWithDetails } from '@/types/recipe'

interface IngredientListProps {
  ingredients: RecipeWithDetails['ingredients']
}

export function IngredientList({ ingredients }: IngredientListProps) {
  if (!ingredients || ingredients.length === 0) {
    return <p className="text-sm text-muted-foreground">재료 정보가 없습니다.</p>
  }

  return (
    <ul className="space-y-2">
      {ingredients.map((ingredient) => (
        <li key={ingredient.id} className="flex items-start">
          <span className="mr-2 text-muted-foreground">•</span>
          <span>
            <span className="font-medium">{ingredient.name}</span>
            <span className="text-muted-foreground ml-2">
              {ingredient.amount}
              {ingredient.unit && ingredient.unit}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
