export type TaskKind = 'positive' | 'negative'
export type TaskCadence = 'day' | 'week' | 'month' | 'year'
export type TaskStatus = 'planned' | 'archived' | 'skipped'

export type Task = {
  readonly cadence: TaskCadence
  readonly created_at: string
  readonly id: string
  readonly kind: TaskKind
  readonly planned_rate: number
  readonly planned_score: number
  readonly planned_weight: number
  readonly profile_id: string
  readonly sphere_id: string | null
  readonly starts_on: string
  readonly status: TaskStatus
  readonly title: string
  readonly updated_at: string
}

export type CreateTaskDto = {
  readonly cadence: TaskCadence
  readonly kind: TaskKind
  readonly planned_rate: number
  readonly planned_score: number
  readonly planned_weight: number
  readonly profile_id: string
  readonly sphere_id?: string | null
  readonly starts_on: string
  readonly title: string
}

export type UpdateTaskDto = {
  readonly cadence?: TaskCadence
  readonly kind?: TaskKind
  readonly planned_rate?: number
  readonly planned_score?: number
  readonly planned_weight?: number
  readonly sphere_id?: string | null
  readonly starts_on?: string
  readonly status?: TaskStatus
  readonly title?: string
}

export type CreateTaskPayload = CreateTaskDto
export type UpdateTaskPayload = UpdateTaskDto
