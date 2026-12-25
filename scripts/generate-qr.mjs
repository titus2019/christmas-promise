import fs from 'node:fs';
import path from 'node:path';

const text = 'https://titus2019.github.io/christmas-promise/';
const version = 4;
const size = 17 + 4 * version;
const dataCodewords = 80;
const eccCodewords = 20;
const bits = [];
const pushBits = (value, length) => { for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1); };
const bytes = Buffer.from(text, 'utf8');
if (bytes.length > 78) throw new Error(`QR URL is too long for version ${version}-L (${bytes.length} bytes)`);
pushBits(0b0100, 4);
pushBits(bytes.length, 8);
for (const byte of bytes) pushBits(byte, 8);
for (let i = 0; i < Math.min(4, dataCodewords * 8 - bits.length); i++) bits.push(0);
while (bits.length % 8) bits.push(0);
const data = [];
for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((n, bit) => (n << 1) | bit, 0));
for (let pad = 0; data.length < dataCodewords; pad++) data.push(pad % 2 ? 0x11 : 0xec);

function multiply(a, b) {
  let result = 0;
  for (let i = 7; i >= 0; i--) {
    result = (result << 1) ^ ((result >>> 7) * 0x11d);
    if ((b >>> i) & 1) result ^= a;
  }
  return result;
}
let generator = [1];
let root = 1;
for (let i = 0; i < eccCodewords; i++) {
  const next = Array(generator.length + 1).fill(0);
  generator.forEach((value, index) => { next[index] ^= value; next[index + 1] ^= multiply(value, root); });
  generator = next;
  root = multiply(root, 2);
}
const remainder = Array(eccCodewords).fill(0);
for (const byte of data) {
  const factor = byte ^ remainder.shift();
  remainder.push(0);
  for (let i = 0; i < eccCodewords; i++) remainder[i] ^= multiply(generator[i + 1], factor);
}
const codewords = [...data, ...remainder];
const matrix = Array.from({ length: size }, () => Array(size).fill(null));
function set(x, y, dark) { if (x >= 0 && y >= 0 && x < size && y < size) matrix[y][x] = !!dark; }
function finder(left, top) {
  for (let dy = -1; dy <= 7; dy++) for (let dx = -1; dx <= 7; dx++) {
    const x = left + dx, y = top + dy;
    const inside = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
    const ring = inside && (dx === 0 || dx === 6 || dy === 0 || dy === 6);
    const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
    set(x, y, ring || core);
  }
}
finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
for (let i = 8; i < size - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(26 + dx, 26 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
const formatLocationsA = [];
for (let i = 0; i <= 5; i++) formatLocationsA.push([8, i]);
formatLocationsA.push([8, 7], [8, 8], [7, 8]);
for (let i = 9; i < 15; i++) formatLocationsA.push([14 - i, 8]);
const formatLocationsB = [];
for (let i = 0; i < 8; i++) formatLocationsB.push([size - 1 - i, 8]);
for (let i = 8; i < 15; i++) formatLocationsB.push([8, size - 15 + i]);
for (const [x, y] of [...formatLocationsA, ...formatLocationsB]) set(x, y, false);
set(8, size - 8, true);

const stream = codewords.flatMap(byte => Array.from({ length: 8 }, (_, i) => (byte >>> (7 - i)) & 1));
let bitIndex = 0, upward = true;
for (let right = size - 1; right >= 1; right -= 2) {
  if (right === 6) right--;
  for (let step = 0; step < size; step++) {
    const y = upward ? size - 1 - step : step;
    for (let offset = 0; offset < 2; offset++) {
      const x = right - offset;
      if (matrix[y][x] !== null) continue;
      const raw = bitIndex < stream.length ? stream[bitIndex] : 0;
      bitIndex++;
      set(x, y, raw ^ ((x + y) % 2 === 0 ? 1 : 0));
    }
  }
  upward = !upward;
}
const formatData = (1 << 3) | 0;
let formatRemainder = formatData << 10;
for (let bit = 14; bit >= 10; bit--) if ((formatRemainder >>> bit) & 1) formatRemainder ^= 0x537 << (bit - 10);
const format = ((formatData << 10) | formatRemainder) ^ 0x5412;
for (let i = 0; i < 15; i++) {
  const dark = ((format >>> i) & 1) !== 0;
  const [ax, ay] = formatLocationsA[i], [bx, by] = formatLocationsB[i];
  set(ax, ay, dark); set(bx, by, dark);
}
const quiet = 4, viewSize = size + quiet * 2;
const pathData = [];
for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (matrix[y][x]) pathData.push(`M${x + quiet} ${y + quiet}h1v1h-1z`);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="450" height="450" viewBox="0 0 ${viewSize} ${viewSize}" shape-rendering="crispEdges"><rect width="${viewSize}" height="${viewSize}" fill="#fff"/><path d="${pathData.join('')}" fill="#102b25"/></svg>\n`;
const out = path.resolve('assets/promise-qr.svg');
fs.writeFileSync(out, svg);
console.log(`Generated ${out} (${size}×${size} modules, ${bytes.length} URL bytes).`);
