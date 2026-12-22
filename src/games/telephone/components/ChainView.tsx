import type { Chain } from '../types';
import { BeforeAfter } from './BeforeAfter';
import { StepCard } from './StepCard';

interface Props {
  chain: Chain;
  names: string[];
  shown?: number; // скільки етапів показати; за замовчуванням усі
  animateLast?: boolean;
}

export function ChainView({
  chain,
  names,
  shown = chain.steps.length,
  animateLast = false,
}: Props) {
  const done = shown >= chain.steps.length;
  return (
    <div className="tp-chain">
      {chain.steps.slice(0, shown).map((step, i) => (
        <StepCard
          key={i}
          step={step}
          index={i}
          names={names}
          animate={animateLast && i === shown - 1}
        />
      ))}
      {done && <BeforeAfter chain={chain} names={names} />}
    </div>
  );
}
