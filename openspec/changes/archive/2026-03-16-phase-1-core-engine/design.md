## Context

Phase 1 focuses on the stateless logic of Tien Len Mien Nam. This logic must be decoupled from React and Supabase to allow for easy testing and portability.

## Goals / Non-Goals

**Goals:**
- Implement 52-card deck management.
- Implement move validation for all legal Tien Len combinations.
- Implement "Chặt" (Cutting) rule comparison logic.
- Ensure high performance for real-time validation.
- Achieve 100% test coverage for core rules.

**Non-Goals:**
- UI components (Card, Hand, etc.).
- Backend communication or Supabase integration.
- Game state persistence.
- Multiplayer synchronization.

## Decisions

### 1. Card Representation
**Decision:** Use a numeric `value` (0-51) for each card to simplify sorting and comparison.
**Rationale:** 
- Value = `rankScale * 4 + suitScale`.
- Ranks: 3 (0) to 2 (12).
- Suits: Spades (0), Clubs (1), Diamonds (2), Hearts (3).
- This allows `a.value > b.value` for direct comparison in most cases.

### 2. Functional Rules Engine
**Decision:** Use pure functions that take `Card[]` and return `Move | null`.
**Rationale:** Functional logic is side-effect-free and trivial to unit test against a wide range of edge cases.

### 3. Comparison Strategy
**Decision:** `canBeat(lastMove, currentMove)` function to encapsulate all "Cutting" rules.
**Rationale:** Centralizing cutting rules (e.g., 4-of-a-kind beating a '2') makes the logic readable and maintainable compared to nested switch statements scattered across the codebase.

## Risks / Trade-offs

- **Risk:** Complex rules like straights or double sequences might have edge cases (e.g., 2 not allowed in straights).
- **Mitigation:** Comprehensive unit tests covering every combination type and edge case.
- **Risk:** Card values might change if we decide to support rule variants.
- **Mitigation:** Abstract rank/suit values into configuration constants.
