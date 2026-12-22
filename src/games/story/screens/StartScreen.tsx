import { useState } from 'react';
import { GameControls } from '../components/GameControls';
import { StoryHeader } from '../components/StoryHeader';
import { MAX_LINE_LENGTH } from '../logic';
import type { StoryGame } from '../useStory';

export function StartScreen({ game }: { game: StoryGame }) {
  const { state, dispatch } = game;
  const starter = state.story!.lines[0].text;
  const first = state.players[state.queue[0]];
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  return (
    <>
      <StoryHeader game={game} />
      <h1>Початок історії</h1>

      {editing ? (
        <section className="card">
          <textarea
            rows={3}
            autoFocus
            maxLength={MAX_LINE_LENGTH}
            placeholder="Наприклад: Одного ранку я прокинувся і побачив на кухні…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="row">
            <button onClick={() => setEditing(false)}>Скасувати</button>
            <button
              className="button-accent"
              disabled={!draft.trim()}
              onClick={() => {
                dispatch({ type: 'customStarter', text: draft });
                setEditing(false);
              }}
            >
              Взяти мій початок
            </button>
          </div>
        </section>
      ) : (
        <section className="card st-starter-card" key={starter}>
          <p>{starter}</p>
        </section>
      )}

      {!editing && (
        <div className="row">
          <button onClick={() => dispatch({ type: 'newStarter' })}>🎲 Інший</button>
          <button
            onClick={() => {
              setDraft('');
              setEditing(true);
            }}
          >
            ✍️ Свій початок
          </button>
        </div>
      )}

      <p className="st-first">
        Жереб: першим пише <strong>{first.name}</strong>
      </p>
      <button
        className="button-ok button-wide"
        disabled={editing}
        onClick={() => dispatch({ type: 'beginStory' })}
      >
        Поїхали! →
      </button>
      <GameControls game={game} />
    </>
  );
}
