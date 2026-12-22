import { useState } from 'react';
import type { RestartHandler } from './restart';

// Перезапуск з підтвердженням, щоб випадково не втратити гру.
export function RestartButton({ handler }: { handler: RestartHandler }) {
  const [asking, setAsking] = useState(false);
  if (!handler) return null;
  return (
    <div className="restart">
      <button aria-expanded={asking} onClick={() => setAsking(!asking)}>
        ↺ Заново
      </button>
      {asking && (
        <div className="restart-confirm card" role="dialog" aria-label="Почати гру заново">
          <p>
            Почати гру заново? Поточний прогрес буде втрачено, гравці й налаштування залишаться.
          </p>
          <div className="row">
            <button
              className="button-dare"
              onClick={() => {
                setAsking(false);
                handler();
              }}
            >
              Так, почати заново
            </button>
            <button onClick={() => setAsking(false)}>Скасувати</button>
          </div>
        </div>
      )}
    </div>
  );
}
