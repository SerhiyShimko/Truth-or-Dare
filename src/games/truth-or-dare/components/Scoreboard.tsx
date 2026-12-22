import type { Game } from '../hooks/useGame';
import { Lives } from './Lives';

const MEDALS = ['🥇', '🥈', '🥉'];

export function Scoreboard({ game }: { game: Game }) {
  const { players, turn, maxMinuses, screen } = game.state;
  const rows = players
    .map((player, index) => ({ player, index }))
    .sort(
      (a, b) =>
        Number(game.isOut(a.player)) - Number(game.isOut(b.player)) ||
        b.player.points - a.player.points ||
        a.player.minuses - b.player.minuses,
    );

  return (
    <section className="card">
      <h2>Таблиця</h2>
      <ol className="tod-board">
        {rows.map(({ player, index }, place) => {
          const out = game.isOut(player);
          const now = !out && index === turn && screen === 'game';
          return (
            <li key={player.name} className={out ? 'out' : now ? 'now' : ''}>
              <span className="tod-board-place">
                {out ? '💀' : player.points > 0 ? (MEDALS[place] ?? place + 1) : place + 1}
              </span>
              <span className="tod-board-name">
                {player.name}
                {now && <span className="tod-board-turn"> ходить</span>}
                {out && <span className="muted"> · вибув(ла)</span>}
              </span>
              <Lives minuses={player.minuses} max={maxMinuses} />
              <span className="tod-board-points" title={`Виконано: ${player.done}`}>
                ⭐ {player.points}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
