import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import type { Stroke } from '../types';
import {
  BACKGROUND,
  CANVAS_SIZE,
  COLORS,
  WIDTHS,
  addStroke,
  canRedo,
  canUndo,
  clearAll,
  compactPoints,
  createHistory,
  current,
  paintStrokes,
  redo,
  undo,
  type History,
} from './strokes';

interface Props {
  initial?: Stroke[];
  onChange: (strokes: Stroke[]) => void;
}

// Полотно для малювання пальцем або мишкою. Зберігає штрихи у векторі.
export function DrawingCanvas({ initial = [], onChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [history, setHistory] = useState<History>(() => createHistory(initial));
  const [color, setColor] = useState(COLORS[0]);
  const [width, setWidth] = useState(WIDTHS[1]);
  const [eraser, setEraser] = useState(false);
  const live = useRef<{ id: number; points: number[] } | null>(null);
  const strokes = current(history);

  const redraw = (extra?: Stroke) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const scale = canvas.width / CANVAS_SIZE;
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    paintStrokes(ctx, extra ? [...strokes, extra] : strokes, scale);
  };

  // Розмір полотна під ширину екрана з урахуванням щільності пікселів.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const size = Math.round(
        canvas.getBoundingClientRect().width * (window.devicePixelRatio || 1),
      );
      if (size && canvas.width !== size) {
        canvas.width = size;
        canvas.height = size;
        redraw();
      }
    };
    resize();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(canvas);
    return () => observer?.disconnect();
  });

  useEffect(() => {
    redraw();
    onChange(strokes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes]);

  const toGrid = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return [
      ((e.clientX - rect.left) / rect.width) * CANVAS_SIZE,
      ((e.clientY - rect.top) / rect.height) * CANVAS_SIZE,
    ];
  };

  const liveStroke = (): Stroke | undefined =>
    live.current
      ? { c: color, w: width, ...(eraser ? { e: 1 as const } : {}), p: live.current.points }
      : undefined;

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    if (live.current) return; // лише один палець
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    live.current = { id: e.pointerId, points: toGrid(e) };
    redraw(liveStroke());
  };

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!live.current || live.current.id !== e.pointerId) return;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    const rect = e.currentTarget.getBoundingClientRect();
    for (const ev of events) {
      const x = ((ev.clientX - rect.left) / rect.width) * CANVAS_SIZE;
      const y = ((ev.clientY - rect.top) / rect.height) * CANVAS_SIZE;
      const p = live.current.points;
      if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) >= 1.5) p.push(x, y);
    }
    redraw(liveStroke());
  };

  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!live.current || live.current.id !== e.pointerId) return;
    const stroke = liveStroke()!;
    live.current = null;
    setHistory((h) => addStroke(h, { ...stroke, p: compactPoints(stroke.p) }));
  };

  return (
    <div className="tp-canvas-wrap">
      <canvas
        ref={canvasRef}
        className="tp-canvas"
        aria-label="Полотно для малювання"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      />
      <div className="tp-toolbar">
        <div className="tp-tools">
          <button
            type="button"
            aria-pressed={!eraser}
            className={!eraser ? 'tp-on' : ''}
            onClick={() => setEraser(false)}
            aria-label="Пензель"
          >
            🖌️
          </button>
          <button
            type="button"
            aria-pressed={eraser}
            className={eraser ? 'tp-on' : ''}
            onClick={() => setEraser(true)}
            aria-label="Ластик"
          >
            🧽
          </button>
          <button
            type="button"
            disabled={!canUndo(history)}
            onClick={() => setHistory(undo)}
            aria-label="Скасувати"
          >
            ↶
          </button>
          <button
            type="button"
            disabled={!canRedo(history)}
            onClick={() => setHistory(redo)}
            aria-label="Повторити"
          >
            ↷
          </button>
          <button
            type="button"
            disabled={!strokes.length}
            onClick={() => setHistory(clearAll)}
            aria-label="Очистити"
          >
            🗑️
          </button>
        </div>
        <div className="tp-widths" role="radiogroup" aria-label="Товщина">
          {WIDTHS.map((w) => (
            <button
              key={w}
              type="button"
              role="radio"
              aria-checked={width === w}
              aria-label={`Товщина ${w}`}
              className={width === w ? 'tp-on' : ''}
              onClick={() => setWidth(w)}
            >
              <span style={{ width: Math.max(4, w / 1.4), height: Math.max(4, w / 1.4) }} />
            </button>
          ))}
        </div>
        <div className="tp-colors" role="radiogroup" aria-label="Колір">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={!eraser && color === c}
              aria-label={`Колір ${c}`}
              className={!eraser && color === c ? 'tp-on' : ''}
              style={{ background: c }}
              onClick={() => {
                setColor(c);
                setEraser(false);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
