import { PlayerListEditor } from '../../../shared/components/PlayerListEditor';
import { MIN_PLAYERS } from '../reducer';
import type { StoryGame } from '../useStory';

export function SetupScreen({ game }: { game: StoryGame }) {
  const { state, dispatch } = game;
  const { room, names } = state;

  return (
    <>
      <h1 className="st-title">Продовж історію</h1>
      <p className="muted">
        Пишемо одну історію на всіх: кожен додає по одному реченню. Потім голосуємо за найкраще.
      </p>

      <section className="card">
        <h2>Кімната й учасники</h2>
        <input
          placeholder="Назва кімнати"
          maxLength={30}
          value={room}
          onChange={(e) => dispatch({ type: 'settings', changes: { room: e.target.value } })}
        />
        <PlayerListEditor
          names={names}
          onAdd={(name) => dispatch({ type: 'addName', name })}
          onRemove={(name) => dispatch({ type: 'removeName', name })}
        />
      </section>

      <button
        className="button-ok button-wide"
        disabled={names.length < MIN_PLAYERS}
        onClick={() => dispatch({ type: 'toSettings' })}
      >
        Далі: налаштування →
      </button>
      {names.length < MIN_PLAYERS && (
        <p className="muted">Додайте щонайменше {MIN_PLAYERS} учасників.</p>
      )}
    </>
  );
}
