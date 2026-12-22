import type { Game } from '../hooks/useGame';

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
      <table>
        <thead>
          <tr>
            <th>Гравець</th>
            <th>Бали</th>
            <th>Виконано</th>
            <th>Мінуси</th>
            <th>Статус</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ player, index }) => (
            <tr
              key={player.name}
              className={
                game.isOut(player) ? 'out' : index === turn && screen === 'game' ? 'now' : ''
              }
            >
              <td>{player.name}</td>
              <td>{player.points}</td>
              <td>{player.done}</td>
              <td>
                {player.minuses}/{maxMinuses}
              </td>
              <td>{game.isOut(player) ? 'Вибув(ла)' : 'У грі'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
