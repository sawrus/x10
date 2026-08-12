import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query'

import type { CreateTaskDto, Task, UpdateTaskDto } from '../../entities/task'
import { apiClient, type ApiRequestOptions } from './client'
import type { ApiError } from './types'

export type TaskRequestOptions = Omit<ApiRequestOptions, 'actorId'> & {
  actorId?: string
}

export const tasksQueryKey = (profileId: string) => ['profiles', profileId, 'tasks'] as const
export const taskQueryKey = (profileId: string, taskId: string) => [...tasksQueryKey(profileId), 'detail', taskId] as const
const dashboardQueryKey = (profileId: string) => ['profile', profileId, 'dashboard'] as const

async function invalidateTaskCollections(queryClient: ReturnType<typeof useQueryClient>, profileId: string) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: tasksQueryKey(profileId), exact: true }),
    queryClient.invalidateQueries({ queryKey: dashboardQueryKey(profileId), exact: true }),
  ])
}

function requireTaskActorId(profileId: string, options?: TaskRequestOptions): ApiRequestOptions {
  const actorId = options?.actorId?.trim()

  if (!profileId.trim()) {
    throw new Error('Task request requires a profile id.')
  }

  if (!actorId) {
    throw new Error(`Task request for profile "${profileId}" requires X-Actor-Id.`)
  }

  if (actorId !== profileId) {
    throw new Error('Task request actor must match the profile id.')
  }

  return {
    ...options,
    actorId,
  }
}

export function createTask(payload: CreateTaskDto, options?: TaskRequestOptions) {
  return apiClient.post<Task>('/api/v2/tasks', {
    ...requireTaskActorId(payload.profile_id, options),
    body: payload,
  })
}

export function listTasks(profileId: string, options?: TaskRequestOptions) {
  return apiClient.get<Task[]>(`/api/v2/profiles/${profileId}/tasks`, requireTaskActorId(profileId, options))
}

export function getTask(taskId: string, profileId: string, options?: TaskRequestOptions) {
  return apiClient.get<Task>(`/api/v2/tasks/${taskId}`, requireTaskActorId(profileId, options))
}

export function updateTask(taskId: string, profileId: string, payload: UpdateTaskDto, options?: TaskRequestOptions) {
  return apiClient.patch<Task>(`/api/v2/tasks/${taskId}`, {
    ...requireTaskActorId(profileId, options),
    body: payload,
  })
}

export function deleteTask(taskId: string, profileId: string, options?: TaskRequestOptions) {
  return apiClient.delete<null>(`/api/v2/tasks/${taskId}`, requireTaskActorId(profileId, options))
}

export function getTasksQueryOptions(profileId: string, options?: TaskRequestOptions) {
  return queryOptions<Task[], ApiError, Task[], ReturnType<typeof tasksQueryKey>>({
    queryKey: tasksQueryKey(profileId),
    queryFn: ({ signal }) => listTasks(profileId, { ...options, signal: options?.signal ?? signal }),
  })
}

export function getTaskQueryOptions(taskId: string, profileId: string, options?: TaskRequestOptions) {
  return queryOptions<Task, ApiError, Task, ReturnType<typeof taskQueryKey>>({
    queryKey: taskQueryKey(profileId, taskId),
    queryFn: ({ signal }) => getTask(taskId, profileId, { ...options, signal: options?.signal ?? signal }),
  })
}

export type UseTasksApiQueryOptions = Omit<
  UseQueryOptions<Task[], ApiError, Task[], ReturnType<typeof tasksQueryKey>>,
  'queryKey' | 'queryFn'
> & {
  request?: TaskRequestOptions
}

export function useTasksApiQuery(profileId: string, options: UseTasksApiQueryOptions = {}) {
  const { request, ...query } = options

  return useQuery<Task[], ApiError, Task[], ReturnType<typeof tasksQueryKey>>({
    ...getTasksQueryOptions(profileId, request),
    ...query,
  })
}

export type UseTaskApiQueryOptions = Omit<
  UseQueryOptions<Task, ApiError, Task, ReturnType<typeof taskQueryKey>>,
  'queryKey' | 'queryFn'
> & {
  request?: TaskRequestOptions
}

export function useTaskApiQuery(taskId: string, profileId: string, options: UseTaskApiQueryOptions = {}) {
  const { request, ...query } = options

  return useQuery<Task, ApiError, Task, ReturnType<typeof taskQueryKey>>({
    ...getTaskQueryOptions(taskId, profileId, request),
    ...query,
  })
}

export type UseCreateTaskApiMutationOptions = Omit<UseMutationOptions<Task, ApiError, CreateTaskDto>, 'mutationFn'> & {
  request?: TaskRequestOptions
}

export function useCreateTaskApiMutation(options: UseCreateTaskApiMutationOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, request, ...mutation } = options

  return useMutation({
    ...mutation,
    mutationFn: (payload) => createTask(payload, request),
    onSuccess: async (task, variables, onMutateResult, context) => {
      queryClient.setQueryData(taskQueryKey(task.profile_id, task.id), task)
      await invalidateTaskCollections(queryClient, task.profile_id)
      onSuccess?.(task, variables, onMutateResult, context)
    },
  })
}

export type UpdateTaskVariables = {
  readonly payload: UpdateTaskDto
  readonly profileId: string
  readonly taskId: string
}

export type UseUpdateTaskApiMutationOptions = Omit<UseMutationOptions<Task, ApiError, UpdateTaskVariables>, 'mutationFn'> & {
  request?: TaskRequestOptions
}

export function useUpdateTaskApiMutation(options: UseUpdateTaskApiMutationOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, request, ...mutation } = options

  return useMutation({
    ...mutation,
    mutationFn: ({ payload, profileId, taskId }) => updateTask(taskId, profileId, payload, request),
    onSuccess: async (task, variables, onMutateResult, context) => {
      queryClient.setQueryData(taskQueryKey(task.profile_id, task.id), task)
      await invalidateTaskCollections(queryClient, task.profile_id)
      onSuccess?.(task, variables, onMutateResult, context)
    },
  })
}

export type DeleteTaskVariables = {
  readonly profileId: string
  readonly taskId: string
}

export type UseDeleteTaskApiMutationOptions = Omit<UseMutationOptions<null, ApiError, DeleteTaskVariables>, 'mutationFn'> & {
  request?: TaskRequestOptions
}

export function useDeleteTaskApiMutation(options: UseDeleteTaskApiMutationOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, request, ...mutation } = options

  return useMutation({
    ...mutation,
    mutationFn: ({ profileId, taskId }) => deleteTask(taskId, profileId, request),
    onSuccess: async (response, variables, onMutateResult, context) => {
      queryClient.removeQueries({ queryKey: taskQueryKey(variables.profileId, variables.taskId), exact: true })
      await invalidateTaskCollections(queryClient, variables.profileId)
      onSuccess?.(response, variables, onMutateResult, context)
    },
  })
}
