-- Enable Realtime
alter publication supabase_realtime add table tables, games, moves, table_players;

-- Tables (lobbies)
create table tables (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  host_id uuid references auth.users(id),
  status text default 'waiting',        -- waiting | playing | finished
  created_at timestamptz default now()
);

-- Players at a table
create table table_players (
  id uuid primary key default gen_random_uuid(),
  table_id uuid references tables(id) on delete cascade,
  user_id uuid references auth.users(id),
  display_name text not null,
  seat int not null check (seat between 0 and 3),
  joined_at timestamptz default now(),
  unique(table_id, seat),
  unique(table_id, user_id)
);

-- Games
create table games (
  id uuid primary key default gen_random_uuid(),
  table_id uuid references tables(id),
  round_number int default 1,
  current_player_seat int default 0,
  last_move jsonb,                       -- {type, cards, value}
  last_player_seat int,
  pass_count int default 0,
  status text default 'dealing',         -- dealing | playing | finished
  created_at timestamptz default now()
);

-- Player hands (private — use RLS!)
create table hands (
  id uuid primary key default gen_random_uuid(),
  game_id uuid references games(id) on delete cascade,
  user_id uuid references auth.users(id),
  seat int not null,
  cards jsonb not null,                  -- [{rank, suit, value}, ...]
  created_at timestamptz default now()
);

-- Move history
create table moves (
  id uuid primary key default gen_random_uuid(),
  game_id uuid references games(id) on delete cascade,
  seat int not null,
  move_type text not null,               -- single | pair | ... | pass
  cards jsonb,
  created_at timestamptz default now()
);

-- RLS Policies
alter table tables enable row level security;
alter table table_players enable row level security;
alter table games enable row level security;
alter table hands enable row level security;
alter table moves enable row level security;

-- Tables: Everyone can see waiting tables
create policy "Tables are visible to everyone" on tables for select using (true);
create policy "Users can create tables" on tables for insert with check (auth.uid() = host_id);

-- Table Players: Everyone can see who is at a table
create policy "Table players are visible to everyone" on table_players for select using (true);
create policy "Users can join tables" on table_players for insert with check (auth.uid() = user_id);

-- Games: Visible to everyone involved
create policy "Games are visible to everyone" on games for select using (true);

-- Hands: ONLY visible to the owner
create policy "Hands are private" on hands for select using (auth.uid() = user_id);

-- Moves: Visible to everyone
create policy "Moves are visible to everyone" on moves for select using (true);
