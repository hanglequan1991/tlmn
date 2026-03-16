import { describe, it, expect } from 'vitest';
import { validateMove, canBeat, checkInstantWin } from './rules';
import type { Card } from '../types/game';

const createCard = (rank: any, suit: any, value: number): Card => ({ rank, suit, value });

describe('Rule Engine', () => {
  describe('validateMove', () => {
    it('validates a Single', () => {
      const move = validateMove([createCard('3', 'spades', 0)]);
      expect(move?.type).toBe('single');
    });

    it('validates a Pair', () => {
      const move = validateMove([
        createCard('3', 'spades', 0),
        createCard('3', 'hearts', 3)
      ]);
      expect(move?.type).toBe('pair');
    });

    it('validates a Straight', () => {
      const move = validateMove([
        createCard('3', 'spades', 0),
        createCard('4', 'spades', 4),
        createCard('5', 'spades', 8)
      ]);
      expect(move?.type).toBe('straight');
    });

    it('rejects an invalid straight with 2', () => {
      const move = validateMove([
        createCard('A', 'spades', 44),
        createCard('2', 'spades', 48),
        createCard('3', 'spades', 0)
      ]);
      expect(move).toBeNull();
    });
  });

  describe('canBeat', () => {
    it('allows any move if lastMove is null', () => {
      const currentMove = { type: 'single' as any, cards: [], value: 10 };
      expect(canBeat(null, currentMove)).toBe(true);
    });

    it('allows higher single of same type', () => {
      const lastMove = { type: 'single' as any, cards: [], value: 10 };
      const currentMove = { type: 'single' as any, cards: [], value: 11 };
      expect(canBeat(lastMove, currentMove)).toBe(true);
    });

    it('handles Cutting (Chặt): 4-of-a-kind beats a 2', () => {
      const lastMove = { type: 'single' as any, cards: [createCard('2', 'hearts', 51)], value: 51 };
      const currentMove = { type: 'four-of-a-kind' as any, cards: [], value: 40 };
      expect(canBeat(lastMove, currentMove)).toBe(true);
    });
  });

  describe('checkInstantWin', () => {
    it('detects Sảnh Rồng (3-A)', () => {
      const hand = Array.from({ length: 12 }, (_, i) => createCard('rank', 'suit', i * 4));
      expect(checkInstantWin(hand)).toBe('Sảnh rồng (Straight 3-A)');
    });

    it('detects Tứ quý 2', () => {
      const hand = [
        createCard('2', 'spades', 48),
        createCard('2', 'clubs', 49),
        createCard('2', 'diamonds', 50),
        createCard('2', 'hearts', 51)
      ];
      expect(checkInstantWin(hand)).toBe('Tứ quý 2 (Four 2s)');
    });
  });
});
