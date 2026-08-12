import type { TaskExecution } from '../../../entities/execution'
import { isAvailableOn, isCompletedInPeriod } from '../../../entities/task/lib/cadence'
import type { Task } from '../../../entities/task'
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../shared/ui'
export function TodaysQuests({ date, executions, tasks, timeZone }: { date: string; executions: readonly TaskExecution[]; tasks: readonly Task[]; timeZone: string }) {
  const groups = tasks.reduce<Record<'available' | 'completed' | 'unavailable', Task[]>>((result, task) => { const completed = executions.some((item) => item.task_id === task.id && isCompletedInPeriod(task, item.completed_at, date, timeZone)); result[completed ? 'completed' : isAvailableOn(task, date) ? 'available' : 'unavailable'].push(task); return result }, { available: [], completed: [], unavailable: [] })
  return <Card><CardHeader><Badge tone="success">сегодня</Badge><CardTitle>Квесты дня</CardTitle><CardDescription>Маленькие шаги тоже считаются.</CardDescription></CardHeader><CardContent className="grid gap-3 md:grid-cols-3">{(['available', 'completed', 'unavailable'] as const).map((group) => <section key={group}><h3 className="font-semibold">{{ available: 'Доступны', completed: 'Уже сделано', unavailable: 'Ещё не время' }[group]}</h3><ul className="mt-2 space-y-1 text-sm text-slate-300">{groups[group].length ? groups[group].map((task) => <li key={task.id}>{task.title}</li>) : <li>Пока нет</li>}</ul></section>)}</CardContent></Card>
}
