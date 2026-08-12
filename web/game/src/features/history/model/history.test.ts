import { describe, expect, it } from 'vitest'
import type { Sphere } from '../../../entities/sphere'
import type { Task } from '../../../entities/task'
import type { TaskExecution } from '../../../entities/execution'
import { composeHistory, emptyHistoryFilters, filterHistory } from './history'

const task: Task = { id: 't', profile_id: 'p', title: 'Focus', sphere_id: 's', kind: 'positive', planned_weight: 1, planned_score: 3, planned_rate: 80, cadence: 'day', starts_on: '2026-08-11', status: 'planned', created_at: '', updated_at: '' }
const execution: TaskExecution = { id: 'e', task_id: 't', profile_id: 'p', completed_at: '2026-08-11T10:00:00Z', actual_score: 4, actual_rate: 80, period_start: '2026-08-11', period_end: '2026-08-11', created_at: '' }
const sphere: Sphere = { id: 's', name: 'Work', weight: 3 }

describe('progress history', () => {
  it('joins API resources into a sorted VM', () => expect(composeHistory([execution], [], [task], [sphere])[0].sphere?.name).toBe('Work'))
  it('filters locally by search and sentiment', () => expect(filterHistory(composeHistory([execution], [], [task], []), { ...emptyHistoryFilters, search: 'focus', sentiment: 'positive' })).toHaveLength(1))
})
