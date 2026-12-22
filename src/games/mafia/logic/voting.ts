// Підрахунок відкритого голосування «пальці догори».

// Перший тур: двоє з найбільшою кількістю голосів (усі, хто ділить друге місце, теж).
export function finalistsOf(counts: number[], pool: number[]) {
  const voted = pool.filter((i) => (counts[i] ?? 0) > 0);
  const values = [...new Set(voted.map((i) => counts[i]))].sort((a, b) => b - a);
  if (!values.length) return [];
  const top = voted.filter((i) => counts[i] === values[0]);
  const threshold = top.length >= 2 ? values[0] : (values[1] ?? values[0]);
  return voted.filter((i) => counts[i] >= threshold);
}

// Лідери за голосами: один — вибуває, кілька — нічия.
export function leadersOf(counts: number[], pool: number[]) {
  const max = Math.max(0, ...pool.map((i) => counts[i] ?? 0));
  if (max === 0) return [];
  return pool.filter((i) => counts[i] === max);
}

export function totalVotes(counts: number[], pool: number[]) {
  return pool.reduce((sum, i) => sum + (counts[i] ?? 0), 0);
}
