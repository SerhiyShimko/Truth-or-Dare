import { Narrator } from '../components/Narrator';
import type { Mafia } from '../useMafia';

export function MorningScreen({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const news = state.log.filter((e) => e.round === state.round);
  return (
    <>
      <div className="mf-dawn" aria-hidden="true">
        <span className="mf-sun" />
      </div>
      <header className="mf-phase mf-phase-day">
        <span aria-hidden="true">🌅</span> Ранок {state.round}
      </header>
      <Narrator game={game} />
      <section className="card mf-news">
        {news.length ? (
          news.map((e, i) => <p key={i}>{e.text}</p>)
        ) : (
          <p className="mf-calm">Ніч минула спокійно.</p>
        )}
      </section>
      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'toDay' })}>
        🗣️ Почати нараду
      </button>
    </>
  );
}
