import { DrawingView } from '../canvas/DrawingView';
import type { Step } from '../types';

interface Props {
  step: Step;
  index: number;
  names: string[];
  animate?: boolean;
}

export function StepCard({ step, index, names, animate = false }: Props) {
  const who = step.author === null ? 'Початкова фраза' : names[step.author];
  return (
    <figure className={`tp-step tp-step-${step.kind} ${animate ? 'tp-appear' : ''}`}>
      <figcaption>
        <span className="tp-step-num">{index + 1}</span>
        {step.kind === 'drawing' ? '🎨' : '💬'} {who}
        {step.timedOut && <span className="muted"> · час вийшов</span>}
      </figcaption>
      {step.kind === 'drawing' ? (
        <DrawingView strokes={step.strokes ?? []} label={`Малюнок: ${who}`} />
      ) : (
        <p className="tp-step-text">«{step.text}»</p>
      )}
    </figure>
  );
}
