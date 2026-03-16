# game-logic Specification

## Purpose
TBD - created by archiving change phase-1-core-engine. Update Purpose after archive.
## Requirements
### Requirement: Card Representation
The system SHALL represent each card with a rank, suit, and a unique numeric value (0-51) for easier sorting and comparison.

#### Scenario: 3 of Spades value
- **WHEN** the card is 3 of Spades (lowest card)
- **THEN** its value is SHALL be 0

#### Scenario: 2 of Hearts value
- **WHEN** the card is 2 of Hearts (highest card)
- **THEN** its value is SHALL be 51

### Requirement: Deck Creation
The system SHALL be able to generate a standard 52-card deck.

#### Scenario: Standard deck count
- **WHEN** the system creates a new deck
- **THEN** the total number of cards MUST be exactly 52

### Requirement: Hand Sorting
The system SHALL sort cards in a player's hand based on the Tien Len Mien Nam order: rank first (3 < 4 < ... < A < 2), then suit (Spades < Clubs < Diamonds < Hearts).

#### Scenario: Mixed hand sorting
- **WHEN** a player has [3♠, 2♥, A♣, 3♥]
- **THEN** the sorted order MUST be [3♠, 3♥, A♣, 2♥]

