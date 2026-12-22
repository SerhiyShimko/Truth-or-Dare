import { Choice } from '../../../shared/components/Choice';
import { ACTION_CARDS, CARDS, GANG_MIN_PLAYERS } from '../data/cards';
import { tokenInfo } from '../data/tokens';
import {
  cardAllowed,
  cardLimit,
  cardsWeight,
  composition,
  fitCards,
  isBig,
  isSmall,
} from '../logic/composition';
import { voiceAvailable } from '../logic/narration';
import type { Version } from '../types';
import type { Mafia } from '../useMafia';

const VERSIONS: { id: Version; emoji: string; name: string; text: string }[] = [
  {
    id: 'basic',
    emoji: '🎩',
    name: 'Базова',
    text: 'Агент, мафіозі й полісмени. Почніть із неї, якщо граєте вперше.',
  },
  {
    id: 'extended',
    emoji: '🃏',
    name: 'Розширена',
    text: 'Кожен отримує картку дії. Справжніх карток — не більше однієї на чотирьох, решта нейтральні.',
  },
  {
    id: 'kids',
    emoji: '🎓',
    name: 'Дитяча',
    text: 'Поліцейська академія: поліцейські проти розбишак. Без Агента, одне голосування, кожен вибулий має останній постріл.',
  },
];

export function SettingsScreen({ game }: { game: Mafia }) {
  const { state, dispatch } = game;
  const { settings } = state;
  const n = state.names.length;
  const kids = settings.version === 'kids';
  const c = composition(n, kids);
  const limit = cardLimit(n);
  const chosen = fitCards(settings.cards, n);
  const used = cardsWeight(chosen);

  return (
    <>
      <h1 className="mf-title mf-title-small">Версія гри</h1>

      <section className="card">
        <h2>👥 Склад на {n} гравців</h2>
        <div className="mf-preset-stats">
          <span>
            {tokenInfo('mafia', kids).emoji} {tokenInfo('mafia', kids).plural}: {c.mafia}
          </span>
          {c.agent > 0 && <span>🕵️ Агент: 1</span>}
          <span>
            {tokenInfo('police', kids).emoji} {tokenInfo('police', kids).plural}: {c.police}
          </span>
        </div>
        {!kids && isSmall(n) && (
          <p className="mf-hint">
            Мала гра: Агент перевіряє лише в першому раунді, а мафія тієї ночі не вбиває. Якщо Агент
            натрапить на мафіозі — його викрито й він вибуває.
          </p>
        )}
        {!kids && isBig(n) && (
          <p className="mf-hint">
            Велика гра: двоє перших вибулих у першому раунді (уночі й на нараді) мають право на
            останній постріл.
          </p>
        )}
      </section>

      <div className="mf-modes">
        {VERSIONS.map((v) => (
          <button
            key={v.id}
            className={`mf-mode ${settings.version === v.id ? 'mf-mode-on' : ''}`}
            aria-pressed={settings.version === v.id}
            onClick={() => dispatch({ type: 'settings', patch: { version: v.id } })}
          >
            <span className="mf-mode-emoji" aria-hidden="true">
              {v.emoji}
            </span>
            <span className="mf-mode-name">{v.name}</span>
            <span className="mf-mode-text">{v.text}</span>
          </button>
        ))}
      </div>

      {settings.version === 'extended' && (
        <section className="card">
          <h2>
            🃏 Картки дії{' '}
            <span className={`mf-count ${used > 0 ? 'mf-count-ok' : ''}`}>
              {used}/{limit}
            </span>
          </h2>
          <p className="muted">
            Не більше однієї картки дії на чотирьох гравців. Решта гравців отримає нейтральні
            картки, тож ніхто не знає, у кого справжня.
          </p>
          <button onClick={() => dispatch({ type: 'randomCards' })}>🎲 Випадковий набір</button>
          <ul className="mf-card-list">
            {ACTION_CARDS.map((id) => {
              const card = CARDS[id];
              const on = chosen.includes(id);
              const allowed = cardAllowed(id, n);
              const full = !on && cardsWeight([...chosen, id]) > limit;
              return (
                <li key={id}>
                  <label className={!allowed || full ? 'mf-card-off' : ''}>
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={!on && (!allowed || full)}
                      onChange={() => dispatch({ type: 'toggleCard', card: id })}
                    />
                    <span>
                      <b>
                        {card.emoji} {card.name}
                        {id === 'gang' && ' ×3'}
                      </b>{' '}
                      <span className="muted">· {card.phase}</span>
                      <br />
                      <small>{card.text}</small>
                      {!allowed && (
                        <small className="mf-hint"> Потрібно від {GANG_MIN_PLAYERS} гравців.</small>
                      )}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          {used === 0 && (
            <p className="mf-hint">Виберіть хоча б одну картку — інакше це базова гра.</p>
          )}
        </section>
      )}

      <section className="card">
        <Choice
          label="Обговорення на нараді"
          value={settings.discussion}
          options={[
            { value: 0, label: 'Скільки треба' },
            { value: 120, label: '2 хв' },
            { value: 180, label: '3 хв' },
            { value: 300, label: '5 хв' },
          ]}
          onChange={(v) => dispatch({ type: 'settings', patch: { discussion: v } })}
        />
        <Choice
          label="Промова на захист"
          value={settings.speech}
          options={[
            { value: 0, label: 'Без таймера' },
            { value: 30, label: '30 с' },
            { value: 60, label: '60 с' },
          ]}
          onChange={(v) => dispatch({ type: 'settings', patch: { speech: v } })}
        />
        {voiceAvailable() && (
          <Choice
            label="Ведучий"
            value={settings.voice ? 1 : 0}
            options={[
              { value: 1, label: '🗣️ Телефон говорить' },
              { value: 0, label: '📖 Читаємо з екрана' },
            ]}
            onChange={(v) => dispatch({ type: 'settings', patch: { voice: v === 1 } })}
          />
        )}
        <p className="muted">
          Уночі всі заплющують очі, тож оголошення краще чути. Якщо голосу немає, один гравець може
          бути ведучим і читати з екрана — тоді його не додавайте до списку гравців.
        </p>
      </section>

      <div className="row">
        <button onClick={() => dispatch({ type: 'toSetup' })}>← Гравці</button>
        <button
          className="button-ok"
          disabled={settings.version === 'extended' && used === 0}
          onClick={() => dispatch({ type: 'begin' })}
        >
          🎴 Роздати жетони
        </button>
      </div>
    </>
  );
}
