export interface PhraseCategory {
  id: string;
  name: string;
  emoji: string;
  phrases: string[];
}

// Штрих малюнка: координати цілі, у сітці 0–500. e — ластик.
export interface Stroke {
  c: string;
  w: number;
  e?: 1;
  p: number[]; // [x1, y1, x2, y2, …]
}

export type StepKind = 'text' | 'drawing';

export interface Step {
  kind: StepKind;
  author: number | null; // null — фразу дала гра
  text?: string;
  strokes?: Stroke[];
  timedOut?: boolean;
}

export interface Chain {
  owner: number;
  categoryId: string;
  steps: Step[]; // steps[0] — початкова фраза
}

export interface Player {
  name: string;
  points: number;
}

export type StarterMode = 'random' | 'same' | 'own';
export type ScoreMode = 'fun' | 'contest';

export interface Settings {
  room: string;
  names: string[];
  categoryId: string;
  rounds: number;
  length: number; // етапів у ланцюжку; 0 — через усіх
  drawTimer: number; // 0 — без обмеження
  writeTimer: number;
  starterMode: StarterMode;
  scoreMode: ScoreMode;
  custom: string[];
  sound: boolean;
}

// Голос одного учасника: індекси в списках кандидатів (null — немає за кого).
export interface Ballot {
  drawing: number | null;
  text: number | null;
  chain: number | null;
}

export interface Award {
  category: keyof Ballot;
  counts: number[];
  winners: number[]; // індекси кандидатів
  authors: number[]; // хто отримав бали
}

export type Phase =
  'setup' | 'settings' | 'starter' | 'turn' | 'reveal' | 'vote' | 'results' | 'end' | 'gallery';

export interface RoundRecord {
  round: number;
  chains: Chain[];
}

export interface State extends Settings {
  phase: Phase;
  backTo: Phase; // куди повертатися з галереї
  players: Player[];
  benched: string[]; // хто не потрапив у гру через ліміт
  round: number;
  chains: Chain[];
  stage: number; // номер етапу (0 — гравці пишуть власні фрази)
  turn: number; // хто з гравців ходить на цьому етапі
  revealed: boolean;
  draft: { strokes?: Stroke[]; text?: string } | null;
  used: string[];
  revealChain: number;
  revealStep: number; // скільки етапів уже відкрито
  ballots: Ballot[];
  awards: Award[];
  history: RoundRecord[];
  message: string;
}
