// Життя гравця: кожен мінус «забирає» одне сердечко.
export function Lives({ minuses, max }: { minuses: number; max: number }) {
  const left = Math.max(0, max - minuses);
  return (
    <span className="tod-lives" aria-label={`Життів: ${left} з ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < left ? '' : 'tod-life-lost'}>
          {i < left ? '❤️' : '🖤'}
        </span>
      ))}
    </span>
  );
}
