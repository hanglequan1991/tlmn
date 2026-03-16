## Context

The game board must represent 4 players around a table. The "active" player (local user) is always at the bottom, while others are positioned relative to their seat.

## Goals / Non-Goals

**Goals:**
- Fan-layout hand with sorting.
- Real-time move visualization.
- Clear turn indication.
- Selection validation (highlighting valid/invalid combos).

**Non-Goals:**
- Complex card-dealing animations (Phase 5).
- Sound effects.
- Multi-language support.

## Decisions

### 1. Relative Seat Positioning
**Decision:** Calculate seat offset based on `(playerSeat - mySeat + 4) % 4`.
**Rationale:** Standard for poker/card games so the user is always "at the bottom" of the screen.

### 2. State Mapping
**Decision:** Convert raw integers from Supabase `hands.cards` (0-51) into `Card` objects using the Phase 1 `deck.ts` logic.
**Rationale:** Allows the UI to use semantic data (rank, suit) while the DB remains compact.

### 3. Selection Logic
**Decision:** Local-only selection state (`selectedValues: number[]`). Validate on-the-fly using `validateMove(cards)` from Phase 1.
**Rationale:** Provides instant feedback without network calls.

## Risks / Trade-offs

- **Risk:** Slow Realtime updates causing "stutter" between turns.
- **Mitigation:** Optimistic UI: Predict the next turn locally while waiting for the DB trigger.
- **Risk:** CSS complexity for the fan hand.
- **Mitigation:** Use absolute positioning with calculated `transform: rotate(...) translate(...)`.
