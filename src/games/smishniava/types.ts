export interface Category {
  id: string;
  name: string;
  emoji: string;
  adult?: boolean;
  sentences: string[];
}

export interface Sentence {
  id: string;
  text: string;
  categoryId: string;
}

export interface Player {
  name: string;
  points: number;
  roundWins: number;
}

export interface Answer {
  author: number; // індекс гравця
  parts: string[]; // по одній відповіді на кожен пропуск
}

export interface RoundResult {
  counts: number[]; // голоси за кожну відповідь
  winners: number[]; // індекси відповідей-переможців (кілька при нічиї)
}

export type Phase = 'setup' | 'custom' | 'card' | 'write' | 'reveal' | 'vote' | 'results' | 'end';

export interface Settings {
  room: string;
  names: string[];
  categoryIds: string[];
  rounds: number; // 0 — без ліміту
  sound: boolean;
}

export interface State extends Settings {
  phase: Phase;
  players: Player[];
  round: number;
  sentence: Sentence | null;
  used: string[];
  turn: number; // чий зараз хід у фазах write і vote
  revealed: boolean; // чи відкрив гравець свій екран після передавання телефону
  answers: Answer[]; // після фази write — уже перемішані
  votes: (number | null)[]; // індекс гравця → індекс відповіді, null — утримався
  result: RoundResult | null;
  message: string;
  custom: string[];
}
