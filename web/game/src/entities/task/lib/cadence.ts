import type { Task } from '../model/types'

export type Cadence = Task['cadence']

const labels: Record<Cadence, string> = { day: 'ежедневно', week: 'еженедельно', month: 'ежемесячно', year: 'ежегодно' }

export function localDate(value: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(value)
}

export function cadenceLabel(cadence: Cadence): string { return labels[cadence] }
