import type { Creature, CreatureKind, Pos } from '../../rules/types';

export type MonsterKind = Exclude<CreatureKind, 'hero'>;

type MonsterStats = Pick<
  Creature,
  'maxHp' | 'ac' | 'speed' | 'initiativeBonus' | 'conSave' | 'attack' | 'vulnerabilities' | 'undeadFortitude'
>;

const MONSTERS: Record<MonsterKind, MonsterStats> = {
  skeleton: {
    ac: 14,
    maxHp: 13,
    speed: 30,
    initiativeBonus: 3,
    conSave: 2,
    attack: { bonus: 5, dice: [1, 6], mod: 3, type: 'piercing' },
    vulnerabilities: ['bludgeoning'],
    undeadFortitude: false,
  },
  zombie: {
    ac: 8,
    maxHp: 15,
    speed: 20,
    initiativeBonus: -2,
    conSave: 3,
    attack: { bonus: 3, dice: [1, 8], mod: 1, type: 'bludgeoning' },
    vulnerabilities: [],
    undeadFortitude: true,
  },
};

export function createMonster(kind: MonsterKind, id: string, pos: Pos): Creature {
  const stats = structuredClone(MONSTERS[kind]);
  return {
    ...stats,
    id,
    kind,
    pos: { ...pos },
    hp: stats.maxHp,
    movement: 0,
    reactionUsed: false,
    alerted: false,
  };
}
