const COLORS = [
  '#3d8bfd',
  '#ff4f7b',
  '#2fbf84',
  '#ffc857',
  '#a66bff',
  '#ff8a3d',
  '#22c1c3',
  '#e85d9a',
];

export function Avatar({ name, index }: { name: string; index: number }) {
  return (
    <span
      className="ws-avatar"
      style={{ background: COLORS[index % COLORS.length] }}
      aria-hidden="true"
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
