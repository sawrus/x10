export type Sphere = {
  readonly id: string
  readonly name: string
  readonly weight: number
}

export type CreateSphereDto = {
  readonly name: string
  readonly weight: number
}

export type UpdateSphereDto = {
  readonly name?: string
  readonly weight?: number
}

export type CreateSpherePayload = CreateSphereDto
export type UpdateSpherePayload = UpdateSphereDto
