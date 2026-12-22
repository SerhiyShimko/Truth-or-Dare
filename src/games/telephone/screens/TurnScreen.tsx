import { useEffect, useRef, useState } from 'react';
import { HandoffScreen } from '../../../shared/components/HandoffScreen';
import { TurnTimer } from '../../../shared/components/TurnTimer';
import { DrawingCanvas } from '../canvas/DrawingCanvas';
import { DrawingView } from '../canvas/DrawingView';
import { Controls } from '../components/Controls';
import { Header } from '../components/Header';
import { MAX_TEXT, drawPhrase, kindOfStage, visibleStep } from '../logic';
import type { Stroke } from '../types';
import type { Telephone } from '../useTelephone';

const TASKS = {
  phrase: 'Ваша черга придумати фразу',
  drawing: 'Ваша черга малювати',
  text: 'Ваша черга вгадувати малюнок',
};

export function TurnScreen({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  const player = state.players[state.turn];
  const kind = kindOfStage(state.stage);

  return (
    <>
      <Header game={game} />
      {state.revealed ? (
        kind === 'drawing' ? (
          <DrawTurn key={`${state.stage}-${state.turn}`} game={game} />
        ) : (
          <WriteTurn key={`${state.stage}-${state.turn}`} game={game} />
        )
      ) : (
        <HandoffScreen
          name={player.name}
          task={TASKS[kind]}
          onReveal={() => dispatch({ type: 'reveal' })}
        />
      )}
      <Controls game={game} />
    </>
  );
}

// Чернетка зберігається із затримкою, щоб не писати в сховище на кожен рух.
function useDraftSaver(game: Telephone) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dispatch = useRef(game.dispatch);
  useEffect(() => {
    dispatch.current = game.dispatch;
  });
  useEffect(() => () => clearTimeout(timer.current), []);
  return (draft: { strokes?: Stroke[]; text?: string }) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => dispatch.current({ type: 'saveDraft', draft }), 600);
  };
}

function DrawTurn({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  const step = visibleStep(state.chains, state.turn, state.stage, state.starterMode);
  const strokes = useRef<Stroke[]>(state.draft?.strokes ?? []);
  const [empty, setEmpty] = useState(!strokes.current.length);
  const saveDraft = useDraftSaver(game);

  return (
    <section className="tp-turn">
      <p className="muted">🎨 {state.players[state.turn].name}, намалюй:</p>
      <p className="tp-phrase">«{step?.text}»</p>
      {state.drawTimer > 0 && (
        <TurnTimer
          seconds={state.drawTimer}
          sound={state.sound}
          onExpire={() =>
            dispatch({ type: 'submitDrawing', strokes: strokes.current, timedOut: true })
          }
        />
      )}
      <DrawingCanvas
        initial={strokes.current}
        onChange={(next) => {
          if (next === strokes.current) return;
          strokes.current = next;
          setEmpty(!next.length);
          saveDraft({ strokes: next });
        }}
      />
      <p className="muted tp-note">Без літер і цифр — лише малюнок!</p>
      <button
        className="button-ok button-wide"
        disabled={empty}
        onClick={() => dispatch({ type: 'submitDrawing', strokes: strokes.current })}
      >
        ✅ Готово, сховати
      </button>
    </section>
  );
}

function WriteTurn({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  const isPhrase = kindOfStage(state.stage) === 'phrase';
  const step = visibleStep(state.chains, state.turn, state.stage, state.starterMode);
  const [text, setText] = useState(state.draft?.text ?? '');
  const draft = useRef(text);
  draft.current = text;
  const saveDraft = useDraftSaver(game);

  const submit = (timedOut = false) =>
    dispatch({ type: 'submitText', text: draft.current, timedOut });

  return (
    <section className="tp-turn">
      {isPhrase ? (
        <p className="muted">
          ✍️ {state.players[state.turn].name}, придумай фразу для свого ланцюжка:
        </p>
      ) : (
        <>
          <p className="muted">🔍 {state.players[state.turn].name}, що тут намальовано?</p>
          <DrawingView strokes={step?.strokes ?? []} className="tp-guess-drawing" />
        </>
      )}
      {state.writeTimer > 0 && (
        <TurnTimer seconds={state.writeTimer} sound={state.sound} onExpire={() => submit(true)} />
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) submit();
        }}
      >
        <input
          className="tp-answer"
          autoFocus
          maxLength={MAX_TEXT}
          placeholder={isPhrase ? 'Наприклад: Пінгвін на дискотеці' : 'Я думаю, це…'}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            saveDraft({ text: e.target.value });
          }}
        />
        {isPhrase && (
          <button
            type="button"
            className="button-wide"
            onClick={() => setText(drawPhrase('random', [], [], Math.random).text)}
          >
            🎲 Підкажи фразу
          </button>
        )}
        <button className="button-ok button-wide" disabled={!text.trim()}>
          ✅ Готово, сховати
        </button>
      </form>
    </section>
  );
}
