export type Pos = { x: number; y: number };

export type DamageType = 'slashing' | 'piercing' | 'bludgeoning' | 'radiant';

export type CreatureKind = 'hero' | 'skeleton' | 'zombie';

export type Attack = {
  bonus: number;
  /** [quantidade, lados]: [1, 8] é 1d8. */
  dice: [number, number];
  mod: number;
  type: DamageType;
  /** Maestria Sap: quem é acertado tem desvantagem no próximo ataque. */
  sap?: boolean;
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
  /** Desvantagem no próximo ataque (Sap), até o turno seguinte de quem acertou. */
  sapped?: boolean;
};
