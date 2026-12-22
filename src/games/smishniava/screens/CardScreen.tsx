import { RoundBar } from '../components/RoundBar';
import { RoundControls } from '../components/RoundControls';
import { SentenceCard } from '../components/SentenceCard';
import { categories, CUSTOM_ID } from '../sentences';
import type { Smishniava } from '../useSmishniava';

export function CardScreen({ game }: { game: Smishniava }) {
  const { state, dispatch } = game;
  const sentence = state.sentence!;
  const category = categories.find((c) => c.id === sentence.categoryId);
  const label =
    sentence.categoryId === CUSTOM_ID ? '✍️ Мої речення' : `${category?.emoji} ${category?.name}`;

  return (
    <>
      <RoundBar game={game} />
      <h1>Нове речення</h1>
      <SentenceCard key={sentence.id} text={sentence.text} label={label} className="sm-flip" />
      <p className="muted">
        Прочитайте речення вголос. Далі кожен по черзі вписує свою відповідь, щоб інші не бачили.
      </p>
      <div className="row">
        <button onClick={() => dispatch({ type: 'newSentence' })}>🔄 Інше речення</button>
        <button className="button-ok" onClick={() => dispatch({ type: 'beginWriting' })}>
          Писати відповіді
        </button>
      </div>
      <RoundControls game={game} />
    </>
  );
}
