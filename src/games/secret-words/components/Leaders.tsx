import type { CSSProperties } from 'react';
import { ROUNDS } from '../logic/rounds';
import { leaderboard } from '../logic/stats';
import type { State } from '../types';

const MEDALS = ['🥇', '🥈', '🥉'];

// Таблиця лідерів: загальні бали, бали за раунди, сховані й викриті слова.
export function Leaders({ state, gains }: { state: State; gains?: number[] }) {
  const rows = leaderboard(state).sort((a, b) => b.total - a.total);
  const rounds = state.settings.rounds;
  return (
    <section className="card sw-leaders">
      <h2>🏆 Таблиця лідерів</h2>
      <ol>
        {rows.map((r, place) => {
          const t = state.teams[r.team];
          const gain = gains?.[r.team] ?? 0;
          return (
            <li
              key={t.name}
              style={{ '--team': t.color, animationDelay: `${place * 0.08}s` } as CSSProperties}
            >
              <span className="sw-place">{MEDALS[place] ?? place + 1}</span>
              <span className="sw-leader-name">
                {t.emoji} <b>{t.name}</b>
                <small className="muted">
                  {' '}
                  · 🤫 сховано {r.hidden} · 🔎 викрито {r.detected} · 💥 їхніх викрили{' '}
                  {r.exposedByOthers}
                </small>
              </span>
              {gain !== 0 && (
                <span className={`sw-gain ${gain < 0 ? 'sw-gain-minus' : ''}`}>
                  {gain > 0 ? '+' : ''}
                  {gain}
                </span>
              )}
              <span className="sw-points">{r.total}</span>
            </li>
          );
        })}
      </ol>
      {state.roundIndex > 0 || state.phase !== 'roundIntro' ? (
        <div className="sw-table-wrap">
          <table className="sw-round-table">
            <thead>
              <tr>
                <th>Команда</th>
                {rounds.map((r, i) => (
                  <th key={r} title={ROUNDS[r].name}>
                    {ROUNDS[r].emoji}
                    <span className="sr-only"> раунд {i + 1}</span>
                  </th>
                ))}
                <th>Σ</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard(state).map((r) => (
                <tr key={r.team}>
                  <td>{state.teams[r.team].emoji}</td>
                  {r.perRound.map((p, i) => (
                    <td key={i}>{i <= state.roundIndex || state.phase === 'final' ? p : '—'}</td>
                  ))}
                  <td>
                    <b>{r.total}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
