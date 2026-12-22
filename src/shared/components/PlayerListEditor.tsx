import { useState, type FormEvent } from 'react';

interface Props {
  names: string[];
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
}

export function PlayerListEditor({ names, onAdd, onRemove }: Props) {
  const [name, setName] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onAdd(name);
    setName('');
  };

  return (
    <>
      <form className="row" onSubmit={submit}>
        <input
          placeholder="Ім'я гравця"
          maxLength={20}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="button-accent button-auto">Додати</button>
      </form>
      {names.map((n) => (
        <span className="chip" key={n}>
          {n}
          <button type="button" aria-label={`Прибрати ${n}`} onClick={() => onRemove(n)}>
            ×
          </button>
        </span>
      ))}
      <p className="muted roster-hint">Список гравців спільний для всіх ігор і зберігається.</p>
    </>
  );
}
