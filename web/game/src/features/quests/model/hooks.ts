import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query'

import { useAppStore } from '../../../app/store'
import type { CreateTaskDto, Task } from '../../../entities/task'
import {
  useCreateTaskApiMutation,
  useDeleteTaskApiMutation,
  useTaskApiQuery,
  useTasksApiQuery,
  useUpdateTaskApiMutation,
  type DeleteTaskVariables,
  type UpdateTaskVariables,
  type UseCreateTaskApiMutationOptions,
  type UseDeleteTaskApiMutationOptions,
  type UseTaskApiQueryOptions,
  type UseTasksApiQueryOptions,
  type UseUpdateTaskApiMutationOptions,
} from '../../../shared/api'

export function useTasksQuery(profileId: string, options: UseTasksApiQueryOptions = {}): UseQueryResult<Task[], Error> {
  const actorId = useAppStore((state) => state.profileId)
  const isScoped = Boolean(profileId) && actorId === profileId

  return useTasksApiQuery(profileId, {
    ...options,
    enabled: (options.enabled ?? true) && isScoped,
    request: {
      ...options.request,
      actorId: isScoped ? actorId : undefined,
    },
  }) as UseQueryResult<Task[], Error>
}

export function useTaskQuery(
  taskId: string,
  profileId: string,
  options: UseTaskApiQueryOptions = {},
): UseQueryResult<Task, Error> {
  const actorId = useAppStore((state) => state.profileId)
  const isScoped = Boolean(taskId) && Boolean(profileId) && actorId === profileId

  return useTaskApiQuery(taskId, profileId, {
    ...options,
    enabled: (options.enabled ?? true) && isScoped,
    request: {
      ...options.request,
      actorId: isScoped ? actorId : undefined,
    },
  }) as UseQueryResult<Task, Error>
}

export function useCreateTaskMutation(
  options: UseCreateTaskApiMutationOptions = {},
): UseMutationResult<Task, Error, CreateTaskDto, unknown> {
  const actorId = useAppStore((state) => state.profileId)

  return useCreateTaskApiMutation({
    ...options,
    request: {
      ...options.request,
      actorId: actorId ?? undefined,
    },
  }) as UseMutationResult<Task, Error, CreateTaskDto, unknown>
}

export function useUpdateTaskMutation(
  options: UseUpdateTaskApiMutationOptions = {},
): UseMutationResult<Task, Error, UpdateTaskVariables, unknown> {
  const actorId = useAppStore((state) => state.profileId)

  return useUpdateTaskApiMutation({
    ...options,
    request: {
      ...options.request,
      actorId: actorId ?? undefined,
    },
  }) as UseMutationResult<Task, Error, UpdateTaskVariables, unknown>
}

export function useDeleteTaskMutation(
  options: UseDeleteTaskApiMutationOptions = {},
): UseMutationResult<null, Error, DeleteTaskVariables, unknown> {
  const actorId = useAppStore((state) => state.profileId)

  return useDeleteTaskApiMutation({
    ...options,
    request: {
      ...options.request,
      actorId: actorId ?? undefined,
    },
  }) as UseMutationResult<null, Error, DeleteTaskVariables, unknown>
}
