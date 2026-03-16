## 1. Supabase Initialization

- [x] 1.1 Install Supabase CLI and client library (`@supabase/supabase-js`)
- [x] 1.2 Initialize Supabase locally and configure environment variables
- [x] 1.3 Configure Auth: Enable Anonymous sign-in

## 2. Database & Security

- [x] 2.1 Create Migration: Tables (`tables`, `table_players`, `games`, `hands`, `moves`)
- [x] 2.2 Create Migration: Realtime configuration (enable for `games`, `moves`)
- [x] 2.3 Create Migration: Row-Level Security (RLS) policies for all tables

## 3. Edge Functions

- [x] 3.1 Implement `deal-cards` Edge Function using code from Phase 1
- [x] 3.2 Implement `play-move` Edge Function (validates move + updates game state)
- [x] 3.3 Deploy Edge Functions and verify execution

## 4. Frontend Integration

- [x] 4.1 Create `src/hooks/useSupabase.ts` client singleton
- [x] 4.2 Create `src/hooks/useAuth.ts` for anonymous sign-in flow
