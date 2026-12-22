import type { CSSProperties } from 'react';
import { HandoffScreen } from '../../../../shared/components/HandoffScreen';
import { PromptCard } from '../../components/PromptCard';
import { GENRES } from '../../content/songs';
import { ROUNDS } from '../../logic/rounds';
import { currentSegment, MAX_REPLACEMENTS } from '../../reducer';
import type { SecretWords } from '../../useSecretWords';

const LEVEL: Record<string, string> = {
  easy: 'легке',
  medium: 'середнє',
  hard: 'складне',
  absurd: 'абсурдне',
};

// Приватна картка виконавця: тема і три секретні слова.
export function PrivateStep({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const perf = state.performances[currentSegment(state)!.perfs[state.sub]];
  const team = state.teams[perf.team];
  const isTeam = ROUNDS[perf.type].team && perf.performers.length > 1;
  const who = isTeam ? `Команда «${team.name}»` : perf.performers[0];

  if (!state.revealed) {
    return (
      <HandoffScreen
        name={who}
        task={
          isTeam
            ? 'Подивіться разом свою тему й секретні слова'
            : 'Подивись свою тему й секретні слова'
        }
        button={isTeam ? `Ми — «${team.name}», показати` : undefined}
        onReveal={() => dispatch({ type: 'reveal' })}
      />
    );
  }

  return (
    <div className="sw-private" style={{ '--team': team.color } as CSSProperties}>
      <p className="sw-private-label">🔒 Тільки для: {who}</p>
      <PromptCard perf={perf} teams={state.teams} />
      {perf.prompt.type === 'song' && (
        <section className="card">
          <p className="muted">Жанр (можна змінити):</p>
          <div className="sw-genres">
            {GENRES.map((g) => (
              <button
                key={g.id}
                aria-pressed={perf.prompt.type === 'song' && perf.prompt.genre === g.id}
                className={
                  perf.prompt.type === 'song' && perf.prompt.genre === g.id ? 'sw-pack-on' : ''
                }
                onClick={() => dispatch({ type: 'setGenre', genre: g.id })}
              >
                {g.emoji} {g.name}
              </button>
            ))}
          </div>
        </section>
      )}
      <section className="sw-secret">
        <h2>🤫 Твої секретні слова</h2>
        <ol className="sw-secret-words">
          {perf.words.map((w, i) => (
            <li key={w.text} style={{ animationDelay: `${i * 0.2}s` }}>
              <span>
                <b>{w.text}</b>
                <small> · {LEVEL[w.level]}</small>
              </span>
              <button
                aria-label={`Замінити слово ${w.text}`}
                disabled={perf.replaced >= MAX_REPLACEMENTS}
                onClick={() => dispatch({ type: 'replaceWord', index: i })}
              >
                🔄
              </button>
            </li>
          ))}
        </ol>
        <p className="muted">
          Слово недоречне? Замініть його (залишилось замін: {MAX_REPLACEMENTS - perf.replaced}).
          Запам’ятайте слова — під час виступу їх не буде видно.
        </p>
      </section>
      <button className="button-ok button-wide sw-big" onClick={() => dispatch({ type: 'ready' })}>
        ✅ Я готовий(а) — сховати
      </button>
    </div>
  );
}
