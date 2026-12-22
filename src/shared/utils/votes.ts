// Підрахунок голосів: null означає, що учасник утримався.
export function tally(answerCount: number, votes: (number | null)[]) {
  const counts = Array<number>(answerCount).fill(0);
  for (const v of votes) if (v !== null && v >= 0 && v < answerCount) counts[v]++;
  return counts;
}

// Усі відповіді з найбільшою кількістю голосів. Якщо голосів немає, переможців немає.
export function winnersOf(counts: number[]) {
  const max = Math.max(0, ...counts);
  return max === 0 ? [] : counts.flatMap((c, i) => (c === max ? [i] : []));
}
