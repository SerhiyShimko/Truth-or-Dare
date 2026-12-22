import { Confetti } from '../../../shared/components/Confetti';
import { CARDS } from '../data/cards';
import { TEAM_EMOJI, teamName, tokenInfo } from '../data/tokens';
import { teamOf } from '../logic/rules';
import type { Mafia } from '../useMafia';

export function EndScreen({ game, onExit }: { game: Mafia; onExit: () => void }) {
  const { state, dispatch } = game;
  const { winner, players } = state;
  const kids = state.settings.version === 'kids';
  const won = (i: number) => winner !== null && winner !== 'none' && teamOf(players[i]) === winner;

  return (
    <div className="mf-end">
      {winner && winner !== 'none' && <Confetti />}
      <header className="mf-phase">
        <span aria-hidden="true">🏁</span> Фінал
      </header>
      <section className="mf-winner">
        {winner === null && <h1>Гру завершено достроково</h1>}
        {winner === 'none' && (
          <>
            <p className="muted">Не вижив ніхто</p>
            <h1>Нічия</h1>
          </>
        )}
        {winner && winner !== 'none' && (
          <>
            <p className="muted">Перемога</p>
            <h1>
              {TEAM_EMOJI[winner]} {teamName(winner, kids)}
            </h1>
            <p className="muted">Виграють усі гравці команди — і живі, і вибулі.</p>
          </>
        )}
      </section>

      <section className="card">
        <h2>🎭 Хто був ким</h2>
        <ul className="mf-final">
          {players.map((p, i) => {
            const t = tokenInfo(p.token, kids);
            const team = teamOf(p);
            const differs = team !== (p.token === 'mafia' ? 'mafia' : 'police');
            return (
              <li key={p.name} className={`${won(i) ? 'mf-win' : ''} ${p.alive ? '' : 'mf-dead'}`}>
                <span className="mf-final-emoji">{t.emoji}</span>
                <span className="mf-final-name">
                  <b>{p.name}</b> — {t.name}
                  {differs && (
                    <span className="mf-hint"> → грав(ла) за: {teamName(team, kids)}</span>
                  )}
                  {p.recruited && ' 🤝'}
                  {p.card !== 'neutral' && (
                    <span className="muted">
                      {' '}
                      · {CARDS[p.card].emoji} {CARDS[p.card].name}
                      {CARDS[p.card].moment !== 'passive' &&
                        (p.cardUsed ? ' (зіграно)' : ' (не зіграно)')}
                    </span>
                  )}
                </span>
                <span>{won(i) ? '🏆' : p.alive ? '❤️' : '💀'}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {state.log.length > 0 && (
        <section className="card">
          <h2>📜 Хроніка</h2>
          <ol className="mf-log">
            {state.log.map((e, i) => (
              <li key={i}>
                <span className="muted">Раунд {e.round}:</span> {e.text}
              </li>
            ))}
          </ol>
        </section>
      )}

      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'restart' })}>
        🔁 Ще партія з тими самими гравцями
      </button>
      <div className="row">
        <button onClick={() => dispatch({ type: 'reset' })}>⚙️ Змінити гравців і версію</button>
        <button onClick={onExit}>🏠 До меню</button>
      </div>
    </div>
  );
}
