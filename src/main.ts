import * as Phaser from 'phaser';
import { FLOORS, newGame } from './game/state';
import type { Action } from './game/turn';
import { detectLang, type Key, type Lang, t } from './i18n';
import { canSecondWind, keyToAction, needsConfirm } from './input/input';
import { CryptScene } from './scenes/CryptScene';
import './style.css';

const LOG_LINES = 4;

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const button = (id: string) => el<HTMLButtonElement>(id);
const credits = el<HTMLDialogElement>('credits');

// A semente é o único sorteio fora do `Rng` do jogo.
const seed = () => Math.floor(Math.random() * 2 ** 32);

let state = newGame(seed());
let lang: Lang = detectLang(navigator.language);

const scene = new CryptScene({
  state: () => state,
  changed: render,
  missText: () => t(lang, 'fx.miss'),
});

function render(): void {
  const say = (key: Key, params?: Record<string, string | number>) => t(lang, key, params);
  const { hero, status, floorNumber, turn, secondWindUses, reactionsOn } = state;

  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  el('hp').textContent = say('hud.hp', { hp: hero.hp, max: hero.maxHp });
  el('floor').textContent = say('hud.floor', { floor: floorNumber, total: FLOORS });
  el('turn').textContent = say('hud.turn', { turn });
  el('turn').dataset.turn = String(turn);
  el('log').setAttribute('aria-label', say('hud.log'));
  el('log').replaceChildren(
    ...state.log.slice(-LOG_LINES).map(({ key, params }) => {
      const line = document.createElement('li');
      line.textContent = t(lang, key, params);
      return line;
    }),
  );

  button('secondWind').textContent = say('button.secondWind', { uses: secondWindUses });
  button('secondWind').disabled = !canSecondWind(state);
  button('reactions').textContent = say(reactionsOn ? 'button.reactionsOn' : 'button.reactionsOff');
  button('reactions').disabled = status !== 'playing';
  button('language').textContent = say('button.language');
  button('newGame').textContent = say('button.newGame');
  button('openCredits').textContent = say('button.credits');

  el('end').hidden = status === 'playing';
  if (status !== 'playing') {
    el('endTitle').textContent = say(`end.${status}`);
    el('endText').textContent = say(`log.${status}`);
  }
  button('endNewGame').textContent = say('button.newGame');

  el('creditsTitle').textContent = say('credits.title');
  el('creditsSrd').textContent = say('credits.srd');
  el('creditsFan').textContent = say('credits.fan');
  button('closeCredits').textContent = say('button.close');
}

function restart(): void {
  state = newGame(seed());
  render();
  scene.rebuild();
}

const dispatch = (action: Action) => scene.dispatch(action);

button('secondWind').onclick = () => dispatch({ type: 'secondWind' });
button('reactions').onclick = () => dispatch({ type: 'toggleReactions' });
button('language').onclick = () => {
  lang = lang === 'pt' ? 'en' : 'pt';
  render();
};
button('newGame').onclick = () => {
  if (!needsConfirm(state) || window.confirm(t(lang, 'confirm.newGame'))) restart();
};
button('endNewGame').onclick = restart;
button('openCredits').onclick = () => {
  credits.showModal();
  // O foco vai para o botão Fechar, no fim; o texto começa do topo.
  credits.scrollTop = 0;
};
button('closeCredits').onclick = () => credits.close();
// Clicar não dá foco: assim o espaço continua sendo "esperar".
for (const b of document.querySelectorAll('button')) {
  b.addEventListener('pointerdown', (event) => event.preventDefault());
}

window.addEventListener('keydown', (event) => {
  if (credits.open || event.ctrlKey || event.metaKey || event.altKey) return;
  // Quem navega com Tab usa espaço para apertar o botão, não para esperar.
  if (event.key === ' ' && event.target instanceof HTMLButtonElement) return;
  const action = keyToAction(event.key);
  if (!action) return;
  event.preventDefault();
  if (!event.repeat) dispatch(action);
});

render();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  pixelArt: true,
  backgroundColor: '#0d0a13',
  banner: false,
  audio: { noAudio: true },
  input: { keyboard: false },
  scale: { parent: 'map', mode: Phaser.Scale.RESIZE },
  scene,
});

// O quadro do mapa muda de tamanho sozinho (girar o celular, redimensionar).
new ResizeObserver(() => {
  if (game.scale.getParentBounds()) game.scale.refresh();
}).observe(el('map'));
