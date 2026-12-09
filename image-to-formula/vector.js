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

  function limitPalette(regions, maximum) {
    const coverage = new Map();
    for (const { color, loops, opacity } of regions) {
      const area = loops.reduce((total, loop) => total + loop.reduce((sum, segment) => {
        const [x1, y1] = segment[0];
        const [x2, y2] = segment[3];
        return sum + x1 * y2 - x2 * y1;
      }, 0), 0);
      coverage.set(color, (coverage.get(color) ?? 0) + Math.max(1, Math.abs(area)) * opacity);
    }
    if (coverage.size <= maximum) return [...coverage.keys()];
    const palette = [...coverage].sort((a, b) => b[1] - a[1]).slice(0, maximum).map(([color]) => color);
    const rgb = color => [1, 3, 5].map(start => Number.parseInt(color.slice(start, start + 2), 16));
    const centers = palette.map(rgb);
    const replacements = new Map(palette.map(color => [color, color]));
    for (const { color } of regions) {
      if (replacements.has(color)) continue;
      const channels = rgb(color);
      let nearest = 0;
      let distance = Infinity;
      for (let i = 0; i < centers.length; i++) {
        const candidate = centers[i].reduce((sum, value, channel) => sum + (value - channels[channel]) ** 2, 0);
        if (candidate < distance) {
          nearest = i;
          distance = candidate;
        }
      }
      replacements.set(color, palette[nearest]);
    }
    for (const region of regions) region.color = replacements.get(region.color);
    return palette;
  }

  function fromSvg(svg, width, height, maximumColors = Infinity) {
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
    return { width, height, regions, palette: limitPalette(regions, maximumColors) };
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
