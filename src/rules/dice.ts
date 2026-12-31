import type { Rng } from './rng';

/** Soma de `count` dados de `sides` lados. */
export function roll(rng: Rng, count: number, sides: number): number {
  let total = 0;
  for (let i = 0; i < count; i++) total += rng.int(1, sides);
  return total;
}

export function d20(rng: Rng, mode: 'normal' | 'adv' | 'dis' = 'normal'): number {
  const first = rng.int(1, 20);
  if (mode === 'normal') return first;
  const second = rng.int(1, 20);
  return mode === 'adv' ? Math.max(first, second) : Math.min(first, second);
}
