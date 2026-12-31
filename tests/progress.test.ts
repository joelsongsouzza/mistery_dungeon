import { describe, expect, it } from 'vitest';
import { createMonster } from '../src/data/srd/monsters';
import { distance, lineOfSight } from '../src/dungeon/grid';
import type { Floor } from '../src/dungeon/types';
import { type GameState, newGame } from '../src/game/state';
import { type Action, act } from '../src/game/turn';
import { createRng } from '../src/rules/rng';

const east: Action = { type: 'move', dir: { x: 1, y: 0 } };

/** Jogo de verdade, trocando o andar por um corredor com a escada ao lado do herói. */
function atStairs(floorNumber: number): GameState {
  const state = newGame(7);
  const floor: Floor = {
    width: 5,
    height: 3,
    tiles: ['#####', '#...#', '#####'].map((l) => [...l].map((c) => (c === '#' ? 'wall' : 'floor'))),
    rooms: [],
    start: { x: 1, y: 1 },
    stairs: { x: 2, y: 1 },
  };
  return { ...state, floorNumber, floor, hero: { ...state.hero, pos: { x: 1, y: 1 } }, monsters: [] };
}

/** Herói com 1 PV ao lado de um esqueleto que acerta: d20 15, dano 6. */
function doomed(): GameState {
  const state = atStairs(1);
  state.floor.stairs = { x: 3, y: 1 };
  state.hero.hp = 1;
  state.monsters = [{ ...createMonster('skeleton', 's', { x: 2, y: 1 }), alerted: true }];
  const values = [15, 6];
  state.rng = { int: () => values.shift()! };
  return state;
}

const snapshot = ({ rng: _, ...rest }: GameState) => structuredClone(rest);

describe('escada', () => {
  it('leva ao próximo andar restaurando PV e Fôlego, com novos monstros', () => {
    const state = atStairs(1);
    state.hero.hp = 5;
    state.secondWindUses = 1;
    const previous = state.floor;
    act(state, east);

    expect(state.floorNumber).toBe(2);
    expect(state.status).toBe('playing');
    expect(state.hero.hp).toBe(state.hero.maxHp);
    expect(state.secondWindUses).toBe(2);
    expect(state.floor).not.toBe(previous);
    expect(state.hero.pos).toEqual(state.floor.start);
    expect(state.monsters).toHaveLength(3);
    expect(state.monsters.every((m) => m.id.includes('-2-'))).toBe(true);
    expect(state.turn).toBe(1);
    expect(state.log).toEqual([{ key: 'log.descend', params: { floor: 2 } }]);
  });

  it('monstro novo que já vê o herói não age no turno da descida', () => {
    const state = atStairs(1);
    // com esta semente, um monstro do andar 2 nasce à vista do início
    state.rng = createRng(21);
    act(state, east);

    const { floor, hero, monsters } = state;
    const watching = monsters.filter(
      (m) => distance(m.pos, hero.pos) <= 8 && lineOfSight(floor, m.pos, hero.pos),
    );
    expect(watching.length).toBeGreaterThan(0);
    expect(monsters.every((m) => !m.alerted && m.movement === 0)).toBe(true);
    expect(state.log.map((e) => e.key)).toEqual(['log.descend']);
  });

  it('no andar 3 vence o jogo', () => {
    const state = atStairs(3);
    act(state, east);
    expect(state.status).toBe('won');
    expect(state.floorNumber).toBe(3);
    expect(state.log).toEqual([{ key: 'log.won' }]);
  });
});

describe('derrota', () => {
  it('golpe fatal perde o jogo', () => {
    const state = doomed();
    act(state, { type: 'wait' });
    expect(state.status).toBe('lost');
    expect(state.log.at(-1)).toEqual({ key: 'log.lost' });
  });

  it('ataque de oportunidade fatal ao pisar na escada não desce nem vence', () => {
    const state = doomed();
    state.floorNumber = 3;
    state.hero.pos = { x: 3, y: 1 };
    state.monsters[0]!.pos = { x: 4, y: 1 };
    state.floor.tiles[1] = ['wall', 'floor', 'floor', 'floor', 'floor'];
    state.floor.stairs = { x: 2, y: 1 };
    act(state, { type: 'move', dir: { x: -1, y: 0 } });
    expect(state.status).toBe('lost');
    expect(state.hero.pos).toEqual({ x: 3, y: 1 });
  });
});

describe('fim de jogo', () => {
  const actions: Action[] = [
    east,
    { type: 'wait' },
    { type: 'secondWind' },
    { type: 'toggleReactions' },
  ];

  it.each([
    ['vitória', () => atStairs(3), east],
    ['derrota', doomed, { type: 'wait' } as Action],
  ])('depois da %s, act não muda nada', (_, make, last) => {
    const state = make();
    act(state, last);
    expect(state.status).not.toBe('playing');
    state.rng = newGame(1).rng;
    const before = snapshot(state);
    for (const action of actions) act(state, action);
    expect(snapshot(state)).toEqual(before);
  });
});
