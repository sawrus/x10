import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query'

import type { CreateSphereDto, Sphere } from '../../../entities/sphere'
import {
  useCreateSphereApiMutation,
  useDeleteSphereApiMutation,
  useSphereApiQuery,
  useSpheresApiQuery,
  useUpdateSphereApiMutation,
  type DeleteSphereVariables,
  type UpdateSphereVariables,
  type UseCreateSphereApiMutationOptions,
  type UseDeleteSphereApiMutationOptions,
  type UseSphereApiQueryOptions,
  type UseSpheresApiQueryOptions,
  type UseUpdateSphereApiMutationOptions,
} from '../../../shared/api'

export function useSpheresQuery(options: UseSpheresApiQueryOptions = {}): UseQueryResult<Sphere[], Error> {
  return useSpheresApiQuery(options) as UseQueryResult<Sphere[], Error>
}

export function useSphereQuery(
  sphereId: string,
  options: UseSphereApiQueryOptions = {},
): UseQueryResult<Sphere, Error> {
  return useSphereApiQuery(sphereId, {
    ...options,
    enabled: (options.enabled ?? true) && Boolean(sphereId),
  }) as UseQueryResult<Sphere, Error>
}

export function useCreateSphereMutation(
  options: UseCreateSphereApiMutationOptions = {},
): UseMutationResult<Sphere, Error, CreateSphereDto, unknown> {
  return useCreateSphereApiMutation(options) as UseMutationResult<Sphere, Error, CreateSphereDto, unknown>
}

export function useUpdateSphereMutation(
  options: UseUpdateSphereApiMutationOptions = {},
): UseMutationResult<Sphere, Error, UpdateSphereVariables, unknown> {
  return useUpdateSphereApiMutation(options) as UseMutationResult<Sphere, Error, UpdateSphereVariables, unknown>
}

export function useDeleteSphereMutation(
  options: UseDeleteSphereApiMutationOptions = {},
): UseMutationResult<null, Error, DeleteSphereVariables, unknown> {
  return useDeleteSphereApiMutation(options) as UseMutationResult<null, Error, DeleteSphereVariables, unknown>
}
