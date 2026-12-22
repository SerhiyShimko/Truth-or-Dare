import { candidates, chainFor, isValidBallot, pickPlayers, stageCount } from './logic';
import type { Chain } from './types';

test('кожен ланцюжок проходить через кожного гравця рівно один раз', () => {
  for (const mode of ['random', 'own'] as const) {
    for (let n = 3; n <= 10; n++) {
      const stages = stageCount(n, 0, mode);
      const first = mode === 'own' ? 0 : 1;
      for (let c = 0; c < n; c++) {
        const visitors: number[] = [];
        for (let stage = first; stage <= stages; stage++) {
          for (let p = 0; p < n; p++) if (chainFor(p, stage, n, mode) === c) visitors.push(p);
        }
        expect(new Set(visitors).size).toBe(n);
        expect(visitors).toHaveLength(n);
      }
    }
  }
});

test('на кожному етапі кожен гравець працює з іншим ланцюжком', () => {
  for (let stage = 1; stage <= 6; stage++) {
    const chains = Array.from({ length: 6 }, (_, p) => chainFor(p, stage, 6, 'random'));
    expect(new Set(chains).size).toBe(6);
  }
});

test('коротка довжина ланцюжка обмежується кількістю гравців', () => {
  expect(stageCount(8, 0, 'random')).toBe(8);
  expect(stageCount(8, 4, 'random')).toBe(4);
  expect(stageCount(3, 6, 'random')).toBe(3);
  expect(stageCount(5, 0, 'own')).toBe(4);
});

test('понад 10 гравців: випадково обираються 10, решта відпочиває', () => {
  const names = Array.from({ length: 13 }, (_, i) => `Гравець ${i + 1}`);
  const { playing, benched } = pickPlayers(names, Math.random);
  expect(playing).toHaveLength(10);
  expect(benched).toHaveLength(3);
  expect(new Set([...playing, ...benched]).size).toBe(13);
});

test('у бюлетені не можна обрати власну роботу', () => {
  const chains: Chain[] = [
    {
      owner: 0,
      categoryId: 'x',
      steps: [
        { kind: 'text', author: null, text: 'Кіт' },
        { kind: 'drawing', author: 0, strokes: [] },
        { kind: 'text', author: 1, text: 'Собака' },
      ],
    },
    {
      owner: 1,
      categoryId: 'x',
      steps: [
        { kind: 'text', author: null, text: 'Слон' },
        { kind: 'drawing', author: 1, strokes: [] },
        { kind: 'text', author: 0, text: 'Миша' },
      ],
    },
  ];
  const all = candidates(chains);
  expect(all.drawing.map((c) => c.author)).toEqual([0, 1]);
  expect(isValidBallot(all, { drawing: 1, text: 0, chain: 0 }, 0)).toBe(true);
  expect(isValidBallot(all, { drawing: 0, text: 0, chain: 0 }, 0)).toBe(false); // свій малюнок
  expect(isValidBallot(all, { drawing: 1, text: 0, chain: 1 }, 0)).toBe(false); // фінал ланцюжка — його
  expect(isValidBallot(all, { drawing: null, text: 0, chain: 0 }, 0)).toBe(false); // є за кого голосувати
});
