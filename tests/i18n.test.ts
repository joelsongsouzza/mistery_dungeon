import { describe, expect, it } from 'vitest';
import { detectLang, t } from '../src/i18n';
import { en } from '../src/i18n/en';
import { pt } from '../src/i18n/pt';

const names = { attacker: 'hero', target: 'skeleton' };
const hit = { ...names, roll: 12, total: 17, damage: 8 };

/** Todas as chaves que src/game escreve no registro, com os parâmetros de cada uma. */
const LOG: [string, Record<string, string | number>?][] = [
  ['log.hit', hit],
  ['log.crit', hit],
  ['log.miss', { ...names, roll: 2, total: 7 }],
  ['log.vulnerable', { target: 'skeleton' }],
  ['log.fortitude', { target: 'zombie' }],
  ['log.death', { target: 'zombie' }],
  ['log.opportunity', names],
  ['log.spotted', { monster: 'zombie', monsterTotal: 9, heroTotal: 15 }],
  ['log.secondWind', { roll: 4, healed: 5 }],
  ['log.reactionsOn'],
  ['log.reactionsOff'],
  ['log.descend', { floor: 2 }],
  ['log.sap', { target: 'zombie' }],
  ['log.won'],
  ['fx.miss'],
  ['confirm.newGame'],
  ['log.lost'],
];

describe('detectLang', () => {
  it('português para pt, inglês para o resto', () => {
    expect(detectLang('pt-BR')).toBe('pt');
    expect(detectLang('pt')).toBe('pt');
    expect(detectLang('PT-pt')).toBe('pt');
    expect(detectLang('fr-FR')).toBe('en');
    expect(detectLang('en-US')).toBe('en');
    expect(detectLang('')).toBe('en');
  });
});

describe('dicionários', () => {
  it('pt e en têm exatamente as mesmas chaves, nenhuma vazia', () => {
    expect(Object.keys(pt).sort()).toEqual(Object.keys(en).sort());
    for (const text of [...Object.values(pt), ...Object.values(en)]) expect(text).not.toBe('');
  });
});

describe('t', () => {
  it.each(LOG)('%s é traduzida por inteiro nos dois idiomas', (key, params) => {
    for (const lang of ['pt', 'en'] as const) {
      const text = t(lang, key, params);
      expect(text).not.toBe(key);
      expect(text).not.toMatch(/[{}]|hero|skeleton|zombie|kind\./);
      for (const value of Object.values(params ?? {})) {
        if (typeof value === 'number') expect(text).toContain(String(value));
      }
    }
  });

  it('textos de vitória e de descanso', () => {
    expect(t('pt', 'log.won')).toBe('Você escapou da cripta!');
    expect(t('pt', 'log.descend', { floor: 2 })).toMatch(/PV.*Fôlego/);
    expect(t('en', 'log.descend', { floor: 2 })).toMatch(/HP.*Second Wind/);
  });

  it('traduz os nomes das criaturas', () => {
    expect(t('pt', 'log.death', { target: 'skeleton' })).toContain('Esqueleto');
    expect(t('en', 'log.death', { target: 'zombie' })).toContain('Zombie');
  });

  it('os avisos legais são o texto do SPEC, igual nos dois idiomas', () => {
    expect(t('pt', 'credits.fan')).toBe(
      'Mystery Dungeon is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.',
    );
    expect(t('en', 'credits.srd')).toBe(
      'This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.',
    );
    expect(t('pt', 'credits.srd')).toBe(t('en', 'credits.srd'));
    expect(t('en', 'credits.fan')).toBe(t('pt', 'credits.fan'));
  });
});
