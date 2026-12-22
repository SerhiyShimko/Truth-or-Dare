import { SoundButton } from '../../../shared/components/SoundButton';
import type { Telephone } from '../useTelephone';

export function Controls({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  return (
    <div className="row tp-controls">
      <SoundButton
        on={state.sound}
        onToggle={() => dispatch({ type: 'settings', changes: { sound: !state.sound } })}
      />
      <button onClick={() => dispatch({ type: 'finishGame' })}>Завершити гру</button>
    </div>
  );
}
