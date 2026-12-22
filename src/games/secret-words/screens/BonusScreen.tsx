import { useState } from 'react';
import { TurnTimer } from '../../../shared/components/TurnTimer';
import { ScoreStrip } from '../components/ScoreStrip';
import type { SecretWords } from '../useSecretWords';

// Фінальний жартівливий конкурс: усі команди виконують завдання, компанія обирає найкращу (+2).
export function BonusScreen({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const [running, setRunning] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  return (
    <>
      <ScoreStrip state={state} />
      <section className="sw-round-intro">
        <span className="sw-round-emoji" aria-hidden="true">
          🎁
        </span>
        <h1>Фінальний бонус</h1>
        <p className="sw-round-tagline">{state.bonus?.prompt}</p>
      </section>
      <section className="card">
        <p>
          Кожна команда по черзі виконує завдання (до 30 секунд). Потім усі разом обирають найкращу
          — вона отримує +2.
        </p>
        {running ? (
          <TurnTimer seconds={30} sound={state.sound} onExpire={() => setRunning(false)} />
        ) : (
          <button onClick={() => setRunning(true)}>⏱ Таймер на 30 с</button>
        )}
        <div className="sw-packs">
          {state.teams.map((t, i) => (
            <button
              key={t.name}
              aria-pressed={pick === i}
              className={pick === i ? 'sw-pack-on' : ''}
              onClick={() => setPick(i)}
            >
              {t.emoji} {t.name}
            </button>
          ))}
        </div>
        <div className="row">
          <button onClick={() => dispatch({ type: 'bonusWinner', team: null })}>
            Без переможця
          </button>
          <button
            className="button-ok"
            disabled={pick === null}
            onClick={() => dispatch({ type: 'bonusWinner', team: pick })}
          >
            +2 переможцю
          </button>
        </div>
      </section>
    </>
  );
}
