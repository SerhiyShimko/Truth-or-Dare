import { PlayerListEditor } from '../../../shared/components/PlayerListEditor';
import { MAX_PLAYERS, MIN_PLAYERS } from '../logic/composition';
import type { Mafia } from '../useMafia';

export function SetupScreen({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const n = state.names.length;
  const ok = n >= MIN_PLAYERS && n <= MAX_PLAYERS;
  return (
    <>
      <div className="mf-hero">
        <span className="mf-moon" aria-hidden="true" />
        <h1 className="mf-title">Мафія</h1>
        <p className="mf-tagline">Місто засинає. Прокидається мафія…</p>
      </div>
      <p className="muted">
        Мафіозі таємно прибирають полісменів, а Агент поліції шукає їх серед гравців. Ведучий — сам
        телефон: він оголошує фази, рахує голоси й відкриває жетони, тож грати можуть усі.
      </p>

      <section className="card">
        <h2>
          🕴️ Гравці{' '}
          <span className={`mf-count ${ok ? 'mf-count-ok' : ''}`}>
            {n}/{MIN_PLAYERS}–{MAX_PLAYERS}
          </span>
        </h2>
        <PlayerListEditor
          names={state.names}
          onAdd={(name) => dispatch({ type: 'addName', name })}
          onRemove={(name) => dispatch({ type: 'removeName', name })}
        />
        <p className="muted">Найцікавіше — 9–19 гравців. Сядьте в коло, щоб бачити одне одного.</p>
      </section>

      <button
        className="button-ok button-wide"
        disabled={!ok}
        onClick={() => dispatch({ type: 'toSettings' })}
      >
        Далі: версія гри →
      </button>
      {n < MIN_PLAYERS && <p className="muted">Потрібно щонайменше {MIN_PLAYERS} гравців.</p>}
      {n > MAX_PLAYERS && <p className="muted">Найбільше — {MAX_PLAYERS} гравець.</p>}
    </>
  );
}
