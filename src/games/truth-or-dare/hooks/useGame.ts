import { useEffect, useState } from 'react';
import { packs } from '../packs';
import type { CardType, GameState, Player, Settings } from '../types';
import { drawCard } from '../utils/deck';
import { useRoster } from '../../../shared/roster/roster';
import { playSound } from '../../../shared/utils/sound';

const STORAGE_KEY = 'pravda-chy-diya';
const SWAPS = 3;

const initialState: GameState = {
  screen: 'setup',
  room: '',
  names: [],
  packIds: packs.map((pack) => pack.id),
  truthLimit: 5,
  maxMinuses: 3,
  sound: true,
  players: [],
  turn: 0,
  card: null,
  message: '',
  used: [],
  paused: false,
};

function load(): GameState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...initialState, ...JSON.parse(saved) } : initialState;
  } catch {
    return initialState;
  }
}

export function useGame() {
  const roster = useRoster();
  const [saved, setState] = useState<GameState>(load);
  // Імена гравців беремо зі спільного списку, щоб не вводити їх у кожній грі.
  const state: GameState = { ...saved, names: roster.names };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Сховище недоступне: гра не збережеться після оновлення.
    }
  }, [saved]);

  const patch = (changes: Partial<GameState>) => setState({ ...state, ...changes });
  const sound = (kind: Parameters<typeof playSound>[0]) => {
    if (state.sound) playSound(kind);
  };

  const player: Player | undefined = state.players[state.turn];
  const isOut = (p: Player) => p.minuses >= state.maxMinuses;
  const truthLocked = !!player && state.truthLimit > 0 && player.truthStreak >= state.truthLimit;

  const updateSettings = ({ names, ...changes }: Partial<Settings>) => {
    if (names) roster.set(names);
    if (Object.keys(changes).length) patch(changes);
  };

  const addName = (raw: string) => {
    roster.add(raw);
  };

  const start = () => {
    const players = state.names.map((name) => ({
      name,
      points: 0,
      done: 0,
      minuses: 0,
      swaps: SWAPS,
      truthStreak: 0,
    }));
    const turn = Math.floor(Math.random() * players.length);
    patch({
      screen: 'game',
      players,
      turn,
      card: null,
      paused: false,
      message: `Жереб: починає ${players[turn].name}.`,
    });
  };

  const pick = (type: CardType) => {
    if (type === 'truth' && truthLocked) return;
    sound('card');
    patch({ ...drawCard(type, state.packIds, state.used), message: '' });
  };

  const swap = () => {
    if (!state.card || !player?.swaps) return;
    sound('card');
    patch({
      ...drawCard(state.card.type, state.packIds, state.used),
      players: state.players.map((p, i) => (i === state.turn ? { ...p, swaps: p.swaps - 1 } : p)),
    });
  };

  const resolve = (done: boolean) => {
    if (!state.card || !player) return;
    const updated: Player = {
      ...player,
      points: player.points + (done ? 1 : 0),
      done: player.done + (done ? 1 : 0),
      minuses: player.minuses + (done ? 0 : 1),
      truthStreak: state.card.type === 'truth' ? player.truthStreak + 1 : 0,
    };
    const players = state.players.map((p, i) => (i === state.turn ? updated : p));
    const eliminated = isOut(updated);
    const message = eliminated ? `${updated.name} вибуває з гри! Мінусів: ${updated.minuses}.` : '';
    sound(done ? 'ok' : eliminated ? 'out' : 'bad');

    if (players.filter((p) => !isOut(p)).length < 2) {
      patch({ players, card: null, message, screen: 'end' });
      return;
    }

    let turn = state.turn;
    do turn = (turn + 1) % players.length;
    while (isOut(players[turn]));
    patch({ players, turn, card: null, message });
  };

  return {
    state,
    player,
    truthLocked,
    isOut,
    updateSettings,
    addName,
    start,
    pick,
    swap,
    resolve,
    togglePause: () => patch({ paused: !state.paused }),
    finish: () => patch({ screen: 'end', card: null, message: '' }),
    reset: () => patch({ screen: 'setup', players: [], card: null, message: '' }),
  };
}

export type Game = ReturnType<typeof useGame>;
