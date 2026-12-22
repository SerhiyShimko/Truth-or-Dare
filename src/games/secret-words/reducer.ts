import { shuffle } from '../../shared/utils/random';
import { CHALLENGES, BONUS, TWISTS } from './content/extras';
import type { GenreId } from './content/songs';
import { PACKS } from './content/words';
import { autoMatches } from './logic/match';
import { pickPrompt, promptText } from './logic/prompts';
import {
  debatePairs,
  defaultDurations,
  ROUNDS,
  roundOrder,
  stagesFor,
  TEMPLATES,
} from './logic/rounds';
import { scorePerformance } from './logic/scoring';
import {
  autoAssign,
  defaultDrafts,
  MAX_TEAMS,
  MIN_TEAMS,
  reconcile,
  teamProblems,
  TEAM_EMOJI,
} from './logic/teams';
import { pickWords, replacementFor } from './logic/words';
import type {
  Guess,
  MatchSettings,
  Performance,
  RoundType,
  Segment,
  State,
  TeamDraft,
  TemplateId,
  TimerState,
} from './types';

export const MAX_REPLACEMENTS = 3;
const SEEN_LIMIT = 1500;

export const DEFAULT_SETTINGS: MatchSettings = {
  template: 'standard',
  rounds: TEMPLATES.standard.rounds,
  level: 'mixed',
  packs: [...PACKS],
  adult: false,
  prep: 15,
  durations: defaultDurations(),
  guessTime: 0,
  timers: true,
  autoAdvance: false,
  penalty: false,
  perfectBonus: false,
  twists: true,
  finalBonus: true,
  challenge: true,
};

export const initialState: State = {
  phase: 'setup',
  sound: true,
  names: [],
  teamCount: 2,
  drafts: defaultDrafts(),
  assign: {},
  settings: DEFAULT_SETTINGS,
  teams: [],
  roundIndex: 0,
  segments: [],
  segIndex: 0,
  step: 'private',
  sub: 0,
  revealed: false,
  performances: [],
  guesses: [],
  timer: null,
  events: [],
  nextPerformer: [],
  usedWords: [],
  usedPrompts: [],
  seen: { words: [], prompts: [] },
  bonus: null,
  challenge: null,
};

export type Action =
  | { type: 'sound' }
  | { type: 'addName'; name: string }
  | { type: 'removeName'; name: string }
  | { type: 'teamCount'; count: number }
  | { type: 'shuffle' }
  | { type: 'solo' }
  | { type: 'move'; name: string }
  | { type: 'draft'; index: number; patch: Partial<TeamDraft> }
  | { type: 'cycleEmoji'; index: number }
  | { type: 'captain'; team: number; name: string | null }
  | { type: 'toSettings' }
  | { type: 'toSetup' }
  | { type: 'settings'; patch: Partial<MatchSettings> }
  | { type: 'template'; id: Exclude<TemplateId, 'custom'> }
  | { type: 'toggleRound'; round: RoundType }
  | { type: 'moveRound'; index: number; dir: -1 | 1 }
  | { type: 'duration'; round: RoundType; seconds: number }
  | { type: 'togglePack'; pack: string }
  | { type: 'start' }
  | { type: 'beginShow' }
  | { type: 'toSegment' }
  | { type: 'reveal' }
  | { type: 'replaceWord'; index: number }
  | { type: 'setGenre'; genre: GenreId }
  | { type: 'ready' }
  | { type: 'timerStart'; now: number }
  | { type: 'timerPause'; now: number }
  | { type: 'timerDone' }
  | { type: 'showTwist'; perf: number }
  | { type: 'guessInput'; perf: number; index: number; value: string }
  | { type: 'lockGuesses' }
  | { type: 'toggleUsed'; index: number }
  | { type: 'setMatch'; team: number; index: number; word: number | null }
  | { type: 'confirmPerf' }
  | { type: 'nextSegment' }
  | { type: 'nextRound' }
  | { type: 'bonusWinner'; team: number | null }
  | { type: 'adjust'; team: number; points: number; reason: string }
  | { type: 'challenge'; to: number; text: string }
  | { type: 'finish' }
  | { type: 'restart' }
  | { type: 'reset' };

export function effectiveAssign(s: State) {
  return reconcile(s.names, s.assign, s.teamCount);
}

// --- Старт матчу -----------------------------------------------------------------

function startMatch(s: State): State {
  const assign = effectiveAssign(s);
  const teams = s.drafts.slice(0, s.teamCount).map((d, t) => {
    const players = s.names.filter((n) => assign[n] === t);
    return {
      name: d.name.trim() || `Команда ${t + 1}`,
      color: d.color,
      emoji: d.emoji,
      players,
      captain: d.captain && players.includes(d.captain) ? d.captain : null,
    };
  });
  return {
    ...s,
    assign,
    phase: 'intro',
    teams,
    roundIndex: 0,
    segments: [],
    segIndex: 0,
    step: 'private',
    sub: 0,
    revealed: false,
    performances: [],
    guesses: [],
    timer: null,
    events: [],
    nextPerformer: teams.map(() => 0),
    usedWords: [],
    usedPrompts: [],
    bonus: null,
    challenge: null,
  };
}

function makePerformance(
  s: State,
  type: RoundType,
  team: number,
  side: 0 | 1 | null,
  prompt: Performance['prompt'] | null,
  rand: () => number,
): { state: State; perf: Performance } {
  const players = s.teams[team].players;
  let nextPerformer = s.nextPerformer;
  let performers = players;
  if (!ROUNDS[type].team) {
    performers = [players[s.nextPerformer[team] % players.length]];
    nextPerformer = s.nextPerformer.map((v, i) => (i === team ? v + 1 : v));
  }
  const p =
    prompt ??
    pickPrompt(type, {
      adult: s.settings.adult,
      used: s.usedPrompts,
      seen: s.seen.prompts,
      players: performers,
      rand,
    });
  const words = pickWords({
    settings: s.settings,
    used: s.usedWords,
    seen: s.seen.words,
    topic: promptText(p),
    rand,
  });
  const perf: Performance = {
    id: s.performances.length,
    round: s.roundIndex,
    type,
    team,
    performers,
    prompt: p,
    side,
    words,
    replaced: 0,
    twist: s.settings.twists ? TWISTS[Math.floor(rand() * TWISTS.length)] : null,
    twistShown: false,
    used: words.map(() => true),
    confirmed: false,
  };
  return {
    perf,
    state: {
      ...s,
      nextPerformer,
      performances: [...s.performances, perf],
      usedWords: [...s.usedWords, ...words.map((w) => w.text)],
      usedPrompts: s.usedPrompts.includes(p.id) ? s.usedPrompts : [...s.usedPrompts, p.id],
    },
  };
}

function startRound(s: State, roundIndex: number, rand: () => number): State {
  const type = s.settings.rounds[roundIndex];
  const order = roundOrder(s.teams.length, roundIndex);
  const seconds = s.settings.durations[type];
  let next: State = { ...s, roundIndex };
  const segments: Segment[] = [];
  if (type === 'debate') {
    for (const pair of debatePairs(order)) {
      const a = makePerformance(next, type, pair.a, 0, null, rand);
      next = a.state;
      const perfs = [a.perf.id];
      if (pair.b !== null) {
        const b = makePerformance(next, type, pair.b, 1, a.perf.prompt, rand);
        next = b.state;
        perfs.push(b.perf.id);
      }
      const teams = pair.b === null ? [pair.a] : [pair.a, pair.b];
      segments.push({
        perfs,
        stages: stagesFor(type, teams, pair.sparring, s.settings.prep, seconds),
        sparring: pair.sparring,
      });
    }
  } else {
    for (const team of order) {
      const made = makePerformance(next, type, team, null, null, rand);
      next = made.state;
      segments.push({
        perfs: [made.perf.id],
        stages: stagesFor(type, [team], null, s.settings.prep, seconds),
        sparring: null,
      });
    }
  }
  return {
    ...next,
    phase: 'roundIntro',
    segments,
    segIndex: 0,
    step: 'private',
    sub: 0,
    revealed: false,
    timer: null,
  };
}

function rememberSeen(s: State): State['seen'] {
  const words = [...new Set([...s.seen.words, ...s.usedWords])].slice(-SEEN_LIMIT);
  const prompts = [...new Set([...s.seen.prompts, ...s.usedPrompts])].slice(-SEEN_LIMIT);
  return { words, prompts };
}

function toFinal(s: State, rand: () => number): State {
  return {
    ...s,
    phase: 'final',
    timer: null,
    seen: rememberSeen(s),
    challenge: s.settings.challenge
      ? { to: null, text: null, options: shuffle(CHALLENGES, rand).slice(0, 3) }
      : null,
  };
}

// --- Етапи виступу ---------------------------------------------------------------

export function currentSegment(s: State): Segment | undefined {
  return s.segments[s.segIndex];
}

function timerFor(seg: Segment, stage: number): TimerState {
  const seconds = seg.stages[stage].seconds;
  return { stage, total: seconds, left: seconds, endsAt: null };
}

// Команди, які вгадують у цьому сегменті, — у черговості, що зсувається.
export function guessTeams(s: State) {
  const seg = currentSegment(s);
  if (!seg) return [];
  const ids = new Set(seg.perfs);
  const teams: number[] = [];
  for (const g of s.guesses) if (ids.has(g.perf) && !teams.includes(g.team)) teams.push(g.team);
  return teams;
}

function startGuessing(s: State): State {
  const seg = currentSegment(s)!;
  const order = roundOrder(s.teams.length, s.roundIndex + s.segIndex + 1);
  const guesses: Guess[] = [];
  for (const team of order) {
    for (const id of seg.perfs) {
      if (s.performances[id].team === team) continue;
      guesses.push({ team, perf: id, words: ['', '', ''], matches: [], locked: false });
    }
  }
  return {
    ...s,
    step: 'guess',
    sub: 0,
    revealed: false,
    timer: null,
    guesses: [...s.guesses, ...guesses],
  };
}

function startReveal(s: State): State {
  const seg = currentSegment(s)!;
  const ids = new Set(seg.perfs);
  const guesses = s.guesses.map((g) => {
    if (!ids.has(g.perf)) return g;
    const words = s.performances[g.perf].words.map((w) => w.text);
    return { ...g, matches: autoMatches(g.words, words) };
  });
  return { ...s, guesses, step: 'reveal', sub: 0 };
}

function updatePerf(s: State, id: number, patch: Partial<Performance>): State {
  return { ...s, performances: s.performances.map((p) => (p.id === id ? { ...p, ...patch } : p)) };
}

// --- Редуктор ----------------------------------------------------------------------

export function reduce(s: State, a: Action, rand: () => number = Math.random): State {
  switch (a.type) {
    case 'sound':
      return { ...s, sound: !s.sound };
    case 'addName':
    case 'removeName':
      return s;

    case 'teamCount': {
      const count = Math.min(MAX_TEAMS, Math.max(MIN_TEAMS, a.count));
      // Нова кількість команд — гравці розподіляються рівномірно, щоб жодна не лишилась порожньою.
      const assign: Record<string, number> = {};
      s.names.forEach((n, i) => (assign[n] = i % count));
      return { ...s, teamCount: count, assign };
    }
    case 'shuffle':
      return { ...s, assign: autoAssign(s.names, s.teamCount, rand) };
    case 'solo': {
      if (s.names.length < MIN_TEAMS || s.names.length > MAX_TEAMS) return s;
      const assign: Record<string, number> = {};
      s.names.forEach((n, i) => (assign[n] = i));
      return { ...s, teamCount: s.names.length, assign };
    }
    case 'move': {
      const assign = effectiveAssign(s);
      if (assign[a.name] === undefined) return s;
      return { ...s, assign: { ...assign, [a.name]: (assign[a.name] + 1) % s.teamCount } };
    }
    case 'draft':
      return { ...s, drafts: s.drafts.map((d, i) => (i === a.index ? { ...d, ...a.patch } : d)) };
    case 'cycleEmoji': {
      const d = s.drafts[a.index];
      const next = TEAM_EMOJI[(TEAM_EMOJI.indexOf(d.emoji) + 1) % TEAM_EMOJI.length];
      return reduce(s, { type: 'draft', index: a.index, patch: { emoji: next } });
    }
    case 'captain':
      return reduce(s, { type: 'draft', index: a.team, patch: { captain: a.name } });
    case 'toSettings':
      if (teamProblems(s.names, effectiveAssign(s), s.teamCount).length) return s;
      return { ...s, phase: 'settings', assign: effectiveAssign(s) };
    case 'toSetup':
      return { ...s, phase: 'setup' };

    case 'settings':
      return { ...s, settings: { ...s.settings, ...a.patch } };
    case 'template':
      return {
        ...s,
        settings: { ...s.settings, template: a.id, rounds: [...TEMPLATES[a.id].rounds] },
      };
    case 'toggleRound': {
      const rounds = s.settings.rounds.includes(a.round)
        ? s.settings.rounds.filter((r) => r !== a.round)
        : [...s.settings.rounds, a.round];
      return { ...s, settings: { ...s.settings, rounds, template: 'custom' } };
    }
    case 'moveRound': {
      const rounds = [...s.settings.rounds];
      const j = a.index + a.dir;
      if (j < 0 || j >= rounds.length) return s;
      [rounds[a.index], rounds[j]] = [rounds[j], rounds[a.index]];
      return { ...s, settings: { ...s.settings, rounds, template: 'custom' } };
    }
    case 'duration':
      return {
        ...s,
        settings: { ...s.settings, durations: { ...s.settings.durations, [a.round]: a.seconds } },
      };
    case 'togglePack': {
      const packs = s.settings.packs.includes(a.pack)
        ? s.settings.packs.filter((p) => p !== a.pack)
        : [...s.settings.packs, a.pack];
      return { ...s, settings: { ...s.settings, packs } };
    }
    case 'start':
      if (!s.settings.rounds.length || !s.settings.packs.length) return s;
      if (teamProblems(s.names, effectiveAssign(s), s.teamCount).length) return s;
      return startMatch(s);
    case 'beginShow':
      return s.phase === 'intro' ? startRound(s, 0, rand) : s;
    case 'toSegment':
      return s.phase === 'roundIntro'
        ? { ...s, phase: 'segment', step: 'private', sub: 0, revealed: false }
        : s;

    case 'reveal':
      return s.phase === 'segment' ? { ...s, revealed: true } : s;
    case 'replaceWord': {
      if (s.phase !== 'segment' || s.step !== 'private' || !s.revealed) return s;
      const perf = s.performances[currentSegment(s)!.perfs[s.sub]];
      if (perf.replaced >= MAX_REPLACEMENTS || !perf.words[a.index]) return s;
      const word = replacementFor(perf.words, a.index, {
        settings: s.settings,
        used: s.usedWords,
        seen: s.seen.words,
        topic: promptText(perf.prompt),
        rand,
      });
      if (!word) return s;
      const next = updatePerf(s, perf.id, {
        words: perf.words.map((w, i) => (i === a.index ? word : w)),
        replaced: perf.replaced + 1,
      });
      return { ...next, usedWords: [...next.usedWords, word.text] };
    }
    case 'setGenre': {
      if (s.phase !== 'segment' || s.step !== 'private' || !s.revealed) return s;
      const perf = s.performances[currentSegment(s)!.perfs[s.sub]];
      if (perf.prompt.type !== 'song') return s;
      return updatePerf(s, perf.id, { prompt: { ...perf.prompt, genre: a.genre } });
    }
    case 'ready': {
      if (s.phase !== 'segment' || s.step !== 'private' || !s.revealed) return s;
      const seg = currentSegment(s)!;
      if (s.sub + 1 < seg.perfs.length) return { ...s, sub: s.sub + 1, revealed: false };
      return { ...s, step: 'stage', sub: 0, revealed: false, timer: timerFor(seg, 0) };
    }
    case 'timerStart':
      if (s.step !== 'stage' || !s.timer || s.timer.endsAt !== null) return s;
      return { ...s, timer: { ...s.timer, endsAt: a.now + s.timer.left * 1000 } };
    case 'timerPause': {
      if (s.step !== 'stage' || !s.timer || s.timer.endsAt === null) return s;
      const left = Math.max(0, Math.ceil((s.timer.endsAt - a.now) / 1000));
      return { ...s, timer: { ...s.timer, left, endsAt: null } };
    }
    case 'timerDone': {
      if (s.phase !== 'segment' || s.step !== 'stage') return s;
      const seg = currentSegment(s)!;
      if (s.sub + 1 < seg.stages.length)
        return { ...s, sub: s.sub + 1, timer: timerFor(seg, s.sub + 1) };
      return startGuessing(s);
    }
    case 'showTwist': {
      const perf = s.performances[a.perf];
      if (s.step !== 'stage' || !perf?.twist || perf.twistShown) return s;
      return updatePerf(s, a.perf, { twistShown: true });
    }

    case 'guessInput': {
      if (s.phase !== 'segment' || s.step !== 'guess' || !s.revealed) return s;
      const team = guessTeams(s)[s.sub];
      return {
        ...s,
        guesses: s.guesses.map((g) =>
          g.team === team && g.perf === a.perf && !g.locked
            ? { ...g, words: g.words.map((w, i) => (i === a.index ? a.value.slice(0, 60) : w)) }
            : g,
        ),
      };
    }
    case 'lockGuesses': {
      if (s.phase !== 'segment' || s.step !== 'guess' || !s.revealed) return s;
      const teams = guessTeams(s);
      const team = teams[s.sub];
      const ids = new Set(currentSegment(s)!.perfs);
      const next: State = {
        ...s,
        guesses: s.guesses.map((g) =>
          g.team === team && ids.has(g.perf) ? { ...g, locked: true } : g,
        ),
      };
      if (s.sub + 1 < teams.length) return { ...next, sub: s.sub + 1, revealed: false };
      return startReveal(next);
    }

    case 'toggleUsed': {
      if (s.step !== 'reveal') return s;
      const perf = s.performances[currentSegment(s)!.perfs[s.sub]];
      if (perf.confirmed) return s;
      return updatePerf(s, perf.id, { used: perf.used.map((u, i) => (i === a.index ? !u : u)) });
    }
    case 'setMatch': {
      if (s.step !== 'reveal') return s;
      const perf = s.performances[currentSegment(s)!.perfs[s.sub]];
      if (perf.confirmed || (a.word !== null && !perf.words[a.word])) return s;
      return {
        ...s,
        guesses: s.guesses.map((g) => {
          if (g.team !== a.team || g.perf !== perf.id) return g;
          // Одне слово зараховується команді лише один раз.
          const matches = g.matches.map((m, i) =>
            i === a.index ? a.word : a.word !== null && m === a.word ? null : m,
          );
          return { ...g, matches };
        }),
      };
    }
    case 'confirmPerf': {
      if (s.step !== 'reveal') return s;
      const seg = currentSegment(s)!;
      const perf = s.performances[seg.perfs[s.sub]];
      if (perf.confirmed) return s;
      const events = scorePerformance(
        perf,
        s.guesses.filter((g) => g.perf === perf.id),
        s.teams,
        s.settings,
      );
      const next = updatePerf({ ...s, events: [...s.events, ...events] }, perf.id, {
        confirmed: true,
      });
      if (s.sub + 1 < seg.perfs.length) return { ...next, sub: s.sub + 1 };
      return { ...next, step: 'score', sub: 0 };
    }
    case 'nextSegment': {
      if (s.phase !== 'segment' || s.step !== 'score') return s;
      if (s.segIndex + 1 < s.segments.length) {
        return { ...s, segIndex: s.segIndex + 1, step: 'private', sub: 0, revealed: false };
      }
      return { ...s, phase: 'roundEnd' };
    }
    case 'nextRound': {
      if (s.phase !== 'roundEnd') return s;
      if (s.roundIndex + 1 < s.settings.rounds.length) return startRound(s, s.roundIndex + 1, rand);
      if (s.settings.finalBonus) {
        return {
          ...s,
          phase: 'bonus',
          bonus: { prompt: BONUS[Math.floor(rand() * BONUS.length)], done: false },
        };
      }
      return toFinal(s, rand);
    }
    case 'bonusWinner': {
      if (s.phase !== 'bonus') return s;
      const events =
        a.team === null
          ? s.events
          : [
              ...s.events,
              {
                team: a.team,
                points: 2,
                kind: 'bonus' as const,
                reason: 'фінальний бонус',
                round: s.settings.rounds.length,
                perf: null,
                players: [],
              },
            ];
      return toFinal({ ...s, events, bonus: s.bonus && { ...s.bonus, done: true } }, rand);
    }
    case 'adjust': {
      if (!s.teams[a.team] || !a.points || !a.reason.trim()) return s;
      const event = {
        team: a.team,
        points: a.points,
        kind: 'manual' as const,
        reason: `корекція ведучого: ${a.reason.trim()}`,
        round: s.phase === 'final' ? s.settings.rounds.length : s.roundIndex,
        perf: null,
        players: [],
      };
      return { ...s, events: [...s.events, event] };
    }
    case 'challenge':
      if (!s.challenge || s.phase !== 'final') return s;
      return { ...s, challenge: { ...s.challenge, to: a.to, text: a.text } };
    case 'finish':
      if (!s.teams.length || s.phase === 'final') return s;
      return toFinal(s, rand);
    case 'restart':
      return startMatch({ ...s, seen: rememberSeen(s) });
    case 'reset':
      return {
        ...initialState,
        names: s.names,
        drafts: s.drafts,
        assign: s.assign,
        teamCount: s.teamCount,
        settings: s.settings,
        sound: s.sound,
        seen: rememberSeen(s),
      };
  }
}
