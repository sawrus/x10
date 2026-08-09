import type { Level } from '..'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, ProgressBar } from '../../../shared/ui'

export function calculateLevelProgress(balance: number, currentLevelId: string, levels: Level[]) {
  const ordered = [...levels].sort((a, b) => a.min_balance - b.min_balance || a.ordinal - b.ordinal)
  const currentIndex = Math.max(0, ordered.findIndex((level) => level.id === currentLevelId))
  const current = ordered[currentIndex]
  const next = ordered[currentIndex + 1] ?? null
  if (!current) return { current: null, next: null, percent: 0 }
  if (!next) return { current, next: null, percent: 100 }
  const span = Math.max(1, next.min_balance - current.min_balance)
  const percent = Math.round(Math.min(1, Math.max(0, (balance - current.min_balance) / span)) * 100)
  return { current, next, percent }
}

export function LevelProgress({ balance, currentLevelId, levels }: { balance: number; currentLevelId: string; levels: Level[] }) {
  const progress = calculateLevelProgress(balance, currentLevelId, levels)
  return (
    <Card className="border-violet-300/20 bg-violet-400/10">
      <CardHeader>
        <CardDescription>Путь героя</CardDescription>
        <CardTitle>{progress.current ? `Уровень ${progress.current.code}` : 'Уровень определяется'}</CardTitle>
      </CardHeader>
      <CardContent>
        <ProgressBar label={progress.next ? `До уровня ${progress.next.code}` : 'Максимальный уровень'} value={progress.percent} />
        <p className="mt-3 text-sm text-slate-300">Баланс: {balance}. {progress.next ? `Следующая граница: ${progress.next.min_balance}.` : 'Все доступные уровни открыты.'}</p>
      </CardContent>
    </Card>
  )
}
