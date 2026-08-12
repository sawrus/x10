import { useMemo, useState } from 'react'

import type { Sphere } from '../../../entities/sphere'
import type { Task } from '../../../entities/task'
import { Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, EmptyState, Select, type SelectOption } from '../../../shared/ui'
import { gentleCopy } from '../../../shared/copy'
import {
  allFilterValue,
  cadenceLabels,
  filterTasks,
  findSphereName,
  initialQuestBoardFilters,
  kindLabels,
  statusLabels,
  unassignedSphereFilterValue,
} from '../model/filters'

type QuestBoardProps = {
  onArchive?: (task: Task) => void
  onComplete?: (task: Task) => void
  onEdit?: (task: Task) => void
  spheres: Sphere[]
  tasks: Task[]
}

const kindOptions: SelectOption[] = [
  { label: 'Все типы', value: allFilterValue },
  { label: kindLabels.positive, value: 'positive' },
  { label: kindLabels.negative, value: 'negative' },
]

const statusOptions: SelectOption[] = [
  { label: 'Все статусы', value: allFilterValue },
  ...Object.entries(statusLabels).map(([value, label]) => ({ label, value })),
]

const cadenceOptions: SelectOption[] = [
  { label: 'Любой ритм', value: allFilterValue },
  ...Object.entries(cadenceLabels).map(([value, label]) => ({ label, value })),
]

export function QuestBoard({ onArchive, onComplete, onEdit, spheres, tasks }: QuestBoardProps) {
  const [filters, setFilters] = useState(initialQuestBoardFilters)
  const visibleTasks = useMemo(() => filterTasks(tasks, filters), [filters, tasks])
  const sphereOptions = useMemo<SelectOption[]>(
    () => [
      { label: 'Все сферы', value: allFilterValue },
      { label: 'Без сферы', value: unassignedSphereFilterValue },
      ...spheres.map((sphere) => ({ label: sphere.name, value: sphere.id })),
    ],
    [spheres],
  )

  return (
    <div className="space-y-6">
      <Card className="border-cyan-300/20 bg-white/10 shadow-2xl shadow-cyan-950/20">
        <CardHeader>
          <Badge tone="success">quest ledger</Badge>
          <CardTitle className="mt-2">Доска квестов</CardTitle>
          <CardDescription>
            Выберите следующий шаг героя: фильтры меняют только вид списка и не затрагивают сохранённые задания.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Select
              label="Сфера"
              options={sphereOptions}
              value={filters.sphereId}
              onChange={(event) => setFilters((current) => ({ ...current, sphereId: event.target.value }))}
            />
            <Select
              label="Тип"
              options={kindOptions}
              value={filters.kind}
              onChange={(event) => setFilters((current) => ({ ...current, kind: event.target.value as typeof filters.kind }))}
            />
            <Select
              label="Статус"
              options={statusOptions}
              value={filters.status}
              onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value as typeof filters.status }))}
            />
            <Select
              label="Ритм"
              options={cadenceOptions}
              value={filters.cadence}
              onChange={(event) => setFilters((current) => ({ ...current, cadence: event.target.value as typeof filters.cadence }))}
            />
          </div>
          <p className="mt-5 text-sm text-slate-300" role="status">
            В журнале: {visibleTasks.length} из {tasks.length} квестов.
          </p>
        </CardContent>
      </Card>

      {tasks.length === 0 ? (
        <EmptyState
          description="Начните с небольшого шага выше. Первый квест не обязан быть идеальным — его всегда можно изменить."
          eyebrow="чистый журнал"
          title="У героя пока нет квестов"
        />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          description="Попробуйте изменить один из фильтров — остальные квесты героя по-прежнему на месте."
          eyebrow="ничего не потеряно"
          title="Квестов по этим условиям нет"
        />
      ) : (
        <section aria-label="Список квестов" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleTasks.map((task) => (
            <Card key={task.id} className={`flex min-h-64 flex-col ${task.kind === 'negative' ? 'border-amber-300/30 bg-amber-950/20' : 'border-white/10'}`}>
              <CardHeader>
                <div className="flex flex-wrap gap-2">
                  <Badge tone={task.kind === 'positive' ? 'success' : 'danger'}>{task.kind === 'positive' ? 'поддерживающий квест' : 'мягкая обратная связь'}</Badge>
                  <Badge>{statusLabels[task.status]}</Badge>
                  <Badge>{task.planned_score >= 4 ? 'редкий' : task.planned_score >= 3 ? 'необычный' : 'обычный'}</Badge>
                </div>
                <CardTitle className="mt-3 text-2xl">{task.title}</CardTitle>
                <CardDescription>{findSphereName(spheres, task.sphere_id)}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto grid grid-cols-2 gap-3 text-sm text-slate-300">
                <p>Ритм: {cadenceLabels[task.cadence]}</p>
                <p>Вес: {task.planned_weight}</p>
                <p>Очки: {task.planned_score}</p>
                <p>Ставка: {task.planned_rate}</p>
                {task.kind === 'negative' ? <p className="col-span-2 text-amber-100">{gentleCopy.negativeTask}</p> : null}
              </CardContent>
              {onEdit || onComplete || (onArchive && task.status !== 'archived') ? (
                <CardFooter>
                  {onComplete && task.status === 'planned' ? <Button size="sm" onClick={() => onComplete(task)}>Выполнить</Button> : null}
                  {onEdit ? <Button size="sm" variant="secondary" onClick={() => onEdit(task)}>Редактировать</Button> : null}
                  {onArchive && task.status !== 'archived' ? <Button size="sm" variant="ghost" onClick={() => onArchive(task)}>В архив</Button> : null}
                </CardFooter>
              ) : null}
            </Card>
          ))}
        </section>
      )}
    </div>
  )
}
