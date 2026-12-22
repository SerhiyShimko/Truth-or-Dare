import { Controls } from '../components/Controls';
import { History } from '../components/History';
import { HostAdjust } from '../components/HostAdjust';
import { Leaders } from '../components/Leaders';
import { ROUNDS } from '../logic/rounds';
import type { SecretWords } from '../useSecretWords';

export function RoundEndScreen({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const type = state.settings.rounds[state.roundIndex];
  const last = state.roundIndex + 1 >= state.settings.rounds.length;
  const next = !last ? state.settings.rounds[state.roundIndex + 1] : null;
  const gains = state.teams.map((_, t) =>
    state.events
      .filter((e) => e.team === t && e.round === state.roundIndex)
      .reduce((s, e) => s + e.points, 0),
  );
  return (
    <>
      <header className="sw-stage-head">
        <span>Кінець раунду {state.roundIndex + 1}</span>
        <h1>
          {ROUNDS[type].emoji} {ROUNDS[type].name} — підсумки
        </h1>
      </header>
      <Leaders state={state} gains={gains} />
      <History state={state} />
      <HostAdjust game={game} />
      <button
        className="button-ok button-wide sw-big"
        onClick={() => dispatch({ type: 'nextRound' })}
      >
        {next
          ? `Далі: ${ROUNDS[next].emoji} ${ROUNDS[next].name} →`
          : state.settings.finalBonus
            ? '🎁 Фінальний бонус →'
            : '🏁 До фіналу →'}
      </button>
      <Controls game={game} />
    </>
  );
}
