import { canStep } from '../dungeon/grid';
import { roll } from '../rules/dice';
import type { Pos } from '../rules/types';
import { monstersAct } from './ai';
import { attack, type GameState, inReach, takeStairs } from './state';

export type Action =
  | { type: 'move'; dir: Pos }
  /** Sem `targetId`: golpeia para onde o herói está virado. */
  | { type: 'attack'; targetId?: string }
  | { type: 'wait' }
  | { type: 'secondWind' };

/** Vira o herói na direção de `to` (um quadrado vizinho). */
function face(state: GameState, to: Pos): void {
  const { pos } = state.hero;
  state.facing = { x: Math.sign(to.x - pos.x), y: Math.sign(to.y - pos.y) };
}

/** O que o herói faz no turno, ou `null` se a jogada não gasta turno. */
function heroTurn(
  state: GameState,
  action: Extract<Action, { type: 'move' | 'attack' | 'wait' }>,
): (() => void) | null {
  const { floor, hero, monsters, facing } = state;
  if (action.type === 'wait') return () => {};

  if (action.type === 'attack') {
    const reachable = monsters.filter((m) => inReach(floor, hero.pos, m.pos));
    const front = reachable.find(
      (m) => m.pos.x === hero.pos.x + facing.x && m.pos.y === hero.pos.y + facing.y,
    );
    const target = action.targetId
      ? reachable.find((m) => m.id === action.targetId)
      : (front ?? reachable[0]);
    if (target) {
      face(state, target.pos);
      return () => attack(state, hero, target);
    }
    if (action.targetId) return null;
    return () => {
      state.log.push({ key: 'log.whiff', params: { attacker: hero.kind }, at: { attacker: hero.id } });
    };
  }

  const { dir } = action;
  if (Math.abs(dir.x) > 1 || Math.abs(dir.y) > 1) return null;
  const to = { x: hero.pos.x + dir.x, y: hero.pos.y + dir.y };
  face(state, to);
  // Como no Mystery Dungeon, andar contra um monstro não ataca: só vira para ele.
  if (monsters.some((m) => m.pos.x === to.x && m.pos.y === to.y)) return null;
  if (!canStep(floor, hero.pos, dir)) return null;
  return () => {
    hero.pos = to;
    if (to.x === floor.stairs.x && to.y === floor.stairs.y) takeStairs(state);
  };
}

/** Ação bônus: não gasta turno. */
function secondWind(state: GameState): void {
  const { hero } = state;
  if (state.bonusUsed || state.secondWindUses <= 0 || hero.hp >= hero.maxHp) return;
  state.bonusUsed = true;
  state.secondWindUses--;

  const rolled = roll(state.rng, 1, 10);
  const healed = Math.min(rolled + 1, hero.maxHp - hero.hp);
  hero.hp += healed;
  state.log.push({ key: 'log.secondWind', params: { roll: rolled, healed } });
}

/** Aplica a jogada; se ela gasta o turno, os monstros agem em seguida. */
export function act(state: GameState, action: Action): void {
  if (state.status !== 'playing') return;

  if (action.type === 'secondWind') {
    secondWind(state);
  } else {
    const perform = heroTurn(state, action);
    if (!perform) return;
    state.turn++;
    state.bonusUsed = false;
    // Sap dura até o começo do próximo turno de quem acertou (só o herói tem a maestria).
    for (const monster of state.monsters) monster.sapped = false;
    const { floor } = state;
    perform();
    // Quem acabou de chegar a um andar novo não é atacado no mesmo turno.
    if (state.status === 'playing' && state.floor === floor) monstersAct(state);
    if (state.hero.hp <= 0) {
      state.status = 'lost';
      state.log.push({ key: 'log.lost' });
    }
  }
}
