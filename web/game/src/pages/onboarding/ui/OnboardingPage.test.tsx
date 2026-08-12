import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { OnboardingPage } from './OnboardingPage'

const createProfile = vi.hoisted(() => vi.fn())

vi.mock('../../../app/store', () => ({ useAppStore: (selector: (state: { setProfileId: () => void }) => unknown) => selector({ setProfileId: vi.fn() }) }))
vi.mock('../../../shared/api', () => ({ useCreateProfileApiMutation: () => ({ isPending: false, mutateAsync: createProfile }) }))
vi.mock('../../../features/spheres', () => ({ useCreateSphereMutation: () => ({ isPending: false, mutateAsync: vi.fn() }) }))
vi.mock('../../../features/quests', () => ({ useCreateTaskMutation: () => ({ isPending: false, mutateAsync: vi.fn() }) }))
vi.mock('../../../features/executions', () => ({ useCreateExecutionMutation: () => ({ isPending: false, mutateAsync: vi.fn() }) }))

describe('OnboardingPage error state', () => {
  it('keeps the current step and exposes an API failure accessibly', async () => {
    createProfile.mockRejectedValueOnce(new Error('Timezone is unavailable'))
    render(<MemoryRouter><OnboardingPage /></MemoryRouter>)
    fireEvent.change(screen.getByLabelText('Имя героя'), { target: { value: 'Hero' } })
    fireEvent.click(screen.getByRole('button', { name: 'Продолжить' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Timezone is unavailable')
    expect(screen.getByRole('heading', { name: 'Ваш герой' })).toBeInTheDocument()
  })
})
