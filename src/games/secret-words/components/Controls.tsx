import { useState } from 'react';
import { SoundButton } from '../../../shared/components/SoundButton';
import type { SecretWords } from '../useSecretWords';

export function Controls({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="row sw-controls">
      <SoundButton on={state.sound} onToggle={() => dispatch({ type: 'sound' })} />
      {confirm ? (
        <button className="button-dare" onClick={() => dispatch({ type: 'finish' })}>
          Так, до фіналу
        </button>
      ) : (
        <button onClick={() => setConfirm(true)}>Завершити шоу</button>
      )}
    </div>
  );
}
