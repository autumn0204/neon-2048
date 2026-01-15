
export type Position = [number, number];

export interface Tile {
  id: number;
  value: number;
  position: Position;
  mergedFrom?: number[];
  isNew?: boolean;
  isMerged?: boolean;
}

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface GameState {
  tiles: Tile[];
  score: number;
  bestScore: number;
  gameOver: boolean;
  won: boolean;
}
