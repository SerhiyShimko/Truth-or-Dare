import type { Game } from '../hooks/useGame';
import type { Player } from '../types';
import { Scoreboard } from '../components/Scoreboard';
import { Confetti } from '../../../shared/components/Confetti';

export function EndScreen({ game }: { game: Game }) {
  const { players, message } = game.state;
  const compare = (a: Player, b: Player) =>
    Number(game.isOut(a)) - Number(game.isOut(b)) || b.points - a.points || a.minuses - b.minuses;
  const best = [...players].sort(compare)[0];
  const winners = players.filter((p) => compare(p, best) === 0).map((p) => p.name);
  const bravest = Math.max(0, ...players.map((p) => p.done));
  const heroes = players.filter((p) => p.done === bravest && bravest > 0).map((p) => p.name);
  const clean = players.filter((p) => p.minuses === 0 && p.done > 0).map((p) => p.name);

  return (
    <>
      <Confetti />
      {message && <div className="card alert">💀 {message}</div>}
      <section className="tod-winner">
        <span className="tod-winner-cup" aria-hidden="true">
          🏆
        </span>
        <p className="muted">{winners.length > 1 ? 'Перемогу ділять' : 'Перемагає'}</p>
        <h1>{winners.join(', ')}</h1>
      </section>

      <section className="card tod-awards">
        {heroes.length > 0 && (
          <p>
            💪 <b>Найсміливіше:</b> {heroes.join(', ')} — виконано {bravest}
          </p>
        )}
        {clean.length > 0 && (
          <p>
            😇 <b>Без жодної відмови:</b> {clean.join(', ')}
          </p>
        )}
        {!heroes.length && <p className="muted">Ніхто не встиг нічого виконати 🙈</p>}
      </section>

      <Scoreboard game={game} />
      <button className="button-ok button-wide" onClick={game.start}>
        🔁 Ще раз тим самим складом
      </button>
      <button className="button-wide" onClick={game.reset}>
        ⚙️ Нова гра
      </button>
    </>
  );
}
