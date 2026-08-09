# MVP test scenario — Epic 02

## Preconditions

- Backend and game frontend are started by `make e2e-test` against a temporary SQLite database.
- Chromium is available through `PLAYWRIGHT_EXECUTABLE_PATH` or the system installation.

## Critical path

1. Create a profile and select it as the active hero.
2. Create a life sphere.
3. Create a planned positive quest associated with the profile.
4. Open the completion dialog, enter score `5` and rate `90`, then submit.
5. Confirm that an execution and balance entry exist.
6. Open Dashboard and confirm the hero, current level, level progress, active quests, and balance explanation.
7. Confirm that success and API-error notifications are visible and accessible.

## Expected result

The full profile → sphere → quest → execution → dashboard/balance cycle passes without console or accessibility-blocking errors. `make e2e-test` exits with code 0 and refreshes the Epic 02 screenshots under `artifacts/e2e`.
