export type DayFinalization = { readonly id: string; readonly profile_id: string; readonly date: string; readonly note: string | null; readonly created_at: string }
export type DayState = 'active' | 'closed' | 'missed'

export function getDayState(date: string, today: string, finalizations: readonly DayFinalization[]): DayState {
  if (finalizations.some((item) => item.date === date)) return 'closed'
  return date < today ? 'missed' : 'active'
}

export function calculateStreak(finalizations: readonly DayFinalization[], today: string): number {
  const dates = new Set(finalizations.map((item) => item.date))
  const cursor = new Date(`${today}T12:00:00Z`)
  if (!dates.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1)
  let streak = 0
  while (dates.has(cursor.toISOString().slice(0, 10))) { streak += 1; cursor.setUTCDate(cursor.getUTCDate() - 1) }
  return streak
}
