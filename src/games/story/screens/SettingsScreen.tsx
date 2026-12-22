import { plural } from '../../../shared/utils/plural';
import { Choice } from '../../../shared/components/Choice';
import { SoundButton } from '../../../shared/components/SoundButton';
import { RANDOM_CATEGORY, storyCategories } from '../starters';
import type { Settings } from '../types';
import type { StoryGame } from '../useStory';

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: from + i }));

export function SettingsScreen({ game }: { game: StoryGame }) {
  const { state, dispatch } = game;
  const set = (changes: Partial<Settings>) => dispatch({ type: 'settings', changes });
  const categories = [RANDOM_CATEGORY, ...storyCategories];
  const turns = state.names.length * state.perPlayer;

  return (
    <>
      <h1>Налаштування</h1>

      <section className="card">
        <h2>Категорія</h2>
        <div className="st-categories">
          {categories.map((c) => (
            <button
              key={c.id}
              aria-pressed={state.categoryId === c.id}
              className={`st-category ${state.categoryId === c.id ? 'st-picked' : ''}`}
              onClick={() => set({ categoryId: c.id })}
            >
              <span aria-hidden="true">{c.emoji}</span> {c.name}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <Choice
          label="Речень від кожного (довжина історії)"
          value={state.perPlayer}
          options={range(1, 5)}
          onChange={(perPlayer) => set({ perPlayer })}
        />
        <Choice
          label="Раундів (історій)"
          value={state.rounds}
          options={range(1, 10)}
          onChange={(rounds) => set({ rounds })}
        />
        <Choice
          label="Час на хід"
          value={state.timer}
          options={[
            { value: 30, label: '30 с' },
            { value: 60, label: '60 с' },
            { value: 90, label: '90 с' },
            { value: 0, label: '∞' },
          ]}
          onChange={(timer) => set({ timer })}
        />
        <Choice
          label="Порядок учасників"
          value={state.order}
          options={[
            { value: 'random', label: '🔀 Випадковий' },
            { value: 'fixed', label: '➡️ За списком' },
          ]}
          onChange={(order) => set({ order })}
        />
        <Choice
          label="Режим гри"
          value={state.view}
          options={[
            { value: 'open', label: '📖 Відкрита' },
            { value: 'blind', label: '🙈 Сліпа' },
          ]}
          onChange={(view) => set({ view })}
        />
        <p className="muted">
          {state.view === 'open'
            ? 'Кожен бачить усю історію від початку.'
            : 'Кожен бачить лише останнє речення. Повна історія відкриється наприкінці — буде абсурдно!'}
        </p>
      </section>

      <p className="muted">
        В одній історії буде {turns} {plural(turns, ['хід', 'ходи', 'ходів'])}. Першого гравця
        обирає жереб.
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
