# Plan: Epic 01 Quest Board

## Scope

Replace the Quest route placeholder with a read-only RPG-style board for the active hero. Load the existing profile-scoped task list and global spheres, then filter the loaded data locally by sphere, kind, status, and cadence. Creation, editing, and archiving remain in Epic 01 tasks 01-09 and 01-10.

## Design

1. Keep page-level API queries in `pages/quests`; expose loading, error, and no-active-hero states.
2. Put filter data and pure matching logic in `widgets/quest-board/model`.
3. Render accessible, labelled native selects and task cards in `widgets/quest-board`.
4. Seed representative quests through the public API in the existing Playwright runner, verify each local filter, and capture the Quest Board screenshot.

## Verification

Run the game frontend lint/type/build check, then `make e2e-test` until the full browser workflow passes and screenshots are updated.
