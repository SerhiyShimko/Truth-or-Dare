import { useState } from 'react';
import { Confetti } from '../../../shared/components/Confetti';
import { Leaderboard } from '../../../shared/components/Leaderboard';
import { ChainActions } from '../components/ChainActions';
import { ChainView } from '../components/ChainView';
import type { Telephone } from '../useTelephone';

export function EndScreen({ game, onExit }: { game: Telephone; onExit: () => void }) {
  const { state, dispatch } = game;
  const names = state.players.map((p) => p.name);
  const contest = state.scoreMode === 'contest';
  const top = Math.max(0, ...state.players.map((p) => p.points));
  const winners = contest && top > 0 ? names.filter((_, i) => state.players[i].points === top) : [];
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <Confetti count={120} />
      <div className="tp-finale" aria-hidden="true">
        📞
      </div>
      <h1 className="tp-result-title">
        {winners.length === 1 && `Переможець: ${winners[0]}!`}
        {winners.length > 1 && `Перемогу ділять: ${winners.join(', ')}!`}
        {winners.length === 0 && 'Гру завершено!'}
      </h1>
      {contest && <Leaderboard players={state.players} />}

      <h2>Усі ланцюжки</h2>
      {state.history.length === 0 && <p className="muted">Жодного ланцюжка не створено.</p>}
      {state.history.map((record) =>
        record.chains.map((chain) => {
          const id = `${record.round}-${chain.owner}`;
          const isOpen = open === id;
          return (
            <section key={id} className="card">
              <button
                className="tp-chain-toggle"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : id)}
              >
                Раунд {record.round} · ланцюжок {names[chain.owner]} {isOpen ? '▲' : '▼'}
              </button>
              {isOpen && (
                <>
                  <ChainView chain={chain} names={names} />
                  <ChainActions
                    chain={chain}
                    names={names}
                    round={record.round}
                    room={state.room}
                  />
                </>
              )}
            </section>
          );
        }),
      )}

      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'start' })}>
        Ще раз тим самим складом
      </button>
      <button className="button-wide" onClick={() => dispatch({ type: 'openGallery' })}>
        ⭐ Найкращі ланцюжки
      </button>
      <button className="button-wide" onClick={() => dispatch({ type: 'reset' })}>
        Нова гра
      </button>
      <button className="button-wide" onClick={onExit}>
        До меню
      </button>
    </>
  );
}
