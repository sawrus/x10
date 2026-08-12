# Progress

## Verification 0.6.0

- [x] Все 62 фактически присутствующие prompt-задачи (исходный план ошибочно указывал 60) и 101 пункт Definition of Done повторно проверены по production-коду и воспроизводимым evidence.
- [x] Матрица доказательств опубликована в `IMPLEMENTATION_AUDIT.md`.
- [x] Cadence и доступность перенесены в backend source-of-truth; очередь исключает future/inactive/completed задания.
- [x] Исправлены authoritative balance/level events, UUID sphere highlighting и analytics без двойного счёта.
- [x] Полный onboarding/day/history/Phaser сценарий проверяется assertions, axe и временной БД.
- [x] Format, lint, typecheck, unit/integration, build, bundle и E2E gates проходят.

## Epic 0. Архитектура frontend

- [x] 00-01 Проверка структуры проекта
- [x] 00-02 Установка frontend stack
- [x] 00-03 Архитектура каталогов
- [x] 00-04 Router
- [x] 00-05 API client base
- [x] 00-06 Query provider
- [x] 00-07 Zustand app store
- [x] 00-08 UI primitives
- [x] 00-09 Event Bus
- [x] 00-10 Build checks

## Epic 1. Основа игры

- [x] 01-01 Profile API
- [x] 01-02 Profile page
- [x] 01-03 Character card
- [x] 01-04 Photos API
- [x] 01-05 Spheres API
- [x] 01-06 Spheres page
- [x] 01-07 Task types/API
- [x] 01-08 Quest Board
- [x] 01-09 Quest create form
- [x] 01-10 Quest edit/archive
- [x] 01-11 App shell navigation
- [x] 01-12 Empty states

### Последний рабочий инкремент

- общий EmptyState объединяет мягкие состояния профиля, сфер, пустого журнала квестов и пока статичной истории
- Quest Board различает отсутствие квестов у героя и пустой результат фильтра; History предлагает вернуться к квестам без преждевременного API
- Playwright снимает четыре empty-state страницы до seeding временной БД и проверяет их через axe
- карточки Quest Board открывают доступный EditQuestDialog для всех изменяемых полей и отдельное подтверждение архива
- архивирование использует `PATCH status: archived`; hard delete не показывается, а архивированный квест остаётся доступен для редактирования
- общий Modal получил initial focus, focus trap, Escape и возврат фокуса; Vitest и Playwright покрывают edit/archive lifecycle
- добавлена inline-форма создания квеста со всеми полями Task API, типизированным payload и синхронной frontend-валидацией
- успешное создание инвалидирует список квестов, показывает поддерживающее подтверждение и сразу обновляет Quest Board
- Vitest/Testing Library и Playwright axe-проверка покрывают форму, доступность и новые `quest-create-form.png` / `quest-created.png`
- добавлены типизированные Sphere DTO, CRUD transport и TanStack Query hooks для списка, detail, создания, обновления и удаления сфер
- ошибки Spheres API доступны потребителям hooks через стандартное `error`-состояние React Query, а мутации поддерживают согласованный list/detail cache
- Playwright blackbox E2E покрывает валидацию и полный lifecycle сферы: create, list, detail, update, delete и последующий `404`
- Character screen теперь переживает refresh, показывает roster сохранённых героев с датами и умеет переключать открытую карточку между героями
- локальный dev-цикл для игры стабилизирован через `make game-start`, `make game-stack` и `make game-stop`
- Playwright `make e2e-test` покрывает сценарий повторного открытия и переключения между сохранёнными героями
- добавлена страница сфер: список карточек с весом, создание и редактирование через существующие Spheres API hooks
- добавлены типизированные Task DTO, transport и TanStack Query hooks для создания, списка, detail, обновления и удаления квестов с profile-scoped cache и обязательным `X-Actor-Id`
- Playwright blackbox E2E покрывает валидацию, обязательный `X-Actor-Id` и полный CRUD lifecycle задач
- добавлена RPG-доска квестов активного героя: она использует существующие Tasks/Spheres API hooks и локально фильтрует список по сфере, типу, статусу и ритму
- Playwright `make e2e-test` создаёт репрезентативные квесты через API, проверяет каждый фильтр доски и сохраняет `quests.png` и `quests-filtered.png`

## Epic 2. Первый игровой цикл

- [x] 02-01 Execution API
- [x] 02-02 Complete Quest Dialog
- [x] 02-03 Balance API
- [x] 02-04 Level API
- [x] 02-05 Level Progress
- [x] 02-06 Dashboard API
- [x] 02-07 Dashboard MVP
- [x] 02-08 Economy explanation
- [x] 02-09 Toasts
- [x] 02-10 MVP QA

### Epic 2 verification

- Типизированы execution, balance, level и полный dashboard API; profile-scoped hooks всегда передают `X-Actor-Id`.
- Выполнение квеста инвалидирует весь progression cache и показывает доступный success/error feedback.
- Dashboard объединяет карточку героя, активные квесты, прогресс уровня и объяснение изменения баланса.
- `make e2e-test` проверяет API lifecycle и полный игровой цикл, выполняет axe WCAG A/AA scan и сохраняет отдельные Epic 02 PNG-артефакты.

## Epic 3. Life RPG цикл

- [x] 03-01 Cadence helpers
- [x] 03-02 Today quests
- [x] 03-03 Day finalization API
- [x] 03-04 Day finalization UI
- [x] 03-05 Day state model
- [x] 03-06 History API hooks
- [x] 03-07 Progress history page
- [x] 03-08 Filters
- [x] 03-09 Negative tasks UX
- [x] 03-10 Life RPG QA

## Epic 4. Игровой мир

- [x] 04-01 Phaser setup
- [x] 04-02 GameMap component
- [x] 04-03 LifeMapScene
- [x] 04-04 React ↔ Phaser events
- [x] 04-05 Quest completed animation
- [x] 04-06 XP animation
- [x] 04-07 Level up animation
- [x] 04-08 Sphere highlighting
- [x] 04-09 Game feedback polish
- [x] 04-10 Phaser QA

## Epic 5. Удержание и полировка

- [x] 05-01 Onboarding route
- [x] 05-02 Starter spheres
- [x] 05-03 Starter quests
- [x] 05-04 First quest tutorial
- [x] 05-05 Motivation loop
- [x] 05-06 Streak UI
- [x] 05-07 Daily/weekly summary copy
- [x] 05-08 Analytics charts
- [x] 05-09 Demo seed docs
- [x] 05-10 Final QA
