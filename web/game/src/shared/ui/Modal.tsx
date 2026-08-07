import { useEffect, useId, useRef } from 'react'
import type { PropsWithChildren, ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '../lib/cn'
import { Button } from './Button'

export type ModalProps = PropsWithChildren<{
  closeLabel?: string
  description?: string
  footer?: ReactNode
  initialFocusRef?: RefObject<HTMLElement | null>
  onClose: () => void
  open: boolean
  title: string
}>

const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function Modal({ children, closeLabel = 'Close', description, footer, initialFocusRef, onClose, open, title }: ModalProps) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) {
      return undefined
    }

    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusTarget = initialFocusRef?.current ?? dialogRef.current?.querySelector<HTMLElement>(focusableSelector)
    focusTarget?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector))
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      triggerRef.current?.focus()
    }
  }, [initialFocusRef, onClose, open])

  if (!open || typeof document === 'undefined') {
    return null
  }

  return createPortal(
    <div
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 py-8 backdrop-blur-sm"
      role="dialog"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div ref={dialogRef} className="w-full max-w-lg rounded-[2rem] border border-white/10 bg-slate-900 p-6 shadow-2xl shadow-slate-950/60">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-2xl font-black tracking-tight text-slate-50">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="mt-2 text-sm text-slate-300">
                {description}
              </p>
            ) : null}
          </div>
          <Button aria-label={closeLabel} size="sm" variant="ghost" onClick={onClose}>
            {closeLabel}
          </Button>
        </div>

        <div className="mt-6 text-sm text-slate-200">{children}</div>

        <div className={cn('mt-6 flex flex-wrap justify-end gap-3', footer ? '' : 'hidden')}>
          {footer}
        </div>
      </div>
    </div>,
    document.body,
  )
}
