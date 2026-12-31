/** Desenhos provisórios 16x16: cada letra é uma cor, ponto é transparente. */
const PALETTE: Record<string, string> = {
  k: '#14101c', // contorno
  f: '#4a4358', // chão
  g: '#554d65', // detalhe do chão
  w: '#221c2e', // junta da parede
  b: '#7a6a8a', // tijolo
  s: '#c9ccd6', // aço
  r: '#d0453b', // vermelho
  p: '#e8b48c', // pele
  u: '#3c6fd1', // azul
  o: '#ece6d0', // osso
  v: '#7fae5a', // verde
  m: '#6b4a32', // marrom
  y: '#f2c94c', // amarelo
};

const floor = [
  'gggggggggggggggg',
  'gfffffffffffffff',
  'gfffffffffffffff',
  'gfffffffffffffff',
  'gfffffffffgfffff',
  'gfffffffffffffff',
  'gfffffffffffffff',
  'gffffgffffffffff',
  'gfffffffffffffff',
  'gfffffffffffffff',
  'gfffffffffffffff',
  'gfffffffffffgfff',
  'gfffffffffffffff',
  'gfgfffffffffffff',
  'gfffffffffffffff',
  'gfffffffffffffff',
];

const brickA = 'bbbbbbbwbbbbbbbw';
const brickB = 'bbbwbbbbbbbwbbbb';
const mortar = 'wwwwwwwwwwwwwwww';
const wall = [
  brickA, brickA, brickA, mortar, brickB, brickB, brickB, mortar,
  brickA, brickA, brickA, mortar, brickB, brickB, brickB, mortar,
];

const stairs = [
  'kkkkkkkkkkkkkkkk',
  'kyyyyyyyyyyyyyyk',
  'kyyyyyyyyyyyyyyk',
  'kkkkyyyyyyyyyyyk',
  'kkkkbbbbbbbbbbbk',
  'kkkkbbbbbbbbbbbk',
  'kkkkkkkyyyyyyyyk',
  'kkkkkkkbbbbbbbbk',
  'kkkkkkkbbbbbbbbk',
  'kkkkkkkkkkyyyyyk',
  'kkkkkkkkkkbbbbbk',
  'kkkkkkkkkkbbbbbk',
  'kkkkkkkkkkkkkyyk',
  'kkkkkkkkkkkkkbbk',
  'kkkkkkkkkkkkkbbk',
  'kkkkkkkkkkkkkkkk',
];

const hero = [
  '................',
  '.....rrr........',
  '....kkkkkk......',
  '...kssssssk.s...',
  '...kskppksk.s...',
  '...kspppppk.s...',
  '....kkkkkk..s...',
  '..uuusuuusk.s...',
  '.uyyuuuuuusyyy..',
  '.uyyuuuuuu.pm...',
  '.uyyukmmku......',
  '..uu.uuuu.......',
  '.....ss.ss......',
  '.....ss.ss......',
  '....kkk.kkk.....',
  '................',
];

const skeleton = [
  '................',
  '.....kkkkkk.....',
  '....koooooook...',
  '....kokookook...',
  '....koooooook...',
  '.....kokokok....',
  '.......oo.......',
  '....ooooooo.....',
  '...o.o.oo.o.o...',
  '...o.ooooo..o...',
  '...o...o....s...',
  '......ooo...s...',
  '.....oo.oo..s...',
  '.....o...o......',
  '....oo...oo.....',
  '................',
];

const zombie = [
  '................',
  '......kkkkk.....',
  '.....kvvvvvk....',
  '.....kvrvvrk....',
  '.....kvvvvvk....',
  '......kvkkk.....',
  '....mmmvvmm.....',
  '...mmmmmmmmvvvv.',
  '...vmmkmmmmkkkk.',
  '...v.mmmmkm.....',
  '.....kmmmmk.....',
  '.....uuuuuu.....',
  '.....uu..uu.....',
  '.....vv..uu.....',
  '....kkk..kkk....',
  '................',
];

export const SPRITES = { floor, wall, stairs, hero, skeleton, zombie };

export type SpriteName = keyof typeof SPRITES;

/** Pinta um desenho num contexto 2D de 16x16. */
export function paint(ctx: CanvasRenderingContext2D, rows: string[]): void {
  rows.forEach((row, y) => {
    [...row].forEach((letter, x) => {
      const color = PALETTE[letter];
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    });
  });
}
