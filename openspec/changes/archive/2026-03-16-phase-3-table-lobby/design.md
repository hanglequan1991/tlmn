## Context

The lobby must handle concurrent joins and correctly assign seats (0-3). It must also react instantly to the 4th player joining by triggering the game start.

## Goals / Non-Goals

**Goals:**
- Real-time list of "waiting" tables.
- Seat assignment logic (first available).
- Visual feedback of player presence.
- Automatic game creation when 4 players join.

**Non-Goals:**
- Private tables (password protected) - out of scope for MVP.
- Kick/Ban functionality.
- Chat in lobby.

## Decisions

### 1. Table Subscription
**Decision:** `HomePage` will subscribe to all tables with `status = 'waiting'`.
**Rationale:** Keeps the list fresh as people create or fill tables.

### 2. Seat Assignment
**Decision:** When joining, the client will look for the first `seat` index not present in `table_players` for that table.
**Rationale:** Simple and effective for a 4-player fixed game.

### 3. Game Auto-Start
**Decision:** When the 4th player joins, the *client* or an *Edge Function* will trigger `deal-cards`.
**Decision Refinement:** We'll use a `useEffect` on the host client (seat 0) to detect 4 players and call the `deal-cards` Edge Function.
**Rationale:** Centralizes the trigger and ensures validation happens server-side during the deal.

## Risks / Trade-offs

- **Risk:** Race condition when two people join the last seat simultaneously.
- **Mitigation:** DB Unique Constraint on `(table_id, seat)` will cause one to fail; the client will retry the next seat or show "Full".
