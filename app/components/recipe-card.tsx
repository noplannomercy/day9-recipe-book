'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { toggleFavorite, deleteRecipe } from '@/app/actions/recipes'
import { CATEGORIES, DIFFICULTIES } from '@/lib/constants'
import type { Recipe } from '@/lib/db/schema'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface RecipeCardProps {
  recipe: Recipe
  onEdit?: (recipeId: string) => void
}

export function RecipeCard({ recipe, onEdit }: RecipeCardProps) {
  const [isFavorite, setIsFavorite] = useState(recipe.isFavorite)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const totalTime = recipe.prepTime + recipe.cookTime
  const categoryInfo = CATEGORIES[recipe.category]
  const difficultyInfo = DIFFICULTIES[recipe.difficulty]

  const handleFavoriteToggle = async (e: React.MouseEvent) => {
    e.preventDefault() // Prevent link navigation
    e.stopPropagation()

    const result = await toggleFavorite(recipe.id)
    if (result.success) {
      setIsFavorite(!isFavorite)
    }
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onEdit?.(recipe.id)
  }

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowDeleteDialog(true)
  }

  const handleDeleteConfirm = async () => {
    if (isDeleting) return

    setIsDeleting(true)
    try {
      const result = await deleteRecipe(recipe.id)
      if (result.success) {
        setShowDeleteDialog(false)
        // Recipe will disappear due to revalidation
      } else {
        alert(result.error || '삭제에 실패했습니다')
        setIsDeleting(false)
      }
    } catch (error) {
      alert('삭제 중 오류가 발생했습니다')
      setIsDeleting(false)
    }
  }

  return (
    <>
      <Link href={`/recipes/${recipe.id}`}>
        <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col">
          {/* Image */}
          <div className="relative w-full h-48 bg-muted">
            {recipe.imageUrl ? (
              <Image
                src={recipe.imageUrl}
                alt={recipe.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                onError={(e) => {
                  // Hide broken image
                  e.currentTarget.style.display = 'none'
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-4xl">
                {categoryInfo.icon}
              </div>
            )}

            {/* Favorite button overlay */}
            <button
              onClick={handleFavoriteToggle}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-md transition-colors"
              aria-label={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
            >
              {isFavorite ? '⭐' : '☆'}
            </button>
          </div>

          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-lg leading-tight line-clamp-2">
                {recipe.title}
              </h3>
            </div>

            {/* Category and Difficulty badges */}
            <div className="flex gap-2 mt-2">
              <Badge variant="secondary" className="text-xs">
                {categoryInfo.icon} {categoryInfo.label}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {difficultyInfo.stars} {difficultyInfo.label}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="pb-3 flex-1">
            {recipe.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {recipe.description}
              </p>
            )}

            {/* Time info */}
            <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <span>⏱️</span>
                <span>{totalTime}분</span>
              </div>
              <div className="flex items-center gap-1">
                <span>👥</span>
                <span>{recipe.servings}인분</span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="pt-3 border-t flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="flex-1"
            >
              수정
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteClick}
              className="flex-1 text-destructive hover:text-destructive"
            >
              삭제
            </Button>
          </CardFooter>
        </Card>
      </Link>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>레시피 삭제</DialogTitle>
            <DialogDescription>
              &quot;{recipe.title}&quot;를(을) 정말 삭제하시겠습니까?
              <br />
              이 작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
            >
              취소
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
            >
              {isDeleting ? '삭제 중...' : '삭제'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
