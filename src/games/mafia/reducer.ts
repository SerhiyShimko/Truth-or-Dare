import { CARDS } from './data/cards';
import { tokenInfo } from './data/tokens';
import {
  cardLimit,
  cardsWeight,
  cardAllowed,
  clampPlayers,
  dealCards,
  dealTokens,
  fitCards,
  isBig,
  isSmall,
  MAX_PLAYERS,
  MIN_PLAYERS,
  randomCards,
} from './logic/composition';
import {
  agentActive,
  candidates,
  checkWin,
  gangMembers,
  mafiaActive,
  mafiaTargets,
  nextAlive,
  playable,
  recruiter,
  recruitTargets,
  targetsFor,
  voters,
} from './logic/rules';
import { finalistsOf, leadersOf, totalVotes } from './logic/voting';
import type {
  CardId,
  DeathCause,
  Mark,
  NightStep,
  Pending,
  Player,
  Settings,
  State,
  Vote,
} from './types';

export const DEFAULT_SETTINGS: Settings = {
  version: 'basic',
  cards: ['vest', 'bandage', 'leader', 'hideout', 'lastShot'],
  discussion: 0,
  speech: 30,
  voice: true,
};

const EMPTY_VOTE: Vote = { stage: 'first', counts: [], finalists: [], retries: 0 };

export const initialState: State = {
  phase: 'setup',
  settings: DEFAULT_SETTINGS,
  names: [],
  players: [],
  sound: true,
  round: 0,
  turn: 0,
  revealed: false,
  nightStep: 'sleep',
  agentCheck: null,
  mafiaTarget: null,
  marks: [],
  leader: null,
  queue: [],
  vote: EMPTY_VOTE,
  secret: null,
  log: [],
  winner: null,
};

export type Action =
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'toggleCard'; card: CardId }
  | { type: 'randomCards' }
  | { type: 'sound' }
  | { type: 'addName'; name: string }
  | { type: 'removeName'; name: string }
  | { type: 'toSettings' }
  | { type: 'toSetup' }
  | { type: 'begin' }
  | { type: 'reveal' }
  | { type: 'nextTurn' }
  | { type: 'startNight' }
  | { type: 'nightNext' }
  | { type: 'agentCheck'; target: number }
  | { type: 'recruit'; target: number }
  | { type: 'mafiaKill'; target: number | null }
  | { type: 'play'; player: number; target?: number }
  | { type: 'revealDeath' }
  | { type: 'shoot'; target: number | null }
  | { type: 'nextDeath' }
  | { type: 'secretReveal' }
  | { type: 'swap'; target: number | null }
  | { type: 'secretDone' }
  | { type: 'toDay' }
  | { type: 'toVote' }
  | { type: 'count'; player: number; value: number }
  | { type: 'submitVote' }
  | { type: 'toFinal' }
  | { type: 'revote' }
  | { type: 'decide'; target: number }
  | { type: 'coin' }
  | { type: 'finish' }
  | { type: 'restart' }
  | { type: 'reset' };

const CAUSE_LOG: Record<DeathCause, string> = {
  mafia: 'вбитий уночі',
  vote: 'вигнаний голосуванням',
  corner: 'застрелений з-за рогу',
  lastShot: 'забраний останнім пострілом',
  exposed: 'викритий: Агент натрапив на мафіозі',
};

function log(s: State, text: string): State {
  return { ...s, log: [...s.log, { round: s.round, text }] };
}

function kids(s: State) {
  return s.settings.version === 'kids';
}

export function newPlayer(name: string): Player {
  return {
    name,
    token: 'police',
    card: 'neutral',
    cardUsed: false,
    recruited: false,
    alive: true,
  };
}

export function createMatch(s: State, rand: () => number = Math.random): State {
  const n = s.names.length;
  const tokens = dealTokens(n, kids(s), rand);
  const cards = dealCards(n, s.settings, rand);
  const players = s.names.map((name, i) => ({
    ...newPlayer(name),
    token: tokens[i],
    card: cards[i],
  }));
  const leader = players.findIndex((p) => p.card === 'leader');
  return {
    ...initialState,
    settings: s.settings,
    names: s.names,
    sound: s.sound,
    players,
    leader: leader >= 0 ? leader : null,
    phase: 'deal',
  };
}

function spendCard(s: State, player: number): State {
  return {
    ...s,
    players: s.players.map((p, i) => (i === player ? { ...p, cardUsed: true } : p)),
  };
}

function addMark(s: State, player: number, kind: Mark['kind'], round: number): State {
  return { ...s, marks: [...s.marks, { player, kind, round }] };
}

// --- Ніч ---------------------------------------------------------------------

function firstNightStep(s: State): NightStep {
  if (s.round === 1 && gangMembers(s).length) return 'gang';
  return afterGang(s);
}

function afterGang(s: State): NightStep {
  if (agentActive(s)) return 'agent';
  return afterAgent(s);
}

function afterAgent(s: State): NightStep {
  return mafiaActive(s) ? 'mafia' : 'wake';
}

function startNight(s: State): State {
  let next: State = {
    ...s,
    phase: 'night',
    round: s.round + 1,
    nightStep: 'sleep',
    agentCheck: null,
    mafiaTarget: null,
    vote: EMPTY_VOTE,
  };
  // Наприкінці наради картка Лідера переходить до наступного живого гравця.
  if (s.round > 0 && s.leader !== null) next = { ...next, leader: nextAlive(s, s.leader) };
  return next;
}

function toMorning(s: State): State {
  const queue: Pending[] = [];
  const agent = s.players.findIndex((p) => p.token === 'agent');
  // Мала гра: якщо Агент у першому раунді побачив мафіозі, його викрито.
  if (
    isSmall(s.players.length) &&
    s.agentCheck !== null &&
    s.players[s.agentCheck].token === 'mafia'
  ) {
    queue.push({ victim: agent, cause: 'exposed', stage: 'announce' });
  }
  if (s.mafiaTarget !== null)
    queue.push({ victim: s.mafiaTarget, cause: 'mafia', stage: 'announce' });
  let next: State = { ...s, phase: 'morning', queue };
  if (!queue.length) next = log(next, 'Ніч минула спокійно.');
  return next;
}

// --- Смерті ------------------------------------------------------------------

function ruleShot(s: State, cause: DeathCause) {
  if (cause !== 'mafia' && cause !== 'vote') return false;
  if (kids(s)) return true;
  return isBig(s.players.length) && s.round === 1;
}

function revealDeath(s: State): State {
  const head = s.queue[0];
  if (!head || head.stage !== 'announce') return s;
  const players = s.players.map((p, i) =>
    i === head.victim ? { ...p, alive: false, death: { round: s.round, cause: head.cause } } : p,
  );
  const victim = players[head.victim];
  const token = tokenInfo(victim.token, kids(s)).name;
  let next = log(
    { ...s, players },
    `${victim.name} ${CAUSE_LOG[head.cause]} (${token}${victim.card === 'gang' ? ', Нова банда' : ''}).`,
  );
  const winner = checkWin(players);
  if (winner) return { ...next, phase: 'end', winner, queue: [] };
  next = {
    ...next,
    queue: [{ ...head, stage: 'revealed', ruleShot: ruleShot(s, head.cause) }, ...s.queue.slice(1)],
  };
  return next;
}

function shoot(s: State, target: number | null, viaCard: boolean): State {
  const head = s.queue[0];
  if (!head || head.stage !== 'revealed') return s;
  let next: State = { ...s, queue: s.queue.slice(1) };
  if (viaCard) next = spendCard(next, head.victim);
  if (target === null) return next;
  if (!s.players[target]?.alive || target === head.victim) return s;
  next = log(
    next,
    `${s.players[head.victim].name} робить останній постріл у ${s.players[target].name}.`,
  );
  return {
    ...next,
    queue: [{ victim: target, cause: 'lastShot', stage: 'announce' }, ...next.queue],
  };
}

// --- Картки ------------------------------------------------------------------

function play(s: State, player: number, target?: number): State {
  const card = playable(s, player);
  if (!card) return s;
  const name = s.players[player].name;
  const info = CARDS[card];
  if (info.target) {
    if (target === undefined || !targetsFor(s, player).includes(target)) return s;
  }
  const label = `${info.emoji} «${info.name}»`;
  const head = s.queue[0];
  switch (card) {
    case 'vest':
    case 'bandage': {
      const next = spendCard(s, player);
      const saved = s.players[head.victim].name;
      return log(
        {
          ...next,
          queue: [{ ...head, stage: 'saved', savedBy: { player, card } }, ...s.queue.slice(1)],
        },
        card === 'vest'
          ? `${saved} рятується картою ${label}.`
          : `${name} рятує ${saved} картою ${label}.`,
      );
    }
    case 'lastShot':
      return shoot(s, target!, true);
    case 'swap':
      return { ...s, secret: { who: player, kind: 'swap', revealed: false } };
    case 'arrest':
      return log(
        addMark(spendCard(s, player), player, 'arrest', s.round),
        `${name} грає ${label}.`,
      );
    case 'capture':
      return log(
        addMark(spendCard(s, player), target!, 'capture', s.round),
        `${name} грає ${label}: ${s.players[target!].name} не голосує на цій нараді.`,
      );
    case 'corner': {
      const next = log(spendCard(s, player), `${name} грає ${label} у ${s.players[target!].name}.`);
      return { ...next, queue: [{ victim: target!, cause: 'corner', stage: 'announce' }] };
    }
    case 'hideout':
    case 'iron':
      return log(
        addMark(spendCard(s, player), player, card, s.round + 1),
        `${name} грає ${label}.`,
      );
    case 'wiretap':
      return log(
        {
          ...spendCard(s, player),
          secret: { who: player, kind: 'wiretap', target, revealed: false },
        },
        `${name} грає ${label} і таємно дивиться жетон ${s.players[target!].name}.`,
      );
    default:
      return s;
  }
}

function swapTokens(s: State, target: number | null): State {
  const secret = s.secret;
  if (!secret || secret.kind !== 'swap' || !secret.revealed) return s;
  const by = secret.who;
  let next = spendCard(s, by);
  if (target === null || target === by || !s.players[target]) {
    return log({ ...next, secret: null }, `${s.players[by].name} вирішує не мінятися жетоном.`);
  }
  const a = next.players[by].token;
  const b = next.players[target].token;
  next = {
    ...next,
    players: next.players.map((p, i) =>
      i === by ? { ...p, token: b } : i === target ? { ...p, token: a } : p,
    ),
    secret: { who: target, kind: 'swapView', revealed: false },
  };
  return log(next, `${s.players[by].name} міняється жетонами з ${s.players[target].name}.`);
}

// --- Голосування -------------------------------------------------------------

function eliminate(s: State, target: number): State {
  return {
    ...s,
    phase: 'dusk',
    vote: EMPTY_VOTE,
    queue: [{ victim: target, cause: 'vote', stage: 'announce' }],
  };
}

function submitVote(s: State): State {
  const { vote } = s;
  const pool = vote.stage === 'first' ? candidates(s) : vote.finalists;
  const total = totalVotes(vote.counts, pool);
  if (total === 0 || total > voters(s).length) return s;
  if (vote.stage === 'first') {
    // Дитяча версія: одне голосування, фінал лише між тими, хто має нічию.
    if (kids(s)) {
      const top = leadersOf(vote.counts, pool);
      if (top.length === 1) return eliminate(s, top[0]);
      return { ...s, vote: { ...vote, stage: 'final', finalists: top, counts: [] } };
    }
    const finalists = finalistsOf(vote.counts, pool);
    return { ...s, vote: { ...vote, stage: 'speech', finalists, counts: [] } };
  }
  if (vote.stage === 'final') {
    const top = leadersOf(vote.counts, pool);
    if (top.length === 1) return eliminate(s, top[0]);
    return { ...s, vote: { ...vote, stage: 'tie', finalists: top } };
  }
  return s;
}

// --- Редуктор ----------------------------------------------------------------

export function reduce(s: State, a: Action, rand: () => number = Math.random): State {
  switch (a.type) {
    case 'settings':
      return { ...s, settings: { ...s.settings, ...a.patch } };
    case 'toggleCard': {
      const n = clampPlayers(s.names.length);
      const cards = s.settings.cards;
      if (cards.includes(a.card)) {
        return { ...s, settings: { ...s.settings, cards: cards.filter((c) => c !== a.card) } };
      }
      const current = fitCards(cards, n);
      if (!cardAllowed(a.card, n) || cardsWeight([...current, a.card]) > cardLimit(n)) return s;
      return { ...s, settings: { ...s.settings, cards: [...current, a.card] } };
    }
    case 'randomCards':
      return {
        ...s,
        settings: { ...s.settings, cards: randomCards(clampPlayers(s.names.length), rand) },
      };
    case 'sound':
      return { ...s, sound: !s.sound };
    case 'addName':
    case 'removeName':
      return s;
    case 'toSettings':
      if (s.names.length < MIN_PLAYERS || s.names.length > MAX_PLAYERS) return s;
      return { ...s, phase: 'settings' };
    case 'toSetup':
      return { ...s, phase: 'setup' };
    case 'begin':
      if (s.names.length < MIN_PLAYERS || s.names.length > MAX_PLAYERS) return s;
      return createMatch(s, rand);

    case 'reveal':
      return s.phase === 'deal' ? { ...s, revealed: true } : s;
    case 'nextTurn': {
      if (s.phase !== 'deal' || !s.revealed) return s;
      if (s.turn + 1 < s.players.length) return { ...s, turn: s.turn + 1, revealed: false };
      let next: State = { ...s, phase: 'start', revealed: false };
      if (s.leader !== null)
        next = log(next, `${s.players[s.leader].name} показує картку 🎖️ «Лідер».`);
      return next;
    }

    case 'startNight':
      if (s.phase !== 'start' && s.phase !== 'dusk') return s;
      if (s.queue.length || s.secret) return s;
      return startNight(s);
    case 'nightNext': {
      if (s.phase !== 'night') return s;
      switch (s.nightStep) {
        case 'sleep':
          return { ...s, nightStep: firstNightStep(s) };
        case 'gang':
          return { ...s, nightStep: afterGang(s) };
        case 'agentResult':
          return { ...s, nightStep: afterAgent(s) };
        case 'recruit':
          return { ...s, nightStep: 'mafia' };
        case 'wake':
          return toMorning(s);
        default:
          return s;
      }
    }
    case 'agentCheck': {
      if (s.phase !== 'night' || s.nightStep !== 'agent') return s;
      const agent = s.players.findIndex((p) => p.token === 'agent');
      if (a.target === agent || !s.players[a.target]?.alive) return s;
      return { ...s, nightStep: 'agentResult', agentCheck: a.target };
    }
    case 'recruit': {
      if (s.phase !== 'night' || s.nightStep !== 'mafia') return s;
      const by = recruiter(s);
      if (by === undefined || !recruitTargets(s).includes(a.target)) return s;
      const next = spendCard(s, by);
      return {
        ...next,
        nightStep: 'recruit',
        players: next.players.map((p, i) => (i === a.target ? { ...p, recruited: true } : p)),
      };
    }
    case 'mafiaKill': {
      if (s.phase !== 'night' || s.nightStep !== 'mafia') return s;
      const targets = mafiaTargets(s);
      if (a.target === null ? targets.length > 0 : !targets.includes(a.target)) return s;
      return { ...s, nightStep: 'wake', mafiaTarget: a.target };
    }

    case 'play':
      return play(s, a.player, a.target);
    case 'revealDeath':
      return revealDeath(s);
    case 'shoot': {
      const head = s.queue[0];
      if (!head?.ruleShot) return s;
      return shoot(s, a.target, false);
    }
    case 'nextDeath': {
      const head = s.queue[0];
      if (!head || head.stage === 'announce') return s;
      return { ...s, queue: s.queue.slice(1) };
    }

    case 'secretReveal':
      return s.secret ? { ...s, secret: { ...s.secret, revealed: true } } : s;
    case 'swap':
      return swapTokens(s, a.target);
    case 'secretDone':
      if (!s.secret?.revealed || s.secret.kind === 'swap') return s;
      return { ...s, secret: null };

    case 'toDay':
      if (s.phase !== 'morning' || s.queue.length) return s;
      return { ...s, phase: 'day' };
    case 'toVote':
      if (s.phase !== 'day' || s.queue.length) return s;
      return { ...s, phase: 'vote', vote: EMPTY_VOTE };
    case 'count': {
      if (s.phase !== 'vote') return s;
      const counts = [...s.vote.counts];
      counts[a.player] = Math.max(0, Math.min(voters(s).length, a.value));
      return { ...s, vote: { ...s.vote, counts } };
    }
    case 'submitVote':
      return s.phase === 'vote' ? submitVote(s) : s;
    case 'toFinal': {
      if (s.phase !== 'vote' || s.vote.stage !== 'speech') return s;
      const [only] = s.vote.finalists;
      if (s.vote.finalists.length === 1) return eliminate(s, only);
      return { ...s, vote: { ...s.vote, stage: 'final', counts: [] } };
    }
    case 'revote':
      if (s.phase !== 'vote' || s.vote.stage !== 'tie') return s;
      return {
        ...s,
        vote: { ...s.vote, stage: 'final', counts: [], retries: s.vote.retries + 1 },
      };
    case 'decide': {
      if (s.phase !== 'vote' || s.vote.stage !== 'tie') return s;
      if (s.leader === null || !s.players[s.leader].alive) return s;
      if (!s.vote.finalists.includes(a.target)) return s;
      return eliminate(
        log(s, `Нічия. Лідер ${s.players[s.leader].name} вказує на ${s.players[a.target].name}.`),
        a.target,
      );
    }
    case 'coin': {
      if (s.phase !== 'vote' || s.vote.stage !== 'tie') return s;
      const pool = s.vote.finalists;
      const target = pool[Math.floor(rand() * pool.length)];
      return eliminate(log(s, `Нічия. Жереб випав на ${s.players[target].name}.`), target);
    }

    case 'finish':
      if (!s.players.length) return s;
      return { ...s, phase: 'end', winner: s.winner ?? null, queue: [], secret: null };
    case 'restart':
      return createMatch(s, rand);
    case 'reset':
      return { ...initialState, names: s.names, settings: s.settings, sound: s.sound };
  }
}
