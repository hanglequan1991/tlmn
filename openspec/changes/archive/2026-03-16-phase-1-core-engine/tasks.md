## 1. Types & Foundation

- [x] 1.1 Define core types (`Card`, `Move`, `Player`) in `src/types/game.ts`
- [x] 1.2 Implement deck utilities (`createDeck`, `shuffleDeck`, `sortHand`) in `src/logic/deck.ts`

## 2. Rule Engine Implementation

- [x] 2.1 Implement `validateMove` for basic types (Single, Pair, Triple) in `src/logic/rules.ts`
- [x] 2.2 Implement `isStraight` and `isDoubleSequence` validation
- [x] 2.3 Implement `canBeat` comparison logic including standard type matching
- [x] 2.4 Implement "Cutting" (Chặt) rules in `canBeat`
- [x] 2.5 Implement `checkInstantWin` (Tới Trắng) conditions
- [x] 2.6 Implement `detectPenalty` (Thối) conditions

## 3. Verification

- [x] 3.1 Create Vitest unit tests for deck management edge cases
- [x] 3.2 Create Vitest unit tests for move validation (success/fail scenarios)
- [x] 3.3 Create Vitest unit tests for complex Cutting rules comparison
