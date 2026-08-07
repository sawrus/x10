import type { Sphere } from '../../../entities/sphere'
import type { Task, TaskCadence, TaskKind, TaskStatus } from '../../../entities/task'

export const allFilterValue = 'all'
export const unassignedSphereFilterValue = 'unassigned'

export type QuestBoardFilters = {
  cadence: TaskCadence | typeof allFilterValue
  kind: TaskKind | typeof allFilterValue
  sphereId: string
  status: TaskStatus | typeof allFilterValue
}

export const initialQuestBoardFilters: QuestBoardFilters = {
  cadence: allFilterValue,
  kind: allFilterValue,
  sphereId: allFilterValue,
  status: allFilterValue,
}

export const cadenceLabels: Record<TaskCadence, string> = {
  day: 'Ежедневный',
  month: 'Ежемесячный',
  week: 'Еженедельный',
  year: 'Ежегодный',
}

export const kindLabels: Record<TaskKind, string> = {
  negative: 'Избегать',
  positive: 'Развивать',
}

export const statusLabels: Record<TaskStatus, string> = {
  archived: 'В архиве',
  planned: 'Запланирован',
  skipped: 'Пропущен',
}

export function filterTasks(tasks: Task[], filters: QuestBoardFilters): Task[] {
  return tasks.filter((task) => {
    const matchesSphere =
      filters.sphereId === allFilterValue ||
      (filters.sphereId === unassignedSphereFilterValue ? task.sphere_id === null : task.sphere_id === filters.sphereId)

    return (
      matchesSphere &&
      (filters.kind === allFilterValue || task.kind === filters.kind) &&
      (filters.status === allFilterValue || task.status === filters.status) &&
      (filters.cadence === allFilterValue || task.cadence === filters.cadence)
    )
  })
}

export function findSphereName(spheres: Sphere[], sphereId: string | null): string {
  if (!sphereId) {
    return 'Без сферы'
  }

  return spheres.find((sphere) => sphere.id === sphereId)?.name ?? 'Неизвестная сфера'
}
