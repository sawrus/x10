import { useState } from 'react'
import type { FormEvent } from 'react'

import type { Sphere } from '../../../entities/sphere'
import { Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Input } from '../../../shared/ui'

type SphereFormValues = {
  name: string
  weight: string
}

type SpheresOverviewProps = {
  createError?: string | null
  isCreating: boolean
  isLoading: boolean
  isUpdating: boolean
  loadError?: string | null
  onCreate: (values: { name: string; weight: number }) => Promise<void>
  onUpdate: (sphereId: string, values: { name: string; weight: number }) => Promise<void>
  spheres: Sphere[]
  updateError?: string | null
}

const emptyForm: SphereFormValues = { name: '', weight: '1' }

function toFormValues(sphere: Sphere): SphereFormValues {
  return { name: sphere.name, weight: String(sphere.weight) }
}

export function SpheresOverview({
  createError,
  isCreating,
  isLoading,
  isUpdating,
  loadError,
  onCreate,
  onUpdate,
  spheres,
  updateError,
}: SpheresOverviewProps) {
  const [editingSphere, setEditingSphere] = useState<Sphere | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [values, setValues] = useState<SphereFormValues>(emptyForm)
  const isEditing = editingSphere !== null
  const isSubmitting = isCreating || isUpdating
  const requestError = isEditing ? updateError : createError

  function resetForm() {
    setEditingSphere(null)
    setFormError(null)
    setValues(emptyForm)
  }

  function startEditing(sphere: Sphere) {
    setEditingSphere(sphere)
    setFormError(null)
    setValues(toFormValues(sphere))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = values.name.trim()
    const weight = Number(values.weight)

    if (!name) {
      setFormError('Введите название сферы.')
      return
    }

    if (!Number.isInteger(weight) || weight < 1) {
      setFormError('Вес должен быть целым числом не меньше 1.')
      return
    }

    setFormError(null)
    try {
      if (editingSphere) {
        await onUpdate(editingSphere.id, { name, weight })
      } else {
        await onCreate({ name, weight })
      }
      resetForm()
    } catch {
      // The page exposes the mutation error next to the form.
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-cyan-300/20 bg-white/10 shadow-2xl shadow-cyan-950/20">
        <CardHeader>
          <Badge tone="success">life attributes</Badge>
          <CardTitle className="mt-2">Сферы жизни</CardTitle>
          <CardDescription>
            Выделите важные направления и задайте их относительный вес — так карта развития останется честной и понятной.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-end" onSubmit={handleSubmit}>
            <Input
              label="Название сферы"
              maxLength={100}
              onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
              placeholder="Например, Здоровье"
              value={values.name}
            />
            <Input
              label="Вес"
              min="1"
              onChange={(event) => setValues((current) => ({ ...current, weight: event.target.value }))}
              step="1"
              type="number"
              value={values.weight}
            />
            <div className="flex gap-2 sm:pb-0.5">
              <Button disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Сохраняем…' : isEditing ? 'Сохранить' : 'Добавить сферу'}
              </Button>
              {isEditing ? (
                <Button disabled={isSubmitting} type="button" variant="ghost" onClick={resetForm}>
                  Отмена
                </Button>
              ) : null}
            </div>
            {formError ? <p className="text-sm text-rose-200 sm:col-span-3" role="alert">{formError}</p> : null}
            {requestError ? <p className="text-sm text-rose-200 sm:col-span-3" role="alert">Не удалось сохранить сферу: {requestError}</p> : null}
          </form>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card aria-busy="true">
          <CardDescription>Загружаем сферы развития…</CardDescription>
        </Card>
      ) : null}

      {loadError ? (
        <Card className="border-rose-400/30 bg-rose-400/10" role="alert">
          <CardTitle className="text-xl">Список сфер пока недоступен</CardTitle>
          <CardDescription className="mt-2">{loadError}</CardDescription>
        </Card>
      ) : null}

      {!isLoading && !loadError && spheres.length === 0 ? (
        <Card>
          <CardHeader>
            <Badge>first attribute</Badge>
            <CardTitle className="mt-2 text-2xl">Начните с одной важной сферы</CardTitle>
            <CardDescription>Добавьте, например, здоровье, отношения или карьеру. Позже вес можно спокойно изменить.</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {spheres.length > 0 ? (
        <section aria-label="Список сфер жизни" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {spheres.map((sphere) => (
            <Card key={sphere.id} className="flex min-h-52 flex-col border-white/10">
              <CardHeader>
                <Badge>вес {sphere.weight}</Badge>
                <CardTitle className="mt-3 text-2xl">{sphere.name}</CardTitle>
                <CardDescription>Эта характеристика учитывается с весом {sphere.weight}.</CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto">
                <Button size="sm" variant="secondary" onClick={() => startEditing(sphere)}>
                  Изменить
                </Button>
              </CardFooter>
            </Card>
          ))}
        </section>
      ) : null}
    </div>
  )
}
