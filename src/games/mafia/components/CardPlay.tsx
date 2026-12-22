import { useState } from 'react';
import { CARDS } from '../data/cards';
import { playable, possiblePlayers, targetsFor } from '../logic/rules';
import type { Mafia } from '../useMafia';
import { PlayerPicker } from './PlayerPicker';

// Кнопка «Зіграти картку»: гравець показує картку всім, застосунок перевіряє, чи можна.
export function CardPlay({ game, hint }: { game: Mafia; hint?: string }) {
  const { state, dispatch } = game;
  const [open, setOpen] = useState(false);
  const [player, setPlayer] = useState<number | null>(null);
  const [target, setTarget] = useState<number[]>([]);
  if (state.settings.version !== 'extended') return null;

  const close = () => {
    setOpen(false);
    setPlayer(null);
    setTarget([]);
  };

  if (!open) {
    return (
      <button className="mf-card-button" onClick={() => setOpen(true)}>
        🃏 Зіграти картку дії
      </button>
    );
  }

  const card = player === null ? null : playable(state, player);
  const info = card ? CARDS[card] : null;
  return (
    <section className="card mf-card-play">
      <h3>🃏 Хто грає картку?</h3>
      {hint && <p className="muted">{hint}</p>}
      <PlayerPicker
        names={state.players.map((p) => p.name)}
        options={possiblePlayers(state)}
        selected={player === null ? [] : [player]}
        max={1}
        onChange={(sel) => {
          setPlayer(sel[0] ?? null);
          setTarget([]);
        }}
      />
      {player !== null && !info && (
        <p className="mf-hint">
          У {state.players[player].name} немає картки, яку можна зіграти зараз.
        </p>
      )}
      {player !== null && info && (
        <div className="mf-card-chosen">
          <p>
            <b>
              {info.emoji} {info.name}
            </b>{' '}
            — {info.text}
          </p>
          {info.target && (
            <>
              <p className="muted">На кого?</p>
              <PlayerPicker
                names={state.players.map((p) => p.name)}
                options={targetsFor(state, player)}
                selected={target}
                max={1}
                onChange={setTarget}
              />
            </>
          )}
          <button
            className="button-ok button-wide"
            disabled={info.target && !target.length}
            onClick={() => {
              dispatch({ type: 'play', player, target: target[0] });
              close();
            }}
          >
            Зіграти «{info.name}»
          </button>
        </div>
      )}
      <button onClick={close}>Скасувати</button>
    </section>
  );
}
