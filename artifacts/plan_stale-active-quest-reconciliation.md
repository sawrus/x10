# Stale active quest reconciliation

## Requirement

A quest already completed for its current cadence period must not remain actionable in Dashboard, even when the browser initially holds stale React Query data or receives a conflict from another request/tab.

## Acceptance criteria

- Execution mutations reconcile executions, balances, tasks, and Dashboard after success or conflict.
- Task create/update/archive mutations invalidate Dashboard schedule and queue.
- Dashboard closes a stale completion dialog after backend confirms the task is completed and shows understandable Russian feedback.
- The completion form cannot send the same request twice while the first submission is pending.
- E2E reproduces a stale active card, receives the expected conflict, and observes the card/dialog disappear after reconciliation.

## Non-goals

- No cadence or database semantics change.
- Historical completion times remain supported.
- No global reduction of the React Query cache duration.
