import type { CSSProperties } from 'react';
import { HandoffScreen } from '../../../../shared/components/HandoffScreen';
import { TurnTimer } from '../../../../shared/components/TurnTimer';
import { promptTitle } from '../../logic/prompts';
import { currentSegment, guessTeams } from '../../reducer';
import type { SecretWords } from '../../useSecretWords';

// Здогадки: кожна команда-суперник по черзі й приватно пише слова, які здалися підставними.
export function GuessStep({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const teams = guessTeams(state);
  const teamIndex = teams[state.sub];
  const team = state.teams[teamIndex];
  const ids = new Set(currentSegment(state)!.perfs);
  const mine = state.guesses.filter((g) => g.team === teamIndex && ids.has(g.perf));
  const holder = team.captain ?? team.name;

  if (!state.revealed) {
    return (
      <>
        <p className="sw-step-title">
          🔎 Етап викриття · {state.sub + 1} з {teams.length}
        </p>
        <HandoffScreen
          name={team.captain ? `${team.captain} (${team.name})` : `Команда «${team.name}»`}
          task="Запишіть слова, які здалися підставними"
          button={team.captain ? `Я ${team.captain}, показати` : `Ми — «${team.name}», показати`}
          onReveal={() => dispatch({ type: 'reveal' })}
        />
      </>
    );
  }

  return (
    <div className="sw-guess" style={{ '--team': team.color } as CSSProperties}>
      <p className="sw-private-label">
        🔒 Відповіді команди {team.emoji} {team.name}
        {team.captain && ` · пише ${holder}`}
      </p>
      {state.settings.guessTime > 0 && (
        <TurnTimer
          key={`${state.segIndex}-${state.sub}`}
          seconds={state.settings.guessTime}
          sound={state.sound}
          onExpire={() => dispatch({ type: 'lockGuesses' })}
        />
      )}
      {mine.map((g) => {
        const perf = state.performances[g.perf];
        const performer = state.teams[perf.team];
        return (
          <section key={g.perf} className="card">
            <h3>
              {performer.emoji} {performer.name}: {promptTitle(perf.prompt)}
            </h3>
            <p className="muted">
              Одна здогадка на кожне секретне слово. Можна лишити поле порожнім.
            </p>
            {g.words.map((w, i) => (
              <input
                key={i}
                aria-label={`Здогадка ${i + 1} для команди ${performer.name}`}
                placeholder={`Слово ${i + 1}`}
                value={w}
                maxLength={60}
                autoComplete="off"
                onChange={(e) =>
                  dispatch({ type: 'guessInput', perf: g.perf, index: i, value: e.target.value })
                }
              />
            ))}
          </section>
        );
      })}
      <button
        className="button-ok button-wide sw-big"
        onClick={() => dispatch({ type: 'lockGuesses' })}
      >
        🔒 Заблокувати відповіді
      </button>
      <p className="muted">
        Після блокування змінити відповіді не можна, і їх не побачить наступна команда.
      </p>
    </div>
  );
}
