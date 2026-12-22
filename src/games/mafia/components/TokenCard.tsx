import { tokenInfo } from '../data/tokens';
import type { Token } from '../types';

// Жетон гравця: роль і коротке пояснення.
export function TokenCard({
  token,
  kids,
  compact = false,
}: {
  token: Token;
  kids: boolean;
  compact?: boolean;
}) {
  const t = tokenInfo(token, kids);
  return (
    <section className={`mf-role mf-role-${token} ${compact ? 'mf-role-compact' : ''}`}>
      <span className="mf-role-emoji" aria-hidden="true">
        {t.emoji}
      </span>
      <div>
        <span className="mf-faction">Твій жетон</span>
        <h2 className="mf-role-name">{t.name}</h2>
        {!compact && <p className="mf-role-short">{t.text}</p>}
      </div>
    </section>
  );
}
