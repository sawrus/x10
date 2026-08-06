import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query'

import type { CreateSphereDto, Sphere, UpdateSphereDto } from '../../entities/sphere'
import { apiClient, type ApiRequestOptions } from './client'
import type { ApiError } from './types'

export const spheresQueryKey = ['spheres'] as const
export const sphereQueryKey = (sphereId: string) => [...spheresQueryKey, 'detail', sphereId] as const

export function listSpheres(options?: ApiRequestOptions) {
  return apiClient.get<Sphere[]>('/api/v2/spheres', options)
}

export function createSphere(payload: CreateSphereDto, options?: ApiRequestOptions) {
  return apiClient.post<Sphere>('/api/v2/spheres', {
    ...options,
    body: payload,
  })
}

export function getSphere(sphereId: string, options?: ApiRequestOptions) {
  return apiClient.get<Sphere>(`/api/v2/spheres/${sphereId}`, options)
}

export function updateSphere(sphereId: string, payload: UpdateSphereDto, options?: ApiRequestOptions) {
  return apiClient.patch<Sphere>(`/api/v2/spheres/${sphereId}`, {
    ...options,
    body: payload,
  })
}

export function deleteSphere(sphereId: string, options?: ApiRequestOptions) {
  return apiClient.delete<null>(`/api/v2/spheres/${sphereId}`, options)
}

export function getSpheresQueryOptions(options?: ApiRequestOptions) {
  return queryOptions<Sphere[], ApiError, Sphere[], typeof spheresQueryKey>({
    queryKey: spheresQueryKey,
    queryFn: ({ signal }) =>
      listSpheres({
        ...options,
        signal: options?.signal ?? signal,
      }),
  })
}

export function getSphereQueryOptions(sphereId: string, options?: ApiRequestOptions) {
  return queryOptions<Sphere, ApiError, Sphere, ReturnType<typeof sphereQueryKey>>({
    queryKey: sphereQueryKey(sphereId),
    queryFn: ({ signal }) =>
      getSphere(sphereId, {
        ...options,
        signal: options?.signal ?? signal,
      }),
  })
}

export type UseSpheresApiQueryOptions = Omit<
  UseQueryOptions<Sphere[], ApiError, Sphere[], typeof spheresQueryKey>,
  'queryKey' | 'queryFn'
> & {
  request?: ApiRequestOptions
}

export function useSpheresApiQuery(options: UseSpheresApiQueryOptions = {}) {
  const { request, ...query } = options

  return useQuery<Sphere[], ApiError, Sphere[], typeof spheresQueryKey>({
    ...getSpheresQueryOptions(request),
    ...query,
  })
}

export type UseSphereApiQueryOptions = Omit<
  UseQueryOptions<Sphere, ApiError, Sphere, ReturnType<typeof sphereQueryKey>>,
  'queryKey' | 'queryFn'
> & {
  request?: ApiRequestOptions
}

export function useSphereApiQuery(sphereId: string, options: UseSphereApiQueryOptions = {}) {
  const { request, ...query } = options

  return useQuery<Sphere, ApiError, Sphere, ReturnType<typeof sphereQueryKey>>({
    ...getSphereQueryOptions(sphereId, request),
    ...query,
  })
}

export type UseCreateSphereApiMutationOptions = Omit<
  UseMutationOptions<Sphere, ApiError, CreateSphereDto>,
  'mutationFn'
> & {
  request?: ApiRequestOptions
}

export function useCreateSphereApiMutation(options: UseCreateSphereApiMutationOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, request, ...mutation } = options

  return useMutation({
    ...mutation,
    mutationFn: (payload) => createSphere(payload, request),
    onSuccess: async (sphere, variables, onMutateResult, context) => {
      queryClient.setQueryData(sphereQueryKey(sphere.id), sphere)
      await queryClient.invalidateQueries({ queryKey: spheresQueryKey, exact: true })
      onSuccess?.(sphere, variables, onMutateResult, context)
    },
  })
}

export type UpdateSphereVariables = {
  readonly payload: UpdateSphereDto
  readonly sphereId: string
}

export type UseUpdateSphereApiMutationOptions = Omit<
  UseMutationOptions<Sphere, ApiError, UpdateSphereVariables>,
  'mutationFn'
> & {
  request?: ApiRequestOptions
}

export function useUpdateSphereApiMutation(options: UseUpdateSphereApiMutationOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, request, ...mutation } = options

  return useMutation({
    ...mutation,
    mutationFn: ({ payload, sphereId }) => updateSphere(sphereId, payload, request),
    onSuccess: async (sphere, variables, onMutateResult, context) => {
      queryClient.setQueryData(sphereQueryKey(sphere.id), sphere)
      await queryClient.invalidateQueries({ queryKey: spheresQueryKey, exact: true })
      onSuccess?.(sphere, variables, onMutateResult, context)
    },
  })
}

export type DeleteSphereVariables = {
  readonly sphereId: string
}

export type UseDeleteSphereApiMutationOptions = Omit<
  UseMutationOptions<null, ApiError, DeleteSphereVariables>,
  'mutationFn'
> & {
  request?: ApiRequestOptions
}

export function useDeleteSphereApiMutation(options: UseDeleteSphereApiMutationOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, request, ...mutation } = options

  return useMutation({
    ...mutation,
    mutationFn: ({ sphereId }) => deleteSphere(sphereId, request),
    onSuccess: async (response, variables, onMutateResult, context) => {
      queryClient.removeQueries({ queryKey: sphereQueryKey(variables.sphereId), exact: true })
      await queryClient.invalidateQueries({ queryKey: spheresQueryKey, exact: true })
      onSuccess?.(response, variables, onMutateResult, context)
    },
  })
}
