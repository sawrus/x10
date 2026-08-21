# Expedition worlds implementation plan

- Persist only irreversible campaign discoveries; derive counts from existing executions and day finalizations.
- Expose the campaign in the existing Dashboard response, so the game client has one authoritative read model.
- Unlock campfire on the first campaign refresh after an execution/finalization, ruins at 5 unique tasks and 2 finalized days, and beacon at 12 unique tasks and 5 finalized days.
- Keep Phaser visual-only: it renders the server-provided campaign state and listens for existing game events.
- Add accessible React map controls and reduced-motion behaviour; retain all existing quest completion flows.
