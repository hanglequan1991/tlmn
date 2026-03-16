## Why

This change establishes the bedrock of the Tien Len Mien Nam card game. Without a robust, validated core engine handling card types, deck management, and move validation, the higher-level UI and multiplayer features cannot be reliably implemented.

## What Changes

Implementing the fundamental game logic as a pure TypeScript library. This includes:
- Standard 52-card deck management (creation, shuffling, dealing).
- Sorting algorithms based on Tien Len Mien Nam rank and suit order.
- Move validation for all legal combinations (Single, Pair, Triple, Straight, Four-of-a-kind, Double Sequence).
- "Chặt" (Cutting) rule comparison logic.
- Instant win (Tới Trắng) and penalty (Thối) detection.

## Capabilities

### New Capabilities
- `game-logic`: Core engine for Tien Len Mien Nam including deck management and move validation.
- `rule-engine`: Specialized logic for validating complex combinations and "cutting" rules.

### Modified Capabilities
- None

## Impact

This is a foundational layer. It will be utilized by Phase 2 (Game State Machine) and Phase 4 (UI). All subsequent phases depend on the correctness of these algorithms.
