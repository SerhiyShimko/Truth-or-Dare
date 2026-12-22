import { shuffle } from '../../../shared/utils/random';
import { DEBATES } from '../content/debates';
import { EXPERT_QUESTIONS, EXPERTS } from '../content/experts';
import { JOKES, JOKES_ADULT } from '../content/jokes';
import { MONOLOGUES, MONOLOGUES_ADULT } from '../content/monologues';
import { PRODUCTS } from '../content/products';
import { SCENES, SCENES_ADULT, type Scene } from '../content/scenes';
import { GENRES, SONGS, SONGS_ADULT } from '../content/songs';
import type { Prompt, RoundType } from '../types';

interface Candidate {
  id: string;
  make: (rand: () => number, players: string[]) => Prompt;
}

function pick<T>(items: readonly T[], rand: () => number) {
  return items[Math.floor(rand() * items.length)];
}

// Розподіл ролей сценки між гравцями команди. Сольний гравець грає всіх персонажів сам.
export function castScene(scene: Scene, players: string[]) {
  if (!players.length) return [];
  return scene.roles.map((role, i) => ({ role, player: players[i % players.length] }));
}

function candidates(type: RoundType, adult: boolean): Candidate[] {
  switch (type) {
    case 'monologue': {
      const list = Object.entries(MONOLOGUES).flatMap(([category, items]) =>
        items.map((text, i) => ({ id: `monologue:${category}:${i}`, text, category })),
      );
      if (adult) {
        list.push(
          ...MONOLOGUES_ADULT.map((text, i) => ({
            id: `monologue:adult:${i}`,
            text,
            category: 'Дорослий гумор',
          })),
        );
      }
      return list.map((m) => ({ id: m.id, make: () => ({ type, ...m }) }));
    }
    case 'telemarket':
      return PRODUCTS.map((product, i) => ({
        id: `telemarket:${i}`,
        make: () => ({ type, id: `telemarket:${i}`, product }),
      }));
    case 'debate':
      return DEBATES.map((d, i) => ({
        id: `debate:${i}`,
        make: () => ({ type, id: `debate:${i}`, question: d.question, sides: d.sides }),
      }));
    case 'song': {
      const list = [
        ...SONGS.map((t, i) => [`song:${i}`, t]),
        ...(adult ? SONGS_ADULT.map((t, i) => [`song:adult:${i}`, t]) : []),
      ];
      return list.map(([id, text]) => ({
        id,
        make: (rand) => ({ type, id, text, genre: pick(GENRES, rand).id }),
      }));
    }
    case 'expert':
      return EXPERTS.map((title, i) => ({
        id: `expert:${i}`,
        make: (rand) => ({
          type,
          id: `expert:${i}`,
          title,
          questions: shuffle(EXPERT_QUESTIONS, rand).slice(0, 3),
        }),
      }));
    case 'jokes': {
      const list = [
        ...JOKES.map((t, i) => [`jokes:${i}`, t]),
        ...(adult ? JOKES_ADULT.map((t, i) => [`jokes:adult:${i}`, t]) : []),
      ];
      return list.map(([id, text]) => ({ id, make: () => ({ type, id, text }) }));
    }
    case 'scene': {
      const list: [string, Scene][] = [
        ...SCENES.map((s, i): [string, Scene] => [`scene:${i}`, s]),
        ...(adult ? SCENES_ADULT.map((s, i): [string, Scene] => [`scene:adult:${i}`, s]) : []),
      ];
      return list.map(([id, scene]) => ({
        id,
        make: (_rand, players) => ({ type, id, scene, cast: castScene(scene, players) }),
      }));
    }
  }
}

// Тема для виступу: спершу ті, яких не було ні в цьому, ні в попередніх матчах.
export function pickPrompt(
  type: RoundType,
  options: {
    adult: boolean;
    used: string[];
    seen: string[];
    players: string[];
    rand?: () => number;
  },
): Prompt {
  const rand = options.rand ?? Math.random;
  const all = candidates(type, options.adult).filter((c) => !options.used.includes(c.id));
  const fresh = all.filter((c) => !options.seen.includes(c.id));
  const pool = fresh.length ? fresh : all.length ? all : candidates(type, options.adult);
  return pick(pool, rand).make(rand, options.players);
}

// Текст теми — щоб не давати секретне слово, яке вже в ній є.
export function promptText(p: Prompt) {
  switch (p.type) {
    case 'monologue':
    case 'song':
    case 'jokes':
      return p.text;
    case 'telemarket':
      return Object.values(p.product).join(' ');
    case 'debate':
      return `${p.question} ${p.sides.join(' ')}`;
    case 'expert':
      return p.title;
    case 'scene':
      return `${p.scene.title} ${p.scene.place} ${p.scene.situation} ${p.scene.task} ${p.scene.roles.join(' ')}`;
  }
}

export function promptTitle(p: Prompt) {
  switch (p.type) {
    case 'monologue':
    case 'song':
    case 'jokes':
      return p.text;
    case 'telemarket':
      return p.product.name;
    case 'debate':
      return p.question;
    case 'expert':
      return p.title;
    case 'scene':
      return p.scene.title;
  }
}
