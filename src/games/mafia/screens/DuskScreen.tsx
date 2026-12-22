import { CardPlay } from '../components/CardPlay';
import { Controls } from '../components/Controls';
import { Graveyard } from '../components/Graveyard';
import { nextAlive } from '../logic/rules';
import type { Mafia } from '../useMafia';

// Кінець наради: картки «Схованка», «Залізний лист», «Прослуховування», передача Лідера.
export function DuskScreen({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const today = state.log.filter((e) => e.round === state.round);
  const nextLeader = state.leader !== null ? nextAlive(state, state.leader) : null;
  return (
    <>
      <header className="mf-phase">
        <span aria-hidden="true">🌆</span> Кінець наради
      </header>
      {today.length > 0 && (
        <section className="card mf-news">
          {today.map((e, i) => (
            <p key={i}>{e.text}</p>
          ))}
        </section>
      )}
      <CardPlay
        game={game}
        hint="Наприкінці наради: «Схованка», «Залізний лист», «Прослуховування»."
      />
      {nextLeader !== null && (
        <p className="muted">🎖️ Картка Лідера переходить до гравця {state.names[nextLeader]}.</p>
      )}
      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'startNight' })}>
        🌙 Місто засинає
      </button>
      <Graveyard state={state} />
      <Controls game={game} />
    </>
  );
}
