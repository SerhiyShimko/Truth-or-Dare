import type { Mafia } from '../useMafia';

// Слова ведучого: великим текстом і кнопкою «повторити» для голосу.
export function Narrator({ game }: { game: Mafia }) {
  if (!game.line) return null;
  return (
    <div className="mf-narrator">
      <p>🎙️ {game.line}</p>
      {game.state.settings.voice && game.state.sound && (
        <button className="mf-repeat" onClick={game.repeat} aria-label="Повторити оголошення">
          🔁
        </button>
      )}
    </div>
  );
}
