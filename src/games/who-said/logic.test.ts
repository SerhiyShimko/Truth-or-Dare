import { bestKnown, buildSlots, hardestFact, scoreFact } from './logic';
import type { Fact, FactResult } from './types';

const fact: Fact = { id: 'f', author: 0, text: 'Я вмію жонглювати', topicId: 'skills' };

test('бали: +2 за вгадування, автору +1 за кожну помилку', () => {
  const r = scoreFact(
    fact,
    [
      { voter: 0, guess: null, pass: true },
      { voter: 1, guess: 0 },
      { voter: 2, guess: 1 },
      { voter: 3, guess: null },
    ],
    4,
  );
  expect(r.points).toEqual([1, 2, 0, 0]);
  expect(r.correct).toEqual([1]);
  expect(r.wrong).toEqual([2]);
});

test('ніхто не вгадав: автор отримує ще +2 бонусу', () => {
  const r = scoreFact(
    fact,
    [
      { voter: 1, guess: 2 },
      { voter: 2, guess: 1 },
    ],
    3,
  );
  expect(r.points).toEqual([4, 0, 0]);
});

test('кожен гравець пише свою кількість фактів', () => {
  const slots = buildSlots(3, 2, 'random', Math.random);
  expect(slots.map((s) => s.player)).toEqual([0, 0, 1, 1, 2, 2]);
});

test('статистика: найскладніший факт і кого найкраще знають', () => {
  const make = (author: number, correct: number[], wrong: number[]): FactResult => ({
    round: 1,
    fact: { ...fact, id: String(author), author },
    guesses: [],
    correct,
    wrong,
    points: [],
    skipped: false,
  });
  const results = [make(0, [1, 2], []), make(1, [], [0, 2]), make(2, [0], [1])];
  expect(hardestFact(results)?.fact.author).toBe(1);
  expect(bestKnown(results, 3)).toEqual({ player: 0, ratio: 1 });
});
