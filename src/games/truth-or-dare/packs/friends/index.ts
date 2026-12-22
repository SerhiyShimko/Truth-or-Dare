import type { Pack } from '../../types';
import { dares } from './dares';
import { truths } from './truths';

export const friends: Pack = {
  id: 'friends',
  name: 'Про нас',
  emoji: '🫶',
  tagline: 'Про вашу компанію: хто є хто і за що ви одне одного любите',
  truth: truths,
  dare: dares,
};
