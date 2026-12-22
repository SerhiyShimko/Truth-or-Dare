import { lazy } from 'react';
import type { GameInfo } from './types';

// Нова гра: створіть папку src/games/<назва>/ з компонентом за замовчуванням і додайте запис сюди.
export const games: GameInfo[] = [
  {
    id: 'truth-or-dare',
    title: 'Правда чи дія',
    emoji: '🎲',
    description: 'Чесна відповідь або смілива дія. За відмову — мінус, за три мінуси — вибуваєш.',
    players: '2–20 гравців',
    component: lazy(() => import('./truth-or-dare/TruthOrDareGame')),
  },
  {
    id: 'smishniava',
    title: 'Смішнява',
    emoji: '🤪',
    description: 'Вставте у речення найсмішніше слово й проголосуйте за найкращу відповідь.',
    players: '3–20 гравців',
    component: lazy(() => import('./smishniava/SmishniavaGame')),
  },
  {
    id: 'story',
    title: 'Продовж історію',
    emoji: '📜',
    description: 'Пишемо одну історію на всіх, по реченню за хід, і голосуємо за найкраще речення.',
    players: '2–20 гравців',
    component: lazy(() => import('./story/StoryGame')),
  },
  {
    id: 'who-said',
    title: 'Хто це сказав?',
    emoji: '🕵️',
    description: 'Кожен таємно пише факт про себе, а решта вгадує автора. Заплутай детективів!',
    players: '3–20 гравців',
    component: lazy(() => import('./who-said/WhoSaidGame')),
  },
];
