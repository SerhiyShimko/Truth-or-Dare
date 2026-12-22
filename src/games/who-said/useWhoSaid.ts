import { useEffect, useState } from 'react';
import { useRoster } from '../../shared/roster/roster';
import { playSound, type SoundKind } from '../../shared/utils/sound';
import { loadState, saveState } from '../../shared/utils/storage';
import { initialState, reduce, type Action } from './reducer';
import type { State } from './types';

const STORAGE_KEY = 'who-said';

function load(): State {
  const saved = loadState<Partial<State>>(STORAGE_KEY, {});
  // Після оновлення сторінки чужий екран не лишається відкритим.
  return { ...initialState, ...saved, revealed: false };
}

function soundFor(prev: State, next: State): SoundKind | null {
  if (next.phase === 'reveal' && prev.phase !== 'reveal') return 'stamp';
  if (next.phase === 'end' && prev.phase !== 'end') return 'win';
  if (next.phase === 'show' && (prev.phase !== 'show' || next.factIndex !== prev.factIndex)) {
    return 'reveal';
  }
  if (next.guesses.length > prev.guesses.length || next.facts.length > prev.facts.length) {
    return 'vote';
  }
  return null;
}

export function useWhoSaid() {
  const roster = useRoster();
  const [saved, setState] = useState<State>(load);
  // Імена гравців беремо зі спільного списку, щоб не вводити їх у кожній грі.
  const state: State = { ...saved, names: roster.names };

  useEffect(() => {
    saveState(STORAGE_KEY, saved);
  }, [saved]);

  const dispatch = (action: Action) => {
    if (action.type === 'addName') return roster.add(action.name);
    if (action.type === 'removeName') return roster.remove(action.name);
    const next = reduce(state, action);
    if (next === state) return;
    const sound = next.sound ? soundFor(state, next) : null;
    if (sound) playSound(sound);
    setState(next);
  };

  return { state, dispatch };
}

export type WhoSaid = ReturnType<typeof useWhoSaid>;
