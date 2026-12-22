import { packs } from '../packs';
import { drawCard } from './deck';

test('не повторює картку, доки є непоказані', () => {
  const pack = packs[0];
  let used: string[] = [];
  for (let i = 0; i < pack.truth.length; i++) {
    ({ used } = drawCard('truth', [pack.id], used));
  }
  expect(new Set(used).size).toBe(pack.truth.length);
});
