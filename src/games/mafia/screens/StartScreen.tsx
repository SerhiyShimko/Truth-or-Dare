import { CardPlay } from '../components/CardPlay';
import { Controls } from '../components/Controls';
import { CARDS, usable } from '../data/cards';
import type { Mafia } from '../useMafia';

// Перед першою ніччю: картки, які показують одразу (Лідер, Зміна ролі).
export function StartScreen({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const swapper = state.players.findIndex((p) => p.card === 'swap' && usable('swap', p.token));
  const swapPending = swapper >= 0 && !state.players[swapper].cardUsed;
  return (
    <>
      <header className="mf-phase">
        <span aria-hidden="true">🌆</span> Усі знають свої ролі
      </header>
      <section className="card">
        <p>
          Гра йде раундами: <b>фаза Агента</b> → <b>таємна зустріч Мафії</b> → <b>нарада Поліції</b>
          . Уночі всі заплющують очі, а телефон кладуть у центр кола.
        </p>
        {state.leader !== null && (
          <p className="mf-hint">
            🎖️ {state.players[state.leader].name} — Лідер. У разі нічиї у фінальному голосуванні
            вирішує Лідер.
          </p>
        )}
        {swapper >= 0 && (
          <p className="mf-hint">
            {CARDS.swap.emoji} {state.players[swapper].name} має картку «Зміна ролі» і може
            помінятися жетоном з будь-ким.
          </p>
        )}
      </section>
      {swapPending && (
        <CardPlay
          game={game}
          hint={`Нехай ${state.players[swapper].name} вибере себе й зіграє картку.`}
        />
      )}
      {state.log.length > 0 && (
        <ul className="mf-log">
          {state.log.map((e, i) => (
            <li key={i}>{e.text}</li>
          ))}
        </ul>
      )}
      <button
        className="button-ok button-wide"
        disabled={swapPending}
        onClick={() => dispatch({ type: 'startNight' })}
      >
        🌙 Почати першу ніч
      </button>
      {swapPending && <p className="muted">Спершу картка «Зміна ролі».</p>}
      <Controls game={game} />
    </>
  );
}
