import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppStore } from '../../../app/store'
import type { Task } from '../../../entities/task'
import { CharacterCard, useProfileDashboardQuery } from '../../../entities/profile'
import { LevelProgress } from '../../../entities/level'
import { BalanceChangeExplanation } from '../../../features/balances'
import { DayFinalizationPanel } from '../../../features/days/finalize'
import { useExecutionsQuery } from '../../../features/executions'
import { isApiError, useFinalizeDayMutation, useFinalizationsQuery } from '../../../shared/api'
import { calculateStreak, getDayState } from '../../../entities/day'
import { localDate } from '../../../entities/task/lib/cadence'
import { CompleteQuestDialog, useCreateExecutionMutation } from '../../../features/executions'
import { routes } from '../../../shared/config/routes'
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, EmptyState } from '../../../shared/ui'
import { useToast } from '../../../shared/ui/toast'
import { TodaysQuests } from '../../../widgets/todays-quests'
import { GameMap } from '../../../widgets/game-map'
import { MotivationLoop } from '../../../features/motivation'
import { CampaignJournal } from '../../../features/campaign'
import { gentleCopy } from '../../../shared/copy'
import { useSpheresQuery } from '../../../features/spheres'
import { gameEventBus } from '../../../shared/lib/game-event-bus'

export function DashboardPage() {
  const profileId = useAppStore((state) => state.profileId)
  const dashboard = useProfileDashboardQuery(profileId ?? '', { refetchOnMount: 'always', retry: false })
  const mutation = useCreateExecutionMutation()
  const finalizations = useFinalizationsQuery(profileId ?? '', profileId ?? undefined)
  const finalizeDay = useFinalizeDayMutation(profileId ?? undefined)
  const executions = useExecutionsQuery(profileId ?? '')
  const spheres = useSpheresQuery()
  const [task, setTask] = useState<Task | null>(null)
  const { notify } = useToast()
  if (!profileId) return <EmptyState action={<Link to={routes.character}><Button>Выбрать героя</Button></Link>} description="Главный экран откроется после выбора персонажа." eyebrow="нужен герой" title="Выберите героя для путешествия" />
  if (dashboard.isLoading) return <Card aria-busy="true"><CardDescription>Собираем путь героя…</CardDescription></Card>
  if (dashboard.isError || !dashboard.data) return <Card className="border-rose-400/30 bg-rose-400/10" role="alert"><CardTitle>Dashboard пока недоступен</CardTitle><CardDescription>{dashboard.error?.message}</CardDescription></Card>
  const data = dashboard.data
  const today = localDate(new Date(), data.profile.timezone)
  const todayExecutions = (executions.data ?? []).filter((item) => localDate(new Date(item.completed_at), data.profile.timezone) === today)
  const todayExecutionIds = new Set(todayExecutions.map((item) => item.id))
  const todayBalanceDelta = data.balances.filter((item) => todayExecutionIds.has(item.task_execution_id)).reduce((sum, item) => sum + item.actual_weight, 0)
  const dayState = getDayState(today, today, finalizations.data ?? [])
  const streak = calculateStreak(finalizations.data ?? [], today)
  const availableTaskIds = new Set(data.task_schedule.filter((item) => item.availability === 'available').map((item) => item.task_id))
  const executionQueue = data.execution_queue.filter((item) => availableTaskIds.has(item.id))
  return <div className="space-y-6">
    <section className="relative -mt-0 min-h-screen"><GameMap dashboard={data} immersive onQuestSelected={setTask} profileId={profileId} quests={executionQueue.slice(0, 3)} spheres={spheres.data ?? []} /><div className="pointer-events-none absolute right-6 top-6 z-30 w-64 border border-amber-100/25 bg-[#111117]/85 p-4 backdrop-blur"><p className="font-mono text-[10px] font-bold tracking-[0.2em] text-amber-200">ГЕРОЙ · {data.profile.full_name}</p><div className="mt-3"><div className="flex justify-between text-xs text-stone-200"><span>Жизнь пути</span><span>100 / 100</span></div><div className="mt-1 h-2 overflow-hidden bg-black/60"><div className="h-full w-full bg-rose-400" /></div></div><div className="mt-3"><div className="flex justify-between text-xs text-stone-200"><span>Уровень {data.current.current_level}</span><span>{data.current.balance_score} XP</span></div><div className="mt-1 h-2 overflow-hidden bg-black/60"><div className="h-full bg-amber-300" style={{ width: `${Math.max(6, Math.min(100, (Math.abs(data.current.balance_score) % 10) * 10))}%` }} /></div></div></div></section>
    <header className="mx-auto max-w-6xl px-4"><Badge tone="success">первый игровой цикл</Badge><h1 className="mt-3 text-4xl font-bold">Путь {data.profile.full_name}</h1><p className="mt-2 text-slate-300">История героя, баланс и дневник — ниже сцены.</p></header>
    <div className="grid gap-6 lg:grid-cols-2"><CharacterCard dashboard={data} profile={data.profile} /><LevelProgress balance={data.current.balance_score} currentLevelId={data.current.current_level_id} levels={data.levels} /></div>
    <Card><CardHeader><CardTitle>Ритм героя</CardTitle><CardDescription>Сегодня: {dayState === 'closed' ? gentleCopy.dayClosed : 'день в процессе'} · серия закрытых дней: {streak}</CardDescription></CardHeader></Card>
    <MotivationLoop executions={executions.data ?? []} finalizations={finalizations.data ?? []} />
    <section aria-label="Дневник экспедиции" className="mx-auto max-w-6xl px-4"><CampaignJournal campaign={data.campaign} profileId={profileId} onViewed={() => dashboard.refetch()} /></section>
    <Card><CardHeader><CardTitle>Следующий шаг</CardTitle><CardDescription>Выберите до трёх квестов для короткой сессии экспедиции.</CardDescription></CardHeader><CardContent className="grid gap-3 md:grid-cols-2">{executionQueue.length ? executionQueue.slice(0, 3).map((item) => <div className="rounded-2xl border border-emerald-100/15 bg-emerald-950/30 p-4" key={item.id}><h2 className="text-lg font-semibold">{item.title}</h2><p className="mt-1 text-sm text-slate-300">Маршрут: {item.planned_weight} шага · фокус {item.planned_rate}%</p><Button className="mt-3" size="sm" onClick={() => setTask(item)}>Отправиться</Button></div>) : <p>Маршрут ждёт. Следующий квест появится по вашему расписанию.</p>}</CardContent></Card>
    <TodaysQuests schedule={data.task_schedule} tasks={data.tasks} />
    <section aria-label="История баланса" className="space-y-4"><h2 className="text-2xl font-bold">Почему изменился баланс</h2>{data.balances.length ? data.balances.slice(-3).reverse().map((balance) => { const index = data.balances.findIndex((item) => item.id === balance.id); return <BalanceChangeExplanation balance={balance} executions={data.recent_executions} key={balance.id} previousBalance={index > 0 ? data.balances[index - 1].balance_after : 0} tasks={data.tasks} /> }) : <Card><CardDescription>После первого выполненного квеста здесь появится понятное объяснение.</CardDescription></Card>}</section>
    <DayFinalizationPanel closed={dayState === 'closed'} completedCount={todayExecutions.length} isSaving={finalizeDay.isPending} onFinalize={async (note) => { try { const finalization = await finalizeDay.mutateAsync({ profileId, date: today, note }); gameEventBus.emit('day:finalized', { profileId, finalizationId: finalization.id, date: finalization.date, completedQuestIds: todayExecutions.map((item) => item.task_id) }); notify('День завершён. Спасибо за внимание к своему пути.') } catch (error) { notify(error instanceof Error ? error.message : 'Этот день уже завершён.', 'error') } }} score={todayBalanceDelta} />
    <CompleteQuestDialog error={mutation.error} isSaving={mutation.isPending} onClose={() => { setTask(null); mutation.reset() }} onSubmit={async (payload) => { if (!task) return; const previousLevel = data.levels.find((level) => level.id === data.current.current_level_id); try { const execution = await mutation.mutateAsync({ taskId: task.id, profileId, payload }); setTask(null); const refreshed = await dashboard.refetch(); const balance = refreshed.data?.balances.find((item) => item.task_execution_id === execution.id); const nextLevel = refreshed.data?.levels.find((level) => level.id === refreshed.data?.current.current_level_id); gameEventBus.emit('quest:completed', { profileId, questId: task.id, xpReward: balance?.actual_weight ?? 0, balanceReward: balance?.actual_weight ?? 0 }); if (balance) gameEventBus.emit('balance:changed', { profileId, previousBalance: balance.balance_after - balance.actual_weight, nextBalance: balance.balance_after, delta: balance.actual_weight }); gameEventBus.emit('sphere:highlight', { active: true, profileId, sphereId: task.sphere_id, source: 'system' }); notify('Квест выполнен — баланс обновлён.'); if (previousLevel && nextLevel && nextLevel.ordinal > previousLevel.ordinal) { gameEventBus.emit('level:up', { profileId, previousLevelId: previousLevel.id, previousLevelCode: previousLevel.code, nextLevelId: nextLevel.id, nextLevelCode: nextLevel.code }); notify('Похоже, герой готов к новому уровню!') } } catch (error) { const refreshed = await dashboard.refetch(); const schedule = refreshed.data?.task_schedule.find((item) => item.task_id === task.id); if (isApiError(error) && error.status === 409 && schedule?.availability === 'completed') { setTask(null); mutation.reset(); notify(schedule.next_available_on ? `Этот квест уже выполнен в текущем периоде. Снова будет доступен ${schedule.next_available_on}.` : 'Этот квест уже выполнен в текущем периоде.'); return } notify(error instanceof Error ? error.message : 'Не удалось выполнить квест.', 'error') } }} open={Boolean(task)} task={task} />
  </div>
}
