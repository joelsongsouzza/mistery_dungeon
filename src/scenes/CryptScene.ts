import * as Phaser from 'phaser';
import type { GameState } from '../game/state';
import { act, type Action } from '../game/turn';
import { tapToAction } from '../input/input';
import type { Creature, Pos } from '../rules/types';
import { paint, type SpriteName, SPRITES } from './sprites';

const TILE = 16;
const STEP_MS = 120;

/** Centro do quadrado, em pixels do mundo. */
const centre = (pos: Pos) => ({ x: pos.x * TILE + TILE / 2, y: pos.y * TILE + TILE / 2 });

export type CryptHost = {
  state(): GameState;
  /** Chamado depois de cada ação, para atualizar os textos na tela. */
  changed(): void;
};

/** Só desenha o estado e transforma toque/clique em `Action`. */
export class CryptScene extends Phaser.Scene {
  private host: CryptHost;
  private tiles: Phaser.GameObjects.Image[] = [];
  private actors = new Map<string, Phaser.GameObjects.Image>();
  /** Enquanto houver animação, a entrada é descartada. */
  private busy = false;

  constructor(host: CryptHost) {
    super('crypt');
    this.host = host;
  }

  create(): void {
    for (const [name, rows] of Object.entries(SPRITES)) {
      const texture = this.textures.createCanvas(name, TILE, TILE)!;
      paint(texture.context, rows);
      texture.refresh();
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.wasTouch && !pointer.leftButtonDown()) return;
      const world = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const tile = { x: Math.floor(world.x / TILE), y: Math.floor(world.y / TILE) };
      const action = tapToAction(this.host.state(), tile);
      if (action) this.dispatch(action);
    });

    this.scale.on(Phaser.Scale.Events.RESIZE, this.fit, this);
    this.fit();
    this.rebuild();
  }

  /** Aplica uma jogada e anima o resultado; ignorada durante uma animação. */
  dispatch(action: Action): void {
    // `actors` vazio: a cena ainda não desenhou o mapa.
    if (this.busy || this.actors.size === 0) return;
    const state = this.host.state();
    const { floor } = state;
    const before = new Map([state.hero, ...state.monsters].map((c) => [c.id, c.hp]));
    act(state, action);
    this.host.changed();
    if (state.floor !== floor) this.rebuild();
    else this.animate(before);
  }

  /** Redesenha tudo: mapa novo (outro andar ou outro jogo). */
  rebuild(): void {
    this.tweens.killAll();
    this.busy = false;
    for (const image of [...this.tiles, ...this.actors.values()]) image.destroy();
    this.actors.clear();

    const state = this.host.state();
    const { floor, hero } = state;
    this.tiles = floor.tiles.flatMap((row, y) =>
      row.flatMap((tile, x) => {
        // Só a parede que encosta no chão é desenhada: o resto fica escuro.
        const near = (dy: number) => floor.tiles[y + dy]?.slice(Math.max(0, x - 1), x + 2) ?? [];
        if (tile === 'wall' && ![-1, 0, 1].some((dy) => near(dy).includes('floor'))) return [];
        const stairs = x === floor.stairs.x && y === floor.stairs.y;
        const texture: SpriteName = stairs ? 'stairs' : tile;
        return [this.add.image(x * TILE, y * TILE, texture).setOrigin(0)];
      }),
    );
    for (const creature of [...state.monsters, hero]) this.addActor(creature);

    const camera = this.cameras.main;
    camera.startFollow(this.actors.get(hero.id)!, true);
    camera.centerOn(centre(hero.pos).x, centre(hero.pos).y);
  }

  private addActor(creature: Creature): void {
    const { x, y } = centre(creature.pos);
    const image = this.add.image(x, y, creature.kind);
    if (creature.hp <= 0) image.setTint(0xaa3333).setAngle(90);
    this.actors.set(creature.id, image);
  }

  /** Desliza quem andou, pisca quem levou dano e apaga quem caiu. */
  private animate(before: Map<string, number>): void {
    const state = this.host.state();
    const alive = new Map([state.hero, ...state.monsters].map((c) => [c.id, c]));
    const tweens: Phaser.Types.Tweens.TweenBuilderConfig[] = [];

    for (const [id, image] of this.actors) {
      const creature = alive.get(id);
      if (!creature) {
        this.actors.delete(id);
        tweens.push({ targets: image, alpha: 0, onComplete: () => image.destroy() });
        continue;
      }
      const { x, y } = centre(creature.pos);
      if (image.x !== x || image.y !== y) tweens.push({ targets: image, x, y });
      if (creature.hp < before.get(id)!) {
        tweens.push({ targets: image, alpha: 0.2, yoyo: true, duration: STEP_MS / 2 });
      }
      if (creature.hp <= 0) image.setTint(0xaa3333).setAngle(90);
    }

    if (tweens.length === 0) return;
    this.busy = true;
    let pending = tweens.length;
    for (const config of tweens) {
      const { onComplete } = config;
      this.tweens.add({
        duration: STEP_MS,
        ...config,
        onComplete: (...args) => {
          onComplete?.(...args);
          if (--pending === 0) this.busy = false;
        },
      });
    }
  }

  /** Zoom inteiro (pixel nítido) que mostra pelo menos 8 quadrados no lado menor. */
  private fit(): void {
    const { width, height } = this.scale.gameSize;
    const zoom = Math.floor(Math.min(width, height) / (TILE * 8));
    this.cameras.main.setZoom(Phaser.Math.Clamp(zoom, 2, 3));
  }
}
