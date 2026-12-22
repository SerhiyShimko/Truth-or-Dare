import type { Product } from './content/products';
import type { Scene } from './content/scenes';
import type { GenreId } from './content/songs';
import type { Kind, Level } from './content/words';

export type RoundType =
  'monologue' | 'telemarket' | 'debate' | 'song' | 'expert' | 'jokes' | 'scene';
export type WordLevel = Level | 'mixed';
export type TemplateId = 'short' | 'standard' | 'full' | 'custom';

export interface Team {
  name: string;
  color: string;
  emoji: string;
  players: string[];
  captain: string | null;
}

export interface SecretWord {
  text: string;
  level: Level;
  pack: string;
  kind: Kind;
}

export type Prompt =
  | { type: 'monologue'; id: string; text: string; category: string }
  | { type: 'telemarket'; id: string; product: Product }
  | { type: 'debate'; id: string; question: string; sides: [string, string] }
  | { type: 'song'; id: string; text: string; genre: GenreId }
  | { type: 'expert'; id: string; title: string; questions: string[] }
  | { type: 'jokes'; id: string; text: string }
  | { type: 'scene'; id: string; scene: Scene; cast: { role: string; player: string }[] };

// Один виступ: команда (або її представник) з темою і трьома секретними словами.
export interface Performance {
  id: number;
  round: number;
  type: RoundType;
  team: number;
  performers: string[];
  prompt: Prompt;
  // Для дебатів: яку сторону захищає команда.
  side: 0 | 1 | null;
  words: SecretWord[];
  replaced: number;
  twist: string | null;
  twistShown: boolean;
  // Чи справді виконавець ужив слово (підтверджують усі після розкриття).
  used: boolean[];
  confirmed: boolean;
}

// Здогадки однієї команди щодо одного виступу. matches[i] — індекс вгаданого слова або null.
export interface Guess {
  team: number;
  perf: number;
  words: string[];
  matches: (number | null)[];
  locked: boolean;
}

export interface Stage {
  kind: 'prep' | 'speak';
  label: string;
  seconds: number;
  team: number | null;
}

// Частина раунду, яку проходять разом: звичайно один виступ, у дебатах — пара.
export interface Segment {
  perfs: number[];
  stages: Stage[];
  // Суперник без секретних слів, якщо командам не вистачило пари в дебатах.
  sparring: number | null;
}

export type ScoreKind = 'hidden' | 'exposed' | 'wrong' | 'perfect' | 'bonus' | 'manual';

export interface ScoreEvent {
  team: number;
  points: number;
  kind: ScoreKind;
  reason: string;
  round: number;
  perf: number | null;
  players: string[];
}

export interface TimerState {
  stage: number;
  total: number;
  left: number;
  // Коли таймер іде — момент завершення (мс). На паузі — null.
  endsAt: number | null;
}

export interface MatchSettings {
  template: TemplateId;
  rounds: RoundType[];
  level: WordLevel;
  packs: string[];
  adult: boolean;
  prep: number;
  durations: Record<RoundType, number>;
  guessTime: number;
  timers: boolean;
  autoAdvance: boolean;
  penalty: boolean;
  perfectBonus: boolean;
  twists: boolean;
  finalBonus: boolean;
  challenge: boolean;
}

export interface TeamDraft {
  name: string;
  color: string;
  emoji: string;
  captain: string | null;
}

export type Phase =
  'setup' | 'settings' | 'intro' | 'roundIntro' | 'segment' | 'roundEnd' | 'bonus' | 'final';

export type Step = 'private' | 'stage' | 'guess' | 'reveal' | 'score';

export interface State {
  phase: Phase;
  sound: boolean;
  names: string[];
  // Налаштування команд до старту.
  teamCount: number;
  drafts: TeamDraft[];
  assign: Record<string, number>;
  settings: MatchSettings;
  // Матч.
  teams: Team[];
  roundIndex: number;
  segments: Segment[];
  segIndex: number;
  step: Step;
  sub: number;
  revealed: boolean;
  performances: Performance[];
  guesses: Guess[];
  timer: TimerState | null;
  events: ScoreEvent[];
  nextPerformer: number[];
  usedWords: string[];
  usedPrompts: string[];
  // Що вже траплялося в попередніх матчах — щоб не повторюватися.
  seen: { words: string[]; prompts: string[] };
  bonus: { prompt: string; done: boolean } | null;
  challenge: { to: number | null; text: string | null; options: string[] } | null;
}
