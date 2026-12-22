import { addPlayerName } from '../../shared/utils/players';
import { shuffle } from '../../shared/utils/random';
import {
  MAX_SENTENCE_LENGTH,
  buildPool,
  countBlanks,
  drawSentence,
  hasBlank,
  tally,
  winnersOf,
} from './logic';
import { categories } from './sentences';
import type { Settings, State } from './types';

export const MIN_PLAYERS = 3;

export const initialState: State = {
  phase: 'setup',
  room: '',
  names: [],
  categoryIds: categories.filter((c) => !c.adult).map((c) => c.id),
  rounds: 10,
  sound: true,
  players: [],
  round: 0,
  sentence: null,
  used: [],
  turn: 0,
  revealed: false,
  answers: [],
  votes: [],
  result: null,
  message: '',
  custom: [],
};

export type Action =
  | { type: 'settings'; changes: Partial<Settings> }
  | { type: 'addName'; name: string }
  | { type: 'removeName'; name: string }
  | { type: 'openCustom' }
  | { type: 'closeCustom' }
  | { type: 'addCustom'; text: string }
  | { type: 'removeCustom'; text: string }
  | { type: 'start' }
  | { type: 'newSentence' }
  | { type: 'beginWriting' }
  | { type: 'reveal' }
  | { type: 'submitAnswer'; parts: string[] | null } // null — пропустити хід
  | { type: 'beginVoting' }
  | { type: 'vote'; answer: number | null } // null — утриматися
  | { type: 'nextRound' }
  | { type: 'skipRound' }
  | { type: 'finish' }
  | { type: 'reset' };

export const canStart = (s: State) =>
  s.names.length >= MIN_PLAYERS && buildPool(s.categoryIds, s.custom).length > 0;

export const normalizeSentence = (text: string) => text.trim().replace(/\s+/g, ' ');

export const isValidCustom = (text: string, custom: string[]) => {
  const t = normalizeSentence(text);
  return hasBlank(t) && t.length <= MAX_SENTENCE_LENGTH && !custom.includes(t);
};

function nextRound(state: State, rand: () => number, message = ''): State {
  const base = {
    ...state,
    turn: 0,
    revealed: false,
    answers: [],
    votes: [],
    result: null,
    message,
  };
  if (state.rounds > 0 && state.round >= state.rounds) return { ...base, phase: 'end' };
  const drawn = drawSentence(buildPool(state.categoryIds, state.custom), state.used, rand);
  if (!drawn) return { ...base, phase: 'end' };
  return { ...base, ...drawn, phase: 'card', round: state.round + 1 };
}

const IN_ROUND = ['card', 'write', 'reveal', 'vote'];

export function reduce(state: State, action: Action, rand: () => number = Math.random): State {
  switch (action.type) {
    case 'settings':
      return { ...state, ...action.changes };

    case 'addName': {
      const names = addPlayerName(state.names, action.name);
      return names ? { ...state, names } : state;
    }

    case 'removeName':
      return { ...state, names: state.names.filter((n) => n !== action.name) };

    case 'openCustom':
      return state.phase === 'setup' ? { ...state, phase: 'custom' } : state;

    case 'closeCustom':
      return state.phase === 'custom' ? { ...state, phase: 'setup' } : state;

    case 'addCustom':
      return isValidCustom(action.text, state.custom)
        ? { ...state, custom: [...state.custom, normalizeSentence(action.text)] }
        : state;

    case 'removeCustom':
      return { ...state, custom: state.custom.filter((t) => t !== action.text) };

    case 'start': {
      if (!canStart(state)) return state;
      const players = state.names.map((name) => ({ name, points: 0, roundWins: 0 }));
      return nextRound({ ...state, players, round: 0 }, rand);
    }

    case 'newSentence': {
      if (state.phase !== 'card') return state;
      const drawn = drawSentence(buildPool(state.categoryIds, state.custom), state.used, rand);
      return drawn ? { ...state, ...drawn, message: '' } : state;
    }

    case 'beginWriting':
      return state.phase === 'card'
        ? { ...state, phase: 'write', turn: 0, revealed: false, answers: [], message: '' }
        : state;

    case 'reveal':
      return state.phase === 'write' || state.phase === 'vote'
        ? { ...state, revealed: true }
        : state;

    case 'submitAnswer': {
      if (state.phase !== 'write' || !state.revealed || !state.sentence) return state;
      let answers = state.answers;
      if (action.parts) {
        const parts = action.parts.map((p) => p.trim());
        if (parts.length !== countBlanks(state.sentence.text) || parts.some((p) => !p))
          return state;
        answers = [...answers, { author: state.turn, parts }];
      }
      const turn = state.turn + 1;
      if (turn < state.players.length) return { ...state, answers, turn, revealed: false };
      if (answers.length < 2) {
        return nextRound(state, rand, 'Замало відповідей для голосування — раунд пропущено.');
      }
      return {
        ...state,
        answers: shuffle(answers, rand),
        phase: 'reveal',
        turn: 0,
        revealed: false,
      };
    }

    case 'beginVoting':
      return state.phase === 'reveal'
        ? { ...state, phase: 'vote', turn: 0, revealed: false, votes: [] }
        : state;

    case 'vote': {
      if (state.phase !== 'vote' || !state.revealed) return state;
      const choice = action.answer;
      if (choice !== null) {
        const answer = state.answers[choice];
        // Немає такої відповіді або це власна: за себе голосувати не можна.
        if (!answer || answer.author === state.turn) return state;
      }
      const votes = [...state.votes, choice];
      const turn = state.turn + 1;
      if (turn < state.players.length) return { ...state, votes, turn, revealed: false };

      const counts = tally(state.answers.length, votes);
      const winners = winnersOf(counts);
      const authors = new Set(winners.map((i) => state.answers[i].author));
      const players = state.players.map((p, i) =>
        authors.has(i) ? { ...p, points: p.points + 1, roundWins: p.roundWins + 1 } : p,
      );
      return {
        ...state,
        votes,
        players,
        turn: 0,
        revealed: false,
        result: { counts, winners },
        phase: 'results',
      };
    }

    case 'nextRound':
      return state.phase === 'results' ? nextRound(state, rand) : state;

    case 'skipRound':
      return IN_ROUND.includes(state.phase) ? nextRound(state, rand, 'Раунд пропущено.') : state;

    case 'finish':
      return state.players.length
        ? { ...state, phase: 'end', revealed: false, message: '' }
        : state;

    case 'reset':
      return {
        ...state,
        phase: 'setup',
        players: [],
        round: 0,
        sentence: null,
        turn: 0,
        revealed: false,
        answers: [],
        votes: [],
        result: null,
        message: '',
      };
  }
}
