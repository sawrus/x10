# Day finalization Phaser lifecycle fix

## Requirement

Closing an open day must persist the finalization once, show success feedback, and never fail because a previously unmounted game scene still receives a visual event.

## Acceptance criteria

- `LifeMapScene` removes every game-event subscription on both Phaser `SHUTDOWN` and `DESTROY`.
- React synchronously disposes scene subscriptions before destroying the Phaser game.
- Emitting `day:finalized` after scene destruction does not throw or touch destroyed Phaser systems.
- A remounted dashboard can finalize a day without an error toast or browser page error.
- Frontend format, lint/typecheck, unit tests, build, and the game E2E gate pass.

## Scope

- Fix the React/Phaser lifecycle and add regression coverage.
- Extend the existing Epic 03-05 E2E scenario with an unmount/remount before finalization.
- Document the root cause and verification evidence.

## Non-goals

- No backend or database changes.
- No change to day-finalization API semantics.
- No redesign of the game map or toast system.

## Risk controls

- Subscription cleanup is idempotent because Phaser may emit more than one lifecycle event.
- Visual callbacks defensively ignore events after the scene becomes inactive.
- The persistence result remains authoritative; visual feedback cannot create or retry a finalization.
