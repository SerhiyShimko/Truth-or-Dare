import { useEffect, useRef, useState } from 'react';
import type { Game } from '../hooks/useGame';
import type { CardType } from '../types';
import { packs } from '../packs';
import { Scoreboard } from '../components/Scoreboard';
import { Lives } from '../components/Lives';
import { SoundButton } from '../../../shared/components/SoundButton';
import { TurnTimer } from '../../../shared/components/TurnTimer';
import { Confetti } from '../../../shared/components/Confetti';
import { playSound } from '../../../shared/utils/sound';

const DARE_SECONDS = 30;
const PRAISE = [
  '🔥 Легенда!',
  '💪 Оце сміливість!',
  '😎 Без питань!',
  '⭐ Так тримати!',
  '🚀 Блискуче!',
];
const SHAME = ['🐔 Курчатко…', '🙈 Буває…', '😬 Мінус життя', '🫣 Наступного разу!'];
const LABEL: Record<CardType, string> = { truth: 'Правда', dare: 'Дія' };
const ICON: Record<CardType, string> = { truth: '🤔', dare: '🔥' };

const pickOne = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export function GameScreen({ game }: { game: Game }) {
  const { room, card, message, paused, maxMinuses, sound } = game.state;
  const player = game.player!;
  const [hidden, setHidden] = useState(true);
  const [spin, setSpin] = useState<CardType | null>(null);
  const [timer, setTimer] = useState<'off' | 'run' | 'up'>('off');
  const [reaction, setReaction] = useState<{ id: number; ok: boolean; text: string } | null>(null);
  const spinTimers = useRef<number[]>([]);

  useEffect(() => () => spinTimers.current.forEach(clearTimeout), []);

  const beep = (kind: Parameters<typeof playSound>[0]) => {
    if (sound) playSound(kind);
  };

  const pick = (type: CardType) => {
    setHidden(true);
    setTimer('off');
    setReaction(null);
    game.pick(type);
  };

  // «Рулетка»: підсвітка бігає між кнопками, а потім зупиняється на випадковій.
  const roulette = () => {
    if (spin) return;
    const final: CardType = game.truthLocked || Math.random() < 0.5 ? 'dare' : 'truth';
    const steps = final === 'truth' ? 10 : 9; // парний крок — «Правда», непарний — «Дія»
    for (let i = 0; i <= steps; i++) {
      const delay = 60 * i + 6 * i * i;
      spinTimers.current.push(
        window.setTimeout(() => {
          setSpin(i % 2 ? 'dare' : 'truth');
          beep('tick');
        }, delay),
      );
    }
    const end = 60 * steps + 6 * steps * steps + 450;
    spinTimers.current.push(
      window.setTimeout(() => {
        setSpin(null);
        pick(final);
      }, end),
    );
  };

  const resolve = (done: boolean) => {
    setReaction({ id: Date.now(), ok: done, text: pickOne(done ? PRAISE : SHAME) });
    setTimer('off');
    game.resolve(done);
  };

  if (paused) {
    return (
      <>
        <h1>⏸ Пауза</h1>
        <Scoreboard game={game} />
        <button className="button-ok button-wide" onClick={game.togglePause}>
          Продовжити
        </button>
      </>
    );
  }

  const pack = card && packs.find((p) => p.name === card.packName);
  const alert = message.includes('вибуває');

  return (
    <>
      {reaction?.ok && <Confetti key={reaction.id} count={45} />}
      <p className="tod-room">🏠 {room || 'Наша кімната'}</p>
      {message && (
        <div className={alert ? 'card alert' : 'tod-toast'} key={message}>
          {alert ? '💀 ' : '🎲 '}
          {message}
        </div>
      )}
      {reaction && !card && (
        <div
          className={`tod-reaction ${reaction.ok ? 'tod-reaction-ok' : 'tod-reaction-bad'}`}
          key={reaction.id}
        >
          {reaction.text}
        </div>
      )}

      <section className="tod-turn" key={player.name}>
        <span className="muted">Хід гравця</span>
        <h1>{player.name}</h1>
        <div className="tod-stats">
          <Lives minuses={player.minuses} max={maxMinuses} />
          <span>⭐ {player.points}</span>
          <span title="Заміни карток">🔄 {player.swaps}</span>
        </div>
      </section>

      {card ? (
        hidden ? (
          <button
            className={`tod-card tod-card-back tod-card-${card.type}`}
            key={card.id + 'back'}
            onClick={() => {
              setHidden(false);
              beep('reveal');
            }}
          >
            <span className="tod-card-big" aria-hidden="true">
              {ICON[card.type]}
            </span>
            <span className="tod-card-kind">{LABEL[card.type]}</span>
            <span className="muted">Натисни, щоб перевернути картку</span>
          </button>
        ) : (
          <>
            <section className={`tod-card tod-card-${card.type} tod-flip`} key={card.id}>
              <div className="tod-card-head">
                <span className="tod-card-badge">
                  {ICON[card.type]} {LABEL[card.type]}
                </span>
                <span className="tod-card-pack">
                  {pack?.emoji} {card.packName}
                </span>
              </div>
              <p className="question">{card.text}</p>

              {card.type === 'dare' && timer === 'off' && (
                <button className="tod-small" onClick={() => setTimer('run')}>
                  ⏱ Засікти {DARE_SECONDS} с
                </button>
              )}
              {timer === 'run' && (
                <TurnTimer
                  key={card.id}
                  seconds={DARE_SECONDS}
                  sound={sound}
                  onExpire={() => {
                    setTimer('up');
                    beep('stamp');
                  }}
                />
              )}
              {timer === 'up' && <p className="tod-timeup">⏰ Час вийшов!</p>}

              <button
                className="button-wide tod-swap"
                disabled={!player.swaps}
                onClick={() => {
                  setTimer('off');
                  game.swap();
                }}
              >
                🔄 Замінити картку ({player.swaps})
              </button>
            </section>
            <div className="row">
              <button className="button-ok tod-resolve" onClick={() => resolve(true)}>
                ✅ Виконано +1
              </button>
              <button className="button-dare tod-resolve" onClick={() => resolve(false)}>
                🙅 Відмова −1
              </button>
            </div>
          </>
        )
      ) : (
        <>
          <div className="row tod-pick">
            <button
              className={`button-big button-truth ${spin === 'truth' ? 'tod-lit' : ''}`}
              disabled={game.truthLocked || !!spin}
              onClick={() => pick('truth')}
            >
              <span className="tod-pick-icon" aria-hidden="true">
                🤔
              </span>
              ПРАВДА
            </button>
            <button
              className={`button-big button-dare ${spin === 'dare' ? 'tod-lit' : ''}`}
              disabled={!!spin}
              onClick={() => pick('dare')}
            >
              <span className="tod-pick-icon" aria-hidden="true">
                🔥
              </span>
              ДІЯ
            </button>
          </div>
          <button className="button-wide tod-random" disabled={!!spin} onClick={roulette}>
            🎲 {spin ? 'Крутимо…' : 'Нехай вирішить доля'}
          </button>
          {game.truthLocked && (
            <p className="tod-locked">
              🔒 «Правду» заблоковано: {player.truthStreak} поспіль. Час для «Дії»!
            </p>
          )}
        </>
      )}

      <Scoreboard game={game} />
      <div className="row">
        <SoundButton on={sound} onToggle={() => game.updateSettings({ sound: !sound })} />
        <button onClick={game.togglePause}>⏸ Пауза</button>
        <button onClick={game.finish}>🏁 Завершити</button>
      </div>
    </>
  );
}
