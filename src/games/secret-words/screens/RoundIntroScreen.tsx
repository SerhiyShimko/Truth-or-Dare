import type { CSSProperties } from 'react';
import { Controls } from '../components/Controls';
import { ScoreStrip } from '../components/ScoreStrip';
import { TeamBadge } from '../components/TeamBadge';
import { ROUNDS } from '../logic/rounds';
import type { SecretWords } from '../useSecretWords';

export function RoundIntroScreen({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const type = state.settings.rounds[state.roundIndex];
  const info = ROUNDS[type];
  return (
    <>
      <ScoreStrip state={state} />
      <section className="sw-round-intro" style={{ '--round': info.color } as CSSProperties}>
        <p className="sw-round-number">
          Раунд {state.roundIndex + 1} з {state.settings.rounds.length}
        </p>
        <span className="sw-round-emoji" aria-hidden="true">
          {info.emoji}
        </span>
        <h1>{info.name}</h1>
        <p className="sw-round-tagline">{info.tagline}</p>
        {info.multiplier > 1 && <p className="sw-x2-banner">Подвійні бали ×{info.multiplier}</p>}
      </section>
      <section className="card">
        <h2>Правила раунду</h2>
        <ul>
          {info.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="muted">
          ⏱ {state.settings.durations[type]} с{type === 'debate' ? ' на кожну сторону' : ''} ·{' '}
          {info.team ? 'виступає вся команда' : 'виступає один гравець від команди'}
        </p>
        <h3>Черговість</h3>
        <ol className="sw-order">
          {state.segments.map((seg, i) => (
            <li key={i}>
              {seg.perfs.map((id) => (
                <TeamBadge key={id} team={state.teams[state.performances[id].team]} small />
              ))}
              {seg.sparring !== null && (
                <span className="muted">
                  {' '}
                  проти {state.teams[seg.sparring].name} (спаринг, без слів)
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>
      <button
        className="button-ok button-wide sw-big"
        onClick={() => dispatch({ type: 'toSegment' })}
      >
        Поїхали! →
      </button>
      <Controls game={game} />
    </>
  );
}
