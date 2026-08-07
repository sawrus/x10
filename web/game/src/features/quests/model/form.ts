import type { CreateTaskDto, Task, TaskCadence, TaskKind, UpdateTaskDto } from '../../../entities/task'

export type QuestFormValues = {
  cadence: TaskCadence
  kind: TaskKind
  plannedRate: string
  plannedScore: string
  plannedWeight: string
  sphereId: string
  startsOn: string
  title: string
}

export type QuestFormErrors = Partial<Record<keyof QuestFormValues, string>>

function localDateValue(date = new Date()): string {
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export function createQuestFormValues(date = new Date()): QuestFormValues {
  return {
    cadence: 'day',
    kind: 'positive',
    plannedRate: '0',
    plannedScore: '1',
    plannedWeight: '1',
    sphereId: '',
    startsOn: localDateValue(date),
    title: '',
  }
}

export function taskToQuestFormValues(task: Task): QuestFormValues {
  return {
    cadence: task.cadence,
    kind: task.kind,
    plannedRate: String(task.planned_rate),
    plannedScore: String(task.planned_score),
    plannedWeight: String(task.planned_weight),
    sphereId: task.sphere_id ?? '',
    startsOn: task.starts_on,
    title: task.title,
  }
}

function validateInteger(value: string, minimum: number, maximum: number, message: string): string | undefined {
  const number = Number(value)
  return Number.isInteger(number) && number >= minimum && number <= maximum ? undefined : message
}

export function validateQuestForm(values: QuestFormValues): QuestFormErrors {
  const errors: QuestFormErrors = {}

  if (!values.title.trim()) errors.title = 'Введите название квеста.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.startsOn)) errors.startsOn = 'Выберите дату начала.'

  errors.plannedWeight = validateInteger(values.plannedWeight, 1, Number.MAX_SAFE_INTEGER, 'Вес должен быть целым числом больше 0.')
  errors.plannedScore = validateInteger(values.plannedScore, 1, 5, 'Очки должны быть целым числом от 1 до 5.')
  errors.plannedRate = validateInteger(values.plannedRate, 0, 100, 'Ставка должна быть целым числом от 0 до 100.')

  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message)) as QuestFormErrors
}

function commonPayload(values: QuestFormValues): UpdateTaskDto {
  return {
    cadence: values.cadence,
    kind: values.kind,
    planned_rate: Number(values.plannedRate),
    planned_score: Number(values.plannedScore),
    planned_weight: Number(values.plannedWeight),
    sphere_id: values.sphereId || null,
    starts_on: values.startsOn,
    title: values.title.trim(),
  }
}

export function toCreateTaskDto(values: QuestFormValues, profileId: string): CreateTaskDto {
  return { ...commonPayload(values), profile_id: profileId } as CreateTaskDto
}

export function toUpdateTaskDto(values: QuestFormValues): UpdateTaskDto {
  return commonPayload(values)
}
