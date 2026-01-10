import type { Category, Difficulty } from '@/types/recipe'

export const CATEGORIES: Record<Category, { label: string; icon: string }> = {
  korean: { label: '한식', icon: '🍜' },
  western: { label: '양식', icon: '🍝' },
  chinese: { label: '중식', icon: '🥟' },
  japanese: { label: '일식', icon: '🍱' },
  dessert: { label: '디저트', icon: '🍰' },
  other: { label: '기타', icon: '🔪' },
} as const

export const DIFFICULTIES: Record<Difficulty, { label: string; stars: string }> = {
  easy: { label: '쉬움', stars: '⭐' },
  medium: { label: '보통', stars: '⭐⭐' },
  hard: { label: '어려움', stars: '⭐⭐⭐' },
} as const

export const TIME_RANGES = {
  all: '전체',
  under30: '30분 이내',
  '30to60': '30-60분',
  over60: '60분 이상',
} as const
