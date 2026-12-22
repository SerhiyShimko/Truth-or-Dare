import { shuffle } from '../../shared/utils/random';
import { RANDOM_CATEGORY, storyCategories } from './starters';
import type { OrderMode, Story, StoryCategory } from './types';

export const MAX_LINE_LENGTH = 200;
export const POINTS_FOR_WIN = 3;

export type LineCheck = { ok: true; text: string } | { ok: false; error: string };

export const normalizeLine = (raw: string) => raw.trim().replace(/\s+/g, ' ');

// Одне речення за хід: після кінцевого знака не може починатися нове речення з великої літери.
export function checkLine(raw: string): LineCheck {
  const text = normalizeLine(raw);
  if (!text) return { ok: false, error: 'Напишіть речення або пропустіть хід.' };
  if (text.length > MAX_LINE_LENGTH) {
    return { ok: false, error: `Задовго: максимум ${MAX_LINE_LENGTH} символів.` };
  }
  if (/[.!?…]+["»”)]*\s+["«„(]*\p{Lu}/u.test(text)) {
    return { ok: false, error: 'Лише одне речення за хід.' };
  }
  return { ok: true, text };
}

export const categoryById = (id: string): StoryCategory | undefined =>
  storyCategories.find((c) => c.id === id);

export function pickCategory(id: string, rand: () => number): StoryCategory {
  if (id === RANDOM_CATEGORY.id) {
    return storyCategories[Math.floor(rand() * storyCategories.length)];
  }
  return categoryById(id) ?? storyCategories[0];
}

// Випадковий початок історії, який ще не траплявся.
export function drawStarter(category: StoryCategory, used: string[], rand: () => number) {
  const ids = category.starters.map((_, i) => `${category.id}-${i}`);
  let free = ids.filter((id) => !used.includes(id));
  let history = used;
  if (!free.length) {
    history = used.filter((id) => !ids.includes(id));
    free = ids;
  }
  const id = free[Math.floor(rand() * free.length)];
  return { text: category.starters[ids.indexOf(id)], used: [...history, id] };
}

// Черга ходів: перший гравець завжди випадковий; далі — за списком або перемішано.
export function buildQueue(count: number, perPlayer: number, order: OrderMode, rand: () => number) {
  const indexes = Array.from({ length: count }, (_, i) => i);
  let lap: number[];
  if (order === 'random') {
    lap = shuffle(indexes, rand);
  } else {
    const first = Math.floor(rand() * count);
    lap = [...indexes.slice(first), ...indexes.slice(0, first)];
  }
  return Array.from({ length: perPlayer }, () => lap).flat();
}

export const authoredLines = (story: Story) => story.lines.filter((l) => l.author !== null);

// Рядки, за які може голосувати гравець: лише чужі речення, не початок.
export const canVoteFor = (story: Story, line: number, voter: number) => {
  const author = story.lines[line]?.author;
  return author !== null && author !== undefined && author !== voter;
};

export function storyToText(story: Story, names: string[], withAuthors = true) {
  const category = categoryById(story.categoryId);
  const title = `Історія ${story.round}${category ? ` · ${category.name}` : ''}`;
  const body = story.lines
    .map((l) => (withAuthors && l.author !== null ? `${l.text} (${names[l.author]})` : l.text))
    .join('\n');
  return `${title}\n\n${body}`;
}

// Найсмішніші речення всієї гри: максимум голосів серед усіх історій.
export function bestLines(stories: Story[]) {
  const all = stories.flatMap((s) =>
    s.lines.map((line, i) => ({ story: s, line, votes: s.counts[i] ?? 0 })),
  );
  const max = Math.max(0, ...all.map((x) => x.votes));
  return max ? all.filter((x) => x.votes === max) : [];
}
