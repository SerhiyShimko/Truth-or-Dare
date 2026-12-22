import { shuffle } from '../../../shared/utils/random';
import { ADULT_PACK, WORD_GROUPS, type Level } from '../content/words';
import type { MatchSettings, SecretWord } from '../types';
import { normalize, stem } from './match';

export function wordPool(settings: Pick<MatchSettings, 'packs' | 'adult'>): SecretWord[] {
  return WORD_GROUPS.filter(
    (g) => settings.packs.includes(g.pack) || (settings.adult && g.pack === ADULT_PACK),
  ).flatMap((g) => g.words.map((text) => ({ text, level: g.level, pack: g.pack, kind: g.kind })));
}

// Слово, яке вже є в темі, не годиться: його й так скажуть.
function inTopic(word: string, topic: string) {
  const roots = normalize(topic)
    .split(/[\s-]+/)
    .map(stem);
  return normalize(word)
    .split(/[\s-]+/)
    .some((t) => t.length > 2 && roots.includes(stem(t)));
}

interface PickOptions {
  settings: Pick<MatchSettings, 'packs' | 'adult' | 'level'>;
  used: string[];
  seen: string[];
  topic: string;
  rand?: () => number;
}

// Які рівні складності потрібні для трьох слів.
function levelsFor(level: MatchSettings['level']): Level[][] {
  if (level === 'mixed') return [['easy'], ['medium'], ['hard', 'absurd']];
  return [[level], [level], [level]];
}

// Добирає три різні слова: різні пакети, конкретні разом з абстрактними, без повторів у матчі.
export function pickWords({ settings, used, seen, topic, rand = Math.random }: PickOptions) {
  const usedSet = new Set(used.map(normalize));
  const seenSet = new Set(seen.map(normalize));
  const all = wordPool(settings).filter(
    (w) => !usedSet.has(normalize(w.text)) && !inTopic(w.text, topic),
  );
  // Спершу слова, яких ще не було в попередніх матчах.
  const fresh = shuffle(
    all.filter((w) => !seenSet.has(normalize(w.text))),
    rand,
  );
  const stale = shuffle(
    all.filter((w) => seenSet.has(normalize(w.text))),
    rand,
  );
  const pool = [...fresh, ...stale];
  const result: SecretWord[] = [];
  for (const levels of levelsFor(settings.level)) {
    const free = pool.filter((w) => !result.includes(w));
    const level = (w: SecretWord) => levels.includes(w.level);
    const newPack = (w: SecretWord) => !result.some((r) => r.pack === w.pack);
    // Друге слово — іншого типу (конкретне/абстрактне), ніж перше, якщо таке є.
    const mix = (w: SecretWord) => result.length !== 1 || w.kind !== result[0].kind;
    const pick =
      free.find((w) => level(w) && newPack(w) && mix(w)) ??
      free.find((w) => level(w) && newPack(w)) ??
      free.find(level) ??
      free[0];
    if (pick) result.push(pick);
  }
  return result;
}

// Замінює одне слово на інше того самого рівня.
export function replacementFor(
  words: SecretWord[],
  index: number,
  options: Omit<PickOptions, 'topic'> & { topic: string },
) {
  const keep = words.filter((_, i) => i !== index);
  const level = words[index].level;
  const used = [...options.used, ...words.map((w) => w.text)];
  const usedSet = new Set(used.map(normalize));
  const pool = shuffle(
    wordPool(options.settings).filter(
      (w) => !usedSet.has(normalize(w.text)) && !inTopic(w.text, options.topic),
    ),
    options.rand,
  );
  return (
    pool.find((w) => w.level === level && !keep.some((k) => k.pack === w.pack)) ??
    pool.find((w) => w.level === level) ??
    pool[0] ??
    null
  );
}
