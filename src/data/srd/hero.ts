import { modifier, proficiencyBonus } from '../../rules/abilities';
import type { Creature, Pos } from '../../rules/types';

/** Humano Guerreiro de nível 1, com cota de malha, espada longa e escudo. */
const abilities = { str: 17, dex: 14, con: 14, int: 8, wis: 12, cha: 10 };

const proficiency = proficiencyBonus(1);
const CHAIN_MAIL_AC = 16;
const SHIELD_AC = 2;
const HIT_DIE = 10;

export function createHero(pos: Pos): Creature {
  const hp = HIT_DIE + modifier(abilities.con);
  return {
    id: 'hero',
    kind: 'hero',
    pos: { ...pos },
    hp,
    maxHp: hp,
    ac: CHAIN_MAIL_AC + SHIELD_AC,
    speed: 30,
    initiativeBonus: modifier(abilities.dex),
    conSave: modifier(abilities.con) + proficiency,
    attack: {
      bonus: modifier(abilities.str) + proficiency,
      dice: [1, 8],
      mod: modifier(abilities.str),
      type: 'slashing',
      sap: true,
    },
    vulnerabilities: [],
    undeadFortitude: false,
    movement: 0,
    reactionUsed: false,
    alerted: false,
  };
}
