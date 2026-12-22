import type { Mark, State } from '../types';

const MARK: Record<Mark['kind'], string> = {
  hideout: '🏚️ у схованці: не голосує, за нього не голосують, уночі недосяжний',
  iron: '✉️ має «Залізний лист»: мафія не може вбити цієї ночі',
  arrest: '🚔 під арештом: за нього не можна голосувати',
  capture: '⛓️ захоплений: не голосує на цій нараді',
};

// Публічні стани від зіграних карток і поточний Лідер.
export function MarksInfo({ state }: { state: State }) {
  const marks = state.marks.filter((m) => m.round === state.round && state.players[m.player].alive);
  const leader = state.leader !== null ? state.players[state.leader] : null;
  if (!marks.length && !leader) return null;
  return (
    <section className="card mf-notes">
      {leader && (
        <p>
          🎖️ Лідер: <b>{leader.name}</b> — вирішує нічию у фінальному голосуванні.
        </p>
      )}
      {marks.map((m, i) => (
        <p key={i}>
          <b>{state.players[m.player].name}</b> {MARK[m.kind]}
        </p>
      ))}
    </section>
  );
}
