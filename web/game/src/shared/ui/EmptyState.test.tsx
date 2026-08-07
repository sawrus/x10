import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { EmptyState } from './EmptyState'

describe('EmptyState', () => {
  it('renders supporting content and an optional action', () => {
    render(<EmptyState action={<a href="/next">Начать</a>} description="Здесь спокойно появится первый шаг." eyebrow="тихий старт" title="Пока пусто" />)
    expect(screen.getByRole('heading', { name: 'Пока пусто' })).toBeVisible()
    expect(screen.getByText('Здесь спокойно появится первый шаг.')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Начать' })).toHaveAttribute('href', '/next')
  })
})
