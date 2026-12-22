import { useState } from 'react';
import type { Chain } from '../types';
import { downloadChain } from '../utils/exportPng';
import { favoriteId, loadFavorites, toggleFavorite } from '../utils/favorites';

interface Props {
  chain: Chain;
  names: string[];
  round: number;
  room: string;
}

// Кнопки «до найкращих» і «завантажити PNG» для ланцюжка.
export function ChainActions({ chain, names, round, room }: Props) {
  const id = favoriteId(round, chain, names);
  const [starred, setStarred] = useState(() => loadFavorites().some((f) => f.id === id));
  const [note, setNote] = useState('');
  const title = `Ланцюжок ${names[chain.owner] ?? ''}`.trim();

  const star = () => {
    const { list, saved } = toggleFavorite({ id, savedAt: Date.now(), room, names, chain });
    if (!saved) setNote('Не вдалося зберегти: сховище переповнене.');
    setStarred(list.some((f) => f.id === id));
  };

  const download = async () => {
    setNote((await downloadChain(chain, names, title)) ? '' : 'Не вдалося створити зображення.');
  };

  return (
    <>
      <div className="row tp-actions">
        <button onClick={star} aria-pressed={starred}>
          {starred ? '⭐ У найкращих' : '☆ До найкращих'}
        </button>
        <button onClick={download}>⬇️ PNG</button>
      </div>
      {note && <p className="muted">{note}</p>}
    </>
  );
}
