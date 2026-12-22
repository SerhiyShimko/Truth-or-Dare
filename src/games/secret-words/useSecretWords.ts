import { useEffect, useState } from 'react';
import { useRoster } from '../../shared/roster/roster';
import { playSound, type SoundKind } from '../../shared/utils/sound';
import { loadState, saveState } from '../../shared/utils/storage';
import { defaultDurations } from './logic/rounds';
import { DEFAULT_SETTINGS, initialState, reduce, type Action } from './reducer';
import type { State } from './types';

export const STORAGE_KEY = 'secret-words';

function load(): State {
  const saved = loadState<Partial<State>>(STORAGE_KEY, {});
  // Після оновлення сторінки приватний екран не лишається відкритим.
  return {
    ...initialState,
    ...saved,
    settings: {
      ...DEFAULT_SETTINGS,
      ...saved.settings,
      durations: { ...defaultDurations(), ...saved.settings?.durations },
    },
    seen: saved.seen ?? initialState.seen,
    revealed: false,
  };
}

function soundFor(prev: State, next: State): SoundKind | null {
  if (next.phase === 'final' && prev.phase !== 'final') return 'win';
  if (next.phase === 'roundIntro' && prev.phase !== 'roundIntro') return 'stamp';
  if (next.step === 'stage' && prev.step !== 'stage') return 'card';
  if (next.step === 'reveal' && prev.step !== 'reveal') return 'reveal';
  if (next.events.length > prev.events.length) return 'ok';
  if (next.step === 'guess' && next.sub > prev.sub) return 'vote';
  return null;
}

export function useSecretWords() {
  const roster = useRoster();
  const [saved, setState] = useState<State>(load);
  // Імена беремо зі спільного списку, а під час матчу — зі складу команд.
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

export type SecretWords = ReturnType<typeof useSecretWords>;
