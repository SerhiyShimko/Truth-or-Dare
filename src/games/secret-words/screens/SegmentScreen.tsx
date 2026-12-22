import { PrivateStep } from './steps/PrivateStep';
import { StageStep } from './steps/StageStep';
import { GuessStep } from './steps/GuessStep';
import { RevealStep } from './steps/RevealStep';
import { ScoreStep } from './steps/ScoreStep';
import type { SecretWords } from '../useSecretWords';

export function SegmentScreen({ game }: { game: SecretWords }) {
  const { step } = game.state;
  if (step === 'private') return <PrivateStep game={game} />;
  if (step === 'stage') return <StageStep game={game} />;
  if (step === 'guess') return <GuessStep game={game} />;
  if (step === 'reveal') return <RevealStep game={game} />;
  return <ScoreStep game={game} />;
}
