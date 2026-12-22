import type { Player } from '../types';

// Індикатор черги: хто вже писав, хто пише зараз і хто наступний.
export function TurnOrder({
  players,
  queue,
  turn,
}: {
  players: Player[];
  queue: number[];
  turn: number;
}) {
  return (
    <div className="st-order" aria-label={`Хід ${turn + 1} з ${queue.length}`}>
      <div className="st-progress">
        <span style={{ width: `${(turn / queue.length) * 100}%` }} />
      </div>
      <ol>
        {queue.map((p, i) => (
          <li
            key={i}
            className={i < turn ? 'st-done' : i === turn ? 'st-now' : ''}
            aria-current={i === turn ? 'step' : undefined}
          >
            {players[p].name}
          </li>
        ))}
      </ol>
    </div>
  );
}
