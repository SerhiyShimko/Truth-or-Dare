import { RosterEditor } from '../../../shared/roster/RosterEditor';
import { MAX_PLAYERS, MIN_PLAYERS } from '../logic';
import { loadFavorites } from '../utils/favorites';
import type { Telephone } from '../useTelephone';

export function SetupScreen({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  const { room, names } = state;
  const favorites = loadFavorites().length;

  return (
    <>
      <h1 className="tp-title">Зіпсований телефон</h1>
      <p className="muted">
        Малюємо фразу, вгадуємо малюнок, малюємо вгадане… А наприкінці дивимося, що вийшло з
        початкової фрази.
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
        <h2>👥 Учасники</h2>
        <RosterEditor />
        {names.length > MAX_PLAYERS && (
          <p className="muted">
            Грають щонайбільше {MAX_PLAYERS}. На старті гра випадково обере {MAX_PLAYERS} з{' '}
            {names.length}.
          </p>
        )}
      </section>

      <button
        className="button-ok button-wide"
        disabled={names.length < MIN_PLAYERS}
        onClick={() => dispatch({ type: 'toSettings' })}
      >
        Далі: налаштування →
      </button>
      {names.length < MIN_PLAYERS && (
        <p className="muted">Потрібно щонайменше {MIN_PLAYERS} учасники.</p>
      )}
      <button className="button-wide" onClick={() => dispatch({ type: 'openGallery' })}>
        ⭐ Найкращі ланцюжки ({favorites})
      </button>
    </>
  );
}
