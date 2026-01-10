import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { getRecipeById } from '@/app/actions/recipes'
import { CATEGORIES, DIFFICULTIES } from '@/lib/constants'
import { IngredientList } from './ingredient-list'
import { InstructionList } from './instruction-list'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface RecipeDetailProps {
  recipeId: string
}

export async function RecipeDetail({ recipeId }: RecipeDetailProps) {
  const recipe = await getRecipeById(recipeId)

  if (!recipe) {
    notFound()
  }

  const categoryInfo = CATEGORIES[recipe.category]
  const difficultyInfo = DIFFICULTIES[recipe.difficulty]
  const totalTime = recipe.prepTime + recipe.cookTime

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back button */}
      <Link href="/">
        <Button variant="ghost" size="sm" className="mb-4">
          ← 목록으로
        </Button>
      </Link>

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <h1 className="text-3xl font-bold">{recipe.title}</h1>
          {recipe.isFavorite && (
            <span className="text-2xl" aria-label="즐겨찾기">
              ⭐
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="secondary">
            {categoryInfo.icon} {categoryInfo.label}
          </Badge>
          <Badge variant="outline">
            {difficultyInfo.stars} {difficultyInfo.label}
          </Badge>
        </div>

        {recipe.description && (
          <p className="text-muted-foreground leading-relaxed">
            {recipe.description}
          </p>
        )}
      </div>

      {/* Image */}
      {recipe.imageUrl && (
        <div className="relative w-full h-64 md:h-96 rounded-lg overflow-hidden mb-8 bg-muted">
          <Image
            src={recipe.imageUrl}
            alt={recipe.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 896px"
            priority
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        </div>
      )}

      {/* Recipe Info Grid */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-muted-foreground font-normal">
              준비 시간
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{recipe.prepTime}분</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-muted-foreground font-normal">
              조리 시간
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{recipe.cookTime}분</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-muted-foreground font-normal">
              인분
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{recipe.servings}인분</p>
          </CardContent>
        </Card>
      </div>

      <div className="bg-muted/50 rounded-lg p-4 mb-8 flex items-center gap-2 text-sm">
        <span>⏱️</span>
        <span>
          총 소요 시간: <strong>{totalTime}분</strong>
        </span>
      </div>

      {/* Ingredients Section */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
          <span>📝</span>
          <span>재료</span>
        </h2>
        <Card>
          <CardContent className="pt-6">
            <IngredientList ingredients={recipe.ingredients} />
          </CardContent>
        </Card>
      </section>

      {/* Instructions Section */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
          <span>👨‍🍳</span>
          <span>조리법</span>
        </h2>
        <Card>
          <CardContent className="pt-6">
            <InstructionList instructions={recipe.instructions} />
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <div className="text-center text-sm text-muted-foreground mt-12 pt-6 border-t">
        <p>
          작성일: {new Date(recipe.createdAt).toLocaleDateString('ko-KR')}
        </p>
        {recipe.updatedAt.getTime() !== recipe.createdAt.getTime() && (
          <p className="mt-1">
            수정일: {new Date(recipe.updatedAt).toLocaleDateString('ko-KR')}
          </p>
        )}
      </div>
    </div>
  )
}
