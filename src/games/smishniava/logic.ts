import { CUSTOM_ID, categories } from './sentences';
import type { Sentence } from './types';

const BLANK = /_{3,}/g;
export const MAX_SENTENCE_LENGTH = 220;

export const hasBlank = (text: string) => /_{3,}/.test(text);

// Частини речення між пропусками: на одну більше, ніж пропусків.
export const splitSentence = (text: string) => text.split(BLANK);

export const countBlanks = (text: string) => Math.max(1, splitSentence(text).length - 1);

export function buildPool(categoryIds: string[], custom: string[]): Sentence[] {
  const pool = categories
    .filter((c) => categoryIds.includes(c.id))
    .flatMap((c) => c.sentences.map((text, i) => ({ id: `${c.id}-${i}`, text, categoryId: c.id })));
  if (categoryIds.includes(CUSTOM_ID)) {
    pool.push(
      ...custom.map((text) => ({ id: `${CUSTOM_ID}-${text}`, text, categoryId: CUSTOM_ID })),
    );
  }
  return pool;
}

// Випадкове речення, якого ще не було. Коли показано все, історія для цього набору обнуляється.
export function drawSentence(pool: Sentence[], used: string[], rand: () => number) {
  if (!pool.length) return null;
  const seen = new Set(used);
  let free = pool.filter((s) => !seen.has(s.id));
  let history = used;
  if (!free.length) {
    const ids = new Set(pool.map((s) => s.id));
    history = used.filter((id) => !ids.has(id));
    free = pool;
  }
  const sentence = free[Math.floor(rand() * free.length)];
  return { sentence, used: [...history, sentence.id] };
}

export { tally, winnersOf } from '../../shared/utils/votes';
