import { useState, type CSSProperties } from 'react';

const COLORS = ['#ffc857', '#ff4f7b', '#3d8bfd', '#2fbf84', '#a66bff', '#ffffff'];

export function Confetti({ count = 90 }: { count?: number }) {
  const [pieces] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.7,
      duration: 2.2 + Math.random() * 1.8,
      size: 6 + Math.random() * 8,
      drift: (Math.random() - 0.5) * 180,
      rotate: 360 + Math.random() * 720,
      color: COLORS[i % COLORS.length],
    })),
  );

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 0.45,
              background: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              '--drift': `${p.drift}px`,
              '--rot': `${p.rotate}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
