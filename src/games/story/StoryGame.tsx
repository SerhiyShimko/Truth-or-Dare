import { useRestart } from '../../shared/restart/restart';
import type { GameProps } from '../types';
import { EndScreen } from './screens/EndScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SetupScreen } from './screens/SetupScreen';
import { StartScreen } from './screens/StartScreen';
import { StoryScreen } from './screens/StoryScreen';
import { VoteScreen } from './screens/VoteScreen';
import { WriteScreen } from './screens/WriteScreen';
import { useStory } from './useStory';
import './story.scss';

// Екрани до початку гри — там кнопки «Почати заново» немає.
const BEFORE_START: string[] = ['setup', 'settings'];

export default function StoryGame({ onExit }: GameProps) {
  const game = useStory();
  const { phase } = game.state;
  useRestart(!BEFORE_START.includes(phase), () => game.dispatch({ type: 'reset' }));

  return (
    <main className="st" aria-live="polite">
      {phase === 'setup' && <SetupScreen game={game} />}
      {phase === 'settings' && <SettingsScreen game={game} />}
      {phase === 'start' && <StartScreen game={game} />}
      {phase === 'write' && <WriteScreen game={game} />}
      {phase === 'story' && <StoryScreen game={game} />}
      {phase === 'vote' && <VoteScreen game={game} />}
      {phase === 'results' && <ResultsScreen game={game} />}
      {phase === 'end' && <EndScreen game={game} onExit={onExit} />}
    </main>
  );
}
