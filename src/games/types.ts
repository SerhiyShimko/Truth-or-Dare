import type { ComponentType, LazyExoticComponent } from 'react';

// Пропси, які отримує кожна гра.
export interface GameProps {
  onExit: () => void;
}

export interface GameInfo {
  id: string;
  title: string;
  emoji: string;
  description: string;
  players: string;
  component: LazyExoticComponent<ComponentType<GameProps>>;
}
