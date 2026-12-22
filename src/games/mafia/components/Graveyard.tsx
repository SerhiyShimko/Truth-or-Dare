import { tokenInfo } from '../data/tokens';
import type { DeathCause, State } from '../types';

const CAUSE: Record<DeathCause, string> = {
  mafia: 'уночі',
  vote: 'голосування',
  corner: 'постріл з-за рогу',
  lastShot: 'останній постріл',
  exposed: 'викритий Агент',
};

// Вибулі гравці. За правилами їхні жетони відкриті для всіх.
export function Graveyard({ state }: { state: State }) {
  const kids = state.settings.version === 'kids';
  const dead = state.players.filter((p) => !p.alive);
  if (!dead.length) return null;
  return (
    <section className="card mf-grave">
      <h2>🪦 Вибули ({dead.length})</h2>
      <p className="muted">Вибулі мовчать і не підказують.</p>
      <ul>
        {dead.map((p) => {
          const t = tokenInfo(p.token, kids);
          return (
            <li key={p.name}>
              <b>{p.name}</b> — {t.emoji} {t.name}
              {p.card === 'gang' && ' · 🐍 Нова банда'}
              <span className="muted">
                {' '}
                · раунд {p.death?.round}, {p.death && CAUSE[p.death.cause]}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
