import { PlayerListEditor } from '../components/PlayerListEditor';
import { useRoster } from './roster';

// Редактор спільного списку: зміни одразу видно в меню й у всіх іграх.
export function RosterEditor() {
  const roster = useRoster();
  return <PlayerListEditor names={roster.names} onAdd={roster.add} onRemove={roster.remove} />;
}
