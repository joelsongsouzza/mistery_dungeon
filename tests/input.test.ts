import { describe, expect, it } from 'vitest';
import { createMonster } from '../src/data/srd/monsters';
import { type GameState, newGame } from '../src/game/state';
import { canSecondWind, keyToAction, tapToAction, mapZoom, needsConfirm } from '../src/input/input';

/** Sala aberta 5x5 com o herói no meio (2,2). */
function setup(): GameState {
  const state = newGame(1);
  state.floor = {
    width: 5,
    height: 5,
    tiles: Array.from({ length: 5 }, () => Array<'floor' | 'wall'>(5).fill('floor')),
    rooms: [],
    start: { x: 2, y: 2 },
    stairs: { x: 4, y: 4 },
  };
  state.hero.pos = { x: 2, y: 2 };
  state.monsters = [];
  return state;
}

describe('keyToAction', () => {
  it.each([
    ['ArrowUp', 0, -1],
    ['ArrowDown', 0, 1],
    ['ArrowLeft', -1, 0],
    ['ArrowRight', 1, 0],
    ['w', 0, -1],
    ['a', -1, 0],
    ['s', 0, 1],
    ['d', 1, 0],
    ['q', -1, -1],
    ['e', 1, -1],
    ['z', -1, 1],
    ['c', 1, 1],
    ['E', 1, -1],
  ])('%s anda', (key, x, y) => {
    expect(keyToAction(key)).toEqual({ type: 'move', dir: { x, y } });
  });

  it('espaço espera, F toma fôlego, X ou J atacam', () => {
    expect(keyToAction(' ')).toEqual({ type: 'wait' });
    expect(keyToAction('f')).toEqual({ type: 'secondWind' });
    expect(keyToAction('x')).toEqual({ type: 'attack' });
    expect(keyToAction('J')).toEqual({ type: 'attack' });
  });

  it('ignora as outras teclas', () => {
    expect(keyToAction('r')).toBeNull();
    expect(keyToAction('Tab')).toBeNull();
    expect(keyToAction('toString')).toBeNull();
  });
});

describe('tapToAction', () => {
  it('monstro adjacente: ataca', () => {
    const state = setup();
    state.monsters = [createMonster('skeleton', 'sk', { x: 3, y: 1 })];
    expect(tapToAction(state, { x: 3, y: 1 })).toEqual({ type: 'attack', targetId: 'sk' });
  });

  it('o próprio herói: espera', () => {
    expect(tapToAction(setup(), { x: 2, y: 2 })).toEqual({ type: 'wait' });
  });

  it('outro quadrado: 1 passo naquela direção', () => {
    const state = setup();
    expect(tapToAction(state, { x: 2, y: 0 })).toEqual({ type: 'move', dir: { x: 0, y: -1 } });
    expect(tapToAction(state, { x: 0, y: 4 })).toEqual({ type: 'move', dir: { x: -1, y: 1 } });
    // Um toque longe e quase reto anda reto, não na diagonal.
    expect(tapToAction(state, { x: 9, y: 3 })).toEqual({ type: 'move', dir: { x: 1, y: 0 } });
  });

  it('monstro longe: anda na direção dele', () => {
    const state = setup();
    state.monsters = [createMonster('zombie', 'zo', { x: 4, y: 2 })];
    expect(tapToAction(state, { x: 4, y: 2 })).toEqual({ type: 'move', dir: { x: 1, y: 0 } });
  });
});

describe('canSecondWind', () => {
  it('só com PV faltando, usos, ação bônus livre e jogo em andamento', () => {
    const state = setup();
    expect(canSecondWind(state)).toBe(false);
    state.hero.hp = 1;
    expect(canSecondWind(state)).toBe(true);
    expect(canSecondWind({ ...state, secondWindUses: 0 })).toBe(false);
    expect(canSecondWind({ ...state, bonusUsed: true })).toBe(false);
    expect(canSecondWind({ ...state, status: 'lost' })).toBe(false);
  });
});

describe('confirmar novo jogo', () => {
  it('só com a partida em andamento e depois do turno 0', () => {
    const state = newGame(1);
    expect(needsConfirm(state)).toBe(false);
    state.turn = 1;
    expect(needsConfirm(state)).toBe(true);
    for (const status of ['won', 'lost'] as const) expect(needsConfirm({ ...state, status })).toBe(false);
  });
});

describe('zoom do mapa', () => {
  it.each([
    [390, 520, 2], // celular em pé
    [494, 390, 2], // celular deitado
    [930, 720, 3], // computador
    [1600, 1000, 3],
    [300, 300, 2],
  ])('%i x %i usa zoom %i', (width, height, zoom) => {
    expect(mapZoom(width, height)).toBe(zoom);
  });
});
