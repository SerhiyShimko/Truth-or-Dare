import { useState } from 'react';
import { HandoffScreen } from '../../../shared/components/HandoffScreen';
import { PlayerPicker } from '../components/PlayerPicker';
import { TokenCard } from '../components/TokenCard';
import { tokenInfo } from '../data/tokens';
import type { Mafia } from '../useMafia';

const TASK = {
  swap: 'Зіграй картку «Зміна ролі»',
  swapView: 'Подивись свій новий жетон',
  wiretap: 'Подивись підслуханий жетон',
};

// Приватний екран посеред гри (Зміна ролі, Прослуховування).
export function SecretScreen({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const secret = state.secret!;
  const [pick, setPick] = useState<number[]>([]);
  const me = state.players[secret.who];
  const kids = state.settings.version === 'kids';
  if (!secret.revealed) {
    return (
      <HandoffScreen
        name={me.name}
        task={TASK[secret.kind]}
        onReveal={() => dispatch({ type: 'secretReveal' })}
      />
    );
  }
  if (secret.kind === 'swap') {
    const options = state.players.flatMap((_, i) => (i === secret.who ? [] : [i]));
    return (
      <>
        <TokenCard token={me.token} kids={kids} compact />
        <section className="card mf-action">
          <h3>🔀 З ким помінятися жетоном?</h3>
          <p className="muted">
            Ви обидва гратимете нові ролі. Ти дізнаєшся його роль, а він — твою.
          </p>
          <PlayerPicker
            names={state.names}
            options={options}
            selected={pick}
            max={1}
            onChange={setPick}
          />
          <div className="row">
            <button onClick={() => dispatch({ type: 'swap', target: null })}>Не мінятися</button>
            <button
              className="button-ok"
              disabled={!pick.length}
              onClick={() => dispatch({ type: 'swap', target: pick[0] })}
            >
              Помінятися
            </button>
          </div>
        </section>
      </>
    );
  }
  if (secret.kind === 'swapView') {
    return (
      <>
        <p className="mf-hint">Твій жетон помінявся! Відтепер ти граєш цю роль:</p>
        <TokenCard token={me.token} kids={kids} />
        <button className="button-ok button-wide" onClick={() => dispatch({ type: 'secretDone' })}>
          Запам’ятав(ла)
        </button>
      </>
    );
  }
  const target = state.players[secret.target!];
  const t = tokenInfo(target.token, kids);
  return (
    <section className="card mf-result">
      <p className="muted">🎧 Жетон гравця</p>
      <p className="mf-result-line">
        {target.name}: {t.emoji} {t.name}
      </p>
      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'secretDone' })}>
        Запам’ятав(ла) — сховати
      </button>
    </section>
  );
}
