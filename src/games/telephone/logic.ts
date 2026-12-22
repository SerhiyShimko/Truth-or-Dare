import { shuffle } from '../../shared/utils/random';
import { CUSTOM_CATEGORY, RANDOM_CATEGORY, phraseCategories } from './phrases';
import type { Ballot, Chain, StarterMode, Step, StepKind } from './types';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
export const MAX_TEXT = 100;
export const POINTS_PER_AWARD = 2;
export const NO_ANSWER = '🤷 (без відповіді)';

// Якщо гравців більше за ліміт, випадково обираємо, хто грає. Порядок зі списку зберігаємо.
export function pickPlayers(names: string[], rand: () => number) {
  if (names.length <= MAX_PLAYERS) return { playing: names, benched: [] as string[] };
  const chosen = new Set(shuffle(names, rand).slice(0, MAX_PLAYERS));
  return {
    playing: names.filter((n) => chosen.has(n)),
    benched: names.filter((n) => !chosen.has(n)),
  };
}

// Скільки етапів після початкової фрази. «Через усіх» — кожен учасник рівно один раз.
export function stageCount(players: number, length: number, mode: StarterMode) {
  const max = mode === 'own' ? players - 1 : players;
  return length > 0 ? Math.min(length, max) : max;
}

export const firstStage = (mode: StarterMode) => (mode === 'own' ? 0 : 1);

// Етап 0 — власна фраза; непарні — малювання за текстом; парні — текст за малюнком.
export const kindOfStage = (stage: number): StepKind | 'phrase' =>
  stage === 0 ? 'phrase' : stage % 2 === 1 ? 'drawing' : 'text';

// Ланцюжок, з яким гравець працює на етапі: кожен ланцюжок проходить через кожного не більше разу.
export function chainFor(player: number, stage: number, players: number, mode: StarterMode) {
  const shift = mode === 'own' ? stage : stage - 1;
  return (((player - shift) % players) + players) % players;
}

// Що бачить гравець: лише останній етап свого поточного ланцюжка.
export function visibleStep(
  chains: Chain[],
  player: number,
  stage: number,
  mode: StarterMode,
): Step | null {
  if (stage === 0) return null;
  const chain = chains[chainFor(player, stage, chains.length, mode)];
  return chain.steps[chain.steps.length - 1] ?? null;
}

export const categoryById = (id: string) =>
  phraseCategories.find((c) => c.id === id) ??
  (id === CUSTOM_CATEGORY.id ? { ...CUSTOM_CATEGORY, phrases: [] as string[] } : undefined);

// Випадкова фраза, що ще не траплялась у грі.
export function drawPhrase(
  categoryId: string,
  custom: string[],
  used: string[],
  rand: () => number,
) {
  let category =
    categoryId === RANDOM_CATEGORY.id
      ? phraseCategories[Math.floor(rand() * phraseCategories.length)]
      : categoryId === CUSTOM_CATEGORY.id && custom.length
        ? { ...CUSTOM_CATEGORY, phrases: custom }
        : phraseCategories.find((c) => c.id === categoryId);
  category ??= phraseCategories[0];
  const ids = category.phrases.map((_, i) => `${category.id}-${i}`);
  let free = ids.filter((id) => !used.includes(id));
  let history = used;
  if (!free.length) {
    history = used.filter((id) => !ids.includes(id));
    free = ids;
  }
  const id = free[Math.floor(rand() * free.length)];
  return {
    text: category.phrases[ids.indexOf(id)],
    categoryId: category.id,
    used: [...history, id],
  };
}

export const normalizeText = (raw: string) => raw.trim().replace(/\s+/g, ' ').slice(0, MAX_TEXT);

/* ---------- Голосування ---------- */

export interface Candidate {
  chain: number;
  step: number;
  author: number;
}

// Кандидати в номінаціях: малюнки, тексти гравців, ланцюжки (бали — автору фінального етапу).
export function candidates(chains: Chain[]) {
  const drawing: Candidate[] = [];
  const text: Candidate[] = [];
  chains.forEach((chain, c) =>
    chain.steps.forEach((step, s) => {
      if (step.author === null || s === 0) return;
      (step.kind === 'drawing' ? drawing : text).push({ chain: c, step: s, author: step.author });
    }),
  );
  const chain: Candidate[] = chains.map((ch, c) => ({
    chain: c,
    step: ch.steps.length - 1,
    author: ch.steps[ch.steps.length - 1].author ?? -1,
  }));
  return { drawing, text, chain };
}

export type Candidates = ReturnType<typeof candidates>;

export const canPick = (list: Candidate[], index: number | null, voter: number) =>
  index === null
    ? !list.some((c) => c.author !== voter)
    : !!list[index] && list[index].author !== voter;

export const isValidBallot = (all: Candidates, ballot: Ballot, voter: number) =>
  canPick(all.drawing, ballot.drawing, voter) &&
  canPick(all.text, ballot.text, voter) &&
  canPick(all.chain, ballot.chain, voter);
