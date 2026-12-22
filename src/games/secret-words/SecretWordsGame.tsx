import { useRestart } from '../../shared/restart/restart';
import type { GameProps } from '../types';
import { BonusScreen } from './screens/BonusScreen';
import { FinalScreen } from './screens/FinalScreen';
import { IntroScreen } from './screens/IntroScreen';
import { RoundEndScreen } from './screens/RoundEndScreen';
import { RoundIntroScreen } from './screens/RoundIntroScreen';
import { SegmentScreen } from './screens/SegmentScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SetupScreen } from './screens/SetupScreen';
import { useSecretWords } from './useSecretWords';
import './secret-words.scss';

// Екрани до початку гри — там кнопки «Почати заново» немає.
const BEFORE_START: string[] = ['setup', 'settings'];

export default function SecretWordsGame({ onExit }: GameProps) {
  const game = useSecretWords();
  const { phase, segIndex, step, sub, roundIndex } = game.state;
  useRestart(!BEFORE_START.includes(phase), () => game.dispatch({ type: 'reset' }));
  return (
    <main className="sw" aria-live="polite">
      {phase === 'setup' && <SetupScreen game={game} />}
      {phase === 'settings' && <SettingsScreen game={game} />}
      {phase === 'intro' && <IntroScreen game={game} />}
      {phase === 'roundIntro' && <RoundIntroScreen game={game} />}
      {phase === 'segment' && (
        <SegmentScreen key={`${roundIndex}-${segIndex}-${step}-${sub}`} game={game} />
      )}
      {phase === 'roundEnd' && <RoundEndScreen game={game} />}
      {phase === 'bonus' && <BonusScreen game={game} />}
      {phase === 'final' && <FinalScreen game={game} onExit={onExit} />}
    </main>
  );
}
