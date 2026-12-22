import { useState } from 'react';
import { ChainView } from '../components/ChainView';
import { downloadChain } from '../utils/exportPng';
import { loadFavorites, removeFavorite } from '../utils/favorites';
import type { Telephone } from '../useTelephone';

export function GalleryScreen({ game }: { game: Telephone }) {
  const [favorites, setFavorites] = useState(loadFavorites);
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <h1>⭐ Найкращі ланцюжки</h1>
      {favorites.length === 0 && (
        <p className="muted">Тут поки порожньо. Позначайте ланцюжки зірочкою під час перегляду.</p>
      )}
      {favorites.map((fav) => {
        const isOpen = open === fav.id;
        const owner = fav.names[fav.chain.owner];
        return (
          <section key={fav.id} className="card">
            <button
              className="tp-chain-toggle"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : fav.id)}
            >
              «{fav.chain.steps[0]?.text}» · {owner} ·{' '}
              {new Date(fav.savedAt).toLocaleDateString('uk-UA')} {isOpen ? '▲' : '▼'}
            </button>
            {isOpen && (
              <>
                <ChainView chain={fav.chain} names={fav.names} />
                <div className="row">
                  <button onClick={() => downloadChain(fav.chain, fav.names, `Ланцюжок ${owner}`)}>
                    ⬇️ PNG
                  </button>
                  <button onClick={() => setFavorites(removeFavorite(fav.id))}>🗑️ Прибрати</button>
                </div>
              </>
            )}
          </section>
        );
      })}
      <button
        className="button-ok button-wide"
        onClick={() => game.dispatch({ type: 'closeGallery' })}
      >
        ← Назад
      </button>
    </>
  );
}
