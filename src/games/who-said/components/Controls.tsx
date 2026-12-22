import { SoundButton } from '../../../shared/components/SoundButton';
import type { WhoSaid } from '../useWhoSaid';

export function Controls({ game, canSkipFact = false }: { game: WhoSaid; canSkipFact?: boolean }) {
  const { state, dispatch } = game;
  return (
    <div className="row ws-controls">
      <SoundButton
        on={state.sound}
        onToggle={() => dispatch({ type: 'settings', changes: { sound: !state.sound } })}
      />
      {canSkipFact && (
        <button onClick={() => dispatch({ type: 'skipFact' })}>Пропустити факт</button>
      )}
      <button onClick={() => dispatch({ type: 'finishGame' })}>Завершити гру</button>
    </div>
  );
}
