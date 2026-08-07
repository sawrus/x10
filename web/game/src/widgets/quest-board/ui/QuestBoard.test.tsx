import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import type { Task } from '../../../entities/task'
import { QuestBoard } from './QuestBoard'

const task: Task = {
  cadence: 'day', created_at: '', id: 'task-1', kind: 'positive', planned_rate: 10, planned_score: 2,
  planned_weight: 1, profile_id: 'profile-1', sphere_id: null, starts_on: '2026-08-07', status: 'planned',
  title: 'Тестовый квест', updated_at: '',
}

describe('QuestBoard actions', () => {
  it('offers edit and archive actions for an active quest', async () => {
    const user = userEvent.setup()
    const onArchive = vi.fn()
    const onEdit = vi.fn()
    render(<QuestBoard onArchive={onArchive} onEdit={onEdit} spheres={[]} tasks={[task]} />)

    await user.click(screen.getByRole('button', { name: 'Редактировать' }))
    await user.click(screen.getByRole('button', { name: 'В архив' }))
    expect(onEdit).toHaveBeenCalledWith(task)
    expect(onArchive).toHaveBeenCalledWith(task)
  })

  it('does not offer archive twice', () => {
    render(<QuestBoard onArchive={vi.fn()} onEdit={vi.fn()} spheres={[]} tasks={[{ ...task, status: 'archived' }]} />)
    expect(screen.queryByRole('button', { name: 'В архив' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Редактировать' })).toBeVisible()
  })
})
