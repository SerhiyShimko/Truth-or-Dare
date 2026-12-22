import type { Pack } from '../types';
import { friends } from './friends';
import { funny } from './funny';
import { awkward } from './awkward';
import { deep } from './deep';
import { crazy } from './crazy';

// Новий пакет: створіть папку поруч і додайте його сюди.
export const packs: Pack[] = [friends, funny, awkward, deep, crazy];
