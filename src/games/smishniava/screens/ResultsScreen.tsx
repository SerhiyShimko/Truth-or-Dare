import { Confetti } from '../../../shared/components/Confetti';
import { Leaderboard } from '../../../shared/components/Leaderboard';
import { RoundBar } from '../components/RoundBar';
import { SentenceCard } from '../components/SentenceCard';
import type { Smishniava } from '../useSmishniava';

export function ResultsScreen({ game }: { game: Smishniava }) {
  const { state, dispatch } = game;
  const { counts, winners } = state.result!;
  const text = state.sentence!.text;
  const names = (indexes: number[]) => indexes.map((i) => state.players[i].name).join(', ');
  const winnerAuthors = [...new Set(winners.map((i) => state.answers[i].author))];
  const isLast = state.rounds > 0 && state.round >= state.rounds;

  const order = state.answers
    .map((answer, i) => ({ answer, i, votes: counts[i] }))
    .sort((a, b) => b.votes - a.votes);

  return (
    <>
      {winners.length > 0 && <Confetti />}
      <RoundBar game={game} />
      <h1 className="sm-result-title">
        {winners.length === 0 && 'Ніхто не проголосував 🤷'}
        {winnerAuthors.length === 1 && `🎉 ${names(winnerAuthors)} +1!`}
        {winnerAuthors.length > 1 && `🤝 Нічия! +1 отримують: ${names(winnerAuthors)}`}
      </h1>

      <ol className="sm-answers">
        {order.map(({ answer, i, votes }, place) => (
          <li
            key={i}
            className={winners.includes(i) ? 'sm-winner' : ''}
            style={{ animationDelay: `${place * 0.25}s` }}
          >
            <SentenceCard text={text} parts={answer.parts} />
            <div className="sm-result-meta">
              <span>✍️ {state.players[answer.author].name}</span>
              <span className="sm-votes">
                {'❤️'.repeat(votes) || '—'} {votes}
              </span>
            </div>
          </li>
        ))}
      </ol>

      <Leaderboard players={state.players} gained={winnerAuthors} />

      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'nextRound' })}>
        {isLast ? 'Підсумки гри 🏆' : 'Наступний раунд →'}
      </button>
      <button className="button-wide" onClick={() => dispatch({ type: 'finish' })}>
        Завершити гру
      </button>
    </>
  );
}
