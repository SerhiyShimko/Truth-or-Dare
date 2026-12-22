import type { Smishniava } from '../useSmishniava';

export function RoundBar({ game }: { game: Smishniava }) {
  const { room, round, rounds, message } = game.state;
  return (
    <>
      <div className="sm-roundbar">
        <span>{room || 'Наша кімната'}</span>
        <span className="sm-round">
          Раунд {round}
          {rounds > 0 && ` з ${rounds}`}
        </span>
      </div>
      {message && <div className="card alert">{message}</div>}
    </>
  );
}
