import { useAppStore } from '../../../app/store'
import { useBalancesApiQuery, useCreateExecutionApiMutation, useExecutionsApiQuery, useLevelsApiQuery } from '../../../shared/api'

export function useExecutionsQuery(profileId: string) { const actorId = useAppStore((state) => state.profileId); return useExecutionsApiQuery(profileId, { enabled: Boolean(profileId) && actorId === profileId, request: { actorId: actorId ?? undefined } }) }
export function useBalancesQuery(profileId: string) { const actorId = useAppStore((state) => state.profileId); return useBalancesApiQuery(profileId, { enabled: Boolean(profileId) && actorId === profileId, request: { actorId: actorId ?? undefined } }) }
export function useLevelsQuery(profileId: string) { const actorId = useAppStore((state) => state.profileId); return useLevelsApiQuery(profileId, { enabled: Boolean(profileId) && actorId === profileId, request: { actorId: actorId ?? undefined } }) }
export function useCreateExecutionMutation() { const actorId = useAppStore((state) => state.profileId); return useCreateExecutionApiMutation({ request: { actorId: actorId ?? undefined } }) }
