import type { Pos } from '../rules/types';
import type { Floor } from './types';

const DIRS: Pos[] = [
  // Ortogonais primeiro: entre caminhos do mesmo tamanho, evita ziguezague.
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 1, y: -1 },
  { x: 1, y: 1 },
  { x: -1, y: 1 },
  { x: -1, y: -1 },
];

function isFloor(floor: Floor, x: number, y: number): boolean {
  return floor.tiles[y]?.[x] === 'floor';
}

/** Distância em quadrados, com a diagonal valendo 1 (Chebyshev). */
export function distance(a: Pos, b: Pos): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

/** Se dá para andar 1 quadrado de `from` na direção `dir`. Diagonal não corta quina. */
export function canStep(floor: Floor, from: Pos, dir: Pos): boolean {
  if (distance(dir, { x: 0, y: 0 }) !== 1) return false;
  const x = from.x + dir.x;
  const y = from.y + dir.y;
  // Num passo reto, os dois vizinhos abaixo são a origem e o próprio destino.
  return isFloor(floor, x, y) && isFloor(floor, x, from.y) && isFloor(floor, from.x, y);
}

/** Linha de visão por Bresenham; paredes nas pontas não contam. */
export function lineOfSight(floor: Floor, a: Pos, b: Pos): boolean {
  // Traça sempre no mesmo sentido, para que A veja B se e só se B vir A.
  const [from, to] = a.y < b.y || (a.y === b.y && a.x <= b.x) ? [a, b] : [b, a];
  const dx = Math.abs(to.x - from.x);
  const dy = -Math.abs(to.y - from.y);
  const sx = Math.sign(to.x - from.x);
  const sy = Math.sign(to.y - from.y);
  let error = dx + dy;
  let { x, y } = from;

  while (x !== to.x || y !== to.y) {
    const prevX = x;
    const prevY = y;
    const twice = 2 * error;
    if (twice >= dy) {
      error += dy;
      x += sx;
    }
    if (twice <= dx) {
      error += dx;
      y += sy;
    }
    // Não se enxerga pela fresta entre duas paredes em diagonal.
    if (x !== prevX && y !== prevY && !isFloor(floor, x, prevY) && !isFloor(floor, prevX, y)) {
      return false;
    }
    if ((x !== to.x || y !== to.y) && !isFloor(floor, x, y)) return false;
  }
  return true;
}

/**
 * Primeiro passo do caminho mais curto de `from` até `to` (busca em largura).
 * Nunca devolve um quadrado de `blocked`, mas `to` pode estar nele: assim dá
 * para se aproximar de uma criatura. `null` se não há caminho ou passo livre.
 */
export function nextStep(floor: Floor, from: Pos, to: Pos, blocked: Pos[]): Pos | null {
  const key = (p: Pos) => p.y * floor.width + p.x;
  const goal = key(to);
  const occupied = new Set(blocked.map(key));
  const seen = new Set([key(from)]);
  const queue: { pos: Pos; first: Pos | null }[] = [{ pos: from, first: null }];

  // A fila cresce durante o laço; o `for...of` percorre os itens novos também.
  for (const { pos, first } of queue) {
    if (key(pos) === goal) return first && !occupied.has(key(first)) ? first : null;
    for (const dir of DIRS) {
      if (!canStep(floor, pos, dir)) continue;
      const next = { x: pos.x + dir.x, y: pos.y + dir.y };
      const id = key(next);
      if (seen.has(id) || (occupied.has(id) && id !== goal)) continue;
      seen.add(id);
      queue.push({ pos: next, first: first ?? next });
    }
  }
  return null;
}
