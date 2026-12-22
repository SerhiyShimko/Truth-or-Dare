import { useState } from 'react';
import { TurnTimer } from '../../../shared/components/TurnTimer';
import { CardPlay } from '../components/CardPlay';
import { Controls } from '../components/Controls';
import { Graveyard } from '../components/Graveyard';
import { MarksInfo } from '../components/MarksInfo';
import type { Mafia } from '../useMafia';

// Нарада Поліції: обговорення, потім голосування.
export function DayScreen({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const [timeUp, setTimeUp] = useState(false);
  const agentAlive = state.players.some((p) => p.token === 'agent' && p.alive);
  return (
    <>
      <header className="mf-phase mf-phase-day">
        <span aria-hidden="true">🗣️</span> Нарада Поліції
        <span className="mf-phase-sub">раунд {state.round}</span>
      </header>
      <section className="card">
        <p>
          Обговоріть, хто може бути мафіозі і чому. Говорять усі живі — і мафіозі теж.
          {agentAlive && ' Агент може (але не мусить) зізнатися й розповісти, що бачив.'}
        </p>
        {state.settings.discussion > 0 && !timeUp && (
          <TurnTimer
            key={state.round}
            seconds={state.settings.discussion}
            sound={state.sound}
            onExpire={() => setTimeUp(true)}
          />
        )}
        {timeUp && <p className="mf-timeup">⏰ Час обговорення вийшов — голосуємо!</p>}
      </section>
      <MarksInfo state={state} />
      <CardPlay game={game} hint="Під час наради: «Арешт», «Захоплення», «Постріл з-за рогу»." />
      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'toVote' })}>
        ✋ До голосування
      </button>
      <Graveyard state={state} />
      <Controls game={game} />
    </>
  );
}
