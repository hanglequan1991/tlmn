## Why

A multiplayer game needs a place for players to gather. The Table Lobby allows users to see active games, create new ones, and wait for opponents in a real-time environment.

## What Changes

- Implement `useTables` hook to interact with the Supabase `tables` and `table_players` tables.
- Create `HomePage` to list and filter available tables.
- Create `TableLobby` component for the waiting room state.
- Implement real-time presence/subscriptions to update the lobby when players join or leave.
- Automatic transition to `GamePage` when 4 players are seated.

## Capabilities

### New Capabilities
- `lobby-management`: Creation, listing, and joining of game tables.
- `presence-tracking`: Real-time tracking of players in a lobby.
- `game-orchestration`: Managing the transition from waiting to playing.

### Modified Capabilities
- None

## Impact

This phase makes the application truly interactive. Users can now session-ize their play and find opponents.
