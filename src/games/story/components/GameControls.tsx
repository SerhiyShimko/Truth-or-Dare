import { SoundButton } from '../../../shared/components/SoundButton';
import type { StoryGame } from '../useStory';

export function GameControls({
  game,
  canFinishStory = false,
}: {
  game: StoryGame;
  canFinishStory?: boolean;
}) {
  const { state, dispatch } = game;
  return (
    <div className="row st-controls">
      <SoundButton
        on={state.sound}
        onToggle={() => dispatch({ type: 'settings', changes: { sound: !state.sound } })}
      />
      {canFinishStory && (
        <button onClick={() => dispatch({ type: 'finishStory' })}>Завершити історію</button>
      )}
      <button onClick={() => dispatch({ type: 'finishGame' })}>Завершити гру</button>
    </div>
  );
}
