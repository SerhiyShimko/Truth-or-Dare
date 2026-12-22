import type { WhoSaid } from '../useWhoSaid';

export function CaseHeader({ game }: { game: WhoSaid }) {
  const { room, round, rounds, facts, factIndex, phase, message } = game.state;
  const showFacts = phase === 'show' || phase === 'guess' || phase === 'reveal';
  return (
    <>
      <div className="ws-header">
        <span>🕵️ {room || 'Наша кімната'}</span>
        <span className="ws-chip">
          Раунд {round} з {rounds}
        </span>
      </div>
      {showFacts && (
        <div className="ws-progress" aria-label={`Факт ${factIndex + 1} з ${facts.length}`}>
          {facts.map((f, i) => (
            <span
              key={f.id}
              className={i < factIndex ? 'ws-done' : i === factIndex ? 'ws-now' : ''}
            />
          ))}
        </div>
      )}
      {message && <div className="card alert">{message}</div>}
    </>
  );
}
