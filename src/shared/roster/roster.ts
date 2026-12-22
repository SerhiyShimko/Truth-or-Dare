import { createContext, useContext } from 'react';

// Спільний список гравців для всіх ігор: вводиться один раз і зберігається.
export interface Roster {
  names: string[];
  add: (name: string) => void;
  remove: (name: string) => void;
  set: (names: string[]) => void;
}

export const ROSTER_KEY = 'players';

export const RosterContext = createContext<Roster | null>(null);

export function useRoster(): Roster {
  const roster = useContext(RosterContext);
  if (!roster) throw new Error('useRoster потрібно використовувати всередині RosterProvider');
  return roster;
}
