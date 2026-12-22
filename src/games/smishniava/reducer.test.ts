import { initialState, reduce, type Action } from './reducer';
import type { State } from './types';

const rand = () => 0; // передбачуваний вибір речення й порядок відповідей

const run = (state: State, ...actions: Action[]) =>
  actions.reduce((s, a) => reduce(s, a, rand), state);

function startedGame(names = ['Аня', 'Богдан', 'Віра']): State {
  const setup = names.reduce((s, name) => reduce(s, { type: 'addName', name }), initialState);
  return run({ ...setup, categoryIds: ['custom'], custom: ['Мер — це ___.'] }, { type: 'start' });
}

function writeAll(state: State, answers: (string | null)[]): State {
  let s = reduce(state, { type: 'beginWriting' });
  for (const a of answers)
    s = run(s, { type: 'reveal' }, { type: 'submitAnswer', parts: a ? [a] : null });
  return s;
}

const authorOf = (s: State, text: string) => s.answers.findIndex((a) => a.parts[0] === text);

test('потрібно щонайменше троє гравців', () => {
  const s = startedGame(['Аня', 'Богдан']);
  expect(s.phase).toBe('setup');
});

test('повний раунд: відповіді, голосування, бал переможцю', () => {
  let s = writeAll(startedGame(), ['динозавр', 'кіт', 'пиріжок']);
  expect(s.phase).toBe('reveal');
  s = reduce(s, { type: 'beginVoting' });

  const dino = authorOf(s, 'динозавр');
  const cat = authorOf(s, 'кіт');
  // Аня (0) і Віра (2) голосують за «кіт», Богдан (1) — за «динозавр».
  s = run(s, { type: 'reveal' }, { type: 'vote', answer: cat });
  s = run(s, { type: 'reveal' }, { type: 'vote', answer: dino });
  s = run(s, { type: 'reveal' }, { type: 'vote', answer: cat });

  expect(s.phase).toBe('results');
  expect(s.result?.winners).toEqual([cat]);
  expect(s.players.map((p) => p.points)).toEqual([0, 1, 0]);
});

test('за власну відповідь голосувати не можна', () => {
  let s = writeAll(startedGame(), ['динозавр', 'кіт', 'пиріжок']);
  s = run(s, { type: 'beginVoting' }, { type: 'reveal' });
  const own = authorOf(s, 'динозавр'); // відповідь Ані, яка голосує першою
  expect(reduce(s, { type: 'vote', answer: own })).toBe(s);
});

test('нічия: бал отримують усі, хто поділив перше місце', () => {
  let s = writeAll(startedGame(), ['динозавр', 'кіт', 'пиріжок']);
  s = reduce(s, { type: 'beginVoting' });
  s = run(s, { type: 'reveal' }, { type: 'vote', answer: authorOf(s, 'кіт') });
  s = run(s, { type: 'reveal' }, { type: 'vote', answer: authorOf(s, 'динозавр') });
  s = run(s, { type: 'reveal' }, { type: 'vote', answer: null });
  expect(s.players.map((p) => p.points)).toEqual([1, 1, 0]);
});

test('якщо відповідей менше двох, раунд пропускається', () => {
  const s = writeAll(startedGame(), ['динозавр', null, null]);
  expect(s.phase).toBe('card');
  expect(s.round).toBe(2);
  expect(s.message).toMatch(/пропущено/);
});

test('пропуск раунду та завершення після останнього раунду', () => {
  let s = { ...startedGame(), rounds: 2 };
  s = reduce(s, { type: 'skipRound' });
  expect(s.round).toBe(2);
  s = reduce(s, { type: 'skipRound' });
  expect(s.phase).toBe('end');
});

test('власне речення має містити пропуск і не повторюватися', () => {
  let s = reduce(initialState, { type: 'addCustom', text: 'Без пропуску' });
  expect(s.custom).toEqual([]);
  s = run(s, { type: 'addCustom', text: '  Я   ___. ' }, { type: 'addCustom', text: 'Я ___.' });
  expect(s.custom).toEqual(['Я ___.']);
});
