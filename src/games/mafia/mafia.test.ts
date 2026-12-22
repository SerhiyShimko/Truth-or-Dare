import { describe, expect, it } from 'vitest';
import { cardLimit, composition, dealCards, dealTokens, fitCards } from './logic/composition';
import { candidates, checkWin, mafiaTargets, meeting, teamOf, voters } from './logic/rules';
import { finalistsOf, leadersOf } from './logic/voting';
import { DEFAULT_SETTINGS, initialState, newPlayer, reduce, type Action } from './reducer';
import type { CardId, State, Token, Version } from './types';

const NAMES =
  'Аня Богдан Віка Гліб Даша Єва Женя Зоя Іра Йосип Катя Лев Марта Назар Оля Петро Рома Соня Тарас Уля Федір'.split(
    ' ',
  );

function match(tokens: Token[], opts: { cards?: CardId[]; version?: Version } = {}): State {
  const players = tokens.map((token, i) => ({
    ...newPlayer(NAMES[i]),
    token,
    card: opts.cards?.[i] ?? 'neutral',
  }));
  const leader = players.findIndex((p) => p.card === 'leader');
  return {
    ...initialState,
    settings: { ...DEFAULT_SETTINGS, version: opts.version ?? (opts.cards ? 'extended' : 'basic') },
    names: players.map((p) => p.name),
    players,
    leader: leader >= 0 ? leader : null,
    phase: 'start',
  };
}

function run(s: State, ...actions: Action[]) {
  return actions.reduce((st, a) => reduce(st, a, () => 0), s);
}

// 8 гравців: Агент, двоє мафіозі, п’ятеро полісменів.
const EIGHT: Token[] = [
  'agent',
  'mafia',
  'mafia',
  'police',
  'police',
  'police',
  'police',
  'police',
];

// Ніч від засинання до ранку.
function night(s: State, kill: number | null, check?: number) {
  let st = run(s, { type: 'startNight' }, { type: 'nightNext' });
  if (st.nightStep === 'agent')
    st = run(st, { type: 'agentCheck', target: check ?? 3 }, { type: 'nightNext' });
  if (st.nightStep === 'mafia') st = run(st, { type: 'mafiaKill', target: kill });
  return run(st, { type: 'nightNext' });
}

function vote(s: State, counts: Record<number, number>) {
  let st = s;
  for (const [player, value] of Object.entries(counts)) {
    st = reduce(st, { type: 'count', player: Number(player), value });
  }
  return reduce(st, { type: 'submitVote' });
}

describe('склад гравців', () => {
  it('відповідає таблиці з інструкції (без ведучого)', () => {
    expect(composition(6, false)).toEqual({ mafia: 1, agent: 1, police: 4 });
    expect(composition(10, false)).toEqual({ mafia: 2, agent: 1, police: 7 });
    expect(composition(13, false)).toEqual({ mafia: 3, agent: 1, police: 9 });
    expect(composition(21, false)).toEqual({ mafia: 5, agent: 1, police: 15 });
  });

  it('у дитячій версії немає Агента', () => {
    expect(composition(10, true)).toEqual({ mafia: 2, agent: 0, police: 8 });
  });

  it('роздає рівно потрібні жетони', () => {
    const tokens = dealTokens(12, false);
    expect(tokens.filter((t) => t === 'mafia')).toHaveLength(2);
    expect(tokens.filter((t) => t === 'agent')).toHaveLength(1);
    expect(tokens).toHaveLength(12);
  });

  it('не більше однієї картки дії на чотирьох, решта нейтральні', () => {
    expect(cardLimit(8)).toBe(2);
    expect(fitCards(['vest', 'bandage', 'leader'], 8)).toEqual(['vest', 'bandage']);
    const deck = dealCards(8, {
      ...DEFAULT_SETTINGS,
      version: 'extended',
      cards: ['vest', 'leader'],
    });
    expect(deck.filter((c) => c !== 'neutral').sort()).toEqual(['leader', 'vest']);
    expect(deck).toHaveLength(8);
  });

  it('у базовій версії карток немає', () => {
    expect(
      dealCards(8, { ...DEFAULT_SETTINGS, cards: ['vest'] }).every((c) => c === 'neutral'),
    ).toBe(true);
  });

  it('Нова банда — три картки і лише від 13 гравців', () => {
    expect(fitCards(['gang'], 12)).toEqual([]);
    expect(fitCards(['gang', 'vest'], 13)).toEqual(['gang']);
    const deck = dealCards(13, { ...DEFAULT_SETTINGS, version: 'extended', cards: ['gang'] });
    expect(deck.filter((c) => c === 'gang')).toHaveLength(3);
  });

  it('гра стартує з роздачі, кожен бачить свій жетон по черзі', () => {
    let s: State = { ...initialState, names: NAMES.slice(0, 7) };
    s = run(s, { type: 'begin' });
    expect(s.phase).toBe('deal');
    for (let i = 0; i < 7; i++) s = run(s, { type: 'reveal' }, { type: 'nextTurn' });
    expect(s.phase).toBe('start');
  });
});

describe('раунд: Агент → Мафія → Нарада', () => {
  it('проходить усі фази й відкриває жетон убитого', () => {
    let s = run(match(EIGHT), { type: 'startNight' });
    expect(s.nightStep).toBe('sleep');
    s = run(s, { type: 'nightNext' });
    expect(s.nightStep).toBe('agent');
    s = run(s, { type: 'agentCheck', target: 1 });
    expect(s.nightStep).toBe('agentResult');
    expect(s.agentCheck).toBe(1);
    s = run(s, { type: 'nightNext' });
    expect(s.nightStep).toBe('mafia');
    s = run(s, { type: 'mafiaKill', target: 3 }, { type: 'nightNext' });
    expect(s.phase).toBe('morning');
    expect(s.queue).toEqual([{ victim: 3, cause: 'mafia', stage: 'announce' }]);
    s = run(s, { type: 'revealDeath' });
    expect(s.players[3].alive).toBe(false);
    expect(s.log[s.log.length - 1].text).toMatch(/Гліб вбитий уночі \(Полісмен\)/);
    s = run(s, { type: 'nextDeath' }, { type: 'toDay' });
    expect(s.phase).toBe('day');
  });

  it('мафія не може вбити своїх', () => {
    const s = run(
      match(EIGHT),
      { type: 'startNight' },
      { type: 'nightNext' },
      { type: 'agentCheck', target: 3 },
      { type: 'nightNext' },
    );
    expect(mafiaTargets(s)).not.toContain(1);
    expect(run(s, { type: 'mafiaKill', target: 2 })).toBe(s);
  });

  it('Агент не перевіряє сам себе, а після смерті його фаза пропускається', () => {
    let s = run(match(EIGHT), { type: 'startNight' }, { type: 'nightNext' });
    expect(run(s, { type: 'agentCheck', target: 0 })).toBe(s);
    s = {
      ...match(EIGHT),
      players: match(EIGHT).players.map((p, i) => (i === 0 ? { ...p, alive: false } : p)),
    };
    s = run(s, { type: 'startNight' }, { type: 'nightNext' });
    expect(s.nightStep).toBe('mafia');
  });
});

describe('мала гра (6–7 гравців)', () => {
  const SIX: Token[] = ['agent', 'mafia', 'police', 'police', 'police', 'police'];

  it('у першому раунді лише Агент, мафія не вбиває', () => {
    const s = night(match(SIX), null, 2);
    expect(s.phase).toBe('morning');
    expect(s.queue).toEqual([]);
  });

  it('Агента, що натрапив на мафіозі, викрито — без шансу на картки', () => {
    let s = night(
      match(SIX, { cards: ['vest', 'neutral', 'neutral', 'neutral', 'neutral', 'neutral'] }),
      null,
      1,
    );
    expect(s.queue[0]).toMatchObject({ victim: 0, cause: 'exposed' });
    expect(run(s, { type: 'play', player: 0 })).toBe(s);
    s = run(s, { type: 'revealDeath' });
    expect(s.players[0].alive).toBe(false);
  });

  it('з другого раунду Агента вже немає', () => {
    let s = night(match(SIX), null, 2);
    s = run(s, { type: 'toDay' }, { type: 'toVote' });
    s = vote(s, { 3: 4 });
    s = run(s, { type: 'toFinal' }, { type: 'revealDeath' }, { type: 'nextDeath' });
    s = run(s, { type: 'startNight' }, { type: 'nightNext' });
    expect(s.nightStep).toBe('mafia');
  });
});

describe('голосування', () => {
  it('у фінал виходять двоє лідерів і всі, хто ділить місце', () => {
    expect(finalistsOf([0, 0, 0, 4, 2, 2], [0, 1, 2, 3, 4, 5])).toEqual([3, 4, 5]);
    expect(finalistsOf([0, 0, 0, 4, 3, 1], [0, 1, 2, 3, 4, 5])).toEqual([3, 4]);
    expect(finalistsOf([3, 3, 3], [0, 1, 2])).toEqual([0, 1, 2]);
    expect(leadersOf([0, 2, 2], [0, 1, 2])).toEqual([1, 2]);
  });

  it('промови, фінальне голосування і вибування', () => {
    let s = run(match(EIGHT), { type: 'toVote' });
    s = { ...s, phase: 'vote' };
    s = vote(s, { 1: 4, 3: 2, 4: 1 });
    expect(s.vote.stage).toBe('speech');
    expect(s.vote.finalists).toEqual([1, 3]);
    s = run(s, { type: 'toFinal' });
    expect(s.vote.stage).toBe('final');
    s = vote(s, { 1: 5, 3: 3 });
    expect(s.phase).toBe('dusk');
    expect(s.queue[0]).toMatchObject({ victim: 1, cause: 'vote' });
  });

  it('не можна віддати більше голосів, ніж є тих, хто голосує', () => {
    let s: State = { ...match(EIGHT), phase: 'vote' };
    s = reduce(s, { type: 'count', player: 1, value: 50 });
    expect(s.vote.counts[1]).toBe(8);
    s = reduce(s, { type: 'count', player: 2, value: 3 });
    expect(reduce(s, { type: 'submitVote' })).toBe(s);
  });

  it('нічия: переголосування або жереб', () => {
    let s: State = { ...match(EIGHT), phase: 'vote' };
    s = vote(s, { 1: 4, 3: 4 });
    s = run(s, { type: 'toFinal' });
    s = vote(s, { 1: 4, 3: 4 });
    expect(s.vote.stage).toBe('tie');
    expect(run(s, { type: 'revote' }).vote).toMatchObject({ stage: 'final', retries: 1 });
    const coin = run(s, { type: 'coin' });
    expect(coin.queue[0]).toMatchObject({ victim: 1, cause: 'vote' });
  });

  it('нічию вирішує Лідер', () => {
    const cards: CardId[] = [
      'neutral',
      'neutral',
      'neutral',
      'neutral',
      'leader',
      'neutral',
      'neutral',
      'neutral',
    ];
    let s: State = { ...match(EIGHT, { cards }), phase: 'vote' };
    s = vote(s, { 1: 4, 3: 4 });
    s = run(s, { type: 'toFinal' });
    s = vote(s, { 1: 4, 3: 4 });
    expect(run(s, { type: 'decide', target: 5 })).toBe(s);
    expect(run(s, { type: 'decide', target: 3 }).queue[0].victim).toBe(3);
  });

  it('дитяча версія: одне голосування й останній постріл для кожного вибулого', () => {
    const tokens: Token[] = [
      'mafia',
      'mafia',
      'police',
      'police',
      'police',
      'police',
      'police',
      'police',
    ];
    let s: State = { ...match(tokens, { version: 'kids' }), phase: 'vote', round: 2 };
    s = vote(s, { 2: 5, 3: 1 });
    expect(s.queue[0]).toMatchObject({ victim: 2, cause: 'vote' });
    s = run(s, { type: 'revealDeath' });
    expect(s.queue[0].ruleShot).toBe(true);
    s = run(s, { type: 'shoot', target: 0 });
    expect(s.queue[0]).toMatchObject({ victim: 0, cause: 'lastShot' });
    s = run(s, { type: 'revealDeath' });
    expect(s.queue[0].ruleShot).toBe(false);
  });
});

describe('велика гра (20–21 гравець)', () => {
  const big = (): Token[] => [
    'agent',
    ...Array<Token>(5).fill('mafia'),
    ...Array<Token>(14).fill('police'),
  ];

  it('перші вибулі в першому раунді мають останній постріл', () => {
    let s = night(match(big()), 10, 7);
    s = run(s, { type: 'revealDeath' });
    expect(s.queue[0].ruleShot).toBe(true);
  });

  it('з другого раунду — вже ні', () => {
    let s: State = { ...match(big()), round: 1, phase: 'dusk' };
    s = night(s, 10, 7);
    s = run(s, { type: 'revealDeath' });
    expect(s.queue[0].ruleShot).toBe(false);
  });
});

describe('картки дії', () => {
  const withCard = (i: number, card: CardId) =>
    EIGHT.map((_, j) => (j === i ? card : 'neutral')) as CardId[];

  it('Бронежилет рятує власника, жетон лишається закритим', () => {
    let s = night(match(EIGHT, { cards: withCard(3, 'vest') }), 3, 4);
    s = run(s, { type: 'play', player: 3 });
    expect(s.queue[0]).toMatchObject({ stage: 'saved', savedBy: { player: 3, card: 'vest' } });
    s = run(s, { type: 'nextDeath' });
    expect(s.players[3]).toMatchObject({ alive: true, cardUsed: true });
  });

  it('Перев’язкою не врятуєш себе, але врятуєш іншого', () => {
    let s = night(match(EIGHT, { cards: withCard(3, 'bandage') }), 3, 4);
    expect(run(s, { type: 'play', player: 3 })).toBe(s);
    s = night(match(EIGHT, { cards: withCard(5, 'bandage') }), 3, 4);
    s = run(s, { type: 'play', player: 5 });
    expect(s.queue[0].stage).toBe('saved');
  });

  it('картку з чужим символом зіграти не можна', () => {
    const s = night(match(EIGHT, { cards: withCard(0, 'vest') }), 3, 4);
    const agentKilled = {
      ...s,
      queue: [{ victim: 0, cause: 'mafia' as const, stage: 'announce' as const }],
    };
    expect(run(agentKilled, { type: 'play', player: 0 })).toBe(agentKilled);
  });

  it('Останній постріл полісмена забирає ще одного', () => {
    let s = night(match(EIGHT, { cards: withCard(3, 'lastShot') }), 3, 4);
    s = run(s, { type: 'revealDeath' });
    expect(s.queue[0].ruleShot).toBe(false);
    s = run(s, { type: 'play', player: 3, target: 1 });
    expect(s.queue[0]).toMatchObject({ victim: 1, cause: 'lastShot', stage: 'announce' });
    expect(s.players[3].cardUsed).toBe(true);
  });

  it('Вербування: новобранець грає за мафію, а жетон лишається полісменським', () => {
    let s = run(
      match(EIGHT, { cards: withCard(1, 'recruit') }),
      { type: 'startNight' },
      { type: 'nightNext' },
    );
    s = run(s, { type: 'agentCheck', target: 4 }, { type: 'nightNext' });
    s = run(s, { type: 'recruit', target: 5 });
    expect(s.nightStep).toBe('recruit');
    expect(teamOf(s.players[5])).toBe('mafia');
    expect(s.players[5].token).toBe('police');
    s = run(s, { type: 'nightNext' });
    expect(meeting(s)).toContain(5);
    expect(run(s, { type: 'recruit', target: 6 })).toBe(s);
  });

  it('Перевербування міняє команду, але не жетон', () => {
    const s = match(EIGHT, { cards: withCard(3, 'turncoat') });
    expect(teamOf(s.players[3])).toBe('mafia');
    expect(teamOf(s.players[1])).toBe('mafia');
    expect(meeting(s)).not.toContain(3);
  });

  it('Зміна ролі: обмін жетонами і приватний показ обом', () => {
    let s = match(EIGHT, { cards: withCard(3, 'swap') });
    s = run(s, { type: 'play', player: 3 });
    expect(s.secret).toMatchObject({ who: 3, kind: 'swap', revealed: false });
    expect(run(s, { type: 'startNight' })).toBe(s);
    s = run(s, { type: 'secretReveal' }, { type: 'swap', target: 1 });
    expect(s.players[3].token).toBe('mafia');
    expect(s.players[1].token).toBe('police');
    expect(s.secret).toMatchObject({ who: 1, kind: 'swapView' });
    s = run(s, { type: 'secretReveal' }, { type: 'secretDone' });
    expect(s.secret).toBeNull();
    expect(run(s, { type: 'play', player: 3 })).toBe(s);
  });

  it('Схованка: наступного раунду недосяжний і не голосує', () => {
    let s: State = { ...match(EIGHT, { cards: withCard(3, 'hideout') }), phase: 'dusk', round: 1 };
    s = run(s, { type: 'play', player: 3 }, { type: 'startNight' }, { type: 'nightNext' });
    s = run(s, { type: 'agentCheck', target: 4 }, { type: 'nightNext' });
    expect(mafiaTargets(s)).not.toContain(3);
    expect(candidates(s)).not.toContain(3);
    expect(voters(s)).not.toContain(3);
  });

  it('Залізний лист: уночі недосяжний, а голосувати за нього можна', () => {
    let s: State = { ...match(EIGHT, { cards: withCard(3, 'iron') }), phase: 'dusk', round: 1 };
    s = run(s, { type: 'play', player: 3 }, { type: 'startNight' });
    expect(mafiaTargets(s)).not.toContain(3);
    expect(candidates(s)).toContain(3);
  });

  it('Арешт і Захоплення діють лише на цій нараді', () => {
    let s: State = {
      ...match(EIGHT, {
        cards: EIGHT.map((_, j) =>
          j === 3 ? 'arrest' : j === 4 ? 'capture' : 'neutral',
        ) as CardId[],
      }),
      phase: 'day',
      round: 1,
    };
    s = run(s, { type: 'play', player: 3 }, { type: 'play', player: 4, target: 1 });
    expect(candidates(s)).not.toContain(3);
    expect(voters(s)).not.toContain(1);
    expect(candidates(s)).toContain(1);
    expect(candidates({ ...s, round: 2 })).toContain(3);
  });

  it('Постріл з-за рогу — лише для полісмена, під час наради', () => {
    let s: State = { ...match(EIGHT, { cards: withCard(3, 'corner') }), phase: 'day', round: 1 };
    s = run(s, { type: 'play', player: 3, target: 2 });
    expect(s.queue[0]).toMatchObject({ victim: 2, cause: 'corner' });
    const mafiaCorner: State = {
      ...match(EIGHT, { cards: withCard(1, 'corner') }),
      phase: 'day',
      round: 1,
    };
    expect(run(mafiaCorner, { type: 'play', player: 1, target: 3 })).toBe(mafiaCorner);
  });

  it('Прослуховування відкриває жетон лише власнику', () => {
    let s: State = { ...match(EIGHT, { cards: withCard(3, 'wiretap') }), phase: 'dusk', round: 1 };
    s = run(s, { type: 'play', player: 3, target: 2 });
    expect(s.secret).toMatchObject({ who: 3, kind: 'wiretap', target: 2 });
  });

  it('Лідер переходить до наступного живого гравця наприкінці наради', () => {
    let s: State = { ...match(EIGHT, { cards: withCard(2, 'leader') }), phase: 'dusk', round: 1 };
    s = { ...s, players: s.players.map((p, i) => (i === 3 ? { ...p, alive: false } : p)) };
    s = run(s, { type: 'startNight' });
    expect(s.leader).toBe(4);
  });
});

describe('перемога', () => {
  it('поліція — коли немає жодного мафіозі, мафія — коли немає жодного полісмена', () => {
    const s = match(EIGHT);
    const kill = (idx: number[]) =>
      s.players.map((p, i) => (idx.includes(i) ? { ...p, alive: false } : p));
    expect(checkWin(kill([1, 2]))).toBe('police');
    expect(checkWin(kill([0, 3, 4, 5, 6, 7]))).toBe('mafia');
    expect(checkWin(kill([3, 4, 5]))).toBeNull();
  });

  it('гра закінчується одразу, щойно відкрито жетон останнього мафіозі', () => {
    let s: State = {
      ...match(EIGHT),
      players: match(EIGHT).players.map((p, i) => (i === 1 ? { ...p, alive: false } : p)),
      phase: 'vote',
    };
    s = vote(s, { 2: 5, 3: 1 });
    s = run(s, { type: 'toFinal' });
    s = vote(s, { 2: 5, 3: 1 });
    s = run(s, { type: 'revealDeath' });
    expect(s.phase).toBe('end');
    expect(s.winner).toBe('police');
  });

  it('з Новою бандою гра йде, доки не лишиться одна сила', () => {
    const tokens: Token[] = ['agent', 'mafia', 'mafia', 'mafia', ...Array<Token>(9).fill('police')];
    const cards = tokens.map((_, i) => ([3, 4, 5].includes(i) ? 'gang' : 'neutral')) as CardId[];
    const s = match(tokens, { cards });
    const only = (idx: number[]) => s.players.map((p, i) => ({ ...p, alive: idx.includes(i) }));
    expect(checkWin(only([4, 6]))).toBeNull();
    expect(checkWin(only([3, 5]))).toBe('gang');
    expect(checkWin(only([1, 2]))).toBe('mafia');
  });
});
