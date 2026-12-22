import { Choice } from '../../../shared/components/Choice';
import { ADULT_PACK, LEVELS, PACKS } from '../content/words';
import { ROUND_ORDER, ROUNDS, TEMPLATES } from '../logic/rounds';
import type { SecretWords } from '../useSecretWords';

const toggles = [
  ['timers', '⏱ Таймери виступів'],
  ['autoAdvance', '⏭ Автоматичний перехід, коли час вийшов'],
  ['twists', '⚡ Картки несподіваного повороту'],
  ['perfectBonus', '✨ Бонус +1 за всі три вжиті слова'],
  ['penalty', '😈 Складний режим: −1 за неправильну здогадку'],
  ['finalBonus', '🎁 Фінальний бонусний конкурс (+2)'],
  ['challenge', '🎯 Переможці дарують іншій команді кумедне випробування'],
] as const;

export function SettingsScreen({ game }: { game: SecretWords }) {
  const { state, dispatch } = game;
  const { settings } = state;
  const off = ROUND_ORDER.filter((r) => !settings.rounds.includes(r));

  return (
    <>
      <h1 className="sw-title sw-title-small">Сценарій шоу</h1>

      <div className="sw-templates">
        {(Object.keys(TEMPLATES) as (keyof typeof TEMPLATES)[]).map((id) => (
          <button
            key={id}
            className={`sw-template ${settings.template === id ? 'sw-template-on' : ''}`}
            aria-pressed={settings.template === id}
            onClick={() => dispatch({ type: 'template', id })}
          >
            <span aria-hidden="true">{TEMPLATES[id].emoji}</span>
            <b>{TEMPLATES[id].name}</b>
            <small>{TEMPLATES[id].rounds.map((r) => ROUNDS[r].emoji).join(' ')}</small>
          </button>
        ))}
      </div>

      <section className="card">
        <h2>
          🎬 Раунди{' '}
          {settings.template === 'custom' && <small className="muted">(свій порядок)</small>}
        </h2>
        <ol className="sw-round-list">
          {settings.rounds.map((r, i) => (
            <li key={r} style={{ borderColor: ROUNDS[r].color }}>
              <span>
                {ROUNDS[r].emoji} <b>{ROUNDS[r].name}</b>
                {ROUNDS[r].multiplier > 1 && <span className="sw-x2"> ×2</span>}
              </span>
              <span className="sw-round-buttons">
                <button
                  aria-label={`Вище: ${ROUNDS[r].name}`}
                  disabled={i === 0}
                  onClick={() => dispatch({ type: 'moveRound', index: i, dir: -1 })}
                >
                  ↑
                </button>
                <button
                  aria-label={`Нижче: ${ROUNDS[r].name}`}
                  disabled={i === settings.rounds.length - 1}
                  onClick={() => dispatch({ type: 'moveRound', index: i, dir: 1 })}
                >
                  ↓
                </button>
                <button
                  aria-label={`Прибрати: ${ROUNDS[r].name}`}
                  onClick={() => dispatch({ type: 'toggleRound', round: r })}
                >
                  ✕
                </button>
              </span>
            </li>
          ))}
        </ol>
        {off.length > 0 && (
          <div className="sw-add-rounds">
            {off.map((r) => (
              <button key={r} onClick={() => dispatch({ type: 'toggleRound', round: r })}>
                + {ROUNDS[r].emoji} {ROUNDS[r].name}
              </button>
            ))}
          </div>
        )}
        {!settings.rounds.length && <p className="sw-warning">Додайте хоча б один раунд.</p>}
      </section>

      <section className="card">
        <h2>🤫 Секретні слова</h2>
        <Choice
          label="Складність"
          value={settings.level}
          options={LEVELS.map((l) => ({ value: l.id, label: l.name }))}
          onChange={(level) => dispatch({ type: 'settings', patch: { level } })}
        />
        <p className="muted">{LEVELS.find((l) => l.id === settings.level)?.text}</p>
        <p className="muted">Тематичні пакети:</p>
        <div className="sw-packs">
          {PACKS.map((p) => (
            <button
              key={p}
              aria-pressed={settings.packs.includes(p)}
              className={settings.packs.includes(p) ? 'sw-pack-on' : ''}
              onClick={() => dispatch({ type: 'togglePack', pack: p })}
            >
              {p}
            </button>
          ))}
          <button
            aria-pressed={settings.adult}
            className={settings.adult ? 'sw-pack-on' : ''}
            onClick={() => dispatch({ type: 'settings', patch: { adult: !settings.adult } })}
          >
            🔞 {ADULT_PACK}
          </button>
        </div>
        {!settings.packs.length && <p className="sw-warning">Виберіть хоча б один пакет.</p>}
      </section>

      <section className="card">
        <h2>⏱ Час</h2>
        <Choice
          label="Підготовка перед виступом"
          value={settings.prep}
          options={[0, 15, 30, 60].map((v) => ({ value: v, label: v ? `${v} с` : 'Без' }))}
          onChange={(prep) => dispatch({ type: 'settings', patch: { prep } })}
        />
        {settings.rounds.map((r) => {
          const [min, max] = ROUNDS[r].range;
          const mid = Math.round((min + max) / 2 / 5) * 5;
          return (
            <Choice
              key={r}
              label={`${ROUNDS[r].emoji} ${ROUNDS[r].name}${r === 'debate' ? ' (на сторону)' : ''}`}
              value={settings.durations[r]}
              options={[...new Set([min, mid, max])].map((v) => ({ value: v, label: `${v} с` }))}
              onChange={(seconds) => dispatch({ type: 'duration', round: r, seconds })}
            />
          );
        })}
        <Choice
          label="Час на здогадки"
          value={settings.guessTime}
          options={[0, 30, 60, 90].map((v) => ({
            value: v,
            label: v ? `${v} с` : 'Без обмеження',
          }))}
          onChange={(guessTime) => dispatch({ type: 'settings', patch: { guessTime } })}
        />
      </section>

      <section className="card sw-toggles">
        <h2>🎛️ Правила і бонуси</h2>
        {toggles.map(([key, label]) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={settings[key]}
              onChange={() => dispatch({ type: 'settings', patch: { [key]: !settings[key] } })}
            />
            <span>{label}</span>
          </label>
        ))}
      </section>

      <div className="row">
        <button onClick={() => dispatch({ type: 'toSetup' })}>← Команди</button>
        <button
          className="button-ok"
          disabled={!settings.rounds.length || !settings.packs.length}
          onClick={() => dispatch({ type: 'start' })}
        >
          🎬 Почати шоу
        </button>
      </div>
    </>
  );
}
