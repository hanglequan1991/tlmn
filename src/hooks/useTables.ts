import { useEffect, useState } from 'react';
import { supabase } from './useSupabase';
import type { Table, Player } from '../types/game';

export const useTables = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTables = async () => {
    const { data, error } = await supabase
      .from('tables')
      .select('*, players:table_players(*)')
      .eq('status', 'waiting');
    
    if (error) console.error(error);
    else setTables(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchTables();

    // Subscribe to table changes
    const subscription = supabase
      .channel('public:tables')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tables' }, fetchTables)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'table_players' }, fetchTables)
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const createTable = async (name: string, userId: string, displayName: string) => {
    const { data: table, error: tError } = await supabase
      .from('tables')
      .insert({ name, host_id: userId })
      .select()
      .single();

    if (tError) throw tError;

    // Join as host (seat 0)
    const { error: pError } = await supabase
      .from('table_players')
      .insert({
        table_id: table.id,
        user_id: userId,
        display_name: displayName,
        seat: 0
      });

    if (pError) throw pError;
    return table;
  };

  const joinTable = async (tableId: string, userId: string, displayName: string, seat: number) => {
    const { error } = await supabase
      .from('table_players')
      .insert({
        table_id: tableId,
        user_id: userId,
        display_name: displayName,
        seat
      });
    
    if (error) throw error;
  };

  return { tables, loading, createTable, joinTable, refresh: fetchTables };
};
