# rule-engine Specification

## Purpose
TBD - created by archiving change phase-1-core-engine. Update Purpose after archive.
## Requirements
### Requirement: Move Validation (Singles, Pairs, Triples)
The system SHALL validate single cards, pairs (2 same rank), and triples (3 same rank) as valid moves.

#### Scenario: Valid Pair
- **WHEN** the player selects two cards of the same rank (e.g. 5♠, 5♥)
- **THEN** the system MUST recognize this as a valid 'pair' move

### Requirement: Straight Validation
The system SHALL validate straights (3+ consecutive ranks). Straights MUST NOT include any '2' cards.

#### Scenario: Valid Straight
- **WHEN** the player selects [3♠, 4♣, 5♦]
- **THEN** the system MUST recognize this as a valid 'straight' move

#### Scenario: Invalid Straight with 2
- **WHEN** the player selects [A♠, 2♣, 3♦]
- **THEN** the system MUST REJECT the move as an invalid straight

### Requirement: Cutting Rules (Chặt)
The system SHALL enforce "Cutting" rules where special combinations can beat 2s or other combinations even across different types.

#### Scenario: Four-of-a-kind beats a 2
- **WHEN** the last played move was a single '2'
- **THEN** the current player SHALL be able to play any 'four-of-a-kind' to beat it

#### Scenario: 3-pair double sequence beats a 2
- **WHEN** the last played move was a single '2'
- **THEN** the current player SHALL be able to play '3 pairs of double sequence' to beat it

### Requirement: Move Comparison (Same Type)
The system SHALL allow a move to beat another of the same type and size only if its highest card's value is greater.

#### Scenario: Pair beats smaller pair
- **WHEN** the last move was a pair of 5s [5♣, 5♦] (highest value: 5-Diamonds)
- **THEN** any pair with a highest card value > 5-Diamonds MUST be able to beat it

