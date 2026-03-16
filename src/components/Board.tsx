import React from 'react';
import type { Move, Card as CardType } from '../types/game';
import Card from './Card';
import { createDeck } from '../logic/deck';

const DECK = createDeck();
const getCard = (v: number) => DECK.find(c => c.value === v)!;

interface BoardProps {
  lastMove: Move | null;
}

export const Board: React.FC<BoardProps> = ({ lastMove }) => {
  if (!lastMove) return <div className="board-empty">Discard Pile Empty</div>;

  const cards: CardType[] = Array.isArray(lastMove.cards) 
    ? (typeof lastMove.cards[0] === 'number' 
        ? (lastMove.cards as unknown as number[]).map(getCard) 
        : lastMove.cards as CardType[])
    : [];

  return (
    <div className="board-center">
      <div className="last-move-cards">
        {cards.map((card, i) => (
          <Card 
            key={card.value} 
            card={card} 
            style={{ 
              transform: `translateX(${i * 20}px) rotate(${Math.random() * 6 - 3}deg)`,
              marginLeft: i === 0 ? 0 : -40
            }} 
          />
        ))}
      </div>
      <div className="move-info container-glass">
        {lastMove.type.toUpperCase()}
      </div>
    </div>
  );
};
