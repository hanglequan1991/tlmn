import React, { useState } from 'react';
import { useTables } from '../hooks/useTables';
import { useAuth } from '../hooks/useAuth';
import { TableCard } from '../components/TableCard';

export const HomePage: React.FC = () => {
  const { tables, loading, createTable, joinTable } = useTables();
  const { user, signInAnonymously } = useAuth();
  const [isCreating, setIsCreating] = useState(false);
  const [tableName, setTableName] = useState('');

  const handleCreate = async () => {
    if (!user) await signInAnonymously();
    const currentUser = user || (await signInAnonymously()).user;
    if (!currentUser) return;

    await createTable(tableName || 'Tien Len Table', currentUser.id, 'Player');
    setIsCreating(false);
    setTableName('');
  };

  const handleJoin = async (tableId: string, seat: number) => {
    if (!user) await signInAnonymously();
    const currentUser = user || (await signInAnonymously()).user;
    if (!currentUser) return;

    await joinTable(tableId, currentUser.id, 'Player', seat);
  };

  if (loading) return <div className="loading">Loading tables...</div>;

  return (
    <div className="home-page">
      <header>
        <h1>Tiến Lên Miền Nam</h1>
        <button onClick={() => setIsCreating(true)} className="btn-primary">
          + Create New Table
        </button>
      </header>

      {isCreating && (
        <div className="modal-overlay">
          <div className="modal container-glass">
            <h2>New Table</h2>
            <input 
              type="text" 
              placeholder="Table Name" 
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
            />
            <div className="modal-actions">
              <button onClick={handleCreate} className="btn-primary">Create</button>
              <button onClick={() => setIsCreating(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="table-grid">
        {tables.length === 0 ? (
          <p className="empty-msg">No active tables. Why not create one?</p>
        ) : (
          tables.map(t => (
            <TableCard key={t.id} table={t} onJoin={handleJoin} />
          ))
        )}
      </div>
    </div>
  );
};
