import { plural } from '../../../shared/utils/plural';
import { Confetti } from '../../../shared/components/Confetti';
import { Leaderboard } from '../../../shared/components/Leaderboard';
import { Avatar } from '../components/Avatar';
import { CaseFile } from '../components/CaseFile';
import { CaseHeader } from '../components/CaseHeader';
import { Controls } from '../components/Controls';
import type { WhoSaid } from '../useWhoSaid';

export function RevealScreen({ game }: { game: WhoSaid }) {
  const { state, dispatch } = game;
  const result = state.results[state.results.length - 1];
  const { fact } = result;
  const author = state.players[fact.author];
  const isLastFact = state.factIndex + 1 >= state.facts.length;
  const nobody = result.correct.length === 0;

  return (
    <>
      {nobody && <Confetti count={60} />}
      <CaseHeader game={game} />
      <CaseFile fact={fact} number={state.results.length} compact />

      <section className="card ws-reveal">
        <p className="muted">Це сказав(ла)…</p>
        <div className="ws-identity">
          <Avatar name={author.name} index={fact.author} />
          <span className="ws-identity-name">{author.name}</span>
          <span className="ws-redact" aria-hidden="true" />
        </div>
        <div className="ws-stamp" aria-hidden="true">
          {nobody ? 'НЕ РОЗКРИТО' : 'РОЗКРИТО'}
        </div>
      </section>

      <section className="card ws-verdicts">
        <h2>{nobody ? '🎭 Ніхто не здогадався!' : `✅ Вгадали: ${result.correct.length}`}</h2>
        <ul>
          {result.guesses
            .filter((g) => !g.pass)
            .map((g) => {
              const ok = g.guess === fact.author;
              return (
                <li key={g.voter} className={ok ? 'ws-right' : 'ws-wrong'}>
                  <span>
                    {ok ? '✅' : g.guess === null ? '⌛' : '❌'} {state.players[g.voter].name}
                  </span>
                  <span className="muted">
                    {g.guess === null ? 'не встиг(ла)' : `→ ${state.players[g.guess].name}`}
                  </span>
                  <strong>{result.points[g.voter] ? `+${result.points[g.voter]}` : '0'}</strong>
                </li>
              );
            })}
          <li className="ws-author-row">
            <span>🕵️ {author.name} (автор)</span>
            <span className="muted">
              {result.wrong.length} {plural(result.wrong.length, ['помилка', 'помилки', 'помилок'])}
              {nobody ? ' + бонус' : ''}
            </span>
            <strong>+{result.points[fact.author]}</strong>
          </li>
        </ul>
      </section>

      <Leaderboard players={state.players} deltas={result.points} />

      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'nextFact' })}>
        {isLastFact
          ? state.round >= state.rounds
            ? 'Фінальний рейтинг 🏆'
            : 'Підсумки раунду →'
          : 'Наступна справа →'}
      </button>
      <Controls game={game} />
    </>
  );
}
