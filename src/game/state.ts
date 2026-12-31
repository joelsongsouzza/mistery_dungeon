import { createHero } from '../data/srd/hero';
import { createMonster, type MonsterKind } from '../data/srd/monsters';
import { generateFloor } from '../dungeon/generate';
import { distance, lineOfSight } from '../dungeon/grid';
import type { Floor } from '../dungeon/types';
import { applyDamage, resolveAttack } from '../rules/combat';
import { createRng, type Rng } from '../rules/rng';
import type { Creature, Pos } from '../rules/types';

export type LogEntry = { key: string; params?: Record<string, string | number> };

export type GameState = {
  rng: Rng;
  floorNumber: number;
  floor: Floor;
  hero: Creature;
  /** Só os vivos: quem cai sai da lista. */
  monsters: Creature[];
  turn: number;
  log: LogEntry[];
  status: 'playing' | 'won' | 'lost';
  /** Usos de Retomar o Fôlego que restam. */
  secondWindUses: number;
  bonusUsed: boolean;
  reactionsOn: boolean;
};

/** `3 + floorNumber` monstros, metade zumbis, em qualquer sala menos a inicial. */
export function spawnMonsters(rng: Rng, floor: Floor, floorNumber: number): Creature[] {
  const free = floor.rooms.slice(1).flatMap((room) =>
    Array.from({ length: room.w * room.h }, (_, i) => ({
      x: room.x + (i % room.w),
      y: room.y + Math.floor(i / room.w),
    })),
  );
  const count = 3 + floorNumber;
  return Array.from({ length: count }, (_, i) => {
    const kind: MonsterKind = i < Math.floor(count / 2) ? 'zombie' : 'skeleton';
    const [pos] = free.splice(rng.int(0, free.length - 1), 1);
    return createMonster(kind, `${kind}-${floorNumber}-${i}`, pos!);
  });
}

export function newGame(seed: number): GameState {
  const rng = createRng(seed);
  const floor = generateFloor(rng);
  return {
    rng,
    floorNumber: 1,
    floor,
    hero: createHero(floor.start),
    monsters: spawnMonsters(rng, floor, 1),
    turn: 0,
    log: [],
    status: 'playing',
    secondWindUses: 2,
    bonusUsed: false,
    reactionsOn: true,
  };
}

const LAST_FLOOR = 3;

/** O herói chegou à escada: desce um andar ou, no último, vence. PV e usos ficam. */
export function takeStairs(state: GameState): void {
  if (state.floorNumber === LAST_FLOOR) {
    state.status = 'won';
    state.log.push({ key: 'log.won' });
    return;
  }
  state.floorNumber++;
  state.floor = generateFloor(state.rng);
  state.hero.pos = { ...state.floor.start };
  state.monsters = spawnMonsters(state.rng, state.floor, state.floorNumber);
  state.log.push({ key: 'log.descend', params: { floor: state.floorNumber } });
}

/** Alcance corpo a corpo: quadrado vizinho (diagonal conta) e à vista. */
export function inReach(floor: Floor, a: Pos, b: Pos): boolean {
  return distance(a, b) === 1 && lineOfSight(floor, a, b);
}

/** Resolve um ataque e registra o resultado; não faz nada se um dos dois já caiu. */
export function attack(state: GameState, attacker: Creature, target: Creature): void {
  if (attacker.hp <= 0 || target.hp <= 0) return;

  const result = resolveAttack(state.rng, attacker, target);
  const names = { attacker: attacker.kind, target: target.kind };
  const rolls = { roll: result.roll, total: result.roll + attacker.attack.bonus };
  if (!result.hit) {
    state.log.push({ key: 'log.miss', params: { ...names, ...rolls } });
    return;
  }

  const key = result.crit ? 'log.crit' : 'log.hit';
  state.log.push({ key, params: { ...names, ...rolls, damage: result.damage } });
  const { type } = attacker.attack;
  if (target.vulnerabilities.includes(type)) {
    state.log.push({ key: 'log.vulnerable', params: { target: target.kind } });
  }

  const { fortitude } = applyDamage(state.rng, target, result.damage, type, result.crit);
  if (fortitude) state.log.push({ key: 'log.fortitude', params: { target: target.kind } });
  if (target.hp > 0) return;

  state.log.push({ key: 'log.death', params: { target: target.kind } });
  state.monsters = state.monsters.filter((m) => m !== target);
}

/**
 * Move a criatura 1 quadrado (o destino já validado). Cada inimigo que perde o
 * alcance ataca antes, se ainda tiver a reação; quem cai não sai do lugar.
 */
export function moveCreature(state: GameState, mover: Creature, to: Pos): void {
  const enemies = mover === state.hero ? state.monsters : state.reactionsOn ? [state.hero] : [];
  for (const enemy of [...enemies]) {
    if (mover.hp <= 0) return;
    if (enemy.hp <= 0 || enemy.reactionUsed) continue;
    if (!inReach(state.floor, enemy.pos, mover.pos) || inReach(state.floor, enemy.pos, to)) continue;
    enemy.reactionUsed = true;
    state.log.push({ key: 'log.opportunity', params: { attacker: enemy.kind, target: mover.kind } });
    attack(state, enemy, mover);
  }
  if (mover.hp > 0) mover.pos = { ...to };
}
