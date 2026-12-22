import { Leaderboard } from '../../../shared/components/Leaderboard';
import { CaseHeader } from '../components/CaseHeader';
import { Controls } from '../components/Controls';
import type { WhoSaid } from '../useWhoSaid';

export function RoundEndScreen({ game }: { game: WhoSaid }) {
  const { state, dispatch } = game;
  const roundResults = state.results.filter((r) => r.round === state.round);
  const deltas = state.players.map((_, i) => roundResults.reduce((sum, r) => sum + r.points[i], 0));

  return (
    <>
      <CaseHeader game={game} />
      <h1>Раунд {state.round} закрито 📂</h1>

      <section className="card">
        <h2>Розкриті справи</h2>
        <ul className="ws-archive">
          {roundResults.map((r) => (
            <li key={r.fact.id}>
              «{r.fact.text}»
              <span className="muted">
                {r.skipped
                  ? ' — пропущено'
                  : ` — ${state.players[r.fact.author].name}, вгадали ${r.correct.length}`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <Leaderboard players={state.players} deltas={deltas} />

      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'nextRound' })}>
        Раунд {state.round + 1}: нові факти →
      </button>
      <Controls game={game} />
    </>
  );
}
