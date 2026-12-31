import type { GameState } from '../game/state';
import { inReach } from '../game/state';
import type { Action } from '../game/turn';
import type { Pos } from '../rules/types';

const step = (x: number, y: number): Action => ({ type: 'move', dir: { x, y } });

const KEYS = new Map<string, Action>([
  ['arrowup', step(0, -1)],
  ['arrowdown', step(0, 1)],
  ['arrowleft', step(-1, 0)],
  ['arrowright', step(1, 0)],
  ['w', step(0, -1)],
  ['a', step(-1, 0)],
  ['s', step(0, 1)],
  ['d', step(1, 0)],
  ['q', step(-1, -1)],
  ['e', step(1, -1)],
  ['z', step(-1, 1)],
  ['c', step(1, 1)],
  [' ', { type: 'wait' }],
  ['f', { type: 'secondWind' }],
  ['x', { type: 'attack' }],
  ['j', { type: 'attack' }],
]);

/** Ação da tecla (`KeyboardEvent.key`), ou `null` se a tecla não é do jogo. */
export function keyToAction(key: string): Action | null {
  return KEYS.get(key.toLowerCase()) ?? null;
}

/** Ação de um toque ou clique no quadrado `tile` do mapa. */
export function tapToAction(state: GameState, tile: Pos): Action | null {
  const { floor, hero, monsters } = state;
  const dx = tile.x - hero.pos.x;
  const dy = tile.y - hero.pos.y;
  if (dx === 0 && dy === 0) return { type: 'wait' };

  const target = monsters.find((m) => m.pos.x === tile.x && m.pos.y === tile.y);
  if (target && inReach(floor, hero.pos, target.pos)) {
    return { type: 'attack', targetId: target.id };
  }
  // A mais próxima das 8 direções: um toque longe e quase reto anda reto.
  const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
  return step(Math.round(Math.cos(angle)), Math.round(Math.sin(angle)));
}

/** Se começar outro jogo jogaria fora uma partida em andamento. */
export function needsConfirm({ status, turn }: GameState): boolean {
  return status === 'playing' && turn > 0;
}

/** Zoom inteiro (pixel nítido): 3 só se couberem uns 12 quadrados no lado menor do mapa. */
export function mapZoom(width: number, height: number): number {
  const zoom = Math.floor(Math.min(width, height) / (16 * 12));
  return Math.min(Math.max(zoom, 2), 3);
}

/** Se o botão de Retomar o Fôlego faria alguma coisa agora. */
export function canSecondWind(state: GameState): boolean {
  const { status, bonusUsed, secondWindUses, hero } = state;
  return status === 'playing' && !bonusUsed && secondWindUses > 0 && hero.hp < hero.maxHp;
}
