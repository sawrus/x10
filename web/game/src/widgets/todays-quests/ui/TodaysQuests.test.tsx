import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Task } from '../../../entities/task'
import { TodaysQuests } from './TodaysQuests'

const base = { cadence: 'day', created_at: '', kind: 'positive', planned_rate: 80, planned_score: 3, planned_weight: 1, profile_id: 'profile', sphere_id: null, starts_on: '2026-08-12', status: 'planned', updated_at: '' } as const
const tasks: Task[] = [{ ...base, id: 'available', title: 'Доступный' }, { ...base, id: 'completed', title: 'Готовый' }, { ...base, id: 'future', title: 'Будущий' }]

describe('TodaysQuests', () => {
  it('renders backend schedule states and next availability', () => {
    render(<TodaysQuests tasks={tasks} schedule={[
      { task_id: 'available', availability: 'available', period_start: '2026-08-12', period_end: '2026-08-12', next_available_on: null },
      { task_id: 'completed', availability: 'completed', period_start: '2026-08-12', period_end: '2026-08-12', next_available_on: '2026-08-13' },
      { task_id: 'future', availability: 'not_started', period_start: null, period_end: null, next_available_on: '2026-08-20' },
    ]} />)
    expect(screen.getByText('Доступный')).toBeInTheDocument()
    expect(screen.getByText(/Готовый · доступен 2026-08-13/)).toBeInTheDocument()
    expect(screen.getByText(/Будущий · доступен 2026-08-20/)).toBeInTheDocument()
  })
})
