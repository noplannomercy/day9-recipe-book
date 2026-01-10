import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function RecipeNotFound() {
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <div className="text-6xl mb-4">🔍</div>
      <h1 className="text-3xl font-bold mb-2">레시피를 찾을 수 없습니다</h1>
      <p className="text-muted-foreground mb-8">
        요청하신 레시피가 존재하지 않거나 삭제되었습니다.
      </p>
      <Link href="/">
        <Button>홈으로 돌아가기</Button>
      </Link>
    </div>
  )
}
