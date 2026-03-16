import React from 'react';
import type { Table } from '../types/game';

interface Props {
  table: Table;
  onJoin: (tableId: string, seat: number) => void;
}

export const TableCard: React.FC<Props> = ({ table, onJoin }) => {
  const playerCount = table.players?.length || 0;
  
  // Find first available seat
  const occupiedSeats = (table.players || []).map(p => p.seat);
  const nextSeat = [0, 1, 2, 3].find(s => !occupiedSeats.includes(s)) ?? -1;

  return (
    <div className="table-card container-glass">
      <h3>{table.name}</h3>
      <p>{playerCount} / 4 Players</p>
      <div className="seat-indicators">
        {[0, 1, 2, 3].map(s => (
          <div key={s} className={`seat-dot ${occupiedSeats.includes(s) ? 'occupied' : 'empty'}`} />
        ))}
      </div>
      <button 
        disabled={playerCount >= 4 || nextSeat === -1}
        onClick={() => onJoin(table.id, nextSeat)}
        className="btn-primary"
      >
        {playerCount >= 4 ? 'Full' : 'Join Table'}
      </button>
    </div>
  );
};
