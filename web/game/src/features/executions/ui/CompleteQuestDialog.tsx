import { useEffect, useRef, useState } from 'react'
import type { Task } from '../../../entities/task'
import { Button, Input, Modal } from '../../../shared/ui'

export function CompleteQuestDialog({ error, isSaving, onClose, onSubmit, open, task }: { error?: Error | null; isSaving: boolean; onClose: () => void; onSubmit: (value: { actual_score: number; actual_rate: number; completed_at?: string | null }) => Promise<void>; open: boolean; task: Task | null }) {
  const [score, setScore] = useState('3')
  const [rate, setRate] = useState('50')
  const [completedAt, setCompletedAt] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submissionPending = useRef(false)
  useEffect(() => { if (open) { setScore('3'); setRate('50'); setCompletedAt(''); setFormError(null); setIsSubmitting(false); submissionPending.current = false } }, [open])
  async function submit() {
    if (submissionPending.current || isSaving) return
    const actualScore = Number(score); const actualRate = Number(rate)
    if (!Number.isInteger(actualScore) || actualScore < 1 || actualScore > 5) return setFormError('Оценка должна быть от 1 до 5.')
    if (!Number.isInteger(actualRate) || actualRate < 0 || actualRate > 100) return setFormError('Процент выполнения должен быть от 0 до 100.')
    setFormError(null)
    submissionPending.current = true
    setIsSubmitting(true)
    try {
      await onSubmit({ actual_score: actualScore, actual_rate: actualRate, completed_at: completedAt ? new Date(completedAt).toISOString() : null })
    } finally {
      submissionPending.current = false
      setIsSubmitting(false)
    }
  }
  const pending = isSaving || isSubmitting
  return <Modal open={open} onClose={onClose} title={task ? `Выполнить: ${task.title}` : 'Выполнить квест'} description="Оцени результат честно — это помогает прогрессу оставаться понятным." footer={<><Button variant="secondary" onClick={onClose}>Отмена</Button><Button disabled={pending} onClick={() => void submit()}>{pending ? 'Сохраняем…' : 'Завершить квест'}</Button></>}>
    <div className="space-y-4"><Input label="Оценка результата" max={5} min={1} type="number" value={score} onChange={(event) => setScore(event.target.value)} /><Input label="Процент выполнения" max={100} min={0} type="number" value={rate} onChange={(event) => setRate(event.target.value)} /><Input label="Время выполнения (необязательно)" type="datetime-local" value={completedAt} onChange={(event) => setCompletedAt(event.target.value)} />{formError || error ? <p className="text-sm text-rose-200" role="alert">{formError ?? error?.message}</p> : null}</div>
  </Modal>
}
