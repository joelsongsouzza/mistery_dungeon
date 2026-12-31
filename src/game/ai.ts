import { distance, lineOfSight, nextStep } from '../dungeon/grid';
import { d20 } from '../rules/dice';
import type { Creature } from '../rules/types';
import { attack, type GameState, inReach, moveCreature } from './state';

const SIGHT = 8;
/** Deslocamento que um passo de 1 quadrado exige e gasta. */
const STEP_COST = 30;

/**
 * Na primeira vez que o monstro vê o herói, rola a iniciativa dos dois.
 * Devolve se o monstro já pode agir neste turno.
 */
function ready(state: GameState, monster: Creature): boolean {
  const { floor, hero, rng } = state;
  if (monster.alerted) return true;
  if (distance(monster.pos, hero.pos) > SIGHT || !lineOfSight(floor, monster.pos, hero.pos)) {
    return false;
  }
  monster.alerted = true;
  const heroTotal = d20(rng) + hero.initiativeBonus;
  const monsterTotal = d20(rng) + monster.initiativeBonus;
  state.log.push({ key: 'log.spotted', params: { monster: monster.kind, monsterTotal, heroTotal } });
  // Empate fica com o herói.
  return monsterTotal > heroTotal;
}

/** Ataca se o herói está ao alcance; senão anda na direção dele. */
function takeTurn(state: GameState, monster: Creature): void {
  monster.movement += monster.speed;
  if (inReach(state.floor, monster.pos, state.hero.pos)) {
    attack(state, monster, state.hero);
  } else if (monster.movement >= STEP_COST) {
    const occupied = [state.hero, ...state.monsters].filter((c) => c !== monster).map((c) => c.pos);
    const step = nextStep(state.floor, monster.pos, state.hero.pos, occupied);
    if (step) {
      monster.movement -= STEP_COST;
      moveCreature(state, monster, step);
    }
  }
  // A sobra passa para o turno seguinte (zumbi anda 2 de cada 3), sem acumular além de um passo.
  monster.movement = Math.min(monster.movement, STEP_COST);
}

export function monstersAct(state: GameState): void {
  // Cópia: um monstro pode cair no meio do turno e sair da lista.
  for (const monster of [...state.monsters]) {
    if (state.hero.hp <= 0) return;
    if (monster.hp > 0 && ready(state, monster)) takeTurn(state, monster);
  }
}
