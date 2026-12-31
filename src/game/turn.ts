import { canStep } from '../dungeon/grid';
import { roll } from '../rules/dice';
import type { Pos } from '../rules/types';
import { monstersAct } from './ai';
import { attack, type GameState, inReach, moveCreature, takeStairs } from './state';

export type Action =
  | { type: 'move'; dir: Pos }
  | { type: 'attack'; targetId: string }
  | { type: 'wait' }
  | { type: 'secondWind' }
  | { type: 'toggleReactions' };

/** O que o herói faz no turno, ou `null` se a jogada é inválida. */
function heroTurn(
  state: GameState,
  action: Extract<Action, { type: 'move' | 'attack' | 'wait' }>,
): (() => void) | null {
  const { floor, hero, monsters } = state;
  if (action.type === 'wait') return () => {};

  if (action.type === 'attack') {
    const target = monsters.find((m) => m.id === action.targetId);
    if (!target || !inReach(floor, hero.pos, target.pos)) return null;
    return () => attack(state, hero, target);
  }

  const to = { x: hero.pos.x + action.dir.x, y: hero.pos.y + action.dir.y };
  const target = monsters.find((m) => m.pos.x === to.x && m.pos.y === to.y);
  // Andar contra um monstro vira ataque.
  if (target) return heroTurn(state, { type: 'attack', targetId: target.id });
  if (!canStep(floor, hero.pos, action.dir)) return null;
  return () => {
    moveCreature(state, hero, to);
    // Um ataque de oportunidade pode ter impedido o passo.
    if (hero.pos.x === floor.stairs.x && hero.pos.y === floor.stairs.y && hero.hp > 0) {
      takeStairs(state);
    }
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

  if (action.type === 'toggleReactions') {
    state.reactionsOn = !state.reactionsOn;
    state.log.push({ key: state.reactionsOn ? 'log.reactionsOn' : 'log.reactionsOff' });
  } else if (action.type === 'secondWind') {
    secondWind(state);
  } else {
    const perform = heroTurn(state, action);
    if (!perform) return;
    state.turn++;
    state.bonusUsed = false;
    for (const creature of [state.hero, ...state.monsters]) creature.reactionUsed = false;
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
