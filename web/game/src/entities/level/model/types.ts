export type Level = {
  readonly id: string
  readonly profile_id: string
  readonly code: string
  readonly ordinal: number
  readonly min_balance: number
  readonly target_planned_score: number
  readonly target_planned_rate: number
  readonly created_at: string
  readonly updated_at: string
}

export type CreateLevelDto = Pick<Level, 'code' | 'ordinal' | 'min_balance' | 'target_planned_score' | 'target_planned_rate'>
export type UpdateLevelDto = Partial<CreateLevelDto>
