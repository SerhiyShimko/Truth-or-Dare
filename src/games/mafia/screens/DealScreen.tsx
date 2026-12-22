import { HandoffScreen } from '../../../shared/components/HandoffScreen';
import { ActionCardView } from '../components/ActionCardView';
import { TokenCard } from '../components/TokenCard';
import { teamOf } from '../logic/rules';
import type { Mafia } from '../useMafia';

// Роздача: кожен таємно дивиться свій жетон (і картку дії).
export function DealScreen({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const p = state.players[state.turn];
  const kids = state.settings.version === 'kids';
  const last = state.turn + 1 === state.players.length;
  return (
    <>
      <header className="mf-phase">
        <span aria-hidden="true">🎴</span> Роздача жетонів
        <span className="mf-phase-sub">
          {state.turn + 1} з {state.players.length}
        </span>
      </header>
      {!state.revealed ? (
        <HandoffScreen
          name={p.name}
          task="Подивись свій жетон"
          onReveal={() => dispatch({ type: 'reveal' })}
        />
      ) : (
        <>
          <TokenCard token={p.token} kids={kids} />
          {state.settings.version === 'extended' && (
            <ActionCardView card={p.card} token={p.token} />
          )}
          {teamOf(p) !== (p.token === 'mafia' ? 'mafia' : 'police') && (
            <p className="mf-hint">
              {teamOf(p) === 'gang'
                ? '🐍 Ти граєш за Нову банду, хоч би що було на жетоні.'
                : `🔄 Ти граєш за ${teamOf(p) === 'mafia' ? 'мафію' : 'поліцію'} — протилежно до жетона.`}
            </p>
          )}
          <button className="button-ok button-wide" onClick={() => dispatch({ type: 'nextTurn' })}>
            {last ? 'Запам’ятав(ла) — усі готові' : 'Запам’ятав(ла) — передати далі'}
          </button>
        </>
      )}
    </>
  );
}
