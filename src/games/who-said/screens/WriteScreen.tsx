import { useRef, useState } from 'react';
import { HandoffScreen } from '../../../shared/components/HandoffScreen';
import { TurnTimer } from '../../../shared/components/TurnTimer';
import { CaseHeader } from '../components/CaseHeader';
import { Controls } from '../components/Controls';
import { MAX_FACT_LENGTH, checkFact } from '../logic';
import { topicById } from '../topics';
import type { WhoSaid } from '../useWhoSaid';

export function WriteScreen({ game }: { game: WhoSaid }) {
  const { state, dispatch } = game;
  const slot = state.slots[state.turn];
  const player = state.players[slot.player];
  const writersDone = new Set(state.slots.slice(0, state.turn).map((s) => s.player)).size;

  return (
    <>
      <CaseHeader game={game} />
      <p className="muted">
        Записали: {writersDone} з {state.players.length}
      </p>
      {state.revealed ? (
        <FactForm key={state.turn} game={game} />
      ) : (
        <HandoffScreen
          name={player.name}
          task="Ваша черга таємно записати факт"
          onReveal={() => dispatch({ type: 'reveal' })}
        />
      )}
      <Controls game={game} />
    </>
  );
}

function FactForm({ game }: { game: WhoSaid }) {
  const { state, dispatch } = game;
  const slot = state.slots[state.turn];
  const topic = topicById(slot.topicId);
  const mine = state.slots.filter((s) => s.player === slot.player);
  const index = state.slots.slice(0, state.turn).filter((s) => s.player === slot.player).length;
  const [text, setText] = useState('');
  const draft = useRef('');
  draft.current = text;
  const check = checkFact(text);

  const onExpire = () => {
    const c = checkFact(draft.current);
    dispatch({ type: 'submitFact', text: c.ok ? c.text : null, timedOut: true });
  };

  return (
    <section className="card ws-write">
      <h2>🔒 {state.players[slot.player].name}, лише для твоїх очей</h2>
      {mine.length > 1 && (
        <p className="ws-chip ws-inline">
          Факт {index + 1} з {mine.length}
        </p>
      )}
      {state.writeTimer > 0 && (
        <TurnTimer seconds={state.writeTimer} sound={state.sound} onExpire={onExpire} />
      )}
      <p className="ws-prompt">Напиши один цікавий факт про себе, про який мало хто знає.</p>
      <p className="muted">
        {topic.emoji} {topic.name}: {topic.hints[slot.hint] ?? topic.hints[0]}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (check.ok) dispatch({ type: 'submitFact', text: check.text });
        }}
      >
        <textarea
          rows={3}
          autoFocus
          maxLength={MAX_FACT_LENGTH + 20}
          placeholder="Наприклад: у дитинстві я виграв(ла) конкурс зі свисту"
          value={text}
          onChange={(e) => setText(e.target.value.replace(/\n/g, ' '))}
        />
        <div className="ws-hint">
          <span className="muted">Пиши так, щоб тебе було важко вирахувати 😉</span>
          <span className="muted">
            {text.trim().length}/{MAX_FACT_LENGTH}
          </span>
        </div>
        <div className="row">
          <button type="button" onClick={() => dispatch({ type: 'submitFact', text: null })}>
            Пропустити
          </button>
          <button className="button-ok" disabled={!check.ok}>
            🔒 Зберегти таємно
          </button>
        </div>
      </form>
    </section>
  );
}
