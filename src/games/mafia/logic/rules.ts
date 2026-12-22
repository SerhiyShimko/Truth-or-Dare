import { usable } from '../data/cards';
import type { CardId, Mark, Moment, Player, State, Team, Winner } from '../types';
import { isSmall } from './composition';

// Справжня команда гравця з урахуванням карток і вербування.
export function teamOf(p: Player): Team {
  if (p.card === 'gang' && p.token !== 'agent') return 'gang';
  if (p.recruited) return 'mafia';
  const base: Team = p.token === 'mafia' ? 'mafia' : 'police';
  if (p.card === 'turncoat' && p.token !== 'agent') return base === 'mafia' ? 'police' : 'mafia';
  return base;
}

export function alive(s: State) {
  return s.players.flatMap((p, i) => (p.alive ? [i] : []));
}

export function hasMark(s: State, player: number, kind: Mark['kind']) {
  return s.marks.some((m) => m.player === player && m.kind === kind && m.round === s.round);
}

// Хто розплющує очі у фазі Мафії: власники жетона мафіозі та завербовані.
export function meeting(s: State) {
  return alive(s).filter((i) => s.players[i].token === 'mafia' || s.players[i].recruited);
}

export function gangMembers(s: State) {
  return alive(s).filter((i) => teamOf(s.players[i]) === 'gang');
}

export function agentIndex(s: State) {
  return s.players.findIndex((p) => p.token === 'agent');
}

export function agentActive(s: State) {
  const a = agentIndex(s);
  if (a < 0 || !s.players[a].alive) return false;
  return !isSmall(s.players.length) || s.round === 1;
}

// У малій грі першого раунду мафія не вбиває: працює лише Агент.
export function mafiaActive(s: State) {
  if (!meeting(s).length) return false;
  return !(isSmall(s.players.length) && s.round === 1 && agentIndex(s) >= 0);
}

// Кого мафія може вбити: живих із заплющеними очима, крім схованих.
export function mafiaTargets(s: State) {
  const club = meeting(s);
  return alive(s).filter(
    (i) => !club.includes(i) && !hasMark(s, i, 'hideout') && !hasMark(s, i, 'iron'),
  );
}

export function recruiter(s: State) {
  return meeting(s).find((i) => {
    const p = s.players[i];
    return p.card === 'recruit' && !p.cardUsed && p.token === 'mafia';
  });
}

export function recruitTargets(s: State) {
  const club = meeting(s);
  return alive(s).filter((i) => !club.includes(i));
}

export function candidates(s: State) {
  return alive(s).filter((i) => !hasMark(s, i, 'arrest') && !hasMark(s, i, 'hideout'));
}

export function voters(s: State) {
  return alive(s).filter((i) => !hasMark(s, i, 'hideout') && !hasMark(s, i, 'capture'));
}

export function nextAlive(s: State, from: number) {
  const n = s.players.length;
  for (let k = 1; k <= n; k++) {
    const i = (from + k) % n;
    if (s.players[i].alive) return i;
  }
  return null;
}

// Який момент гри зараз: від цього залежить, які картки можна зіграти.
export function currentMoment(s: State): Moment | null {
  const head = s.queue[0];
  if (head) {
    if (head.stage === 'announce' && head.cause !== 'exposed') return 'death';
    if (head.stage === 'revealed') return 'afterDeath';
    return null;
  }
  if (s.phase === 'start') return 'start';
  if (s.phase === 'day') return 'day';
  if (s.phase === 'dusk') return 'dusk';
  return null;
}

// Чи може гравець зараз зіграти свою картку. Повертає її або причину відмови.
export function playable(s: State, player: number): CardId | null {
  const p = s.players[player];
  if (!p || p.cardUsed || !usable(p.card, p.token)) return null;
  const moment = currentMoment(s);
  const head = s.queue[0];
  switch (p.card) {
    case 'vest':
      return moment === 'death' && head.victim === player ? 'vest' : null;
    case 'bandage':
      return moment === 'death' && head.victim !== player && p.alive ? 'bandage' : null;
    case 'lastShot':
      return moment === 'afterDeath' && head.victim === player ? 'lastShot' : null;
    case 'swap':
      return moment === 'start' && p.alive ? 'swap' : null;
    case 'arrest':
    case 'corner':
    case 'capture':
      return moment === 'day' && p.alive ? p.card : null;
    case 'wiretap':
    case 'hideout':
    case 'iron':
      return moment === 'dusk' && p.alive ? p.card : null;
    default:
      return null;
  }
}

// Хто може спробувати зіграти картку в цей момент (список для вибору).
export function possiblePlayers(s: State) {
  const head = s.queue[0];
  if (head?.stage === 'revealed') return [head.victim];
  if (head) return [...new Set([head.victim, ...alive(s)])];
  return alive(s);
}

export function targetsFor(s: State, player: number) {
  return alive(s).filter((i) => i !== player);
}

export function checkWin(players: Player[]): Winner | null {
  const living = players.filter((p) => p.alive).map(teamOf);
  const gangInPlay = players.some((p) => teamOf(p) === 'gang');
  const has = (t: Team) => living.includes(t);
  if (!living.length) return 'none';
  if (!gangInPlay) {
    if (!has('mafia')) return 'police';
    if (!has('police')) return 'mafia';
    return null;
  }
  const forces = (['police', 'mafia', 'gang'] as Team[]).filter(has);
  if (forces.length > 1) return null;
  return forces[0];
}
