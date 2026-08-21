# Changelog

## 0.7.1 - 2026-08-21

- Replaced the dashboard route widget with the accessible 2.5D Expedition Station: a workshop, train, platform, interactive quest points, and a visual hero transition after completing a real quest.

## 0.7.0 - 2026-08-21

- Added the Expedition Worlds campaign to the Life RPG dashboard: a persistent three-chapter forest route, non-punitive chapter gates, story artifacts, and an accessible Phaser map.
- Added a CC0 asset-source registry for the planned Kenney visual and sound packs.

## 0.6.0 - 2026-08-12

- Made the backend the source of truth for timezone-aware, `starts_on`-anchored quest cadence and exposed additive dashboard task schedule states.
- Restricted the execution queue to currently available quests and transactionally rejected duplicate cadence-period executions.
- Corrected balance, level, sphere, day-finalization, Phaser feedback, and analytics to use authoritative backend data.
- Added full ESLint/JSX accessibility checks, lazy game routes, an initial 200 KiB gzip bundle gate, and assertive Epics 03–05 browser coverage.
- Fixed stale Phaser Event Bus listeners that could show a false error after a successfully finalized day following Dashboard remounts.
- Reconciled stale active-quest cards after cadence conflicts, refreshed Dashboard on remount and task changes, and prevented duplicate quest submissions.
- Reconciled the 60-prompt/101-criterion Codex implementation audit, progress tracking, API reference, README, and version metadata.

## 0.5.0 - 2026-08-11

- Added the Life RPG daily loop, progress history, starter onboarding flow, and initial Phaser life map feedback layer.

## 0.4.12

- Added the complete Epic 02 game loop: quest completion, balance and level progression, a playable dashboard, economy explanations, and accessible game notifications.
- Expanded Playwright blackbox coverage and screenshot evidence for all ten Epic 02 stories.

## 0.4.11

- added a reusable supporting Empty State for profiles, spheres, quests, and history
- distinguishes an empty quest journal from a filter with no matches and keeps History intentionally static until its API epic
- expanded the clean-database Playwright flow with four empty-page accessibility checks and screenshots

## 0.4.10

- added accessible Edit Quest and Archive Quest dialogs backed by the existing task update mutation
- keeps archived quests in the journal, removes repeat archive actions, and intentionally omits hard deletion from the game UI
- hardened the shared Modal with focus entry, trapping, Escape handling, and trigger focus restoration

## 0.4.9

- added a validated inline Create Quest form backed by the existing profile-scoped task mutation
- refreshes the Quest Board after creation and provides accessible validation, pending, API error, and success feedback
- introduced React component tests and Playwright accessibility checks, plus create-form and created-quest screenshots

## 0.4.8

- added an RPG-style Quest Board for the active hero, backed by the existing task and sphere queries
- added local filters for quest sphere, kind, status, and cadence, with loading, error, no-hero, and empty-result states
- expanded the Playwright blackbox flow to seed and verify Quest Board filters and capture full-page board screenshots

## 0.4.7

- added typed Task DTOs, transport helpers, and TanStack Query hooks for the existing profile-scoped task CRUD endpoints
- require a matching `X-Actor-Id` for task API requests and keep each profile's task list and detail caches consistent after mutations
- expanded the Playwright blackbox scenario with task validation, authorization, CRUD, and post-delete checks

## 0.4.6

- added typed Sphere DTOs and CRUD API functions for the existing `/api/v2/spheres` endpoints
- added TanStack Query hooks for sphere lists, details, creation, updates, and deletion with consistent cache updates and typed error states
- expanded the Playwright blackbox scenario with validation and a complete sphere CRUD lifecycle against the running backend

## 0.4.5

- added `GET /api/v2/profiles` for the game client so the Character screen can reopen existing heroes without relying on admin-only endpoints
- persisted the selected game `profileId` across refreshes and added a saved-hero roster on the Character screen for reopening or switching heroes
- added `created_at` and `updated_at` to public profile responses so the saved-hero roster can show creation or last-edit dates
- fixed the Character roster so selecting another saved hero while a card is already open actually switches the loaded hero
- expanded the Playwright `make e2e-test` scenario to verify refresh recovery and reopening an existing hero from the roster
- expanded the Playwright `make e2e-test` scenario again to verify switching between multiple saved heroes from the roster
- made `make game-stack` inject local fallback admin credentials so the backend no longer crashes when `X10_ADMIN_*` variables are unset during game frontend development
- added `make game-start` as a `game-stack` alias and hardened `make game-stop` so it also frees stale listeners on ports `3000` and `5173`

## 0.4.4

- completed Epic 00 frontend foundations in `web/game` with shared React Query defaults, a typed Zustand app store, reusable UI primitives, and a typed game event bus contract
- added standalone `web/game` `typecheck`, `lint`, `build`, and `check` scripts plus an integrated `game-build` verification flow
- updated README, epic docs, progress tracking, and delivery artifacts for the finished frontend architecture epic

## 0.4.3

- added a shared `web/game` API client with env-driven base URL resolution, JSON request and response handling, typed API errors, and `X-Actor-Id` support
- switched the React dashboard skeleton to query the real `GET /health` endpoint through `src/shared/api` instead of inline placeholder data

## 0.4.2

- wired `/game` to the new React/Vite frontend build instead of the legacy static placeholder
- added `make game-build` and `make game-dev` for the dedicated game client workflow
- updated the web smoke checks and README to reflect the live `/game` client

## 0.4.1

- added the Epic 00 React/Vite/TypeScript game frontend skeleton under `web/game` with TanStack Query, Zustand, React Router, and Tailwind CSS while preserving the existing admin frontend.
- marked frontend stack installation progress in `docs/codex/PROGRESS.md`.

## 0.4.0

- replaced the old `/app/` frontend with a Vuetify CRUD admin panel served from `/`
- added admin authentication via `X10_ADMIN_USERNAME`, `X10_ADMIN_PASSWORD_HASH`, and a signed HTTP-only cookie session
- added `/game` as a separate HTML placeholder route
- added admin profile listing, profile deletion, profile level state reads, and day-finalization deletion support
- switched the frontend build to `Vite + Vue 3 + Vuetify + vue-i18n`
- updated README and shipped feature docs under `docs/admin-vuetify/`

## 0.3.0

- redesigned the app around versioned `v2` SQLite migrations and removed runtime dependence on `daily_snapshots`
- added profile photos, signed balance ledger rows, per-profile levels, day finalizations, and event-driven task executions
- replaced the old task model with planned task templates using `planned_weight`, `planned_score`, `planned_rate`, `starts_on`, and cadence
- added CRUD-style `v2` API routes for profiles, photos, spheres, tasks, executions, balances, levels, and dashboard reads
- added a game-style web frontend at `/app/` with `dendy` and `apple` themes
- updated README and feature docs for the progression redesign epic

## 0.2.0

- added `utoipa` and `utoipa-scalar` so the backend now serves interactive API docs at `/docs/`
- added `/docs/openapi.json` for the generated OpenAPI document on the same service port
- added `make actor-id` to create a demo profile id for manual `X-Actor-Id` entry in the docs UI
- documented the feature and verification artifacts under `docs/api-docs-ui/`

## 0.1.0

- bootstrapped the first Rust backend for `x10`
- added a layered Axum API with profile, sphere, task, finalization, and progression endpoints
- introduced a SQLite-backed repository with schema bootstrap from `migrations/0001_init.sql`
- added health, metrics, request id logging, tests, and Makefile developer commands
- documented the bootstrap scope, implementation plan, and test report under `docs/backend-bootstrap/`
