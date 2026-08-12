# Аудит реализации `docs/codex`

Дата проверки: 2026-08-12. Версия: 0.6.0.

## Методика

Проверены все 62 фактически присутствующих prompt-файла (10 + 12 + 10 + 10 + 10 + 10 по Epics 00–05) и 101 пункт Definition of Done. Исходный план называл 60 задач, но в `epic-01` находятся 12, поэтому матрица намеренно охватывает 62/62, а не исключает две задачи. Статус `implemented` означает одновременно: production-код существует, поведение включено в пользовательский поток и имеется воспроизводимая проверка. Галочка в старом `PROGRESS.md` и screenshot сами по себе доказательством не считались.

Общие команды доказательств:

- `make format-check`
- `make lint`
- `make test`
- `make game-bundle-check`
- `make e2e-test`

## Матрица 62/62

| Prompt | Проверенное поведение | Production evidence | Verification evidence | Статус |
| --- | --- | --- | --- | --- |
| 00-01 | Аудит исходного frontend | `docs/frontend-audit.md` | Документ проверен | implemented |
| 00-02 | React/Vite/TS и заявленный stack | `web/game/package.json` | game build | implemented |
| 00-03 | Feature-Sliced слои и описание | `web/game/src/README.md` | typecheck/build | implemented |
| 00-04 | Все game routes и общий shell | `app/router`, `widgets/app-shell` | E2E navigation | implemented |
| 00-05 | Typed API client, errors, actor header | `shared/api/client.ts` | API blackbox tests | implemented |
| 00-06 | Query provider и health hook | `app/providers`, `shared/api/health.ts` | build/E2E readiness | implemented |
| 00-07 | Persisted profile/UI store без server state | `app/store/useAppStore.ts` | refresh E2E | implemented |
| 00-08 | Семь typed UI primitives | `shared/ui` | Vitest + axe | implemented |
| 00-09 | Typed React/Phaser Event Bus | `shared/lib/game-event-bus.ts` | `game-event-bus.test.ts` | implemented |
| 00-10 | build/lint/typecheck и документация | package scripts, `Makefile`, root README | Make gates | implemented |
| 01-01 | Profile DTO/hooks и actor scope | profile API/features | API E2E | implemented |
| 01-02 | Create/edit/reopen/switch profile | Character page | roster/refresh E2E | implemented |
| 01-03 | Reusable character card + states | `entities/profile/ui/CharacterCard.tsx` | Dashboard/Character E2E | implemented |
| 01-04 | Upload/list/select/delete photos | profile-photo feature | API/UI E2E | implemented |
| 01-05 | Sphere CRUD hooks and errors | spheres feature/shared API | CRUD E2E | implemented |
| 01-06 | Sphere cards/create/edit | Spheres page/widget | UI E2E + axe | implemented |
| 01-07 | Task CRUD and ownership | quests feature/shared API | CRUD/auth E2E | implemented |
| 01-08 | RPG Quest Board and four filters | quest-board widget | Vitest/E2E | implemented |
| 01-09 | Validated creation and cache refresh | CreateQuestForm | interaction/E2E | implemented |
| 01-10 | Edit and confirmed archive | edit/archive dialogs | interaction/E2E | implemented |
| 01-11 | Active responsive navigation | AppShell | mobile E2E | implemented |
| 01-12 | Supportive empty states | EmptyState consumers | Vitest/axe E2E | implemented |
| 02-01 | Execution create/list/get/delete | progression API/hooks | API lifecycle E2E | implemented |
| 02-02 | Completion dialog and invalidation | CompleteQuestDialog/mutation | Vitest/E2E | implemented |
| 02-03 | Balance history hook | progression API | API/E2E | implemented |
| 02-04 | Level list and typed CRUD | progression API/types | API E2E | implemented |
| 02-05 | Current/next/max progress | LevelProgress | unit/E2E | implemented |
| 02-06 | Typed dashboard with states | profile dashboard query | API/UI E2E | implemented |
| 02-07 | Playable dashboard and available CTA | Dashboard + backend `execution_queue` | schedule/backend/E2E | implemented |
| 02-08 | Explain signed ledger change | BalanceChangeExplanation | Dashboard E2E | implemented |
| 02-09 | Accessible success/error toasts | ToastProvider | axe + error E2E | implemented |
| 02-10 | Full MVP scenario | `docs/mvp-test-scenario.md` | E2E + build | implemented |
| 03-01 | Backend-owned anchored cadence, timezone, next date | `TaskScheduleState`, service scheduling | Rust boundary tests | implemented |
| 03-02 | Available/completed/unavailable Today groups | TodaysQuests | component/E2E | implemented |
| 03-03 | Finalize/list/delete hooks | `shared/api/days.ts` | API/full-flow E2E | implemented |
| 03-04 | Summary, local-day ledger delta, note, finalize and repeat error | DayFinalizationPanel | E2E 201/409 | implemented |
| 03-05 | Active/closed/missed and timezone | day helpers + dashboard | unit/E2E | implemented |
| 03-06 | Joined history ViewModel | history model | unit/E2E | implemented |
| 03-07 | Execution/balance timeline | History page | E2E | implemented |
| 03-08 | Date/sphere/event/tone/search filters | history filters | unit/E2E | implemented |
| 03-09 | Negative visual and supportive copy | History/Quest UI | axe/product review | implemented |
| 03-10 | Today→execution→history→finalization flow | `docs/life-rpg-test-scenario.md` | assertive E2E | implemented |
| 04-01 | Phaser 3 isolated in lazy game chunk | game package/GameMap | build/bundle gate | implemented |
| 04-02 | One instance per mount and teardown | GameMap | `GameMap.test.tsx` + E2E navigation | implemented |
| 04-03 | Scene, character and sphere zones | LifeMapScene | E2E canvas | implemented |
| 04-04 | Typed event handlers reach scene | Event Bus/LifeMapScene | unit + live-region E2E | implemented |
| 04-05 | Quest flash/feedback | LifeMapScene | completion E2E | implemented |
| 04-06 | Authoritative signed balance feedback | Dashboard ledger join/scene | backend + E2E | implemented |
| 04-07 | Real level id/code transition feedback | typed events/Dashboard | backend x1→x2 + UI x2→x3 checks | implemented |
| 04-08 | UUID zones for every real sphere + neutral fallback | GameMap/LifeMapScene | live-region E2E | implemented |
| 04-09 | RPG badges, labels, copy and icons | game UI/widgets | product review/axe | implemented |
| 04-10 | Stable build/navigation/teardown | Phaser scenario | build/E2E | implemented |
| 05-01 | Four-step onboarding route | OnboardingPage | full-flow E2E | implemented |
| 05-02 | Ten starter spheres | starter content/onboarding | unit/E2E count | implemented |
| 05-03 | 50 mapped quests and 3–7 selection | starter content/onboarding | unit/E2E count/selection | implemented |
| 05-04 | First execution and Dashboard transition | onboarding execution | E2E | implemented |
| 05-05 | Daily/weekly motivation view | MotivationLoop | Dashboard E2E | implemented |
| 05-06 | Timezone-aware streak | day helper/Dashboard | unit/E2E | implemented |
| 05-07 | Shared gentle copy | `shared/copy` | product review | implemented |
| 05-08 | Ledger balance and execution-only analytics | Analytics | component/E2E | implemented |
| 05-09 | Reproducible demo instructions | `docs/demo-seed.md` | documentation review | implemented |
| 05-10 | New-player end-to-end scenario | E2E scripts + README | full Make verification | implemented |

## Исправленные блокеры

- Frontend больше не рассчитывает cadence: backend возвращает доступность и границы периода, привязанные к `starts_on` и timezone профиля.
- `execution_queue` содержит только доступные planned-квесты; повтор текущего периода отклоняется транзакционно.
- Игровые события используют ledger `actual_weight`, `balance_after` и реальные level id/code.
- Phaser-зоны используют реальные UUID сфер и neutral fallback.
- Onboarding создаёт `starts_on` по локальной дате IANA timezone, а дневной итог считает только ledger delta локального дня.
- Lifecycle Phaser (`mount → rerender → unmount`) и реальный переход уровня подтверждаются отдельными автоматическими проверками.
- Analytics не удваивает execution и связанную запись баланса.
- Epics 03–05 проверяются assertions на чистой временной БД, а screenshots являются лишь дополнительными артефактами.

## Итог

После прохождения перечисленных Makefile gates подтверждены 62/62 prompts и 101/101 DoD. `partial = 0`, `missing = 0`, `unverified = 0`.
