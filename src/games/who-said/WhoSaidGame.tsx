import { useRestart } from '../../shared/restart/restart';
import type { GameProps } from '../types';
import { EndScreen } from './screens/EndScreen';
import { GuessScreen } from './screens/GuessScreen';
import { RevealScreen } from './screens/RevealScreen';
import { RoundEndScreen } from './screens/RoundEndScreen';
import { SetupScreen } from './screens/SetupScreen';
import { ShowScreen } from './screens/ShowScreen';
import { TopicsScreen } from './screens/TopicsScreen';
import { WriteScreen } from './screens/WriteScreen';
import { useWhoSaid } from './useWhoSaid';
import './who-said.scss';

// Екрани до початку гри — там кнопки «Почати заново» немає.
const BEFORE_START: string[] = ['setup', 'topics'];

export default function WhoSaidGame({ onExit }: GameProps) {
  const game = useWhoSaid();
  const { phase } = game.state;
  useRestart(!BEFORE_START.includes(phase), () => game.dispatch({ type: 'reset' }));

  return (
    <main className="ws" aria-live="polite">
      {phase === 'setup' && <SetupScreen game={game} />}
      {phase === 'topics' && <TopicsScreen game={game} />}
      {phase === 'write' && <WriteScreen game={game} />}
      {phase === 'show' && <ShowScreen game={game} />}
      {phase === 'guess' && <GuessScreen game={game} />}
      {phase === 'reveal' && <RevealScreen game={game} />}
      {phase === 'round-end' && <RoundEndScreen game={game} />}
      {phase === 'end' && <EndScreen game={game} onExit={onExit} />}
    </main>
  );
}
