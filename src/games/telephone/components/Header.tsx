import { stageCount } from '../logic';
import type { Telephone } from '../useTelephone';

export function Header({ game }: { game: Telephone }) {
  const { room, round, rounds, phase, stage, turn, players, length, starterMode, message } =
    game.state;
  const n = players.length;
  const stages = stageCount(n, length, starterMode);
  const first = starterMode === 'own' ? 0 : 1;
  const totalTurns = (stages - first + 1) * n;
  const doneTurns = Math.max(0, (stage - first) * n + turn);
  return (
    <>
      <div className="tp-header">
        <span>📞 {room || 'Наша кімната'}</span>
        <span className="tp-chip">
          Раунд {round} з {rounds}
        </span>
      </div>
      {phase === 'turn' && (
        <div className="tp-progress" aria-label={`Хід ${doneTurns + 1} з ${totalTurns}`}>
          <div>
            <span style={{ width: `${(doneTurns / totalTurns) * 100}%` }} />
          </div>
          <small className="muted">
            Хід {doneTurns + 1} з {totalTurns}
          </small>
        </div>
      )}
      {game.storageFull && (
        <div className="card alert">
          Пам’ять браузера майже заповнена: старі раунди можуть не зберегтися.
        </div>
      )}
      {message && <div className="card alert">{message}</div>}
    </>
  );
}
