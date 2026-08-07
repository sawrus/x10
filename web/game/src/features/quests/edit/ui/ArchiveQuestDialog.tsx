import { useRef } from 'react'

import type { Task } from '../../../../entities/task'
import { Button, Modal } from '../../../../shared/ui'

type ArchiveQuestDialogProps = {
  error?: Error | null
  isSaving: boolean
  onClose: () => void
  onConfirm: () => Promise<unknown>
  open: boolean
  task: Task | null
}

export function ArchiveQuestDialog({ error, isSaving, onClose, onConfirm, open, task }: ArchiveQuestDialogProps) {
  const cancelRef = useRef<HTMLButtonElement | null>(null)
  if (!task) return null

  return (
    <Modal
      closeLabel="Закрыть подтверждение"
      description={`Квест «${task.title}» останется в журнале, но больше не будет активным.`}
      initialFocusRef={cancelRef}
      onClose={onClose}
      open={open}
      title="Архивировать квест?"
    >
      {error ? <p className="mb-4 text-sm text-rose-200" role="alert">Не удалось архивировать квест: {error.message}</p> : null}
      <div className="flex flex-wrap justify-end gap-3">
        <Button ref={cancelRef} disabled={isSaving} variant="ghost" onClick={onClose}>Оставить активным</Button>
        <Button disabled={isSaving} onClick={() => void onConfirm()}>{isSaving ? 'Архивируем…' : 'Архивировать'}</Button>
      </div>
    </Modal>
  )
}
