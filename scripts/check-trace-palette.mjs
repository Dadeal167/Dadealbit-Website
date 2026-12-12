import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInThisContext } from 'node:vm';

const require = createRequire(import.meta.url);
runInThisContext(readFileSync(new URL('../image-to-formula/vendor/svgpath.js', import.meta.url), 'utf8'));
const { fromSvg, desmosGraph } = require('../image-to-formula/vector.js');

const width = 192, height = 120;
function testDocument(colors, detail, continuous) {
  const data = new Uint8ClampedArray(width * height * 4);
  const children = [];
  function rectangle(color, x, y, w, h) {
    const attributes = { fill: color, d: `M${x},${y}h${w}v${h}h${-w}Z` };
    children.push({ localName: 'path', getAttribute: key => attributes[key] ?? null, children: [] });
    const rgba = [...color.slice(1).match(/../g).map(value => parseInt(value, 16)), 255];
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) data.set(rgba, (yy * width + xx) * 4);
  }
  for (const [i, color] of colors.entries()) rectangle(color, i * 24, 0, 24, height);
  if (continuous && Array.isArray(detail)) {
    detail.forEach((color, i) => rectangle(color, 11 + 50 * i, 22 + 9 * i, 34, 3));
  } else if (continuous) rectangle(detail, 11, 22, 42, 3);
  // Sparse same-colored specs have more total pixels than the continuous line.
  for (let y = 48; y < 110; y += 5) for (let x = 6; x < 160; x += 5) rectangle('#fc18cd', x, y, 1, 1);
  globalThis.DOMParser = class {
    parseFromString() { return { documentElement: { localName: 'svg', getAttribute: () => null, children } }; }
  };
  return () => ({ data, width, height });
}
const near = ['#efebdf', '#ece8dc', '#e9e5d9', '#e6e2d6', '#e3dfd3', '#e0dcd0', '#ddd9cd', '#dad6ca'];
for (const detail of ['#108fdd', '#a32432', '#198d59']) {
  const raster = testDocument(near, detail, true);
  const legacy = fromSvg('', width, height, 8);
  const protectedDrawing = fromSvg('', width, height, 8, raster);
  assert.ok(!legacy.palette.includes(detail) && protectedDrawing.palette.includes(detail), `retain connected detail ${detail}`);
  assert.ok(!protectedDrawing.palette.includes('#fc18cd'), 'do not reward scattered specks');
  assert.equal(protectedDrawing.palette.length, 8, 'respect the requested color cap');
  assert.deepEqual(protectedDrawing.regions.map(r => r.loops), legacy.regions.map(r => r.loops), 'never change curve geometry');
  assert.equal(desmosGraph(protectedDrawing).expressions.length, desmosGraph(legacy).expressions.length,
    'formula count and representation stay unchanged');
}
const raster = testDocument(near, '#108fdd', false);
assert.deepEqual(fromSvg('', width, height, 8, raster), fromSvg('', width, height, 8), 'leave noisy flat art unchanged');
assert.equal(fromSvg('', width, height, 64, () => { throw Error('unnecessary raster read'); }).palette.length, 9);
const distinct = ['#000000', '#fcfaff', '#ffdd00', '#df5417', '#682e73', '#a1f191', '#785743', '#365cca'];
const occupied = testDocument(distinct, '#00ebe3', true);
assert.deepEqual(fromSvg('', width, height, 8, occupied), fromSvg('', width, height, 8),
  'do not remove an already distinct palette color to add another');
const accents = ['#108fdd', '#a32432', '#198d59'];
const compact = testDocument(near, accents, true);
const compactBefore = fromSvg('', width, height, 8);
const compactAfter = fromSvg('', width, height, 8, compact);
assert.ok(accents.every(color => compactAfter.palette.includes(color) && !compactBefore.palette.includes(color)),
  'deduplicate similar large colors to retain three distinct details at once');
assert.equal(compactAfter.palette.length, 8);
assert.ok(!compactAfter.palette.includes('#fc18cd'), 'the compact palette must not reserve isolated noise');
assert.deepEqual(compactAfter.regions.map(r => r.loops), compactBefore.regions.map(r => r.loops));
console.log('PASS connected detail colors in three hues, palette cap, speckle rejection, geometry and occupied palettes.');
