import { addPlayerName } from '../../shared/utils/players';
import { MIN_PLAYERS, applyResult, buildSlots, checkFact, orderFacts, scoreFact } from './logic';
import { RANDOM_TOPIC } from './topics';
import type { FactResult, Settings, State } from './types';

export const initialState: State = {
  phase: 'setup',
  room: '',
  names: [],
  topicId: RANDOM_TOPIC.id,
  perPlayer: 1,
  rounds: 2,
  writeTimer: 90,
  guessTimer: 30,
  shuffleFacts: true,
  sound: true,
  players: [],
  round: 0,
  slots: [],
  turn: 0,
  revealed: false,
  facts: [],
  factIndex: 0,
  guesses: [],
  results: [],
  message: '',
};

export type Action =
  | { type: 'settings'; changes: Partial<Settings> }
  | { type: 'addName'; name: string }
  | { type: 'removeName'; name: string }
  | { type: 'toTopics' }
  | { type: 'toSetup' }
  | { type: 'start' }
  | { type: 'reveal' }
  | { type: 'submitFact'; text: string | null; timedOut?: boolean } // null — пропустити факт
  | { type: 'beginGuessing' }
  | { type: 'guess'; guess: number | null; timedOut?: boolean } // null — не встиг(ла)
  | { type: 'pass' } // автор факту передає хід далі
  | { type: 'skipFact' }
  | { type: 'nextFact' }
  | { type: 'nextRound' }
  | { type: 'finishGame' }
  | { type: 'reset' };

function newRound(state: State, rand: () => number, message = ''): State {
  if (state.round >= state.rounds) return { ...state, phase: 'end', message };
  return {
    ...state,
    phase: 'write',
    round: state.round + 1,
    slots: buildSlots(state.players.length, state.perPlayer, state.topicId, rand),
    turn: 0,
    revealed: false,
    facts: [],
    factIndex: 0,
    guesses: [],
    message,
  };
}

// Після останнього факту раунду — підсумки раунду або фінал.
function afterFact(state: State): State {
  const factIndex = state.factIndex + 1;
  if (factIndex < state.facts.length) {
    return {
      ...state,
      phase: 'show',
      factIndex,
      guesses: [],
      turn: 0,
      revealed: false,
      message: '',
    };
  }
  return {
    ...state,
    phase: state.round >= state.rounds ? 'end' : 'round-end',
    guesses: [],
    turn: 0,
    revealed: false,
    message: '',
  };
}

const currentFact = (s: State) => s.facts[s.factIndex];

// Підрахунок, коли проголосували всі.
function closeVoting(state: State, guesses: State['guesses']): State {
  const fact = currentFact(state);
  const score = scoreFact(fact, guesses, state.players.length);
  const result: FactResult = { round: state.round, fact, guesses, ...score, skipped: false };
  return {
    ...state,
    guesses,
    players: applyResult(state.players, score),
    results: [...state.results, result],
    phase: 'reveal',
    turn: 0,
    revealed: false,
  };
}

function recordGuess(state: State, guess: State['guesses'][number]): State {
  const guesses = [...state.guesses, guess];
  const turn = state.turn + 1;
  if (turn < state.players.length) return { ...state, guesses, turn, revealed: false, message: '' };
  return closeVoting(state, guesses);
}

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

    case 'toTopics':
      return state.phase === 'setup' && state.names.length >= MIN_PLAYERS
        ? { ...state, phase: 'topics' }
        : state;

    case 'toSetup':
      return state.phase === 'topics' ? { ...state, phase: 'setup' } : state;

    case 'start': {
      if (state.names.length < MIN_PLAYERS) return state;
      const players = state.names.map((name) => ({ name, points: 0, correct: 0, wrong: 0 }));
      return newRound({ ...state, players, round: 0, results: [] }, rand);
    }

    case 'reveal':
      return state.phase === 'write' || state.phase === 'guess'
        ? { ...state, revealed: true }
        : state;

    case 'submitFact': {
      if (state.phase !== 'write' || !state.revealed) return state;
      const slot = state.slots[state.turn];
      let facts = state.facts;
      if (action.text !== null) {
        const check = checkFact(action.text);
        if (!check.ok) return state;
        facts = [
          ...facts,
          {
            id: `${state.round}-${state.turn}`,
            author: slot.player,
            text: check.text,
            topicId: slot.topicId,
          },
        ];
      }
      const message = action.timedOut ? 'Час вийшов.' : '';
      const turn = state.turn + 1;
      if (turn < state.slots.length) {
        // Той самий гравець пише наступний факт без передачі; інакше екран закривається.
        const samePlayer = state.slots[turn].player === slot.player;
        return { ...state, facts, turn, revealed: samePlayer, message };
      }
      if (!facts.length)
        return newRound(
          { ...state, facts },
          rand,
          'Ніхто не написав жодного факту — раунд пропущено.',
        );
      return {
        ...state,
        facts: orderFacts(facts, state.shuffleFacts, rand),
        factIndex: 0,
        phase: 'show',
        turn: 0,
        revealed: false,
        guesses: [],
        message: '',
      };
    }

    case 'beginGuessing':
      return state.phase === 'show'
        ? { ...state, phase: 'guess', turn: 0, revealed: false, guesses: [] }
        : state;

    case 'guess': {
      if (state.phase !== 'guess' || !state.revealed) return state;
      const voter = state.turn;
      const fact = currentFact(state);
      // Один голос на учасника; автор не голосує; себе обрати не можна.
      if (state.guesses.length !== voter || fact.author === voter) return state;
      const g = action.guess;
      if (g !== null && (g === voter || g < 0 || g >= state.players.length)) return state;
      const next = recordGuess(state, { voter, guess: g });
      return action.timedOut && next.phase === 'guess' ? { ...next, message: 'Час вийшов.' } : next;
    }

    case 'pass': {
      if (state.phase !== 'guess' || !state.revealed) return state;
      if (state.guesses.length !== state.turn || currentFact(state).author !== state.turn)
        return state;
      return recordGuess(state, { voter: state.turn, guess: null, pass: true });
    }

    case 'skipFact': {
      if (state.phase !== 'show' && state.phase !== 'guess') return state;
      const fact = currentFact(state);
      const skipped: FactResult = {
        round: state.round,
        fact,
        guesses: [],
        correct: [],
        wrong: [],
        points: state.players.map(() => 0),
        skipped: true,
      };
      return afterFact({ ...state, results: [...state.results, skipped] });
    }

    case 'nextFact':
      return state.phase === 'reveal' ? afterFact(state) : state;

    case 'nextRound':
      return state.phase === 'round-end' ? newRound(state, rand) : state;

    case 'finishGame':
      return state.players.length
        ? { ...state, phase: 'end', revealed: false, message: '' }
        : state;

    case 'reset':
      return {
        ...state,
        phase: 'setup',
        players: [],
        round: 0,
        slots: [],
        turn: 0,
        revealed: false,
        facts: [],
        factIndex: 0,
        guesses: [],
        results: [],
        message: '',
      };
  }
}
