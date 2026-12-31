import * as Phaser from 'phaser';
import type { GameState, LogEntry } from '../game/state';
import { act, type Action } from '../game/turn';
import { mapZoom, tapToAction } from '../input/input';
import type { Creature, Pos } from '../rules/types';
import { paint, type SpriteName, SPRITES } from './sprites';

const TILE = 16;
const STEP_MS = 120;
const LUNGE_MS = 90;
/** Quanto o atacante avança no golpe, em pixels do mundo. */
const LUNGE = 7;

/** Centro do quadrado, em pixels do mundo. */
const centre = (pos: Pos) => ({ x: pos.x * TILE + TILE / 2, y: pos.y * TILE + TILE / 2 });

export type CryptHost = {
  state(): GameState;
  /** Chamado depois de cada ação, para atualizar os textos na tela. */
  changed(): void;
  /** "errou", no idioma da tela. */
  missText(): string;
};

/** Só desenha o estado e transforma toque/clique em `Action`. */
export class CryptScene extends Phaser.Scene {
  private host: CryptHost;
  private tiles: Phaser.GameObjects.Image[] = [];
  private actors = new Map<string, Phaser.GameObjects.Image>();
  private labels: Phaser.GameObjects.Text[] = [];
  /** Setinha que mostra para onde o herói está virado. */
  private arrow!: Phaser.GameObjects.Triangle;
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
    const before = new Map([state.hero, ...state.monsters].map((c) => [c.id, c.pos]));
    const creatures = new Map([state.hero, ...state.monsters].map((c) => [c.id, c]));
    const logged = state.log.length;
    act(state, action);
    this.host.changed();
    if (state.floor !== floor) this.rebuild();
    // O registro só cresce: o que passou de `logged` é deste turno.
    else void this.animate(before, state.log.slice(logged), creatures);
  }

  update(): void {
    const state = this.host.state();
    const hero = this.actors.get(state.hero.id);
    if (!hero) return;
    const { x, y } = state.facing;
    const length = Math.hypot(x, y) || 1;
    this.arrow
      .setPosition(hero.x + (x / length) * 9, hero.y + (y / length) * 9)
      .setRotation(Math.atan2(y, x));
  }

  /** Redesenha tudo: mapa novo (outro andar ou outro jogo). */
  rebuild(): void {
    this.tweens.killAll();
    this.busy = false;
    for (const object of [...this.tiles, ...this.actors.values(), ...this.labels]) object.destroy();
    this.labels = [];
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

    // Triângulo apontando para a direita; `update` gira conforme o herói.
    this.arrow?.destroy();
    this.arrow = this.add.triangle(0, 0, 0, 0, 4, 3, 0, 6, 0xf2d16b).setDepth(1);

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

  /** Texto que sobe e some sobre uma criatura ("errou", dano). */
  private float(on: Creature, text: string, color: string): void {
    const { x, y } = centre(on.pos);
    const label = this.add
      .text(x, y - TILE / 4, text, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '8px',
        fontStyle: 'bold',
        color,
        stroke: '#14101c',
        strokeThickness: 2,
        // Desenhado já no tamanho ampliado, para não borrar.
        resolution: this.cameras.main.zoom,
      })
      .setOrigin(0.5)
      .setDepth(2);
    this.labels.push(label);
    this.tweens.add({
      targets: label,
      y: y - TILE,
      alpha: { from: 1, to: 0.3 },
      duration: STEP_MS * 4,
      onComplete: () => {
        label.destroy();
        this.labels = this.labels.filter((l) => l !== label);
      },
    });
  }

  /** `tween` que dá para esperar; `rebuild` mata todos e libera a entrada. */
  private play(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((done) => {
      this.tweens.add({ ...config, onComplete: () => done() });
    });
  }

  /** O golpe de uma criatura: avança, e quem foi acertado pisca, treme e mostra o dano. */
  private async strike(at: NonNullable<LogEntry['at']>, creatures: Map<string, Creature>): Promise<void> {
    const state = this.host.state();
    const attacker = creatures.get(at.attacker)!;
    const target = at.target ? creatures.get(at.target) : undefined;
    const image = this.actors.get(attacker.id)!;
    const toward = target
      ? { x: Math.sign(target.pos.x - attacker.pos.x), y: Math.sign(target.pos.y - attacker.pos.y) }
      : state.facing;
    await this.play({
      targets: image,
      x: image.x + toward.x * LUNGE,
      y: image.y + toward.y * LUNGE,
      yoyo: true,
      duration: LUNGE_MS,
    });
    if (!target) return;
    if (at.damage === undefined) {
      this.float(target, this.host.missText(), '#ece6d0');
      return;
    }

    const hit = this.actors.get(target.id)!;
    const hero = target.id === state.hero.id;
    this.float(target, `-${at.damage}`, hero ? '#ff6b6b' : '#ffd166');
    if (hero) this.cameras.main.shake(180, 0.008);
    hit.setTint(0xff4444).setTintMode(Phaser.TintModes.FILL);
    await this.play({ targets: hit, x: hit.x + 2, yoyo: true, repeat: 2, duration: 40 });
    hit.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
  }

  /** Na ordem do jogo: golpe do herói, passos (todos juntos), golpes dos monstros um a um. */
  private async animate(
    before: Map<string, Pos>,
    entries: LogEntry[],
    creatures: Map<string, Creature>,
  ): Promise<void> {
    this.busy = true;
    const state = this.host.state();
    const strikes = entries.flatMap((e) => (e.at ? [e.at] : []));
    const byHero = strikes.filter((at) => at.attacker === state.hero.id);
    const byMonsters = strikes.filter((at) => at.attacker !== state.hero.id);

    for (const at of byHero) await this.strike(at, creatures);
    await this.removeFallen();

    const steps = [...this.actors].flatMap(([id, image]) => {
      const creature = creatures.get(id)!;
      if (creature.pos === before.get(id)) return [];
      return [this.play({ targets: image, ...centre(creature.pos), duration: STEP_MS })];
    });
    await Promise.all(steps);

    for (const at of byMonsters) await this.strike(at, creatures);
    const hero = this.actors.get(state.hero.id)!;
    if (state.hero.hp <= 0) hero.setTint(0xaa3333).setAngle(90);
    this.busy = false;
  }

  /** Apaga os monstros que caíram. */
  private async removeFallen(): Promise<void> {
    const alive = new Set(this.host.state().monsters.map((m) => m.id));
    const fallen = [...this.actors].filter(([id]) => id !== this.host.state().hero.id && !alive.has(id));
    await Promise.all(
      fallen.map(async ([id, image]) => {
        await this.play({ targets: image, alpha: 0, duration: STEP_MS });
        this.actors.delete(id);
        image.destroy();
      }),
    );
  }

  private fit(): void {
    const { width, height } = this.scale.gameSize;
    this.cameras.main.setZoom(mapZoom(width, height));
  }
}
