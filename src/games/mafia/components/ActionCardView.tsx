import { CARDS, usable } from '../data/cards';
import type { CardId, Token } from '../types';

const USERS: Record<Token, string> = { agent: 'Агент', police: 'Полісмен', mafia: 'Мафіозі' };

// Картка дії. Якщо символ не збігається з жетоном, для власника вона нейтральна.
export function ActionCardView({ card, token }: { card: CardId; token?: Token }) {
  const c = CARDS[card];
  const works = token === undefined || usable(card, token);
  return (
    <section
      className={`mf-action-card ${card === 'neutral' || !works ? 'mf-action-card-off' : ''}`}
    >
      <span className="mf-action-card-emoji" aria-hidden="true">
        {c.emoji}
      </span>
      <div>
        <span className="mf-faction">
          Картка дії · {card === 'neutral' ? 'без дії' : c.users.map((u) => USERS[u]).join(', ')}
        </span>
        <h3>{c.name}</h3>
        {card !== 'neutral' && <p className="mf-role-line">⏱ {c.phase}</p>}
        <p>{c.text}</p>
        {!works && (
          <p className="mf-hint">
            Твій жетон не має такого символу — для тебе ця картка нейтральна.
          </p>
        )}
      </div>
    </section>
  );
}
