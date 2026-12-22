import { useState, type CSSProperties } from 'react';
import { Confetti } from '../../../shared/components/Confetti';
import { History } from '../components/History';
import { HostAdjust } from '../components/HostAdjust';
import { Leaders } from '../components/Leaders';
import { bestDetectives, bestPerformers, leaderboard, playerPoints, winners } from '../logic/stats';
import type { SecretWords } from '../useSecretWords';

export function FinalScreen({ game, onExit }: { game: SecretWords; onExit: () => void }) {
  const { state, dispatch } = game;
  const rows = leaderboard(state);
  const top = winners(rows);
  const performer = bestPerformers(state.events);
  const detective = bestDetectives(rows);
  const personal = playerPoints(state.events);
  const [to, setTo] = useState<number | null>(null);

  return (
    <>
      <Confetti />
      <section className="sw-final">
        <span className="sw-onair">● ФІНАЛ</span>
        <p className="muted">{top.length > 1 ? 'Нічия! Перемогу ділять' : 'Перемогу здобуває'}</p>
        {top.map((t) => (
          <h1 key={t} style={{ '--team': state.teams[t].color } as CSSProperties}>
            {state.teams[t].emoji} {state.teams[t].name}
          </h1>
        ))}
        <p className="sw-final-points">{rows[top[0]]?.total ?? 0} балів</p>
      </section>

      <section className="card sw-awards">
        <h2>🏅 Нагороди</h2>
        <p>
          🎭 Найкращий виконавець:{' '}
          {performer.names.length ? (
            <b>
              {performer.names.join(', ')} ({performer.points})
            </b>
          ) : (
            <span className="muted">ніхто не сховав жодного слова</span>
          )}
        </p>
        <p>
          🔎 Найкращий детектив:{' '}
          {detective.teams.length ? (
            <b>
              {detective.teams
                .map((t) => `${state.teams[t].emoji} ${state.teams[t].name}`)
                .join(', ')}{' '}
              ({detective.count})
            </b>
          ) : (
            <span className="muted">жодного викритого слова</span>
          )}
        </p>
      </section>

      <Leaders state={state} />

      <section className="card">
        <h2>👤 Особисті бали</h2>
        <ul className="sw-personal">
          {state.teams.flatMap((t) =>
            t.players.map((p) => (
              <li key={p} style={{ '--team': t.color } as CSSProperties}>
                {t.emoji} {p} <b>{personal.get(p) ?? 0}</b>
              </li>
            )),
          )}
        </ul>
      </section>

      {state.challenge && top.length === 1 && (
        <section className="card sw-challenge">
          <h2>🎯 Подарунок від переможців</h2>
          {state.challenge.text ? (
            <p>
              {state.teams[top[0]].emoji} дарує команді {state.teams[state.challenge.to!].emoji}{' '}
              <b>{state.teams[state.challenge.to!].name}</b> випробування: «{state.challenge.text}»
            </p>
          ) : (
            <>
              <p className="muted">
                Переможці обирають команду і безпечне кумедне випробування (необов’язково).
              </p>
              <div className="sw-packs">
                {state.teams.map((t, i) =>
                  i === top[0] ? null : (
                    <button
                      key={t.name}
                      aria-pressed={to === i}
                      className={to === i ? 'sw-pack-on' : ''}
                      onClick={() => setTo(i)}
                    >
                      {t.emoji} {t.name}
                    </button>
                  ),
                )}
              </div>
              {to !== null && (
                <ul className="sw-challenge-options">
                  {state.challenge.options.map((text) => (
                    <li key={text}>
                      <button onClick={() => dispatch({ type: 'challenge', to, text })}>
                        {text}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      )}

      <History state={state} />
      <HostAdjust game={game} />

      <button
        className="button-ok button-wide sw-big"
        onClick={() => dispatch({ type: 'restart' })}
      >
        🔁 Реванш тими самими командами
      </button>
      <div className="row">
        <button onClick={() => dispatch({ type: 'reset' })}>⚙️ Змінити команди й сценарій</button>
        <button onClick={onExit}>🏠 До меню</button>
      </div>
    </>
  );
}
