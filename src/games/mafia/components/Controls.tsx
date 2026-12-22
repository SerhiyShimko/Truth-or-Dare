import { useState } from 'react';
import { SoundButton } from '../../../shared/components/SoundButton';
import { CARDS } from '../data/cards';
import { tokenInfo } from '../data/tokens';
import { composition } from '../logic/composition';
import { voiceAvailable } from '../logic/narration';
import type { Mafia } from '../useMafia';

// Звук, голос ведучого, склад партії та дострокове завершення.
export function Controls({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <InGame game={game} />
      <div className="row mf-controls">
        <SoundButton on={state.sound} onToggle={() => dispatch({ type: 'sound' })} />
        {voiceAvailable() && (
          <button
            aria-pressed={state.settings.voice}
            onClick={() => dispatch({ type: 'settings', patch: { voice: !state.settings.voice } })}
          >
            {state.settings.voice ? '🗣️ Голос увімк.' : '🤫 Голос вимк.'}
          </button>
        )}
        {confirm ? (
          <button className="button-dare" onClick={() => dispatch({ type: 'finish' })}>
            Так, завершити
          </button>
        ) : (
          <button onClick={() => setConfirm(true)}>Завершити гру</button>
        )}
      </div>
    </>
  );
}

// Публічна інформація: скільки яких жетонів і які картки дії в колоді.
export function InGame({ game }: { game: Mafia }) {
  const { state } = game;
  const kids = state.settings.version === 'kids';
  const c = composition(state.players.length, kids);
  const cards = [...new Set(state.players.map((p) => p.card))].filter((x) => x !== 'neutral');
  return (
    <details className="card mf-roles-in-game">
      <summary>📜 Склад партії</summary>
      <ul>
        <li>
          {tokenInfo('mafia', kids).emoji} {tokenInfo('mafia', kids).plural}: {c.mafia}
        </li>
        {c.agent > 0 && <li>🕵️ Агент: 1</li>}
        <li>
          {tokenInfo('police', kids).emoji} {tokenInfo('police', kids).plural}: {c.police}
        </li>
      </ul>
      {cards.length > 0 && (
        <>
          <p className="muted">Картки дії в колоді (решта — нейтральні):</p>
          <ul>
            {cards.map((id) => (
              <li key={id}>
                <b>
                  {CARDS[id].emoji} {CARDS[id].name}
                </b>{' '}
                — {CARDS[id].text}
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  );
}
