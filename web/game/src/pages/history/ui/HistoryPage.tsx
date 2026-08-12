import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppStore } from '../../../app/store'
import { useBalancesQuery, useExecutionsQuery } from '../../../features/executions'
import { composeHistory, emptyHistoryFilters, filterHistory, type HistoryFilters } from '../../../features/history/model/history'
import { useSpheresQuery } from '../../../features/spheres'
import { useTasksQuery } from '../../../features/quests'
import { routes } from '../../../shared/config/routes'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, EmptyState, Input, Select } from '../../../shared/ui'
import { Analytics } from '../../../widgets/analytics'

export function HistoryPage() {
  const profileId = useAppStore((state) => state.profileId); const [filters, setFilters] = useState<HistoryFilters>(emptyHistoryFilters)
  const executions = useExecutionsQuery(profileId ?? ''); const balances = useBalancesQuery(profileId ?? ''); const tasks = useTasksQuery(profileId ?? ''); const spheres = useSpheresQuery()
  const items = useMemo(() => composeHistory(executions.data ?? [], balances.data ?? [], tasks.data ?? [], spheres.data ?? []), [executions.data, balances.data, tasks.data, spheres.data])
  const visible = useMemo(() => filterHistory(items, filters), [items, filters])
  if (!profileId) return <EmptyState action={<Link to={routes.quests}><Button>Перейти к квестам</Button></Link>} description="Хроника появится после первого шага." eyebrow="история начинается" title="В хронике пока тихо" />
  if (executions.isLoading || balances.isLoading || tasks.isLoading || spheres.isLoading) return <Card aria-busy="true"><CardDescription>Собираем хронику…</CardDescription></Card>
  const loadError = executions.error ?? balances.error ?? tasks.error ?? spheres.error
  if (loadError) return <Card className="border-rose-400/30 bg-rose-400/10" role="alert"><CardTitle>Хроника пока недоступна</CardTitle><CardDescription>{loadError.message}</CardDescription></Card>
  return <div className="space-y-6"><header><h1 className="text-4xl font-black">Хроника прогресса</h1><p className="mt-2 text-slate-300">Ваш путь складывается из действий, а не из идеальных дней.</p></header><Analytics balances={balances.data ?? []} executions={executions.data ?? []} spheres={spheres.data ?? []} tasks={tasks.data ?? []} /> <Card><CardHeader><CardTitle>Фильтры</CardTitle></CardHeader><CardContent className="grid gap-3 md:grid-cols-3"><Input label="Поиск" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} /><Input label="С даты" type="date" value={filters.from} onChange={(event) => setFilters({ ...filters, from: event.target.value })} /><Input label="По дату" type="date" value={filters.to} onChange={(event) => setFilters({ ...filters, to: event.target.value })} /><Select label="Сфера" value={filters.sphereId} onChange={(event) => setFilters({ ...filters, sphereId: event.target.value })} options={[{ value: 'all', label: 'Все сферы' }, ...(spheres.data ?? []).map((sphere) => ({ value: sphere.id, label: sphere.name }))]} /><Select label="Событие" value={filters.kind} onChange={(event) => setFilters({ ...filters, kind: event.target.value as HistoryFilters['kind'] })} options={[{ value: 'all', label: 'Все события' }, { value: 'execution', label: 'Выполнения' }, { value: 'balance', label: 'Баланс' }]} /><Select label="Тон" value={filters.sentiment} onChange={(event) => setFilters({ ...filters, sentiment: event.target.value as HistoryFilters['sentiment'] })} options={[{ value: 'all', label: 'Любой' }, { value: 'positive', label: 'Поддержка' }, { value: 'negative', label: 'Обратная связь' }]} /></CardContent></Card><section aria-label="Лента истории" className="space-y-3">{visible.length ? visible.map((item) => <Card key={item.id} className={item.positive ? '' : 'border-amber-300/30 bg-amber-950/20'}><CardHeader><CardTitle className="text-xl">{item.title}</CardTitle><CardDescription>{item.sphere?.name ?? 'Нейтральная сфера'} · {new Date(item.date).toLocaleDateString('ru-RU')} · {item.kind === 'execution' ? `оценка ${item.value}, ${item.rate}%` : `изменение ${item.value}`}</CardDescription></CardHeader></Card>) : <EmptyState title="Здесь пока нет подходящих записей" description="Измените фильтры или завершите небольшой квест." eyebrow="спокойно" />}</section></div>
}
