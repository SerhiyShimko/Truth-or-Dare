import { buildQueue, checkLine, drawStarter } from './logic';
import { storyCategories } from './starters';

test('приймає одне речення і відхиляє порожнє, задовге чи кілька речень', () => {
  expect(checkLine('  Він   сів на кота.  ')).toEqual({ ok: true, text: 'Він сів на кота.' });
  expect(checkLine('А потім… все стало дивно!').ok).toBe(true);
  expect(checkLine('Він крикнув «Ой!» і втік.').ok).toBe(true);
  expect(checkLine('   ').ok).toBe(false);
  expect(checkLine('Я пішов. Потім повернувся.').ok).toBe(false);
  expect(checkLine('Що? Ніхто не знав!').ok).toBe(false);
  expect(checkLine('а'.repeat(201)).ok).toBe(false);
});

test('черга: кожен ходить потрібну кількість разів', () => {
  for (const order of ['random', 'fixed'] as const) {
    const queue = buildQueue(4, 3, order, Math.random);
    expect(queue).toHaveLength(12);
    for (let p = 0; p < 4; p++) expect(queue.filter((x) => x === p)).toHaveLength(3);
  }
});

test('фіксований порядок іде за списком від випадкового першого', () => {
  expect(buildQueue(4, 1, 'fixed', () => 0.5)).toEqual([2, 3, 0, 1]);
});

test('початки історій не повторюються, доки є нові', () => {
  const category = storyCategories[0];
  let used: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < category.starters.length; i++) {
    const r = drawStarter(category, used, Math.random);
    used = r.used;
    seen.add(r.text);
  }
  expect(seen.size).toBe(category.starters.length);
});
