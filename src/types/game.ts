export type Suit = 'spades' | 'clubs' | 'diamonds' | 'hearts';
export type Rank = '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A' | '2';

export interface Card {
  suit: Suit;
  rank: Rank;
  value: number; // For sorting and comparing (3-Spades is lowest, 2-Hearts is highest)
}

export type MoveType = 'single' | 'pair' | 'triple' | 'straight' | 'four-of-a-kind' | 'double-sequence';

export interface Move {
  type: MoveType;
  cards: Card[];
  value: number; // Highest card value in the move for comparison
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  isHuman: boolean;
  seat: number;
}

export type TableStatus = 'waiting' | 'playing' | 'finished';

export interface Table {
  id: string;
  name: string;
  hostId: string;
  status: TableStatus;
  players: Player[];
}

export interface Game {
  id: string;
  tableId: string;
  roundNumber: number;
  currentPlayerSeat: number;
  lastMove: Move | null;
  lastPlayerSeat: number | null;
  passCount: number;
  status: 'dealing' | 'playing' | 'finished';
}
