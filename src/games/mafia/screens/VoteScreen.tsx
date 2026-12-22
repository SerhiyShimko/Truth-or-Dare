import { useState } from 'react';
import { TurnTimer } from '../../../shared/components/TurnTimer';
import { MarksInfo } from '../components/MarksInfo';
import { Narrator } from '../components/Narrator';
import { PlayerPicker } from '../components/PlayerPicker';
import { VoteCounter } from '../components/VoteCounter';
import { candidates, voters } from '../logic/rules';
import { totalVotes } from '../logic/voting';
import type { Mafia } from '../useMafia';

export function VoteScreen({ game }: { game: Mafia }) {
  const { state } = game;
  const { stage } = state.vote;
  const kids = state.settings.version === 'kids';
  return (
    <>
      <header className="mf-phase mf-phase-day">
        <span aria-hidden="true">✋</span>{' '}
        {stage === 'first'
          ? kids
            ? 'Голосування'
            : 'Перше голосування'
          : stage === 'speech'
            ? 'Останнє слово'
            : stage === 'final'
              ? 'Фінальне голосування'
              : 'Нічия'}
      </header>
      <Narrator game={game} />
      {(stage === 'first' || stage === 'final') && <Counting game={game} />}
      {stage === 'speech' && <Speeches game={game} />}
      {stage === 'tie' && <Tie game={game} />}
    </>
  );
}

function Counting({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const { vote } = state;
  const pool = vote.stage === 'first' ? candidates(state) : vote.finalists;
  const voterCount = voters(state).length;
  const total = totalVotes(vote.counts, pool);
  return (
    <>
      <section className="card">
        <p>
          {vote.stage === 'first'
            ? 'Кожен піднімає руку за того, кого вважає мафіозі. Порахуйте руки за кожного.'
            : `Голосуємо лише між: ${vote.finalists.map((i) => state.names[i]).join(', ')}.`}
          {vote.retries > 0 && ' Переголосування після нового обговорення.'}
        </p>
        <VoteCounter
          names={state.names}
          pool={pool}
          counts={vote.counts}
          max={voterCount}
          onChange={(player, value) => dispatch({ type: 'count', player, value })}
        />
        <p className={total > voterCount ? 'mf-hint' : 'muted'}>
          Голосів: {total} з {voterCount}
          {total > voterCount && ' — більше, ніж тих, хто голосує!'}
        </p>
      </section>
      <MarksInfo state={state} />
      <button
        className="button-ok button-wide"
        disabled={total === 0 || total > voterCount}
        onClick={() => dispatch({ type: 'submitVote' })}
      >
        Підрахувати
      </button>
    </>
  );
}

function Speeches({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const { finalists } = state.vote;
  const [speaker, setSpeaker] = useState(0);
  const seconds = state.settings.speech;
  const done = speaker >= finalists.length;
  return (
    <section className="card">
      <p>
        Найбільше голосів: <b>{finalists.map((i) => state.names[i]).join(', ')}</b>. Кожен може
        сказати промову на свій захист. Решта мовчить.
      </p>
      {!done && (
        <div className="mf-speaker">
          <p className="mf-result-line">🎤 {state.names[finalists[speaker]]}</p>
          {seconds > 0 && (
            <TurnTimer
              key={speaker}
              seconds={seconds}
              sound={state.sound}
              onExpire={() => setSpeaker((x) => x + 1)}
            />
          )}
          <button onClick={() => setSpeaker((x) => x + 1)}>Промову завершено</button>
        </div>
      )}
      <button
        className="button-ok button-wide"
        disabled={!done && finalists.length > 1}
        onClick={() => dispatch({ type: 'toFinal' })}
      >
        {finalists.length > 1
          ? '✋ До фінального голосування'
          : `Вирок: ${state.names[finalists[0]]}`}
      </button>
    </section>
  );
}

function Tie({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const { finalists } = state.vote;
  const [pick, setPick] = useState<number[]>([]);
  const leader = state.leader !== null && state.players[state.leader].alive ? state.leader : null;
  if (leader !== null) {
    return (
      <section className="card">
        <p>
          Нічия між {finalists.map((i) => state.names[i]).join(', ')}. 🎖️ Лідер{' '}
          <b>{state.names[leader]}</b> вирішує, хто вибуває.
        </p>
        <PlayerPicker
          names={state.names}
          options={finalists}
          selected={pick}
          max={1}
          onChange={setPick}
        />
        <button
          className="button-dare button-wide"
          disabled={!pick.length}
          onClick={() => dispatch({ type: 'decide', target: pick[0] })}
        >
          Лідер вирішив
        </button>
      </section>
    );
  }
  return (
    <section className="card">
      <p>
        Нічия між {finalists.map((i) => state.names[i]).join(', ')}. Обговоріть ще раз — може, хтось
        змінить думку. Якщо ніхто не передумає, вирішить жереб.
      </p>
      <div className="row">
        <button onClick={() => dispatch({ type: 'revote' })}>
          🗣️ Ще обговорити й переголосувати
        </button>
        <button className="button-dare" onClick={() => dispatch({ type: 'coin' })}>
          🪙 Кинути жереб
        </button>
      </div>
    </section>
  );
}
