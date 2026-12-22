import { Controls } from '../components/Controls';
import { Header } from '../components/Header';
import type { Telephone } from '../useTelephone';

export function StarterScreen({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  const first = state.players[0];

  return (
    <>
      <Header game={game} />
      <h1>Початкові фрази 📜</h1>
      {state.benched.length > 0 && (
        <div className="card">
          <p>Цього разу грають {state.players.length}, жереб вирішив, хто відпочиває:</p>
          <p className="muted">{state.benched.join(', ')}</p>
        </div>
      )}
      <section className="card tp-starter">
        {state.starterMode === 'random' && (
          <>
            <div className="tp-envelope" aria-hidden="true">
              ✉️
            </div>
            <p>
              Кожен ланцюжок отримав свою секретну фразу. Її побачить лише той, хто малюватиме
              першим.
            </p>
          </>
        )}
        {state.starterMode === 'same' && (
          <>
            <p className="muted">Спільна фраза для всіх ланцюжків:</p>
            <p className="tp-phrase">«{state.chains[0]?.steps[0]?.text}»</p>
            <button onClick={() => dispatch({ type: 'rerollStarter' })}>🎲 Інша фраза</button>
          </>
        )}
        {state.starterMode === 'own' && (
          <>
            <div className="tp-envelope" aria-hidden="true">
              ✍️
            </div>
            <p>Спершу кожен по черзі таємно напише фразу для свого ланцюжка.</p>
          </>
        )}
      </section>
      <p className="muted">
        Учасники: {state.players.map((p) => p.name).join(' → ')}. Починає {first.name}.
      </p>
      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'beginTurns' })}>
        Поїхали! →
      </button>
      <Controls game={game} />
    </>
  );
}
