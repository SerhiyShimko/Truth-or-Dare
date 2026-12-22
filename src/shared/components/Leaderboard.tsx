import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const MEDALS = ['🥇', '🥈', '🥉'];

interface Props {
  players: { name: string; points: number }[];
  gained?: number[]; // індекси гравців, які щойно отримали бали
  step?: number; // скільки балів отримали за раунд
  deltas?: number[]; // або окремо для кожного гравця: індекс → отримані бали
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function Leaderboard({ players, gained = [], step = 1, deltas }: Props) {
  const gain = (i: number) => (deltas ? (deltas[i] ?? 0) : gained.includes(i) ? step : 0);
  // Спершу показуємо старі бали, потім нові, щоб рядки анімовано помінялися місцями.
  const [settled, setSettled] = useState(() => !players.some((_, i) => gain(i) > 0));
  const rowRefs = useRef(new Map<string, HTMLLIElement>());
  const positions = useRef(new Map<string, number>());

  useEffect(() => {
    if (settled) return;
    const timer = setTimeout(() => setSettled(true), 900);
    return () => clearTimeout(timer);
  }, [settled]);

  const rows = players
    .map((player, index) => ({
      player,
      index,
      points: player.points - (settled ? 0 : gain(index)),
    }))
    .sort((a, b) => b.points - a.points || a.player.name.localeCompare(b.player.name, 'uk'));

  const top = rows[0]?.points ?? 0;

  useLayoutEffect(() => {
    rowRefs.current.forEach((el, key) => {
      const y = el.getBoundingClientRect().top;
      const old = positions.current.get(key);
      if (old !== undefined && old !== y && !reducedMotion()) {
        el.animate?.([{ transform: `translateY(${old - y}px)` }, { transform: 'none' }], {
          duration: 500,
          easing: 'cubic-bezier(.2,.8,.3,1.2)',
        });
      }
      positions.current.set(key, y);
    });
  });

  return (
    <section className="card">
      <h2>Таблиця лідерів</h2>
      <ol className="leaders">
        {rows.map(({ player, index, points }, place) => (
          <li
            key={player.name}
            ref={(el) => {
              if (el) rowRefs.current.set(player.name, el);
              else rowRefs.current.delete(player.name);
            }}
            className={points === top && top > 0 ? 'leader-top' : ''}
          >
            <span className="leader-place">
              {points > 0 ? (MEDALS[place] ?? place + 1) : place + 1}
            </span>
            <span className="leader-name">{player.name}</span>
            {settled && gain(index) > 0 && <span className="leader-gain">+{gain(index)}</span>}
            <span className="leader-points">{points}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
