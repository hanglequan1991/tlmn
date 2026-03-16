# Tiến Lên Miền Nam — Technical Document

## 1. Overview

A **multiplayer** browser-based implementation of the Vietnamese card game **Tiến Lên Miền Nam** (Southern Poker). 4 human players join a **table** (lobby), and play in real-time.

- **No CPU/AI players** — all 4 seats must be filled by humans.
- **Backend**: [Supabase](https://supabase.io) (Postgres + Realtime + Auth).
- **Frontend**: Vite + React + TypeScript + Vanilla CSS.

---

## 2. Game Rules

### 2.1 Deck & Card Order

- Standard 52-card deck, no jokers.
- **Rank** (low → high): `3 < 4 < 5 < 6 < 7 < 8 < 9 < 10 < J < Q < K < A < 2`
- **Suit** (low → high): `♠ Spades < ♣ Clubs < ♦ Diamonds < ♥ Hearts`
- Card strength = rank first, suit breaks ties.

### 2.2 Dealing

- Each player receives **13 cards**.
- First game: player holding **3♠** goes first.
- Subsequent games: previous winner goes first.

### 2.3 Valid Combinations

| Type | Description | Constraint |
|---|---|---|
| **Single** | 1 card | — |
| **Pair** | 2 same-rank cards | — |
| **Triple** | 3 same-rank cards | — |
| **Straight** | 3+ consecutive ranks | No `2`. Max = `…Q-K-A` |
| **Four-of-a-kind** | 4 same-rank cards | — |
| **Double sequence** | 3+ consecutive pairs | No `2` |

### 2.4 Playing a Trick

- First player plays any valid combination.
- Next players must play **same type, higher value** — or **pass**.
- Suit only matters for singles and to break ties on the highest card.
- All pass → trick winner starts a new trick.
- Direction: **counter-clockwise**.

### 2.5 Chặt (Cutting) — Special Beats

| Attacker | Beats |
|---|---|
| Four-of-a-kind | Single `2`, pair of `2`s, smaller four-of-a-kind |
| 3-pair double sequence | Single `2` |
| 4-pair double sequence | Single `2`, pair of `2`s, four-of-a-kind |

### 2.6 Thối (Penalty)

At round end, penalty if a player still holds: any `2`, a four-of-a-kind, or a double sequence.

### 2.7 Tới Trắng (Instant Win)

Win immediately if hand contains:
- Straight `3` → `A` (12 cards)
- 5+ consecutive pairs
- 6+ pairs (any)
- Four `2`s

---

## 3. Architecture

### 3.1 High-Level

```
┌─────────────┐        ┌──────────────────────────────┐
│  React SPA  │◄──────►│         Supabase              │
│  (Browser)  │  WS    │  ┌──────────────────────────┐ │
│             │  REST   │  │  Postgres DB             │ │
│ - Game UI   │        │  │  - tables (lobbies)      │ │
│ - Card logic│        │  │  - games                 │ │
│ - Realtime  │        │  │  - moves                 │ │
│   listener  │        │  │  - players               │ │
│             │        │  └──────────────────────────┘ │
│             │        │  ┌──────────────────────────┐ │
│             │        │  │  Realtime (WebSocket)    │ │
│             │        │  │  - game state changes    │ │
│             │        │  │  - player joins/leaves   │ │
│             │        │  └──────────────────────────┘ │
│             │        │  ┌──────────────────────────┐ │
│             │        │  │  Auth                    │ │
│             │        │  │  - anonymous or social   │ │
│             │        │  └──────────────────────────┘ │
│             │        │  ┌──────────────────────────┐ │
│             │        │  │  Edge Functions          │ │
│             │        │  │  - deal cards            │ │
│             │        │  │  - validate moves        │ │
│             │        │  └──────────────────────────┘ │
└─────────────┘        └──────────────────────────────┘
```

### 3.2 Frontend Structure

```
src/
├── types/
│   └── game.ts              # Card, Move, Player, GameState, Table
├── logic/
│   ├── deck.ts              # createDeck, shuffle, sort, deal
│   └── rules.ts             # validateMove, canBeat, checkInstantWin, detectPenalty
├── hooks/
│   ├── useSupabase.ts       # Supabase client singleton
│   ├── useAuth.ts           # Auth state
│   ├── useTables.ts         # List/create/join tables
│   └── useGame.ts           # Game state via Realtime subscriptions
├── components/
│   ├── Card.tsx             # Single card with animations
│   ├── Hand.tsx             # Fan-layout hand
│   ├── Board.tsx            # Table center (played trick)
│   ├── PlayerZone.tsx       # Other player areas (card backs + status)
│   ├── GameHUD.tsx          # Play / Pass buttons, turn indicator
│   ├── TableLobby.tsx       # Join/create tables, waiting room
│   └── ScoreBoard.tsx       # Round results + penalties
├── pages/
│   ├── HomePage.tsx         # Table list + create table
│   └── GamePage.tsx         # Active game
├── App.tsx                  # Router + layout
├── index.css                # Design system
└── main.tsx                 # Entry point
```

### 3.3 Database Schema (Supabase / Postgres)

```sql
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
  current_player_seat int,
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
  card_count int generated always as (jsonb_array_length(cards)) stored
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
```

### 3.4 Row-Level Security (RLS)

> [!IMPORTANT]
> Each player must only see their **own** hand. RLS policies on `hands` table:
> - `SELECT`: `auth.uid() = user_id`
> - `INSERT`/`UPDATE`: Only via Edge Functions (service role)

---

## 4. Table / Lobby Flow

```mermaid
stateDiagram-v2
    [*] --> HomePage
    HomePage --> CreateTable: Click "Create Table"
    HomePage --> JoinTable: Click "Join" on existing table
    CreateTable --> WaitingRoom: Table created, host is seat 0
    JoinTable --> WaitingRoom: Assigned next available seat
    WaitingRoom --> GamePage: 4 players joined → auto-start
    GamePage --> ScoreBoard: Round ends
    ScoreBoard --> GamePage: Next round
    ScoreBoard --> HomePage: Leave table
```

1. **Home Page**: Shows list of available tables (status = `waiting`, player count < 4).
2. **Create Table**: Player creates a table, becomes host (seat 0).
3. **Join Table**: Player joins an existing table, gets next open seat.
4. **Waiting Room**: Shows who's seated (4 seats). Game auto-starts when all 4 filled.
5. **Game Page**: Real-time gameplay via Supabase Realtime subscriptions.

---

## 5. Phased Implementation Plan

### Phase 1 — Core Engine (pure logic, no UI, no backend)

| Ticket | Description |
|---|---|
| `P1-01` | Types: `Card`, `Suit`, `Rank`, `Move`, `MoveType`, `Player`, `GameState`, `Table` |
| `P1-02` | Deck: `createDeck()`, `shuffleDeck()`, `sortHand()`, `dealCards()` |
| `P1-03` | Move validation: singles, pairs, triples, straights, four-of-a-kind, double sequences |
| `P1-04` | Beat comparison: `canBeat()` including Chặt rules |
| `P1-05` | Instant win: `checkInstantWin()` |
| `P1-06` | Penalty: `detectPenalty()` |
| `P1-07` | Unit tests for all logic |

### Phase 2 — Supabase Setup & Auth

| Ticket | Description |
|---|---|
| `P2-01` | Create Supabase project, configure env variables |
| `P2-02` | Database schema: `tables`, `table_players`, `games`, `hands`, `moves` |
| `P2-03` | RLS policies (hands visible only to owner) |
| `P2-04` | Auth: anonymous sign-in or social login |
| `P2-05` | Edge Function: `deal-cards` (shuffle + insert into `hands`) |
| `P2-06` | Edge Function: `play-move` (validate + update game state) |

### Phase 3 — Table Lobby (UI + backend)

| Ticket | Description |
|---|---|
| `P3-01` | `useSupabase` hook: client singleton |
| `P3-02` | `useAuth` hook: sign in, current user |
| `P3-03` | `useTables` hook: list, create, join tables with Realtime |
| `P3-04` | `HomePage`: table list, create button |
| `P3-05` | `TableLobby` component: waiting room with 4 seats, player presence |
| `P3-06` | Auto-start: trigger game when 4 players join |

### Phase 4 — Game UI

| Ticket | Description |
|---|---|
| `P4-01` | `Card` component: rank, suit, red/black, click-to-select |
| `P4-02` | `Hand` component: fan layout, selected cards rise |
| `P4-03` | `Board` component: last played trick |
| `P4-04` | `PlayerZone` component: other players' card backs + count |
| `P4-05` | `GameHUD` component: Play / Pass buttons, turn indicator |
| `P4-06` | `useGame` hook: subscribe to game state via Supabase Realtime |
| `P4-07` | Wire everything: play/pass → Edge Function → Realtime update |

### Phase 5 — Visual Polish

| Ticket | Description |
|---|---|
| `P5-01` | Design system: CSS variables, color palette, Google Fonts |
| `P5-02` | Card design: gradients, shadows, suit symbols |
| `P5-03` | Animations: deal, play, pass, win |
| `P5-04` | Table layout: poker-table green, glassmorphism |
| `P5-05` | Responsive layout |
| `P5-06` | Start screen / landing page |

### Phase 6 — Scoring & Extras

| Ticket | Description |
|---|---|
| `P6-01` | ScoreBoard: round results, penalty display |
| `P6-02` | Multi-round scoring |
| `P6-03` | Player disconnect handling / reconnection |
| `P6-04` | Sound effects (optional) |

---

## 6. Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Bundler | Vite | Fast HMR, TypeScript OOTB |
| UI | React 18 + TypeScript | Component-based, type-safe |
| Styling | Vanilla CSS | Full control, no build deps |
| Backend | Supabase | Postgres + Realtime + Auth + Edge Functions in one |
| Realtime | Supabase Realtime (WebSocket) | Built-in, subscribes to DB changes |
| Auth | Supabase Auth | Anonymous or social login |
| Server logic | Supabase Edge Functions (Deno) | Card dealing, move validation server-side |
| Testing | Vitest | Native Vite integration |
| Fonts | Google Fonts (Inter) | Clean, modern |

---

## 7. Key Design Decisions

1. **Multiplayer only** — 4 human players required. No AI/CPU.
2. **Table-based lobby** — Players create or join a table. Game auto-starts at 4.
3. **Server-side validation** — Card dealing and move validation happen in Edge Functions to prevent cheating.
4. **RLS for hand privacy** — Each player can only read their own hand from the DB.
5. **Game logic separate from UI** — `src/logic/` is pure TypeScript, testable without React or Supabase.
6. **Phased delivery** — Phase 1-4 = playable MVP. Phase 5-6 = polish.

---

## 8. Working with OpenSpec + bd

This project uses **two complementary tools** for planning and tracking:

### 8.1 OpenSpec — Design & Specification

OpenSpec manages **changes** (features/fixes) through a structured artifact pipeline:

```
openspec new change "phase-1-core-engine"   # Create a change
/opsx-propose                                # Generate proposal.md, design.md, tasks.md
/opsx-apply                                  # Implement tasks from tasks.md
/opsx-archive                               # Archive when done
```

**Artifacts per change:**
- `proposal.md` — What & why
- `design.md` — How (architecture, API contracts)
- `tasks.md` — Implementation checklist

**When to use:** Starting a new phase or feature. Each phase in Section 5 becomes an OpenSpec change.

### 8.2 bd (beads) — Issue Tracking

bd is the **persistent issue tracker** built on Dolt. It tracks work across sessions:

```bash
bd ready                          # What's unblocked?
bd create "Bug title" -t bug -p 1 # File a bug
bd update <id> --claim            # Claim work
bd close <id> --reason "Done"     # Complete
bd dolt push                      # Sync to remote
```

**When to use:** Tracking bugs, cross-phase dependencies, discovered work, and anything that needs to survive across sessions.

### 8.3 Recommended Workflow

```mermaid
flowchart LR
    A["Pick a phase"] --> B["openspec new change"]
    B --> C["/opsx-propose"]
    C --> D["Review artifacts"]
    D --> E["/opsx-apply"]
    E --> F{"Bug or new finding?"}
    F -->|Yes| G["bd create (linked issue)"]
    F -->|No| H["/opsx-archive"]
    G --> E
    H --> I["bd close phase ticket"]
    I --> A
```

| Step | Tool | Command |
|---|---|---|
| Plan a phase | OpenSpec | `openspec new change "phase-N-description"` → `/opsx-propose` |
| Implement | OpenSpec | `/opsx-apply` (works through tasks.md) |
| Found a bug | bd | `bd create "bug title" -t bug --deps discovered-from:<id>` |
| Track blocker | bd | `bd create "blocker" --deps blocks:<id>` |
| Complete phase | OpenSpec | `/opsx-archive` |
| Close ticket | bd | `bd close <id> --reason "Done"` |
| End session | bd | `bd dolt push` + `git push` |
