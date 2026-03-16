## 1. Backend Hooks

- [x] 1.1 Implement `src/hooks/useTables.ts` (fetch, create, join logic)
- [x] 1.2 Add Realtime subscription to `useTables` for automatic list updates

## 2. Lobby UI

- [x] 2.1 Create `src/components/TableCard.tsx` for the home page list
- [x] 2.2 Create `src/pages/HomePage.tsx` with "Create Table" and table list
- [x] 2.3 Create `src/components/TableLobby.tsx` (waiting room UI)
- [x] 2.4 Create `src/pages/GamePage.tsx` placeholder

## 3. Flow & Orchestration

- [x] 3.1 Implement "Join" flow: Assign seat -> Update DB -> Redirect
- [x] 3.2 Implement "Start Game" trigger when 4 players are present
- [x] 3.3 Verify table-to-game transition flow
