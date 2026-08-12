import { queryOptions, useMutation, useQuery, useQueryClient, type UseQueryOptions } from '@tanstack/react-query'
import type { CreateExecutionDto, TaskExecution } from '../../entities/execution'
import type { ProfileBalance } from '../../entities/balance'
import type { CreateLevelDto, Level, UpdateLevelDto } from '../../entities/level'
import type { ProfileDashboard } from '../../entities/profile'
import { apiClient, type ApiRequestOptions } from './client'

export type ProgressionRequestOptions = Omit<ApiRequestOptions, 'actorId'> & { actorId?: string }
const requireActor = (profileId: string, options?: ProgressionRequestOptions): ApiRequestOptions => {
  const actorId = options?.actorId?.trim()
  if (!profileId.trim() || !actorId || actorId !== profileId) throw new Error('Progression request requires a matching profile and X-Actor-Id.')
  return { ...options, actorId }
}

export const executionsQueryKey = (profileId: string) => ['profiles', profileId, 'executions'] as const
export const executionQueryKey = (profileId: string, executionId: string) => [...executionsQueryKey(profileId), executionId] as const
export const balancesQueryKey = (profileId: string) => ['profiles', profileId, 'balances'] as const
export const levelsQueryKey = (profileId: string) => ['profiles', profileId, 'levels'] as const
export const dashboardQueryKey = (profileId: string) => ['profile', profileId, 'dashboard'] as const

export const createExecution = (taskId: string, profileId: string, payload: CreateExecutionDto, options?: ProgressionRequestOptions) => apiClient.post<TaskExecution>(`/api/v2/tasks/${taskId}/executions`, { ...requireActor(profileId, options), body: payload })
export const listExecutions = (profileId: string, options?: ProgressionRequestOptions) => apiClient.get<TaskExecution[]>(`/api/v2/profiles/${profileId}/executions`, requireActor(profileId, options))
export const getExecution = (executionId: string, profileId: string, options?: ProgressionRequestOptions) => apiClient.get<TaskExecution>(`/api/v2/executions/${executionId}`, requireActor(profileId, options))
export const deleteExecution = (executionId: string, profileId: string, options?: ProgressionRequestOptions) => apiClient.delete<null>(`/api/v2/executions/${executionId}`, requireActor(profileId, options))
export const listBalances = (profileId: string, options?: ProgressionRequestOptions) => apiClient.get<ProfileBalance[]>(`/api/v2/profiles/${profileId}/balances`, requireActor(profileId, options))
export const listLevels = (profileId: string, options?: ProgressionRequestOptions) => apiClient.get<Level[]>(`/api/v2/profiles/${profileId}/levels`, requireActor(profileId, options))
export const createLevel = (profileId: string, payload: CreateLevelDto, options?: ProgressionRequestOptions) => apiClient.post<Level>(`/api/v2/profiles/${profileId}/levels`, { ...requireActor(profileId, options), body: payload })
export const updateLevel = (levelId: string, profileId: string, payload: UpdateLevelDto, options?: ProgressionRequestOptions) => apiClient.patch<Level>(`/api/v2/levels/${levelId}`, { ...requireActor(profileId, options), body: payload })
export const deleteLevel = (levelId: string, profileId: string, options?: ProgressionRequestOptions) => apiClient.delete<null>(`/api/v2/levels/${levelId}`, requireActor(profileId, options))
export const getDashboard = (profileId: string, options?: ProgressionRequestOptions) => apiClient.get<ProfileDashboard>(`/api/v2/profiles/${profileId}/dashboard`, requireActor(profileId, options))

type ScopedQueryOptions<T, K extends readonly unknown[]> = Omit<UseQueryOptions<T, Error, T, K>, 'queryKey' | 'queryFn'> & { request?: ProgressionRequestOptions }
export function useExecutionsApiQuery(profileId: string, options: ScopedQueryOptions<TaskExecution[], ReturnType<typeof executionsQueryKey>> = {}) { const { request, ...query } = options; return useQuery({ ...queryOptions({ queryKey: executionsQueryKey(profileId), queryFn: ({ signal }) => listExecutions(profileId, { ...request, signal }) }), ...query }) }
export function useBalancesApiQuery(profileId: string, options: ScopedQueryOptions<ProfileBalance[], ReturnType<typeof balancesQueryKey>> = {}) { const { request, ...query } = options; return useQuery({ ...queryOptions({ queryKey: balancesQueryKey(profileId), queryFn: ({ signal }) => listBalances(profileId, { ...request, signal }) }), ...query }) }
export function useLevelsApiQuery(profileId: string, options: ScopedQueryOptions<Level[], ReturnType<typeof levelsQueryKey>> = {}) { const { request, ...query } = options; return useQuery({ ...queryOptions({ queryKey: levelsQueryKey(profileId), queryFn: ({ signal }) => listLevels(profileId, { ...request, signal }) }), ...query }) }
export function useDashboardApiQuery(profileId: string, options: ScopedQueryOptions<ProfileDashboard, ReturnType<typeof dashboardQueryKey>> = {}) { const { request, ...query } = options; return useQuery({ ...queryOptions({ queryKey: dashboardQueryKey(profileId), queryFn: ({ signal }) => getDashboard(profileId, { ...request, signal }) }), ...query }) }

export function useCreateExecutionApiMutation(options: { request?: ProgressionRequestOptions } = {}) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ taskId, profileId, payload }: { taskId: string; profileId: string; payload: CreateExecutionDto }) => createExecution(taskId, profileId, payload, options.request),
    onSuccess: (execution) => {
      client.setQueryData(executionQueryKey(execution.profile_id, execution.id), execution)
    },
    onSettled: async (_execution, _error, variables) => {
      await Promise.all([executionsQueryKey(variables.profileId), balancesQueryKey(variables.profileId), dashboardQueryKey(variables.profileId), ['profiles', variables.profileId, 'tasks']].map((queryKey) => client.invalidateQueries({ queryKey })))
    },
  })
}

export const useDeleteExecutionApiMutation = (options: { request?: ProgressionRequestOptions } = {}) => useMutation({ mutationFn: ({ executionId, profileId }: { executionId: string; profileId: string }) => deleteExecution(executionId, profileId, options.request) })
export const useCreateLevelApiMutation = (options: { request?: ProgressionRequestOptions } = {}) => useMutation({ mutationFn: ({ profileId, payload }: { profileId: string; payload: CreateLevelDto }) => createLevel(profileId, payload, options.request) })
export const useUpdateLevelApiMutation = (options: { request?: ProgressionRequestOptions } = {}) => useMutation({ mutationFn: ({ levelId, profileId, payload }: { levelId: string; profileId: string; payload: UpdateLevelDto }) => updateLevel(levelId, profileId, payload, options.request) })
export const useDeleteLevelApiMutation = (options: { request?: ProgressionRequestOptions } = {}) => useMutation({ mutationFn: ({ levelId, profileId }: { levelId: string; profileId: string }) => deleteLevel(levelId, profileId, options.request) })
