import { Suspense } from 'react'
import { RecipeList } from './components/recipe-list'
import { Header } from './components/header'
import { FilterBar } from './components/filter-bar'
import type { FilterState } from '@/types/recipe'

interface HomeProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams

  // Build filter state from URL params
  const filters: FilterState = {}

  if (params.search && typeof params.search === 'string') {
    filters.search = params.search
  }

  if (params.category && typeof params.category === 'string') {
    filters.category = params.category as FilterState['category']
  }

  if (params.difficulty && typeof params.difficulty === 'string') {
    filters.difficulty = params.difficulty as FilterState['difficulty']
  }

  if (params.timeRange && typeof params.timeRange === 'string') {
    filters.timeRange = params.timeRange as FilterState['timeRange']
  }

  if (params.favoritesOnly === 'true') {
    filters.favoritesOnly = true
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <FilterBar />

        <Suspense
          fallback={
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-muted rounded-lg h-64"></div>
                </div>
              ))}
            </div>
          }
        >
          <RecipeList filters={filters} />
        </Suspense>
      </main>
    </div>
  )
}
