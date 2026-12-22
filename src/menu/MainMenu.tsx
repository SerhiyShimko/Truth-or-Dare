import { games } from '../games/registry';
import { RosterEditor } from '../shared/roster/RosterEditor';
import { useRoster } from '../shared/roster/roster';

export function MainMenu({ onSelect }: { onSelect: (id: string) => void }) {
  const { names } = useRoster();

  return (
    <main>
      <h1 className="menu-title">Ігри для компанії</h1>
      <p className="muted">Один телефон на всіх.</p>

      <section className="card">
        <h2>👥 Гравці{names.length > 0 && ` (${names.length})`}</h2>
        <RosterEditor />
      </section>

      <h2>Оберіть гру</h2>
      <div className="menu-grid">
        {games.map((game, i) => (
          <button
            key={game.id}
            className="menu-card"
            style={{ animationDelay: `${i * 0.08}s` }}
            onClick={() => onSelect(game.id)}
          >
            <span className="menu-emoji" aria-hidden="true">
              {game.emoji}
            </span>
            <span className="menu-name">{game.title}</span>
            <span className="menu-text">{game.description}</span>
            <span className="muted">{game.players}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
