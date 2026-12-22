export interface StoryCategory {
  id: string;
  name: string;
  emoji: string;
  starters: string[];
}

export interface Player {
  name: string;
  points: number;
}

export interface StoryLine {
  author: number | null; // null — початок історії, а не речення гравця
  text: string;
}

export interface Story {
  round: number;
  categoryId: string;
  lines: StoryLine[];
  votes: (number | null)[]; // індекс гравця, що голосує → індекс рядка
  counts: number[]; // голоси за кожен рядок
  winners: number[]; // індекси рядків-переможців
  voted: boolean; // false, якщо гру завершили до голосування
}

export type Phase = 'setup' | 'settings' | 'start' | 'write' | 'story' | 'vote' | 'results' | 'end';

export type OrderMode = 'random' | 'fixed';
export type ViewMode = 'open' | 'blind';

export interface Settings {
  room: string;
  names: string[];
  categoryId: string;
  perPlayer: number; // речень від кожного учасника, 1–5
  rounds: number; // 1–10
  timer: number; // секунд на хід, 0 — без обмеження
  order: OrderMode;
  view: ViewMode;
  sound: boolean;
}

export interface State extends Settings {
  phase: Phase;
  players: Player[];
  round: number;
  story: Story | null; // поточна історія
  stories: Story[]; // завершені історії
  queue: number[]; // порядок ходів: індекси гравців
  turn: number; // позиція в queue (фаза write) або індекс того, хто голосує (фаза vote)
  revealed: boolean;
  used: string[];
  message: string;
}
