import { useState } from 'react';
import { Narrator } from '../components/Narrator';
import { PlayerPicker } from '../components/PlayerPicker';
import { tokenInfo } from '../data/tokens';
import { isSmall } from '../logic/composition';
import { agentIndex, mafiaTargets, meeting, recruiter, recruitTargets } from '../logic/rules';
import type { Mafia } from '../useMafia';

export function NightScreen({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const step = state.nightStep;
  return (
    <>
      <header className="mf-phase">
        <span aria-hidden="true">🌙</span> Ніч {state.round}
      </header>
      <Narrator game={game} />
      {step === 'sleep' && (
        <Next label="😴 Усі заплющили очі" onClick={() => dispatch({ type: 'nightNext' })} />
      )}
      {step === 'gang' && (
        <Next
          label="🐍 Познайомилися — заплющуємо очі"
          onClick={() => dispatch({ type: 'nightNext' })}
        />
      )}
      {step === 'agent' && <AgentTurn game={game} />}
      {step === 'agentResult' && <AgentResult game={game} />}
      {step === 'mafia' && <MafiaTurn game={game} />}
      {step === 'recruit' && (
        <Next
          label="🤝 Новобранець з нами — далі"
          onClick={() => dispatch({ type: 'nightNext' })}
        />
      )}
      {step === 'wake' && (
        <Next label="☀️ Усі розплющили очі" onClick={() => dispatch({ type: 'nightNext' })} />
      )}
    </>
  );
}

function Next({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="button-ok button-wide mf-night-next" onClick={onClick}>
      {label}
    </button>
  );
}

function AgentTurn({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const [pick, setPick] = useState<number[]>([]);
  const agent = agentIndex(state);
  const options = state.players.flatMap((p, i) => (p.alive && i !== agent ? [i] : []));
  return (
    <section className="card mf-action">
      <h3>🕵️ Чий жетон перевірити?</h3>
      <PlayerPicker
        names={state.names}
        options={options}
        selected={pick}
        max={1}
        onChange={setPick}
      />
      <button
        className="button-ok button-wide"
        disabled={!pick.length}
        onClick={() => dispatch({ type: 'agentCheck', target: pick[0] })}
      >
        Показати жетон
      </button>
    </section>
  );
}

function AgentResult({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const target = state.agentCheck!;
  const p = state.players[target];
  const kids = state.settings.version === 'kids';
  const isMafia = p.token === 'mafia';
  const exposed = isMafia && isSmall(state.players.length);
  return (
    <section className={`card mf-result ${isMafia ? 'mf-result-bad' : ''}`}>
      <p className="muted">Жетон гравця</p>
      <p className="mf-result-line">
        {p.name}: {tokenInfo(isMafia ? 'mafia' : 'police', kids).emoji}{' '}
        {tokenInfo(isMafia ? 'mafia' : 'police', kids).name}
      </p>
      {exposed && (
        <p className="mf-hint">
          Тебе помітили! Вранці ти вибуваєш і не можеш сказати, чий жетон побачив(ла).
        </p>
      )}
      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'nightNext' })}>
        Запам’ятав(ла) — кладу телефон
      </button>
    </section>
  );
}

function MafiaTurn({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const [pick, setPick] = useState<number[]>([]);
  const [recruiting, setRecruiting] = useState(false);
  const club = meeting(state);
  const targets = mafiaTargets(state);
  const by = recruiter(state);
  const kids = state.settings.version === 'kids';
  const title = tokenInfo('mafia', kids).plural;

  if (recruiting && by !== undefined) {
    return (
      <section className="card mf-action mf-clan">
        <h3>🤝 Вербування</h3>
        <p className="muted">Кого завербувати? Він гратиме за вас, але жетон не зміниться.</p>
        <PlayerPicker
          names={state.names}
          options={recruitTargets(state)}
          selected={pick}
          max={1}
          onChange={setPick}
        />
        <div className="row">
          <button onClick={() => (setRecruiting(false), setPick([]))}>Назад</button>
          <button
            className="button-ok"
            disabled={!pick.length}
            onClick={() => {
              dispatch({ type: 'recruit', target: pick[0] });
              setRecruiting(false);
              setPick([]);
            }}
          >
            Завербувати
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="card mf-action mf-clan">
      <h3>
        🕴️ {title} за столом: {club.map((i) => state.names[i]).join(', ')}
      </h3>
      <p className="muted">Радьтеся лише жестами. Кого прибрати цієї ночі?</p>
      {targets.length ? (
        <>
          <PlayerPicker
            names={state.names}
            options={targets}
            selected={pick}
            max={1}
            onChange={setPick}
          />
          <button
            className="button-dare button-wide"
            disabled={!pick.length}
            onClick={() => dispatch({ type: 'mafiaKill', target: pick[0] })}
          >
            {pick.length ? `Прибрати: ${state.names[pick[0]]}` : 'Виберіть ціль'}
          </button>
        </>
      ) : (
        <>
          <p>Цієї ночі нікого не дістати — усі сховалися.</p>
          <button
            className="button-ok button-wide"
            onClick={() => dispatch({ type: 'mafiaKill', target: null })}
          >
            Заплющуємо очі
          </button>
        </>
      )}
      {by !== undefined && (
        <button className="mf-card-button" onClick={() => (setRecruiting(true), setPick([]))}>
          🤝 Зіграти «Вербування» ({state.names[by]})
        </button>
      )}
    </section>
  );
}
