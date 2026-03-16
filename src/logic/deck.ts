import { Card, Rank, Suit } from '../types/game';

const SUITS: Suit[] = ['spades', 'clubs', 'diamonds', 'hearts'];
const RANKS: Rank[] = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];

// In Tien Len, the order of suits is: Spades < Clubs < Diamonds < Hearts
const SUIT_VALUE: Record<Suit, number> = {
  spades: 0,
  clubs: 1,
  diamonds: 2,
  hearts: 3,
};

// In Tien Len, the order of ranks is: 3 < 4 < ... < K < A < 2
const RANK_VALUE: Record<string, number> = {
  '3': 0, '4': 1, '5': 2, '6': 3, '7': 4, '8': 5, '9': 6, '10': 7,
  'J': 8, 'Q': 9, 'K': 10, 'A': 11, '2': 12,
};

export const createDeck = (): Card[] => {
  const deck: Card[] = [];
  const ranks: Rank[] = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
  
  for (const rank of ranks) {
    for (const suit of SUITS) {
      deck.push({
        rank,
        suit,
        value: RANK_VALUE[rank] * 4 + SUIT_VALUE[suit],
      });
    }
  }
  return deck;
};

export const shuffleDeck = (deck: Card[]): Card[] => {
  const newDeck = [...deck];
  for (let i = newDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
  }
  return newDeck;
};

export const sortHand = (hand: Card[]): Card[] => {
  return [...hand].sort((a, b) => a.value - b.value);
};
