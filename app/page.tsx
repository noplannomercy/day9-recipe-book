import { Suspense } from 'react'
import { RecipeList } from './components/recipe-list'
import { Header } from './components/header'

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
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
          <RecipeList />
        </Suspense>
      </main>
    </div>
  )
}
