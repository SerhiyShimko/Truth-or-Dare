import { ROUNDS } from '../logic/rounds';
import { promptTitle } from '../logic/prompts';
import type { State } from '../types';

// Історія підтверджених виступів. Непідтверджені слова сюди не потрапляють.
export function History({ state }: { state: State }) {
  const done = state.performances.filter((p) => p.confirmed);
  const manual = state.events.filter((e) => e.kind === 'manual' || e.kind === 'bonus');
  if (!done.length && !manual.length) return null;
  return (
    <details className="card sw-history">
      <summary>📜 Історія виступів ({done.length})</summary>
      <ol>
        {done.map((p) => {
          const team = state.teams[p.team];
          const guesses = state.guesses.filter((g) => g.perf === p.id);
          return (
            <li key={p.id}>
              <p>
                {ROUNDS[p.type].emoji}{' '}
                <b>
                  {team.emoji} {team.name}
                </b>
                {!ROUNDS[p.type].team && ` (${p.performers[0]})`} — {promptTitle(p.prompt)}
              </p>
              <p className="sw-history-words">
                {p.words.map((w, i) => {
                  const by = guesses
                    .filter((g) => g.matches.includes(i))
                    .map((g) => state.teams[g.team].emoji);
                  return (
                    <span
                      key={w.text}
                      className={
                        !p.used[i]
                          ? 'sw-word-unused'
                          : by.length
                            ? 'sw-word-caught'
                            : 'sw-word-safe'
                      }
                    >
                      {w.text}
                      {!p.used[i] ? ' (не вжито)' : by.length ? ` 🔎${by.join('')}` : ' 🤫'}
                    </span>
                  );
                })}
              </p>
              {guesses.map((g) => {
                const wrong = g.words.filter((w, i) => w.trim() && g.matches[i] === null);
                return wrong.length ? (
                  <p key={g.team} className="muted">
                    ✗ {state.teams[g.team].emoji}: {wrong.join(', ')}
                  </p>
                ) : null;
              })}
            </li>
          );
        })}
        {manual.map((e, i) => (
          <li key={`m${i}`}>
            {state.teams[e.team].emoji} {e.points > 0 ? '+' : ''}
            {e.points} — {e.reason}
          </li>
        ))}
      </ol>
    </details>
  );
}
