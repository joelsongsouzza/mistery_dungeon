import type { Rng } from '../rules/rng';
import type { Pos } from '../rules/types';
import type { Floor, Room, Tile } from './types';

const MIN_ROOMS = 4;
const MAX_ROOMS = 7;
const PLACEMENT_TRIES = 100;
const LAYOUT_TRIES = 100;

/** Se as salas se sobrepõem ou se encostam (pede 1 quadrado de parede entre elas). */
function touches(a: Room, b: Room): boolean {
  return a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;
}

function placeRooms(rng: Rng, width: number, height: number): Room[] {
  const wanted = rng.int(MIN_ROOMS, MAX_ROOMS);
  const rooms: Room[] = [];
  for (let i = 0; i < PLACEMENT_TRIES && rooms.length < wanted; i++) {
    const w = rng.int(3, 7);
    const h = rng.int(3, 6);
    // A sala nunca ocupa a borda do mapa.
    if (w > width - 2 || h > height - 2) continue;
    const room = { x: rng.int(1, width - 1 - w), y: rng.int(1, height - 1 - h), w, h };
    if (!rooms.some((other) => touches(room, other))) rooms.push(room);
  }
  return rooms;
}

function center(room: Room): Pos {
  return { x: room.x + Math.floor(room.w / 2), y: room.y + Math.floor(room.h / 2) };
}

/** Corredor em L, de 1 quadrado de largura. */
function carveCorridor(rng: Rng, tiles: Tile[][], a: Pos, b: Pos): void {
  const horizontalFirst = rng.int(0, 1) === 0;
  const corner = horizontalFirst ? { x: b.x, y: a.y } : { x: a.x, y: b.y };
  for (const [from, to] of [[a, corner], [corner, b]] as const) {
    for (let y = Math.min(from.y, to.y); y <= Math.max(from.y, to.y); y++) {
      for (let x = Math.min(from.x, to.x); x <= Math.max(from.x, to.x); x++) {
        tiles[y]![x] = 'floor';
      }
    }
  }
}

/** Sorteia um andar da cripta: de 4 a 7 salas ligadas em sequência. */
export function generateFloor(rng: Rng, width = 32, height = 24): Floor {
  let rooms: Room[] = [];
  for (let i = 0; i < LAYOUT_TRIES && rooms.length < MIN_ROOMS; i++) {
    rooms = placeRooms(rng, width, height);
  }
  if (rooms.length < MIN_ROOMS) {
    throw new Error(`mapa ${width}x${height} pequeno demais para ${MIN_ROOMS} salas`);
  }

  const tiles = Array.from({ length: height }, () => Array<Tile>(width).fill('wall'));
  for (const room of rooms) {
    for (let y = room.y; y < room.y + room.h; y++) {
      tiles[y]!.fill('floor', room.x, room.x + room.w);
    }
  }
  for (let i = 1; i < rooms.length; i++) {
    carveCorridor(rng, tiles, center(rooms[i - 1]!), center(rooms[i]!));
  }

  return { width, height, tiles, rooms, start: center(rooms[0]!), stairs: center(rooms.at(-1)!) };
}
