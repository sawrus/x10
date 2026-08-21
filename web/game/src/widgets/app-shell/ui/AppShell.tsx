import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useState } from 'react'

import { routes } from '../../../shared/config/routes'

type NavigationItem = {
  label: string
  to: string
  end?: boolean
}

const navigationItems: NavigationItem[] = [
  { label: 'Путь героя', to: routes.dashboard, end: true },
  { label: 'Земли жизни', to: routes.spheres },
  { label: 'Журнал квестов', to: routes.quests },
  { label: 'Лист персонажа', to: routes.character },
  { label: 'Хроника', to: routes.history },
  { label: 'Начало пути', to: routes.onboarding },
]

const navigationGlyphs = ['✦', '◈', '⚔', '♜', '☷', '⌁']

export function AppShell() {
  const location = useLocation()
  const isHeroPath = location.pathname === routes.dashboard
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <div className="min-h-screen bg-[#090b0f] text-stone-100">
      <div className={isHeroPath ? 'min-h-screen w-full' : 'mx-auto grid min-h-screen w-full max-w-[1440px] lg:grid-cols-[268px_minmax(0,1fr)]'}>
        {isHeroPath && <button aria-expanded={menuOpen} aria-label={menuOpen ? 'Скрыть меню' : 'Открыть меню'} className="fixed left-5 top-5 z-50 grid size-11 place-items-center border border-amber-200/50 bg-[#111117]/90 text-xl text-amber-100 backdrop-blur" onClick={() => setMenuOpen((open) => !open)}>☰</button>}
        <aside className={[isHeroPath ? 'fixed bottom-0 left-0 top-0 z-40 w-[268px] !pt-24 transition-transform duration-300' : 'lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto', !isHeroPath || menuOpen ? 'translate-x-0' : '-translate-x-full', 'border-b border-amber-200/15 bg-[#111117] p-4 lg:border-r lg:border-b-0 lg:p-6'].join(' ')}>
          <header className="border border-amber-200/25 bg-gradient-to-br from-[#252018] to-[#111117] p-5 shadow-[0_12px_40px_rgba(0,0,0,.35)]">
            <p className="font-serif text-xs uppercase tracking-[0.32em] text-amber-300">X10 · жизнь как квест</p>
            <div className="mt-5 flex items-center gap-3"><span aria-hidden="true" className="grid size-11 place-items-center border border-amber-300/50 bg-amber-300/10 text-xl text-amber-200">✦</span><div><p className="font-serif text-xl font-bold text-stone-100">Гильдия пути</p><p className="text-xs text-stone-400">Сезон I · Лесной маршрут</p></div></div>
          </header>
          <nav aria-label="Разделы игры" className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-1">
            {navigationItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  [
                    'group flex items-center gap-3 border px-3 py-3 text-left text-sm font-semibold uppercase tracking-[0.08em] transition-colors',
                    isActive
                      ? 'border-amber-300/60 bg-amber-300/15 text-amber-100 shadow-[inset_3px_0_0_#fbbf24]'
                      : 'border-transparent text-stone-400 hover:border-amber-200/20 hover:bg-white/[0.03] hover:text-stone-100',
                  ].join(' ')
                }
              >
                <span aria-hidden="true" className="text-base text-amber-300/80">{navigationGlyphs[navigationItems.indexOf(item)]}</span>{item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 border border-emerald-300/15 bg-emerald-950/20 p-4"><p className="text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-300">Следующая цель</p><p className="mt-2 font-serif text-base text-stone-200">Зажечь маяк</p><p className="mt-1 text-xs leading-5 text-stone-300">Один честный шаг открывает дорогу дальше.</p></div>
        </aside>
        <main className={isHeroPath ? 'relative min-w-0 overflow-hidden' : 'relative min-w-0 overflow-hidden px-4 py-6 sm:px-8 lg:px-10'}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(180,130,45,.12),transparent_30%),linear-gradient(115deg,transparent_0%,rgba(255,255,255,.02)_50%,transparent_100%)]" />
          <div className="relative">{!isHeroPath && <div className="mb-6 flex items-center justify-between border-b border-amber-200/15 pb-4"><p className="font-serif text-sm tracking-[0.22em] text-amber-200">АКТ I · ПРИКЛЮЧЕНИЕ ПРОДОЛЖАЕТСЯ</p><span className="text-xs uppercase tracking-[0.18em] text-stone-500">Без штрафов · только путь</span></div>}
          <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
