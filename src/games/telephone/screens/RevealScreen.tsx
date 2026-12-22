import { ChainActions } from '../components/ChainActions';
import { ChainView } from '../components/ChainView';
import { Controls } from '../components/Controls';
import { Header } from '../components/Header';
import type { Telephone } from '../useTelephone';

export function RevealScreen({ game }: { game: Telephone }) {
  const { state, dispatch } = game;
  const names = state.players.map((p) => p.name);
  const chain = state.chains[state.revealChain];
  const done = state.revealStep >= chain.steps.length;
  const lastChain = state.revealChain + 1 >= state.chains.length;
  const lastRound = state.round >= state.rounds;

  return (
    <>
      <Header game={game} />
      <h1>
        Ланцюжок {names[chain.owner]}{' '}
        <span className="muted">
          ({state.revealChain + 1}/{state.chains.length})
        </span>
      </h1>
      <div className="tp-chain-tabs" role="tablist">
        {state.chains.map((ch, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === state.revealChain}
            className={i === state.revealChain ? 'tp-on' : ''}
            onClick={() => dispatch({ type: 'showChain', chain: i })}
          >
            {names[ch.owner]}
          </button>
        ))}
      </div>

      <ChainView
        key={state.revealChain}
        chain={chain}
        names={names}
        shown={state.revealStep}
        animateLast
      />

      {!done ? (
        <div className="row">
          <button onClick={() => dispatch({ type: 'revealAll' })}>Показати все</button>
          <button className="button-ok" onClick={() => dispatch({ type: 'revealNext' })}>
            Далі ▶
          </button>
        </div>
      ) : (
        <>
          <ChainActions chain={chain} names={names} round={state.round} room={state.room} />
          {!lastChain && (
            <button
              className="button-ok button-wide"
              onClick={() => dispatch({ type: 'nextChain' })}
            >
              Наступний ланцюжок →
            </button>
          )}
          {lastChain && state.scoreMode === 'contest' && (
            <button
              className="button-ok button-wide"
              onClick={() => dispatch({ type: 'beginVoting' })}
            >
              🏆 До голосування
            </button>
          )}
          {lastChain && state.scoreMode === 'fun' && (
            <button
              className="button-ok button-wide"
              onClick={() => dispatch({ type: 'nextRound' })}
            >
              {lastRound ? 'Завершити гру 🎉' : 'Наступний раунд →'}
            </button>
          )}
        </>
      )}
      <Controls game={game} />
    </>
  );
}
