import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import type { Task } from '../../../../entities/task'
import { ArchiveQuestDialog } from './ArchiveQuestDialog'
import { EditQuestDialog } from './EditQuestDialog'

const task: Task = {
  cadence: 'week', created_at: '2026-08-07T00:00:00Z', id: 'task-1', kind: 'positive', planned_rate: 20,
  planned_score: 3, planned_weight: 2, profile_id: 'profile-1', sphere_id: null, starts_on: '2026-08-07',
  status: 'planned', title: 'Исходный квест', updated_at: '2026-08-07T00:00:00Z',
}

describe('EditQuestDialog', () => {
  it('prefills all task values, validates and submits the updated payload', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<EditQuestDialog isSaving={false} onClose={vi.fn()} onSubmit={onSubmit} open spheres={[]} task={task} />)

    const titleInput = () => screen.getByLabelText(/^Название квеста в редакторе/)
    expect(titleInput()).toHaveValue('Исходный квест')
    expect(screen.getByLabelText('Ритм в редакторе')).toHaveValue('week')
    expect(screen.getByLabelText('Плановые очки в редакторе')).toHaveValue(3)

    await user.clear(titleInput())
    await user.click(screen.getByRole('button', { name: 'Сохранить изменения' }))
    expect(screen.getByText('Введите название квеста.')).toBeVisible()

    await user.type(titleInput(), 'Обновлённый квест')
    await user.clear(screen.getByLabelText('Плановая ставка в редакторе'))
    await user.type(screen.getByLabelText('Плановая ставка в редакторе'), '45')
    await user.click(screen.getByRole('button', { name: 'Сохранить изменения' }))

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ planned_rate: 45, title: 'Обновлённый квест' }))
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('status')
  })

  it('requires explicit confirmation before archiving', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const onConfirm = vi.fn().mockResolvedValue(undefined)
    render(<ArchiveQuestDialog isSaving={false} onClose={onClose} onConfirm={onConfirm} open task={task} />)

    expect(screen.getByText(/Исходный квест/)).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Оставить активным' }))
    expect(onClose).toHaveBeenCalledOnce()
    expect(onConfirm).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Архивировать' }))
    expect(onConfirm).toHaveBeenCalledOnce()
  })
})
