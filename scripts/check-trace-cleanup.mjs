import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { cleanTraceEdges, cleanTraceAlpha, prepareTracePixels } = require('../image-to-formula/trace-cleanup.js');
require('../image-to-formula/vendor/vtracer.js');

const width = 64, height = 64;
function fixture(pixel) {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    data.set(pixel(x, y), (y * width + x) * 4);
  }
  return data;
}
const rgba = (r, g, b, a = 255) => [r, g, b, a];
const dark = rgba(34, 40, 72), light = rgba(228, 173, 122), fringe = rgba(111, 93, 92);
const diagonal = fixture((x, y) => x + y < 62 ? dark : x + y === 62 ? fringe : light);
const original = diagonal.slice();
const clean = cleanTraceEdges(diagonal, width, height);
assert.deepEqual(diagonal, original, 'must not mutate the input');
let replaced = 0;
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  const i = (y * width + x) * 4;
  if (clean[i] !== diagonal[i]) {
    replaced++;
    assert.equal(x + y, 62, 'only edge-fringe pixels may change');
  }
}
assert.ok(replaced >= 45, 'most of the synthetic fringe should be removed');
const options = { hierarchical: 'stacked', mode: 'spline', filterSpeckle: 2,
  colorPrecision: 8, layerDifference: 12, lengthThreshold: 3.5, spliceThreshold: 25, pathPrecision: 2, optimize: 0 };
const trace = raster => globalThis.VTracer.convertPixels(raster, width, height, options);
const straight = fixture(x => x < 31 ? dark : x === 31 ? fringe : light);
const before = trace(straight), after = trace(cleanTraceEdges(straight, width, height));
const paints = svg => [...svg.matchAll(/fill="(#[0-9a-f]+)"/gi)].map(match => match[1].toLowerCase()).sort();
const shapes = svg => [...svg.matchAll(/ d="([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(shapes(after), shapes(before), 'keep the traced geometry unchanged');
assert.notDeepEqual(paints(before), ['#222848', '#e4ad7a']);
assert.deepEqual(paints(after), ['#222848', '#e4ad7a'], 'keep the exact base colors instead of tinted edge averages');

for (const [label, raster] of [
  ['smooth gradient', fixture(x => rgba(x * 4, x * 3, x * 2))],
  ['one-pixel distinct ink', fixture((x, y) => y === 24 ? rgba(14, 21, 16) : x < 30 ? dark : light)],
  ['transparent hole', fixture((x, y) => (x - 32) ** 2 + (y - 32) ** 2 < 81 ? rgba(0, 0, 0, 0) : light)],
  ['graded alpha', fixture(x => rgba(110, 93, 92, x * 4))]
]) assert.deepEqual(cleanTraceEdges(raster, width, height), raster, label);
console.log('PASS trace cleanup: ' + replaced + ' fringe pixels; exact flat colors, unchanged contours, gradients, ink and alpha.');

// Execute the actual worker entry point in a Worker-like JS context.
const { readFileSync } = await import('node:fs');
const { runInNewContext } = await import('node:vm');
let reply;
const worker = {
  Uint8Array,
  self: { postMessage: message => { reply = message; } },
  importScripts(...files) {
    assert.deepEqual(files.map(file => file.split('?')[0]), ['vendor/vtracer.js', 'trace-cleanup.js']);
  },
  VTracer: globalThis.VTracer,
  EquationTraceCleanup: { prepareTracePixels }
};
runInNewContext(readFileSync(new URL('../image-to-formula/vector-worker.js', import.meta.url), 'utf8'), worker);
worker.self.onmessage({ data: { pixels: straight, width, height, options } });
assert.equal(reply.svg, after, 'default worker route uses clean input');
const noFilter = { ...options, filterSpeckle: 0 };
worker.self.onmessage({ data: { pixels: straight, width, height, options: noFilter } });
assert.equal(reply.svg, globalThis.VTracer.convertPixels(straight, width, height, noFilter),
  'disabling the existing filter keeps raw tracing');
const appSource = readFileSync(new URL('../image-to-formula/app.js', import.meta.url), 'utf8');
assert.match(appSource, /\bspliceThreshold\s*:\s*25\b/, 'app.js must keep spliceThreshold: 25 to prevent curved ring overshoot');
console.log('PASS worker routing, spliceThreshold=25 guard, and filter-off behavior.');

// Mostly opaque artwork with low-alpha background noise and a supported wisp.
const matte = fixture((x, y) => x < 20 ? light : (x === 20 && y === 24) ? rgba(45, 77, 201, 64) :
  (x === 21 && y === 23) ? rgba(45, 77, 201, 12) : x >= 28 && x % 9 < 5 && y % 9 < 5 ? rgba(11, 28, 212, 8) : rgba(0, 0, 0, 0));
const matteCopy = matte.slice();
const matteClean = cleanTraceAlpha(matte, width, height);
const pixelAt = (data, x, y) => Array.from(data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4));
assert.deepEqual(matte, matteCopy, 'alpha pass must not mutate the input');
assert.deepEqual(pixelAt(matteClean, 28, 12), [0, 0, 0, 0], 'remove unsupported faint background');
assert.deepEqual(pixelAt(matteClean, 21, 23), pixelAt(matte, 21, 23), 'keep a diagonal AA pixel attached to a strand');
assert.deepEqual(pixelAt(matteClean, 20, 24), pixelAt(matte, 20, 24), 'keep the semitransparent strand');
assert.deepEqual(pixelAt(matteClean, 19, 24), pixelAt(matte, 19, 24), 'keep the opaque fill');

const glass = fixture((x, y) => x < 8 ? light : rgba(40, 99, 141, (x + y) % 4 === 0 ? 8 : 96));
assert.equal(cleanTraceAlpha(glass, width, height), glass, 'bypass substantially translucent artwork');
const soft = fixture(x => rgba(0, 120, 200, x + 8));
assert.equal(cleanTraceAlpha(soft, width, height), soft, 'bypass art without an opaque core');
const cleanOutline = fixture((x,y) => (x === 63 && y === 22) ? rgba(50, 120, 200, 8) :
  x < 15 ? light : rgba(0, 0, 0, 0));
assert.equal(cleanTraceAlpha(cleanOutline, width, height), cleanOutline, 'leave clean edges below the noise floor');
const hairline = fixture((x, y) => {
  const center = 32 + Math.sin(x * Math.PI / 32) * 6;
  const coverage = Math.max(0, Math.min(y + 0.5, center + 1.25) - Math.max(y - 0.5, center - 1.25));
  return coverage ? rgba(4, 104, 214, Math.round(coverage * 255)) : rgba(0, 0, 0, 0);
});
assert.equal(cleanTraceAlpha(hairline, width, height), hairline, 'preserve a 2.5px line and its AA');
assert.equal(cleanTraceAlpha(straight, width, height), straight, 'opaque trace inputs are unchanged');
worker.self.onmessage({ data: { pixels: matte, width, height, options } });
assert.equal(reply.svg, trace(prepareTracePixels(matte, width, height)), 'default worker routes through the alpha cleanup');
assert.notEqual(reply.svg, trace(cleanTraceEdges(matte, width, height)), 'transparency cleanup reaches VTracer');
worker.self.onmessage({ data: { pixels: matte, width, height, options: noFilter } });
assert.equal(reply.svg, globalThis.VTracer.convertPixels(matte, width, height, noFilter),
  'disabling the filter keeps original RGB and alpha');
console.log('PASS low-alpha background noise, connected strands, glass, clean outlines, 2.5px antialiasing and worker routing.');
