import { useRef, useState } from 'react';
import { HandoffScreen } from '../../../shared/components/HandoffScreen';
import { GameControls } from '../components/GameControls';
import { StoryHeader } from '../components/StoryHeader';
import { StoryText } from '../components/StoryText';
import { TurnOrder } from '../components/TurnOrder';
import { TurnTimer } from '../../../shared/components/TurnTimer';
import { MAX_LINE_LENGTH, checkLine } from '../logic';
import type { StoryGame } from '../useStory';

export function WriteScreen({ game }: { game: StoryGame }) {
  const { state, dispatch } = game;
  const player = state.players[state.queue[state.turn]];

  return (
    <>
      <StoryHeader game={game} />
      <TurnOrder players={state.players} queue={state.queue} turn={state.turn} />
      {state.revealed ? (
        <LineForm key={state.turn} game={game} />
      ) : (
        <HandoffScreen
          name={player.name}
          task="Ваша черга продовжити історію"
          onReveal={() => dispatch({ type: 'reveal' })}
        />
      )}
      <GameControls game={game} canFinishStory />
    </>
  );
}

function LineForm({ game }: { game: StoryGame }) {
  const { state, dispatch } = game;
  const story = state.story!;
  const player = state.players[state.queue[state.turn]];
  const [text, setText] = useState('');
  const [touched, setTouched] = useState(false);
  const draft = useRef('');
  draft.current = text;

  const check = checkLine(text);
  // У сліпому режимі видно лише останнє речення.
  const visible = state.view === 'blind' ? story.lines.slice(-1) : story.lines;
  const hidden = story.lines.length - visible.length;

  const onExpire = () => {
    const c = checkLine(draft.current);
    dispatch({ type: 'submitLine', text: c.ok ? c.text : null, timedOut: true });
  };

  return (
    <section className="card st-write">
      <h2>✍️ {player.name}, продовжуйте</h2>
      {state.timer > 0 && (
        <TurnTimer seconds={state.timer} sound={state.sound} onExpire={onExpire} />
      )}
      {hidden > 0 && <p className="muted">…ще {hidden} прихованих речень…</p>}
      <StoryText lines={visible} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (check.ok) dispatch({ type: 'submitLine', text: check.text });
        }}
      >
        <textarea
          rows={3}
          autoFocus
          maxLength={MAX_LINE_LENGTH + 20}
          placeholder="Одне речення, яке продовжує історію"
          value={text}
          onChange={(e) => setText(e.target.value.replace(/\n/g, ' '))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <div className="st-hint">
          <span className={!check.ok && (touched || text.trim()) ? 'st-error' : 'muted'}>
            {check.ok ? 'Одне речення — саме те, що треба.' : check.error}
          </span>
          <span className="muted">
            {text.trim().length}/{MAX_LINE_LENGTH}
          </span>
        </div>
        <div className="row">
          <button type="button" onClick={() => dispatch({ type: 'submitLine', text: null })}>
            Пропустити хід
          </button>
          <button className="button-ok" disabled={!check.ok}>
            Готово, сховати
          </button>
        </div>
      </form>
    </section>
  );
}
