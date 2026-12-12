(function (root) {
  'use strict';

  // Collapse antialias-only transition pixels between two locally flat colors.
  // Read from the original raster throughout: never grow one region iteratively.
  function cleanTraceEdges(pixels, width, height) {
    if (width < 5 || height < 5) return pixels;
    const output = new Uint8Array(pixels);
    const directions = [[1, 0], [0, 1], [-1, 1], [1, 1]].map(([dx, dy]) => ({ dx, dy, d: (dy * width + dx) * 4 }));
    function distance(a, b) {
      return (pixels[a] - pixels[b]) ** 2 + (pixels[a + 1] - pixels[b + 1]) ** 2 +
        (pixels[a + 2] - pixels[b + 2]) ** 2;
    }
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        if (pixels[i + 3] !== 255) continue;
        let bestError = Infinity;
        let replacement = i;
        if (x > 0 && x + 1 < width && y > 0 && y + 1 < height && distance(i, i - 4) === 0 && distance(i, i + 4) === 0 &&
            distance(i, i - width * 4) === 0 && distance(i, i + width * 4) === 0) continue;
        for (const { dx, dy, d } of directions) {
          if (dx && (x < 2 || x + 2 >= width) || dy && (y < 2 || y + 2 >= height)) continue;
          const a = i - d, b = i + d;
          if (pixels[a + 3] !== 255 || pixels[b + 3] !== 255 ||
              pixels[a - d + 3] !== 255 || pixels[b + d + 3] !== 255) continue;
          if (distance(a, a - d) > 16 || distance(b, b + d) > 16) continue;
          const span = distance(a, b);
          if (span < 2304 || distance(i, a) < 100 || distance(i, b) < 100) continue;
          const r = pixels[b] - pixels[a], g = pixels[b + 1] - pixels[a + 1];
          const blue = pixels[b + 2] - pixels[a + 2];
          const dr = pixels[i] - pixels[a], dg = pixels[i + 1] - pixels[a + 1];
          const db = pixels[i + 2] - pixels[a + 2];
          const t = (dr * r + dg * g + db * blue) / span;
          if (t < 0.12 || t > 0.88) continue;
          const error = (dr - t * r) ** 2 + (dg - t * g) ** 2 + (db - t * blue) ** 2;
          // Require a close fit to the two-color interpolation, not merely a
          // locally uncommon color. Leave gradients and off-palette ink intact.
          if (error <= 36 && error < bestError) {
            bestError = error;
            replacement = t < 0.5 ? a : b;
          }
        }
        if (replacement !== i) output.set(pixels.subarray(replacement, replacement + 3), i);
      }
    }
    return output;
  }

  const api = { cleanTraceEdges };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EquationTraceCleanup = api;
})(globalThis);
