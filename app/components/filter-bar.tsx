'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CATEGORIES, DIFFICULTIES, TIME_RANGES } from '@/lib/constants'
import type { Category, Difficulty } from '@/types/recipe'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function FilterBar() {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Read initial state from URL
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [category, setCategory] = useState<Category | 'all'>(
    (searchParams.get('category') as Category) || 'all'
  )
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>(
    (searchParams.get('difficulty') as Difficulty) || 'all'
  )
  const [timeRange, setTimeRange] = useState<string>(
    searchParams.get('timeRange') || 'all'
  )
  const [favoritesOnly, setFavoritesOnly] = useState(
    searchParams.get('favoritesOnly') === 'true'
  )

  // Debounced URL update
  const updateURL = useCallback(
    (params: Record<string, string>) => {
      const newParams = new URLSearchParams()

      // Add all non-empty params
      Object.entries(params).forEach(([key, value]) => {
        if (value && value !== 'all' && value !== 'false') {
          newParams.set(key, value)
        }
      })

      const queryString = newParams.toString()
      const newURL = queryString ? `/?${queryString}` : '/'

      router.push(newURL, { scroll: false })
    },
    [router]
  )

  // Debounce timer ref
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null)

  // Debounced update function
  const debouncedUpdate = useCallback(
    (params: Record<string, string>) => {
      if (debounceTimer) {
        clearTimeout(debounceTimer)
      }

      const timer = setTimeout(() => {
        updateURL(params)
      }, 300)

      setDebounceTimer(timer)
    },
    [debounceTimer, updateURL]
  )

  // Update URL when filters change
  useEffect(() => {
    const params = {
      search,
      category,
      difficulty,
      timeRange,
      favoritesOnly: favoritesOnly.toString(),
    }

    debouncedUpdate(params)

    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, difficulty, timeRange, favoritesOnly])

  // Clear all filters
  const handleClearFilters = () => {
    setSearch('')
    setCategory('all')
    setDifficulty('all')
    setTimeRange('all')
    setFavoritesOnly(false)
    router.push('/', { scroll: false })
  }

  // Check if any filters are active
  const hasActiveFilters =
    search ||
    category !== 'all' ||
    difficulty !== 'all' ||
    timeRange !== 'all' ||
    favoritesOnly

  return (
    <div className="bg-card border rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">필터</h2>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleClearFilters}>
            초기화
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {/* Search */}
        <div>
          <Label htmlFor="search">검색</Label>
          <Input
            id="search"
            type="text"
            placeholder="레시피 이름, 설명, 재료로 검색..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="mt-1"
          />
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Category */}
          <div>
            <Label htmlFor="category">카테고리</Label>
            <Select
              value={category}
              onValueChange={(value) => setCategory(value as Category | 'all')}
            >
              <SelectTrigger id="category" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                {Object.entries(CATEGORIES).map(([key, { label, icon }]) => (
                  <SelectItem key={key} value={key}>
                    {icon} {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Difficulty */}
          <div>
            <Label htmlFor="difficulty">난이도</Label>
            <Select
              value={difficulty}
              onValueChange={(value) => setDifficulty(value as Difficulty | 'all')}
            >
              <SelectTrigger id="difficulty" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                {Object.entries(DIFFICULTIES).map(([key, { label, stars }]) => (
                  <SelectItem key={key} value={key}>
                    {stars} {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Time Range */}
          <div>
            <Label htmlFor="timeRange">조리 시간</Label>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger id="timeRange" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                {Object.entries(TIME_RANGES).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Favorites Toggle */}
        <div className="flex items-center gap-2">
          <Button
            variant={favoritesOnly ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFavoritesOnly(!favoritesOnly)}
            className="gap-2"
          >
            <span>{favoritesOnly ? '⭐' : '☆'}</span>
            <span>즐겨찾기만 보기</span>
          </Button>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 pt-2 border-t">
            {search && (
              <Badge variant="secondary">
                검색: {search}
              </Badge>
            )}
            {category !== 'all' && (
              <Badge variant="secondary">
                {CATEGORIES[category as Category].icon}{' '}
                {CATEGORIES[category as Category].label}
              </Badge>
            )}
            {difficulty !== 'all' && (
              <Badge variant="secondary">
                {DIFFICULTIES[difficulty as Difficulty].stars}{' '}
                {DIFFICULTIES[difficulty as Difficulty].label}
              </Badge>
            )}
            {timeRange !== 'all' && (
              <Badge variant="secondary">
                ⏱️ {TIME_RANGES[timeRange as keyof typeof TIME_RANGES]}
              </Badge>
            )}
            {favoritesOnly && (
              <Badge variant="secondary">⭐ 즐겨찾기</Badge>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
