import type { CSSProperties } from 'react';
import { Countdown } from '../../components/Countdown';
import { PromptCard } from '../../components/PromptCard';
import { ScoreStrip } from '../../components/ScoreStrip';
import { ROUNDS } from '../../logic/rounds';
import { currentSegment } from '../../reducer';
import type { SecretWords } from '../../useSecretWords';

// Публічний екран виступу: тема, таймер, без секретних слів.
export function StageStep({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const seg = currentSegment(state)!;
  const stage = seg.stages[state.sub];
  const perfs = seg.perfs.map((id) => state.performances[id]);
  const speaking = perfs.find((p) => p.team === stage.team) ?? null;
  const shown = speaking ?? perfs[0];
  const team = stage.team !== null ? state.teams[stage.team] : null;
  const type = perfs[0].type;
  const next = state.sub + 1 < seg.stages.length;
  const label = next ? 'Далі' : 'До здогадок';

  return (
    <>
      <ScoreStrip state={state} />
      <header
        className="sw-stage-head"
        style={{ '--team': team?.color ?? '#ffc857' } as CSSProperties}
      >
        <span>
          {ROUNDS[type].emoji} {ROUNDS[type].name}
        </span>
        <h1>
          {stage.label}
          {team && (
            <>
              {': '}
              {team.emoji} {team.name}
            </>
          )}
        </h1>
        {speaking && !ROUNDS[type].team && <p>🎤 {speaking.performers[0]}</p>}
        {stage.team !== null && !speaking && (
          <p className="muted">Спаринг-партнер — без секретних слів</p>
        )}
        {seg.stages.length > 1 && (
          <p className="sw-stage-progress">
            Етап {state.sub + 1} з {seg.stages.length}
          </p>
        )}
      </header>

      {state.settings.timers && state.timer ? (
        <Countdown
          key={`${state.segIndex}-${state.sub}`}
          timer={state.timer}
          sound={state.sound}
          auto={state.settings.autoAdvance}
          onStart={(now) => dispatch({ type: 'timerStart', now })}
          onPause={(now) => dispatch({ type: 'timerPause', now })}
          onDone={() => dispatch({ type: 'timerDone' })}
          doneLabel={label}
        />
      ) : (
        <button
          className="button-ok button-wide sw-big"
          onClick={() => dispatch({ type: 'timerDone' })}
        >
          ⏭ {label}
        </button>
      )}

      {speaking?.twist && stage.kind === 'speak' && (
        <div className="sw-twist">
          {speaking.twistShown ? (
            <p>
              ⚡ <b>Поворот:</b> {speaking.twist}
            </p>
          ) : (
            <button onClick={() => dispatch({ type: 'showTwist', perf: speaking.id })}>
              ⚡ Несподіваний поворот!
            </button>
          )}
        </div>
      )}

      <PromptCard perf={shown} teams={state.teams} />
      {type === 'debate' && perfs.length > 1 && (
        <p className="muted">
          {perfs
            .map(
              (p) =>
                `${state.teams[p.team].emoji} ${state.teams[p.team].name} — «${p.prompt.type === 'debate' && p.side !== null ? p.prompt.sides[p.side] : ''}»`,
            )
            .join(' · ')}
        </p>
      )}
      <p className="sw-listen">👂 Суперники, слухайте уважно — шукайте підставні слова!</p>
    </>
  );
}
