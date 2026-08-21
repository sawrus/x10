import { describe, expect, it } from 'vitest'
import { campaignNextGoal } from './content'

describe('campaignNextGoal', () => {
  it('reports only the remaining non-punitive steps for the next chapter', () => {
    expect(campaignNextGoal({ current_chapter: 'campfire', unique_quest_count: 3, finalized_day_count: 1, artifacts: [] })).toBe('До руин: 2 квестов и 1 закрытых дней.')
  })
})
