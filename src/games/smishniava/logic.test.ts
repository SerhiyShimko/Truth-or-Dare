import { buildPool, countBlanks, drawSentence, splitSentence, tally, winnersOf } from './logic';
import { categories } from './sentences';

test('кожне речення в базі має пропуск', () => {
  for (const c of categories) {
    for (const s of c.sentences) expect(s, `${c.id}: ${s}`).toMatch(/_{3,}/);
  }
});

test('розбиває речення на частини між пропусками', () => {
  expect(splitSentence('Мер — це ___.')).toEqual(['Мер — це ', '.']);
  expect(countBlanks('Вона — ___, він — ___.')).toBe(2);
});

test('нічия: перемагають усі відповіді з максимумом голосів', () => {
  expect(winnersOf(tally(3, [0, 1, null]))).toEqual([0, 1]);
  expect(winnersOf(tally(3, [2, 2, 0]))).toEqual([2]);
  expect(winnersOf(tally(2, [null, null]))).toEqual([]);
});

test('не повторює речення, доки є непоказані', () => {
  const pool = buildPool(['absurd'], []);
  let used: string[] = [];
  for (let i = 0; i < pool.length; i++) ({ used } = drawSentence(pool, used, Math.random)!);
  expect(new Set(used).size).toBe(pool.length);
  expect(drawSentence(pool, used, Math.random)).not.toBeNull();
});

test('власні речення додаються, лише якщо обрано категорію «Мої»', () => {
  expect(buildPool([], ['Я ___.'])).toHaveLength(0);
  expect(buildPool(['custom'], ['Я ___.'])).toHaveLength(1);
});
