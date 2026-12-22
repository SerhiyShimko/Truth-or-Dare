import { useState } from 'react';
import { CardPlay } from '../components/CardPlay';
import { PlayerPicker } from '../components/PlayerPicker';
import { CARDS } from '../data/cards';
import { tokenInfo } from '../data/tokens';
import type { DeathCause } from '../types';
import type { Mafia } from '../useMafia';

const TITLE: Record<DeathCause, string> = {
  mafia: 'Цієї ночі мафія прибрала',
  vote: 'Нарада вирішила: вибуває',
  corner: 'Постріл з-за рогу! Влучено',
  lastShot: 'Останній постріл! Влучено',
  exposed: 'Агента викрито! Вибуває',
};

// Оголошення смерті: шанс зіграти картку, жетон, останній постріл.
export function KillScreen({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const head = state.queue[0];
  const [shot, setShot] = useState<number[]>([]);
  const victim = state.players[head.victim];
  const kids = state.settings.version === 'kids';
  const title =
    kids && head.cause === 'mafia' ? 'Цієї ночі розбишаки вивели з гри' : TITLE[head.cause];

  if (head.stage === 'saved' && head.savedBy) {
    const card = CARDS[head.savedBy.card];
    return (
      <section className="card mf-sentence mf-saved" key={`${head.victim}-saved`}>
        <p className="muted">{title}</p>
        <p className="mf-sentence-name">{victim.name}</p>
        <p className="mf-result-line">
          {card.emoji}{' '}
          {head.savedBy.card === 'vest'
            ? 'Бронежилет врятував!'
            : `${state.names[head.savedBy.player]} перев’язує рану!`}
        </p>
        <p className="muted">{victim.name} лишається в грі. Жетон ніхто не побачить.</p>
        <button className="button-ok button-wide" onClick={() => dispatch({ type: 'nextDeath' })}>
          Далі
        </button>
      </section>
    );
  }

  if (head.stage === 'announce') {
    return (
      <>
        <section className="card mf-sentence" key={`${head.victim}-announce`}>
          <p className="muted">{title}</p>
          <p className="mf-sentence-name">{victim.name}</p>
          {head.cause === 'exposed' && <p className="muted">Агент не може сказати, кого бачив.</p>}
        </section>
        {head.cause !== 'exposed' && (
          <CardPlay
            game={game}
            hint="Зараз можна зіграти «Бронежилет» (сам загиблий) або «Перев’язку» (хтось інший)."
          />
        )}
        <button
          className="button-dare button-wide"
          onClick={() => dispatch({ type: 'revealDeath' })}
        >
          🪦 Відкрити жетон
        </button>
      </>
    );
  }

  const t = tokenInfo(victim.token, kids);
  return (
    <>
      <section className="card mf-sentence mf-sentence-out" key={`${head.victim}-revealed`}>
        <p className="mf-sentence-name">{victim.name}</p>
        <p className="mf-result-line">
          {t.emoji} {t.name}
        </p>
        {victim.card === 'gang' && <p className="mf-hint">🐍 Член Нової банди!</p>}
        <p className="muted">Відтепер {victim.name} мовчить і не підказує.</p>
      </section>
      {head.ruleShot ? (
        <section className="card mf-action">
          <h3>💥 Останній постріл</h3>
          <p className="muted">{victim.name} може вказати на будь-кого — той теж вибуває.</p>
          <PlayerPicker
            names={state.names}
            options={state.players.flatMap((p, i) => (p.alive ? [i] : []))}
            selected={shot}
            max={1}
            onChange={setShot}
          />
          <div className="row">
            <button onClick={() => dispatch({ type: 'shoot', target: null })}>Не стріляти</button>
            <button
              className="button-dare"
              disabled={!shot.length}
              onClick={() => {
                dispatch({ type: 'shoot', target: shot[0] });
                setShot([]);
              }}
            >
              Стріляти
            </button>
          </div>
        </section>
      ) : (
        <>
          <CardPlay game={game} hint="«Останній постріл» може зіграти лише сам загиблий." />
          <button className="button-ok button-wide" onClick={() => dispatch({ type: 'nextDeath' })}>
            Далі
          </button>
        </>
      )}
    </>
  );
}
