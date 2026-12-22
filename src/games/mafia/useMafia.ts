import { useEffect, useState } from 'react';
import { useRoster } from '../../shared/roster/roster';
import { playSound, type SoundKind } from '../../shared/utils/sound';
import { loadState, saveState } from '../../shared/utils/storage';
import { narration, speak } from './logic/narration';
import { DEFAULT_SETTINGS, initialState, reduce, type Action } from './reducer';
import type { State } from './types';

const STORAGE_KEY = 'mafia';

function load(): State {
  const saved = loadState<Partial<State>>(STORAGE_KEY, {});
  // Збереження старої версії гри (з іншими ролями) не підходить — починаємо заново.
  const valid = Array.isArray(saved.players) && saved.players.every((p) => 'token' in p);
  const base = valid ? saved : { names: saved.names, sound: saved.sound };
  // Після оновлення сторінки приватний екран не лишається відкритим.
  return {
    ...initialState,
    ...base,
    settings: { ...DEFAULT_SETTINGS, ...(valid ? saved.settings : {}) },
    revealed: false,
    secret: valid && saved.secret ? { ...saved.secret, revealed: false } : null,
  };
}

function soundFor(prev: State, next: State): SoundKind | null {
  if (next.phase === 'end' && prev.phase !== 'end') return 'win';
  if (next.phase === 'night' && prev.phase !== 'night') return 'stamp';
  if (next.phase === 'morning' && prev.phase !== 'morning') return 'reveal';
  const head = next.queue[0];
  if (head && head !== prev.queue[0]) {
    if (head.stage === 'revealed') return 'out';
    if (head.stage === 'saved') return 'ok';
  }
  if (next.nightStep === 'agentResult' && prev.nightStep !== 'agentResult') return 'card';
  return null;
}

export function useMafia() {
  const roster = useRoster();
  const [saved, setState] = useState<State>(load);
  // Імена гравців беремо зі спільного списку, щоб не вводити їх у кожній грі.
  const state: State = saved.players.length
    ? { ...saved, names: saved.players.map((p) => p.name) }
    : { ...saved, names: roster.names };

  useEffect(() => {
    saveState(STORAGE_KEY, saved);
  }, [saved]);

  const line = narration(saved);
  const voice = saved.settings.voice && saved.sound;
  useEffect(() => {
    if (line && voice) speak(line);
  }, [line, voice]);

  const dispatch = (action: Action) => {
    if (action.type === 'addName') return roster.add(action.name);
    if (action.type === 'removeName') return roster.remove(action.name);
    const base: State = action.type === 'restart' ? { ...state, names: roster.names } : state;
    const next = reduce(base, action);
    if (next === base) return;
    const sound = next.sound ? soundFor(state, next) : null;
    if (sound) playSound(sound);
    setState(next);
  };

  return { state, dispatch, line, repeat: () => line && speak(line) };
}

export type Mafia = ReturnType<typeof useMafia>;
