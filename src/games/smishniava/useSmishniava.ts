import { useEffect, useState } from 'react';
import { useRoster } from '../../shared/roster/roster';
import { playSound, type SoundKind } from '../../shared/utils/sound';
import { loadState, saveState } from '../../shared/utils/storage';
import { canStart, initialState, reduce, type Action } from './reducer';
import type { State } from './types';

const STORAGE_KEY = 'smishniava';

function load(): State {
  const saved = loadState<Partial<State>>(STORAGE_KEY, {});
  // Після оновлення сторінки чужа відповідь не має лишитися відкритою.
  return { ...initialState, ...saved, revealed: false };
}

function soundFor(prev: State, next: State): SoundKind | null {
  if (next.phase === 'results' && prev.phase !== 'results') {
    return next.result?.winners.length ? 'win' : 'bad';
  }
  if (next.phase === 'end' && prev.phase !== 'end') return 'win';
  if (next.phase === 'reveal' && prev.phase !== 'reveal') return 'reveal';
  if (next.phase === 'card' && next.sentence !== prev.sentence) return 'card';
  if (next.votes.length > prev.votes.length || next.answers.length > prev.answers.length) {
    return 'vote';
  }
  return null;
}

export function useSmishniava() {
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

  return { state, dispatch, canStart: canStart(state) };
}

export type Smishniava = ReturnType<typeof useSmishniava>;
