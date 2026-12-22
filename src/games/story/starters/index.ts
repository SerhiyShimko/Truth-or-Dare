import type { StoryCategory } from '../types';
import { absurd } from './absurd';
import { adventure } from './adventure';
import { comedy } from './comedy';
import { crazy } from './crazy';
import { horror } from './horror';
import { romance } from './romance';
import { school } from './school';
import { scifi } from './scifi';

// «Повна випадковість»: у кожному раунді випадкова категорія.
export const RANDOM_CATEGORY = { id: 'random', name: 'Повна випадковість', emoji: '🎲' };

// Нова категорія: створіть файл поруч і додайте його сюди.
export const storyCategories: StoryCategory[] = [
  absurd,
  comedy,
  horror,
  romance,
  adventure,
  school,
  scifi,
  crazy,
];
