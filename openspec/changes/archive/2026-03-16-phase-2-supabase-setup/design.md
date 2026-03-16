## Context

The system must handle real-time multiplayer interactions for up to 4 players per table. Data privacy is paramount, specifically preventing players from seeing each other's hidden hands.

## Goals / Non-Goals

**Goals:**
- Reliable real-time updates of game state.
- Secure, server-validated game moves.
- Privacy of hidden cards via RLS.
- Simplified lobby system using Postgres tables.

**Non-Goals:**
- Global chat system.
- Matchmaking algorithms (players manually join tables).
- Replay system.

## Decisions

### 1. Realtime strategy
**Decision:** Use `Postgres Changes` to listen for updates on the `games` and `moves` tables.
**Rationale:** This is the most direct way to synchronize state across clients without a custom WebSocket server.

### 2. Move Validation
**Decision:** All game-altering moves must pass through a Supabase Edge Function.
**Rationale:** Client-side validation can be bypassed. Edge Functions allow us to run the Phase 1 `rule-engine` in a trusted Deno environment.

### 3. Card Dealing
**Decision:** An Edge Function will handle shuffling and dealing.
**Rationale:** Shuffling must be random and hidden. By dealing into the `hands` table with a service role, we can ensure even the client that triggers the deal doesn't know the full deck.

### 4. RLS for Hands
**Decision:** `create policy "Hand visibility" on hands for select using (auth.uid() = user_id);`
**Rationale:** Standard Supabase RLS ensures that a `select * from hands` only returns the row matching the authenticated player.

## Risks / Trade-offs

- **Risk:** High latency in Edge Functions for every move.
- **Mitigation:** Optimistic UI updates on the client, with rollback on server rejection.
- **Risk:** Realtime quotas (limited concurrent connections).
- **Mitigation:** Monitor usage; limit active tables for the MVP.
