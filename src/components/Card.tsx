import React from 'react';
import { Card as CardType } from '../types/game';

interface CardProps {
  card: CardType;
  selected?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
  disabled?: boolean;
}

const Card: React.FC<CardProps> = ({ card, selected, onClick, style, disabled }) => {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const suitSymbol = {
    spades: '♠',
    clubs: '♣',
    diamonds: '♦',
    hearts: '♥',
  }[card.suit];

  return (
    <div
      className={`card ${selected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
      onClick={disabled ? undefined : onClick}
      style={style}
    >
      <div className={`card-face ${isRed ? 'red' : 'black'}`}>
        <div className="card-top">
          <div className="card-rank">{card.rank}</div>
          <div className="card-suit-small">{suitSymbol}</div>
        </div>
        <div className="card-suit">{suitSymbol}</div>
        <div className="card-bottom" style={{ transform: 'rotate(180deg)', display: 'flex', flexDirection: 'column' }}>
          <div className="card-rank">{card.rank}</div>
          <div className="card-suit-small">{suitSymbol}</div>
        </div>
      </div>
    </div>
  );
};

export default Card;
