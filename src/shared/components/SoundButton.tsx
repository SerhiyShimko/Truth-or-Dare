export function SoundButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return <button onClick={onToggle}>{on ? '🔊 Звук є' : '🔇 Без звуку'}</button>;
}
