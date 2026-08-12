import type { ProfileBalance } from '../../../entities/balance'
import type { TaskExecution } from '../../../entities/execution'
import type { Sphere } from '../../../entities/sphere'
import type { Task } from '../../../entities/task'

export type HistoryItem = { readonly id: string; readonly date: string; readonly kind: 'execution' | 'balance'; readonly task: Task | undefined; readonly sphere: Sphere | undefined; readonly title: string; readonly value: number; readonly rate?: number; readonly positive: boolean }
export function composeHistory(executions: readonly TaskExecution[], balances: readonly ProfileBalance[], tasks: readonly Task[], spheres: readonly Sphere[]): HistoryItem[] {
  const taskById = new Map(tasks.map((task) => [task.id, task])); const sphereById = new Map(spheres.map((sphere) => [sphere.id, sphere]))
  return [
    ...executions.map((execution) => { const task = taskById.get(execution.task_id); return { id: `execution-${execution.id}`, date: execution.completed_at, kind: 'execution' as const, task, sphere: task?.sphere_id ? sphereById.get(task.sphere_id) : undefined, title: task?.title ?? 'Удалённый квест', value: execution.actual_score, rate: execution.actual_rate, positive: task?.kind !== 'negative' } }),
    ...balances.map((balance) => { const execution = executions.find((item) => item.id === balance.task_execution_id); const task = execution ? taskById.get(execution.task_id) : undefined; return { id: `balance-${balance.id}`, date: balance.created_at, kind: 'balance' as const, task, sphere: task?.sphere_id ? sphereById.get(task.sphere_id) : undefined, title: task?.title ?? 'Изменение баланса', value: balance.actual_weight, positive: task?.kind !== 'negative' } }),
  ].sort((left, right) => right.date.localeCompare(left.date))
}
export type HistoryFilters = { readonly from: string; readonly to: string; readonly sphereId: string; readonly kind: 'all' | HistoryItem['kind']; readonly sentiment: 'all' | 'positive' | 'negative'; readonly search: string }
export const emptyHistoryFilters: HistoryFilters = { from: '', to: '', sphereId: 'all', kind: 'all', sentiment: 'all', search: '' }
export function filterHistory(items: readonly HistoryItem[], filters: HistoryFilters): HistoryItem[] { const term = filters.search.trim().toLowerCase(); return items.filter((item) => (!filters.from || item.date.slice(0, 10) >= filters.from) && (!filters.to || item.date.slice(0, 10) <= filters.to) && (filters.sphereId === 'all' || item.sphere?.id === filters.sphereId) && (filters.kind === 'all' || item.kind === filters.kind) && (filters.sentiment === 'all' || (filters.sentiment === 'positive') === item.positive) && (!term || item.title.toLowerCase().includes(term) || item.sphere?.name.toLowerCase().includes(term))) }
