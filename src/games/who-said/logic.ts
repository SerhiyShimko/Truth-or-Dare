import { shuffle } from '../../shared/utils/random';
import { NO_TOPIC, RANDOM_TOPIC, topics } from './topics';
import type { Fact, FactResult, Guess, Player, WriteSlot } from './types';

export const MIN_PLAYERS = 3;
export const MAX_FACT_LENGTH = 200;
export const POINTS = { correct: 2, perWrong: 1, nobodyBonus: 2 };

export const normalizeFact = (raw: string) => raw.trim().replace(/\s+/g, ' ');

export function checkFact(raw: string): { ok: true; text: string } | { ok: false; error: string } {
  const text = normalizeFact(raw);
  if (!text) return { ok: false, error: 'Напишіть факт або пропустіть його.' };
  if (text.length > MAX_FACT_LENGTH) {
    return { ok: false, error: `Задовго: максимум ${MAX_FACT_LENGTH} символів.` };
  }
  return { ok: true, text };
}

// Черга написання: кожен гравець пише свої факти поспіль, тема — обрана або випадкова.
export function buildSlots(count: number, perPlayer: number, topicId: string, rand: () => number) {
  const slots: WriteSlot[] = [];
  for (let player = 0; player < count; player++) {
    for (let k = 0; k < perPlayer; k++) {
      const topic =
        topicId === RANDOM_TOPIC.id
          ? topics[Math.floor(rand() * topics.length)]
          : (topics.find((t) => t.id === topicId) ?? NO_TOPIC);
      slots.push({ player, topicId: topic.id, hint: Math.floor(rand() * topic.hints.length) });
    }
  }
  return slots;
}

export const orderFacts = (facts: Fact[], shuffleFacts: boolean, rand: () => number) =>
  shuffleFacts ? shuffle(facts, rand) : facts;

// Бали за один факт: +2 за правильну відповідь; автору +1 за кожну помилку і +2, якщо ніхто не вгадав.
export function scoreFact(fact: Fact, guesses: Guess[], playerCount: number) {
  const points = Array<number>(playerCount).fill(0);
  const correct: number[] = [];
  const wrong: number[] = [];
  for (const g of guesses) {
    if (g.pass || g.guess === null) continue;
    if (g.guess === fact.author) {
      correct.push(g.voter);
      points[g.voter] += POINTS.correct;
    } else {
      wrong.push(g.voter);
      points[fact.author] += POINTS.perWrong;
    }
  }
  if (!correct.length) points[fact.author] += POINTS.nobodyBonus;
  return { points, correct, wrong };
}

export const applyResult = (
  players: Player[],
  r: { points: number[]; correct: number[]; wrong: number[] },
) =>
  players.map((p, i) => ({
    ...p,
    points: p.points + r.points[i],
    correct: p.correct + (r.correct.includes(i) ? 1 : 0),
    wrong: p.wrong + (r.wrong.includes(i) ? 1 : 0),
  }));

// Найскладніший факт: найменша частка правильних відповідей, при рівності — більше помилок.
export function hardestFact(results: FactResult[]) {
  const scored = results
    .filter((r) => !r.skipped && r.correct.length + r.wrong.length > 0)
    .map((r) => ({ r, ratio: r.correct.length / (r.correct.length + r.wrong.length) }));
  scored.sort((a, b) => a.ratio - b.ratio || b.r.wrong.length - a.r.wrong.length);
  return scored[0]?.r ?? null;
}

// Кого найкраще знають: найбільша частка правильних здогадок щодо його фактів.
export function bestKnown(results: FactResult[], playerCount: number) {
  const stats = Array.from({ length: playerCount }, () => ({ correct: 0, total: 0 }));
  for (const r of results) {
    if (r.skipped) continue;
    stats[r.fact.author].correct += r.correct.length;
    stats[r.fact.author].total += r.correct.length + r.wrong.length;
  }
  let best: { player: number; ratio: number } | null = null;
  stats.forEach((s, player) => {
    if (!s.total) return;
    const ratio = s.correct / s.total;
    if (ratio > 0 && (!best || ratio > best.ratio)) best = { player, ratio };
  });
  return best as { player: number; ratio: number } | null;
}
