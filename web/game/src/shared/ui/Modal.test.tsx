import { useRef, useState } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { Button } from './Button'
import { Modal } from './Modal'

function ModalHarness() {
  const [open, setOpen] = useState(false)
  const initialFocusRef = useRef<HTMLInputElement | null>(null)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Открыть редактор</Button>
      <Modal closeLabel="Закрыть" initialFocusRef={initialFocusRef} onClose={() => setOpen(false)} open={open} title="Редактор">
        <input ref={initialFocusRef} aria-label="Первое поле" />
        <Button onClick={() => undefined}>Последнее действие</Button>
      </Modal>
    </>
  )
}

describe('Modal', () => {
  it('manages initial focus, traps Tab, closes with Escape and restores focus', async () => {
    const user = userEvent.setup()
    render(<ModalHarness />)
    const trigger = screen.getByRole('button', { name: 'Открыть редактор' })

    await user.click(trigger)
    await waitFor(() => expect(screen.getByLabelText('Первое поле')).toHaveFocus())
    await user.tab()
    expect(screen.getByRole('button', { name: 'Последнее действие' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Закрыть' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})
