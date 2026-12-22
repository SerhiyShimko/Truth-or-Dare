import type { Game } from '../hooks/useGame';

export function SoundButton({ game }: { game: Game }) {
  const { sound } = game.state;

  return (
    <button onClick={() => game.updateSettings({ sound: !sound })}>
      {sound ? '🔊 Звук є' : '🔇 Без звуку'}
    </button>
  );
}
