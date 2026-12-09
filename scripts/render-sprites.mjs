// scripts/render-sprites.mjs
// Genera docs/art/unidades.png: figuras del mapa (×6) y retratos (×4) de cada unidad.
// Uso: node scripts/render-sprites.mjs          (regenera el PNG)
//      node scripts/render-sprites.mjs --check  (falla si el PNG no corresponde a los sprites; lo usa CI)
import { deflateSync, inflateSync } from 'node:zlib';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { UNIT_ART, unitFigure, unitPortrait } from '../src/art/sprites.js';

const out = new URL('../docs/art/unidades.png', import.meta.url);
const types = Object.keys(UNIT_ART);
const FS = 6, PS = 4, cellW = 32 * PS + 16, W = cellW * types.length, H = 24 * FS + 32 * PS + 40;
const img = Buffer.alloc(W * H * 3, 0); // fondo
const bg = [0x2a, 0x30, 0x40];
for (let i = 0; i < W * H; i++) img.set(bg, i * 3);
const blit = (pix, ox, oy, s) => pix.forEach((row, y) => row.forEach((c, x) => {
  if (!c) return; const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) img.set(v, ((oy + y * s + dy) * W + ox + x * s + dx) * 3);
}));
types.forEach((t, i) => { blit(unitFigure(t), i * cellW + (cellW - 16 * FS) / 2, 8, FS); blit(unitPortrait(t), i * cellW + 8, 24 * FS + 24, PS); });
const raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) img.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
const crc = (b) => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
// Compara píxeles y no bytes: otra versión de zlib puede comprimir distinto la misma imagen
if (process.argv.includes('--check')) {
  const png = existsSync(out) ? readFileSync(out) : Buffer.alloc(0);
  const idat = [];
  for (let at = 8; at < png.length;) {
    const length = png.readUInt32BE(at);
    if (png.toString('ascii', at + 4, at + 8) === 'IDAT') idat.push(png.subarray(at + 8, at + 8 + length));
    at += length + 12;
  }
  const same = idat.length > 0 && inflateSync(Buffer.concat(idat)).equals(raw) && png.readUInt32BE(16) === W && png.readUInt32BE(20) === H;
  if (!same) {
    console.error("docs/art/unidades.png está desactualizada: corre 'node scripts/render-sprites.mjs' y súbela.");
    process.exit(1);
  }
  console.log('docs/art/unidades.png al día');
} else {
  writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
  console.log(`docs/art/unidades.png (${types.join(', ')})`);
}
