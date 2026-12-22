import { visibleStep } from './logic';
import { initialState, reduce, type Action } from './reducer';
import type { State, Stroke } from './types';

const rand = () => 0;
const run = (s: State, ...actions: Action[]) => actions.reduce((st, a) => reduce(st, a, rand), s);
const dot: Stroke[] = [{ c: '#000', w: 5, p: [10, 10] }];

function started(extra: Partial<State> = {}, names = ['Аня', 'Богдан', 'Віра']): State {
  return run({ ...initialState, names, ...extra }, { type: 'start' }, { type: 'beginTurns' });
}

// Робить хід за поточного гравця відповідно до типу етапу.
function play(s: State, label = 'текст'): State {
  s = reduce(s, { type: 'reveal' });
  return s.stage % 2 === 1
    ? reduce(s, { type: 'submitDrawing', strokes: dot })
    : reduce(s, { type: 'submitText', text: `${label} ${s.stage}-${s.turn}` });
}

test('гравець бачить лише останній етап свого ланцюжка, а не початок', () => {
  let s = started();
  for (let i = 0; i < 3; i++) s = play(s); // етап 1: усі малюють
  expect(s.stage).toBe(2);
  const seen = visibleStep(s.chains, s.turn, s.stage, s.starterMode);
  expect(seen?.kind).toBe('drawing'); // фрази не видно
});

test('повний прохід: N ланцюжків по N етапів з авторами, далі показ', () => {
  let s = started();
  while (s.phase === 'turn') s = play(s);
  expect(s.phase).toBe('reveal');
  expect(s.chains).toHaveLength(3);
  for (const chain of s.chains) {
    expect(chain.steps.map((st) => st.kind)).toEqual(['text', 'drawing', 'text', 'drawing']);
    expect(new Set(chain.steps.slice(1).map((st) => st.author)).size).toBe(3);
  }
  expect(s.history).toHaveLength(1);
});

test('після здачі хід не змінити, порожню відповідь без таймауту не прийнято', () => {
  let s = run(started(), { type: 'reveal' });
  expect(reduce(s, { type: 'submitDrawing', strokes: [] })).toBe(s);
  s = reduce(s, { type: 'submitDrawing', strokes: dot });
  expect(s.revealed).toBe(false); // одразу екран передачі
  expect(reduce(s, { type: 'submitDrawing', strokes: dot })).toBe(s);
});

test('таймаут: порожній текст стає «без відповіді», порожній малюнок зберігається', () => {
  let s = started();
  s = run(s, { type: 'reveal' }, { type: 'submitDrawing', strokes: [], timedOut: true });
  expect(s.chains[0].steps[1]).toMatchObject({ kind: 'drawing', timedOut: true });
  s = play(play(s));
  s = run(s, { type: 'reveal' }, { type: 'submitText', text: '', timedOut: true });
  expect(s.chains.some((ch) => ch.steps.some((st) => st.text?.includes('без відповіді')))).toBe(
    true,
  );
});

test('режим власних фраз: спершу кожен пише фразу для свого ланцюжка', () => {
  let s = started({ starterMode: 'own' });
  expect(s.stage).toBe(0);
  s = play(play(play(s, 'фраза')));
  expect(s.chains.map((ch) => ch.steps[0].author)).toEqual([0, 1, 2]);
  expect(s.stage).toBe(1);
});

test('змагання: голосування дає по 2 бали переможцям', () => {
  let s = started({ scoreMode: 'contest' });
  while (s.phase === 'turn') s = play(s);
  s = reduce(s, { type: 'beginVoting' });
  expect(s.phase).toBe('vote');
  // Кожен голосує за першу чужу роботу в кожній номінації.
  for (let voter = 0; voter < 3; voter++) {
    s = reduce(s, { type: 'reveal' });
    const pick = (kind: 'drawing' | 'text') => {
      const list: { author: number }[] = [];
      s.chains.forEach((ch) =>
        ch.steps.forEach((st, i) => i > 0 && st.kind === kind && list.push({ author: st.author! })),
      );
      return list.findIndex((c) => c.author !== voter);
    };
    const chain = s.chains.findIndex((ch) => ch.steps[ch.steps.length - 1].author !== voter);
    const before = s;
    s = reduce(s, {
      type: 'vote',
      ballot: { drawing: pick('drawing'), text: pick('text'), chain },
    });
    expect(s).not.toBe(before);
  }
  expect(s.phase).toBe('results');
  expect(s.awards).toHaveLength(3);
  const total = s.players.reduce((sum, p) => sum + p.points, 0);
  expect(total % 2).toBe(0);
  expect(total).toBeGreaterThan(0);
});

test('дострокове завершення зберігає вже створені етапи', () => {
  let s = play(started());
  s = reduce(s, { type: 'finishGame' });
  expect(s.phase).toBe('end');
  expect(s.history[0].chains.some((ch) => ch.steps.length > 1)).toBe(true);
});
