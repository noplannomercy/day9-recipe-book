'use client'

import { useState } from 'react'
import Link from 'next/link'
import { RecipeForm } from './recipe-form'
import { Button } from '@/components/ui/button'

export function Header() {
  const [formOpen, setFormOpen] = useState(false)

  return (
    <>
      <header className="border-b bg-background sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">📖</span>
              <h1 className="text-2xl font-bold">Recipe Book</h1>
            </Link>

            <Button onClick={() => setFormOpen(true)}>+ 새 레시피</Button>
          </div>
        </div>
      </header>

      <RecipeForm open={formOpen} onOpenChange={setFormOpen} />
    </>
  )
}
