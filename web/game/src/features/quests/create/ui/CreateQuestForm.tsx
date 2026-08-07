import { useState, type FormEvent } from 'react'

import type { CreateTaskDto } from '../../../../entities/task'
import type { Sphere } from '../../../../entities/sphere'
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Select } from '../../../../shared/ui'
import { createQuestFormValues, toCreateTaskDto, validateQuestForm, type QuestFormErrors, type QuestFormValues } from '../../model/form'

type CreateQuestFormProps = {
  isSaving: boolean
  onSubmit: (payload: CreateTaskDto) => Promise<unknown>
  profileId: string
  spheres: Sphere[]
  submitError?: Error | null
}

export function CreateQuestForm({ isSaving, onSubmit, profileId, spheres, submitError }: CreateQuestFormProps) {
  const [values, setValues] = useState(createQuestFormValues)
  const [errors, setErrors] = useState<QuestFormErrors>({})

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

    await onSubmit(toCreateTaskDto(values, profileId))
    setValues(createQuestFormValues())
    setErrors({})
  }

  return (
    <Card className="border-cyan-300/20 bg-white/10 shadow-2xl shadow-cyan-950/20">
      <CardHeader>
        <Badge tone="success">новый квест</Badge>
        <CardTitle className="mt-2">Добавить следующий шаг</CardTitle>
        <CardDescription>Сформулируйте посильный квест. Все параметры можно будет спокойно изменить позже.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" noValidate onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Input className="xl:col-span-2" error={errors.title} label="Название квеста" maxLength={200} value={values.title} onChange={(event) => update('title', event.target.value)} />
            <Select label="Сфера квеста" options={[{ label: 'Без сферы', value: '' }, ...spheres.map((sphere) => ({ label: sphere.name, value: sphere.id }))]} value={values.sphereId} onChange={(event) => update('sphereId', event.target.value)} />
            <Select label="Тип квеста" options={[{ label: 'Развивать', value: 'positive' }, { label: 'Избегать', value: 'negative' }]} value={values.kind} onChange={(event) => update('kind', event.target.value as QuestFormValues['kind'])} />
            <Input error={errors.plannedWeight} label="Вес" min="1" step="1" type="number" value={values.plannedWeight} onChange={(event) => update('plannedWeight', event.target.value)} />
            <Input error={errors.plannedScore} label="Плановые очки" max="5" min="1" step="1" type="number" value={values.plannedScore} onChange={(event) => update('plannedScore', event.target.value)} />
            <Input error={errors.plannedRate} label="Плановая ставка" max="100" min="0" step="1" type="number" value={values.plannedRate} onChange={(event) => update('plannedRate', event.target.value)} />
            <Select label="Ритм квеста" options={[{ label: 'Ежедневный', value: 'day' }, { label: 'Еженедельный', value: 'week' }, { label: 'Ежемесячный', value: 'month' }, { label: 'Ежегодный', value: 'year' }]} value={values.cadence} onChange={(event) => update('cadence', event.target.value as QuestFormValues['cadence'])} />
            <Input error={errors.startsOn} label="Дата начала" type="date" value={values.startsOn} onChange={(event) => update('startsOn', event.target.value)} />
          </div>
          {submitError ? <p className="text-sm text-rose-200" role="alert">Не удалось создать квест: {submitError.message}</p> : null}
          <Button disabled={isSaving} type="submit">{isSaving ? 'Создаём…' : 'Создать квест'}</Button>
        </form>
      </CardContent>
    </Card>
  )
}
