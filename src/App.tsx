import { Suspense, useEffect, useState } from 'react';
import { games } from './games/registry';
import { MainMenu } from './menu/MainMenu';
import { RosterProvider } from './shared/roster/RosterProvider';
import { loadState, saveState } from './shared/utils/storage';

const ACTIVE_GAME_KEY = 'active-game';

export function App() {
  return (
    <RosterProvider>
      <Shell />
    </RosterProvider>
  );
}

function Shell() {
  const [gameId, setGameId] = useState<string | null>(() => loadState(ACTIVE_GAME_KEY, null));
  const game = games.find((g) => g.id === gameId);

  useEffect(() => {
    saveState(ACTIVE_GAME_KEY, game ? game.id : null);
  }, [game]);

  if (!game) return <MainMenu onSelect={setGameId} />;

  const Game = game.component;
  const exit = () => setGameId(null);

  return (
    <>
      <nav className="topbar">
        <button onClick={exit}>← Меню</button>
        <span>
          {game.emoji} {game.title}
        </span>
      </nav>
      <Suspense
        fallback={
          <main>
            <p className="muted">Завантаження…</p>
          </main>
        }
      >
        <Game onExit={exit} />
      </Suspense>
    </>
  );
}
