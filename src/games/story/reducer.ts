import { addPlayerName } from '../../shared/utils/players';
import { tally, winnersOf } from '../../shared/utils/votes';
import {
  MAX_LINE_LENGTH,
  POINTS_FOR_WIN,
  authoredLines,
  buildQueue,
  canVoteFor,
  checkLine,
  drawStarter,
  normalizeLine,
  pickCategory,
} from './logic';
import { RANDOM_CATEGORY } from './starters';
import type { Settings, State, Story } from './types';

export const MIN_PLAYERS = 2;

export const initialState: State = {
  phase: 'setup',
  room: '',
  names: [],
  categoryId: RANDOM_CATEGORY.id,
  perPlayer: 2,
  rounds: 3,
  timer: 60,
  order: 'random',
  view: 'open',
  sound: true,
  players: [],
  round: 0,
  story: null,
  stories: [],
  queue: [],
  turn: 0,
  revealed: false,
  used: [],
  message: '',
};

export type Action =
  | { type: 'settings'; changes: Partial<Settings> }
  | { type: 'addName'; name: string }
  | { type: 'removeName'; name: string }
  | { type: 'toSettings' }
  | { type: 'toSetup' }
  | { type: 'start' }
  | { type: 'newStarter' }
  | { type: 'customStarter'; text: string }
  | { type: 'beginStory' }
  | { type: 'reveal' }
  | { type: 'submitLine'; text: string | null; timedOut?: boolean } // null — пропуск ходу
  | { type: 'finishStory' }
  | { type: 'beginVoting' }
  | { type: 'vote'; line: number | null } // null — утриматися
  | { type: 'nextRound' }
  | { type: 'finishGame' }
  | { type: 'reset' };

const emptyStory = (round: number, categoryId: string, starter: string): Story => ({
  round,
  categoryId,
  lines: [{ author: null, text: starter }],
  votes: [],
  counts: [],
  winners: [],
  voted: false,
});

function newRound(state: State, rand: () => number, message = ''): State {
  const base = { ...state, story: null, queue: [], turn: 0, revealed: false, message };
  if (state.round >= state.rounds) return { ...base, phase: 'end' };
  const category = pickCategory(state.categoryId, rand);
  const starter = drawStarter(category, state.used, rand);
  return {
    ...base,
    phase: 'start',
    round: state.round + 1,
    used: starter.used,
    story: emptyStory(state.round + 1, category.id, starter.text),
    queue: buildQueue(state.players.length, state.perPlayer, state.order, rand),
  };
}

// Історію дописано: показуємо її повністю або пропускаємо раунд, якщо ніхто нічого не написав.
function finishStory(state: State, rand: () => number, message = ''): State {
  if (!state.story || !authoredLines(state.story).length) {
    return newRound(state, rand, 'Ніхто не дописав жодного речення — раунд пропущено.');
  }
  return { ...state, phase: 'story', turn: 0, revealed: false, message };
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

    case 'toSettings':
      return state.phase === 'setup' && state.names.length >= MIN_PLAYERS
        ? { ...state, phase: 'settings' }
        : state;

    case 'toSetup':
      return state.phase === 'settings' ? { ...state, phase: 'setup' } : state;

    case 'start': {
      if (state.names.length < MIN_PLAYERS) return state;
      const players = state.names.map((name) => ({ name, points: 0 }));
      return newRound({ ...state, players, round: 0, stories: [] }, rand);
    }

    case 'newStarter': {
      if (state.phase !== 'start' || !state.story) return state;
      const category = pickCategory(state.categoryId, rand);
      const starter = drawStarter(category, state.used, rand);
      return {
        ...state,
        used: starter.used,
        story: emptyStory(state.round, category.id, starter.text),
      };
    }

    case 'customStarter': {
      const text = normalizeLine(action.text);
      if (state.phase !== 'start' || !state.story || !text || text.length > MAX_LINE_LENGTH) {
        return state;
      }
      return { ...state, story: { ...state.story, lines: [{ author: null, text }] } };
    }

    case 'beginStory':
      return state.phase === 'start'
        ? { ...state, phase: 'write', turn: 0, revealed: false, message: '' }
        : state;

    case 'reveal':
      return state.phase === 'write' || state.phase === 'vote'
        ? { ...state, revealed: true }
        : state;

    case 'submitLine': {
      if (state.phase !== 'write' || !state.revealed || !state.story) return state;
      let story = state.story;
      if (action.text !== null) {
        const check = checkLine(action.text);
        if (!check.ok) return state;
        story = {
          ...story,
          lines: [...story.lines, { author: state.queue[state.turn], text: check.text }],
        };
      }
      const message = action.timedOut
        ? `Час вийшов${action.text === null ? ' — хід пропущено' : ''}.`
        : '';
      const turn = state.turn + 1;
      if (turn >= state.queue.length) return finishStory({ ...state, story }, rand, message);
      return { ...state, story, turn, revealed: false, message };
    }

    case 'finishStory':
      return state.phase === 'write' ? finishStory(state, rand) : state;

    case 'beginVoting':
      return state.phase === 'story'
        ? {
            ...state,
            phase: 'vote',
            turn: 0,
            revealed: false,
            message: '',
            story: { ...state.story!, votes: [] },
          }
        : state;

    case 'vote': {
      if (state.phase !== 'vote' || !state.revealed || !state.story) return state;
      const story = state.story;
      // Один голос на учасника; лише за чуже речення.
      if (story.votes.length !== state.turn) return state;
      if (action.line !== null && !canVoteFor(story, action.line, state.turn)) return state;
      const votes = [...story.votes, action.line];
      const turn = state.turn + 1;
      if (turn < state.players.length) {
        return { ...state, story: { ...story, votes }, turn, revealed: false };
      }
      const counts = tally(story.lines.length, votes);
      const winners = winnersOf(counts);
      const authors = new Set(winners.map((i) => story.lines[i].author));
      const players = state.players.map((p, i) =>
        authors.has(i) ? { ...p, points: p.points + POINTS_FOR_WIN } : p,
      );
      const done: Story = { ...story, votes, counts, winners, voted: true };
      return {
        ...state,
        players,
        story: done,
        stories: [...state.stories, done],
        turn: 0,
        revealed: false,
        phase: 'results',
      };
    }

    case 'nextRound':
      return state.phase === 'results' ? newRound(state, rand) : state;

    case 'finishGame': {
      if (!state.players.length) return state;
      // Незавершену історію зберігаємо без голосування, щоб її можна було перечитати.
      const story = state.story;
      const keep =
        story &&
        state.phase !== 'results' &&
        state.phase !== 'end' &&
        authoredLines(story).length > 0;
      return {
        ...state,
        phase: 'end',
        revealed: false,
        message: '',
        stories: keep
          ? [...state.stories, { ...story, votes: [], counts: [], winners: [] }]
          : state.stories,
      };
    }

    case 'reset':
      return {
        ...state,
        phase: 'setup',
        players: [],
        round: 0,
        story: null,
        stories: [],
        queue: [],
        turn: 0,
        revealed: false,
        message: '',
      };
  }
}
