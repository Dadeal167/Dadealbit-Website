(function (root) {
  'use strict';

  const rounded = value => Math.round(value * 100) / 100;
  const samePoint = (a, b) => a[0] === b[0] && a[1] === b[1];
  const interpolate = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
  const line = (a, b) => [a, interpolate(a, b, 1 / 3), interpolate(a, b, 2 / 3), b];
  const roundSegment = segment => segment.map(point => point.map(rounded));

  function normalizePath(path, transform = '', parsePath = root.svgpath) {
    const parsed = parsePath(path).abs().unshort().unarc().transform(transform);
    if (parsed.err) throw new Error(parsed.err);
    const loops = [];
    let loop = [];
    let start = [0, 0];
    let current = start;

    function close() {
      if (!loop.length) return;
      if (!samePoint(current, start)) loop.push(line(current, start));
      loops.push(loop.map(roundSegment));
      loop = [];
      current = start;
    }

    parsed.iterate(([command, ...p]) => {
      switch (command) {
        case 'M':
          close();
          start = current = p;
          break;
        case 'Z':
          close();
          break;
        case 'L':
        case 'H':
        case 'V': {
          const end = command === 'H' ? [p[0], current[1]] : command === 'V' ? [current[0], p[0]] : p;
          if (!samePoint(current, end)) loop.push(line(current, end));
          current = end;
          break;
        }
        case 'Q': {
          const control = p.slice(0, 2);
          const end = p.slice(2);
          loop.push([current, interpolate(current, control, 2 / 3), interpolate(end, control, 2 / 3), end]);
          current = end;
          break;
        }
        case 'C':
          loop.push([current, p.slice(0, 2), p.slice(2, 4), p.slice(4)]);
          current = p.slice(4);
          break;
        default:
          throw new Error(`Unsupported SVG path command ${command}`);
      }
    });
    close();
    return loops;
  }

  const rgb = color => [1, 3, 5].map(start => Number.parseInt(color.slice(start, start + 2), 16));
  const linear = Array.from({ length: 256 }, (_, i) => {
    const v = i / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  function oklab([red, green, blue]) {
    const r = linear[red], g = linear[green], b = linear[blue];
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    ];
  }
  const squaredDistance = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const chromaDistance = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]);
  const twiceLoopArea = loop => loop.reduce((sum, [[x1, y1], , , [x2, y2]]) => sum + x1 * y2 - x2 * y1, 0);

  function localContrast(loop, color, { data, width, height }) {
    const offsets = [1.2, 2.7];
    function sample(x, y) {
      x = Math.floor(x); y = Math.floor(y);
      if (x < 0 || y < 0 || x >= width || y >= height) return null;
      const i = (y * width + x) * 4;
      if (data[i + 3] < 224) return null;
      return oklab([data[i], data[i + 1], data[i + 2]]);
    }
    const segments = Math.min(loop.length, 12);
    const contrasts = [];
    for (let i = 0; i < segments; i++) {
      const [p0, p1, p2, p3] = loop[Math.floor(i * loop.length / segments)];
      for (const t of [0.25, 0.75]) {
        const u = 1 - t;
        const cord = j => u ** 3 * p0[j] + 3 * u ** 2 * t * p1[j] + 3 * u * t ** 2 * p2[j] + t ** 3 * p3[j];
        const tangent = j => u ** 2 * (p1[j] - p0[j]) + 2 * u * t * (p2[j] - p1[j]) + t ** 2 * (p3[j] - p2[j]);
        const x = cord(0), y = cord(1), dx = tangent(0), dy = tangent(1);
        const length = Math.hypot(dx, dy);
        if (!length) continue;
        const nx = -dy / length, ny = dx / length;
        let strongest = 0;
        for (const offset of offsets) {
          const left = sample(x + nx * offset, y + ny * offset);
          const right = sample(x - nx * offset, y - ny * offset);
          if (!left || !right) continue;
          const near = Math.min(squaredDistance(left, color), squaredDistance(right, color));
          if (near <= 0.065 ** 2) strongest = Math.max(strongest, squaredDistance(left, right));
        }
        if (strongest >= 0.09 ** 2) contrasts.push(strongest);
      }
    }
    if (contrasts.length < Math.max(3, Math.ceil(segments * 0.5))) return 0;
    return Math.sqrt(contrasts.sort((a, b) => a - b)[Math.floor(contrasts.length / 2)]);
  }

  function detailPalette(regions, ranked, coverage, maximum, readRaster, pixelCount) {
    // Do not recolor when the user's color cap is already satisfied.
    // When it isn't, first recover seats used by nearly indistinguishable
    // large colors. Only connected details confirmed in the input may use them.
    if (!readRaster || maximum < 8) return null;
    const normal = ranked.slice(0, maximum);
    const lab = new Map(ranked.map(color => [color, oklab(rgb(color))]));
    const near = 0.026 ** 2;
    const unique = [];
    for (const color of normal) {
      if (!unique.some(value => squaredDistance(lab.get(value), lab.get(color)) < near)) unique.push(color);
    }
    const redundant = maximum - unique.length;
    const seats = redundant ? Math.min(redundant, 6, Math.max(3, Math.floor(maximum / 5))) :
      Math.min(4, Math.floor(maximum / 8));
    const protectedBase = redundant ? unique.slice() : normal.slice(0, maximum - seats);
    const protectedSet = new Set(protectedBase);
    const base = protectedBase.map(color => lab.get(color));
    const floor = Math.max(6, pixelCount * 0.000023);
    const ceiling = Math.max(floor, pixelCount * 0.01);
    const byColor = new Map();
    for (const { color, loops, opacity } of regions) {
      if (protectedSet.has(color) || opacity < 0.9) continue;
      for (const loop of loops) {
        // Consider individual connected contours, not summed speckle area.
        const area = twiceLoopArea(loop) / 2;
        if (area < floor || area > ceiling) continue;
        if (!byColor.has(color) || area > byColor.get(color).area) byColor.set(color, { area, loop });
      }
    }
    const candidates = [];
    for (const [color, { area, loop }] of byColor) {
      const value = lab.get(color);
      const distance = Math.sqrt(Math.min(...base.map(center => squaredDistance(value, center))));
      const chromaGap = Math.min(...base.map(center => chromaDistance(value, center)));
      if (distance < 0.055 && (!redundant || chromaGap < 0.030)) continue;
      const weight = Math.min(2.2, 1 + Math.log2(area / floor) / 4);
      const priority = redundant ? (distance * 0.5 + chromaGap * 2.4) * weight : distance * weight;
      candidates.push({ color, value, loop, area, distance, priority });
    }
    if (!candidates.some(item => !normal.includes(item.color))) return null;
    const raster = readRaster();
    if (!raster) return null;
    candidates.sort((a, b) => b.priority - a.priority);
    const scored = candidates.slice(0, 192).map(item => {
      const contrast = localContrast(item.loop, item.value, raster);
      return { ...item, score: item.priority * Math.min(0.3, contrast) };
    }).sort((a, b) => b.score - a.score);
    if (redundant) {
      const chosen = [];
      for (const item of scored) {
        if (!item.score || chosen.length === seats) break;
        if (chosen.some(color => squaredDistance(lab.get(color), item.value) < 0.062 ** 2)) continue;
        chosen.push(item.color);
      }
      if (!chosen.length) return null;
      const palette = [...protectedBase, ...chosen];
      // If the reserve was not used, retain the existing tonal detail.
      for (const color of normal) {
        if (palette.length === maximum) break;
        if (!palette.includes(color)) palette.push(color);
      }
      return palette;
    }
    const palette = normal.slice();
    const stock = new Set(normal);
    const accents = [];
    const occupied = new Set(normal.slice(maximum - seats).filter(color => {
      const detail = byColor.get(color);
      const value = lab.get(color);
      return detail && Math.hypot(value[1], value[2]) >= 0.10 && localContrast(detail.loop, value, raster) >= 0.09;
    }));
    for (const item of scored) {
      if (!item.score || accents.length === seats) break;
      if (stock.has(item.color) || accents.some(color => squaredDistance(lab.get(color), item.value) < 0.06 ** 2)) continue;
      // Only spend seats that currently hold a near-duplicate of another main
      // color. Never buy a new detail by dropping a genuinely distinct color.
      let replace = -1;
      let closest = 0.085 ** 2;
      for (let i = maximum - 1; i >= protectedBase.length; i--) {
        if (!stock.has(palette[i]) || occupied.has(palette[i])) continue;
        const distance = Math.min(...base.map(center => squaredDistance(lab.get(palette[i]), center)));
        const cost = coverage.get(palette[i]) / 2 * distance;
        const detailGain = item.area * item.distance ** 2;
        if (distance < closest && cost <= 5 * detailGain) { closest = distance; replace = i; }
      }
      if (replace < 0) break;
      palette[replace] = item.color;
      accents.push(item.color);
    }
    if (!accents.length) return null;
    return palette;
  }

  function limitPalette(regions, maximum, readRaster, pixelCount) {
    const coverage = new Map();
    for (const { color, loops, opacity } of regions) {
      const area = loops.reduce((total, loop) => total + twiceLoopArea(loop), 0);
      coverage.set(color, (coverage.get(color) ?? 0) + Math.max(1, Math.abs(area)) * opacity);
    }
    if (coverage.size <= maximum) return [...coverage.keys()];
    const ranked = [...coverage].sort((a, b) => b[1] - a[1]).map(([color]) => color);
    const detailed = detailPalette(regions, ranked, coverage, maximum, readRaster, pixelCount);
    const palette = detailed ?? ranked.slice(0, maximum);
    const centers = palette.map(rgb);
    const normal = ranked.slice(0, maximum);
    const unchanged = new Set(normal);
    const surviving = new Set(palette);
    const accents = detailed ? palette.map((color, index) => ({ color, index })).filter(({ color }) => !unchanged.has(color)) : [];
    const normalCenters = detailed ? normal.map(rgb) : centers;
    const labs = detailed ? centers.map(oklab) : [];
    const normalLabs = detailed ? normalCenters.map(oklab) : [];
    const replacements = new Map(palette.map(color => [color, color]));
    for (const { color } of regions) {
      if (replacements.has(color)) continue;
      const channels = rgb(color);
      let nearest = 0;
      let distance = Infinity;
      for (let i = 0; i < normalCenters.length; i++) {
        const candidate = squaredDistance(normalCenters[i], channels);
        if (candidate < distance) {
          nearest = i;
          distance = candidate;
        }
      }
      let replacement = normal[nearest];
      if (detailed) {
        const value = oklab(channels);
        const baseline = squaredDistance(value, normalLabs[nearest]);
        if (!surviving.has(replacement)) {
          // For a displaced shade, choose the closest surviving main color.
          let minimum = Infinity;
          for (let i = 0; i < centers.length; i++) {
            if (!unchanged.has(palette[i])) continue;
            const candidate = squaredDistance(value, labs[i]);
            if (candidate < minimum) { minimum = candidate; replacement = palette[i]; }
          }
        }
        let bestAccent = Math.min(0.045 ** 2, baseline * 0.65);
        for (const { color, index } of accents) {
          const gap = chromaDistance(value, labs[index]);
          const candidate = gap < 0.037 && Math.abs(value[0] - labs[index][0]) < 0.13 &&
            chromaDistance(value, normalLabs[nearest]) >= gap + 0.018
            ? gap ** 2 + ((value[0] - labs[index][0]) * 0.32) ** 2
            : squaredDistance(value, labs[index]);
          if (candidate < bestAccent) { bestAccent = candidate; replacement = color; }
        }
      }
      replacements.set(color, replacement);
    }
    for (const region of regions) region.color = replacements.get(region.color);
    return palette;
  }

  function fromSvg(svg, width, height, maximumColors = Infinity, readRaster) {
    const document = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const drawing = document.documentElement;
    if (drawing.localName !== 'svg') throw new Error('VTracer returned invalid SVG');
    const regions = [];

    function visit(element, inherited) {
      const ownTransform = element.getAttribute('transform');
      const style = {
        transform: ownTransform ? [inherited.transform, ownTransform].filter(Boolean).join(' ') : inherited.transform,
        fill: (element.getAttribute('fill') || inherited.fill).toLowerCase(),
        opacity: inherited.opacity * Number(element.getAttribute('opacity') ?? 1),
        fillOpacity: Number(element.getAttribute('fill-opacity') ?? inherited.fillOpacity)
      };
      if (element.localName === 'path' && /^#[0-9a-f]{6}$/.test(style.fill)) {
        const loops = normalizePath(element.getAttribute('d'), style.transform);
        const opacity = rounded(style.opacity * style.fillOpacity);
        if (loops.length && opacity > 0) regions.push({ color: style.fill, opacity, loops });
      }
      for (const child of element.children) visit(child, style);
    }

    visit(drawing, { transform: '', fill: '#000000', opacity: 1, fillOpacity: 1 });
    return { width, height, regions, palette: limitPalette(regions, maximumColors, readRaster, width * height) };
  }

  function toSvg({ width, height, regions }, outline = false) {
    const paths = regions.map(({ loops, color, opacity }) => {
      const d = loops.map(loop => `M${loop[0][0].join(',')}` +
        loop.map(segment => `C${segment.slice(1).map(point => point.join(',')).join(' ')}`).join('') + 'Z').join('');
      const stroke = outline ? ` stroke="${color}" stroke-width="0.45" stroke-opacity="${opacity}"` : '';
      return `  <path d="${d}" fill="${color}" fill-opacity="${opacity}" fill-rule="nonzero"${stroke}/>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n${paths.join('\n')}\n</svg>\n`;
  }

  function connectLoops([outer, ...inner]) {
    const anchor = outer[0][0];
    const segments = outer.slice();
    // Retracing each bridge in reverse cancels its winding contribution.
    for (const loop of inner) {
      const start = loop[0][0];
      const bridge = samePoint(anchor, start) ? null : roundSegment(line(anchor, start));
      if (bridge) segments.push(bridge);
      for (const segment of loop) segments.push(segment);
      if (bridge) segments.push(bridge.slice().reverse());
    }
    return segments;
  }

  const open = '\\left(';
  const close = '\\right)';
  const idx = 'I_{eqart}';
  const point = 'P_{eqart}';
  const curve = 'C_{eqart}';
  const helperLatex = [
    `${idx}${open}t,n${close}=\\min${open}\\operatorname{floor}${open}t${close}+1,n${close}`,
    `${point}${open}a,b,c,d,u${close}=${open}1-u${close}^{3}a+3${open}1-u${close}^{2}ub+3${open}1-u${close}u^{2}c+u^{3}d`,
    `${curve}${open}a,b,c,d,t,n${close}=${point}${open}${['a', 'b', 'c', 'd'].map(name =>
      `${name}\\left[${idx}${open}t,n${close}\\right]`).join(',')},t-${idx}${open}t,n${close}+1${close}`
  ];

  function curveExpression(segments, height, region, id, fill) {
    const lists = [0, 1, 2, 3].map(index => '\\left[' + segments.map(segment => {
      const [x, y] = segment[index];
      return `${open}${x},${rounded(height - y)}${close}`;
    }).join(',') + '\\right]');
    return {
      id, type: 'expression', latex: `${curve}${open}${lists.join(',')},t,${segments.length}${close}`,
      color: region.color, fill, fillOpacity: region.opacity, lines: !fill, lineOpacity: fill ? 0 : region.opacity,
      lineWidth: 0.8, parametricDomain: { min: '0', max: String(segments.length) }
    };
  }

  function regionExpressions(region, height, index, outline) {
    const id = `equation_art_shape_${index + 1}`;
    const expressions = [curveExpression(connectLoops(region.loops), height, region, id, true)];
    if (outline) region.loops.forEach((loop, i) => {
      expressions.push(curveExpression(loop, height, region, `${id}_outline_${i + 1}`, false));
    });
    return expressions;
  }

  function desmosGraph({ width, height, regions }, outline = false) {
    const margin = 0.04 * Math.max(width, height);
    const bounds = { left: -margin, right: width + margin, bottom: -margin, top: height + margin };
    return {
      bounds,
      expressions: [
        ...helperLatex.map((latex, i) => ({ id: `equation_art_helper_${i + 1}`, type: 'expression', latex })),
        ...regions.flatMap((region, i) => regionExpressions(region, height, i, outline))
      ]
    };
  }

  const api = { normalizePath, fromSvg, toSvg, regionExpressions, desmosGraph, helperLatex };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EquationVector = api;
})(globalThis);
