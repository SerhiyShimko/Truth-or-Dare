import type { Game } from '../hooks/useGame';
import type { Player } from '../types';
import { Scoreboard } from '../components/Scoreboard';

export function EndScreen({ game }: { game: Game }) {
  const { players, message } = game.state;
  const compare = (a: Player, b: Player) =>
    Number(game.isOut(a)) - Number(game.isOut(b)) || b.points - a.points || a.minuses - b.minuses;
  const best = [...players].sort(compare)[0];
  const winners = players.filter((p) => compare(p, best) === 0).map((p) => p.name);

  return (
    <>
      {message && <div className="card alert">{message}</div>}
      <h1>
        🏆 {winners.length > 1 ? 'Перемогу ділять' : 'Перемагає'}: {winners.join(', ')}
      </h1>
      <Scoreboard game={game} />
      <button className="button-ok button-wide" onClick={game.start}>
        Ще раз тим самим складом
      </button>
      <button className="button-wide" onClick={game.reset}>
        Нова гра
      </button>
    </>
  );
}
