import { topicById } from '../topics';
import type { Fact } from '../types';

interface Props {
  fact: Fact;
  number: number;
  compact?: boolean;
}

// Картка «справи» з фактом.
export function CaseFile({ fact, number, compact = false }: Props) {
  const topic = topicById(fact.topicId);
  return (
    <article className={`ws-case ${compact ? 'ws-case-compact' : ''}`} key={fact.id}>
      <header>
        <span>СПРАВА № {String(number).padStart(3, '0')}</span>
        <span className="ws-case-topic">
          {topic.emoji} {topic.name}
        </span>
      </header>
      <p className="ws-case-text">«{fact.text}»</p>
      {!compact && <footer>Автор невідомий. Хто це сказав?</footer>}
    </article>
  );
}
