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

/** Escava um corredor em L, de 1 quadrado de largura, sobre uma cópia do mapa. */
function carve(tiles: Tile[][], a: Pos, corner: Pos, b: Pos): Tile[][] {
  const copy = tiles.map((row) => [...row]);
  for (const [from, to] of [[a, corner], [corner, b]] as const) {
    for (let y = Math.min(from.y, to.y); y <= Math.max(from.y, to.y); y++) {
      for (let x = Math.min(from.x, to.x); x <= Math.max(from.x, to.x); x++) {
        copy[y]![x] = 'floor';
      }
    }
  }
  return copy;
}

/** Se há um bloco 2x2 de chão todo fora das salas: dois corredores colados. */
function hasWideCorridor(tiles: Tile[][], rooms: Room[]): boolean {
  const corridor = (x: number, y: number) =>
    tiles[y]?.[x] === 'floor' &&
    !rooms.some((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
  return tiles.some((row, y) =>
    row.some(
      (_, x) =>
        corridor(x, y) && corridor(x + 1, y) && corridor(x, y + 1) && corridor(x + 1, y + 1),
    ),
  );
}

/** Liga as salas em sequência; `null` se algum corredor só couber colado a outro. */
function carveFloor(rng: Rng, rooms: Room[], width: number, height: number): Tile[][] | null {
  let tiles = Array.from({ length: height }, () => Array<Tile>(width).fill('wall'));
  for (const room of rooms) {
    for (let y = room.y; y < room.y + room.h; y++) {
      tiles[y]!.fill('floor', room.x, room.x + room.w);
    }
  }
  for (let i = 1; i < rooms.length; i++) {
    const a = center(rooms[i - 1]!);
    const b = center(rooms[i]!);
    // Os dois jeitos de dobrar o L, na ordem sorteada.
    const corners = [{ x: b.x, y: a.y }, { x: a.x, y: b.y }];
    if (rng.int(0, 1) === 1) corners.reverse();
    let carved = carve(tiles, a, corners[0]!, b);
    if (hasWideCorridor(carved, rooms)) carved = carve(tiles, a, corners[1]!, b);
    if (hasWideCorridor(carved, rooms)) return null;
    tiles = carved;
  }
  return tiles;
}

/** Sorteia um andar da cripta: de 4 a 7 salas ligadas em sequência. */
export function generateFloor(rng: Rng, width = 32, height = 24): Floor {
  for (let i = 0; i < LAYOUT_TRIES; i++) {
    const rooms = placeRooms(rng, width, height);
    if (rooms.length < MIN_ROOMS) continue;
    const tiles = carveFloor(rng, rooms, width, height);
    if (!tiles) continue;
    return { width, height, tiles, rooms, start: center(rooms[0]!), stairs: center(rooms.at(-1)!) };
  }
  throw new Error(`não coube um mapa ${width}x${height} com ${MIN_ROOMS} salas`);
}
