import { en } from './en';
import { pt } from './pt';

export type Lang = 'pt' | 'en';
export type Key = keyof typeof pt;

const DICTIONARIES: Record<Lang, Record<string, string>> = { pt, en };

/** Parâmetros que chegam como `CreatureKind` e precisam de tradução. */
const KIND_PARAMS = new Set(['attacker', 'target', 'monster']);

/** Português para qualquer `pt-*`; inglês para o resto. */
export function detectLang(tag: string): Lang {
  return tag.toLowerCase().split('-')[0] === 'pt' ? 'pt' : 'en';
}

/** Texto da chave no idioma, com `{nome}` trocado pelo parâmetro. */
export function t(lang: Lang, key: string, params: Record<string, string | number> = {}): string {
  const text = DICTIONARIES[lang][key] ?? key;
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => {
    const value = params[name];
    if (value === undefined) return whole;
    return KIND_PARAMS.has(name) ? t(lang, `kind.${value}`) : String(value);
  });
}
