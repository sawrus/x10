import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { CreateQuestForm } from './CreateQuestForm'

describe('CreateQuestForm', () => {
  it('shows defaults and validates invalid values', async () => {
    const user = userEvent.setup()
    render(<CreateQuestForm isSaving={false} onSubmit={vi.fn()} profileId="profile-1" spheres={[]} />)

    expect(screen.getByLabelText('Тип квеста')).toHaveValue('positive')
    expect(screen.getByLabelText('Вес')).toHaveValue(1)
    expect(screen.getByLabelText('Плановые очки')).toHaveValue(1)
    expect(screen.getByLabelText('Плановая ставка')).toHaveValue(0)
    expect(screen.getByLabelText('Ритм квеста')).toHaveValue('day')
    expect((screen.getByLabelText('Дата начала') as HTMLInputElement).value).toMatch(/^\d{4}-\d{2}-\d{2}$/)

    await user.clear(screen.getByLabelText('Вес'))
    await user.type(screen.getByLabelText('Вес'), '0')
    await user.click(screen.getByRole('button', { name: 'Создать квест' }))

    expect(screen.getByText('Введите название квеста.')).toBeVisible()
    expect(screen.getByText('Вес должен быть целым числом больше 0.')).toBeVisible()
  })

  it('submits a typed payload and resets after success', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(
      <CreateQuestForm
        isSaving={false}
        onSubmit={onSubmit}
        profileId="profile-1"
        spheres={[{ id: 'sphere-1', name: 'Здоровье', weight: 3 }]}
      />,
    )

    await user.type(screen.getByLabelText('Название квеста'), 'Утренняя прогулка')
    await user.selectOptions(screen.getByLabelText('Сфера квеста'), 'sphere-1')
    await user.selectOptions(screen.getByLabelText('Ритм квеста'), 'week')
    await user.click(screen.getByRole('button', { name: 'Создать квест' }))

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      cadence: 'week',
      planned_rate: 0,
      planned_score: 1,
      planned_weight: 1,
      profile_id: 'profile-1',
      sphere_id: 'sphere-1',
      title: 'Утренняя прогулка',
    }))
    expect(screen.getByLabelText('Название квеста')).toHaveValue('')
  })

  it('announces request errors and pending state', () => {
    render(
      <CreateQuestForm
        isSaving
        onSubmit={vi.fn()}
        profileId="profile-1"
        spheres={[]}
        submitError={new Error('network unavailable')}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('network unavailable')
    expect(screen.getByRole('button', { name: 'Создаём…' })).toBeDisabled()
  })
})
