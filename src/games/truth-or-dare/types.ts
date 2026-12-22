export type CardType = 'truth' | 'dare';

export interface Pack {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  truth: string[];
  dare: string[];
}

export interface Card {
  id: string;
  type: CardType;
  text: string;
  packName: string;
}

export interface Player {
  name: string;
  points: number;
  done: number;
  minuses: number;
  swaps: number;
  truthStreak: number;
}

export interface Settings {
  room: string;
  names: string[];
  packIds: string[];
  truthLimit: number; // 0 — без ліміту
  maxMinuses: number;
  sound: boolean;
}

export interface GameState extends Settings {
  screen: 'setup' | 'game' | 'end';
  players: Player[];
  turn: number;
  card: Card | null;
  message: string;
  used: string[];
  paused: boolean;
}
