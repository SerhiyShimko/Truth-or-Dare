import { useState } from 'react';
import { plural } from '../../../shared/utils/plural';
import { Confetti } from '../../../shared/components/Confetti';
import { Leaderboard } from '../../../shared/components/Leaderboard';
import { CopyButton } from '../components/CopyButton';
import { StoryText } from '../components/StoryText';
import { bestLines, categoryById, storyToText } from '../logic';
import type { Story } from '../types';
import type { StoryGame } from '../useStory';

export function EndScreen({ game, onExit }: { game: StoryGame; onExit: () => void }) {
  const { state, dispatch } = game;
  const names = state.players.map((p) => p.name);
  const top = Math.max(0, ...state.players.map((p) => p.points));
  const winners = top > 0 ? names.filter((_, i) => state.players[i].points === top) : [];
  const best = bestLines(state.stories);
  const allText = state.stories.map((s) => storyToText(s, names)).join('\n\n———\n\n');

  return (
    <>
      {winners.length > 0 && <Confetti count={140} />}
      <div className="st-trophy" aria-hidden="true">
        🏆
      </div>
      <h1 className="st-result-title">
        {winners.length === 0 && 'Гру завершено'}
        {winners.length === 1 && `Найкращий оповідач: ${winners[0]}!`}
        {winners.length > 1 && `Перемогу ділять: ${winners.join(', ')}!`}
      </h1>

      {best.length > 0 && (
        <section className="card">
          <h2>😂 Найкраще речення гри</h2>
          {best.map(({ line, story, votes }, i) => (
            <blockquote key={i} className="st-winner">
              «{line.text}»
              <footer>
                — {names[line.author as number]}, історія {story.round}, {votes}{' '}
                {plural(votes, ['голос', 'голоси', 'голосів'])}
              </footer>
            </blockquote>
          ))}
        </section>
      )}

      <Leaderboard players={state.players} />

      <h2>Усі історії</h2>
      {state.stories.length === 0 && <p className="muted">Жодної історії не дописано.</p>}
      {state.stories.map((s) => (
        <StoryCard key={s.round} story={s} names={names} />
      ))}

      {state.stories.length > 1 && <CopyButton text={allText} label="📋 Скопіювати всі історії" />}
      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'start' })}>
        Ще раз тим самим складом
      </button>
      <button className="button-wide" onClick={() => dispatch({ type: 'reset' })}>
        Нова гра
      </button>
      <button className="button-wide" onClick={onExit}>
        До меню
      </button>
    </>
  );
}

function StoryCard({ story, names }: { story: Story; names: string[] }) {
  const [replay, setReplay] = useState(0);
  const category = categoryById(story.categoryId);

  return (
    <details className="card st-story-card" open={replay > 0 || undefined}>
      <summary>
        Історія {story.round} · {category?.emoji} {category?.name}
        {!story.voted && ' · без голосування'}
      </summary>
      <div key={replay}>
        <StoryText
          lines={story.lines}
          names={names}
          winners={story.winners}
          counts={story.counts}
          animate={replay > 0 ? 'all' : 'none'}
        />
      </div>
      <div className="row">
        <button onClick={() => setReplay((r) => r + 1)}>🔁 Перечитати</button>
        <CopyButton text={storyToText(story, names)} />
      </div>
    </details>
  );
}
