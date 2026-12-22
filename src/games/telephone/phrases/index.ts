import type { PhraseCategory } from '../types';
import { absurd } from './absurd';
import { animals } from './animals';
import { everyday } from './everyday';
import { funny } from './funny';
import { hard } from './hard';
import { love } from './love';
import { movies } from './movies';
import { people } from './people';

export const RANDOM_CATEGORY = { id: 'random', name: 'Повна випадковість', emoji: '🎲' };
export const CUSTOM_CATEGORY = { id: 'custom', name: 'Мої фрази', emoji: '✍️' };

// Нова категорія: створіть файл поруч і додайте його сюди.
export const phraseCategories: PhraseCategory[] = [
  funny,
  absurd,
  animals,
  people,
  movies,
  everyday,
  love,
  hard,
];
