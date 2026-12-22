import { BACKGROUND, CANVAS_SIZE, strokeColor, strokePath } from './strokes';
import type { Stroke } from '../types';

// Перегляд малюнка у векторі: чітко на будь-якому розмірі.
export function DrawingView({
  strokes,
  label,
  className = '',
}: {
  strokes: Stroke[];
  label?: string;
  className?: string;
}) {
  return (
    <svg
      className={`tp-drawing ${className}`}
      viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
      role="img"
      aria-label={label ?? 'Малюнок'}
    >
      <rect width={CANVAS_SIZE} height={CANVAS_SIZE} fill={BACKGROUND} />
      {strokes.map((s, i) => (
        <path
          key={i}
          d={strokePath(s.p)}
          fill="none"
          stroke={strokeColor(s)}
          strokeWidth={s.w}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
