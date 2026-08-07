import { useState } from 'react'

import { useAppStore } from '../../../app/store'
import type { Task, UpdateTaskDto } from '../../../entities/task'
import { ArchiveQuestDialog, CreateQuestForm, EditQuestDialog, useCreateTaskMutation, useTasksQuery, useUpdateTaskMutation } from '../../../features/quests'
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
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [archivingTask, setArchivingTask] = useState<Task | null>(null)
  const profileId = useAppStore((state) => state.profileId)
  const tasksQuery = useTasksQuery(profileId ?? '', { retry: false })
  const spheresQuery = useSpheresQuery({ retry: false })
  const createTaskMutation = useCreateTaskMutation({
    onSuccess: () => setFeedback('Квест добавлен. Новый шаг уже появился в журнале.'),
  })
  const updateTaskMutation = useUpdateTaskMutation()

  async function updateSelectedTask(task: Task, payload: UpdateTaskDto, successMessage: string) {
    await updateTaskMutation.mutateAsync({ payload, profileId: task.profile_id, taskId: task.id })
    setEditingTask(null)
    setArchivingTask(null)
    setFeedback(successMessage)
  }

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
      <QuestBoard onArchive={setArchivingTask} onEdit={setEditingTask} spheres={spheresQuery.data ?? []} tasks={tasksQuery.data ?? []} />
      <EditQuestDialog
        error={updateTaskMutation.error}
        isSaving={updateTaskMutation.isPending}
        onClose={() => { setEditingTask(null); updateTaskMutation.reset() }}
        onSubmit={(payload) => editingTask ? updateSelectedTask(editingTask, payload, 'Квест обновлён. Маршрут героя стал точнее.') : Promise.resolve()}
        open={Boolean(editingTask)}
        spheres={spheresQuery.data ?? []}
        task={editingTask}
      />
      <ArchiveQuestDialog
        error={updateTaskMutation.error}
        isSaving={updateTaskMutation.isPending}
        onClose={() => { setArchivingTask(null); updateTaskMutation.reset() }}
        onConfirm={() => archivingTask ? updateSelectedTask(archivingTask, { status: 'archived' }, 'Квест перенесён в архив. Его история остаётся с героем.') : Promise.resolve()}
        open={Boolean(archivingTask)}
        task={archivingTask}
      />
    </div>
  )
}
