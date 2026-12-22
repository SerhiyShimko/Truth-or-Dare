import type { Game } from '../hooks/useGame';
import { Scoreboard } from '../components/Scoreboard';
import { SoundButton } from '../../../shared/components/SoundButton';

export function GameScreen({ game }: { game: Game }) {
  const { room, card, message, paused, maxMinuses } = game.state;
  const player = game.player!;

  if (paused) {
    return (
      <>
        <h1>Пауза</h1>
        <Scoreboard game={game} />
        <button className="button-ok button-wide" onClick={game.togglePause}>
          Продовжити
        </button>
      </>
    );
  }

  return (
    <>
      <p className="muted">{room || 'Наша кімната'}</p>
      {message && <div className="card alert">{message}</div>}
      <h1>Хід: {player.name}</h1>
      <p className="muted">
        Бали: {player.points} · Мінуси: {player.minuses}/{maxMinuses} · Заміни: {player.swaps}
      </p>

      {card ? (
        <>
          <section className="card" key={card.id}>
            <div className="muted">
              {card.type === 'truth' ? 'Правда' : 'Дія'} · {card.packName}
            </div>
            <p className="question">{card.text}</p>
            <button className="button-wide" disabled={!player.swaps} onClick={game.swap}>
              Замінити картку (залишилось {player.swaps})
            </button>
          </section>
          <div className="row">
            <button className="button-ok" onClick={() => game.resolve(true)}>
              Виконано +1
            </button>
            <button className="button-dare" onClick={() => game.resolve(false)}>
              Відмова −1
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="row">
            <button
              className="button-big button-truth"
              disabled={game.truthLocked}
              onClick={() => game.pick('truth')}
            >
              ПРАВДА
            </button>
            <button className="button-big button-dare" onClick={() => game.pick('dare')}>
              ДІЯ
            </button>
          </div>
          {game.truthLocked && (
            <p>«Правду» заблоковано: {player.truthStreak} поспіль. Тепер оберіть «Дію».</p>
          )}
        </>
      )}

      <Scoreboard game={game} />
      <div className="row">
        <SoundButton
          on={game.state.sound}
          onToggle={() => game.updateSettings({ sound: !game.state.sound })}
        />
        <button onClick={game.togglePause}>Пауза</button>
        <button onClick={game.finish}>Завершити</button>
      </div>
    </>
  );
}
