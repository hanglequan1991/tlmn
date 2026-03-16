## Why

Multiplayer real-time gaming requires a centralized state and real-time communication. Supabase provides the necessary infrastructure (Postgres, Realtime, Auth, and Serverless Functions) to build this without maintaining a dedicated backend server.

## What Changes

- Set up a new Supabase project.
- Implement the database schema for tables, players, games, hands, and moves.
- Configure Row-Level Security (RLS) to ensure data privacy (especially private hands).
- Enable anonymous and/or social authentication.
- Create Edge Functions for server-side logic (dealing cards, move validation).

## Capabilities

### New Capabilities
- `database-schema`: Core Postgres tables and relationships for game state.
- `realtime-sync`: WebSocket-based synchronization of game actions.
- `auth-system`: User identification and sessions.
- `edge-logic`: Server-side execution of game rules and card dealing.

### Modified Capabilities
- None

## Impact

This phase transitions the project from a localized logic library to a networked application. It establishes the "Single Source of Truth" in the cloud.
