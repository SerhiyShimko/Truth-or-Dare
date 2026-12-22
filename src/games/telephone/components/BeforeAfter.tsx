import type { Chain } from '../types';

// «Було → Стало»: початкова фраза проти останньої текстової інтерпретації.
export function BeforeAfter({ chain, names }: { chain: Chain; names: string[] }) {
  const first = chain.steps[0];
  const lastText = [...chain.steps]
    .reverse()
    .find((s, i) => s.kind === 'text' && i < chain.steps.length - 1);
  if (!first || first.kind !== 'text' || !lastText) return null;
  return (
    <section className="tp-diff" aria-label="Було і стало">
      <div className="tp-diff-before">
        <span className="tp-diff-label">Було</span>
        <p>«{first.text}»</p>
      </div>
      <div className="tp-diff-arrow" aria-hidden="true">
        ➜
      </div>
      <div className="tp-diff-after">
        <span className="tp-diff-label">
          Стало · {lastText.author !== null ? names[lastText.author] : ''}
        </span>
        <p>«{lastText.text}»</p>
      </div>
    </section>
  );
}
