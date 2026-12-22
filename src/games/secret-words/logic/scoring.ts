import type { Guess, MatchSettings, Performance, ScoreEvent, Team } from '../types';
import { normalize } from './match';
import { ROUNDS } from './rounds';

// Бали за один виступ після розкриття слів.
//  • слово вжите й ніхто не вгадав — +1 команді виконавця;
//  • кожна команда, що вгадала вжите слово, — +1 (команда виконавця за нього нічого);
//  • невжите слово — 0 для всіх;
//  • неправильна здогадка — 0 (або −1 у складному режимі);
//  • усі три слова вжиті — бонус +1, якщо ввімкнено.
// У мініатюрі бали за слова множаться на 2.
export function scorePerformance(
  perf: Performance,
  guesses: Guess[],
  teams: Team[],
  settings: Pick<MatchSettings, 'penalty' | 'perfectBonus'>,
): ScoreEvent[] {
  const mult = ROUNDS[perf.type].multiplier;
  const events: ScoreEvent[] = [];
  const base = { round: perf.round, perf: perf.id };
  perf.words.forEach((word, i) => {
    if (!perf.used[i]) return;
    const guessers = [...new Set(guesses.filter((g) => g.matches.includes(i)).map((g) => g.team))];
    if (guessers.length) {
      for (const team of guessers) {
        events.push({
          ...base,
          team,
          points: mult,
          kind: 'exposed',
          reason: `викрили «${word.text}»`,
          players: [],
        });
      }
    } else {
      events.push({
        ...base,
        team: perf.team,
        points: mult,
        kind: 'hidden',
        reason: `сховали «${word.text}»`,
        players: perf.performers,
      });
    }
  });
  if (settings.penalty) {
    for (const g of guesses) {
      const wrong = new Set(
        g.words.filter((w, i) => normalize(w) && g.matches[i] === null).map(normalize),
      );
      if (wrong.size) {
        events.push({
          ...base,
          team: g.team,
          points: -wrong.size,
          kind: 'wrong',
          reason: `неправильні здогадки (${wrong.size})`,
          players: [],
        });
      }
    }
  }
  if (settings.perfectBonus && perf.used.length && perf.used.every(Boolean)) {
    events.push({
      ...base,
      team: perf.team,
      points: 1,
      kind: 'perfect',
      reason: `усі три слова в одному виступі (${teams[perf.team]?.name ?? ''})`,
      players: perf.performers,
    });
  }
  return events;
}
