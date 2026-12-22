import type { CSSProperties } from 'react';
import type { Team } from '../types';

export function TeamBadge({ team, small = false }: { team: Team; small?: boolean }) {
  return (
    <span
      className={`sw-badge ${small ? 'sw-badge-small' : ''}`}
      style={{ '--team': team.color } as CSSProperties}
    >
      <span aria-hidden="true">{team.emoji}</span> {team.name}
    </span>
  );
}
