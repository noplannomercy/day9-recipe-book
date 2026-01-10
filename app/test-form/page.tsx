'use client'

import { useState } from 'react'
import { RecipeForm } from '@/app/components/recipe-form'
import { Button } from '@/components/ui/button'

export default function TestFormPage() {
  const [open, setOpen] = useState(false)

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Recipe Form Test Page</h1>

      <div className="space-y-4">
        <Button onClick={() => setOpen(true)}>
          Open Form (Create Mode)
        </Button>

        <div className="text-sm text-muted-foreground">
          <p>Test checklist:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>Fill all fields</li>
            <li>Add 3 ingredients, 3 instructions</li>
            <li>Submit and verify in Drizzle Studio</li>
            <li>Test validation errors (empty title, zero times)</li>
            <li>Test duplicate submission prevention</li>
            <li>Test empty ingredient filtering</li>
          </ul>
        </div>
      </div>

      <RecipeForm
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  )
}
