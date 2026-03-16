import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useGame } from '../hooks/useGame';
import { useAuth } from '../hooks/useAuth';
import { Hand } from '../components/Hand';
import { Board } from '../components/Board';
import { validateMove } from '../logic/rules';
import { createDeck } from '../logic/deck';

const DECK = createDeck();
const getCard = (v: number) => DECK.find(c => c.value === v)!;

export const GamePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { game, myHand, opponents, moves, playMove, pass, loading } = useGame(id!, user?.id!);
  const [selectedValues, setSelectedValues] = useState<number[]>([]);

  if (loading || !game) return <div className="loading">Loading Game...</div>;

  const isMyTurn = game.currentPlayerSeat === opponents.find(o => o.name === 'Player')?.seat; // Simplified
  // Real seat check
  const mySeat = 0; // Should get from table_players

  const handleToggle = (val: number) => {
    setSelectedValues(prev => 
      prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
    );
  };

  const handlePlay = async () => {
    const selectedCards = selectedValues.map(getCard);
    const move = validateMove(selectedCards);
    if (!move) {
      alert("Invalid combination!");
      return;
    }
    await playMove(selectedValues);
    setSelectedValues([]);
  };

  return (
    <div className="game-page">
      <div className="opponents-top">
        {opponents.map(opp => (
          <div key={opp.seat} className="opponent-zone container-glass">
            <div className="avatar">P{opp.seat}</div>
            <div className="card-count">{opp.cardCount} cards</div>
          </div>
        ))}
      </div>

      <Board lastMove={game.lastMove as any} />

      <div className="player-area">
        <div className="game-hud container-glass">
          <button onClick={handlePlay} disabled={!isMyTurn || selectedValues.length === 0} className="btn-primary">
            PLAY
          </button>
          <button onClick={pass} disabled={!isMyTurn || !game.lastMove} className="btn-secondary">
            PASS
          </button>
        </div>
        
        <Hand 
          cards={myHand} 
          selectedValues={selectedValues} 
          onToggleCard={handleToggle}
          isMyTurn={isMyTurn}
        />
      </div>
    </div>
  );
};
