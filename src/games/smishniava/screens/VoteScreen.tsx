import { useState } from 'react';
import { HandoffScreen } from '../../../shared/components/HandoffScreen';
import { RoundBar } from '../components/RoundBar';
import { RoundControls } from '../components/RoundControls';
import { SentenceCard } from '../components/SentenceCard';
import type { Smishniava } from '../useSmishniava';

export function VoteScreen({ game }: { game: Smishniava }) {
  const { state, dispatch } = game;
  const voter = state.players[state.turn];

  return (
    <>
      <RoundBar game={game} />
      <p className="muted">
        Проголосували: {state.turn} з {state.players.length}
      </p>
      {state.revealed ? (
        <Ballot key={state.turn} game={game} />
      ) : (
        <HandoffScreen
          name={voter.name}
          task="Ваша черга голосувати"
          onReveal={() => dispatch({ type: 'reveal' })}
        />
      )}
      <RoundControls game={game} />
    </>
  );
}

function Ballot({ game }: { game: Smishniava }) {
  const { state, dispatch } = game;
  const [choice, setChoice] = useState<number | null>(null);
  const text = state.sentence!.text;

  return (
    <section className="card">
      <h2>{state.players[state.turn].name}, що найсмішніше?</h2>
      <div className="sm-options" role="radiogroup">
        {state.answers.map((answer, i) => {
          const own = answer.author === state.turn;
          return (
            <button
              key={i}
              role="radio"
              aria-checked={choice === i}
              disabled={own}
              className={`sm-option ${choice === i ? 'sm-selected' : ''}`}
              style={{ animationDelay: `${i * 0.07}s` }}
              onClick={() => setChoice(i)}
            >
              <SentenceCard text={text} parts={answer.parts} />
              {own && <span className="sm-own">Ваша відповідь</span>}
            </button>
          );
        })}
      </div>
      <div className="row">
        <button onClick={() => dispatch({ type: 'vote', answer: null })}>Утриматися</button>
        <button
          className="button-ok"
          disabled={choice === null}
          onClick={() => dispatch({ type: 'vote', answer: choice })}
        >
          Віддати голос
        </button>
      </div>
    </section>
  );
}
