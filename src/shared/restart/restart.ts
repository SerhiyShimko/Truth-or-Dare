import { createContext, useContext, useEffect, useRef } from 'react';

// Кнопка «Почати заново» у верхній панелі: гра повідомляє, як себе скинути.
export type RestartHandler = (() => void) | null;

export const RestartContext = createContext<((handler: RestartHandler) => void) | null>(null);

// active = false, коли гра ще не почалась (екран налаштувань) — тоді кнопки немає.
export function useRestart(active: boolean, restart: () => void) {
  const register = useContext(RestartContext);
  const latest = useRef(restart);

  useEffect(() => {
    latest.current = restart;
  });

  useEffect(() => {
    if (!register) return;
    register(active ? () => latest.current() : null);
    return () => register(null);
  }, [register, active]);
}
