import { useState, type CSSProperties } from 'react';
import { PromptCard } from '../../components/PromptCard';
import { ROUNDS } from '../../logic/rounds';
import { currentSegment } from '../../reducer';
import type { SecretWords } from '../../useSecretWords';

// Розкриття: слова з’являються по одному, потім підтверджуємо вжиті слова й спірні здогадки.
export function RevealStep({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const seg = currentSegment(state)!;
  const perf = state.performances[seg.perfs[state.sub]];
  const team = state.teams[perf.team];
  const guesses = state.guesses.filter((g) => g.perf === perf.id);
  const [shown, setShown] = useState(0);
  const all = shown >= perf.words.length;
  const mult = ROUNDS[perf.type].multiplier;

  return (
    <>
      <header className="sw-stage-head" style={{ '--team': team.color } as CSSProperties}>
        <span>🎉 Розкриття</span>
        <h1>
          {team.emoji} {team.name}
          {!ROUNDS[perf.type].team && ` · ${perf.performers[0]}`}
        </h1>
        {mult > 1 && <p className="sw-x2">Бали ×{mult}</p>}
      </header>
      <PromptCard perf={perf} teams={state.teams} />

      <section className="card">
        <h2>Секретні слова</h2>
        <ol className="sw-reveal-words">
          {perf.words.map((w, i) => {
            const by = guesses.filter((g) => g.matches.includes(i));
            return (
              <li key={w.text} className={i < shown ? 'sw-flip-in' : 'sw-flip-hidden'}>
                {i < shown ? (
                  <>
                    <span className="sw-reveal-word">{w.text}</span>
                    <span className="sw-reveal-by">
                      {!perf.used[i]
                        ? 'не вжито — 0'
                        : by.length
                          ? `🔎 викрили: ${by.map((g) => state.teams[g.team].emoji).join(' ')}`
                          : `🤫 сховано! +${mult} ${team.emoji}`}
                    </span>
                    {all && (
                      <label className="sw-used">
                        <input
                          type="checkbox"
                          checked={perf.used[i]}
                          disabled={perf.confirmed}
                          onChange={() => dispatch({ type: 'toggleUsed', index: i })}
                        />{' '}
                        прозвучало у виступі
                      </label>
                    )}
                  </>
                ) : (
                  <span className="sw-reveal-word">❓</span>
                )}
              </li>
            );
          })}
        </ol>
        {!all && (
          <button
            className="button-accent button-wide sw-big"
            onClick={() => setShown((x) => x + 1)}
          >
            🥁 Відкрити слово {shown + 1}
          </button>
        )}
      </section>

      {all && (
        <section className="card">
          <h2>Здогадки суперників</h2>
          <p className="muted">
            Зараховано точне слово або його форму. Спірне? Торкніться здогадки, щоб вирішити разом.
          </p>
          {guesses.map((g) => {
            const t = state.teams[g.team];
            return (
              <div
                key={g.team}
                className="sw-guess-row"
                style={{ '--team': t.color } as CSSProperties}
              >
                <b>
                  {t.emoji} {t.name}
                </b>
                <div className="sw-guess-chips">
                  {g.words.map((w, i) =>
                    w.trim() ? (
                      <button
                        key={i}
                        className={g.matches[i] !== null ? 'sw-chip-ok' : 'sw-chip-bad'}
                        aria-label={`Здогадка ${w}: ${g.matches[i] !== null ? `зараховано як ${perf.words[g.matches[i]!].text}` : 'не зараховано'}`}
                        onClick={() => {
                          const cur = g.matches[i];
                          const nextWord =
                            cur === null ? 0 : cur + 1 < perf.words.length ? cur + 1 : null;
                          dispatch({ type: 'setMatch', team: g.team, index: i, word: nextWord });
                        }}
                      >
                        {w} {g.matches[i] !== null ? `✓ ${perf.words[g.matches[i]!].text}` : '✗'}
                      </button>
                    ) : null,
                  )}
                  {!g.words.some((w) => w.trim()) && <span className="muted">без здогадок</span>}
                </div>
              </div>
            );
          })}
          <button
            className="button-ok button-wide sw-big"
            onClick={() => dispatch({ type: 'confirmPerf' })}
          >
            ✅ Підтвердити результат
          </button>
          <p className="muted">
            Після підтвердження результат змінює лише ведучий окремою корекцією.
          </p>
        </section>
      )}
    </>
  );
}
