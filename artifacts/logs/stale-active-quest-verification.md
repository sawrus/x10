# Stale active quest verification

Date: 2026-08-12

## Cause

The backend schedule and duplicate-period validation use the same cadence, `starts_on`, profile timezone, and execution history. The contradiction was caused by a cached Dashboard: a cadence conflict did not reconcile cached queue/schedule data, and Dashboard was not always refetched on remount.

## Verification

- `make lint`: passed for Clippy, ESLint, and TypeScript.
- `make test`: passed; 17 frontend files / 28 tests, 14 Rust tests, and web smoke tests.
- `make e2e-test`: passed after reproducing the stale-card race. The test creates an execution outside the page cache, submits the still-visible card, observes HTTP 409, then verifies the dialog and active card disappear, Russian feedback is announced, and no browser page error occurs.
- The same E2E run passed production builds for the React game and Vue admin.

## Residual risk

An explicitly selected historical completion time can validly target a different cadence period than today's Dashboard schedule. In that case the dialog remains open and displays the backend conflict instead of incorrectly hiding a currently available quest.
