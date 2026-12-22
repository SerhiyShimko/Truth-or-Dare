import type { Game } from '../hooks/useGame';
import { packs } from '../packs';
import { PlayerListEditor } from '../../../shared/components/PlayerListEditor';
import { SoundButton } from '../../../shared/components/SoundButton';
import { Choice } from '../../../shared/components/Choice';

const TRUTH_LIMITS = [0, 2, 3, 5, 10];
const MAX_MINUSES = [2, 3, 4, 5];

export function SetupScreen({ game }: { game: Game }) {
  const { room, names, packIds, truthLimit, maxMinuses } = game.state;
  const togglePack = (id: string) =>
    game.updateSettings({
      packIds: packIds.includes(id) ? packIds.filter((p) => p !== id) : [...packIds, id],
    });
  const allOn = packIds.length === packs.length;
  const cards = packs
    .filter((p) => packIds.includes(p.id))
    .reduce((sum, p) => sum + p.truth.length + p.dare.length, 0);

  return (
    <>
      <h1 className="tod-title">Правда чи дія</h1>
      <p className="tod-sub">
        <span className="tod-tag tod-tag-truth">🤔 Правда</span> або{' '}
        <span className="tod-tag tod-tag-dare">🔥 Дія</span> — телефон іде по колу. Виконано: +1
        бал, відмова: мінус життя ❤️.
      </p>

      <section className="card">
        <h2>👥 Гравці</h2>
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
        <div className="tod-packs-head">
          <h2>🃏 Пакети</h2>
          <button
            className="button-auto tod-small"
            onClick={() => game.updateSettings({ packIds: allOn ? [] : packs.map((p) => p.id) })}
          >
            {allOn ? 'Зняти всі' : 'Обрати всі'}
          </button>
        </div>
        <div className="tod-packs">
          {packs.map((pack, i) => {
            const on = packIds.includes(pack.id);
            return (
              <label
                className={`tod-pack tod-pack-${pack.id} ${on ? 'tod-on' : ''}`}
                key={pack.id}
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                <input type="checkbox" checked={on} onChange={() => togglePack(pack.id)} />
                <span className="tod-pack-emoji" aria-hidden="true">
                  {pack.emoji}
                </span>
                <span className="tod-pack-name">{pack.name}</span>
                <span className="tod-pack-tagline">{pack.tagline}</span>
                <span className="tod-pack-count">
                  🤔 {pack.truth.length} · 🔥 {pack.dare.length}
                </span>
                <span className="tod-pack-check" aria-hidden="true">
                  {on ? '✓' : ''}
                </span>
              </label>
            );
          })}
        </div>
        <p className="muted">У колоді: {cards} карток.</p>
      </section>

      <section className="card">
        <h2>⚙️ Правила</h2>
        <Choice
          label="Скільки «Правд» можна взяти поспіль"
          value={truthLimit}
          options={TRUTH_LIMITS.map((n) => ({ value: n, label: n || '∞' }))}
          onChange={(n) => game.updateSettings({ truthLimit: n })}
        />
        <Choice
          label="Життів у кожного гравця"
          value={maxMinuses}
          options={MAX_MINUSES.map((n) => ({ value: n, label: '❤️'.repeat(n) }))}
          onChange={(n) => game.updateSettings({ maxMinuses: n })}
        />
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
