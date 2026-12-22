import type { Pack } from '../../types';
import { dares } from './dares';
import { truths } from './truths';

export const funny: Pack = {
  id: 'funny',
  name: 'Смішне',
  emoji: '😂',
  tagline: 'Безглузді звички, кумедні історії й завдання до сліз',
  truth: truths,
  dare: dares,
};
