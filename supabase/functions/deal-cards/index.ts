import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { table_id } = await req.json()

    // 1. Get players at table
    const { data: players, error: pError } = await supabase
      .from('table_players')
      .select('user_id, seat')
      .eq('table_id', table_id)
      .order('seat', { ascending: true })

    if (pError || players.length !== 4) {
      throw new Error('Table must have 4 players to deal')
    }

    // 2. Create and shuffle deck (Standard Tien Len logic)
    // For simplicity in this demo, we'll inline a basic shuffle
    const deck = Array.from({ length: 52 }, (_, i) => i)
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[deck[j]]] = [deck[j], deck[i]];
    }

    // 3. Start game entry
    const { data: game, error: gError } = await supabase
      .from('games')
      .insert({ table_id, status: 'playing' })
      .select()
      .single()

    if (gError) throw gError

    // 4. Deal cards to hands table
    const handPromises = players.map(async (player, i) => {
      const playerCards = deck.slice(i * 13, (i + 1) * 13)
      return supabase.from('hands').insert({
        game_id: game.id,
        user_id: player.user_id,
        seat: player.seat,
        cards: playerCards // Just storing values for now
      })
    })

    await Promise.all(handPromises)

    return new Response(JSON.stringify({ game_id: game.id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
