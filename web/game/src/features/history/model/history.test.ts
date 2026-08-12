import { describe, expect, it } from 'vitest'
import { composeHistory, emptyHistoryFilters, filterHistory } from './history'
const task = { id: 't', title: 'Focus', kind: 'positive', sphere_id: 's' } as any
const execution = { id: 'e', task_id: 't', completed_at: '2026-08-11T10:00:00Z', actual_score: 4, actual_rate: 80 } as any
describe('progress history', () => { it('joins API resources into a sorted VM', () => expect(composeHistory([execution], [], [task], [{ id: 's', name: 'Work' } as any])[0].sphere?.name).toBe('Work')); it('filters locally by search and sentiment', () => expect(filterHistory(composeHistory([execution], [], [task], []), { ...emptyHistoryFilters, search: 'focus', sentiment: 'positive' })).toHaveLength(1)) })
