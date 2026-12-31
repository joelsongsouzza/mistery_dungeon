import { distance, lineOfSight, nextStep } from '../dungeon/grid';
import type { Creature } from '../rules/types';
import { attack, type GameState, inReach } from './state';

const SIGHT = 8;
/** Deslocamento que um passo de 1 quadrado exige e gasta. */
const STEP_COST = 30;

/** Se o monstro sabe do herói; na primeira vez que o vê, avisa no registro. */
function ready(state: GameState, monster: Creature): boolean {
  const { floor, hero } = state;
  if (monster.alerted) return true;
  if (distance(monster.pos, hero.pos) > SIGHT || !lineOfSight(floor, monster.pos, hero.pos)) {
    return false;
  }
  monster.alerted = true;
  state.log.push({ key: 'log.spotted', params: { monster: monster.kind } });
  return true;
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
      monster.pos = { ...step };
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
