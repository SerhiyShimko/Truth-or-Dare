import type { Pack } from '../../types';
import { dares } from './dares';
import { truths } from './truths';

export const deep: Pack = {
  id: 'deep',
  name: 'Душевне',
  emoji: '💛',
  tagline: 'Теплі й щирі розмови для затишного вечора',
  truth: truths,
  dare: dares,
};
