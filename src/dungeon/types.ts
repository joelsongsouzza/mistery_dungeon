import type { Pos } from '../rules/types';

export type Tile = 'wall' | 'floor';

export type Room = { x: number; y: number; w: number; h: number };

export type Floor = {
  width: number;
  height: number;
  /** Indexado como `tiles[y][x]`. */
  tiles: Tile[][];
  rooms: Room[];
  start: Pos;
  stairs: Pos;
};
