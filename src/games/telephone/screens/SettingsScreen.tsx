import { useState } from 'react';
import { Choice } from '../../../shared/components/Choice';
import { SoundButton } from '../../../shared/components/SoundButton';
import { plural } from '../../../shared/utils/plural';
import { MAX_PLAYERS, MAX_TEXT, stageCount } from '../logic';
import { CUSTOM_CATEGORY, RANDOM_CATEGORY, phraseCategories } from '../phrases';
import type { Settings } from '../types';
import type { Telephone } from '../useTelephone';

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: from + i }));

export function SettingsScreen({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  const set = (changes: Partial<Settings>) => dispatch({ type: 'settings', changes });
  const [phrase, setPhrase] = useState('');
  const n = Math.min(state.names.length, MAX_PLAYERS);
  const stages = stageCount(n, state.length, state.starterMode);
  const turns = stages * n + (state.starterMode === 'own' ? n : 0);
  const categories = [RANDOM_CATEGORY, ...phraseCategories, CUSTOM_CATEGORY];

  return (
    <>
      <h1>Налаштування</h1>

      <section className="card">
        <h2>Категорія фраз</h2>
        <div className="tp-categories">
          {categories.map((c) => {
            const disabled = c.id === CUSTOM_CATEGORY.id && !state.custom.length;
            return (
              <button
                key={c.id}
                disabled={disabled}
                aria-pressed={state.categoryId === c.id}
                className={`tp-category ${state.categoryId === c.id ? 'tp-on' : ''}`}
                onClick={() => set({ categoryId: c.id })}
              >
                <span aria-hidden="true">{c.emoji}</span> {c.name}
              </button>
            );
          })}
        </div>
        <details className="tp-custom">
          <summary>✍️ Мої фрази ({state.custom.length})</summary>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({ type: 'addCustom', text: phrase });
              setPhrase('');
            }}
          >
            <input
              placeholder="Наприклад: Кіт на скейтборді"
              maxLength={MAX_TEXT}
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
            />
            <button className="button-accent button-auto" disabled={!phrase.trim()}>
              Додати
            </button>
          </form>
          {state.custom.map((t) => (
            <span className="chip" key={t}>
              {t}
              <button
                type="button"
                aria-label={`Видалити ${t}`}
                onClick={() => dispatch({ type: 'removeCustom', text: t })}
              >
                ×
              </button>
            </span>
          ))}
        </details>
      </section>

      <section className="card">
        <Choice
          label="Початкова фраза"
          value={state.starterMode}
          options={[
            { value: 'random', label: '🎲 Різна для кожного' },
            { value: 'same', label: '🔁 Одна на всіх' },
            { value: 'own', label: '✍️ Пишемо самі' },
          ]}
          onChange={(starterMode) => set({ starterMode })}
        />
        <p className="muted">
          {state.starterMode === 'random' &&
            'Кожен ланцюжок починається з окремої випадкової фрази.'}
          {state.starterMode === 'same' &&
            'Усі ланцюжки стартують з однієї фрази — цікаво порівняти, куди їх занесе.'}
          {state.starterMode === 'own' && 'Спершу кожен таємно пише фразу для свого ланцюжка.'}
        </p>
        <Choice
          label="Режим"
          value={state.scoreMode}
          options={[
            { value: 'fun', label: '😄 Без балів' },
            { value: 'contest', label: '🏆 Змагання' },
          ]}
          onChange={(scoreMode) => set({ scoreMode })}
        />
        <Choice
          label="Раундів"
          value={state.rounds}
          options={range(1, 3)}
          onChange={(rounds) => set({ rounds })}
        />
        <Choice
          label="Довжина ланцюжка"
          value={state.length}
          options={[
            { value: 0, label: 'Через усіх' },
            { value: 4, label: '4 етапи' },
            { value: 6, label: '6 етапів' },
          ]}
          onChange={(length) => set({ length })}
        />
        <Choice
          label="Час на малювання"
          value={state.drawTimer}
          options={[
            { value: 60, label: '60 с' },
            { value: 90, label: '90 с' },
            { value: 120, label: '120 с' },
            { value: 0, label: '∞' },
          ]}
          onChange={(drawTimer) => set({ drawTimer })}
        />
        <Choice
          label="Час на відповідь"
          value={state.writeTimer}
          options={[
            { value: 30, label: '30 с' },
            { value: 60, label: '60 с' },
            { value: 90, label: '90 с' },
            { value: 0, label: '∞' },
          ]}
          onChange={(writeTimer) => set({ writeTimer })}
        />
      </section>

      <p className="muted">
        {n} {plural(n, ['гравець', 'гравці', 'гравців'])}: {turns}{' '}
        {plural(turns, ['хід', 'ходи', 'ходів'])} за раунд.
      </p>
      <div className="row">
        <button className="button-auto" onClick={() => dispatch({ type: 'toSetup' })}>
          ←
        </button>
        <SoundButton on={state.sound} onToggle={() => set({ sound: !state.sound })} />
        <button className="button-ok" onClick={() => dispatch({ type: 'start' })}>
          Почати гру
        </button>
      </div>
    </>
  );
}
