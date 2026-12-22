import { useEffect, useState } from 'react';
import { useRoster } from '../../shared/roster/roster';
import { playSound, type SoundKind } from '../../shared/utils/sound';
import { loadState, saveState } from '../../shared/utils/storage';
import { initialState, reduce, type Action } from './reducer';
import type { State } from './types';

const STORAGE_KEY = 'telephone';

function load(): State {
  const saved = loadState<Partial<State>>(STORAGE_KEY, {});
  // Після оновлення сторінки спершу знову екран передачі телефону.
  return { ...initialState, ...saved, revealed: false };
}

function soundFor(prev: State, next: State, action: Action): SoundKind | null {
  if (next.phase === 'results' && prev.phase !== 'results') return 'win';
  if (next.phase === 'reveal' && prev.phase !== 'reveal') return 'reveal';
  if (next.phase === 'end' && prev.phase !== 'end') return 'win';
  if (next.phase === 'starter' && prev.phase !== 'starter') return 'card';
  if (action.type === 'revealNext' || action.type === 'nextChain') return 'reveal';
  if (action.type === 'submitText' || action.type === 'submitDrawing' || action.type === 'vote')
    return 'vote';
  return null;
}

export function useTelephone() {
  const roster = useRoster();
  const [saved, setState] = useState<State>(load);
  const [storageFull, setStorageFull] = useState(false);
  // Імена гравців беремо зі спільного списку.
  const state: State = { ...saved, names: roster.names };

  useEffect(() => {
    if (saveState(STORAGE_KEY, saved)) return setStorageFull(false);
    // Не вмістилося: лишаємо поточний раунд, а старі раунди не зберігаємо.
    const trimmed = { ...saved, history: saved.history.slice(-1) };
    setStorageFull(!saveState(STORAGE_KEY, trimmed) || saved.history.length > 1);
  }, [saved]);

  const dispatch = (action: Action) => {
    const next = reduce(state, action);
    if (next === state) return;
    const sound = next.sound && action.type !== 'saveDraft' ? soundFor(state, next, action) : null;
    if (sound) playSound(sound);
    setState(next);
  };

  return { state, dispatch, storageFull };
}

export type Telephone = ReturnType<typeof useTelephone>;
