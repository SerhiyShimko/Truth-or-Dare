import { useState } from 'react';
import { HandoffScreen } from '../../../shared/components/HandoffScreen';
import { GameControls } from '../components/GameControls';
import { StoryHeader } from '../components/StoryHeader';
import { canVoteFor } from '../logic';
import type { StoryGame } from '../useStory';

export function VoteScreen({ game }: { game: StoryGame }) {
  const { state, dispatch } = game;
  const voter = state.players[state.turn];

  return (
    <>
      <StoryHeader game={game} />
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
      <GameControls game={game} />
    </>
  );
}

function Ballot({ game }: { game: StoryGame }) {
  const { state, dispatch } = game;
  const story = state.story!;
  const [choice, setChoice] = useState<number | null>(null);
  const options = story.lines
    .map((line, i) => ({ line, i }))
    .filter(({ line }) => line.author !== null);
  const anyAvailable = options.some(({ i }) => canVoteFor(story, i, state.turn));

  return (
    <section className="card">
      <h2>{state.players[state.turn].name}, яке речення найкраще?</h2>
      <p className="muted">Один голос. За власне речення голосувати не можна.</p>
      <div className="st-options" role="radiogroup">
        {options.map(({ line, i }, n) => {
          const own = line.author === state.turn;
          return (
            <button
              key={i}
              role="radio"
              aria-checked={choice === i}
              disabled={own}
              className={`st-option ${choice === i ? 'st-picked' : ''}`}
              style={{ animationDelay: `${n * 0.06}s` }}
              onClick={() => setChoice(i)}
            >
              {line.text}
              {own && <span className="st-own">Ваше речення</span>}
            </button>
          );
        })}
      </div>
      {!anyAvailable && <p className="muted">Тут лише ваші речення — можна тільки утриматися.</p>}
      <div className="row">
        <button onClick={() => dispatch({ type: 'vote', line: null })}>Утриматися</button>
        <button
          className="button-ok"
          disabled={choice === null}
          onClick={() => dispatch({ type: 'vote', line: choice })}
        >
          Віддати голос
        </button>
      </div>
    </section>
  );
}
