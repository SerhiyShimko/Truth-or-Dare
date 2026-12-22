import { initialState, reduce, type Action } from './reducer';
import type { State } from './types';

const rand = () => 0;
const run = (s: State, ...actions: Action[]) => actions.reduce((st, a) => reduce(st, a, rand), s);

function started(extra: Partial<State> = {}): State {
  const s = ['Аня', 'Богдан', 'Віра'].reduce(
    (st, name) => reduce(st, { type: 'addName', name }),
    initialState,
  );
  return run({ ...s, shuffleFacts: false, rounds: 1, ...extra }, { type: 'start' });
}

const write = (s: State, text: string | null) =>
  run(s, ...(s.revealed ? [] : [{ type: 'reveal' } as Action]), { type: 'submitFact', text });

function allWritten(): State {
  let s = started();
  for (const t of ['Факт Ані', 'Факт Богдана', 'Факт Віри']) s = write(s, t);
  return s;
}

test('факти зберігаються анонімно, а після кожного екран закривається', () => {
  let s = started();
  s = write(s, 'Факт Ані');
  expect(s.revealed).toBe(false); // одразу екран передачі
  s = write(write(s, 'Факт Богдана'), 'Факт Віри');
  expect(s.phase).toBe('show');
  expect(s.facts.map((f) => f.author)).toEqual([0, 1, 2]);
});

test('кілька фактів від гравця пишуться без передачі телефону', () => {
  let s = started({ perPlayer: 2 });
  s = write(s, 'Перший');
  expect(s.revealed).toBe(true);
  s = write(s, 'Другий');
  expect(s.revealed).toBe(false);
});

test('порожній факт не приймається, після вгадування змінити не можна', () => {
  const s = run(started(), { type: 'reveal' });
  expect(reduce(s, { type: 'submitFact', text: '   ' })).toBe(s);
  const guessing = run(allWritten(), { type: 'beginGuessing' });
  expect(reduce(guessing, { type: 'submitFact', text: 'Новий' })).toBe(guessing);
});

test('автор пропускає голос, решта голосує один раз; бали правильні', () => {
  let s = run(allWritten(), { type: 'beginGuessing' }); // факт Ані
  s = run(s, { type: 'reveal' });
  expect(reduce(s, { type: 'guess', guess: 1 })).toBe(s); // автор не голосує
  s = reduce(s, { type: 'pass' });
  s = run(s, { type: 'reveal' });
  expect(reduce(s, { type: 'guess', guess: 1 })).toBe(s); // себе обрати не можна
  s = reduce(s, { type: 'guess', guess: 0 }); // Богдан вгадав
  expect(reduce(s, { type: 'guess', guess: 0 })).toBe(s); // екран закрито — вдруге не можна
  s = run(s, { type: 'reveal' }, { type: 'guess', guess: 1 }); // Віра помилилась
  expect(s.phase).toBe('reveal');
  expect(s.players.map((p) => p.points)).toEqual([1, 2, 0]);
  expect(s.players.map((p) => [p.correct, p.wrong])).toEqual([
    [0, 0],
    [1, 0],
    [0, 1],
  ]);
});

test('пропуск факту і фінал після останнього факту', () => {
  let s = run(allWritten(), { type: 'beginGuessing' });
  s = reduce(s, { type: 'skipFact' });
  expect(s.phase).toBe('show');
  expect(s.factIndex).toBe(1);
  s = run(s, { type: 'skipFact' }, { type: 'skipFact' });
  expect(s.phase).toBe('end');
  expect(s.results.every((r) => r.skipped)).toBe(true);
});

test('якщо ніхто не написав факт — раунд пропускається', () => {
  let s = started({ rounds: 2 });
  s = write(write(write(s, null), null), null);
  expect(s.phase).toBe('write');
  expect(s.round).toBe(2);
  expect(s.message).toMatch(/пропущено/);
});
