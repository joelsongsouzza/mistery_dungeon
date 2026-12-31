import { describe, expect, it } from 'vitest';
import type { Floor } from '../src/dungeon/types';
import { createHero } from '../src/data/srd/hero';
import { createMonster } from '../src/data/srd/monsters';
import { attack, type GameState, moveCreature, newGame, spawnMonsters } from '../src/game/state';
import { act } from '../src/game/turn';
import { createRng, type Rng } from '../src/rules/rng';
import type { Creature, Pos } from '../src/rules/types';

/** Devolve os valores na ordem dada; reclama se o jogo sortear além deles. */
function scripted(...values: number[]): Rng {
  return {
    int(min, max) {
      const value = values.shift();
      if (value === undefined || value < min || value > max) {
        throw new Error(`sorteio inesperado de ${min} a ${max}: ${value}`);
      }
      return value;
    },
  };
}

/** '#' é parede, '.' é chão. O herói começa em (1,1). */
function setup(lines: string[], monsters: Creature[] = [], rng: Rng = scripted()): GameState {
  const floor: Floor = {
    width: lines[0]!.length,
    height: lines.length,
    tiles: lines.map((l) => [...l].map((c) => (c === '#' ? 'wall' : 'floor'))),
    rooms: [],
    start: { x: 1, y: 1 },
    stairs: { x: 1, y: 1 },
  };
  return {
    rng,
    floorNumber: 1,
    floor,
    hero: createHero({ x: 1, y: 1 }),
    monsters,
    turn: 0,
    log: [],
    status: 'playing',
    secondWindUses: 2,
    bonusUsed: false,
    reactionsOn: true,
  };
}

const corridor = ['##############', '#............#', '##############'];
const room = ['#######', '#.....#', '#.....#', '#.....#', '#######'];
const east: Pos = { x: 1, y: 0 };

function monster(kind: 'skeleton' | 'zombie', x: number, y = 1, alerted = true): Creature {
  return { ...createMonster(kind, `${kind}-${x}-${y}`, { x, y }), alerted };
}

const keys = (state: GameState) => state.log.map((e) => e.key);

describe('jogada inválida', () => {
  it('parede não gasta turno', () => {
    const state = setup(corridor, [monster('zombie', 9)]);
    act(state, { type: 'move', dir: { x: 0, y: -1 } });
    expect(state.turn).toBe(0);
    expect(state.hero.pos).toEqual({ x: 1, y: 1 });
    expect(state.monsters[0]!.movement).toBe(0);
  });

  it('passo maior que 1 quadrado não gasta turno', () => {
    const state = setup(corridor);
    act(state, { type: 'move', dir: { x: 2, y: 0 } });
    expect(state.turn).toBe(0);
  });

  it('atacar alvo distante ou inexistente não gasta turno', () => {
    const far = monster('zombie', 3);
    const state = setup(corridor, [far]);
    act(state, { type: 'attack', targetId: far.id });
    act(state, { type: 'attack', targetId: 'ninguem' });
    expect(state.turn).toBe(0);
    expect(state.log).toEqual([]);
  });
});

describe('ataque', () => {
  it('andar contra um monstro adjacente vira ataque', () => {
    // herói: d20 10, dano 4; esqueleto (com desvantagem): d20 1 e 1
    const state = setup(corridor, [monster('skeleton', 2)], scripted(10, 4, 1, 1));
    act(state, { type: 'move', dir: east });
    expect(state.turn).toBe(1);
    expect(state.hero.pos).toEqual({ x: 1, y: 1 });
    expect(state.monsters[0]!.hp).toBe(13 - 7);
    expect(state.log[0]).toEqual({
      key: 'log.hit',
      params: { attacker: 'hero', target: 'skeleton', roll: 10, total: 15, damage: 7 },
    });
    expect(keys(state)).toEqual(['log.hit', 'log.sap', 'log.miss']);
  });

  it('monstro morto sai do jogo e não age', () => {
    const zombie = { ...monster('zombie', 2), hp: 1 };
    // d20 20 (crítico passa por cima do Undead Fortitude), dano 1 + 1
    const state = setup(corridor, [zombie], scripted(20, 1, 1));
    act(state, { type: 'attack', targetId: zombie.id });
    expect(state.monsters).toEqual([]);
    expect(keys(state)).toEqual(['log.crit', 'log.death']);
  });

  it('registra o Undead Fortitude e a vulnerabilidade', () => {
    const zombie = { ...monster('zombie', 2), hp: 1 };
    // ataque 10, dano 1, salvaguarda 20; zumbi erra
    const state = setup(corridor, [zombie], scripted(10, 1, 20, 1, 1));
    act(state, { type: 'attack', targetId: zombie.id });
    expect(keys(state)).toEqual(['log.hit', 'log.fortitude', 'log.sap', 'log.miss']);

    const skeleton = monster('skeleton', 2);
    const other = setup(corridor, [skeleton], scripted(15, 1, 1, 1));
    other.hero.attack.type = 'bludgeoning';
    act(other, { type: 'attack', targetId: skeleton.id });
    expect(keys(other)).toEqual(['log.hit', 'log.vulnerable', 'log.sap', 'log.miss']);
  });

  it('não bate em herói caído, nem deixa ele agir', () => {
    const state = setup(room, [monster('skeleton', 2, 1), monster('skeleton', 1, 2)], scripted(15, 6));
    state.hero.hp = 1;
    act(state, { type: 'wait' });
    expect(state.hero.hp).toBe(0);
    expect(keys(state)).toEqual(['log.hit', 'log.death', 'log.lost']);
    act(state, { type: 'secondWind' });
    act(state, { type: 'wait' });
    expect(state.hero.hp).toBe(0);
    expect(state.turn).toBe(1);
  });
});

describe('deslocamento', () => {
  it('zumbi perseguindo anda 2 de cada 3 turnos', () => {
    const state = setup(corridor, [monster('zombie', 10)]);
    const walk = () => {
      const before = state.monsters[0]!.pos.x;
      act(state, { type: 'wait' });
      return before - state.monsters[0]!.pos.x;
    };
    expect([walk(), walk(), walk()]).toEqual([0, 1, 1]);
    expect([walk(), walk(), walk()]).toEqual([0, 1, 1]);
  });

  it('esqueleto anda todo turno', () => {
    const state = setup(corridor, [monster('skeleton', 8)]);
    act(state, { type: 'wait' });
    act(state, { type: 'wait' });
    expect(state.monsters[0]!.pos).toEqual({ x: 6, y: 1 });
  });

  it('atacar não gasta movimento, que não acumula além de 30', () => {
    const state = setup(corridor, [monster('zombie', 2)], scripted(1, 1, 1));
    for (let i = 0; i < 3; i++) act(state, { type: 'wait' });
    expect(state.monsters[0]!.movement).toBe(30);
  });
});

describe('reação', () => {
  it('sair do lado de um esqueleto gera 1 ataque dele', () => {
    const state = setup(corridor, [monster('skeleton', 3)], scripted(1));
    state.hero.pos = { x: 4, y: 1 };
    act(state, { type: 'move', dir: east });
    expect(keys(state)).toEqual(['log.opportunity', 'log.miss']);
    expect(state.hero.pos).toEqual({ x: 5, y: 1 });
    // o esqueleto gasta o turno alcançando o herói
    expect(state.monsters[0]!.pos).toEqual({ x: 4, y: 1 });
  });

  it('a reação volta no turno seguinte', () => {
    const state = setup(corridor, [monster('skeleton', 3)], scripted(1, 1));
    state.hero.pos = { x: 4, y: 1 };
    act(state, { type: 'move', dir: east });
    act(state, { type: 'move', dir: east });
    expect(keys(state).filter((k) => k === 'log.opportunity')).toHaveLength(2);
  });

  it('o ataque de oportunidade que derruba o herói impede o passo', () => {
    const state = setup(corridor, [monster('skeleton', 3)], scripted(15, 6));
    state.hero.pos = { x: 4, y: 1 };
    state.hero.hp = 1;
    act(state, { type: 'move', dir: east });
    expect(state.hero.pos).toEqual({ x: 4, y: 1 });
  });

  it('o herói ataca quem foge do alcance, 1 vez por turno', () => {
    const [first, second] = [monster('skeleton', 2, 1), monster('skeleton', 2, 2)];
    const state = setup(room, [first, second], scripted(1));
    moveCreature(state, first, { x: 3, y: 1 });
    moveCreature(state, second, { x: 3, y: 2 });
    expect(keys(state)).toEqual(['log.opportunity', 'log.miss']);
    expect(first.pos).toEqual({ x: 3, y: 1 });
  });

  it('com as reações desligadas o herói não ataca quem foge', () => {
    const skeleton = monster('skeleton', 2);
    const state = setup(corridor, [skeleton]);
    act(state, { type: 'toggleReactions' });
    expect(state.reactionsOn).toBe(false);
    expect(state.turn).toBe(0);
    moveCreature(state, skeleton, { x: 3, y: 1 });
    expect(keys(state)).toEqual(['log.reactionsOff']);
    act(state, { type: 'toggleReactions' });
    expect(keys(state).at(-1)).toBe('log.reactionsOn');
  });
});

describe('maestria Sap da espada longa', () => {
  it('quem é acertado ataca com desvantagem (vale o menor d20)', () => {
    // herói acerta (d20 10, dano 1); esqueleto rola 19 e 2: vale o 2
    const state = setup(corridor, [monster('skeleton', 2)], scripted(10, 1, 19, 2));
    act(state, { type: 'attack', targetId: state.monsters[0]!.id });
    expect(keys(state)).toEqual(['log.hit', 'log.sap', 'log.miss']);
    expect(state.log.at(-1)!.params).toMatchObject({ roll: 2 });
    expect(state.hero.hp).toBe(state.hero.maxHp);
  });

  it('errar não aplica nada', () => {
    const state = setup(corridor, [monster('skeleton', 2)], scripted(1, 1));
    act(state, { type: 'attack', targetId: state.monsters[0]!.id });
    expect(keys(state)).toEqual(['log.miss', 'log.miss']);
  });

  it('é gasta no primeiro ataque, mesmo depois de dois acertos (não acumula)', () => {
    const skeleton = monster('skeleton', 3);
    const state = setup(corridor, [skeleton], scripted(10, 1, 10, 1, 1, 1, 1));
    state.hero.pos = { x: 4, y: 1 };
    // Dois acertos do herói sem o esqueleto atacar no meio.
    attack(state, state.hero, skeleton);
    attack(state, state.hero, skeleton);
    attack(state, skeleton, state.hero); // desvantagem: 2 dados
    attack(state, skeleton, state.hero); // normal: 1 dado
    expect(keys(state).filter((k) => k === 'log.miss')).toHaveLength(2);
  });

  it('vale para o ataque de oportunidade', () => {
    const skeleton = monster('skeleton', 3);
    const state = setup(corridor, [skeleton], scripted(10, 1, 19, 2));
    state.hero.pos = { x: 4, y: 1 };
    attack(state, state.hero, skeleton);
    moveCreature(state, state.hero, { x: 5, y: 1 });
    expect(keys(state)).toEqual(['log.hit', 'log.sap', 'log.opportunity', 'log.miss']);
  });

  it('vence no começo do próximo turno do herói', () => {
    // O zumbi não anda no 1º turno, então não usa a desvantagem.
    const zombie = monster('zombie', 3);
    const state = setup(corridor, [zombie], scripted(1));
    zombie.sapped = true;
    state.hero.pos = { x: 4, y: 1 };
    zombie.pos = { x: 3, y: 1 };
    act(state, { type: 'wait' }); // um só d20: já venceu
    expect(keys(state)).toEqual(['log.miss']);
  });
});

describe('erro', () => {
  it('registra quem atacou quem, para a animação', () => {
    const state = setup(corridor, [monster('skeleton', 2)], scripted(1, 1));
    act(state, { type: 'attack', targetId: 'skeleton-2-1' });
    expect(state.log.map((e) => e.at)).toEqual([
      { attacker: 'hero', target: 'skeleton-2-1' },
      { attacker: 'skeleton-2-1', target: 'hero' },
    ]);
  });
});

describe('Retomar o Fôlego', () => {
  it('cura sem gastar turno, 1 vez por turno e 2 por jogo', () => {
    const state = setup(corridor, [], scripted(3, 10));
    state.hero.hp = 1;
    act(state, { type: 'secondWind' });
    expect(state.hero.hp).toBe(5);
    expect(state.turn).toBe(0);
    act(state, { type: 'secondWind' });
    expect(state.hero.hp).toBe(5);

    act(state, { type: 'wait' });
    act(state, { type: 'secondWind' });
    expect(state.hero.hp).toBe(state.hero.maxHp);
    expect(state.log.at(-1)).toEqual({ key: 'log.secondWind', params: { roll: 10, healed: 7 } });

    act(state, { type: 'wait' });
    state.hero.hp = 1;
    act(state, { type: 'secondWind' });
    expect(state.hero.hp).toBe(1);
    expect(state.secondWindUses).toBe(0);
  });
});

describe('Retomar o Fôlego com PV cheio', () => {
  it('é ignorado: não gasta uso nem ação bônus e não registra nada', () => {
    const state = setup(corridor);
    act(state, { type: 'secondWind' });
    expect(state.secondWindUses).toBe(2);
    expect(state.bonusUsed).toBe(false);
    expect(state.log).toEqual([]);
  });
});

describe('percepção e iniciativa', () => {
  it('monstro que vence a iniciativa age na hora', () => {
    // herói d20 1, esqueleto d20 20, ataque 15, dano 4
    const state = setup(corridor, [monster('skeleton', 2, 1, false)], scripted(1, 20, 15, 4));
    act(state, { type: 'wait' });
    expect(state.hero.hp).toBe(12 - 7);
    expect(state.log[0]).toEqual({
      key: 'log.spotted',
      params: { monster: 'skeleton', monsterTotal: 23, heroTotal: 3 },
    });
  });

  it('monstro que perde (ou empata) a iniciativa espera o herói', () => {
    // herói 11 + 2 = 13, esqueleto 10 + 3 = 13
    const state = setup(corridor, [monster('skeleton', 2, 1, false)], scripted(11, 10, 1));
    act(state, { type: 'wait' });
    expect(keys(state)).toEqual(['log.spotted']);
    act(state, { type: 'wait' });
    expect(keys(state)).toEqual(['log.spotted', 'log.miss']);
  });

  it('percebe a 8 quadrados, não a 9 nem através de parede', () => {
    const near = setup(corridor, [monster('skeleton', 9, 1, false)], scripted(20, 1));
    act(near, { type: 'wait' });
    expect(near.monsters[0]!.alerted).toBe(true);

    const far = setup(corridor, [monster('skeleton', 10, 1, false)]);
    act(far, { type: 'wait' });
    expect(far.monsters[0]!.alerted).toBe(false);

    const hidden = setup(['#####', '#.#.#', '#####'], [monster('skeleton', 3, 1, false)]);
    act(hidden, { type: 'wait' });
    expect(hidden.monsters[0]!.alerted).toBe(false);
  });
});

describe('newGame', () => {
  it('monta o andar 1 com 1 esqueleto e 1 zumbi fora da sala inicial', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const state = newGame(seed);
      const start = state.floor.rooms[0]!;
      expect(state.monsters.map((m) => m.kind).sort()).toEqual(['skeleton', 'zombie']);
      expect(new Set(state.monsters.map((m) => m.id)).size).toBe(2);
      expect(new Set(state.monsters.map((m) => `${m.pos.x},${m.pos.y}`)).size).toBe(2);
      for (const { pos } of state.monsters) {
        expect(state.floor.tiles[pos.y]![pos.x]).toBe('floor');
        const inStart =
          pos.x >= start.x && pos.x < start.x + start.w && pos.y >= start.y && pos.y < start.y + start.h;
        expect(inStart, `semente ${seed}`).toBe(false);
      }
      expect(state.hero.pos).toEqual(state.floor.start);
      expect(state).toMatchObject({
        floorNumber: 1,
        turn: 0,
        status: 'playing',
        secondWindUses: 2,
        bonusUsed: false,
        reactionsOn: true,
        log: [],
      });
    }
  });

  it.each([1, 2, 3])('o andar %i tem 1 + andar monstros, em chão livre fora da sala inicial', (n) => {
    for (let seed = 1; seed <= 100; seed++) {
      const { floor } = newGame(seed);
      const start = floor.rooms[0]!;
      const monsters = spawnMonsters(createRng(seed), floor, n);
      expect(monsters).toHaveLength(1 + n);
      expect(monsters.filter((m) => m.kind === 'zombie')).toHaveLength(Math.floor((1 + n) / 2));
      expect(new Set(monsters.map((m) => m.id)).size).toBe(1 + n);
      expect(new Set(monsters.map((m) => `${m.pos.x},${m.pos.y}`)).size).toBe(1 + n);
      for (const { pos } of monsters) {
        expect(floor.tiles[pos.y]![pos.x]).toBe('floor');
        const inStart =
          pos.x >= start.x && pos.x < start.x + start.w && pos.y >= start.y && pos.y < start.y + start.h;
        expect(inStart, `semente ${seed}`).toBe(false);
      }
    }
  });

  it('a mesma semente repete o mesmo jogo', () => {
    const [a, b] = [newGame(7), newGame(7)];
    expect(a.floor).toEqual(b.floor);
    expect(a.monsters).toEqual(b.monsters);
  });
});
