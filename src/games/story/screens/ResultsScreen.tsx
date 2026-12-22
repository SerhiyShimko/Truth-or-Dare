import { plural } from '../../../shared/utils/plural';
import { Confetti } from '../../../shared/components/Confetti';
import { Leaderboard } from '../../../shared/components/Leaderboard';
import { GameControls } from '../components/GameControls';
import { StoryHeader } from '../components/StoryHeader';
import { StoryText } from '../components/StoryText';
import { POINTS_FOR_WIN } from '../logic';
import type { StoryGame } from '../useStory';

export function ResultsScreen({ game }: { game: StoryGame }) {
  const { state, dispatch } = game;
  const story = state.story!;
  const names = state.players.map((p) => p.name);
  const authors = [...new Set(story.winners.map((i) => story.lines[i].author as number))];
  const isLast = state.round >= state.rounds;

  return (
    <>
      {authors.length > 0 && <Confetti />}
      <StoryHeader game={game} />
      <h1 className="st-result-title">
        {authors.length === 0 && 'Голосів немає — цього разу без балів 🤷'}
        {authors.length === 1 && `🏅 ${names[authors[0]]} +${POINTS_FOR_WIN}!`}
        {authors.length > 1 &&
          `🤝 Нічия! +${POINTS_FOR_WIN} отримують: ${authors.map((a) => names[a]).join(', ')}`}
      </h1>

      {story.winners.map((i) => (
        <blockquote key={i} className="st-winner">
          «{story.lines[i].text}»
          <footer>
            — {names[story.lines[i].author as number]}, {story.counts[i]}{' '}
            {plural(story.counts[i], ['голос', 'голоси', 'голосів'])}
          </footer>
        </blockquote>
      ))}

      <section className="card">
        <h2>Історія з авторами</h2>
        <StoryText
          lines={story.lines}
          names={names}
          winners={story.winners}
          counts={story.counts}
        />
      </section>

      <Leaderboard players={state.players} gained={authors} step={POINTS_FOR_WIN} />

      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'nextRound' })}>
        {isLast ? 'Підсумки гри 🏆' : 'Нова історія →'}
      </button>
      <GameControls game={game} />
    </>
  );
}
