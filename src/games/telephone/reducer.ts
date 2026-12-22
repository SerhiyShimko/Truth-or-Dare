import { tally, winnersOf } from '../../shared/utils/votes';
import {
  MIN_PLAYERS,
  NO_ANSWER,
  POINTS_PER_AWARD,
  candidates,
  chainFor,
  drawPhrase,
  firstStage,
  isValidBallot,
  kindOfStage,
  normalizeText,
  pickPlayers,
  stageCount,
} from './logic';
import { RANDOM_CATEGORY } from './phrases';
import type { Award, Ballot, Chain, Phase, Settings, State, Stroke } from './types';

export const initialState: State = {
  phase: 'setup',
  backTo: 'setup',
  room: '',
  names: [],
  categoryId: RANDOM_CATEGORY.id,
  rounds: 1,
  length: 0,
  drawTimer: 90,
  writeTimer: 60,
  starterMode: 'random',
  scoreMode: 'fun',
  custom: [],
  sound: true,
  players: [],
  benched: [],
  round: 0,
  chains: [],
  stage: 0,
  turn: 0,
  revealed: false,
  draft: null,
  used: [],
  revealChain: 0,
  revealStep: 1,
  ballots: [],
  awards: [],
  history: [],
  message: '',
};

export type Action =
  | { type: 'settings'; changes: Partial<Settings> }
  | { type: 'toSettings' }
  | { type: 'toSetup' }
  | { type: 'addCustom'; text: string }
  | { type: 'removeCustom'; text: string }
  | { type: 'start' }
  | { type: 'rerollStarter' }
  | { type: 'beginTurns' }
  | { type: 'reveal' }
  | { type: 'saveDraft'; draft: { strokes?: Stroke[]; text?: string } }
  | { type: 'submitText'; text: string; timedOut?: boolean }
  | { type: 'submitDrawing'; strokes: Stroke[]; timedOut?: boolean }
  | { type: 'revealNext' }
  | { type: 'revealAll' }
  | { type: 'nextChain' }
  | { type: 'showChain'; chain: number }
  | { type: 'beginVoting' }
  | { type: 'vote'; ballot: Ballot }
  | { type: 'nextRound' }
  | { type: 'finishGame' }
  | { type: 'openGallery' }
  | { type: 'closeGallery' }
  | { type: 'reset' };

const IN_GAME: Phase[] = ['starter', 'turn', 'reveal', 'vote', 'results'];

// Новий раунд: свіжі ланцюжки й фрази. Гравці не змінюються.
function newRound(state: State, rand: () => number): State {
  if (state.round >= state.rounds) return { ...state, phase: 'end' };
  let used = state.used;
  const n = state.players.length;
  let chains: Chain[];
  if (state.starterMode === 'own') {
    chains = state.players.map((_, owner) => ({ owner, categoryId: 'own', steps: [] }));
  } else {
    const shared =
      state.starterMode === 'same' ? drawPhrase(state.categoryId, state.custom, used, rand) : null;
    if (shared) used = shared.used;
    chains = Array.from({ length: n }, (_, owner) => {
      const phrase = shared ?? drawPhrase(state.categoryId, state.custom, used, rand);
      used = phrase.used;
      return {
        owner,
        categoryId: phrase.categoryId,
        steps: [{ kind: 'text', author: null, text: phrase.text }],
      };
    });
  }
  return {
    ...state,
    phase: 'starter',
    round: state.round + 1,
    chains,
    used,
    stage: firstStage(state.starterMode),
    turn: 0,
    revealed: false,
    draft: null,
    revealChain: 0,
    revealStep: 1,
    ballots: [],
    awards: [],
    message: '',
  };
}

// Хід записано: наступний гравець або наступний етап; після останнього — показ.
function advance(state: State, chains: Chain[], message = ''): State {
  const n = state.players.length;
  const last = stageCount(n, state.length, state.starterMode);
  let { stage, turn } = state;
  turn += 1;
  if (turn >= n) {
    turn = 0;
    stage += 1;
  }
  const base = { ...state, chains, draft: null, revealed: false, message };
  if (stage > last) {
    return {
      ...base,
      phase: 'reveal',
      stage,
      turn: 0,
      revealChain: 0,
      revealStep: 1,
      history: [...state.history, { round: state.round, chains }],
    };
  }
  return { ...base, stage, turn };
}

function appendStep(state: State, step: Chain['steps'][number]): Chain[] {
  const c = chainFor(state.turn, state.stage, state.players.length, state.starterMode);
  return state.chains.map((chain, i) =>
    i === c ? { ...chain, steps: [...chain.steps, step] } : chain,
  );
}

// Підсумок голосування: 2 бали кожному автору-переможцю в кожній номінації.
function closeVoting(state: State, ballots: Ballot[]): State {
  const all = candidates(state.chains);
  const awards: Award[] = (['drawing', 'text', 'chain'] as const).map((category) => {
    const list = all[category];
    const counts = tally(
      list.length,
      ballots.map((b) => b[category]),
    );
    const winners = winnersOf(counts);
    const authors = [...new Set(winners.map((i) => list[i].author).filter((a) => a >= 0))];
    return { category, counts, winners, authors };
  });
  const gained = state.players.map((_, i) =>
    awards.reduce((sum, a) => sum + (a.authors.includes(i) ? POINTS_PER_AWARD : 0), 0),
  );
  return {
    ...state,
    ballots,
    awards,
    players: state.players.map((p, i) => ({ ...p, points: p.points + gained[i] })),
    phase: 'results',
    turn: 0,
    revealed: false,
  };
}

export function reduce(state: State, action: Action, rand: () => number = Math.random): State {
  switch (action.type) {
    case 'settings':
      return { ...state, ...action.changes };

    case 'toSettings':
      return state.phase === 'setup' && state.names.length >= MIN_PLAYERS
        ? { ...state, phase: 'settings' }
        : state;

    case 'toSetup':
      return state.phase === 'settings' ? { ...state, phase: 'setup' } : state;

    case 'addCustom': {
      const text = normalizeText(action.text);
      return text && !state.custom.includes(text)
        ? { ...state, custom: [...state.custom, text] }
        : state;
    }

    case 'removeCustom':
      return { ...state, custom: state.custom.filter((t) => t !== action.text) };

    case 'start': {
      if (state.names.length < MIN_PLAYERS) return state;
      const { playing, benched } = pickPlayers(state.names, rand);
      const players = playing.map((name) => ({ name, points: 0 }));
      return newRound({ ...state, players, benched, round: 0, history: [], used: [] }, rand);
    }

    case 'rerollStarter': {
      if (state.phase !== 'starter' || state.starterMode !== 'same') return state;
      const phrase = drawPhrase(state.categoryId, state.custom, state.used, rand);
      return {
        ...state,
        used: phrase.used,
        chains: state.chains.map((ch) => ({
          ...ch,
          categoryId: phrase.categoryId,
          steps: [{ kind: 'text', author: null, text: phrase.text }],
        })),
      };
    }

    case 'beginTurns':
      return state.phase === 'starter' ? { ...state, phase: 'turn', revealed: false } : state;

    case 'reveal':
      return state.phase === 'turn' || state.phase === 'vote'
        ? { ...state, revealed: true }
        : state;

    case 'saveDraft':
      return state.phase === 'turn' && state.revealed ? { ...state, draft: action.draft } : state;

    case 'submitText': {
      const kind = kindOfStage(state.stage);
      if (state.phase !== 'turn' || !state.revealed || (kind !== 'text' && kind !== 'phrase'))
        return state;
      const text = normalizeText(action.text);
      if (!text && !action.timedOut) return state;
      const step = {
        kind: 'text' as const,
        author: state.turn,
        text: text || NO_ANSWER,
        ...(action.timedOut ? { timedOut: true } : {}),
      };
      return advance(state, appendStep(state, step), action.timedOut ? 'Час вийшов.' : '');
    }

    case 'submitDrawing': {
      if (state.phase !== 'turn' || !state.revealed || kindOfStage(state.stage) !== 'drawing')
        return state;
      if (!action.strokes.length && !action.timedOut) return state;
      const step = {
        kind: 'drawing' as const,
        author: state.turn,
        strokes: action.strokes,
        ...(action.timedOut ? { timedOut: true } : {}),
      };
      return advance(
        state,
        appendStep(state, step),
        action.timedOut ? 'Час вийшов — малюнок збережено.' : '',
      );
    }

    case 'revealNext': {
      if (state.phase !== 'reveal') return state;
      const steps = state.chains[state.revealChain].steps.length;
      return { ...state, revealStep: Math.min(steps, state.revealStep + 1) };
    }

    case 'revealAll':
      return state.phase === 'reveal'
        ? { ...state, revealStep: state.chains[state.revealChain].steps.length }
        : state;

    case 'nextChain':
      return state.phase === 'reveal' && state.revealChain + 1 < state.chains.length
        ? { ...state, revealChain: state.revealChain + 1, revealStep: 1 }
        : state;

    case 'showChain':
      return state.phase === 'reveal' && state.chains[action.chain]
        ? { ...state, revealChain: action.chain, revealStep: 1 }
        : state;

    case 'beginVoting':
      return state.phase === 'reveal' && state.scoreMode === 'contest'
        ? { ...state, phase: 'vote', turn: 0, revealed: false, ballots: [] }
        : state;

    case 'vote': {
      if (state.phase !== 'vote' || !state.revealed) return state;
      // Один бюлетень на учасника; за свої роботи голосувати не можна.
      if (state.ballots.length !== state.turn) return state;
      if (!isValidBallot(candidates(state.chains), action.ballot, state.turn)) return state;
      const ballots = [...state.ballots, action.ballot];
      if (ballots.length < state.players.length)
        return { ...state, ballots, turn: state.turn + 1, revealed: false };
      return closeVoting(state, ballots);
    }

    case 'nextRound': {
      const ready =
        state.phase === 'results' || (state.phase === 'reveal' && state.scoreMode === 'fun');
      return ready ? newRound(state, rand) : state;
    }

    case 'finishGame': {
      if (!IN_GAME.includes(state.phase)) return state;
      // Незакінчені ланцюжки теж зберігаємо, щоб уже намальоване не загубилося.
      const unfinished =
        (state.phase === 'starter' || state.phase === 'turn') &&
        state.chains.some((ch) => ch.steps.some((st) => st.author !== null));
      return {
        ...state,
        phase: 'end',
        revealed: false,
        draft: null,
        message: '',
        history: unfinished
          ? [...state.history, { round: state.round, chains: state.chains }]
          : state.history,
      };
    }

    case 'openGallery':
      return state.phase === 'setup' || state.phase === 'end'
        ? { ...state, backTo: state.phase, phase: 'gallery' }
        : state;

    case 'closeGallery':
      return state.phase === 'gallery' ? { ...state, phase: state.backTo } : state;

    case 'reset':
      return {
        ...initialState,
        room: state.room,
        categoryId: state.categoryId,
        rounds: state.rounds,
        length: state.length,
        drawTimer: state.drawTimer,
        writeTimer: state.writeTimer,
        starterMode: state.starterMode,
        scoreMode: state.scoreMode,
        custom: state.custom,
        sound: state.sound,
      };
  }
}
