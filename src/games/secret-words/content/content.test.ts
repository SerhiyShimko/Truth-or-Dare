import { describe, expect, it } from 'vitest';
import { DEBATES } from './debates';
import { EXPERT_QUESTIONS, EXPERTS } from './experts';
import { BONUS, CHALLENGES, TWISTS } from './extras';
import { JOKES } from './jokes';
import { MONOLOGUES } from './monologues';
import { PRODUCTS } from './products';
import { SCENES } from './scenes';
import { SONGS } from './songs';
import { ADULT_PACK, WORD_GROUPS } from './words';

const dups = (items: string[]) => {
  const seen = new Set<string>();
  return items.filter((x) => {
    const key = x.toLowerCase();
    if (seen.has(key)) return true;
    seen.add(key);
    return false;
  });
};

const mono = Object.values(MONOLOGUES).flat();
const regular = WORD_GROUPS.filter((g) => g.pack !== ADULT_PACK);
const single = regular.filter((g) => g.level !== 'absurd').flatMap((g) => g.words);
const phrases = regular.filter((g) => g.level === 'absurd').flatMap((g) => g.words);
const allWords = WORD_GROUPS.flatMap((g) => g.words);

describe('бібліотека контенту', () => {
  it('має щонайменше мінімальні обсяги', () => {
    expect(mono.length).toBeGreaterThanOrEqual(100);
    expect(Object.keys(MONOLOGUES)).toHaveLength(10);
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(100);
    expect(DEBATES.length).toBeGreaterThanOrEqual(100);
    expect(SONGS.length).toBeGreaterThanOrEqual(80);
    expect(EXPERTS.length).toBeGreaterThanOrEqual(80);
    expect(EXPERT_QUESTIONS.length).toBeGreaterThanOrEqual(150);
    expect(JOKES.length).toBeGreaterThanOrEqual(100);
    expect(SCENES.length).toBeGreaterThanOrEqual(150);
    expect(single.length).toBeGreaterThanOrEqual(500);
    expect(phrases.length).toBeGreaterThanOrEqual(200);
    expect(TWISTS.length).toBeGreaterThan(15);
    expect(BONUS.length).toBeGreaterThan(10);
    expect(CHALLENGES.length).toBeGreaterThan(15);
  });

  it('не має дублів', () => {
    expect(dups(mono)).toEqual([]);
    expect(dups(PRODUCTS.map((p) => p.name))).toEqual([]);
    expect(dups(PRODUCTS.map((p) => p.quirk))).toEqual([]);
    expect(dups(DEBATES.map((d) => d.question))).toEqual([]);
    expect(dups(SONGS)).toEqual([]);
    expect(dups(EXPERTS)).toEqual([]);
    expect(dups(EXPERT_QUESTIONS)).toEqual([]);
    expect(dups(JOKES)).toEqual([]);
    expect(dups(SCENES.map((s) => s.title))).toEqual([]);
    expect(dups(allWords)).toEqual([]);
  });

  it('усі тексти заповнені, сценки мають персонажів', () => {
    for (const p of PRODUCTS) expect(Object.values(p).every((v) => v.length > 2)).toBe(true);
    for (const s of SCENES) {
      expect(s.roles.length).toBeGreaterThanOrEqual(2);
      expect(s.situation.length).toBeGreaterThan(10);
    }
    expect(allWords.every((w) => w.length > 1 && w === w.trim())).toBe(true);
  });
});
