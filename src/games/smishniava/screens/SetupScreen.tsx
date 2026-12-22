import { useState } from 'react';
import { PlayerListEditor } from '../../../shared/components/PlayerListEditor';
import { SoundButton } from '../../../shared/components/SoundButton';
import { MIN_PLAYERS } from '../reducer';
import { CUSTOM_ID, categories } from '../sentences';
import type { Smishniava } from '../useSmishniava';

const ROUND_OPTIONS = [3, 5, 10, 15, 20, 0];

export function SetupScreen({ game }: { game: Smishniava }) {
  const { state, dispatch, canStart } = game;
  const { room, names, categoryIds, rounds, sound, custom } = state;
  const [askAdult, setAskAdult] = useState(false);

  const setCategories = (ids: string[]) =>
    dispatch({ type: 'settings', changes: { categoryIds: ids } });
  const toggle = (id: string, adult = false) => {
    if (categoryIds.includes(id)) setCategories(categoryIds.filter((c) => c !== id));
    else if (adult) setAskAdult(true);
    else setCategories([...categoryIds, id]);
  };

  const options = [
    ...categories,
    { id: CUSTOM_ID, name: 'Мої речення', emoji: '✍️', adult: false, sentences: custom },
  ];

  return (
    <>
      <h1 className="sm-title">Смішнява</h1>
      <p className="muted">
        Кожен вписує в речення своє слово. Потім усі анонімно голосують за найсмішніше. Автор
        найкращої відповіді отримує бал.
      </p>

      <section className="card">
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

      <section className="card">
        <h2>Категорії</h2>
        <div className="sm-categories">
          {options.map((c) => (
            <label
              key={c.id}
              className={`sm-category ${categoryIds.includes(c.id) ? 'sm-on' : ''} ${
                c.adult ? 'sm-adult' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={categoryIds.includes(c.id)}
                disabled={c.id === CUSTOM_ID && !custom.length}
                onChange={() => toggle(c.id, c.adult)}
              />
              <span className="sm-category-emoji" aria-hidden="true">
                {c.emoji}
              </span>
              <span>{c.name}</span>
              <span className="muted">{c.sentences.length}</span>
            </label>
          ))}
        </div>
        {askAdult && (
          <div className="card alert">
            <p>Категорія «18+» містить відверті жарти для дорослих. Усім гравцям уже є 18?</p>
            <div className="row">
              <button
                className="button-dare"
                onClick={() => {
                  setCategories([...categoryIds, 'adult']);
                  setAskAdult(false);
                }}
              >
                Так, усім 18+
              </button>
              <button onClick={() => setAskAdult(false)}>Ні</button>
            </div>
          </div>
        )}
        <button className="button-wide" onClick={() => dispatch({ type: 'openCustom' })}>
          ✍️ Мої речення ({custom.length})
        </button>
      </section>

      <section className="card">
        <label>
          Кількість раундів
          <select
            value={rounds}
            onChange={(e) =>
              dispatch({ type: 'settings', changes: { rounds: Number(e.target.value) } })
            }
          >
            {ROUND_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n || 'Без ліміту'}
              </option>
            ))}
          </select>
        </label>
      </section>

      <div className="row">
        <SoundButton
          on={sound}
          onToggle={() => dispatch({ type: 'settings', changes: { sound: !sound } })}
        />
        <button
          className="button-ok"
          disabled={!canStart}
          onClick={() => dispatch({ type: 'start' })}
        >
          Почати гру
        </button>
      </div>
      {names.length < MIN_PLAYERS && (
        <p className="muted">
          Додайте щонайменше {MIN_PLAYERS} гравців: за себе голосувати не можна.
        </p>
      )}
      {names.length >= MIN_PLAYERS && !canStart && (
        <p className="muted">Оберіть хоча б одну категорію з реченнями.</p>
      )}
    </>
  );
}
