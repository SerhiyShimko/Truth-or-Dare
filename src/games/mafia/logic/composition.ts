import { shuffle } from '../../../shared/utils/random';
import { ACTION_CARDS, cardWeight, GANG_MIN_PLAYERS } from '../data/cards';
import type { CardId, Settings, Token } from '../types';

// Ведучого замінює застосунок, тому гравців із жетонами на одного менше, ніж у таблиці
// з інструкції (там 7–22 разом із ведучим).
export const MIN_PLAYERS = 6;
export const MAX_PLAYERS = 21;

// Кількість мафіозі для кожної кількості гравців (без ведучого).
const MAFIA_BY_PLAYERS: Record<number, number> = {
  6: 1,
  7: 1,
  8: 2,
  9: 2,
  10: 2,
  11: 2,
  12: 2,
  13: 3,
  14: 3,
  15: 3,
  16: 3,
  17: 3,
  18: 4,
  19: 4,
  20: 5,
  21: 5,
};

export function clampPlayers(n: number) {
  return Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, n));
}

export function composition(n: number, kids: boolean) {
  const mafia = MAFIA_BY_PLAYERS[clampPlayers(n)];
  const agent = kids ? 0 : 1;
  return { mafia, agent, police: n - mafia - agent };
}

// Мала гра (7–8 разом із ведучим): Агент дивиться лише в першому раунді.
export function isSmall(n: number) {
  return n <= 7;
}

// Велика гра (21–22 разом із ведучим): перші двоє вбитих мають останній постріл.
export function isBig(n: number) {
  return n >= 20;
}

// Не більше однієї картки дії на чотирьох гравців.
export function cardLimit(n: number) {
  return Math.floor(n / 4);
}

export function cardsWeight(cards: CardId[]) {
  return cards.reduce((sum, c) => sum + cardWeight(c), 0);
}

export function cardAllowed(card: CardId, n: number) {
  return card !== 'gang' || n >= GANG_MIN_PLAYERS;
}

// Залишає лише картки, які вміщуються в ліміт для цієї кількості гравців.
export function fitCards(cards: CardId[], n: number) {
  const result: CardId[] = [];
  for (const c of cards) {
    if (!cardAllowed(c, n) || result.includes(c)) continue;
    if (cardsWeight([...result, c]) <= cardLimit(n)) result.push(c);
  }
  return result;
}

export function randomCards(n: number, rand: () => number = Math.random) {
  const pool = shuffle(
    ACTION_CARDS.filter((c) => c !== 'gang'),
    rand,
  );
  return fitCards(pool, n);
}

export function dealTokens(n: number, kids: boolean, rand: () => number = Math.random): Token[] {
  const c = composition(n, kids);
  const tokens: Token[] = [
    ...Array<Token>(c.agent).fill('agent'),
    ...Array<Token>(c.mafia).fill('mafia'),
    ...Array<Token>(c.police).fill('police'),
  ];
  return shuffle(tokens, rand);
}

export function dealCards(n: number, settings: Settings, rand: () => number = Math.random) {
  const deck: CardId[] = [];
  if (settings.version === 'extended') {
    for (const c of fitCards(settings.cards, n)) {
      for (let i = 0; i < cardWeight(c); i++) deck.push(c);
    }
  }
  while (deck.length < n) deck.push('neutral');
  return shuffle(deck, rand);
}
