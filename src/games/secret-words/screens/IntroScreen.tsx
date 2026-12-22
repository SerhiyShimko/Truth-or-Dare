import type { CSSProperties } from 'react';
import { ROUNDS } from '../logic/rounds';
import type { SecretWords } from '../useSecretWords';

// Представлення команд на старті шоу.
export function IntroScreen({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  return (
    <>
      <div className="sw-hero">
        <span className="sw-onair">● В ЕФІРІ</span>
        <h1 className="sw-title sw-title-small">Зустрічайте учасників!</h1>
      </div>
      <div className="sw-intro-teams">
        {state.teams.map((t, i) => (
          <section
            key={t.name}
            className="sw-intro-team"
            style={{ '--team': t.color, animationDelay: `${i * 0.25}s` } as CSSProperties}
          >
            <span className="sw-intro-emoji" aria-hidden="true">
              {t.emoji}
            </span>
            <h2>{t.name}</h2>
            <p>
              {t.players.map((p) => (
                <span key={p} className="sw-player">
                  {t.captain === p && '👑 '}
                  {p}
                </span>
              ))}
            </p>
          </section>
        ))}
      </div>
      <section className="card">
        <h2>Програма вечора</h2>
        <ol className="sw-program">
          {state.settings.rounds.map((r) => (
            <li key={r}>
              {ROUNDS[r].emoji} {ROUNDS[r].name}
              {ROUNDS[r].multiplier > 1 && <span className="sw-x2"> ×2</span>}
            </li>
          ))}
        </ol>
        <p className="muted">
          Сховане слово — бал виконавцю. Викрите — бал команді-детективу. Невжите слово — нуль усім.
        </p>
      </section>
      <button
        className="button-ok button-wide sw-big"
        onClick={() => dispatch({ type: 'beginShow' })}
      >
        🎬 Починаємо шоу!
      </button>
    </>
  );
}
