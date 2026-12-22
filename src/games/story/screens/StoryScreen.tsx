import { useState } from 'react';
import { GameControls } from '../components/GameControls';
import { StoryHeader } from '../components/StoryHeader';
import { StoryText } from '../components/StoryText';
import type { StoryGame } from '../useStory';

export function StoryScreen({ game }: { game: StoryGame }) {
  const { state, dispatch } = game;
  const [replay, setReplay] = useState(0);

  return (
    <>
      <StoryHeader game={game} />
      <h1>Наша історія 📜</h1>
      <p className="muted">
        Покладіть телефон так, щоб бачили всі, і прочитайте вголос. Авторів поки не видно.
      </p>
      <section className="card st-reading" key={replay}>
        <StoryText lines={state.story!.lines} animate="all" />
      </section>
      <div className="row">
        <button onClick={() => setReplay((r) => r + 1)}>🔁 Перечитати</button>
        <button className="button-ok" onClick={() => dispatch({ type: 'beginVoting' })}>
          До голосування
        </button>
      </div>
      <GameControls game={game} />
    </>
  );
}
