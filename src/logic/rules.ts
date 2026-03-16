import { Card, Move, MoveType } from '../types/game';

/**
 * Validates if the selected cards form a valid move.
 * Returns the Move object if valid, otherwise null.
 */
export const validateMove = (cards: Card[]): Move | null => {
  if (cards.length === 0) return null;

  // Pre-sort cards to make pattern matching easier
  const sorted = [...cards].sort((a, b) => a.value - b.value);
  const highestCard = sorted[sorted.length - 1];

  // Pattern detection logic
  
  // Single: 1 card
  if (cards.length === 1) {
    return { type: 'single', cards: sorted, value: highestCard.value };
  }

  // Pair: 2 cards with same rank
  if (cards.length === 2 && sorted[0].rank === sorted[1].rank) {
    return { type: 'pair', cards: sorted, value: highestCard.value };
  }

  // Triple: 3 cards with same rank
  if (cards.length === 3 && sorted[0].rank === sorted[1].rank && sorted[1].rank === sorted[2].rank) {
    return { type: 'triple', cards: sorted, value: highestCard.value };
  }

  // Four of a kind: 4 cards with same rank
  if (cards.length === 4 && sorted.every(c => c.rank === sorted[0].rank)) {
    return { type: 'four-of-a-kind', cards: sorted, value: highestCard.value };
  }

  // Straight: 3+ cards in consecutive ranks (3-A, 2 is NOT allowed in straights)
  if (cards.length >= 3 && isStraight(sorted)) {
    return { type: 'straight', cards: sorted, value: highestCard.value };
  }

  // Double Sequence (Chặt): 3+ consecutive pairs (e.g., 33, 44, 55)
  if (cards.length >= 6 && cards.length % 2 === 0 && isDoubleSequence(sorted)) {
    return { type: 'double-sequence', cards: sorted, value: highestCard.value };
  }

  return null;
};

/**
 * Checks if cards form a straight (consecutive ranks, no '2')
 */
const isStraight = (sorted: Card[]): boolean => {
  // Ranks numeric values: 3:0, 4:1, ..., A:11, 2:12
  // Sorted cards by RANK value (not absolute value which includes suit)
  const rankValues = sorted.map(c => Math.floor(c.value / 4));
  
  // No '2' allowed in straight
  if (rankValues.includes(12)) return false;

  for (let i = 0; i < rankValues.length - 1; i++) {
    if (rankValues[i + 1] !== rankValues[i] + 1) return false;
  }
  return true;
};

/**
 * Checks if cards form a double sequence (3+ consecutive pairs)
 */
const isDoubleSequence = (sorted: Card[]): boolean => {
  const numPairs = sorted.length / 2;
  for (let i = 0; i < numPairs; i++) {
    // Check if it's a pair
    if (sorted[i * 2].rank !== sorted[i * 2 + 1].rank) return false;
    // Check if consecutive with next pair
    if (i < numPairs - 1) {
      const currentRankValue = Math.floor(sorted[i * 2].value / 4);
      const nextRankValue = Math.floor(sorted[(i + 1) * 2].value / 4);
      if (nextRankValue !== currentRankValue + 1) return false;
    }
  }
  return true;
};

/**
 * Compares two moves to see if currentMove can beat lastMove.
 */
export const canBeat = (lastMove: Move | null, currentMove: Move): boolean => {
  if (!lastMove) return true; // Any move is valid if it's a new trick

  // Same type and same number of cards: compare values
  if (lastMove.type === currentMove.type && lastMove.cards.length === currentMove.cards.length) {
    return currentMove.value > lastMove.value;
  }

  // SPECIAL RULES (Chặt - Cutting)
  
  // 3 pairs of double sequence can beat a '2' (single)
  if (lastMove.type === 'single' && lastMove.cards[0].rank === '2' && 
      currentMove.type === 'double-sequence' && currentMove.cards.length === 6) {
    return true;
  }

  // 4 of a kind can beat a '2'
  if (lastMove.type === 'single' && lastMove.cards[0].rank === '2' && currentMove.type === 'four-of-a-kind') {
    return true;
  }

  // 4 of a kind can beat 3 pairs of double sequence
  if (lastMove.type === 'double-sequence' && lastMove.cards.length === 6 && currentMove.type === 'four-of-a-kind') {
    return true;
  }

  // 4 pairs of double sequence can beat a pair of '2's, 4 of a kind, or 3 pairs
  if (currentMove.type === 'double-sequence' && currentMove.cards.length === 8) {
    if (lastMove.type === 'pair' && lastMove.cards[0].rank === '2') return true;
    if (lastMove.type === 'four-of-a-kind') return true;
    if (lastMove.type === 'double-sequence' && lastMove.cards.length === 6) return true;
  }

  return false;
};

/**
 * Checks for "Tới Trắng" (Instant Win) conditions.
 */
export const checkInstantWin = (hand: Card[]): string | null => {
  const sorted = [...hand].sort((a, b) => a.value - b.value);
  const rankValues = sorted.map(c => Math.floor(c.value / 4));

  // 1. Straight from 3 to A (12 cards) or 3 to 2 (13 cards)
  let longestStraight = 1;
  let currentStraight = 1;
  const uniqueRanks = Array.from(new Set(rankValues));
  for (let i = 0; i < uniqueRanks.length - 1; i++) {
    if (uniqueRanks[i + 1] === uniqueRanks[i] + 1) {
      currentStraight++;
    } else {
      longestStraight = Math.max(longestStraight, currentStraight);
      currentStraight = 1;
    }
  }
  longestStraight = Math.max(longestStraight, currentStraight);
  if (longestStraight >= 12) return 'Sảnh rồng (Straight 3-A)';

  // 2. 6 pairs
  const pairs: number[] = [];
  for (let i = 0; i < rankValues.length - 1; i++) {
    if (rankValues[i] === rankValues[i+1]) {
      pairs.push(rankValues[i]);
      i++; // Skip next since it's used in pair
    }
  }
  if (pairs.length >= 6) return '6 đôi (6 pairs)';

  // 3. Four 2s
  const twos = rankValues.filter(rv => rv === 12);
  if (twos.length === 4) return 'Tứ quý 2 (Four 2s)';

  // 4. 5 consecutive pairs
  if (pairs.length >= 5) {
    let consecutivePairs = 1;
    for (let i = 0; i < pairs.length - 1; i++) {
      if (pairs[i+1] === pairs[i] + 1) {
        consecutivePairs++;
      } else {
        consecutivePairs = 1;
      }
      if (consecutivePairs >= 5) return '5 đôi thông (5 consecutive pairs)';
    }
  }

  return null;
};

/**
 * Detects "Thối" (Penalty) cards at the end of a game.
 */
export const detectPenalty = (hand: Card[]): { rank: string, count: number }[] => {
  const penalties: { rank: string, count: number }[] = [];
  
  // Count counts of each rank
  const counts: Record<string, number> = {};
  hand.forEach(c => {
    counts[c.rank] = (counts[c.rank] || 0) + 1;
  });

  // Check for 2s
  if (counts['2']) {
    penalties.push({ rank: '2', count: counts['2'] });
  }

  // Check for Tứ quý (Four of a kind)
  Object.entries(counts).forEach(([rank, count]) => {
    if (count === 4 && rank !== '2') {
      penalties.push({ rank: `Tứ quý ${rank}`, count: 1 });
    }
  });

  // Check for Double Sequences (Thối đôi thông is usually only for 3+ pairs)
  // Simplified: only reporting 2s and four-of-a-kind as they are the most common penalties.
  
  return penalties;
};
