import type { ProfileBalance } from '../../../entities/balance'
import type { TaskExecution } from '../../../entities/execution'
import type { Task } from '../../../entities/task'
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../shared/ui'

export function BalanceChangeExplanation({ balance, previousBalance = 0, executions, tasks }: { balance: ProfileBalance; previousBalance?: number; executions: TaskExecution[]; tasks: Task[] }) {
  const execution = executions.find((item) => item.id === balance.task_execution_id)
  const task = execution ? tasks.find((item) => item.id === execution.task_id) : undefined
  const delta = balance.balance_after - previousBalance
  return <Card className="border-amber-300/20 bg-amber-400/10"><CardHeader><Badge tone={delta >= 0 ? 'success' : 'danger'}>{delta >= 0 ? `+${delta}` : delta} к балансу</Badge><CardTitle className="mt-2">{task?.title ?? 'Изменение баланса'}</CardTitle><CardDescription>Баланс после выполнения: {balance.balance_after}</CardDescription></CardHeader><CardContent className="grid gap-2 text-sm text-slate-200 sm:grid-cols-2">{task ? <><p>Плановый вес: {task.planned_weight}</p><p>Плановая оценка: {task.planned_score}</p><p>Плановый процент: {task.planned_rate}</p></> : null}<p>Фактическая оценка: {execution?.actual_score ?? balance.actual_score}</p><p>Фактический процент: {execution?.actual_rate ?? balance.actual_rate}</p><p>Начислено: {balance.actual_weight}</p></CardContent></Card>
}
