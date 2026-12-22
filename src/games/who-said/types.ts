export interface Player {
  name: string;
  points: number;
  correct: number; // правильно вгадано
  wrong: number; // неправильно вгадано
}

export interface WriteSlot {
  player: number;
  topicId: string;
  hint: number; // індекс підказки в темі
}

export interface Fact {
  id: string;
  author: number;
  text: string;
  topicId: string;
}

export interface Guess {
  voter: number;
  guess: number | null; // null — не встиг(ла) відповісти
  pass?: boolean; // автор факту: голосу немає
}

export interface FactResult {
  round: number;
  fact: Fact;
  guesses: Guess[];
  correct: number[]; // хто вгадав
  wrong: number[]; // хто помилився
  points: number[]; // отримані бали: індекс гравця → бали
  skipped: boolean;
}

export type Phase =
  'setup' | 'topics' | 'write' | 'show' | 'guess' | 'reveal' | 'round-end' | 'end';

export interface Settings {
  room: string;
  names: string[];
  topicId: string; // id теми, 'none' або 'random'
  perPlayer: number; // 1–5
  rounds: number; // 1–5
  writeTimer: number; // 0 — без обмеження
  guessTimer: number; // 15, 30 або 60
  shuffleFacts: boolean;
  sound: boolean;
}

export interface State extends Settings {
  phase: Phase;
  players: Player[];
  round: number;
  slots: WriteSlot[]; // черга написання фактів
  turn: number; // позиція в slots (write) або в черзі голосування (guess)
  revealed: boolean;
  facts: Fact[]; // факти поточного раунду в порядку показу
  factIndex: number;
  guesses: Guess[];
  results: FactResult[]; // усі розкриті факти за гру
  message: string;
}
