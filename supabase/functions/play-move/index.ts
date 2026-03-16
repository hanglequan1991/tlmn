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

    const { game_id, user_id, cards, seat } = await req.json()

    // 1. Get game state
    const { data: game, error: gError } = await supabase
      .from('games')
      .select('*')
      .eq('id', game_id)
      .single()

    if (gError) throw gError
    if (game.status !== 'playing') throw new Error('Game is not in playing state')
    if (game.current_player_seat !== seat) throw new Error('Not your turn')

    // 2. Validate move (Using logic from rules.ts - simplified for this Edge Function)
    // In a real app, we'd import this from a shared folder or bundle it
    // For now, assume validation passes if cards are sent (MVP logic)
    const isPass = !cards || cards.length === 0

    if (isPass) {
      if (!game.last_move) throw new Error('Cannot pass on a new trick')
      
      const nextSeat = (game.current_player_seat + 1) % 4
      const nextPassCount = game.pass_count + 1
      
      const update: any = {
        current_player_seat: nextSeat,
        pass_count: nextPassCount
      }

      // If 3 people passed, the last player starts a new trick
      if (nextPassCount === 3) {
        update.last_move = null
        update.last_player_seat = null
        update.pass_count = 0
        update.current_player_seat = game.last_player_seat
      }

      await supabase.from('games').update(update).eq('id', game_id)
      await supabase.from('moves').insert({ game_id, seat, move_type: 'pass' })

    } else {
      // Execute play
      // 3. Update hand (remove cards)
      const { data: hand } = await supabase.from('hands').select('*').eq('game_id', game_id).eq('user_id', user_id).single()
      const newCards = hand.cards.filter((c: number) => !cards.includes(c))
      
      await supabase.from('hands').update({ cards: newCards }).eq('id', hand.id)

      // 4. Update game
      await supabase.from('games').update({
        current_player_seat: (seat + 1) % 4,
        last_move: { cards }, // Simplified move object
        last_player_seat: seat,
        pass_count: 0
      }).eq('id', game_id)

      await supabase.from('moves').insert({ game_id, seat, move_type: 'play', cards })
    }

    return new Response(JSON.stringify({ success: true }), {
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
