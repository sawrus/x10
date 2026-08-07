import { useEffect, useRef, useState, type FormEvent } from 'react'

import type { Sphere } from '../../../../entities/sphere'
import type { Task, UpdateTaskDto } from '../../../../entities/task'
import { Button, Input, Modal, Select } from '../../../../shared/ui'
import { taskToQuestFormValues, toUpdateTaskDto, validateQuestForm, type QuestFormErrors, type QuestFormValues } from '../../model/form'

type EditQuestDialogProps = {
  error?: Error | null
  isSaving: boolean
  onClose: () => void
  onSubmit: (payload: UpdateTaskDto) => Promise<unknown>
  open: boolean
  spheres: Sphere[]
  task: Task | null
}

export function EditQuestDialog({ error, isSaving, onClose, onSubmit, open, spheres, task }: EditQuestDialogProps) {
  const [values, setValues] = useState<QuestFormValues>(() => task ? taskToQuestFormValues(task) : taskToQuestFormValues(emptyTask))
  const [errors, setErrors] = useState<QuestFormErrors>({})
  const titleRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (task && open) {
      setValues(taskToQuestFormValues(task))
      setErrors({})
    }
  }, [open, task])

  if (!task) return null

  function update<TKey extends keyof QuestFormValues>(field: TKey, value: QuestFormValues[TKey]) {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    if (Object.keys(errors).length) setErrors(validateQuestForm(nextValues))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateQuestForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    await onSubmit(toUpdateTaskDto(values))
  }

  return (
    <Modal closeLabel="Закрыть редактор" description="Измените параметры квеста. Статус управляется отдельно." initialFocusRef={titleRef} onClose={onClose} open={open} title={`Редактировать: ${task.title}`}>
      <form className="space-y-4" noValidate onSubmit={handleSubmit}>
        <Input ref={titleRef} error={errors.title} label="Название квеста в редакторе" maxLength={200} value={values.title} onChange={(event) => update('title', event.target.value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Сфера в редакторе" options={[{ label: 'Без сферы', value: '' }, ...spheres.map((sphere) => ({ label: sphere.name, value: sphere.id }))]} value={values.sphereId} onChange={(event) => update('sphereId', event.target.value)} />
          <Select label="Тип в редакторе" options={[{ label: 'Развивать', value: 'positive' }, { label: 'Избегать', value: 'negative' }]} value={values.kind} onChange={(event) => update('kind', event.target.value as QuestFormValues['kind'])} />
          <Input error={errors.plannedWeight} label="Вес в редакторе" min="1" step="1" type="number" value={values.plannedWeight} onChange={(event) => update('plannedWeight', event.target.value)} />
          <Input error={errors.plannedScore} label="Плановые очки в редакторе" max="5" min="1" step="1" type="number" value={values.plannedScore} onChange={(event) => update('plannedScore', event.target.value)} />
          <Input error={errors.plannedRate} label="Плановая ставка в редакторе" max="100" min="0" step="1" type="number" value={values.plannedRate} onChange={(event) => update('plannedRate', event.target.value)} />
          <Select label="Ритм в редакторе" options={[{ label: 'Ежедневный', value: 'day' }, { label: 'Еженедельный', value: 'week' }, { label: 'Ежемесячный', value: 'month' }, { label: 'Ежегодный', value: 'year' }]} value={values.cadence} onChange={(event) => update('cadence', event.target.value as QuestFormValues['cadence'])} />
          <Input error={errors.startsOn} label="Дата начала в редакторе" type="date" value={values.startsOn} onChange={(event) => update('startsOn', event.target.value)} />
        </div>
        {error ? <p className="text-sm text-rose-200" role="alert">Не удалось обновить квест: {error.message}</p> : null}
        <div className="flex flex-wrap justify-end gap-3">
          <Button disabled={isSaving} type="button" variant="ghost" onClick={onClose}>Отмена</Button>
          <Button disabled={isSaving} type="submit">{isSaving ? 'Сохраняем…' : 'Сохранить изменения'}</Button>
        </div>
      </form>
    </Modal>
  )
}

const emptyTask: Task = {
  cadence: 'day', created_at: '', id: '', kind: 'positive', planned_rate: 0, planned_score: 1,
  planned_weight: 1, profile_id: '', sphere_id: null, starts_on: '', status: 'planned', title: '', updated_at: '',
}
