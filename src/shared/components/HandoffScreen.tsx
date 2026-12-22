interface Props {
  name: string;
  task: string;
  onReveal: () => void;
}

// Екран між гравцями: ховає попередню відповідь, доки телефон не в руках наступного.
export function HandoffScreen({ name, task, onReveal }: Props) {
  return (
    <section className="card handoff" key={name}>
      <p className="muted">Передайте телефон</p>
      <p className="handoff-name">{name}</p>
      <p className="muted">{task}. Інші не підглядають!</p>
      <button className="button-ok button-wide" onClick={onReveal}>
        Я {name}, показати
      </button>
    </section>
  );
}
