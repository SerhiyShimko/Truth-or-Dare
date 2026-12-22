import { categoryById } from '../logic';
import type { StoryGame } from '../useStory';

export function StoryHeader({ game }: { game: StoryGame }) {
  const { room, round, rounds, story, message } = game.state;
  const category = story ? categoryById(story.categoryId) : undefined;
  return (
    <>
      <div className="st-header">
        <span>
          {room || 'Наша кімната'}
          {category && ` · ${category.emoji} ${category.name}`}
        </span>
        <span className="st-round">
          Раунд {round} з {rounds}
        </span>
      </div>
      {message && <div className="card alert">{message}</div>}
    </>
  );
}
