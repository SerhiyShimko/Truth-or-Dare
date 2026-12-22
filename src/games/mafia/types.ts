// Жетон, який гравець отримує при роздачі. Саме його бачать Агент і всі після смерті.
export type Token = 'agent' | 'mafia' | 'police';

// Команда, за яку гравець насправді грає (може відрізнятися від жетона через картки).
export type Team = 'police' | 'mafia' | 'gang';

export type Version = 'basic' | 'extended' | 'kids';

export type CardId =
  | 'vest'
  | 'bandage'
  | 'recruit'
  | 'leader'
  | 'turncoat'
  | 'swap'
  | 'wiretap'
  | 'hideout'
  | 'iron'
  | 'arrest'
  | 'corner'
  | 'capture'
  | 'lastShot'
  | 'gang'
  | 'neutral';

// Момент гри, коли картку можна зіграти.
export type Moment = 'start' | 'mafia' | 'death' | 'afterDeath' | 'day' | 'dusk' | 'passive';

export interface ActionCard {
  id: CardId;
  name: string;
  emoji: string;
  // Жетони, власники яких можуть використати картку. Для решти вона нейтральна.
  users: Token[];
  phase: string;
  text: string;
  moment: Moment;
  // Чи треба вказати іншого гравця.
  target: boolean;
}

export type DeathCause = 'mafia' | 'vote' | 'corner' | 'lastShot' | 'exposed';

export interface Player {
  name: string;
  token: Token;
  card: CardId;
  cardUsed: boolean;
  // Завербований мафією: жетон лишається, а грає за мафію.
  recruited: boolean;
  alive: boolean;
  death?: { round: number; cause: DeathCause };
}

export interface Settings {
  version: Version;
  cards: CardId[];
  // Секунди; 0 — без таймера.
  discussion: number;
  speech: number;
  voice: boolean;
}

export type Phase =
  'setup' | 'settings' | 'deal' | 'start' | 'night' | 'morning' | 'day' | 'vote' | 'dusk' | 'end';

export type NightStep = 'sleep' | 'gang' | 'agent' | 'agentResult' | 'mafia' | 'recruit' | 'wake';

// Тимчасові стани від карток. Діють лише в указаному раунді.
export interface Mark {
  player: number;
  kind: 'hideout' | 'iron' | 'arrest' | 'capture';
  round: number;
}

// Смерть, яку ще треба оголосити: спершу шанс зіграти картку, потім жетон.
export interface Pending {
  victim: number;
  cause: DeathCause;
  stage: 'announce' | 'saved' | 'revealed';
  savedBy?: { player: number; card: CardId };
  // Право на останній постріл за правилами (велика гра або дитяча версія).
  ruleShot?: boolean;
}

export type VoteStage = 'first' | 'speech' | 'final' | 'tie';

export interface Vote {
  stage: VoteStage;
  counts: number[];
  finalists: number[];
  retries: number;
}

// Приватний екран для одного гравця посеред гри.
export interface Secret {
  who: number;
  kind: 'swap' | 'swapView' | 'wiretap';
  target?: number;
  revealed: boolean;
}

export interface LogEntry {
  round: number;
  text: string;
}

export type Winner = Team | 'none';

export interface State {
  phase: Phase;
  settings: Settings;
  names: string[];
  players: Player[];
  sound: boolean;
  round: number;
  // Роздача ролей.
  turn: number;
  revealed: boolean;
  nightStep: NightStep;
  agentCheck: number | null;
  mafiaTarget: number | null;
  marks: Mark[];
  leader: number | null;
  queue: Pending[];
  vote: Vote;
  secret: Secret | null;
  log: LogEntry[];
  winner: Winner | null;
}
