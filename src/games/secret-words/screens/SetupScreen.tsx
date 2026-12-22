import type { CSSProperties } from 'react';
import { Choice } from '../../../shared/components/Choice';
import { PlayerListEditor } from '../../../shared/components/PlayerListEditor';
import { MAX_TEAM_SIZE, MAX_TEAMS, MIN_TEAMS, members, teamProblems } from '../logic/teams';
import { effectiveAssign } from '../reducer';
import type { SecretWords } from '../useSecretWords';

export function SetupScreen({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const n = state.names.length;
  const assign = effectiveAssign(state);
  const problems = teamProblems(state.names, assign, state.teamCount);
  const soloPossible = n >= MIN_TEAMS && n <= MAX_TEAMS;
  const isSolo =
    soloPossible && state.teamCount === n && state.names.every((name, i) => assign[name] === i);

  return (
    <>
      <div className="sw-hero">
        <span className="sw-onair">● В ЕФІРІ</span>
        <h1 className="sw-title">Підставні слова</h1>
        <p className="sw-tagline">Сховай три слова у виступі. Знайди чужі.</p>
      </div>
      <p className="muted">
        Командне комедійне шоу: монологи, телемагазин, дебати, пісні й сценки. Кожен виступ має три
        секретні слова — сховайте їх так, щоб суперники не помітили.
      </p>

      <section className="card">
        <h2>👥 Гравці ({n})</h2>
        <PlayerListEditor
          names={state.names}
          onAdd={(name) => dispatch({ type: 'addName', name })}
          onRemove={(name) => dispatch({ type: 'removeName', name })}
        />
      </section>

      {n >= 2 && (
        <section className="card">
          <h2>🎪 Команди</h2>
          <Choice
            label="Кількість команд"
            value={state.teamCount}
            options={[2, 3, 4, 5].map((c) => ({ value: c, label: c }))}
            onChange={(count) => dispatch({ type: 'teamCount', count })}
          />
          <div className="row">
            <button onClick={() => dispatch({ type: 'shuffle' })}>🎲 Розподілити випадково</button>
            {soloPossible && (
              <button aria-pressed={isSolo} onClick={() => dispatch({ type: 'solo' })}>
                🙋 Кожен сам за себе
              </button>
            )}
          </div>
          <p className="muted">
            Торкніться імені, щоб перевести гравця в наступну команду. 👑 — капітан (вводить
            здогадки команди).
          </p>

          <div className="sw-team-grid">
            {state.drafts.slice(0, state.teamCount).map((d, t) => {
              const list = members(state.names, assign, t);
              return (
                <section
                  key={t}
                  className="sw-team-card"
                  style={{ '--team': d.color } as CSSProperties}
                >
                  <div className="sw-team-head">
                    <button
                      className="sw-team-emoji"
                      aria-label={`Змінити іконку команди ${t + 1}`}
                      onClick={() => dispatch({ type: 'cycleEmoji', index: t })}
                    >
                      {d.emoji}
                    </button>
                    <input
                      aria-label={`Назва команди ${t + 1}`}
                      value={d.name}
                      maxLength={28}
                      onChange={(e) =>
                        dispatch({ type: 'draft', index: t, patch: { name: e.target.value } })
                      }
                    />
                  </div>
                  <ul className="sw-members">
                    {list.map((name) => (
                      <li key={name}>
                        <button
                          className="sw-member"
                          onClick={() => dispatch({ type: 'move', name })}
                        >
                          {name}
                        </button>
                        <button
                          className={`sw-crown ${d.captain === name ? 'sw-crown-on' : ''}`}
                          aria-label={`Капітан: ${name}`}
                          aria-pressed={d.captain === name}
                          onClick={() =>
                            dispatch({
                              type: 'captain',
                              team: t,
                              name: d.captain === name ? null : name,
                            })
                          }
                        >
                          👑
                        </button>
                      </li>
                    ))}
                    {!list.length && <li className="muted">Порожньо</li>}
                  </ul>
                  <small className="muted">
                    {list.length}/{MAX_TEAM_SIZE}
                  </small>
                </section>
              );
            })}
          </div>
        </section>
      )}

      {problems.map((p) => (
        <p key={p} className="sw-warning">
          {p}
        </p>
      ))}
      <button
        className="button-ok button-wide"
        disabled={problems.length > 0}
        onClick={() => dispatch({ type: 'toSettings' })}
      >
        Далі: сценарій шоу →
      </button>
    </>
  );
}
