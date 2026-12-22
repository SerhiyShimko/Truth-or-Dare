import { useState } from 'react';
import { HandoffScreen } from '../../../shared/components/HandoffScreen';
import { DrawingView } from '../canvas/DrawingView';
import { Controls } from '../components/Controls';
import { Header } from '../components/Header';
import { candidates, type Candidate } from '../logic';
import type { Ballot } from '../types';
import type { Telephone } from '../useTelephone';

export function VoteScreen({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  return (
    <>
      <Header game={game} />
      <p className="muted">
        Проголосували: {state.turn} з {state.players.length}
      </p>
      {state.revealed ? (
        <BallotForm key={state.turn} game={game} />
      ) : (
        <HandoffScreen
          name={state.players[state.turn].name}
          task="Ваша черга голосувати"
          onReveal={() => dispatch({ type: 'reveal' })}
        />
      )}
      <Controls game={game} />
    </>
  );
}

const SECTIONS = [
  { key: 'drawing', title: '😂 Найсмішніший малюнок' },
  { key: 'text', title: '🤪 Найабсурдніша інтерпретація' },
  { key: 'chain', title: '🌀 Найбільше спотворення фрази' },
] as const;

function BallotForm({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  const voter = state.turn;
  const all = candidates(state.chains);
  const names = state.players.map((p) => p.name);
  const [ballot, setBallot] = useState<Ballot>({ drawing: null, text: null, chain: null });
  const needs = (key: keyof Ballot) => all[key].some((c) => c.author !== voter);
  const ready = SECTIONS.every(({ key }) => !needs(key) || ballot[key] !== null);

  const option = (key: keyof Ballot, c: Candidate, i: number) => {
    const step = state.chains[c.chain].steps[c.step];
    const own = c.author === voter;
    const picked = ballot[key] === i;
    return (
      <button
        key={i}
        role="radio"
        aria-checked={picked}
        disabled={own}
        className={`tp-option tp-option-${key} ${picked ? 'tp-on' : ''}`}
        onClick={() => setBallot({ ...ballot, [key]: i })}
      >
        {key === 'drawing' && <DrawingView strokes={step.strokes ?? []} />}
        {key === 'text' && <span>«{step.text}»</span>}
        {key === 'chain' && (
          <span>
            «{state.chains[c.chain].steps[0].text}» → «
            {[...state.chains[c.chain].steps].reverse().find((s) => s.kind === 'text')?.text}»
          </span>
        )}
        {own && <small className="tp-own">ваше</small>}
      </button>
    );
  };

  return (
    <section className="card">
      <h2>{names[voter]}, ваші номінації</h2>
      <p className="muted">За власні роботи голосувати не можна. Ніхто не побачить ваш вибір.</p>
      {SECTIONS.map(({ key, title }) => (
        <fieldset key={key} className="tp-vote-section">
          <legend>{title}</legend>
          <div className={`tp-options tp-options-${key}`} role="radiogroup" aria-label={title}>
            {all[key].map((c, i) => option(key, c, i))}
          </div>
        </fieldset>
      ))}
      <button
        className="button-ok button-wide"
        disabled={!ready}
        onClick={() => dispatch({ type: 'vote', ballot })}
      >
        Віддати голоси
      </button>
    </section>
  );
}
