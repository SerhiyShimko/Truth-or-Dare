import { GENRES } from '../content/songs';
import type { Performance, Team } from '../types';

// Публічна картка теми (без секретних слів).
export function PromptCard({ perf, teams }: { perf: Performance; teams: Team[] }) {
  const p = perf.prompt;
  switch (p.type) {
    case 'monologue':
      return (
        <section className="sw-prompt">
          <span className="sw-prompt-tag">{p.category}</span>
          <h2>{p.text}</h2>
        </section>
      );
    case 'telemarket':
      return (
        <section className="sw-prompt">
          <span className="sw-prompt-tag">Товар дня</span>
          <h2>{p.product.name}</h2>
          <p>{p.product.description}</p>
          <dl className="sw-product">
            <dt>Дивна властивість</dt>
            <dd>{p.product.quirk}</dd>
            <dt>Перевага</dt>
            <dd>{p.product.benefit}</dd>
            <dt>Для кого</dt>
            <dd>{p.product.audience}</dd>
          </dl>
        </section>
      );
    case 'debate':
      return (
        <section className="sw-prompt">
          <span className="sw-prompt-tag">Дебати</span>
          <h2>{p.question}</h2>
          {perf.side !== null && (
            <p>
              {teams[perf.team].emoji} {teams[perf.team].name} захищає позицію:{' '}
              <b>«{p.sides[perf.side]}»</b>
            </p>
          )}
        </section>
      );
    case 'song': {
      const genre = GENRES.find((g) => g.id === p.genre)!;
      return (
        <section className="sw-prompt">
          <span className="sw-prompt-tag">
            {genre.emoji} {genre.name}
          </span>
          <h2>{p.text}</h2>
        </section>
      );
    }
    case 'expert':
      return (
        <section className="sw-prompt">
          <span className="sw-prompt-tag">Сьогодні в студії</span>
          <h2>{p.title}</h2>
          <p className="muted">Запитання від суперників (можна свої):</p>
          <ol>
            {p.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </section>
      );
    case 'jokes':
      return (
        <section className="sw-prompt">
          <span className="sw-prompt-tag">Крінж-завдання</span>
          <h2>{p.text}</h2>
        </section>
      );
    case 'scene':
      return (
        <section className="sw-prompt">
          <span className="sw-prompt-tag">📍 {p.scene.place}</span>
          <h2>{p.scene.title}</h2>
          <p>{p.scene.situation}</p>
          <p>
            <b>Завдання:</b> {p.scene.task}
          </p>
          <ul className="sw-cast">
            {p.cast.map((c) => (
              <li key={c.role}>
                🎭 {c.role} — <b>{c.player}</b>
              </li>
            ))}
          </ul>
          {perf.performers.length === 1 && (
            <p className="muted">
              Сольна мініатюра: {perf.performers[0]} грає всіх персонажів сам(а).
            </p>
          )}
        </section>
      );
  }
}
