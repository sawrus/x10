import { apiClient, type ApiRequestOptions } from './client'

export function markCampaignArtifactViewed(profileId: string, code: string, options?: ApiRequestOptions) {
  if (!options?.actorId || options.actorId !== profileId) throw new Error('Campaign artifact view requires a matching X-Actor-Id.')
  return apiClient.post<null>(`/api/v2/profiles/${profileId}/campaign/artifacts/${code}/view`, options)
}
