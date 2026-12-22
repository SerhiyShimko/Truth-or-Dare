import { initialState, reduce, guessTeams, currentSegment, type Action } from './reducer';
import { autoMatches, isMatch } from './logic/match';
import { debatePairs, ROUND_ORDER, roundOrder, stagesFor, TEMPLATES } from './logic/rounds';
import { scorePerformance } from './logic/scoring';
import { leaderboard, winners } from './logic/stats';
import { reconcile, teamProblems } from './logic/teams';
import { pickWords, wordPool } from './logic/words';
import { pickPrompt } from './logic/prompts';
import type { Performance, RoundType, State } from './types';

// Детермінований генератор, щоб тести були стабільні.
function seeded(seed = 1) {
  let x = seed;
  return () => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x / 2147483648;
  };
}

function run(s: State, actions: Action[], rand = seeded()) {
  return actions.reduce((acc, a) => reduce(acc, a, rand), s);
}

function setup(
  names: string[],
  teamCount: number,
  rounds: RoundType[],
  extra: Partial<State['settings']> = {},
) {
  const rand = seeded(7);
  let s: State = { ...initialState, names };
  s = reduce(s, { type: 'teamCount', count: teamCount }, rand);
  s = reduce(s, { type: 'toSettings' }, rand);
  s = reduce(s, { type: 'settings', patch: { rounds, ...extra } }, rand);
  s = reduce(s, { type: 'start' }, rand);
  s = reduce(s, { type: 'beginShow' }, rand);
  return reduce(s, { type: 'toSegment' }, rand);
}

// Проходить поточний сегмент: усі приватні екрани, етапи, здогадки (guessFor) і підтвердження.
function playSegment(s: State, guessFor: (team: number, perf: Performance) => string[] = () => []) {
  const rand = seeded(3);
  const seg = currentSegment(s)!;
  for (let i = 0; i < seg.perfs.length; i++) {
    s = run(s, [{ type: 'reveal' }, { type: 'ready' }], rand);
  }
  expect(s.step).toBe('stage');
  for (let i = 0; i < seg.stages.length; i++) s = reduce(s, { type: 'timerDone' }, rand);
  expect(s.step).toBe('guess');
  const teams = guessTeams(s);
  for (const team of teams) {
    s = reduce(s, { type: 'reveal' }, rand);
    for (const id of seg.perfs) {
      if (s.performances[id].team === team) continue;
      guessFor(team, s.performances[id]).forEach((value, index) => {
        s = reduce(s, { type: 'guessInput', perf: id, index, value }, rand);
      });
    }
    s = reduce(s, { type: 'lockGuesses' }, rand);
  }
  expect(s.step).toBe('reveal');
  for (let i = 0; i < seg.perfs.length; i++) s = reduce(s, { type: 'confirmPerf' }, rand);
  expect(s.step).toBe('score');
  return reduce(s, { type: 'nextSegment' }, rand);
}

function playRound(s: State, guessFor?: (team: number, perf: Performance) => string[]) {
  while (s.phase === 'segment') s = playSegment(s, guessFor);
  expect(s.phase).toBe('roundEnd');
  return s;
}

const SIX = ['Аня', 'Богдан', 'Віра', 'Гліб', 'Дана', 'Еля'];

describe('перевірка здогадок', () => {
  test('точне слово й граматичні форми', () => {
    expect(isMatch('кіт', 'кіт')).toBe(true);
    expect(isMatch('Кота', 'кіт')).toBe(true);
    expect(isMatch('піца', 'піцу')).toBe(true);
    expect(isMatch('ДРАКОНИ', 'дракон')).toBe(true);
    expect(isMatch('олівʼє', 'олів’є')).toBe(true);
  });

  test('інші слова та синоніми не зараховуються', () => {
    expect(isMatch('собака', 'кіт')).toBe(false);
    expect(isMatch('кошеня', 'кіт')).toBe(false);
    expect(isMatch('', 'кіт')).toBe(false);
  });

  test('словосполучення: усі слова, порядок і прийменники не важливі', () => {
    expect(isMatch('чайник з характером', 'чайник з характером')).toBe(true);
    expect(isMatch('характер чайника', 'чайник з характером')).toBe(true);
    expect(isMatch('чайник', 'чайник з характером')).toBe(false);
  });

  test('одне слово зараховується команді лише один раз', () => {
    expect(autoMatches(['кіт', 'кота', 'сир'], ['кіт', 'сир', 'море'])).toEqual([0, null, 1]);
  });
});

describe('команди', () => {
  test('нові гравці потрапляють у найменшу команду, проблеми складу', () => {
    const assign = reconcile(['А', 'Б', 'В'], { А: 0, Б: 0 }, 2);
    expect(assign.В).toBe(1);
    expect(teamProblems(['А'], { А: 0 }, 2).length).toBeGreaterThan(0);
    const many = Array.from({ length: 7 }, (_, i) => `П${i}`);
    expect(
      teamProblems(many, Object.fromEntries(many.map((n) => [n, 0])), 2).length,
    ).toBeGreaterThan(0);
  });

  test('2 команди: черговість виступів зсувається щораунду', () => {
    expect(roundOrder(2, 0)).toEqual([0, 1]);
    expect(roundOrder(2, 1)).toEqual([1, 0]);
    expect(roundOrder(3, 2)).toEqual([2, 0, 1]);
  });

  test('3 гравці: режим «кожен сам за себе» — 3 команди по одному', () => {
    let s: State = { ...initialState, names: ['А', 'Б', 'В'] };
    s = reduce(s, { type: 'solo' });
    expect(s.teamCount).toBe(3);
    s = run(s, [{ type: 'toSettings' }, { type: 'start' }]);
    expect(s.teams.map((t) => t.players)).toEqual([['А'], ['Б'], ['В']]);
  });

  test('5 команд по 1–2 гравці, нерівні склади', () => {
    const names = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Є', 'Ж'];
    const s = setup(names, 5, ['monologue']);
    expect(s.teams).toHaveLength(5);
    expect(s.teams.flatMap((t) => t.players).sort()).toEqual([...names].sort());
    expect(s.segments).toHaveLength(5);
  });
});

describe('слова й контент', () => {
  test('3 різні слова без повторів у матчі', () => {
    const settings = { ...initialState.settings };
    const used: string[] = [];
    const rand = seeded(5);
    for (let i = 0; i < 60; i++) {
      const words = pickWords({ settings, used, seen: [], topic: '', rand });
      expect(words).toHaveLength(3);
      for (const w of words) {
        expect(used).not.toContain(w.text);
        used.push(w.text);
      }
    }
  });

  test('дорослий пакет — лише за увімкненням', () => {
    const base = wordPool({ packs: initialState.settings.packs, adult: false });
    const adult = wordPool({ packs: initialState.settings.packs, adult: true });
    expect(adult.length).toBeGreaterThan(base.length);
  });

  test('кожен тип раунду має тему', () => {
    for (const type of ROUND_ORDER) {
      const p = pickPrompt(type, {
        adult: false,
        used: [],
        seen: [],
        players: ['А', 'Б'],
        rand: seeded(),
      });
      expect(p.type).toBe(type);
    }
    const expert = pickPrompt('expert', {
      adult: false,
      used: [],
      seen: [],
      players: ['А'],
      rand: seeded(),
    });
    expect(expert.type === 'expert' && expert.questions).toHaveLength(3);
  });

  test('шаблони та дебати з непарною кількістю команд', () => {
    expect(TEMPLATES.short.rounds).toEqual(['monologue', 'telemarket', 'scene']);
    expect(TEMPLATES.full.rounds).toHaveLength(7);
    const pairs = debatePairs([0, 1, 2]);
    expect(pairs).toHaveLength(2);
    expect(pairs[1]).toMatchObject({ a: 2, b: null, sparring: 0 });
    const stages = stagesFor('debate', [0, 1], null, 15, 60);
    expect(stages.map((x) => x.kind)).toContain('prep');
    expect(stages.length).toBeGreaterThanOrEqual(6);
  });
});

describe('хід матчу', () => {
  test('слова приховані до «Я готовий», здогадки заблоковані після підтвердження', () => {
    let s = setup(SIX, 2, ['monologue']);
    expect(s.revealed).toBe(false);
    // Без підтвердження не можна ні замінити слово, ні перейти далі.
    expect(reduce(s, { type: 'ready' })).toBe(s);
    expect(reduce(s, { type: 'replaceWord', index: 0 })).toBe(s);
    s = reduce(s, { type: 'reveal' });
    const perf = s.performances[currentSegment(s)!.perfs[0]];
    const before = perf.words[0].text;
    s = reduce(s, { type: 'replaceWord', index: 0 }, seeded(9));
    expect(s.performances[perf.id].words[0].text).not.toBe(before);
    expect(s.performances[perf.id].replaced).toBe(1);
    s = reduce(s, { type: 'ready' });
    expect(s.step).toBe('stage');
    expect(s.revealed).toBe(false);
    s = reduce(s, { type: 'timerDone' });
    s = reduce(s, { type: 'timerDone' });
    expect(s.step).toBe('guess');
    // Вводити можна лише після «Я готовий».
    expect(reduce(s, { type: 'guessInput', perf: perf.id, index: 0, value: 'x' })).toBe(s);
    s = run(s, [
      { type: 'reveal' },
      { type: 'guessInput', perf: perf.id, index: 0, value: 'кіт' },
      { type: 'lockGuesses' },
    ]);
    const g = s.guesses.find((x) => x.perf === perf.id)!;
    expect(g.locked).toBe(true);
    expect(g.words[0]).toBe('кіт');
    expect(s.step).toBe('reveal');
    expect(
      reduce(s, { type: 'guessInput', perf: perf.id, index: 0, value: 'інше' }).guesses,
    ).toEqual(s.guesses);
  });

  test('кожна суперницька команда вгадує окремо', () => {
    let s = setup(['А', 'Б', 'В', 'Г', 'Д', 'Е'], 3, ['monologue']);
    s = run(s, [{ type: 'reveal' }, { type: 'ready' }]);
    while (s.step === 'stage') s = reduce(s, { type: 'timerDone' });
    const perf = s.performances[currentSegment(s)!.perfs[0]];
    expect(guessTeams(s)).toHaveLength(2);
    expect(guessTeams(s)).not.toContain(perf.team);
  });

  test('бали: сховане, викрите, невжите; ×2 у мініатюрі', () => {
    const teams = [
      { name: 'A', color: '', emoji: '', players: ['А'], captain: null },
      { name: 'B', color: '', emoji: '', players: ['Б'], captain: null },
      { name: 'C', color: '', emoji: '', players: ['В'], captain: null },
    ];
    const perf: Performance = {
      id: 0,
      round: 0,
      type: 'monologue',
      team: 0,
      performers: ['А'],
      prompt: { type: 'monologue', id: 'x', category: 'x', text: 'x' },
      side: null,
      words: ['кіт', 'сир', 'море'].map((text) => ({
        text,
        level: 'easy',
        pack: 'x',
        kind: 'concrete',
      })) as Performance['words'],
      replaced: 0,
      twist: null,
      twistShown: false,
      used: [true, true, false],
      confirmed: false,
    };
    const guesses = [
      { team: 1, perf: 0, words: ['кіт', 'море', 'ліс'], matches: [0, 2, null], locked: true },
      { team: 2, perf: 0, words: ['кіт', '', ''], matches: [0, null, null], locked: true },
    ];
    const off = { penalty: false, perfectBonus: false };
    const events = scorePerformance(perf, guesses, teams, off);
    // «кіт» викрили обидві команди, «сир» сховали, «море» не вжите.
    expect(events.map((e) => [e.team, e.points, e.kind])).toEqual([
      [1, 1, 'exposed'],
      [2, 1, 'exposed'],
      [0, 1, 'hidden'],
    ]);
    const scene = scorePerformance({ ...perf, type: 'scene' }, guesses, teams, off);
    expect(scene.every((e) => e.points === 2)).toBe(true);
    const hard = scorePerformance({ ...perf, used: [true, true, true] }, guesses, teams, {
      penalty: true,
      perfectBonus: true,
    });
    expect(hard.find((e) => e.kind === 'wrong')).toMatchObject({ team: 1, points: -1 });
    expect(hard.find((e) => e.kind === 'perfect')).toMatchObject({ team: 0, points: 1 });
  });

  test('ручне виправлення збігу та «не вжите» слово', () => {
    let s = setup(SIX, 2, ['monologue']);
    s = run(s, [{ type: 'reveal' }, { type: 'ready' }]);
    while (s.step === 'stage') s = reduce(s, { type: 'timerDone' });
    const perf = s.performances[currentSegment(s)!.perfs[0]];
    s = run(s, [
      { type: 'reveal' },
      { type: 'guessInput', perf: perf.id, index: 0, value: 'якесь спірне' },
      { type: 'lockGuesses' },
    ]);
    const other = 1 - perf.team;
    s = run(s, [
      { type: 'setMatch', team: other, index: 0, word: 1 },
      { type: 'toggleUsed', index: 2 },
      { type: 'confirmPerf' },
    ]);
    const kinds = s.events.map((e) => [e.team, e.kind, e.reason]);
    expect(kinds).toEqual([
      [perf.team, 'hidden', `сховали «${perf.words[0].text}»`],
      [other, 'exposed', `викрили «${perf.words[1].text}»`],
    ]);
  });

  test('повний матч з усіма 7 раундами, нічия й фінал', () => {
    let s = setup(SIX, 2, [...ROUND_ORDER], { finalBonus: true });
    const types = new Set<RoundType>();
    while (s.phase !== 'bonus') {
      for (const p of s.performances) types.add(p.type);
      s = playRound(s);
      s = reduce(s, { type: 'nextRound' });
      if (s.phase === 'roundIntro') s = reduce(s, { type: 'toSegment' });
    }
    expect([...types].sort()).toEqual([...ROUND_ORDER].sort());
    s = reduce(s, { type: 'bonusWinner', team: null });
    expect(s.phase).toBe('final');
    // Ніхто не вгадував — обидві команди сховали всі свої слова.
    const rows = leaderboard(s);
    expect(rows.every((r) => r.total > 0)).toBe(true);
    expect(s.performances.every((p) => p.confirmed)).toBe(true);
    // Слова в матчі не повторюються.
    const words = s.performances.flatMap((p) => p.words.map((w) => w.text));
    expect(new Set(words).size).toBe(words.length);
    // Виконавці чергуються в індивідуальних раундах.
    const solo = s.performances.filter((p) => p.type === 'monologue' || p.type === 'song');
    expect(new Set(solo.filter((p) => p.team === 0).map((p) => p.performers[0])).size).toBe(2);
  });

  test('нічия: кілька переможців', () => {
    expect(
      winners([
        { team: 0, total: 3, perRound: [], hidden: 0, exposedByOthers: 0, detected: 0 },
        { team: 1, total: 3, perRound: [], hidden: 0, exposedByOthers: 0, detected: 0 },
        { team: 2, total: 1, perRound: [], hidden: 0, exposedByOthers: 0, detected: 0 },
      ]),
    ).toEqual([0, 1]);
  });

  test('детективи отримують бали, корекція ведучого лише з причиною', () => {
    let s = setup(SIX, 2, ['monologue'], { finalBonus: false });
    s = playRound(s, (_, perf) => perf.words.map((w) => w.text));
    const rows = leaderboard(s);
    expect(rows.every((r) => r.detected === 3 && r.hidden === 0)).toBe(true);
    expect(reduce(s, { type: 'adjust', team: 0, points: 1, reason: ' ' })).toBe(s);
    s = reduce(s, { type: 'adjust', team: 0, points: 1, reason: 'суперечка' });
    s = reduce(s, { type: 'nextRound' });
    expect(s.phase).toBe('final');
    expect(winners(leaderboard(s))).toEqual([0]);
  });

  test('дебати з 3 командами: спаринг-партнер, спільна тема', () => {
    const s = setup(SIX, 3, ['debate']);
    expect(s.segments).toHaveLength(2);
    const [first, second] = s.segments;
    expect(first.perfs).toHaveLength(2);
    const [a, b] = first.perfs.map((id) => s.performances[id]);
    expect(a.prompt).toEqual(b.prompt);
    expect([a.side, b.side]).toEqual([0, 1]);
    expect(second.perfs).toHaveLength(1);
    expect(second.sparring).not.toBeNull();
    const done = playRound(s);
    expect(done.performances.every((p) => p.confirmed)).toBe(true);
  });

  test('таймер: пауза й відновлення за абсолютним часом', () => {
    let s = setup(SIX, 2, ['monologue'], { prep: 0 });
    s = run(s, [{ type: 'reveal' }, { type: 'ready' }]);
    const total = s.timer!.total;
    s = reduce(s, { type: 'timerStart', now: 1000 });
    expect(s.timer!.endsAt).toBe(1000 + total * 1000);
    s = reduce(s, { type: 'timerPause', now: 11000 });
    expect(s.timer).toMatchObject({ left: total - 10, endsAt: null });
  });

  test('достроковий фінал, реванш і скидання', () => {
    let s = setup(SIX, 2, ['monologue', 'song']);
    s = playSegment(s);
    s = reduce(s, { type: 'finish' });
    expect(s.phase).toBe('final');
    const usedBefore = s.usedWords;
    const teamsBefore = s.teams.map((t) => t.players);
    s = reduce(s, { type: 'restart' });
    expect(s.phase).toBe('intro');
    expect(s.events).toEqual([]);
    expect(s.teams.map((t) => t.players)).toEqual(teamsBefore);
    // Використані слова пам’ятаються для наступних матчів.
    expect(s.seen.words).toEqual(expect.arrayContaining(usedBefore));
    s = reduce(s, { type: 'reset' });
    expect(s.phase).toBe('setup');
    expect(s.teams).toEqual([]);
  });

  test('стан серіалізується (переживає оновлення сторінки)', () => {
    let s = setup(SIX, 2, ['telemarket']);
    s = run(s, [{ type: 'reveal' }, { type: 'ready' }]);
    const restored = JSON.parse(JSON.stringify(s)) as State;
    expect(restored).toEqual(s);
    expect(reduce(restored, { type: 'timerDone' }).sub).toBe(1);
  });
});
