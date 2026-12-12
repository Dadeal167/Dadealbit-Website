import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SITE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLAYWRIGHT_CANDIDATES = [
  process.env.PLAYWRIGHT_PATH,
  path.resolve(SITE_ROOT, '../Dadealbit/node_modules/playwright-core/index.mjs'),
  path.resolve(SITE_ROOT, 'node_modules/playwright-core/index.mjs'),
].filter(Boolean);

let playwrightPath = null;
for (const candidate of PLAYWRIGHT_CANDIDATES) {
  try {
    await fs.access(candidate);
    playwrightPath = candidate;
    break;
  } catch {}
}
assert.ok(playwrightPath, 'Could not locate playwright-core (set PLAYWRIGHT_PATH env var)');

const { chromium } = await import(pathToFileURL(playwrightPath).href);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const server = http.createServer(async (req, res) => {
  try {
    const clean = decodeURIComponent((req.url || '/').split('?')[0]);
    let rel = clean === '/' ? 'index.html' : clean.replace(/^\/+/, '');
    if (rel.endsWith('/')) rel += 'index.html';
    const full = path.resolve(SITE_ROOT, rel);
    if (!full.startsWith(SITE_ROOT)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    const buf = await fs.readFile(full);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
    res.end(buf);
  } catch {
    res.writeHead(404);
    res.end('Not Found');
  }
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: 'msedge', headless: true });

try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 960 } });
  const errors = [];
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  // 1. Live HTTP Worker route: default Saturn + filter toggle round-trip
  await page.goto(`${baseUrl}/image-to-formula/index.html`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.getElementById('status')?.textContent === '已生成', { timeout: 30000 });
  const initialCount = await page.locator('#result-preview svg path[data-region]').count();
  assert.ok(initialCount > 0 && initialCount <= 22, `Expected <=22 regions on default Saturn, got ${initialCount}`);

  await page.locator('details.art-advanced summary').click();
  await page.locator('#reduce-speckles').uncheck();
  await page.waitForFunction(() => document.getElementById('status')?.textContent === '已生成', { timeout: 30000 });
  const filterOffCount = await page.locator('#result-preview svg path[data-region]').count();
  assert.ok(filterOffCount > 100, `Expected unfiltered Saturn to have >100 regions, got ${filterOffCount}`);

  await page.locator('#reduce-speckles').check();
  await page.waitForFunction(() => document.getElementById('status')?.textContent === '已生成', { timeout: 30000 });
  const restoredCount = await page.locator('#result-preview svg path[data-region]').count();
  assert.equal(restoredCount, initialCount, 'Re-enabling filterSpeckle must restore identical region count');

  // 2. Quantitative local orange-bleed & RMSE regression on Saturn 768px & 480px (filter ON & OFF)
  await page.addScriptTag({ url: `${baseUrl}/image-to-formula/vendor/vtracer.js` });
  const metrics = await page.evaluate(async () => {
    const VTracer = window.VTracer;
    const { prepareTracePixels } = window.EquationTraceCleanup;
    const EquationVector = window.EquationVector;
    const sat = window.exampleImage();

    async function measure(maxSide, filterSpeckle) {
      const f = Math.min(1, maxSide / Math.max(sat.width, sat.height));
      const w = Math.round(sat.width * f);
      const h = Math.round(sat.height * f);
      const sc = document.createElement('canvas');
      sc.width = w;
      sc.height = h;
      const sctx = sc.getContext('2d', { willReadFrequently: true });
      sctx.imageSmoothingQuality = 'high';
      sctx.drawImage(sat, 0, 0, w, h);
      const sd = sctx.getImageData(0, 0, w, h);
      const raw = new Uint8Array(sd.data.buffer.slice(0));
      const input = filterSpeckle > 0 ? prepareTracePixels(raw, w, h) : raw;

      const opts = {
        hierarchical: 'stacked', mode: 'spline',
        filterSpeckle, colorPrecision: 8, layerDifference: 12,
        lengthThreshold: 3.5, spliceThreshold: 25, pathPrecision: 2, optimize: 0,
      };
      const rawSvg = VTracer.convertPixels(input, w, h, opts);
      const vec = EquationVector.fromSvg(rawSvg, w, h, 24, () => sd);
      const svg = EquationVector.toSvg(vec, false);

      const outCanvas = document.createElement('canvas');
      outCanvas.width = w;
      outCanvas.height = h;
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      try {
        const img = new Image();
        img.src = url;
        await img.decode();
        outCanvas.getContext('2d').drawImage(img, 0, 0);
      } finally {
        URL.revokeObjectURL(url);
      }
      const d = outCanvas.getContext('2d').getImageData(0, 0, w, h).data;
      let sse = 0, opaque = 0, orangeBleed = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (sd.data[i + 3] !== 255) continue;
        opaque++;
        const dr = sd.data[i] - d[i], dg = sd.data[i + 1] - d[i + 1], db = sd.data[i + 2] - d[i + 2];
        sse += (dr * dr + dg * dg + db * db) / 3;
        // Blue-purple Saturn ring pixel (#a5a9eb) wrongly showing underlying orange stacked base (#f1976c)
        if (sd.data[i + 2] > 200 && sd.data[i] < 200 && d[i] > 220 && d[i + 2] < 140) orangeBleed++;
      }
      const rawColors = new Set([...rawSvg.matchAll(/fill="(#[0-9a-f]{6})"/gi)].map(m => m[1].toLowerCase())).size;
      return {
        maxSide, filterSpeckle, size: `${w}x${h}`,
        rmseOpaque: +Math.sqrt(sse / Math.max(1, opaque)).toFixed(2),
        orangeBleed,
        regions: vec.regions.length,
        rawColors,
      };
    }

    return {
      saturn768On: await measure(768, 2),
      saturn480On: await measure(480, 2),
      saturn768Off: await measure(768, 0),
      saturn480Off: await measure(480, 0),
    };
  });

  // Strict regression thresholds against the splice=40 overshoot bug (which caused 603px @ 768 and 72px @ 480)
  assert.ok(metrics.saturn768On.orangeBleed <= 15, `Saturn 768 filter=ON orange bleed regressed: ${metrics.saturn768On.orangeBleed}`);
  assert.ok(metrics.saturn768On.rmseOpaque <= 7.8, `Saturn 768 filter=ON RMSE regressed: ${metrics.saturn768On.rmseOpaque}`);
  assert.ok(metrics.saturn768On.regions <= 22, `Saturn 768 filter=ON regions regressed: ${metrics.saturn768On.regions}`);
  assert.ok(metrics.saturn768On.rawColors <= 19, `Saturn 768 filter=ON rawColors regressed: ${metrics.saturn768On.rawColors}`);

  assert.ok(metrics.saturn480On.orangeBleed <= 5, `Saturn 480 filter=ON orange bleed regressed: ${metrics.saturn480On.orangeBleed}`);
  assert.ok(metrics.saturn480On.rmseOpaque <= 8.8, `Saturn 480 filter=ON RMSE regressed: ${metrics.saturn480On.rmseOpaque}`);

  assert.ok(metrics.saturn768Off.orangeBleed <= 15, `Saturn 768 filter=OFF orange bleed regressed: ${metrics.saturn768Off.orangeBleed}`);
  assert.ok(metrics.saturn768Off.rmseOpaque <= 8.0, `Saturn 768 filter=OFF RMSE regressed: ${metrics.saturn768Off.rmseOpaque}`);
  assert.ok(metrics.saturn480Off.orangeBleed <= 5, `Saturn 480 filter=OFF orange bleed regressed: ${metrics.saturn480Off.orangeBleed}`);
  assert.ok(metrics.saturn480Off.rmseOpaque <= 9.2, `Saturn 480 filter=OFF RMSE regressed: ${metrics.saturn480Off.rmseOpaque}`);

  // 3. Also verify file:// fallback route renders identically with zero errors
  const filePage = await browser.newPage();
  const fileErrors = [];
  filePage.on('pageerror', e => fileErrors.push(e.message));
  await filePage.goto(pathToFileURL(path.join(SITE_ROOT, 'image-to-formula/index.html')).href, { waitUntil: 'networkidle' });
  await filePage.waitForFunction(() => document.getElementById('status')?.textContent === '已生成', { timeout: 30000 });
  const fileCount = await filePage.locator('#result-preview svg path[data-region]').count();
  assert.equal(fileCount, initialCount, 'file:// fallback must match HTTP Worker region count');
  assert.deepEqual(fileErrors, [], `file:// page errors: ${fileErrors.join('; ')}`);
  assert.deepEqual(errors, [], `HTTP page errors: ${errors.join('; ')}`);

  console.log('PASS Saturn 768/480 local ring-bleed & filter-off regressions:', JSON.stringify(metrics));
} finally {
  await browser.close();
  server.close();
}
