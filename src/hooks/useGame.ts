import { useEffect, useState } from 'react';
import { supabase } from './useSupabase';
import type { Game, Move, Player, Card } from '../types/game';
import { createDeck } from '../logic/deck';

// Pre-map all 52 cards for easy access by value
const DECK = createDeck();
const getCard = (value: number): Card => DECK.find(c => c.value === value)!;

export const useGame = (gameId: string, userId: string) => {
  const [game, setGame] = useState<Game | null>(null);
  const [myHand, setMyHand] = useState<Card[]>([]);
  const [opponents, setOpponents] = useState<{ seat: number, cardCount: number, name: string }[]>([]);
  const [moves, setMoves] = useState<Move[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    // 1. Get Game
    const { data: gameData } = await supabase.from('games').select('*').eq('id', gameId).single();
    if (gameData) setGame(gameData);

    // 2. Get My Hand
    const { data: handData } = await supabase.from('hands').select('*').eq('game_id', gameId).eq('user_id', userId).single();
    if (handData) setMyHand(handData.cards.map(getCard));

    // 3. Get Opponents counts
    const { data: counts } = await supabase.from('hands').select('seat, cards').eq('game_id', gameId).neq('user_id', userId);
    if (counts) {
      setOpponents(counts.map(c => ({
        seat: c.seat,
        cardCount: c.cards.length,
        name: `Player ${c.seat + 1}`
      })));
    }

    // 4. Get Moves
    const { data: movesData } = await supabase.from('moves').select('*').eq('game_id', gameId).order('created_at', { ascending: false }).limit(10);
    if (movesData) setMoves(movesData);

    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    const gameSub = supabase
      .channel(`game:${gameId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'games', filter: `id=eq.${gameId}` }, fetchData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hands', filter: `game_id=eq.${gameId}` }, fetchData)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'moves', filter: `game_id=eq.${gameId}` }, fetchData)
      .subscribe();

    return () => {
      supabase.removeChannel(gameSub);
    };
  }, [gameId, userId]);

  const playMove = async (cards: number[]) => {
    const { error } = await supabase.functions.invoke('play-move', {
      body: { game_id: gameId, user_id: userId, cards, seat: game?.currentPlayerSeat }
    });
    if (error) throw error;
  };

  const pass = async () => {
    const { error } = await supabase.functions.invoke('play-move', {
      body: { game_id: gameId, user_id: userId, cards: [], seat: game?.currentPlayerSeat }
    });
    if (error) throw error;
  };

  return { game, myHand, opponents, moves, loading, playMove, pass };
};
