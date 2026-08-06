# Plan: Epic 01 Task API

## Scope

Implement typed Task transport and TanStack Query hooks for the five existing task endpoints. Keep the implementation inside `web/game/src/entities/task`, `web/game/src/features/quests`, and the shared API boundary.

## Design

1. Mirror the backend `Task`, create, and partial-update schemas in entity types.
2. Require `profileId` and `X-Actor-Id` for every profile-scoped request.
3. Keep task list and detail React Query caches consistent after mutations.
4. Extend the Playwright black-box scenario with task validation, authorization, CRUD, and post-delete checks.

## Verification

Run frontend lint/type/build checks, Rust formatting/lint/unit checks, and `make e2e-test`.
