import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { DayFinalization } from '../../entities/day'
import { apiClient, type ApiRequestOptions } from './client'

const request = (profileId: string, actorId?: string): ApiRequestOptions => {
  if (!profileId || actorId !== profileId) throw new Error('Day request requires the selected hero.')
  return { actorId }
}
export const finalizationsQueryKey = (profileId: string) => ['profiles', profileId, 'day-finalizations'] as const
export const listFinalizations = (profileId: string, actorId?: string) => apiClient.get<DayFinalization[]>(`/api/v2/profiles/${profileId}/days/finalizations`, request(profileId, actorId))
export const finalizeDay = (profileId: string, date: string, note: string, actorId?: string) => apiClient.post<DayFinalization>(`/api/v2/profiles/${profileId}/days/${date}/finalize`, { ...request(profileId, actorId), body: { note: note || null } })
export const deleteFinalization = (profileId: string, finalizationId: string, actorId?: string) => apiClient.delete<null>(`/api/v2/day-finalizations/${finalizationId}`, request(profileId, actorId))
export function useFinalizationsQuery(profileId: string, actorId?: string) { return useQuery({ queryKey: finalizationsQueryKey(profileId), queryFn: () => listFinalizations(profileId, actorId), enabled: Boolean(profileId && actorId === profileId) }) }
export function useFinalizeDayMutation(actorId?: string) { const client = useQueryClient(); return useMutation({ mutationFn: ({ profileId, date, note }: { profileId: string; date: string; note: string }) => finalizeDay(profileId, date, note, actorId), onSuccess: async (_, variables) => { await client.invalidateQueries({ queryKey: finalizationsQueryKey(variables.profileId) }) } }) }
export function useDeleteFinalizationMutation(actorId?: string) { const client = useQueryClient(); return useMutation({ mutationFn: ({ profileId, finalizationId }: { profileId: string; finalizationId: string }) => deleteFinalization(profileId, finalizationId, actorId), onSuccess: async (_, variables) => { await Promise.all([client.invalidateQueries({ queryKey: finalizationsQueryKey(variables.profileId) }), client.invalidateQueries({ queryKey: ['profile', variables.profileId, 'dashboard'] })]) } }) }
