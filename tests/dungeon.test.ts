import { describe, expect, it } from 'vitest';
import { generateFloor } from '../src/dungeon/generate';
import { canStep, distance, lineOfSight, nextStep } from '../src/dungeon/grid';
import type { Floor } from '../src/dungeon/types';
import { createRng } from '../src/rules/rng';

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);
const floorOf = (seed: number) => generateFloor(createRng(seed));

/** Monta um andar a partir de um desenho: '#' é parede, '.' é chão. */
function draw(...lines: string[]): Floor {
  return {
    width: lines[0]!.length,
    height: lines.length,
    tiles: lines.map((l) => [...l].map((c) => (c === '#' ? 'wall' : 'floor'))),
    rooms: [],
    start: { x: 0, y: 0 },
    stairs: { x: 0, y: 0 },
  };
}

describe('generateFloor', () => {
  it('usa 32x24 por padrão', () => {
    const floor = floorOf(1);
    expect([floor.width, floor.height]).toEqual([32, 24]);
    expect(floor.tiles).toHaveLength(24);
    expect(floor.tiles.every((row) => row.length === 32)).toBe(true);
  });

  it('tem caminho do início até a escada', () => {
    for (const seed of seeds) {
      const floor = floorOf(seed);
      expect(nextStep(floor, floor.start, floor.stairs, []), `semente ${seed}`).not.toBeNull();
    }
  });

  it('tem a borda toda de parede', () => {
    for (const seed of seeds) {
      const { tiles, width, height } = floorOf(seed);
      const border = tiles.flatMap((row, y) =>
        row.filter((_, x) => x === 0 || y === 0 || x === width - 1 || y === height - 1),
      );
      expect(border.every((t) => t === 'wall'), `semente ${seed}`).toBe(true);
    }
  });

  it('tem de 4 a 7 salas de chão, sem sobreposição', () => {
    for (const seed of seeds) {
      const { rooms, tiles } = floorOf(seed);
      expect(rooms.length, `semente ${seed}`).toBeGreaterThanOrEqual(4);
      expect(rooms.length, `semente ${seed}`).toBeLessThanOrEqual(7);
      for (const [i, a] of rooms.entries()) {
        for (let y = a.y; y < a.y + a.h; y++) {
          for (let x = a.x; x < a.x + a.w; x++) expect(tiles[y]![x]).toBe('floor');
        }
        for (const b of rooms.slice(i + 1)) {
          const apart = a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y;
          expect(apart, `semente ${seed}`).toBe(true);
        }
      }
    }
  });

  it('não tem corredor com 2 quadrados de largura fora das salas', () => {
    for (const seed of seeds) {
      const { tiles, rooms, width, height } = floorOf(seed);
      const outside = (x: number, y: number) =>
        tiles[y]![x] === 'floor' &&
        !rooms.some((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
      for (let y = 0; y < height - 1; y++) {
        for (let x = 0; x < width - 1; x++) {
          const wide =
            outside(x, y) && outside(x + 1, y) && outside(x, y + 1) && outside(x + 1, y + 1);
          expect(wide, `semente ${seed} em ${x},${y}`).toBe(false);
        }
      }
    }
  });

  it('põe o início na primeira sala e a escada na última', () => {
    for (const seed of seeds) {
      const { rooms, start, stairs } = floorOf(seed);
      for (const [pos, room] of [[start, rooms[0]!], [stairs, rooms.at(-1)!]] as const) {
        expect(pos.x >= room.x && pos.x < room.x + room.w).toBe(true);
        expect(pos.y >= room.y && pos.y < room.y + room.h).toBe(true);
      }
    }
  });

  it('repete o mesmo mapa com a mesma semente', () => {
    expect(floorOf(42)).toEqual(floorOf(42));
    expect(floorOf(42)).not.toEqual(floorOf(43));
  });

  it('avisa quando o mapa é pequeno demais para 4 salas', () => {
    expect(() => generateFloor(createRng(1), 8, 8)).toThrow();
  });
});

describe('canStep', () => {
  const corner = draw('####', '#..#', '##.#', '####');

  it('aceita passo ortogonal para o chão', () => {
    expect(canStep(corner, { x: 1, y: 1 }, { x: 1, y: 0 })).toBe(true);
  });

  it('recusa parede, fora do mapa e passo que não é de 1 quadrado', () => {
    expect(canStep(corner, { x: 1, y: 1 }, { x: 0, y: 1 })).toBe(false);
    expect(canStep(draw('..'), { x: 0, y: 0 }, { x: -1, y: 0 })).toBe(false);
    expect(canStep(draw('...'), { x: 0, y: 0 }, { x: 2, y: 0 })).toBe(false);
    expect(canStep(corner, { x: 1, y: 1 }, { x: 0, y: 0 })).toBe(false);
  });

  it('recusa diagonal com uma quina de parede', () => {
    expect(canStep(corner, { x: 1, y: 1 }, { x: 1, y: 1 })).toBe(false);
    expect(canStep(corner, { x: 2, y: 2 }, { x: -1, y: -1 })).toBe(false);
  });

  it('aceita diagonal com os dois vizinhos de chão', () => {
    expect(canStep(draw('..', '..'), { x: 0, y: 0 }, { x: 1, y: 1 })).toBe(true);
  });
});

describe('lineOfSight', () => {
  it('vê em linha reta e em diagonal no chão livre', () => {
    const open = draw('....', '....', '....');
    expect(lineOfSight(open, { x: 0, y: 0 }, { x: 3, y: 0 })).toBe(true);
    expect(lineOfSight(open, { x: 0, y: 0 }, { x: 3, y: 2 })).toBe(true);
  });

  it('não vê através de parede', () => {
    expect(lineOfSight(draw('.#.'), { x: 0, y: 0 }, { x: 2, y: 0 })).toBe(false);
  });

  it('não vê por entre duas paredes na diagonal', () => {
    expect(lineOfSight(draw('.#', '#.'), { x: 0, y: 0 }, { x: 1, y: 1 })).toBe(false);
  });

  it('dá a mesma resposta nos dois sentidos', () => {
    const floor = floorOf(7);
    const cells = floor.tiles.flatMap((row, y) =>
      row.flatMap((t, x) => (t === 'floor' ? [{ x, y }] : [])),
    );
    for (const a of cells) {
      for (const b of cells) {
        expect(lineOfSight(floor, a, b)).toBe(lineOfSight(floor, b, a));
      }
    }
  });
});

describe('nextStep', () => {
  const hall = draw('#####', '#...#', '#...#', '#####');

  it('leva até o destino um passo válido por vez', () => {
    for (const seed of seeds.slice(0, 20)) {
      const floor = floorOf(seed);
      let pos = floor.start;
      for (let i = 0; i < 1000 && distance(pos, floor.stairs) > 0; i++) {
        const next = nextStep(floor, pos, floor.stairs, [])!;
        expect(canStep(floor, pos, { x: next.x - pos.x, y: next.y - pos.y })).toBe(true);
        pos = next;
      }
      expect(pos).toEqual(floor.stairs);
    }
  });

  it('contorna quadrados ocupados', () => {
    expect(nextStep(hall, { x: 1, y: 1 }, { x: 3, y: 1 }, [{ x: 2, y: 1 }])).toEqual({ x: 2, y: 2 });
  });

  it('se aproxima de um destino ocupado sem pisar nele', () => {
    const target = { x: 3, y: 1 };
    expect(nextStep(hall, { x: 1, y: 1 }, target, [target])).toEqual({ x: 2, y: 1 });
    expect(nextStep(hall, { x: 2, y: 1 }, target, [target])).toBeNull();
  });

  it('devolve null sem caminho ou já no destino', () => {
    expect(nextStep(draw('.#.'), { x: 0, y: 0 }, { x: 2, y: 0 }, [])).toBeNull();
    expect(nextStep(hall, { x: 1, y: 1 }, { x: 1, y: 1 }, [])).toBeNull();
  });
});

describe('distance', () => {
  it('conta diagonal como 1 quadrado', () => {
    expect(distance({ x: 1, y: 1 }, { x: 4, y: 3 })).toBe(3);
    expect(distance({ x: 1, y: 1 }, { x: 2, y: 2 })).toBe(1);
  });
});
