import { useRestart } from '../../shared/restart/restart';
import type { GameProps } from '../types';
import { CardScreen } from './screens/CardScreen';
import { CustomScreen } from './screens/CustomScreen';
import { EndScreen } from './screens/EndScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { RevealScreen } from './screens/RevealScreen';
import { SetupScreen } from './screens/SetupScreen';
import { VoteScreen } from './screens/VoteScreen';
import { WriteScreen } from './screens/WriteScreen';
import { useSmishniava } from './useSmishniava';
import './smishniava.scss';

// Екрани до початку гри — там кнопки «Почати заново» немає.
const BEFORE_START: string[] = ['setup', 'custom'];

export default function SmishniavaGame({ onExit }: GameProps) {
  const game = useSmishniava();
  const { phase } = game.state;
  useRestart(!BEFORE_START.includes(phase), () => game.dispatch({ type: 'reset' }));

  return (
    <main className="sm" aria-live="polite">
      {phase === 'setup' && <SetupScreen game={game} />}
      {phase === 'custom' && <CustomScreen game={game} />}
      {phase === 'card' && <CardScreen game={game} />}
      {phase === 'write' && <WriteScreen game={game} />}
      {phase === 'reveal' && <RevealScreen game={game} />}
      {phase === 'vote' && <VoteScreen game={game} />}
      {phase === 'results' && <ResultsScreen game={game} />}
      {phase === 'end' && <EndScreen game={game} onExit={onExit} />}
    </main>
  );
}
