interface Props {
  names: string[];
  pool: number[];
  counts: number[];
  max: number;
  onChange: (player: number, value: number) => void;
}

// Відкрите голосування: ведучий рахує підняті руки за кожного.
export function VoteCounter({ names, pool, counts, max, onChange }: Props) {
  return (
    <ul className="mf-counter">
      {pool.map((i) => {
        const v = counts[i] ?? 0;
        return (
          <li key={i}>
            <span>{names[i]}</span>
            <div>
              <button
                aria-label={`Мінус голос: ${names[i]}`}
                disabled={v === 0}
                onClick={() => onChange(i, v - 1)}
              >
                −
              </button>
              <b aria-label={`Голосів за ${names[i]}`}>{v}</b>
              <button
                aria-label={`Плюс голос: ${names[i]}`}
                disabled={v >= max}
                onClick={() => onChange(i, v + 1)}
              >
                +
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
