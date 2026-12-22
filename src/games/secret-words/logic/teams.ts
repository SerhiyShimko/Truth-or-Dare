import { shuffle } from '../../../shared/utils/random';
import type { TeamDraft } from '../types';

export const MIN_TEAMS = 2;
export const MAX_TEAMS = 5;
export const MAX_TEAM_SIZE = 6;

export const TEAM_COLORS = ['#ff4f7b', '#3d8bfd', '#ffc857', '#2fbf84', '#a66bff'];
export const TEAM_EMOJI = ['🦊', '🐙', '🦄', '🐸', '🦁', '🐧', '🌶️', '🚀', '🍕', '👾', '🎩', '🦖'];

const NAMES = [
  'Тихі Шепотуни',
  'Нечесні Вуха',
  'Кабачкова Мафія',
  'Майстри Відмазок',
  'Ніхто Не Помітив',
  'Голубина Розвідка',
  'Слово за Слово',
  'Підозріло Спокійні',
  'Детективи з Дивану',
  'Ліга Підставних',
  'Бабусині Шпигуни',
  'Хитрі Пельмені',
];

export function defaultDrafts(rand: () => number = Math.random): TeamDraft[] {
  const names = shuffle(NAMES, rand);
  return TEAM_COLORS.map((color, i) => ({
    name: names[i],
    color,
    emoji: TEAM_EMOJI[i],
    captain: null,
  }));
}

// Рівномірно розподіляє гравців по командах випадковим чином.
export function autoAssign(names: string[], teams: number, rand: () => number = Math.random) {
  const assign: Record<string, number> = {};
  shuffle(names, rand).forEach((name, i) => (assign[name] = i % teams));
  return assign;
}

// Узгоджує розподіл зі списком гравців: нові потрапляють у найменшу команду.
export function reconcile(names: string[], assign: Record<string, number>, teams: number) {
  const result: Record<string, number> = {};
  const sizes = Array<number>(teams).fill(0);
  for (const name of names) {
    const t = assign[name];
    if (t !== undefined && t < teams) {
      result[name] = t;
      sizes[t]++;
    }
  }
  for (const name of names) {
    if (result[name] !== undefined) continue;
    const t = sizes.indexOf(Math.min(...sizes));
    result[name] = t;
    sizes[t]++;
  }
  return result;
}

export function members(names: string[], assign: Record<string, number>, team: number) {
  return names.filter((n) => assign[n] === team);
}

export function teamProblems(names: string[], assign: Record<string, number>, teams: number) {
  const problems: string[] = [];
  if (names.length < 2) problems.push('Потрібно щонайменше 2 гравці.');
  for (let t = 0; t < teams; t++) {
    const size = members(names, assign, t).length;
    if (size === 0) problems.push(`Команда ${t + 1} порожня.`);
    if (size > MAX_TEAM_SIZE) problems.push(`У команді ${t + 1} більше ${MAX_TEAM_SIZE} гравців.`);
  }
  return problems;
}
