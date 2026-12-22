// Українська множина: plural(3, ['голос', 'голоси', 'голосів']) → 'голоси'.
export function plural(n: number, [one, few, many]: [string, string, string]) {
  const d = n % 10;
  const h = n % 100;
  if (d === 1 && h !== 11) return one;
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return few;
  return many;
}
