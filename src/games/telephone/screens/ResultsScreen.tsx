import { plural } from '../../../shared/utils/plural';
import { Confetti } from '../../../shared/components/Confetti';
import { Leaderboard } from '../../../shared/components/Leaderboard';
import { DrawingView } from '../canvas/DrawingView';
import { Controls } from '../components/Controls';
import { Header } from '../components/Header';
import { POINTS_PER_AWARD, candidates } from '../logic';
import type { Telephone } from '../useTelephone';

const TITLES = {
  drawing: '😂 Найсмішніший малюнок',
  text: '🤪 Найабсурдніша інтерпретація',
  chain: '🌀 Найбільше спотворення',
};

export function ResultsScreen({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  const all = candidates(state.chains);
  const names = state.players.map((p) => p.name);
  const deltas = state.players.map((_, i) =>
    state.awards.reduce((s, a) => s + (a.authors.includes(i) ? POINTS_PER_AWARD : 0), 0),
  );
  const lastRound = state.round >= state.rounds;

  return (
    <>
      {state.awards.some((a) => a.winners.length) && <Confetti />}
      <Header game={game} />
      <h1>Нагороди раунду 🏆</h1>
      {state.awards.map((award, n) => (
        <section
          key={award.category}
          className="card tp-award"
          style={{ animationDelay: `${n * 0.3}s` }}
        >
          <h2>{TITLES[award.category]}</h2>
          {award.winners.length === 0 && <p className="muted">Голосів не було.</p>}
          {award.winners.map((i) => {
            const c = all[award.category][i];
            const chain = state.chains[c.chain];
            const step = chain.steps[c.step];
            return (
              <div key={i} className="tp-award-item">
                {award.category === 'drawing' && <DrawingView strokes={step.strokes ?? []} />}
                {award.category === 'text' && <p className="tp-phrase">«{step.text}»</p>}
                {award.category === 'chain' && (
                  <p>
                    «{chain.steps[0].text}» → «
                    {[...chain.steps].reverse().find((s) => s.kind === 'text')?.text}»
                  </p>
                )}
                <p className="muted">
                  {names[c.author]} · {award.counts[i]}{' '}
                  {plural(award.counts[i], ['голос', 'голоси', 'голосів'])} · +{POINTS_PER_AWARD}
                </p>
              </div>
            );
          })}
        </section>
      ))}
      <Leaderboard players={state.players} deltas={deltas} />
      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'nextRound' })}>
        {lastRound ? 'Фінальні результати 🎉' : 'Наступний раунд →'}
      </button>
      <Controls game={game} />
    </>
  );
}
