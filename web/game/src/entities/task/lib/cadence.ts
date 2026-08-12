import type { Task } from '../model/types'

export type Cadence = Task['cadence']

const labels: Record<Cadence, string> = { day: 'ежедневно', week: 'еженедельно', month: 'ежемесячно', year: 'ежегодно' }

export function localDate(value: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(value)
}

export function cadenceLabel(cadence: Cadence): string { return labels[cadence] }

export function periodKey(cadence: Cadence, date: string): string {
  const value = new Date(`${date}T12:00:00Z`)
  if (cadence === 'day') return date
  if (cadence === 'month') return date.slice(0, 7)
  if (cadence === 'year') return date.slice(0, 4)
  const weekday = (value.getUTCDay() + 6) % 7
  value.setUTCDate(value.getUTCDate() - weekday)
  return value.toISOString().slice(0, 10)
}

export function isAvailableOn(task: Task, date: string): boolean {
  return task.status === 'planned' && task.starts_on <= date
}

export function isCompletedInPeriod(task: Task, completedAt: string, date: string, timeZone: string): boolean {
  return periodKey(task.cadence, localDate(new Date(completedAt), timeZone)) === periodKey(task.cadence, date)
}
