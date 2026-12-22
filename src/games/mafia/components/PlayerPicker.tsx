interface Props {
  names: string[];
  options: number[];
  selected: number[];
  max: number;
  onChange: (selected: number[]) => void;
  disabled?: boolean;
}

// Вибір цілей: один або кілька гравців. Повторне натискання знімає вибір.
export function PlayerPicker({ names, options, selected, max, onChange, disabled }: Props) {
  const toggle = (i: number) => {
    if (selected.includes(i)) onChange(selected.filter((x) => x !== i));
    else if (max === 1) onChange([i]);
    else if (selected.length < max) onChange([...selected, i]);
  };
  if (!options.length) return <p className="muted">Немає доступних цілей.</p>;
  return (
    <div className="mf-picker">
      {options.map((i) => (
        <button
          key={i}
          type="button"
          disabled={disabled}
          aria-pressed={selected.includes(i)}
          className={selected.includes(i) ? 'mf-picked' : ''}
          onClick={() => toggle(i)}
        >
          {names[i]}
        </button>
      ))}
    </div>
  );
}
