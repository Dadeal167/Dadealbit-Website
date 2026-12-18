/* Lazy-loaded animated WebP/GIF tracing & Desmos polygon-batch engine (ported from v2.2.2). */
(function (root) {
  'use strict';

  const rounded = value => Math.round(value * 100) / 100;
  const roundSegment = segment => segment.map(point => point.map(rounded));
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];

  // --- Perceptual CIE Lab & Global Palette Quantization ---
  const srgb = Array.from({ length: 256 }, (_, i) => {
    const n = i / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  });
  const perceptual = n => n > 0.008856 ? Math.cbrt(n) : 7.787 * n + 16 / 116;

  function lab(r, g, b) {
    const red = srgb[r];
    const green = srgb[g];
    const blue = srgb[b];
    const x = perceptual((0.4124564 * red + 0.3575761 * green + 0.1804375 * blue) / 0.95047);
    const y = perceptual(0.2126729 * red + 0.7151522 * green + 0.0721750 * blue);
    const z = perceptual((0.0193339 * red + 0.1191920 * green + 0.9503041 * blue) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }

  function distanceSquared(a, b) {
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  }

  const bin = (r, g, b) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);

  function edgeSmooth(pixels, width, height) {
    const filtered = new Uint8Array(pixels);
    const ranges = Array.from({ length: 52 }, (_, i) => Math.exp(-i * i / (2 * 17 ** 2)));
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4;
      if (pixels[p + 3] < 128) continue;
      const r = pixels[p], g = pixels[p + 1], b = pixels[p + 2];
      let sumR = 2 * r, sumG = 2 * g, sumB = 2 * b, total = 2;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dy) || x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height) continue;
        const q = ((y + dy) * width + x + dx) * 4;
        if (Math.abs(pixels[p + 3] - pixels[q + 3]) > 24) continue;
        const difference = Math.max(Math.abs(r - pixels[q]), Math.abs(g - pixels[q + 1]), Math.abs(b - pixels[q + 2]));
        if (difference >= ranges.length) continue;
        const weight = ranges[difference] * (dx && dy ? 0.55 : 0.85);
        sumR += pixels[q] * weight; sumG += pixels[q + 1] * weight; sumB += pixels[q + 2] * weight;
        total += weight;
      }
      filtered[p] = Math.round(sumR / total);
      filtered[p + 1] = Math.round(sumG / total);
      filtered[p + 2] = Math.round(sumB / total);
    }
    return filtered;
  }

  function majorityLabels(labels, width, height, protectedLabels, compatible) {
    const output = labels.slice();
    const votes = new Uint8Array(protectedLabels.length);
    for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      const label = labels[p];
      if (!label || protectedLabels[label]) continue;
      if (labels[p - 1] === label && labels[p + 1] === label && labels[p - width] === label && labels[p + width] === label) continue;
      votes.fill(0);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) votes[labels[p + dy * width + dx]]++;
      for (let next = 1; next < votes.length; next++) if (next !== label && votes[next] >= 5 && compatible(label, next)) {
        output[p] = next;
        break;
      }
    }
    return output;
  }

  function buildPalette(pixelBuffers, maximum, maxSamples = Infinity) {
    const histogram = new Uint32Array(32768 * 4);
    let totalPixels = 0;
    for (const buf of pixelBuffers) totalPixels += buf.length / 4;
    const rawStep = Number.isFinite(maxSamples) && totalPixels > maxSamples ? Math.max(1, Math.floor(totalPixels / maxSamples)) : 1;
    const step = rawStep > 1 && rawStep % 2 === 0 ? rawStep + 1 : rawStep;
    const stride = step * 4;
    for (const pixels of pixelBuffers) {
      for (let i = 0; i < pixels.length; i += stride) {
        if (pixels[i + 3] < 128) continue;
        const value = bin(pixels[i], pixels[i + 1], pixels[i + 2]) * 4;
        histogram[value]++;
        for (let k = 0; k < 3; k++) histogram[value + k + 1] += pixels[i + k];
      }
    }
    const paints = [];
    const hueBins = Array(12).fill(null);
    let dominant;
    let white;
    for (let i = 0; i < histogram.length; i += 4) {
      const votes = histogram[i];
      if (!votes) continue;
      const rgb = [1, 2, 3].map(k => Math.round(histogram[i + k] / votes));
      const color = lab(...rgb);
      const max = Math.max(...rgb);
      const saturation = max ? (max - Math.min(...rgb)) / max : 0;
      const weight = votes ** 0.68 * (1 + 4 * saturation * saturation * max / 255);
      const paint = { value: i / 4, votes, rgb, color, weight, nearest: Infinity };
      paints.push(paint);
      if (!dominant || dominant.votes < votes) dominant = paint;
      if (Math.min(...rgb) >= 244 && (!white || white.votes < votes)) white = paint;
      if (votes < 2 || saturation < 0.25 || max < 96 || Math.hypot(color[1], color[2]) < 18) continue;
      const hue = (Math.atan2(color[2], color[1]) + 2 * Math.PI) % (2 * Math.PI);
      const key = Math.floor(hue * hueBins.length / (2 * Math.PI));
      if (!hueBins[key] || hueBins[key].weight < weight) hueBins[key] = paint;
    }
    if (!paints.length) return [];

    const centers = [];
    function seed(paint, fixed) {
      centers.push({ color: paint.color, rgb: paint.rgb, fixed });
      for (const sample of paints) sample.nearest = Math.min(sample.nearest, distanceSquared(sample.color, paint.color));
    }
    seed(dominant, false);
    const accents = hueBins.filter(Boolean);
    const pinned = Math.min(6, Math.floor(maximum / 3));
    for (let slot = 0; slot < pinned; slot++) {
      let best;
      let score = 0;
      for (const accent of accents) {
        if (accent.nearest < 26 ** 2) continue;
        const value = Math.sqrt(accent.nearest) * accent.weight ** 0.15;
        if (value > score) { score = value; best = accent; }
      }
      if (!best) break;
      seed(best, true);
    }
    if (maximum >= 8 && white && white.nearest > 10 ** 2) seed(white, true);
    while (centers.length < maximum) {
      let best;
      let score = 0;
      for (const paint of paints) {
        const value = paint.weight * paint.nearest;
        if (value > score) { score = value; best = paint; }
      }
      if (!best || best.nearest < 4 ** 2) break;
      seed(best, false);
    }

    function nearest(color) {
      let closest = 0;
      let distance = Infinity;
      for (let j = 0; j < centers.length; j++) {
        const value = distanceSquared(color, centers[j].color);
        if (value < distance) { closest = j; distance = value; }
      }
      return closest;
    }
    for (let pass = 0; pass < 5; pass++) {
      const total = centers.map(() => [0, 0, 0, 0]);
      for (const paint of paints) {
        const row = total[nearest(paint.color)];
        for (let k = 0; k < 3; k++) row[k] += paint.weight * paint.color[k];
        row[3] += paint.weight;
      }
      centers.forEach((center, j) => {
        const [l, a, b, mass] = total[j];
        if (!center.fixed && mass) center.color = [l / mass, a / mass, b / mass];
      });
    }
    const observed = centers.map(() => ({ distance: Infinity, rgb: null }));
    for (const paint of paints) {
      const j = nearest(paint.color);
      const distance = distanceSquared(paint.color, centers[j].color);
      if (!centers[j].fixed && observed[j].distance > distance) observed[j] = { distance, rgb: paint.rgb };
    }
    centers.forEach((center, j) => {
      center.rgb = observed[j].rgb ?? center.rgb;
      center.color = lab(...center.rgb);
    });
    const neutralDark = center => center.color[0] < 28 && Math.hypot(center.color[1], center.color[2]) < 13;
    const uniqueDark = [];
    for (let j = 0; j < centers.length; j++) {
      const center = centers[j];
      if (!neutralDark(center)) continue;
      if (uniqueDark.some(other => distanceSquared(center.color, other.color) < 8 ** 2)) centers.splice(j--, 1);
      else uniqueDark.push(center);
    }
    return centers;
  }

  function quantizeWithPalette(pixels, centers, smoothing) {
    if (!centers.length) return { palette: [], quantized: new Uint8Array(pixels.length) };
    const resolved = centers.map(center => center.color ? center : { ...center, color: lab(...center.rgb) });
    const assignments = new Int16Array(32768).fill(-1);
    let labels = new Uint8Array(pixels.length / 4);
    const coverage = new Uint32Array(resolved.length + 1);
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 128) continue;
      const key = bin(pixels[i], pixels[i + 1], pixels[i + 2]);
      let assigned = assignments[key];
      if (assigned < 0) {
        const r = (key >> 10) * 8 + 4;
        const g = ((key >> 5) & 31) * 8 + 4;
        const b = (key & 31) * 8 + 4;
        const color = lab(r, g, b);
        let closest = 0;
        let best = Infinity;
        for (let j = 0; j < resolved.length; j++) {
          const dist = distanceSquared(color, resolved[j].color);
          if (dist < best) { closest = j; best = dist; }
        }
        assigned = assignments[key] = closest;
      }
      const label = assigned + 1;
      labels[i / 4] = label;
      coverage[label]++;
    }
    if (smoothing) {
      const protectedLabels = [true, ...resolved.map((center, i) => center.fixed || (coverage[i + 1] <= labels.length * 0.025 &&
        Math.hypot(center.color[1], center.color[2]) > 21))];
      const adjacent = (a, b) => distanceSquared(resolved[a - 1].color, resolved[b - 1].color) < smoothing.tolerance ** 2;
      labels = majorityLabels(labels, smoothing.width, smoothing.height, protectedLabels, adjacent);
    }
    const quantized = new Uint8Array(pixels.length);
    for (let cell = 0; cell < labels.length; cell++) {
      const label = labels[cell];
      if (!label) continue;
      const i = cell * 4;
      const [r, g, b] = resolved[label - 1].rgb;
      quantized[i] = r;
      quantized[i + 1] = g;
      quantized[i + 2] = b;
      quantized[i + 3] = pixels[i + 3];
    }
    const palette = Array.from(new Set(resolved.map(({ rgb }) => '#' + rgb.map(channel => channel.toString(16).padStart(2, '0')).join(''))));
    return { palette, quantized };
  }

  function isolatedHighlights(pixels, width, height) {
    const bright = new Uint8Array(width * height);
    for (let i = 0; i < bright.length; i++) {
      const p = i * 4;
      bright[i] = Number(pixels[p + 3] >= 224 && Math.min(pixels[p], pixels[p + 1], pixels[p + 2]) >= 226);
    }
    const queue = new Uint32Array(bright.length);
    const maxSide = Math.max(3, Math.round(Math.max(width, height) / 220));
    const maxCount = maxSide * maxSide;
    const highlights = [];
    for (let seed = 0; seed < bright.length; seed++) {
      if (!bright[seed]) continue;
      let count = 1;
      queue[0] = seed;
      bright[seed] = 0;
      let left = width, right = 0, top = height, bottom = 0;
      const sum = [0, 0, 0];
      for (let head = 0; head < count; head++) {
        const i = queue[head];
        const x = i % width;
        const y = Math.floor(i / width);
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
        if (head < maxCount) for (let k = 0; k < 3; k++) sum[k] += pixels[i * 4 + k];
        if (x > 0 && bright[i - 1]) { bright[i - 1] = 0; queue[count++] = i - 1; }
        if (x < width - 1 && bright[i + 1]) { bright[i + 1] = 0; queue[count++] = i + 1; }
        if (y > 0 && bright[i - width]) { bright[i - width] = 0; queue[count++] = i - width; }
        if (y < height - 1 && bright[i + width]) { bright[i + width] = 0; queue[count++] = i + width; }
      }
      if (count > maxCount || right - left + 1 > maxSide || bottom - top + 1 > maxSide) continue;
      const rgb = sum.map(value => Math.round(value / count));
      const color = lab(...rgb);
      const nearby = [];
      for (let y = Math.max(0, top - 1); y <= Math.min(height - 1, bottom + 1); y++) {
        for (let x = Math.max(0, left - 1); x <= Math.min(width - 1, right + 1); x++) {
          if (x >= left && x <= right && y >= top && y <= bottom) continue;
          const p = (y * width + x) * 4;
          if (pixels[p + 3] < 128) continue;
          nearby.push(Math.sqrt(distanceSquared(color, lab(pixels[p], pixels[p + 1], pixels[p + 2]))));
        }
      }
      nearby.sort((a, b) => a - b);
      if ((nearby[Math.floor(nearby.length / 2)] ?? 48) < 26) continue;
      const cells = Array.from(queue.subarray(0, count), value => [value % width, Math.floor(value / width)]);
      highlights.push({ left, top, right, bottom, count, cells, color: '#' + rgb.map(n => n.toString(16).padStart(2, '0')).join('') });
    }
    return highlights;
  }

  function traceAnimatedFrame(pixels, width, height, maxColors, sharedPalette, convert) {
    const source = edgeSmooth(pixels, width, height);
    const centers = sharedPalette?.length ? sharedPalette : buildPalette([source], maxColors);
    const { palette, quantized } = quantizeWithPalette(source, centers, { width, height, tolerance: 19 });
    const options = {
      hierarchical: 'stacked', mode: 'spline', pathPrecision: 2, layerDifference: 5,
      colorPrecision: 8, cornerThreshold: 38, lengthThreshold: 3.5, spliceThreshold: 25,
      optimize: 0, palette, filterSpeckle: 0
    };
    const svg = palette.length
      ? convert(quantized, width, height, options)
      : `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`;
    const highlights = isolatedHighlights(pixels, width, height);
    return { svg, pixels, highlights };
  }

  // --- Cubic Geometry & Hole-Only Polygon Decomposition ---
  function split([a, b, c, d], t) {
    const ab = lerp(a, b, t);
    const bc = lerp(b, c, t);
    const cd = lerp(c, d, t);
    const abc = lerp(ab, bc, t);
    const bcd = lerp(bc, cd, t);
    const midpoint = lerp(abc, bcd, t);
    return [[a, ab, abc, midpoint], [midpoint, bcd, cd, d]];
  }

  function distanceToSegment(point, a, b) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared ? Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / lengthSquared)) : 0;
    return Math.hypot(point[0] - a[0] - dx * t, point[1] - a[1] - dy * t);
  }

  function controlBounds(loop) {
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const segment of loop) for (const [x, y] of segment) {
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
    }
    return box;
  }

  function flattened(loop, tolerance) {
    const ring = [loop[0][0]];
    const box = controlBounds(loop);
    const extent = Math.min(box[2] - box[0], box[3] - box[1]);
    const error = Math.min(tolerance, Math.max(0.04, 0.1 * extent));
    function append(segment, depth) {
      const [a, b, c, d] = segment;
      if (depth === 12 || Math.max(distanceToSegment(b, a, d), distanceToSegment(c, a, d)) <= error) {
        if (!same(ring.at(-1), d)) ring.push(d);
        return;
      }
      const [first, rest] = split(segment, 0.5);
      append(first, depth + 1);
      append(rest, depth + 1);
    }
    for (const segment of loop) append(segment, 0);
    if (!same(ring[0], ring.at(-1))) ring.push(ring[0]);
    return ring;
  }

  function ringBounds(ring) {
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, y] of ring) {
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
    }
    return box;
  }

  function area(ring) {
    let sum = 0;
    for (let i = 0; i < ring.length - 1; i++) sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    return sum / 2;
  }

  function atParameter([a, b, c, d], t) {
    const ab = lerp(a, b, t);
    const bc = lerp(b, c, t);
    const cd = lerp(c, d, t);
    const before = lerp(ab, bc, t);
    const after = lerp(bc, cd, t);
    return { point: lerp(before, after, t), tangent: [3 * (after[0] - before[0]), 3 * (after[1] - before[1])] };
  }

  function signedArea(loop) {
    let total = 0;
    const nodes = [[0.1127016653792583, 5 / 18], [0.5, 4 / 9], [0.8872983346207417, 5 / 18]];
    for (const segment of loop) {
      for (const [t, weight] of nodes) {
        const { point: [x, y], tangent: [dx, dy] } = atParameter(segment, t);
        total += weight * (x * dy - y * dx);
      }
    }
    return total / 2;
  }

  function contains(ring, [x, y]) {
    let inside = false;
    for (let i = 0; i < ring.length - 1; i++) {
      const [a, b] = ring[i];
      const [c, d] = ring[i + 1];
      if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) inside = !inside;
    }
    return inside;
  }

  function components(loops, evenOdd, tolerance) {
    const rings = loops.map(loop => {
      const ring = flattened(loop, tolerance);
      return { loop, ring, area: area(ring), box: ringBounds(ring) };
    }).filter(item => Math.abs(item.area) > 0.0001);
    rings.sort((a, b) => Math.abs(b.area) - Math.abs(a.area));
    const filled = [];
    rings.forEach((item, i) => {
      let parent;
      const [left, top, right, bottom] = item.box;
      for (let j = i - 1; j >= 0; j--) {
        const candidate = rings[j];
        if (left >= candidate.box[0] && top >= candidate.box[1] && right <= candidate.box[2] &&
            bottom <= candidate.box[3] && contains(candidate.ring, item.ring[0])) {
          parent = candidate;
          break;
        }
      }
      const before = parent?.winding ?? 0;
      item.winding = before + Math.sign(item.area);
      item.depth = (parent?.depth ?? 0) + 1;
      const wasFilled = evenOdd ? Boolean(parent?.depth % 2) : before !== 0;
      const isFilled = evenOdd ? item.depth % 2 === 1 : item.winding !== 0;
      item.component = parent?.component;
      if (!wasFilled && isFilled) {
        item.component = { outer: item, holes: [] };
        filled.push(item.component);
      } else if (wasFilled && !isFilled) {
        item.component.holes.push(item.ring);
      }
    });
    return filled;
  }

  function sliceHolePolygon(polygon, opacity, output, clipping, depth = 0) {
    const [outer, ...holes] = polygon;
    if (Math.abs(area(outer)) < 0.0001) return;
    if (!holes.length || depth === 24 || !clipping) {
      output.push(outer);
      return;
    }
    const box = ringBounds(outer);
    const axis = box[2] - box[0] >= box[3] - box[1] ? 0 : 1;
    const width = box[axis + 2] - box[axis];
    const mid = (box[axis + 2] + box[axis]) / 2;
    const holeCenters = holes.map(ring => {
      const hole = ringBounds(ring);
      return (hole[axis] + hole[axis + 2]) / 2;
    }).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
    const cut = holeCenters.find(value => Math.abs(value - mid) <= width * 0.35) ?? mid;
    const overlap = opacity === 1 ? Math.min(0.18, width * 0.02) : 0;
    for (const side of [0, 1]) {
      const clip = box.map((coordinate, i) => coordinate + (i < 2 ? -1 : 1));
      clip[axis + (side === 0 ? 2 : 0)] = cut + (side === 0 ? overlap : -overlap);
      const [x0, y0, x1, y1] = clip;
      const rectangle = [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]];
      for (const piece of clipping.intersection(polygon, rectangle)) {
        sliceHolePolygon(piece, opacity, output, clipping, depth + 1);
      }
    }
  }

  function fillPolygons(region, tolerance = 0.5) {
    const clipping = typeof module === 'object' && module.exports
      ? require('./vendor/polygon-clipping.js')
      : root.polygonClipping;
    if (region.loops.length === 1) {
      const ring = flattened(region.loops[0], tolerance);
      return Math.abs(area(ring)) > 0.0001 ? [ring] : [];
    }
    const rings = [];
    for (const { outer, holes } of components(region.loops, region.fillRule === 'evenodd', tolerance)) {
      if (!holes.length) rings.push(outer.ring);
      else sliceHolePolygon([outer.ring, ...holes], region.opacity, rings, clipping);
    }
    return rings;
  }

  // --- Frame Refinement & Eye Glint Restoration ---
  function refineAnimatedFrame(drawing, pixels, filterNoise, highlights = []) {
    const { width, height } = drawing;
    const neighbors = new Map();
    const cutoff = 15 * Math.max(1, Math.max(width, height) / 1024);
    const kept = [];
    const colorAreas = new Map();
    for (const region of drawing.regions) {
      const areas = region.loops.map(signedArea);
      let outer = 0;
      for (let i = 1; i < areas.length; i++) if (Math.abs(areas[i]) > Math.abs(areas[outer])) outer = i;
      const regionArea = Math.abs(areas.reduce((total, value) => total + value, 0));
      const fill = lab(...region.color.match(/[0-9a-f]{2}/g).map(value => parseInt(value, 16)));
      const loop = region.loops[outer];
      const orientation = Math.sign(areas[outer]) || 1;
      const distance = Math.max(1.4, Math.min(3, Math.sqrt(regionArea) / 4));
      const samples = [];
      for (let i = 0; i < loop.length; i += Math.max(1, Math.floor(loop.length / 20))) {
        const { point: [x, y], tangent: [dx, dy] } = atParameter(loop[i], 0.5);
        const length = Math.hypot(dx, dy);
        if (!length) continue;
        const sampleX = Math.floor(x + orientation * dy / length * distance);
        const sampleY = Math.floor(y - orientation * dx / length * distance);
        if (sampleX < 0 || sampleX >= width || sampleY < 0 || sampleY >= height) {
          samples.push(64);
          continue;
        }
        const p = (sampleY * width + sampleX) * 4;
        if (pixels[p + 3] < 128) {
          samples.push(64);
          continue;
        }
        const key = (pixels[p] << 16) | (pixels[p + 1] << 8) | pixels[p + 2];
        if (!neighbors.has(key)) neighbors.set(key, lab(pixels[p], pixels[p + 1], pixels[p + 2]));
        samples.push(Math.sqrt(distanceSquared(fill, neighbors.get(key))));
      }
      samples.sort((a, b) => a - b);
      const contrast = samples[Math.floor(samples.length * 0.6)] ?? 64;
      const score = regionArea * Math.max(0.5, contrast);
      if (!filterNoise || score >= cutoff) {
        const saturatedAccent = contrast >= 15 && Math.hypot(fill[1], fill[2]) >= 18;
        kept.push({ region, area: regionArea, contrast, saturatedAccent });
        colorAreas.set(region.color, (colorAreas.get(region.color) ?? 0) + regionArea);
      }
    }
    const regions = kept.map(({ region, area: regionArea, contrast, saturatedAccent }) => ({
      ...region,
      pixelArea: regionArea,
      contrast,
      importance: 1 + Math.min(contrast, 64) / 24,
      accent: saturatedAccent && (regionArea < width * height * 0.006 || colorAreas.get(region.color) < width * height * 0.025)
    }));

    if (highlights?.length) {
      const brightRegions = regions.filter(({ color }) =>
        Math.min(...color.match(/[0-9a-f]{2}/g).map(v => parseInt(v, 16))) >= 210);
      const brightBoxes = brightRegions.map(region => ({
        region,
        boxes: region.loops.map(controlBounds)
      }));
      for (const spot of highlights) {
        const cx = (spot.left + spot.right + 1) / 2;
        const cy = (spot.top + spot.bottom + 1) / 2;
        const covered = brightBoxes.some(({ region, boxes }) =>
          boxes.some(([l, t, r, b], idx) =>
            cx >= l && cx <= r && cy >= t && cy <= b && contains(flattened(region.loops[idx], 0.1), [cx, cy])));
        if (covered) continue;
        const a = Math.max(0.55, (spot.right - spot.left + 1) / 2);
        const b = Math.max(0.55, (spot.bottom - spot.top + 1) / 2);
        const u = a * 0.55228475;
        const v = b * 0.55228475;
        const loop = [
          [[cx + a, cy], [cx + a, cy + v], [cx + u, cy + b], [cx, cy + b]],
          [[cx, cy + b], [cx - u, cy + b], [cx - a, cy + v], [cx - a, cy]],
          [[cx - a, cy], [cx - a, cy - v], [cx - u, cy - b], [cx, cy - b]],
          [[cx, cy - b], [cx + u, cy - b], [cx + a, cy - v], [cx + a, cy]]
        ];
        regions.push({ color: spot.color, opacity: 1, loops: [loop.map(roundSegment)], importance: 4, highlight: true });
      }
    }

    return {
      ...drawing,
      regions,
      palette: Array.from(new Set(regions.map(region => region.color))),
      filteredRegions: drawing.regions.length - kept.length
    };
  }

  // --- Batched Polygon List-Comprehension Desmos Graph ---
  const open = '\\left(';
  const close = '\\right)';
  const call = (name, args) => `${name}${open}${args}${close}`;
  const list = items => `\\left[${items.join(',')}\\right]`;
  const unpack = 'Q_{eqart}';
  const folderId = 'equation_art_data';
  const maxPolyBatchVertices = 9800;
  const maxPolyBatchShapes = 600;
  const cachedPolygons = new WeakMap();

  const animatedPerFrameBudgets = {
    light: { shapes: 900, vertices: 15000, softMaxFrames: 18 },
    balanced: { shapes: 1600, vertices: 26000, softMaxFrames: 16 },
    detail: { shapes: 2400, vertices: 38000, softMaxFrames: 12 }
  };

  function pointSegDistSq(p, a, b) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-9) return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
    const px = a[0] + dx * t - p[0];
    const py = a[1] + dy * t - p[1];
    return px * px + py * py;
  }

  function simplifyOpenPolyline(pts, epsSq) {
    const n = pts.length;
    if (n <= 2) return pts;
    const keep = new Uint8Array(n);
    keep[0] = 1;
    keep[n - 1] = 1;
    const stack = [[0, n - 1]];
    while (stack.length) {
      const [start, end] = stack.pop();
      let maxDist = 0;
      let index = -1;
      for (let i = start + 1; i < end; i++) {
        const d = pointSegDistSq(pts[i], pts[start], pts[end]);
        if (d > maxDist) { maxDist = d; index = i; }
      }
      if (maxDist > epsSq && index >= 0) {
        keep[index] = 1;
        stack.push([start, index], [index, end]);
      }
    }
    const out = [];
    for (let i = 0; i < n; i++) if (keep[i]) out.push(pts[i]);
    return out;
  }

  function simplifyClosedRing(ring, epsSq) {
    let pts = ring;
    if (pts.length > 1) {
      const first = pts[0];
      const last = pts[pts.length - 1];
      if ((first[0] - last[0]) ** 2 + (first[1] - last[1]) ** 2 <= 0.01) pts = pts.slice(0, -1);
    }
    if (pts.length <= 4) return pts;
    let farIdx = 1;
    let farDist = -1;
    for (let i = 1; i < pts.length; i++) {
      const d = (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2;
      if (d > farDist) { farDist = d; farIdx = i; }
    }
    const half1 = simplifyOpenPolyline(pts.slice(0, farIdx + 1), epsSq);
    const half2 = simplifyOpenPolyline([...pts.slice(farIdx), pts[0]], epsSq);
    const merged = [...half1, ...half2.slice(1, -1)];
    return merged.length >= 3 ? merged : pts;
  }

  function hexToDesmosRgb(hex) {
    const [r, g, b] = hex.match(/[0-9a-f]{2}/gi).map(value => parseInt(value, 16));
    return `\\operatorname{rgb}${open}${r},${g},${b}${close}`;
  }

  function boundsWeight(loops, region) {
    let loopArea = 0;
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const loop of loops) {
      for (const [[x, y], b, c, [endX, endY]] of loop) {
        loopArea += x * endY - endX * y;
        left = Math.min(left, x, b[0], c[0]);
        right = Math.max(right, x, b[0], c[0]);
        top = Math.min(top, y, b[1], c[1]);
        bottom = Math.max(bottom, y, b[1], c[1]);
      }
    }
    return Math.max(Math.abs(loopArea) / 2, (right - left) * (bottom - top) * 0.08) * region.opacity;
  }

  function detailOrder(ranked, quota) {
    const highlights = ranked.filter(({ region }) => region.highlight);
    const accents = new Map();
    for (const entry of ranked) {
      const { region } = entry;
      if (!region.accent || region.highlight) continue;
      if (!accents.has(region.color)) accents.set(region.color, []);
      if (accents.get(region.color).length < 6) accents.get(region.color).push(entry);
    }
    const initialHighlights = Math.min(highlights.length, Math.ceil(quota / 3));
    const ordered = highlights.slice(0, initialHighlights);
    for (let round = 0; round < 6; round++) {
      for (const entries of accents.values()) if (entries[round]) ordered.push(entries[round]);
    }
    return [...ordered, ...highlights.slice(initialHighlights)].slice(0, quota);
  }

  function selectAnimatedPolygons(regions, flatTol, rdpTolSq, outline, budget) {
    const ranked = regions.map((region, i) => ({ region, i, weight: boundsWeight(region.loops, region) * (region.importance ?? 1) }))
      .sort((a, b) => b.weight - a.weight || a.i - b.i);
    const quota = Math.floor(budget.shapes * 0.15);
    const detailRegions = new Set(detailOrder(ranked, quota));
    ranked.sort((a, b) => Number(detailRegions.has(b)) - Number(detailRegions.has(a)) || b.weight - a.weight || a.i - b.i);

    const selected = [];
    const used = new Map();
    let shapes = 0;
    let vertices = 0;
    let skipped = 0;
    let failed = 0;
    const scanLimit = Math.min(ranked.length, Math.max(budget.shapes * 2, 128));

    for (let idx = 0; idx < scanLimit; idx++) {
      if (shapes >= budget.shapes || budget.vertices - vertices < 3) {
        skipped += ranked.length - idx;
        break;
      }
      const { region, i } = ranked[idx];
      let cached = cachedPolygons.get(region);
      if (!cached || cached.flatTol !== flatTol || cached.rdpTolSq !== rdpTolSq) {
        try {
          const rawRings = fillPolygons(region, flatTol);
          const rings = [];
          let vertSum = 0;
          for (const raw of rawRings) {
            let simplified = simplifyClosedRing(raw, rdpTolSq);
            if (simplified.length > maxPolyBatchVertices) {
              simplified = simplifyClosedRing(raw, rdpTolSq * 16);
            }
            if (simplified.length >= 3 && simplified.length <= maxPolyBatchVertices) {
              rings.push(simplified);
              vertSum += simplified.length;
            }
          }
          cached = { flatTol, rdpTolSq, rings, count: rings.length, vertices: vertSum };
        } catch (error) {
          console.warn('Failed to decompose polygon', error);
          cached = { flatTol, rdpTolSq, rings: [], count: 0, vertices: 0, failed: true };
        }
        cachedPolygons.set(region, cached);
      }
      if (cached.failed) { failed++; continue; }
      if (!cached.count) continue;
      if (shapes + cached.count > budget.shapes || vertices + cached.vertices > budget.vertices) {
        skipped++;
        continue;
      }
      for (const ring of cached.rings) {
        selected.push({ region, i, ring, fill: true });
      }
      used.set(i, cached.count);
      shapes += cached.count;
      vertices += cached.vertices;
    }

    selected.sort((a, b) => a.i - b.i);
    const items = selected.slice();

    if (outline) {
      for (const { region, i } of ranked) {
        const cached = cachedPolygons.get(region);
        if (!used.has(i) || !cached?.count) continue;
        if (shapes + cached.count > budget.shapes || vertices + cached.vertices > budget.vertices) continue;
        for (const ring of cached.rings) {
          items.push({ region, i, ring, fill: false, closedOutline: true });
        }
        shapes += cached.count;
        vertices += cached.vertices;
      }
      items.sort((a, b) => a.i - b.i || Number(b.fill) - Number(a.fill));
    }

    return { items, used, shapes, vertices, fillCount: selected.length, partial: 0, failed, skipped };
  }

  function desmosAnimatedGraph(frames, { outline = false, load = 'balanced', frameVar = 'k', totalDurationMs = 0, speed = 1 } = {}) {
    if (!frames.length) return null;
    const { width, height } = frames[0];
    const edge = Math.max(width, height);
    const scale = Math.min(1, 768 / edge);
    const flatTol = Math.max(0.45, Math.min(0.85, 0.55 / Math.max(0.5, scale)));
    const rdpTol = Math.max(0.42, Math.min(0.85, 0.55 / Math.max(0.5, scale)));
    const rdpTolSq = rdpTol * rdpTol;

    const preset = animatedPerFrameBudgets[load] ?? animatedPerFrameBudgets.balanced;
    const frameScale = frames.length > preset.softMaxFrames ? preset.softMaxFrames / frames.length : 1;
    const frameShapesCap = Math.max(180, Math.round(preset.shapes * frameScale));
    const frameVerticesCap = Math.max(4000, Math.round(preset.vertices * frameScale));

    const frameDrawings = [];
    const frameStats = [];

    for (let i = 0; i < frames.length; i++) {
      const frame = frames[i];
      const plan = selectAnimatedPolygons(frame.regions, flatTol, rdpTolSq, outline, {
        shapes: frameShapesCap,
        vertices: frameVerticesCap
      });
      frameDrawings.push(plan.items);
      frameStats.push({
        frame: i + 1,
        regions: frame.regions.length,
        importedRegions: plan.used.size,
        curveCount: plan.shapes,
        segmentCount: plan.vertices,
        fillCount: plan.fillCount,
        partialRegions: plan.partial,
        failedRegions: plan.failed,
        skippedRegions: plan.skipped
      });
    }

    let lowerY = 0;
    let upperY = Math.round(height * scale * 100);
    for (const drawing of frameDrawings) {
      for (const { ring } of drawing) {
        for (const [, y] of ring) {
          const ordinate = Math.round((height - y) * scale * 100);
          lowerY = Math.min(ordinate, lowerY);
          upperY = Math.max(ordinate, upperY);
        }
      }
    }
    const radix = upperY - lowerY + 1;
    const packPoint = ([x, y]) => Math.round(x * scale * 100) * radix + Math.round((height - y) * scale * 100) - lowerY;

    const definitions = [
      `${call(unpack, 'z')}=${open}\\frac{\\operatorname{floor}${open}z/${radix}${close}}{100},` +
        `\\frac{\\operatorname{mod}${open}z,${radix}${close}${lowerY || ''}}{100}${close}`
    ];
    const curves = [];
    const layerFolders = [];
    let batchIndex = 0;
    let totalVertices = 0;
    let totalPolygons = 0;

    for (let fIdx = 0; fIdx < frameDrawings.length; fIdx++) {
      const frameNumber = fIdx + 1;
      const frameFolderId = `equation_art_frame_${frameNumber}`;
      const drawing = frameDrawings[fIdx];
      let frameBatchCount = 0;
      let current = null;

      const flushBatch = () => {
        if (!current || !current.starts.length) return;
        batchIndex++;
        frameBatchCount++;
        const lName = `L_{${batchIndex}ea}`;
        const sName = `S_{${batchIndex}ea}`;
        const eName = `E_{${batchIndex}ea}`;
        const cName = `C_{${batchIndex}ea}`;
        definitions.push(
          `${lName}=${list(current.values)}`,
          `${sName}=${list(current.starts)}`,
          `${eName}=${list(current.ends)}`,
          `${cName}=${list(current.colors)}`
        );
        const shapeCount = current.starts.length;
        const gate = `\\operatorname{round}${open}${frameVar}${close}=${frameNumber}`;
        const slice = `${lName}\\left[${sName}\\left[i\\right]...${eName}\\left[i\\right]\\right]`;
        const poly = `\\operatorname{polygon}${open}${call(unpack, slice)}${close}`;
        const latex = `\\left\\{${gate}:\\left[${poly}\\operatorname{for}i=\\left[1...${shapeCount}\\right]\\right]\\right\\}`;

        if (current.fill) {
          const allOpaque = current.opacities.every(opacity => opacity === 1);
          if (allOpaque) {
            curves.push({
              id: `equation_art_shape_${curves.length + 1}`,
              type: 'expression',
              folderId: frameFolderId,
              latex,
              color: current.firstColor,
              colorLatex: cName,
              fill: true,
              fillOpacity: '1',
              lines: true,
              lineOpacity: '1',
              lineWidth: '0.55'
            });
          } else {
            const oName = `O_{${batchIndex}ea}`;
            const wName = `W_{${batchIndex}ea}`;
            definitions.push(
              `${oName}=${list(current.opacities)}`,
              `${wName}=${list(current.opacities.map(opacity => (opacity === 1 ? 1 : 0)))}`
            );
            curves.push({
              id: `equation_art_shape_${curves.length + 1}`,
              type: 'expression',
              folderId: frameFolderId,
              latex,
              color: current.firstColor,
              colorLatex: cName,
              fill: true,
              fillOpacity: oName,
              lines: true,
              lineOpacity: wName,
              lineWidth: '0.55'
            });
          }
        } else {
          curves.push({
            id: `equation_art_shape_${curves.length + 1}`,
            type: 'expression',
            folderId: frameFolderId,
            latex,
            color: current.firstColor,
            colorLatex: cName,
            fill: false,
            fillOpacity: '0',
            lines: true,
            lineOpacity: String(current.lineOpacity),
            lineWidth: current.lineWidth
          });
        }
        current = null;
      };

      for (const { region, ring, fill } of drawing) {
        if (!ring || ring.length < 2 || ring.length > maxPolyBatchVertices) continue;
        const lineOpacity = region.opacity;
        const lineWidth = '0.8';
        if (!current || current.fill !== fill ||
            (!fill && (current.lineOpacity !== lineOpacity || current.lineWidth !== lineWidth)) ||
            current.values.length + ring.length > maxPolyBatchVertices ||
            current.starts.length >= maxPolyBatchShapes) {
          flushBatch();
          current = {
            fill, lineOpacity, lineWidth, firstColor: region.color,
            values: [], starts: [], ends: [], colors: [], opacities: []
          };
        }
        const start = current.values.length + 1;
        for (const pt of ring) current.values.push(packPoint(pt));
        current.starts.push(start);
        current.ends.push(current.values.length);
        current.colors.push(hexToDesmosRgb(region.color));
        if (fill) current.opacities.push(region.opacity);
        totalVertices += ring.length;
        totalPolygons++;
      }
      flushBatch();
      if (frameBatchCount) {
        layerFolders.push({ id: frameFolderId, type: 'folder', title: `第 ${frameNumber} 帧`, collapsed: true });
      }
    }

    const safeTotalMs = totalDurationMs > 0 ? totalDurationMs : frames.length * 100;
    const animationPeriod = Math.max(400, Math.min(30000, Math.round(safeTotalMs / Math.max(0.25, speed || 1))));
    const margin = 0.04 * edge * scale;
    const totalRegions = frameStats.reduce((sum, s) => sum + s.regions, 0);
    const totalImportedRegions = frameStats.reduce((sum, s) => sum + s.importedRegions, 0);
    const totalCurves = frameStats.reduce((sum, s) => sum + s.curveCount, 0);
    const totalSegments = frameStats.reduce((sum, s) => sum + s.segmentCount, 0);
    const totalFills = frameStats.reduce((sum, s) => sum + s.fillCount, 0);
    const totalFailed = frameStats.reduce((sum, s) => sum + s.failedRegions, 0);

    const graph = {
      bounds: { left: -margin, right: width * scale + margin, bottom: -margin, top: height * scale + margin },
      controlExpressions: [
        {
          id: 'equation_art_frame',
          type: 'expression',
          latex: `${frameVar}=1`,
          slider: {
            hardMin: true,
            hardMax: true,
            min: '1',
            max: String(frames.length),
            step: '1',
            animationPeriod,
            loopMode: 'LOOP_FORWARD',
            isPlaying: false
          }
        }
      ],
      dataFolder: { id: folderId, type: 'folder', title: '动画多边形顶点与配色', collapsed: true },
      layerFolders,
      animation: {
        frameVar,
        frameCount: frames.length,
        totalDurationMs: safeTotalMs,
        animationPeriod,
        batchExpressions: curves.length,
        totalPolygons,
        totalVertices,
        frameStats
      },
      stats: {
        regions: totalRegions,
        importedRegions: totalImportedRegions,
        curveCount: totalCurves,
        batchCount: curves.length,
        segmentCount: totalSegments,
        vertexCount: totalVertices,
        fillCount: totalFills,
        failedRegions: totalFailed,
        traceSize: [width, height],
        coordinateScale: scale
      },
      expressions: [
        ...definitions.map((latex, i) => ({
          id: `equation_art_helper_${i + 1}`,
          type: 'expression',
          folderId,
          latex,
          hidden: true,
          points: false
        })),
        ...curves
      ]
    };
    Object.defineProperty(graph, 'framePreviews', { value: frameDrawings });
    return graph;
  }

  function renderFrameSvg({ width, height }, graph, frameIndex = 0) {
    const items = graph?.framePreviews?.[frameIndex] ?? [];
    const shapes = items.map(({ region, ring, fill, closedOutline }) => {
      const points = ring.map(([x, y]) => `${rounded(x)},${rounded(y)}`).join(' ');
      if (fill) {
        const seal = region.opacity === 1 ? ` stroke="${region.color}" stroke-width="0.45" stroke-linejoin="round"` : '';
        return `  <polygon points="${points}" fill="${region.color}" fill-opacity="${region.opacity}"${seal}/>`;
      }
      const tag = closedOutline ? 'polygon' : 'polyline';
      return `  <${tag} points="${points}" fill="none" stroke="${region.color}" stroke-opacity="${region.opacity}" stroke-width="0.45" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n${shapes.join('\n')}\n</svg>\n`;
  }

  const api = {
    edgeSmooth,
    buildPalette,
    quantizeWithPalette,
    traceAnimatedFrame,
    refineAnimatedFrame,
    fillPolygons,
    desmosAnimatedGraph,
    renderFrameSvg
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EquationTraceAnim = api;
})(globalThis);
