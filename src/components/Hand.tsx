import React from 'react';
import type { Card as CardType } from '../types/game';
import Card from './Card';

interface HandProps {
  cards: CardType[];
  selectedValues: number[];
  onToggleCard: (value: number) => void;
  isMyTurn: boolean;
}

export const Hand: React.FC<HandProps> = ({ cards, selectedValues, onToggleCard, isMyTurn }) => {
  return (
    <div className="hand-container">
      <div className="hand-fan">
        {cards.map((card, index) => {
          const isSelected = selectedValues.includes(card.value);
          const offset = index - (cards.length - 1) / 2;
          const rotation = offset * 4; // 4 degrees per card
          const translateX = offset * 25; // 25px overlap
          const translateY = Math.abs(offset) * 2; // Slight arch

          return (
            <Card
              key={card.value}
              card={card}
              selected={isSelected}
              onClick={() => onToggleCard(card.value)}
              style={{
                transform: `translateX(${translateX}px) translateY(${translateY - (isSelected ? 30 : 0)}px) rotate(${rotation}deg)`,
                zIndex: index,
              }}
              disabled={!isMyTurn && !isSelected}
            />
          );
        })}
      </div>
    </div>
  );
};

export default Hand;
