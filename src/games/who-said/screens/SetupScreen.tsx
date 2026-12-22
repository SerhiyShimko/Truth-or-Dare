import { PlayerListEditor } from '../../../shared/components/PlayerListEditor';
import { MIN_PLAYERS } from '../logic';
import type { WhoSaid } from '../useWhoSaid';

export function SetupScreen({ game }: { game: WhoSaid }) {
  const { state, dispatch } = game;
  const { room, names } = state;

  return (
    <>
      <h1 className="ws-title">Хто це сказав?</h1>
      <p className="muted">
        Кожен таємно записує факт про себе. Решта розслідує, хто автор. Вгадав — +2, заплутав
        детективів — бали тобі.
      </p>

      <section className="card">
        <h2>🏠 Кімната</h2>
        <input
          placeholder="Назва кімнати"
          maxLength={30}
          value={room}
          onChange={(e) => dispatch({ type: 'settings', changes: { room: e.target.value } })}
        />
      </section>

      <section className="card">
        <h2>🕵️ Детективи</h2>
        <PlayerListEditor
          names={names}
          onAdd={(name) => dispatch({ type: 'addName', name })}
          onRemove={(name) => dispatch({ type: 'removeName', name })}
        />
      </section>

      <button
        className="button-ok button-wide"
        disabled={names.length < MIN_PLAYERS}
        onClick={() => dispatch({ type: 'toTopics' })}
      >
        Далі: теми й налаштування →
      </button>
      {names.length < MIN_PLAYERS && (
        <p className="muted">Потрібно щонайменше {MIN_PLAYERS} учасники: за себе не вгадують.</p>
      )}
    </>
  );
}
