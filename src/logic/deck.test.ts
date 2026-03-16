import { describe, it, expect } from 'vitest';
import { createDeck, shuffleDeck, sortHand } from './deck';

describe('Deck Logic', () => {
  it('creates a standard 52-card deck', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(52);
    // Check first and last cards
    expect(deck[0].rank).toBe('3');
    expect(deck[0].suit).toBe('spades');
    expect(deck[51].rank).toBe('2');
    expect(deck[51].suit).toBe('hearts');
  });

  it('shuffles the deck', () => {
    const deck = createDeck();
    const shuffled = shuffleDeck(deck);
    expect(shuffled).toHaveLength(52);
    // Highly unlikely to be identical
    expect(shuffled).not.toEqual(deck);
  });

  it('sorts a hand correctly', () => {
    const deck = createDeck();
    const hand = [deck[51], deck[0], deck[10], deck[5]]; // 2H, 3S, 5D, 4C (random order)
    const sorted = sortHand(hand);
    expect(sorted[0].rank).toBe('3');
    expect(sorted[3].rank).toBe('2');
  });
});
