import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Analytics } from './Analytics'

describe('Analytics', () => {
  it('counts executions once and charts ledger balance_after', () => {
    render(<Analytics
      balances={[{ id: 'balance', profile_id: 'profile', task_execution_id: 'execution', actual_rate: 100, actual_score: 4, actual_weight: -2, balance_after: -2, created_at: '2026-08-12T10:00:00Z' }]}
      executions={[{ id: 'execution', task_id: 'task', profile_id: 'profile', actual_score: 4, actual_rate: 100, completed_at: '2026-08-12T10:00:00Z', period_start: '2026-08-12', period_end: '2026-08-12', created_at: '2026-08-12T10:00:00Z' }]}
      tasks={[{ id: 'task', profile_id: 'profile', title: 'Проверка', sphere_id: 'sphere', kind: 'negative', planned_weight: 2, planned_score: 3, planned_rate: 80, cadence: 'day', starts_on: '2026-08-12', status: 'planned', created_at: '', updated_at: '' }]}
      spheres={[{ id: 'sphere', name: 'Здоровье', weight: 3 }]}
    />)
    expect(screen.getByText('Здоровье: 1')).toBeInTheDocument()
    expect(screen.getByText('Поддержка: 0')).toBeInTheDocument()
    expect(screen.getByText('Наблюдения: 1')).toBeInTheDocument()
    expect(screen.getByTestId('balance-line')).toHaveAttribute('points', expect.stringContaining('38'))
  })
})
