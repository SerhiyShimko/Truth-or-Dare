import { useState } from 'react';
import { HandoffScreen } from '../../../shared/components/HandoffScreen';
import { RoundBar } from '../components/RoundBar';
import { RoundControls } from '../components/RoundControls';
import { SentenceCard } from '../components/SentenceCard';
import { countBlanks } from '../logic';
import type { Smishniava } from '../useSmishniava';

export function WriteScreen({ game }: { game: Smishniava }) {
  const { state, dispatch } = game;
  const player = state.players[state.turn];

  return (
    <>
      <RoundBar game={game} />
      <p className="muted">
        Відповіді: {state.turn} з {state.players.length}
      </p>
      {state.revealed ? (
        <AnswerForm key={state.turn} game={game} />
      ) : (
        <HandoffScreen
          name={player.name}
          task="Ваша черга вписати відповідь"
          onReveal={() => dispatch({ type: 'reveal' })}
        />
      )}
      <RoundControls game={game} />
    </>
  );
}

function AnswerForm({ game }: { game: Smishniava }) {
  const { state, dispatch } = game;
  const sentence = state.sentence!;
  const blanks = countBlanks(sentence.text);
  const [parts, setParts] = useState<string[]>(() => Array(blanks).fill(''));
  const ready = parts.every((p) => p.trim());

  return (
    <section className="card">
      <h2>{state.players[state.turn].name}, ваша відповідь</h2>
      <SentenceCard text={sentence.text} parts={parts.map((p) => p.trim())} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) dispatch({ type: 'submitAnswer', parts });
        }}
      >
        {parts.map((value, i) => (
          <input
            key={i}
            className="sm-answer-input"
            autoFocus={i === 0}
            maxLength={80}
            placeholder={blanks > 1 ? `Пропуск ${i + 1}` : 'Ваше слово чи фраза'}
            value={value}
            onChange={(e) => setParts(parts.map((p, j) => (j === i ? e.target.value : p)))}
          />
        ))}
        <div className="row">
          <button type="button" onClick={() => dispatch({ type: 'submitAnswer', parts: null })}>
            Пропустити хід
          </button>
          <button className="button-ok" disabled={!ready}>
            Готово, сховати
          </button>
        </div>
      </form>
    </section>
  );
}
