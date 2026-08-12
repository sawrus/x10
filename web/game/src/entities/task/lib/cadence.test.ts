import { describe, expect, it } from 'vitest'
import { cadenceLabel, isCompletedInPeriod, periodKey } from './cadence'

const task = { cadence: 'week', status: 'planned', starts_on: '2026-01-01' } as any
describe('cadence helpers', () => {
  it('uses Monday as the weekly period boundary', () => expect(periodKey('week', '2026-08-11')).toBe('2026-08-10'))
  it('groups completions using the profile timezone', () => expect(isCompletedInPeriod(task, '2026-08-16T21:30:00.000Z', '2026-08-17', 'Europe/Samara')).toBe(true))
  it('provides a friendly cadence label', () => expect(cadenceLabel('month')).toBe('ежемесячно'))
})
