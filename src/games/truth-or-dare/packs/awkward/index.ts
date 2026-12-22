import type { Pack } from '../../types';
import { dares } from './dares';
import { truths } from './truths';

export const awkward: Pack = {
  id: 'awkward',
  name: 'Незручне',
  emoji: '🙈',
  tagline: 'Ніякові моменти, які тепер смішно згадувати',
  truth: truths,
  dare: dares,
};
