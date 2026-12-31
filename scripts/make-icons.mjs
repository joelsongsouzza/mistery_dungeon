// Gera os ícones do app (desenho nosso). Uso: node scripts/make-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

// Caveira na porta de uma cripta, 16x16. O desenho fica no miolo porque o
// Android recorta as bordas (ícone "maskable").
const ART = [
  '................',
  '................',
  '......bbbb......',
  '....bbkkkkbb....',
  '...bkooooookb...',
  '...boooooooob...',
  '...bokkookkob...',
  '...bokkookkob...',
  '...boooooooob...',
  '...bkookkookb...',
  '...bkokookokb...',
  '...bkkkkkkkkb...',
  '....yyyyyyyy....',
  '.....mmmmmm.....',
  '................',
  '................',
];

const PALETTE = {
  '.': [21, 17, 31], // fundo
  b: [122, 106, 138], // pedra
  k: [13, 10, 19], // escuro
  o: [236, 230, 208], // osso
  y: [242, 201, 76], // degrau iluminado
  m: [107, 74, 50], // degrau
};

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(data.length + 12);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), data.length + 8);
  return out;
}

/** PNG RGB quadrado, com o desenho ampliado por um fator inteiro e centralizado. */
function png(size) {
  const scale = Math.floor(size / 16);
  const margin = Math.floor((size - scale * 16) / 2);
  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 3); // o 1º byte é o filtro (0 = nenhum)
    for (let x = 0; x < size; x++) {
      const letter = ART[Math.floor((y - margin) / scale)]?.[Math.floor((x - margin) / scale)];
      row.set(PALETTE[letter ?? '.'], 1 + x * 3);
    }
    rows.push(row);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const out = new URL('../public/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]]) {
  writeFileSync(new URL(`${name}.png`, out), png(size));
}
