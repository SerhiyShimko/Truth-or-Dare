import { packs } from '../packs';
import type { Card, CardType } from '../types';

// Повертає випадкову картку та оновлену історію показаних.
export function drawCard(type: CardType, packIds: string[], used: string[]) {
  const all: Card[] = packs
    .filter((pack) => packIds.includes(pack.id))
    .flatMap((pack) =>
      pack[type].map((text, i) => ({ id: pack.id + type + i, type, text, packName: pack.name })),
    );

  let history = used;
  const seen = new Set(history);
  let free = all.filter((card) => !seen.has(card.id));

  if (!free.length) {
    // Усе показано: повертаємо лише ту половину, що випадала найдавніше.
    const ids = new Set(all.map((card) => card.id));
    const shown = history.filter((id) => ids.has(id));
    const back = new Set(shown.slice(0, Math.ceil(shown.length / 2)));
    history = history.filter((id) => !back.has(id));
    free = all.filter((card) => back.has(card.id));
  }

  const card = free[Math.floor(Math.random() * free.length)];
  return { card, used: [...history, card.id] };
}
