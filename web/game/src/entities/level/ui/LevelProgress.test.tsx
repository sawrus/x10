import { describe, expect, it } from 'vitest'
import type { Level } from '..'
import { calculateLevelProgress } from './LevelProgress'

const level = (id: string, ordinal: number, min_balance: number): Level => ({ id, ordinal, min_balance, code: id, profile_id: 'p', target_planned_score: 1, target_planned_rate: 10, created_at: '', updated_at: '' })
describe('calculateLevelProgress', () => {
  const levels = [level('x2', 2, 5), level('x1', 1, 0), level('x3', 3, 10)]
  it('sorts levels and clamps progress', () => { expect(calculateLevelProgress(3, 'x1', levels).percent).toBe(60); expect(calculateLevelProgress(-5, 'x1', levels).percent).toBe(0) })
  it('handles an exact boundary and max level', () => { expect(calculateLevelProgress(5, 'x2', levels).percent).toBe(0); expect(calculateLevelProgress(99, 'x3', levels)).toMatchObject({ next: null, percent: 100 }) })
})
