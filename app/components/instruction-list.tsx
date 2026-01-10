import type { RecipeWithDetails } from '@/types/recipe'

interface InstructionListProps {
  instructions: RecipeWithDetails['instructions']
}

export function InstructionList({ instructions }: InstructionListProps) {
  if (!instructions || instructions.length === 0) {
    return <p className="text-sm text-muted-foreground">조리법 정보가 없습니다.</p>
  }

  return (
    <ol className="space-y-4">
      {instructions.map((instruction) => (
        <li key={instruction.id} className="flex items-start gap-3">
          <span className="flex items-center justify-center min-w-[2rem] h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
            {instruction.step}
          </span>
          <p className="flex-1 pt-1 text-sm leading-relaxed">
            {instruction.description}
          </p>
        </li>
      ))}
    </ol>
  )
}
