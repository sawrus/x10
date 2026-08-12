import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppStore } from '../../../app/store'
import type { Task } from '../../../entities/task'
import { CharacterCard, useProfileDashboardQuery } from '../../../entities/profile'
import { LevelProgress } from '../../../entities/level'
import { BalanceChangeExplanation } from '../../../features/balances'
import { DayFinalizationPanel } from '../../../features/days/finalize'
import { useExecutionsQuery } from '../../../features/executions'
import { useFinalizeDayMutation, useFinalizationsQuery } from '../../../shared/api'
import { calculateStreak, getDayState } from '../../../entities/day'
import { localDate } from '../../../entities/task/lib/cadence'
import { CompleteQuestDialog, useCreateExecutionMutation } from '../../../features/executions'
import { routes } from '../../../shared/config/routes'
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, EmptyState } from '../../../shared/ui'
import { useToast } from '../../../shared/ui/toast'
import { TodaysQuests } from '../../../widgets/todays-quests'
import { GameMap } from '../../../widgets/game-map'
import { MotivationLoop } from '../../../features/motivation'
import { gentleCopy } from '../../../shared/copy'

export function DashboardPage() {
  const profileId = useAppStore((state) => state.profileId)
  const dashboard = useProfileDashboardQuery(profileId ?? '', { retry: false })
  const mutation = useCreateExecutionMutation()
  const finalizations = useFinalizationsQuery(profileId ?? '', profileId ?? undefined)
  const finalizeDay = useFinalizeDayMutation(profileId ?? undefined)
  const executions = useExecutionsQuery(profileId ?? '')
  const [task, setTask] = useState<Task | null>(null)
  const { notify } = useToast()
  if (!profileId) return <EmptyState action={<Link to={routes.character}><Button>Выбрать героя</Button></Link>} description="Главный экран откроется после выбора персонажа." eyebrow="нужен герой" title="Выберите героя для путешествия" />
  if (dashboard.isLoading) return <Card aria-busy="true"><CardDescription>Собираем путь героя…</CardDescription></Card>
  if (dashboard.isError || !dashboard.data) return <Card className="border-rose-400/30 bg-rose-400/10" role="alert"><CardTitle>Dashboard пока недоступен</CardTitle><CardDescription>{dashboard.error?.message}</CardDescription></Card>
  const data = dashboard.data
  const today = localDate(new Date(), data.profile.timezone)
  const dayState = getDayState(today, today, finalizations.data ?? [])
  const streak = calculateStreak(finalizations.data ?? [], today)
  return <div className="space-y-6">
    <header><Badge tone="success">первый игровой цикл</Badge><h1 className="mt-3 text-4xl font-bold">Путь {data.profile.full_name}</h1><p className="mt-2 text-slate-300">Выберите следующий квест и наблюдайте, как решения меняют баланс.</p></header>
    <div className="grid gap-6 lg:grid-cols-2"><CharacterCard dashboard={data} profile={data.profile} /><LevelProgress balance={data.current.balance_score} currentLevelId={data.current.current_level_id} levels={data.levels} /></div>
    <Card><CardHeader><CardTitle>Ритм героя</CardTitle><CardDescription>Сегодня: {dayState === 'closed' ? gentleCopy.dayClosed : 'день в процессе'} · серия закрытых дней: {streak}</CardDescription></CardHeader></Card>
    <MotivationLoop executions={executions.data ?? []} finalizations={finalizations.data ?? []} />
    <TodaysQuests date={today} executions={executions.data ?? []} tasks={data.tasks} timeZone={data.profile.timezone} />
    <Card><CardHeader><CardTitle>Игровой мир</CardTitle><CardDescription>Карта мягко отмечает важные события пути.</CardDescription></CardHeader><CardContent><GameMap profileId={profileId} /></CardContent></Card>
    <Card><CardHeader><CardTitle>Активные квесты</CardTitle><CardDescription>Очередь выполнения из dashboard API.</CardDescription></CardHeader><CardContent className="grid gap-3 md:grid-cols-2">{data.execution_queue.length ? data.execution_queue.map((item) => <div className="rounded-2xl border border-white/10 p-4" key={item.id}><h2 className="text-lg font-semibold">{item.title}</h2><p className="mt-1 text-sm text-slate-300">Вес {item.planned_weight} · оценка {item.planned_score} · {item.planned_rate}%</p><Button className="mt-3" size="sm" onClick={() => setTask(item)}>Выполнить квест</Button></div>) : <p>Активных квестов пока нет.</p>}</CardContent></Card>
    <section aria-label="История баланса" className="space-y-4"><h2 className="text-2xl font-bold">Почему изменился баланс</h2>{data.balances.length ? data.balances.slice(-3).reverse().map((balance) => { const index = data.balances.findIndex((item) => item.id === balance.id); return <BalanceChangeExplanation balance={balance} executions={data.recent_executions} key={balance.id} previousBalance={index > 0 ? data.balances[index - 1].balance_after : 0} tasks={data.tasks} /> }) : <Card><CardDescription>После первого выполненного квеста здесь появится понятное объяснение.</CardDescription></Card>}</section>
    <DayFinalizationPanel closed={dayState === 'closed'} completedCount={(executions.data ?? []).filter((item) => localDate(new Date(item.completed_at), data.profile.timezone) === today).length} isSaving={finalizeDay.isPending} onFinalize={async (note) => { try { await finalizeDay.mutateAsync({ profileId, date: today, note }); notify('День завершён. Спасибо за внимание к своему пути.') } catch (error) { notify(error instanceof Error ? error.message : 'Этот день уже завершён.', 'error') } }} score={data.current.balance_score} />
    <CompleteQuestDialog error={mutation.error} isSaving={mutation.isPending} onClose={() => { setTask(null); mutation.reset() }} onSubmit={async (payload) => { if (!task) return; const before = data.current.current_level_id; try { const execution = await mutation.mutateAsync({ taskId: task.id, profileId, payload }); setTask(null); const refreshed = await dashboard.refetch(); const { gameEventBus } = await import('../../../shared/lib/game-event-bus'); gameEventBus.emit('quest:completed', { profileId, questId: task.id, xpReward: execution.actual_score, balanceReward: execution.actual_score * task.planned_weight }); gameEventBus.emit('balance:changed', { profileId, previousBalance: data.current.balance_score, nextBalance: refreshed.data?.current.balance_score ?? data.current.balance_score, delta: execution.actual_score * task.planned_weight }); if (task.sphere_id) gameEventBus.emit('sphere:highlight', { active: true, profileId, sphereId: task.sphere_id, source: 'system' }); notify('Квест выполнен — баланс обновлён.'); if (refreshed.data?.current.current_level_id !== before) { gameEventBus.emit('level:up', { profileId, previousLevel: 0, nextLevel: 1 }); notify('Похоже, герой готов к новому уровню!') } } catch (error) { notify(error instanceof Error ? error.message : 'Не удалось выполнить квест.', 'error') } }} open={Boolean(task)} task={task} />
  </div>
}
