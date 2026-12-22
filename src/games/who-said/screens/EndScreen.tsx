import { Confetti } from '../../../shared/components/Confetti';
import { plural } from '../../../shared/utils/plural';
import { Avatar } from '../components/Avatar';
import { bestKnown, hardestFact } from '../logic';
import type { WhoSaid } from '../useWhoSaid';

export function EndScreen({ game, onExit }: { game: WhoSaid; onExit: () => void }) {
  const { state, dispatch } = game;
  const { players, results } = state;
  const top = Math.max(0, ...players.map((p) => p.points));
  const winners =
    top > 0 ? players.map((p, i) => ({ p, i })).filter(({ p }) => p.points === top) : [];
  const hardest = hardestFact(results);
  const known = bestKnown(results, players.length);
  const ranking = players
    .map((p, i) => ({ p, i }))
    .sort((a, b) => b.p.points - a.p.points || b.p.correct - a.p.correct);

  return (
    <>
      {winners.length > 0 && <Confetti count={150} />}
      <section className="ws-winner">
        <div className="ws-spotlight" aria-hidden="true" />
        <p className="ws-winner-label">
          {winners.length > 1 ? 'Найкращі детективи' : 'Найкращий детектив'}
        </p>
        <div className="ws-winner-names">
          {winners.length === 0 && <span>Без переможця</span>}
          {winners.map(({ p, i }) => (
            <span key={p.name} className="ws-winner-name">
              <Avatar name={p.name} index={i} /> {p.name}
            </span>
          ))}
        </div>
        {top > 0 && (
          <p className="ws-winner-points">
            {top} {plural(top, ['бал', 'бали', 'балів'])}
          </p>
        )}
      </section>

      <section className="card">
        <h2>Фінальний рейтинг</h2>
        <table className="ws-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Детектив</th>
              <th title="Правильні відповіді">✅</th>
              <th title="Неправильні відповіді">❌</th>
              <th>Бали</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map(({ p, i }, place) => (
              <tr key={p.name} style={{ animationDelay: `${0.6 + place * 0.12}s` }}>
                <td>{place + 1}</td>
                <td>
                  <Avatar name={p.name} index={i} /> {p.name}
                </td>
                <td>{p.correct}</td>
                <td>{p.wrong}</td>
                <td>
                  <strong>{p.points}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {hardest && (
        <section className="card">
          <h2>🧩 Найскладніша справа</h2>
          <p className="ws-quote">«{hardest.fact.text}»</p>
          <p className="muted">
            Автор: {players[hardest.fact.author].name}. Вгадали {hardest.correct.length} з{' '}
            {hardest.correct.length + hardest.wrong.length}.
          </p>
        </section>
      )}

      {known && (
        <section className="card">
          <h2>🤝 Найкраще знають</h2>
          <p>
            <strong>{players[known.player].name}</strong> — авторство вгадали в{' '}
            {Math.round(known.ratio * 100)}% випадків.
          </p>
        </section>
      )}

      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'start' })}>
        Нове розслідування тим самим складом
      </button>
      <button className="button-wide" onClick={() => dispatch({ type: 'reset' })}>
        Нова гра
      </button>
      <button className="button-wide" onClick={onExit}>
        До меню
      </button>
    </>
  );
}
