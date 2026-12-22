import type { Game } from '../hooks/useGame';
import { packs } from '../packs';
import { PlayerListEditor } from '../../../shared/components/PlayerListEditor';
import { SoundButton } from '../../../shared/components/SoundButton';

export function SetupScreen({ game }: { game: Game }) {
  const { room, names, packIds, truthLimit, maxMinuses } = game.state;
  const togglePack = (id: string) =>
    game.updateSettings({
      packIds: packIds.includes(id) ? packIds.filter((p) => p !== id) : [...packIds, id],
    });

  return (
    <>
      <h1>Правда чи дія</h1>
      <p className="muted">Один телефон по колу. Виконано: +1 бал. Відмова: 1 мінус.</p>

      <section className="card">
        <input
          placeholder="Назва кімнати"
          maxLength={30}
          value={room}
          onChange={(e) => game.updateSettings({ room: e.target.value })}
        />
        <PlayerListEditor
          names={names}
          onAdd={game.addName}
          onRemove={(n) => game.updateSettings({ names: names.filter((x) => x !== n) })}
        />
      </section>

      <section className="card">
        <h2>Пакети</h2>
        {packs.map((pack) => (
          <label className="pack" key={pack.id}>
            <input
              type="checkbox"
              checked={packIds.includes(pack.id)}
              onChange={() => togglePack(pack.id)}
            />
            {pack.name}
            <span className="muted">
              {pack.truth.length} правд і {pack.dare.length} дій
            </span>
          </label>
        ))}
      </section>

      <section className="card">
        <label>
          Правд поспіль
          <select
            value={truthLimit}
            onChange={(e) => game.updateSettings({ truthLimit: Number(e.target.value) })}
          >
            {[0, 1, 2, 3, 4, 5, 7, 10, 15, 20].map((n) => (
              <option key={n} value={n}>
                {n || 'Без ліміту'}
              </option>
            ))}
          </select>
        </label>
        <label>
          Мінусів до вибування
          <select
            value={maxMinuses}
            onChange={(e) => game.updateSettings({ maxMinuses: Number(e.target.value) })}
          >
            {[2, 3, 4, 5].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </section>

      <div className="row">
        <SoundButton
          on={game.state.sound}
          onToggle={() => game.updateSettings({ sound: !game.state.sound })}
        />
        <button
          className="button-ok"
          disabled={names.length < 2 || !packIds.length}
          onClick={game.start}
        >
          Почати гру
        </button>
      </div>
      {names.length < 2 && <p className="muted">Додайте щонайменше двох гравців.</p>}
      {!packIds.length && <p className="muted">Оберіть хоча б один пакет.</p>}
    </>
  );
}
