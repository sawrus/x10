import type { ProfileId } from '../../../shared/model'
import type { Task } from '../../task'
import type { TaskExecution } from '../../execution'
import type { ProfileBalance } from '../../balance'
import type { Level } from '../../level'

export type Profile = {
  readonly birth_date: string
  readonly created_at: string
  readonly current_photo_id: string | null
  readonly email: string | null
  readonly full_name: string
  readonly id: ProfileId
  readonly occupation: string
  readonly telegram: string | null
  readonly timezone: string
  readonly updated_at: string
}

export type CreateProfileDto = {
  readonly birth_date: string
  readonly email?: string | null
  readonly full_name: string
  readonly occupation: string
  readonly telegram?: string | null
  readonly timezone: string
}

export type UpdateProfileDto = {
  readonly birth_date?: string
  readonly email?: string | null
  readonly full_name?: string
  readonly occupation?: string
  readonly telegram?: string | null
  readonly timezone?: string
}

export type CreateProfilePayload = CreateProfileDto
export type UpdateProfilePayload = UpdateProfileDto

export type ProfilePhotoSummary = {
  readonly content_url: string
  readonly id: string
  readonly mime_type: string
  readonly original_name: string
  readonly size_bytes: number
}

export type ProfileProgression = {
  readonly balance_score: number
  readonly current_level: string
  readonly current_level_id: string
}

export type TaskAvailability = 'available' | 'completed' | 'not_started' | 'inactive'

export type TaskScheduleState = {
  readonly task_id: string
  readonly availability: TaskAvailability
  readonly period_start: string | null
  readonly period_end: string | null
  readonly next_available_on: string | null
}

export type CampaignArtifact = {
  readonly profile_id: string
  readonly code: 'campfire' | 'ruins' | 'beacon'
  readonly discovered_at: string
  readonly viewed_at: string | null
}

export type CampaignState = {
  readonly current_chapter: 'campfire' | 'ruins' | 'beacon'
  readonly unique_quest_count: number
  readonly finalized_day_count: number
  readonly artifacts: CampaignArtifact[]
}

export type ProfileDashboard = {
  readonly current: ProfileProgression
  readonly current_photo: ProfilePhotoSummary | null
  readonly profile: Profile
  readonly tasks: Task[]
  readonly execution_queue: Task[]
  readonly task_schedule: TaskScheduleState[]
  readonly recent_executions: TaskExecution[]
  readonly balances: ProfileBalance[]
  readonly levels: Level[]
  readonly finalizations: Array<{ readonly id: string; readonly profile_id: string; readonly date: string; readonly note: string | null; readonly created_at: string }>
  readonly campaign: CampaignState
}

export type ProfileFormValues = {
  readonly birthDate: string
  readonly email: string
  readonly fullName: string
  readonly occupation: string
  readonly telegram: string
  readonly timezone: string
}

export type ProfileFormErrors = Partial<Record<keyof ProfileFormValues, string>>
