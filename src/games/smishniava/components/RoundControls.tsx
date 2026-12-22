import { SoundButton } from '../../../shared/components/SoundButton';
import type { Smishniava } from '../useSmishniava';

export function RoundControls({ game }: { game: Smishniava }) {
  const { state, dispatch } = game;
  return (
    <div className="row sm-controls">
      <SoundButton
        on={state.sound}
        onToggle={() => dispatch({ type: 'settings', changes: { sound: !state.sound } })}
      />
      <button onClick={() => dispatch({ type: 'skipRound' })}>Пропустити раунд</button>
      <button onClick={() => dispatch({ type: 'finish' })}>Завершити</button>
    </div>
  );
}
