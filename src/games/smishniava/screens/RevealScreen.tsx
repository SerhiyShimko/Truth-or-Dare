import { RoundBar } from '../components/RoundBar';
import { RoundControls } from '../components/RoundControls';
import { SentenceCard } from '../components/SentenceCard';
import type { Smishniava } from '../useSmishniava';

export function RevealScreen({ game }: { game: Smishniava }) {
  const { state, dispatch } = game;
  const text = state.sentence!.text;

  return (
    <>
      <RoundBar game={game} />
      <h1>Усі відповіді 🥁</h1>
      <p className="muted">Покладіть телефон так, щоб бачили всі. Імен поки не видно.</p>
      <ol className="sm-answers">
        {state.answers.map((answer, i) => (
          <li key={i} style={{ animationDelay: `${0.2 + i * 0.45}s` }}>
            <SentenceCard text={text} parts={answer.parts} label={`Відповідь №${i + 1}`} />
          </li>
        ))}
      </ol>
      <button
        className="button-ok button-wide sm-appear-late"
        style={{ animationDelay: `${0.4 + state.answers.length * 0.45}s` }}
        onClick={() => dispatch({ type: 'beginVoting' })}
      >
        До голосування
      </button>
      <RoundControls game={game} />
    </>
  );
}
