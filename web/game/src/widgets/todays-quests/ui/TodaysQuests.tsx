import type { TaskScheduleState } from '../../../entities/profile/model/types'
import type { Task } from '../../../entities/task'
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../shared/ui'

type QuestGroup = 'available' | 'completed' | 'unavailable'
const groupLabels: Record<QuestGroup, string> = { available: 'Доступны', completed: 'Уже сделано', unavailable: 'Ещё не время' }

export function TodaysQuests({ schedule, tasks }: { schedule: readonly TaskScheduleState[]; tasks: readonly Task[] }) {
  const scheduleByTask = new Map(schedule.map((state) => [state.task_id, state]))
  const groups = tasks.reduce<Record<QuestGroup, Task[]>>((result, task) => {
    const availability = scheduleByTask.get(task.id)?.availability
    const group: QuestGroup = availability === 'completed' ? 'completed' : availability === 'available' ? 'available' : 'unavailable'
    result[group].push(task)
    return result
  }, { available: [], completed: [], unavailable: [] })
  return <Card><CardHeader><Badge tone="success">сегодня</Badge><CardTitle>Квесты дня</CardTitle><CardDescription>Маленькие шаги тоже считаются.</CardDescription></CardHeader><CardContent className="grid gap-3 md:grid-cols-3">{(Object.keys(groupLabels) as QuestGroup[]).map((group) => <section key={group}><h3 className="font-semibold">{groupLabels[group]}</h3><ul className="mt-2 space-y-1 text-sm text-slate-300">{groups[group].length ? groups[group].map((task) => { const next = scheduleByTask.get(task.id)?.next_available_on; return <li key={task.id}>{task.title}{next ? ` · доступен ${next}` : ''}</li> }) : <li>Пока нет</li>}</ul></section>)}</CardContent></Card>
}
