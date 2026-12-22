import {
  addStroke,
  canRedo,
  clearAll,
  compactPoints,
  createHistory,
  current,
  redo,
  strokePath,
  undo,
} from './strokes';
import type { Stroke } from '../types';

const s = (p: number[]): Stroke => ({ c: '#000', w: 5, p });

test('пряма лінія з багатьох точок стискається до двох кінців', () => {
  const raw = Array.from({ length: 50 }, (_, i) => [i * 4.3, i * 4.3]).flat();
  expect(compactPoints(raw)).toEqual([0, 0, 211, 211]);
});

test('злам лінії зберігається, координати округлюються й обмежуються полотном', () => {
  expect(compactPoints([0, 0, 50.4, 100.6, 100, 0])).toEqual([0, 0, 50, 101, 100, 0]);
  expect(compactPoints([-20, 600])).toEqual([0, 500]);
});

test('SVG-шлях і крапка для одиночного дотику', () => {
  expect(strokePath([1, 2, 3, 4])).toBe('M1 2L3 4');
  expect(strokePath([7, 8])).toBe('M7 8l0 0');
});

test('скасувати, повторити й очистити', () => {
  let h = createHistory();
  h = addStroke(h, s([1, 1]));
  h = addStroke(h, s([2, 2]));
  h = undo(h);
  expect(current(h)).toHaveLength(1);
  expect(canRedo(h)).toBe(true);
  h = redo(h);
  expect(current(h)).toHaveLength(2);
  h = clearAll(h);
  expect(current(h)).toHaveLength(0);
  h = undo(h); // очищення теж скасовується
  expect(current(h)).toHaveLength(2);
  h = addStroke(undo(h), s([3, 3])); // нова дія стирає «повторити»
  expect(canRedo(h)).toBe(false);
  expect(current(h).map((x) => x.p[0])).toEqual([1, 3]);
});
