import type { ScoreEvent, State } from '../types';

export interface TeamRow {
  team: number;
  total: number;
  perRound: number[];
  hidden: number;
  exposedByOthers: number;
  detected: number;
}

export function totals(teams: number, events: ScoreEvent[]) {
  const result = Array<number>(teams).fill(0);
  for (const e of events) result[e.team] += e.points;
  return result;
}

// Таблиця лідерів: тільки підтверджені результати.
export function leaderboard(s: State): TeamRow[] {
  const rounds = s.settings.rounds.length;
  const rows = s.teams.map((_, team) => ({
    team,
    total: 0,
    perRound: Array<number>(rounds).fill(0),
    hidden: 0,
    exposedByOthers: 0,
    detected: 0,
  }));
  for (const e of s.events) {
    const row = rows[e.team];
    row.total += e.points;
    if (e.round >= 0 && e.round < rounds) row.perRound[e.round] += e.points;
    if (e.kind === 'hidden') row.hidden++;
    if (e.kind === 'exposed') row.detected++;
  }
  for (const p of s.performances) {
    if (!p.confirmed) continue;
    const exposed = new Set(
      s.guesses.filter((g) => g.perf === p.id).flatMap((g) => g.matches.filter((m) => m !== null)),
    );
    rows[p.team].exposedByOthers += [...exposed].filter((i) => p.used[i]).length;
  }
  return rows;
}

export function winners(rows: TeamRow[]) {
  const best = Math.max(...rows.map((r) => r.total));
  return rows.filter((r) => r.total === best).map((r) => r.team);
}

// Найкращий виконавець — хто найбільше сховав слів (бали за сховані слова).
export function bestPerformers(events: ScoreEvent[]) {
  const points = new Map<string, number>();
  for (const e of events) {
    if (e.kind !== 'hidden') continue;
    for (const p of e.players) points.set(p, (points.get(p) ?? 0) + e.points);
  }
  const best = Math.max(0, ...points.values());
  if (!best) return { names: [] as string[], points: 0 };
  return { names: [...points].filter(([, v]) => v === best).map(([n]) => n), points: best };
}

// Найкращий детектив — команда з найбільшою кількістю викритих слів.
export function bestDetectives(rows: TeamRow[]) {
  const best = Math.max(0, ...rows.map((r) => r.detected));
  if (!best) return { teams: [] as number[], count: 0 };
  return { teams: rows.filter((r) => r.detected === best).map((r) => r.team), count: best };
}

// Особисті бали гравців (сховані слова у виступах).
export function playerPoints(events: ScoreEvent[]) {
  const points = new Map<string, number>();
  for (const e of events) {
    if (e.kind !== 'hidden' && e.kind !== 'perfect') continue;
    for (const p of e.players) points.set(p, (points.get(p) ?? 0) + e.points);
  }
  return points;
}
