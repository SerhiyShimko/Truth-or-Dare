import type { Category } from '../types';
import { absurd } from './absurd';
import { adult } from './adult';
import { dark } from './dark';
import { everyday } from './everyday';
import { friends } from './friends';
import { movies } from './movies';
import { relationships } from './relationships';
import { study } from './study';
import { work } from './work';

// Ідентифікатор категорії з власними реченнями гравців.
export const CUSTOM_ID = 'custom';

// Нова категорія: створіть файл поруч і додайте його сюди.
export const categories: Category[] = [
  absurd,
  dark,
  everyday,
  relationships,
  friends,
  study,
  work,
  movies,
  adult,
];
