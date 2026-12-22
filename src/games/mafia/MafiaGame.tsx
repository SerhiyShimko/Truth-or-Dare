import { useRestart } from '../../shared/restart/restart';
import type { GameProps } from '../types';
import { DayScreen } from './screens/DayScreen';
import { DealScreen } from './screens/DealScreen';
import { DuskScreen } from './screens/DuskScreen';
import { EndScreen } from './screens/EndScreen';
import { KillScreen } from './screens/KillScreen';
import { MorningScreen } from './screens/MorningScreen';
import { NightScreen } from './screens/NightScreen';
import { SecretScreen } from './screens/SecretScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SetupScreen } from './screens/SetupScreen';
import { StartScreen } from './screens/StartScreen';
import { VoteScreen } from './screens/VoteScreen';
import { useMafia } from './useMafia';
import './mafia.scss';

// Екрани до початку гри — там кнопки «Почати заново» немає.
const BEFORE_START: string[] = ['setup', 'settings'];

const NIGHT = new Set(['setup', 'settings', 'deal', 'start', 'night', 'dusk']);

export default function MafiaGame({ onExit }: GameProps) {
  const game = useMafia();
  const { phase, queue, secret } = game.state;
  useRestart(!BEFORE_START.includes(phase), () => game.dispatch({ type: 'reset' }));
  const overlay = phase !== 'end' && (secret || queue.length > 0);

  return (
    <main className={`mf ${NIGHT.has(phase) ? 'mf-is-night' : 'mf-is-day'}`} aria-live="polite">
      <div className="mf-city" aria-hidden="true" />
      {overlay && secret && <SecretScreen key={`${secret.kind}-${secret.who}`} game={game} />}
      {overlay && !secret && (
        <KillScreen key={`${queue[0].victim}-${queue[0].cause}`} game={game} />
      )}
      {!overlay && (
        <>
          {phase === 'setup' && <SetupScreen game={game} />}
          {phase === 'settings' && <SettingsScreen game={game} />}
          {phase === 'deal' && <DealScreen game={game} />}
          {phase === 'start' && <StartScreen game={game} />}
          {phase === 'night' && (
            <NightScreen key={`${game.state.round}-${game.state.nightStep}`} game={game} />
          )}
          {phase === 'morning' && <MorningScreen game={game} />}
          {phase === 'day' && <DayScreen game={game} />}
          {phase === 'vote' && (
            <VoteScreen key={`${game.state.vote.stage}-${game.state.vote.retries}`} game={game} />
          )}
          {phase === 'dusk' && <DuskScreen game={game} />}
          {phase === 'end' && <EndScreen game={game} onExit={onExit} />}
        </>
      )}
    </main>
  );
}
