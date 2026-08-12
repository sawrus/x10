import { describe, expect, it } from 'vitest'
import { cadenceLabel, localDate } from './cadence'

describe('cadence presentation helpers', () => {
  it('converts instants using the profile timezone', () => expect(localDate(new Date('2026-08-16T21:30:00.000Z'), 'Europe/Samara')).toBe('2026-08-17'))
  it('provides a friendly cadence label', () => expect(cadenceLabel('month')).toBe('ежемесячно'))
})
