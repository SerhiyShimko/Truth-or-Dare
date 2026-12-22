import { useState } from 'react';
import type { SecretWords } from '../useSecretWords';

// Корекція результату ведучим після суперечки. Підтверджені виступи не змінюються —
// додається окремий запис із причиною.
export function HostAdjust({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const [team, setTeam] = useState(0);
  const [points, setPoints] = useState(1);
  const [reason, setReason] = useState('');
  const [confirm, setConfirm] = useState(false);
  return (
    <details className="card sw-adjust">
      <summary>✏️ Корекція ведучого</summary>
      <p className="muted">Для спірних ситуацій. Зміна потрапить в історію з причиною.</p>
      <div className="row">
        <select aria-label="Команда" value={team} onChange={(e) => setTeam(Number(e.target.value))}>
          {state.teams.map((t, i) => (
            <option key={t.name} value={i}>
              {t.emoji} {t.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Бали"
          value={points}
          onChange={(e) => setPoints(Number(e.target.value))}
        >
          {[-2, -1, 1, 2].map((p) => (
            <option key={p} value={p}>
              {p > 0 ? `+${p}` : p}
            </option>
          ))}
        </select>
      </div>
      <input
        aria-label="Причина"
        placeholder="Причина (обов’язково)"
        value={reason}
        maxLength={80}
        onChange={(e) => setReason(e.target.value)}
      />
      {confirm ? (
        <div className="row">
          <button onClick={() => setConfirm(false)}>Скасувати</button>
          <button
            className="button-ok"
            onClick={() => {
              dispatch({ type: 'adjust', team, points, reason });
              setReason('');
              setConfirm(false);
            }}
          >
            Так, змінити рахунок
          </button>
        </div>
      ) : (
        <button disabled={!reason.trim()} onClick={() => setConfirm(true)}>
          Змінити рахунок
        </button>
      )}
    </details>
  );
}
