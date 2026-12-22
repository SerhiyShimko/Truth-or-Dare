import { loadState, saveState } from '../../../shared/utils/storage';
import type { Chain } from '../types';

// Найкращі ланцюжки зберігаються окремо від гри й лишаються після її завершення.
export interface Favorite {
  id: string;
  savedAt: number;
  room: string;
  names: string[];
  chain: Chain;
}

const KEY = 'telephone-favorites';

export const loadFavorites = () => loadState<Favorite[]>(KEY, []);

export const favoriteId = (round: number, chain: Chain, names: string[]) =>
  `${names.join('|')}#${round}#${chain.owner}#${chain.steps[0]?.text ?? ''}`;

export function toggleFavorite(fav: Favorite): { list: Favorite[]; saved: boolean } {
  const list = loadFavorites();
  const exists = list.some((f) => f.id === fav.id);
  const next = exists ? list.filter((f) => f.id !== fav.id) : [fav, ...list];
  const ok = saveState(KEY, next);
  return { list: ok ? next : list, saved: ok };
}

export function removeFavorite(id: string) {
  const next = loadFavorites().filter((f) => f.id !== id);
  saveState(KEY, next);
  return next;
}
