import type { Pack } from '../../types';
import { dares } from './dares';
import { truths } from './truths';

export const crazy: Pack = {
  id: 'crazy',
  name: 'Божевільне',
  emoji: '🤪',
  tagline: 'Абсурд, фантазії та завдання без жодної логіки',
  truth: truths,
  dare: dares,
};
