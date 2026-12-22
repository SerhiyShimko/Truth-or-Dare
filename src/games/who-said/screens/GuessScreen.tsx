import { useState } from 'react';
import { HandoffScreen } from '../../../shared/components/HandoffScreen';
import { TurnTimer } from '../../../shared/components/TurnTimer';
import { Avatar } from '../components/Avatar';
import { CaseFile } from '../components/CaseFile';
import { CaseHeader } from '../components/CaseHeader';
import { Controls } from '../components/Controls';
import type { WhoSaid } from '../useWhoSaid';

export function GuessScreen({ game }: { game: WhoSaid }) {
  const { state, dispatch } = game;
  const voter = state.players[state.turn];

  return (
    <>
      <CaseHeader game={game} />
      <p className="muted">
        Допитано: {state.turn} з {state.players.length}
      </p>
      {state.revealed ? (
        <Ballot key={state.turn} game={game} />
      ) : (
        // Цей екран бачить кожен, зокрема автор, щоб ніхто не здогадався, хто пропускає хід.
        <HandoffScreen
          name={voter.name}
          task="Ваша черга вгадувати"
          onReveal={() => dispatch({ type: 'reveal' })}
        />
      )}
      <Controls game={game} canSkipFact />
    </>
  );
}

function Ballot({ game }: { game: WhoSaid }) {
  const { state, dispatch } = game;
  const fact = state.facts[state.factIndex];
  const voter = state.turn;
  const [choice, setChoice] = useState<number | null>(null);

  if (fact.author === voter) {
    return (
      <section className="card ws-own">
        <div className="ws-own-icon" aria-hidden="true">
          🤫
        </div>
        <h2>Це ваш факт!</h2>
        <p className="muted">Ви не голосуєте. Тримайте обличчя і передавайте телефон далі.</p>
        <button className="button-ok button-wide" onClick={() => dispatch({ type: 'pass' })}>
          Далі
        </button>
      </section>
    );
  }

  const suspects = state.players.map((p, i) => ({ p, i })).filter(({ i }) => i !== voter);

  return (
    <section className="card">
      <h2>{state.players[voter].name}, хто це сказав?</h2>
      <TurnTimer
        seconds={state.guessTimer}
        sound={state.sound}
        onExpire={() => dispatch({ type: 'guess', guess: choice, timedOut: true })}
      />
      <CaseFile fact={fact} number={state.results.length + 1} compact />
      <div className="ws-suspects" role="radiogroup" aria-label="Підозрювані">
        {suspects.map(({ p, i }, n) => (
          <button
            key={p.name}
            role="radio"
            aria-checked={choice === i}
            className={`ws-suspect ${choice === i ? 'ws-picked' : ''}`}
            style={{ animationDelay: `${n * 0.05}s` }}
            onClick={() => setChoice(i)}
          >
            <Avatar name={p.name} index={i} />
            {p.name}
          </button>
        ))}
      </div>
      <button
        className="button-ok button-wide"
        disabled={choice === null}
        onClick={() => dispatch({ type: 'guess', guess: choice })}
      >
        🔎 Звинуватити
      </button>
    </section>
  );
}
