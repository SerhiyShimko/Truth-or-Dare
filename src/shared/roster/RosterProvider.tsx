import { useEffect, useState, type ReactNode } from 'react';
import { addPlayerName } from '../utils/players';
import { loadState, saveState } from '../utils/storage';
import { ROSTER_KEY, RosterContext } from './roster';

// Ключі збережених ігор: якщо спільного списку ще немає, беремо імена з першої гри, де вони є.
const LEGACY_KEYS = ['pravda-chy-diya', 'smishniava', 'story', 'who-said'];

function loadRoster(): string[] {
  const saved = loadState<string[] | null>(ROSTER_KEY, null);
  if (Array.isArray(saved)) return saved;
  for (const key of LEGACY_KEYS) {
    const names = loadState<{ names?: unknown } | null>(key, null)?.names;
    if (Array.isArray(names) && names.length) return names.filter((n) => typeof n === 'string');
  }
  return [];
}

export function RosterProvider({ children }: { children: ReactNode }) {
  const [names, setNames] = useState<string[]>(loadRoster);

  useEffect(() => {
    saveState(ROSTER_KEY, names);
  }, [names]);

  const roster = {
    names,
    add: (name: string) => setNames((current) => addPlayerName(current, name) ?? current),
    remove: (name: string) => setNames((current) => current.filter((n) => n !== name)),
    set: setNames,
  };

  return <RosterContext.Provider value={roster}>{children}</RosterContext.Provider>;
}
