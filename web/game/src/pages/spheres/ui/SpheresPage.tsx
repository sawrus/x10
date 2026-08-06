import { useState } from 'react'

import { useCreateSphereMutation, useSpheresQuery, useUpdateSphereMutation } from '../../../features/spheres'
import { isApiError } from '../../../shared/api'
import { Card, CardDescription, CardHeader } from '../../../shared/ui'
import { SpheresOverview } from '../../../widgets/spheres-overview'

function errorMessage(error: Error | null): string | null {
  if (!error) {
    return null
  }

  if (isApiError(error)) {
    return error.details?.message ?? error.message
  }

  return error.message
}

export function SpheresPage() {
  const [feedback, setFeedback] = useState<string | null>(null)
  const spheresQuery = useSpheresQuery({ retry: false })
  const createSphereMutation = useCreateSphereMutation()
  const updateSphereMutation = useUpdateSphereMutation()

  return (
    <div className="space-y-6">
      {feedback ? (
        <Card className="border-emerald-400/30 bg-emerald-400/10" role="status">
          <CardHeader>
            <CardDescription>{feedback}</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      <SpheresOverview
        createError={errorMessage(createSphereMutation.error)}
        isCreating={createSphereMutation.isPending}
        isLoading={spheresQuery.isLoading}
        isUpdating={updateSphereMutation.isPending}
        loadError={errorMessage(spheresQuery.error)}
        onCreate={async (values) => {
          setFeedback(null)
          await createSphereMutation.mutateAsync(values)
          setFeedback('Сфера добавлена. Её вес можно изменить в любой момент.')
        }}
        onUpdate={async (sphereId, values) => {
          setFeedback(null)
          await updateSphereMutation.mutateAsync({ payload: values, sphereId })
          setFeedback('Сфера обновлена. Карта развития стала точнее.')
        }}
        spheres={spheresQuery.data ?? []}
        updateError={errorMessage(updateSphereMutation.error)}
      />
    </div>
  )
}
