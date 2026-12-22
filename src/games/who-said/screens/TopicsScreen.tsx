import { Choice } from '../../../shared/components/Choice';
import { SoundButton } from '../../../shared/components/SoundButton';
import { NO_TOPIC, RANDOM_TOPIC, topics } from '../topics';
import type { Settings } from '../types';
import type { WhoSaid } from '../useWhoSaid';

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: from + i }));

export function TopicsScreen({ game }: { game: WhoSaid }) {
  const { state, dispatch } = game;
  const set = (changes: Partial<Settings>) => dispatch({ type: 'settings', changes });
  const options = [RANDOM_TOPIC, ...topics, NO_TOPIC];

  return (
    <>
      <h1>Теми справ</h1>
      <section className="card">
        <div className="ws-topics">
          {options.map((t) => (
            <button
              key={t.id}
              aria-pressed={state.topicId === t.id}
              className={`ws-topic ${state.topicId === t.id ? 'ws-picked' : ''}`}
              onClick={() => set({ topicId: t.id })}
            >
              <span aria-hidden="true">{t.emoji}</span> {t.name}
            </button>
          ))}
        </div>
        {state.topicId === RANDOM_TOPIC.id && (
          <p className="muted">Кожен факт отримає випадкову тему з підказкою.</p>
        )}
      </section>

      <section className="card">
        <Choice
          label="Фактів від кожного"
          value={state.perPlayer}
          options={range(1, 5)}
          onChange={(perPlayer) => set({ perPlayer })}
        />
        <Choice
          label="Раундів"
          value={state.rounds}
          options={range(1, 5)}
          onChange={(rounds) => set({ rounds })}
        />
        <Choice
          label="Час на факт"
          value={state.writeTimer}
          options={[
            { value: 30, label: '30 с' },
            { value: 60, label: '60 с' },
            { value: 90, label: '90 с' },
            { value: 0, label: '∞' },
          ]}
          onChange={(writeTimer) => set({ writeTimer })}
        />
        <Choice
          label="Час на вгадування"
          value={state.guessTimer}
          options={[
            { value: 15, label: '15 с' },
            { value: 30, label: '30 с' },
            { value: 60, label: '60 с' },
          ]}
          onChange={(guessTimer) => set({ guessTimer })}
        />
        <Choice
          label="Порядок показу фактів"
          value={state.shuffleFacts ? 'shuffle' : 'written'}
          options={[
            { value: 'shuffle', label: '🔀 Випадковий' },
            { value: 'written', label: '📝 Як писали' },
          ]}
          onChange={(v) => set({ shuffleFacts: v === 'shuffle' })}
        />
        {!state.shuffleFacts && (
          <p className="muted">⚠️ У порядку написання авторів легше вирахувати.</p>
        )}
      </section>

      <div className="row">
        <button className="button-auto" onClick={() => dispatch({ type: 'toSetup' })}>
          ←
        </button>
        <SoundButton on={state.sound} onToggle={() => set({ sound: !state.sound })} />
        <button className="button-ok" onClick={() => dispatch({ type: 'start' })}>
          Відкрити справи
        </button>
      </div>
    </>
  );
}
