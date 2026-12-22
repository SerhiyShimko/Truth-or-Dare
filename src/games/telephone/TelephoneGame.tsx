import { useRestart } from '../../shared/restart/restart';
import type { GameProps } from '../types';
import { EndScreen } from './screens/EndScreen';
import { GalleryScreen } from './screens/GalleryScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { RevealScreen } from './screens/RevealScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SetupScreen } from './screens/SetupScreen';
import { StarterScreen } from './screens/StarterScreen';
import { TurnScreen } from './screens/TurnScreen';
import { VoteScreen } from './screens/VoteScreen';
import { useTelephone } from './useTelephone';
import './telephone.scss';

// Екрани до початку гри — там кнопки «Почати заново» немає.
const BEFORE_START: string[] = ['setup', 'settings', 'gallery'];

export default function TelephoneGame({ onExit }: GameProps) {
  const game = useTelephone();
  const { phase } = game.state;
  useRestart(!BEFORE_START.includes(phase), () => game.dispatch({ type: 'reset' }));

  return (
    <main className="tp" aria-live="polite">
      {phase === 'setup' && <SetupScreen game={game} />}
      {phase === 'settings' && <SettingsScreen game={game} />}
      {phase === 'starter' && <StarterScreen game={game} />}
      {phase === 'turn' && <TurnScreen game={game} />}
      {phase === 'reveal' && <RevealScreen game={game} />}
      {phase === 'vote' && <VoteScreen game={game} />}
      {phase === 'results' && <ResultsScreen game={game} />}
      {phase === 'end' && <EndScreen game={game} onExit={onExit} />}
      {phase === 'gallery' && <GalleryScreen game={game} />}
    </main>
  );
}
