import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Task } from '../../../entities/task'
import { CompleteQuestDialog } from './CompleteQuestDialog'
const task: Task = { id: 't', profile_id: 'p', sphere_id: null, title: 'Focus', kind: 'positive', planned_weight: 2, planned_score: 3, planned_rate: 50, cadence: 'day', starts_on: '2026-01-01', status: 'planned', created_at: '', updated_at: '' }
describe('CompleteQuestDialog', () => {
  it('validates score before submit', async () => { const submit = vi.fn(); render(<CompleteQuestDialog isSaving={false} onClose={vi.fn()} onSubmit={submit} open task={task} />); await userEvent.clear(screen.getByLabelText('Оценка результата')); await userEvent.type(screen.getByLabelText('Оценка результата'), '6'); await userEvent.click(screen.getByRole('button', { name: 'Завершить квест' })); expect(screen.getByRole('alert')).toHaveTextContent('от 1 до 5'); expect(submit).not.toHaveBeenCalled() })
  it('prevents duplicate submissions while the first request is pending', async () => {
    let finish: (() => void) | undefined
    const submit = vi.fn(() => new Promise<void>((resolve) => { finish = resolve }))
    render(<CompleteQuestDialog isSaving={false} onClose={vi.fn()} onSubmit={submit} open task={task} />)
    const button = screen.getByRole('button', { name: 'Завершить квест' })
    await userEvent.dblClick(button)
    expect(submit).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Сохраняем…' })).toBeDisabled()
    finish?.()
  })
})
