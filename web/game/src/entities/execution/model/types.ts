export type TaskExecution = {
  readonly id: string
  readonly task_id: string
  readonly profile_id: string
  readonly actual_score: number
  readonly actual_rate: number
  readonly completed_at: string
  readonly period_start: string
  readonly period_end: string
  readonly created_at: string
}

export type CreateExecutionDto = {
  readonly actual_score: number
  readonly actual_rate: number
  readonly completed_at?: string | null
}
