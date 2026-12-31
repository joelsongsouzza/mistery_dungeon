import { d20, roll } from './dice';
import type { Rng } from './rng';
import type { Creature, DamageType } from './types';

export type AttackResult = {
  /** Valor natural do d20; o total é `roll + attacker.attack.bonus`. */
  roll: number;
  hit: boolean;
  crit: boolean;
  /** Dano rolado, antes da vulnerabilidade (quem aplica é `applyDamage`). */
  damage: number;
};

/** Rola o ataque e o dano, sem alterar o alvo. */
export function resolveAttack(rng: Rng, attacker: Creature, target: Creature): AttackResult {
  const { bonus, dice, mod } = attacker.attack;
  const natural = d20(rng, attacker.sapped ? 'dis' : 'normal');
  const crit = natural === 20;
  const hit = crit || (natural !== 1 && natural + bonus >= target.ac);
  if (!hit) return { roll: natural, hit, crit, damage: 0 };

  const [count, sides] = dice;
  const damage = roll(rng, crit ? count * 2 : count, sides) + mod;
  return { roll: natural, hit, crit, damage };
}

/** Tira PV do alvo; `fortitude` diz se o Undead Fortitude o segurou com 1 PV. */
export function applyDamage(
  rng: Rng,
  target: Creature,
  amount: number,
  type: DamageType,
  crit: boolean,
): { fortitude: boolean } {
  const taken = target.vulnerabilities.includes(type) ? amount * 2 : amount;
  target.hp = Math.max(0, target.hp - taken);

  if (target.hp > 0 || !target.undeadFortitude || type === 'radiant' || crit) {
    return { fortitude: false };
  }
  if (d20(rng) + target.conSave < 5 + taken) return { fortitude: false };

  target.hp = 1;
  return { fortitude: true };
}
