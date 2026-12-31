export type Pos = { x: number; y: number };

export type DamageType = 'slashing' | 'piercing' | 'bludgeoning' | 'radiant';

export type CreatureKind = 'hero' | 'skeleton' | 'zombie';

export type Attack = {
  bonus: number;
  /** [quantidade, lados]: [1, 8] é 1d8. */
  dice: [number, number];
  mod: number;
  type: DamageType;
};

export type Creature = {
  id: string;
  kind: CreatureKind;
  pos: Pos;
  hp: number;
  maxHp: number;
  ac: number;
  speed: number;
  initiativeBonus: number;
  conSave: number;
  attack: Attack;
  vulnerabilities: DamageType[];
  undeadFortitude: boolean;
  movement: number;
  reactionUsed: boolean;
  alerted: boolean;
};
