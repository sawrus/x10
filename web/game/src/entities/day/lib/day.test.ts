import { describe, expect, it } from 'vitest'
import { calculateStreak, getDayState } from './day'
const records = ['2026-08-09', '2026-08-10', '2026-08-11'].map((date, index) => ({ id: String(index), profile_id: 'p', date, note: null, created_at: date }))
describe('day helpers', () => {
  it('derives closed, missed and active state', () => { expect(getDayState('2026-08-10', '2026-08-11', records)).toBe('closed'); expect(getDayState('2026-08-08', '2026-08-11', records)).toBe('missed'); expect(getDayState('2026-08-11', '2026-08-11', [])).toBe('active') })
  it('counts a contiguous streak including yesterday', () => expect(calculateStreak(records.slice(0, 2), '2026-08-11')).toBe(2))
})
