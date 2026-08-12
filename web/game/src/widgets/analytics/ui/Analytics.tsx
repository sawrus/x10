import type { ProfileBalance } from '../../../entities/balance'
import type { TaskExecution } from '../../../entities/execution'
import type { Sphere } from '../../../entities/sphere'
import type { Task } from '../../../entities/task'
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/ui'

export function Analytics({ balances, executions, spheres, tasks }: { balances: readonly ProfileBalance[]; executions: readonly TaskExecution[]; spheres: readonly Sphere[]; tasks: readonly Task[] }) {
  const taskById = new Map(tasks.map((task) => [task.id, task])); const sphereById = new Map(spheres.map((sphere) => [sphere.id, sphere])); const ordered = [...balances].sort((left, right) => left.created_at.localeCompare(right.created_at))
  const positive = executions.filter((execution) => taskById.get(execution.task_id)?.kind !== 'negative').length; const negative = executions.length - positive; const counts = new Map<string, number>()
  executions.forEach((execution) => { const sphereId = taskById.get(execution.task_id)?.sphere_id; const name = sphereId ? sphereById.get(sphereId)?.name ?? 'Нейтральная' : 'Нейтральная'; counts.set(name, (counts.get(name) ?? 0) + 1) })
  const values = ordered.map((balance) => balance.balance_after); const minimum = Math.min(...values, 0); const maximum = Math.max(...values, 0); const span = Math.max(maximum - minimum, 1)
  const points = ordered.map((balance, index) => `${index * (100 / Math.max(ordered.length - 1, 1))},${38 - ((balance.balance_after - minimum) / span) * 36}`).join(' ')
  return <Card><CardHeader><CardTitle>Наблюдения</CardTitle></CardHeader><CardContent className="grid gap-4 md:grid-cols-3"><section><h3 className="font-semibold">Баланс во времени</h3><svg aria-label="График баланса" className="mt-2 h-20 w-full" viewBox="0 0 100 40"><polyline data-testid="balance-line" fill="none" stroke="currentColor" strokeWidth="2" points={points} /></svg></section><section><h3 className="font-semibold">Квесты по сферам</h3><ul className="mt-2 text-sm text-slate-300">{[...counts].map(([name, count]) => <li key={name}>{name}: {count}</li>)}</ul></section><section><h3 className="font-semibold">Ритм обратной связи</h3><p className="mt-2 text-sm text-emerald-200">Поддержка: {positive}</p><p className="text-sm text-amber-200">Наблюдения: {negative}</p></section></CardContent></Card>
}
