import type { Stroke } from '../types';

export const CANVAS_SIZE = 500;
export const BACKGROUND = '#ffffff';

// Палітра й товщини пензля.
export const COLORS = [
  '#1b1b1b',
  '#ffffff',
  '#e53935',
  '#fb8c00',
  '#fdd835',
  '#43a047',
  '#1e88e5',
  '#8e24aa',
  '#f06292',
  '#795548',
];
export const WIDTHS = [3, 7, 14, 28];

type Point = [number, number];

const toPoints = (p: number[]): Point[] => {
  const out: Point[] = [];
  for (let i = 0; i + 1 < p.length; i += 2) out.push([p[i], p[i + 1]]);
  return out;
};

function distanceToSegment([x, y]: Point, [x1, y1]: Point, [x2, y2]: Point) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len)) : 0;
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy));
}

// Спрощення лінії (Рамер–Дуглас–Пекер): менше точок — менший розмір збереження.
function simplifyPoints(points: Point[], tolerance: number): Point[] {
  if (points.length < 3) return points;
  let maxDist = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = distanceToSegment(points[i], points[0], points[points.length - 1]);
    if (d > maxDist) {
      maxDist = d;
      index = i;
    }
  }
  if (maxDist <= tolerance) return [points[0], points[points.length - 1]];
  const left = simplifyPoints(points.slice(0, index + 1), tolerance);
  const right = simplifyPoints(points.slice(index), tolerance);
  return [...left.slice(0, -1), ...right];
}

const clamp = (v: number) => Math.max(0, Math.min(CANVAS_SIZE, Math.round(v)));

// Округлює координати, прибирає зайві точки й повертає компактний масив.
export function compactPoints(raw: number[], tolerance = 1.2): number[] {
  const rounded = toPoints(raw).map(([x, y]) => [clamp(x), clamp(y)] as Point);
  const deduped = rounded.filter(
    (pt, i) => i === 0 || pt[0] !== rounded[i - 1][0] || pt[1] !== rounded[i - 1][1],
  );
  return simplifyPoints(deduped, tolerance).flat();
}

// SVG-шлях; для одиночної точки — нульовий відрізок, який із круглими кінцями стає крапкою.
export function strokePath(p: number[]): string {
  if (p.length < 2) return '';
  const [x0, y0] = p;
  if (p.length === 2) return `M${x0} ${y0}l0 0`;
  let d = `M${x0} ${y0}`;
  for (let i = 2; i + 1 < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
  return d;
}

export const strokeColor = (s: Stroke) => (s.e ? BACKGROUND : s.c);

// Малює штрихи на 2D-контексті; scale — у скільки разів полотно більше за сітку 0–500.
export function paintStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  scale: number,
  ox = 0,
  oy = 0,
) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of strokes) {
    if (s.p.length < 2) continue;
    ctx.strokeStyle = strokeColor(s);
    ctx.lineWidth = s.w * scale;
    ctx.beginPath();
    ctx.moveTo(ox + s.p[0] * scale, oy + s.p[1] * scale);
    if (s.p.length === 2) ctx.lineTo(ox + s.p[0] * scale + 0.01, oy + s.p[1] * scale);
    for (let i = 2; i + 1 < s.p.length; i += 2)
      ctx.lineTo(ox + s.p[i] * scale, oy + s.p[i + 1] * scale);
    ctx.stroke();
  }
}

// Історія для «скасувати / повторити»: кожен стан — масив штрихів.
export interface History {
  states: Stroke[][];
  index: number;
}

export const createHistory = (initial: Stroke[] = []): History => ({ states: [initial], index: 0 });
export const current = (h: History) => h.states[h.index];
export const push = (h: History, next: Stroke[]): History => ({
  states: [...h.states.slice(0, h.index + 1), next],
  index: h.index + 1,
});
export const addStroke = (h: History, s: Stroke) => push(h, [...current(h), s]);
export const clearAll = (h: History) => (current(h).length ? push(h, []) : h);
export const undo = (h: History) => (h.index > 0 ? { ...h, index: h.index - 1 } : h);
export const redo = (h: History) =>
  h.index < h.states.length - 1 ? { ...h, index: h.index + 1 } : h;
export const canUndo = (h: History) => h.index > 0;
export const canRedo = (h: History) => h.index < h.states.length - 1;
