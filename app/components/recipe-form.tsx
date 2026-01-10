'use client'

import { useState } from 'react'
import { createRecipe, updateRecipe } from '@/app/actions/recipes'
import { CATEGORIES, DIFFICULTIES } from '@/lib/constants'
import type { RecipeWithDetails, Category, Difficulty } from '@/types/recipe'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface RecipeFormProps {
  recipe?: RecipeWithDetails
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface IngredientField {
  name: string
  amount: string
  unit: string
}

interface InstructionField {
  description: string
}

export function RecipeForm({ recipe, open, onOpenChange }: RecipeFormProps) {
  // Form state
  const [title, setTitle] = useState(recipe?.title || '')
  const [description, setDescription] = useState(recipe?.description || '')
  const [category, setCategory] = useState<Category>(recipe?.category || 'korean')
  const [difficulty, setDifficulty] = useState<Difficulty>(recipe?.difficulty || 'easy')
  const [prepTime, setPrepTime] = useState(recipe?.prepTime?.toString() || '')
  const [cookTime, setCookTime] = useState(recipe?.cookTime?.toString() || '')
  const [servings, setServings] = useState(recipe?.servings?.toString() || '')
  const [imageUrl, setImageUrl] = useState(recipe?.imageUrl || '')

  // Dynamic arrays
  const [ingredients, setIngredients] = useState<IngredientField[]>(
    recipe?.ingredients?.map(ing => ({
      name: ing.name,
      amount: ing.amount,
      unit: ing.unit || '',
    })) || [{ name: '', amount: '', unit: '' }]
  )

  const [instructions, setInstructions] = useState<InstructionField[]>(
    recipe?.instructions?.map(inst => ({
      description: inst.description,
    })) || [{ description: '' }]
  )

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Ingredient handlers
  const addIngredient = () => {
    setIngredients([...ingredients, { name: '', amount: '', unit: '' }])
  }

  const removeIngredient = (index: number) => {
    if (ingredients.length > 1) {
      setIngredients(ingredients.filter((_, i) => i !== index))
    }
  }

  const updateIngredient = (index: number, field: keyof IngredientField, value: string) => {
    const updated = [...ingredients]
    updated[index][field] = value
    setIngredients(updated)
  }

  // Instruction handlers
  const addInstruction = () => {
    setInstructions([...instructions, { description: '' }])
  }

  const removeInstruction = (index: number) => {
    if (instructions.length > 1) {
      setInstructions(instructions.filter((_, i) => i !== index))
    }
  }

  const updateInstruction = (index: number, value: string) => {
    const updated = [...instructions]
    updated[index].description = value
    setInstructions(updated)
  }

  // Validation
  const validate = () => {
    if (!title.trim()) {
      setError('제목을 입력해주세요')
      return false
    }

    const prepTimeNum = parseInt(prepTime)
    const cookTimeNum = parseInt(cookTime)
    const servingsNum = parseInt(servings)

    if (!prepTimeNum || prepTimeNum <= 0) {
      setError('준비 시간을 올바르게 입력해주세요 (1분 이상)')
      return false
    }

    if (!cookTimeNum || cookTimeNum <= 0) {
      setError('조리 시간을 올바르게 입력해주세요 (1분 이상)')
      return false
    }

    if (!servingsNum || servingsNum <= 0) {
      setError('인분을 올바르게 입력해주세요 (1인분 이상)')
      return false
    }

    const validIngredients = ingredients.filter(ing => ing.name && ing.amount)
    if (validIngredients.length === 0) {
      setError('최소 1개 이상의 재료를 입력해주세요')
      return false
    }

    const validInstructions = instructions.filter(inst => inst.description)
    if (validInstructions.length === 0) {
      setError('최소 1개 이상의 조리법을 입력해주세요')
      return false
    }

    return true
  }

  // Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (isSubmitting) return

    setError(null)

    if (!validate()) return

    setIsSubmitting(true)

    try {
      // Filter empty items before submit
      const cleanedIngredients = ingredients
        .filter(ing => ing.name && ing.amount)
        .map(ing => ({
          name: ing.name.trim(),
          amount: ing.amount.trim(),
          unit: ing.unit?.trim() || undefined,
        }))

      const cleanedInstructions = instructions
        .filter(inst => inst.description)
        .map((inst, idx) => ({
          step: idx + 1,
          description: inst.description.trim(),
        }))

      const data = {
        title: title.trim(),
        description: description?.trim() || undefined,
        category,
        difficulty,
        prepTime: parseInt(prepTime),
        cookTime: parseInt(cookTime),
        servings: parseInt(servings),
        imageUrl: imageUrl?.trim() || undefined,
        ingredients: cleanedIngredients,
        instructions: cleanedInstructions,
      }

      const result = recipe
        ? await updateRecipe(recipe.id, data)
        : await createRecipe(data)

      if (result.success) {
        resetForm()
        onOpenChange(false)
      } else {
        setError(result.error || '저장에 실패했습니다')
      }
    } catch (err) {
      setError('오류가 발생했습니다')
      console.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Reset form
  const resetForm = () => {
    setTitle('')
    setDescription('')
    setCategory('korean')
    setDifficulty('easy')
    setPrepTime('')
    setCookTime('')
    setServings('')
    setImageUrl('')
    setIngredients([{ name: '', amount: '', unit: '' }])
    setInstructions([{ description: '' }])
    setError(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{recipe ? '레시피 수정' : '새 레시피'}</DialogTitle>
          <DialogDescription>
            {recipe ? '레시피를 수정합니다' : '새로운 레시피를 추가합니다'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">제목 *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="레시피 제목"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <Label htmlFor="description">설명</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="레시피 설명"
                disabled={isSubmitting}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">카테고리 *</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as Category)} disabled={isSubmitting}>
                  <SelectTrigger id="category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORIES).map(([key, { label, icon }]) => (
                      <SelectItem key={key} value={key}>
                        {icon} {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="difficulty">난이도 *</Label>
                <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty)} disabled={isSubmitting}>
                  <SelectTrigger id="difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(DIFFICULTIES).map(([key, { label, stars }]) => (
                      <SelectItem key={key} value={key}>
                        {stars} {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="prepTime">준비 시간 (분) *</Label>
                <Input
                  id="prepTime"
                  type="number"
                  min="1"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  placeholder="15"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="cookTime">조리 시간 (분) *</Label>
                <Input
                  id="cookTime"
                  type="number"
                  min="1"
                  value={cookTime}
                  onChange={(e) => setCookTime(e.target.value)}
                  placeholder="30"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="servings">인분 *</Label>
                <Input
                  id="servings"
                  type="number"
                  min="1"
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  placeholder="2"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="imageUrl">이미지 URL</Label>
              <Input
                id="imageUrl"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Ingredients */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>재료 *</Label>
              <Button type="button" variant="outline" size="sm" onClick={addIngredient} disabled={isSubmitting}>
                + 재료 추가
              </Button>
            </div>

            {ingredients.map((ing, idx) => (
              <div key={idx} className="flex gap-2">
                <Input
                  placeholder="재료명"
                  value={ing.name}
                  onChange={(e) => updateIngredient(idx, 'name', e.target.value)}
                  disabled={isSubmitting}
                  className="flex-1"
                />
                <Input
                  placeholder="양"
                  value={ing.amount}
                  onChange={(e) => updateIngredient(idx, 'amount', e.target.value)}
                  disabled={isSubmitting}
                  className="w-24"
                />
                <Input
                  placeholder="단위"
                  value={ing.unit}
                  onChange={(e) => updateIngredient(idx, 'unit', e.target.value)}
                  disabled={isSubmitting}
                  className="w-20"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeIngredient(idx)}
                  disabled={isSubmitting || ingredients.length === 1}
                >
                  ✕
                </Button>
              </div>
            ))}
          </div>

          {/* Instructions */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>조리법 *</Label>
              <Button type="button" variant="outline" size="sm" onClick={addInstruction} disabled={isSubmitting}>
                + 단계 추가
              </Button>
            </div>

            {instructions.map((inst, idx) => (
              <div key={idx} className="flex gap-2">
                <div className="flex items-center justify-center w-8 text-sm text-muted-foreground">
                  {idx + 1}.
                </div>
                <Textarea
                  placeholder="조리 방법을 입력하세요"
                  value={inst.description}
                  onChange={(e) => updateInstruction(idx, e.target.value)}
                  disabled={isSubmitting}
                  rows={2}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeInstruction(idx)}
                  disabled={isSubmitting || instructions.length === 1}
                >
                  ✕
                </Button>
              </div>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-sm text-red-500 bg-red-50 p-3 rounded">
              {error}
            </div>
          )}

          {/* Footer */}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              취소
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? '저장 중...' : recipe ? '수정' : '추가'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
