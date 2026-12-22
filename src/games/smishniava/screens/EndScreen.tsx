import { Confetti } from '../../../shared/components/Confetti';
import { Leaderboard } from '../../../shared/components/Leaderboard';
import type { Smishniava } from '../useSmishniava';

const pointsWord = (n: number) => {
  const d = n % 10;
  const h = n % 100;
  if (d === 1 && h !== 11) return 'бал';
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return 'бали';
  return 'балів';
};

export function EndScreen({ game, onExit }: { game: Smishniava; onExit: () => void }) {
  const { state, dispatch } = game;
  const top = Math.max(0, ...state.players.map((p) => p.points));
  const winners = top > 0 ? state.players.filter((p) => p.points === top).map((p) => p.name) : [];

  return (
    <>
      {winners.length > 0 && <Confetti count={140} />}
      {state.message && <div className="card alert">{state.message}</div>}
      <div className="sm-trophy" aria-hidden="true">
        🏆
      </div>
      <h1 className="sm-result-title">
        {winners.length === 0 && 'Гру завершено. Балів ніхто не набрав'}
        {winners.length === 1 && `Найсмішніша людина вечора: ${winners[0]}!`}
        {winners.length > 1 && `Перемогу ділять: ${winners.join(', ')}!`}
      </h1>
      <p className="muted">
        Зіграно раундів: {state.round}. Найкращий результат: {top} {pointsWord(top)}.
      </p>
      <Leaderboard players={state.players} />
      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'start' })}>
        Ще раз тим самим складом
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
