import { initialState, reduce, type Action } from './reducer';
import type { State } from './types';

const rand = () => 0; // фіксований порядок починається з першого гравця

const run = (s: State, ...actions: Action[]) => actions.reduce((st, a) => reduce(st, a, rand), s);

function started(names = ['Аня', 'Богдан', 'Віра'], extra: Partial<State> = {}): State {
  const s = names.reduce((st, name) => reduce(st, { type: 'addName', name }), initialState);
  return run({ ...s, order: 'fixed', perPlayer: 1, rounds: 2, ...extra }, { type: 'start' });
}

const write = (s: State, text: string | null) =>
  run(s, { type: 'reveal' }, { type: 'submitLine', text });

const vote = (s: State, line: number | null) => run(s, { type: 'reveal' }, { type: 'vote', line });

function writtenStory(): State {
  let s = run(started(), { type: 'beginStory' });
  s = write(s, 'Аня пише.'); // рядок 1
  s = write(s, 'Богдан пише.'); // рядок 2
  s = write(s, 'Віра пише.'); // рядок 3
  return s;
}

test('потрібно щонайменше двоє учасників', () => {
  expect(started(['Аня']).phase).toBe('setup');
});

test('історія зберігає всі речення та авторів між ходами', () => {
  const s = writtenStory();
  expect(s.phase).toBe('story');
  expect(s.story!.lines.map((l) => l.author)).toEqual([null, 0, 1, 2]);
});

test('кілька речень за хід або порожній текст не приймаються', () => {
  const s = run(started(), { type: 'beginStory' }, { type: 'reveal' });
  expect(reduce(s, { type: 'submitLine', text: 'Раз. Два.' })).toBe(s);
  expect(reduce(s, { type: 'submitLine', text: '   ' })).toBe(s);
});

test('голосування: 3 бали автору найпопулярнішого речення', () => {
  let s = run(writtenStory(), { type: 'beginVoting' });
  s = vote(s, 3); // Аня → Віра
  s = vote(s, 3); // Богдан → Віра
  s = vote(s, 1); // Віра → Аня
  expect(s.phase).toBe('results');
  expect(s.story!.winners).toEqual([3]);
  expect(s.players.map((p) => p.points)).toEqual([0, 0, 3]);
  expect(s.stories).toHaveLength(1);
});

test('нічия: усі автори з максимумом голосів отримують по 3 бали', () => {
  let s = run(writtenStory(), { type: 'beginVoting' });
  s = vote(s, 2);
  s = vote(s, 1);
  s = vote(s, null);
  expect(s.players.map((p) => p.points)).toEqual([3, 3, 0]);
});

test('не можна голосувати за себе, за початок чи двічі', () => {
  const s = run(writtenStory(), { type: 'beginVoting' }, { type: 'reveal' });
  expect(reduce(s, { type: 'vote', line: 1 })).toBe(s); // власне речення Ані
  expect(reduce(s, { type: 'vote', line: 0 })).toBe(s); // початок історії
  const after = reduce(s, { type: 'vote', line: 2 });
  expect(reduce(after, { type: 'vote', line: 3 })).toBe(after); // екран закрито, повторно не можна
});

test('пропуск ходу, таймаут і дострокове завершення історії', () => {
  let s = run(started(), { type: 'beginStory' });
  s = write(s, null);
  s = run(s, { type: 'reveal' }, { type: 'submitLine', text: null, timedOut: true });
  expect(s.message).toMatch(/Час вийшов/);
  expect(s.turn).toBe(2);
  s = reduce(s, { type: 'finishStory' });
  // Жодного речення — раунд пропущено.
  expect(s.phase).toBe('start');
  expect(s.round).toBe(2);
});

test('завершення гри зберігає незакінчену історію', () => {
  let s = run(started(), { type: 'beginStory' });
  s = write(s, 'Аня пише.');
  s = reduce(s, { type: 'finishGame' });
  expect(s.phase).toBe('end');
  expect(s.stories).toHaveLength(1);
  expect(s.stories[0].voted).toBe(false);
});

test('після останнього раунду — фінал', () => {
  let s = run(writtenStory(), { type: 'beginVoting' });
  s = vote(vote(vote(s, 2), 1), 1);
  s = run(s, { type: 'nextRound' }, { type: 'beginStory' });
  s = write(write(write(s, 'Один.'), 'Два.'), 'Три.');
  s = run(s, { type: 'beginVoting' });
  s = vote(vote(vote(s, 2), 1), 1);
  s = reduce(s, { type: 'nextRound' });
  expect(s.phase).toBe('end');
  expect(s.stories).toHaveLength(2);
});
