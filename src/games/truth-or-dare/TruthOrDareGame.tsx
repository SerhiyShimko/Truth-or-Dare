import { EndScreen } from './screens/EndScreen';
import { GameScreen } from './screens/GameScreen';
import { SetupScreen } from './screens/SetupScreen';
import { useGame } from './hooks/useGame';
import './truth-or-dare.scss';

export default function TruthOrDareGame() {
  const game = useGame();

  return (
    <main className="tod" aria-live="polite">
      {game.state.screen === 'setup' && <SetupScreen game={game} />}
      {game.state.screen === 'game' && <GameScreen game={game} />}
      {game.state.screen === 'end' && <EndScreen game={game} />}
    </main>
  );
}
