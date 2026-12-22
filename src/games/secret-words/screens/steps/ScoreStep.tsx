import { Confetti } from '../../../../shared/components/Confetti';
import { Leaders } from '../../components/Leaders';
import { currentSegment } from '../../reducer';
import type { SecretWords } from '../../useSecretWords';

// Анімація нарахування балів після сегмента.
export function ScoreStep({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const seg = currentSegment(state)!;
  const ids = new Set(seg.perfs);
  const events = state.events.filter((e) => e.perf !== null && ids.has(e.perf));
  const gains = state.teams.map((_, t) =>
    events.filter((e) => e.team === t).reduce((s, e) => s + e.points, 0),
  );
  const hidden = events.filter((e) => e.kind === 'hidden').length;
  const last = state.segIndex + 1 >= state.segments.length;
  return (
    <>
      {hidden === 3 * seg.perfs.length && <Confetti count={60} />}
      <section className="card sw-score-events">
        <h2>Нараховано</h2>
        <ul>
          {events.map((e, i) => (
            <li key={i} style={{ animationDelay: `${i * 0.15}s` }}>
              <span>
                {state.teams[e.team].emoji} {state.teams[e.team].name} — {e.reason}
              </span>
              <b className={e.points < 0 ? 'sw-minus' : 'sw-plus'}>
                {e.points > 0 ? '+' : ''}
                {e.points}
              </b>
            </li>
          ))}
          {!events.length && <li className="muted">Ніхто не отримав балів.</li>}
        </ul>
      </section>
      <Leaders state={state} gains={gains} />
      <button
        className="button-ok button-wide sw-big"
        onClick={() => dispatch({ type: 'nextSegment' })}
      >
        {last ? 'Підсумки раунду →' : 'Наступний виступ →'}
      </button>
    </>
  );
}
