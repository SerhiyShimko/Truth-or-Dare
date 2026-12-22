export const MAX_PLAYERS = 20;

// Повертає новий список імен або null, якщо ім'я порожнє, повторюється чи місць немає.
export function addPlayerName(names: string[], raw: string): string[] | null {
  const name = raw.trim();
  const taken = names.some((n) => n.toLowerCase() === name.toLowerCase());
  if (!name || taken || names.length >= MAX_PLAYERS) return null;
  return [...names, name];
}
