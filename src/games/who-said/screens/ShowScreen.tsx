import { CaseFile } from '../components/CaseFile';
import { CaseHeader } from '../components/CaseHeader';
import { Controls } from '../components/Controls';
import type { WhoSaid } from '../useWhoSaid';

export function ShowScreen({ game }: { game: WhoSaid }) {
  const { state, dispatch } = game;
  const fact = state.facts[state.factIndex];

  return (
    <>
      <CaseHeader game={game} />
      <h1>Нова справа 🔍</h1>
      <p className="muted">Прочитайте факт уголос. Автор мовчить і робить кам’яне обличчя.</p>
      <CaseFile fact={fact} number={state.results.length + 1} />
      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'beginGuessing' })}>
        Почати допит →
      </button>
      <Controls game={game} canSkipFact />
    </>
  );
}
