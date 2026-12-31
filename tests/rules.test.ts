import { describe, expect, it } from 'vitest';
import { createHero } from '../src/data/srd/hero';
import { createMonster } from '../src/data/srd/monsters';
import { modifier, proficiencyBonus } from '../src/rules/abilities';
import { applyDamage, resolveAttack } from '../src/rules/combat';
import { d20, roll } from '../src/rules/dice';
import { createRng, type Rng } from '../src/rules/rng';

/** Rng falso: devolve os valores da fila, na ordem, e acusa sorteios a mais. */
function fakeRng(...values: number[]): Rng & { left(): number } {
  const queue = [...values];
  return {
    int(min, max) {
      const value = queue.shift();
      if (value === undefined) throw new Error('fila do Rng falso vazia');
      if (value < min || value > max) throw new Error(`${value} fora de ${min}..${max}`);
      return value;
    },
    left: () => queue.length,
  };
}

const origin = { x: 0, y: 0 };
const hero = () => createHero(origin);
const zombie = () => createMonster('zombie', 'z1', origin);
const skeleton = () => createMonster('skeleton', 's1', origin);

describe('atributos', () => {
  it('calcula o modificador', () => {
    expect(modifier(17)).toBe(3);
    expect(modifier(8)).toBe(-1);
  });

  it('calcula o bônus de proficiência', () => {
    expect(proficiencyBonus(1)).toBe(2);
    expect(proficiencyBonus(5)).toBe(3);
  });
});

describe('dados', () => {
  it('soma vários dados', () => {
    expect(roll(fakeRng(2, 5), 2, 6)).toBe(7);
  });

  it('rola d20 normal, com vantagem e com desvantagem', () => {
    expect(d20(fakeRng(7))).toBe(7);
    expect(d20(fakeRng(7, 15), 'adv')).toBe(15);
    expect(d20(fakeRng(7, 15), 'dis')).toBe(7);
  });

  it('createRng repete a sequência com a mesma semente', () => {
    const sequence = (seed: number) => {
      const rng = createRng(seed);
      return Array.from({ length: 50 }, () => rng.int(1, 20));
    };
    expect(sequence(42)).toEqual(sequence(42));
    expect(sequence(42)).not.toEqual(sequence(43));
  });

  it('createRng cobre os dois limites sem passar deles', () => {
    const rng = createRng(1);
    const seen = new Set(Array.from({ length: 500 }, () => rng.int(1, 6)));
    expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('criaturas', () => {
  it('cria o herói com os valores do plano', () => {
    expect(createHero({ x: 2, y: 3 })).toEqual({
      id: 'hero',
      kind: 'hero',
      pos: { x: 2, y: 3 },
      hp: 12,
      maxHp: 12,
      ac: 19,
      speed: 30,
      initiativeBonus: 2,
      conSave: 4,
      attack: { bonus: 5, dice: [1, 8], mod: 3, type: 'slashing', sap: true },
      vulnerabilities: [],
      undeadFortitude: false,
      movement: 0,
      reactionUsed: false,
      alerted: false,
    });
  });

  it('cria o esqueleto e o zumbi com os valores do plano', () => {
    expect(createMonster('skeleton', 's1', origin)).toMatchObject({
      id: 's1',
      kind: 'skeleton',
      hp: 13,
      maxHp: 13,
      ac: 14,
      speed: 30,
      initiativeBonus: 3,
      conSave: 2,
      attack: { bonus: 5, dice: [1, 6], mod: 3, type: 'piercing' },
      vulnerabilities: ['bludgeoning'],
      undeadFortitude: false,
    });
    expect(createMonster('zombie', 'z1', origin)).toMatchObject({
      id: 'z1',
      kind: 'zombie',
      hp: 15,
      maxHp: 15,
      ac: 8,
      speed: 20,
      initiativeBonus: -2,
      conSave: 3,
      attack: { bonus: 3, dice: [1, 8], mod: 1, type: 'bludgeoning' },
      vulnerabilities: [],
      undeadFortitude: true,
    });
  });

  it('não compartilha a posição recebida', () => {
    const pos = { x: 1, y: 1 };
    const creature = createHero(pos);
    pos.x = 9;
    expect(creature.pos).toEqual({ x: 1, y: 1 });
  });
});

describe('ataque', () => {
  it('20 natural acerta e dobra os dados, não o modificador, sem alterar o alvo', () => {
    const target = zombie();
    expect(resolveAttack(fakeRng(20, 8, 8), hero(), target)).toEqual({
      roll: 20,
      hit: true,
      crit: true,
      damage: 19,
    });
    expect(target.hp).toBe(15);
  });

  it('20 natural acerta mesmo com total abaixo da CA', () => {
    const target = { ...zombie(), ac: 40 };
    expect(resolveAttack(fakeRng(20, 1, 1), hero(), target).hit).toBe(true);
  });

  it('1 natural erra mesmo com total acima da CA, sem rolar dano', () => {
    const rng = fakeRng(1);
    const target = { ...zombie(), ac: 2 };
    expect(resolveAttack(rng, hero(), target)).toEqual({ roll: 1, hit: false, crit: false, damage: 0 });
  });

  it('total igual à CA acerta', () => {
    expect(resolveAttack(fakeRng(9, 4), hero(), skeleton())).toEqual({
      roll: 9,
      hit: true,
      crit: false,
      damage: 7,
    });
  });

  it('total abaixo da CA erra', () => {
    expect(resolveAttack(fakeRng(8), hero(), skeleton())).toEqual({
      roll: 8,
      hit: false,
      crit: false,
      damage: 0,
    });
  });
});

describe('desvantagem', () => {
  it('rola dois d20 e usa o menor, inclusive contra o 20', () => {
    const attacker = { ...skeleton(), sapped: true };
    expect(resolveAttack(fakeRng(20, 3), attacker, hero())).toMatchObject({ roll: 3, hit: false, crit: false });
  });
});

describe('dano', () => {
  it('dobra o dano em quem é vulnerável', () => {
    const target = skeleton();
    expect(applyDamage(fakeRng(), target, 4, 'bludgeoning', false)).toEqual({ fortitude: false });
    expect(target.hp).toBe(13 - 8);
  });

  it('não deixa os PV negativos', () => {
    const target = skeleton();
    applyDamage(fakeRng(), target, 50, 'slashing', false);
    expect(target.hp).toBe(0);
  });

  it('Undead Fortitude: salvaguarda boa deixa o zumbi com 1 PV', () => {
    const target = { ...zombie(), hp: 3 };
    expect(applyDamage(fakeRng(20), target, 3, 'slashing', false)).toEqual({ fortitude: true });
    expect(target.hp).toBe(1);
  });

  it('Undead Fortitude: a CD é 5 + dano (igual passa, abaixo falha)', () => {
    // dano 6 → CD 11; salvaguarda de Con +3
    const passes = { ...zombie(), hp: 3 };
    applyDamage(fakeRng(8), passes, 6, 'slashing', false);
    expect(passes.hp).toBe(1);

    const fails = { ...zombie(), hp: 3 };
    expect(applyDamage(fakeRng(7), fails, 6, 'slashing', false)).toEqual({ fortitude: false });
    expect(fails.hp).toBe(0);
  });

  it('Undead Fortitude não vale para dano radiante', () => {
    const target = { ...zombie(), hp: 3 };
    expect(applyDamage(fakeRng(), target, 3, 'radiant', false)).toEqual({ fortitude: false });
    expect(target.hp).toBe(0);
  });

  it('Undead Fortitude não vale para crítico', () => {
    const target = { ...zombie(), hp: 3 };
    expect(applyDamage(fakeRng(), target, 3, 'slashing', true)).toEqual({ fortitude: false });
    expect(target.hp).toBe(0);
  });
});
