import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '../../widgets/app-shell'

const DashboardPage = lazy(() => import('../../pages/dashboard').then((module) => ({ default: module.DashboardPage })))
const CharacterPage = lazy(() => import('../../pages/character').then((module) => ({ default: module.CharacterPage })))
const HistoryPage = lazy(() => import('../../pages/history').then((module) => ({ default: module.HistoryPage })))
const OnboardingPage = lazy(() => import('../../pages/onboarding').then((module) => ({ default: module.OnboardingPage })))
const QuestsPage = lazy(() => import('../../pages/quests').then((module) => ({ default: module.QuestsPage })))
const SpheresPage = lazy(() => import('../../pages/spheres').then((module) => ({ default: module.SpheresPage })))
const screen = (page: ReactNode) => <Suspense fallback={<p aria-busy="true">Загружаем экран…</p>}>{page}</Suspense>

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <AppShell />,
      children: [
        {
          index: true,
          element: screen(<DashboardPage />),
        },
        {
          path: 'spheres',
          element: screen(<SpheresPage />),
        },
        {
          path: 'quests',
          element: screen(<QuestsPage />),
        },
        {
          path: 'character',
          element: screen(<CharacterPage />),
        },
        {
          path: 'history',
          element: screen(<HistoryPage />),
        },
        {
          path: 'onboarding',
          element: screen(<OnboardingPage />),
        },
      ],
    },
  ],
  { basename: '/game' },
)
