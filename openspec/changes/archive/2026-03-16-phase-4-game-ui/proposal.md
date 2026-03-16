## Why

The core game loop needs a visual interface for players to interact with their cards and see the state of the game. Phase 4 brings the engine and backend together into a playable interface.

## What Changes

- Implement `useGame` hook to sync game state (hands, moves, turn) via Supabase Realtime.
- Develop visual components: `Card`, `Hand` (interactive), `Board` (last move), and `PlayerZone`.
- Implement `GameHUD` for actions (Play, Pass, Sort).
- Wire UI events to Supabase Edge Functions (`play-move`).

## Capabilities

### New Capabilities
- `gameplay-sync`: Real-time synchronization of active game state.
- `interactive-hand`: Player card selection and manipulation.
- `turn-management-ui`: Visual turn indicators and timed actions.

### Modified Capabilities
- None

## Impact

This is the most visible phase. Upon completion, users will be able to play a full game of Tien Len Mien Nam.
