import { useState } from 'react'

import { useAppStore } from '../../../app/store'
import { CreateQuestForm, useCreateTaskMutation, useTasksQuery } from '../../../features/quests'
import { useSpheresQuery } from '../../../features/spheres'
import { isApiError } from '../../../shared/api'
import { Badge, Card, CardDescription, CardHeader, CardTitle } from '../../../shared/ui'
import { QuestBoard } from '../../../widgets/quest-board'

function errorMessage(error: Error | null): string | null {
  if (!error) {
    return null
  }

  return isApiError(error) ? error.details?.message ?? error.message : error.message
}

export function QuestsPage() {
  const [feedback, setFeedback] = useState<string | null>(null)
  const profileId = useAppStore((state) => state.profileId)
  const tasksQuery = useTasksQuery(profileId ?? '', { retry: false })
  const spheresQuery = useSpheresQuery({ retry: false })
  const createTaskMutation = useCreateTaskMutation({
    onSuccess: () => setFeedback('Квест добавлен. Новый шаг уже появился в журнале.'),
  })

  if (!profileId) {
    return (
      <Card>
        <CardHeader>
          <Badge>hero required</Badge>
          <CardTitle className="mt-2">Сначала выберите героя</CardTitle>
          <CardDescription>Доска показывает квесты активного персонажа. Откройте карточку героя, чтобы продолжить.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (tasksQuery.isLoading || spheresQuery.isLoading) {
    return (
      <Card aria-busy="true">
        <CardDescription>Загружаем журнал квестов…</CardDescription>
      </Card>
    )
  }

  const loadError = errorMessage(tasksQuery.error) ?? errorMessage(spheresQuery.error)

  if (loadError) {
    return (
      <Card className="border-rose-400/30 bg-rose-400/10" role="alert">
        <CardTitle className="text-xl">Доска квестов пока недоступна</CardTitle>
        <CardDescription className="mt-2">{loadError}</CardDescription>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {feedback ? <Card className="border-emerald-400/30 bg-emerald-400/10" role="status"><CardDescription>{feedback}</CardDescription></Card> : null}
      <CreateQuestForm
        isSaving={createTaskMutation.isPending}
        onSubmit={async (payload) => {
          setFeedback(null)
          await createTaskMutation.mutateAsync(payload)
        }}
        profileId={profileId}
        spheres={spheresQuery.data ?? []}
        submitError={createTaskMutation.error}
      />
      <QuestBoard spheres={spheresQuery.data ?? []} tasks={tasksQuery.data ?? []} />
    </div>
  )
}
