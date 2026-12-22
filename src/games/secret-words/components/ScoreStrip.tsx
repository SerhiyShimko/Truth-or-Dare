import type { CSSProperties } from 'react';
import { totals } from '../logic/stats';
import type { State } from '../types';

// Рахунок команд угорі публічних екранів.
export function ScoreStrip({ state }: { state: State }) {
  const scores = totals(state.teams.length, state.events);
  return (
    <ul className="sw-strip" aria-label="Рахунок">
      {state.teams.map((t, i) => (
        <li key={t.name} style={{ '--team': t.color } as CSSProperties}>
          <span aria-hidden="true">{t.emoji}</span>
          <span className="sw-strip-name">{t.name}</span>
          <b>{scores[i]}</b>
        </li>
      ))}
    </ul>
  );
}
