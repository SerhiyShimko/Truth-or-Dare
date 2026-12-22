import type { StoryLine } from '../types';

interface Props {
  lines: StoryLine[];
  names?: string[]; // якщо передано — показуємо авторів
  winners?: number[];
  counts?: number[];
  animate?: 'all' | 'last' | 'none';
}

export function StoryText({ lines, names, winners = [], counts, animate = 'none' }: Props) {
  return (
    <div className="st-story">
      {lines.map((line, i) => {
        const animated = animate === 'all' || (animate === 'last' && i === lines.length - 1);
        return (
          <p
            key={i}
            className={[
              line.author === null ? 'st-starter' : 'st-line',
              winners.includes(i) ? 'st-best' : '',
              animated ? 'st-appear' : '',
            ].join(' ')}
            style={animate === 'all' ? { animationDelay: `${i * 0.35}s` } : undefined}
          >
            {line.text}
            {names && line.author !== null && (
              <span className="st-author">
                — {names[line.author]}
                {counts && counts[i] > 0 && ` · ${'❤️'.repeat(counts[i])}`}
              </span>
            )}
          </p>
        );
      })}
    </div>
  );
}
