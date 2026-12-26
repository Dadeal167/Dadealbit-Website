const t=`const initializedWidgets = new WeakSet()\r
const mathFunctions = {\r
  abs: Math.abs,\r
  acos: Math.acos,\r
  asin: Math.asin,\r
  atan: Math.atan,\r
  cos: Math.cos,\r
  exp: Math.exp,\r
  ln: Math.log,\r
  log: Math.log10,\r
  negate: (value) => -value,\r
  sin: Math.sin,\r
  sqrt: Math.sqrt,\r
  tan: Math.tan,\r
}\r
const operators = {\r
  '+': (left, right) => left + right,\r
  '-': (left, right) => left - right,\r
  '*': (left, right) => left * right,\r
  '/': (left, right) => left / right,\r
  '^': (left, right) => left ** right,\r
}\r
\r
function evaluate(instructions, x, parameters) {\r
  const stack = []\r
  for (const instruction of instructions) {\r
    if (typeof instruction === 'number') stack.push(instruction)\r
    else if (instruction === 'x') stack.push(x)\r
    else if (Object.hasOwn(parameters, instruction)) stack.push(parameters[instruction])\r
    else if (Object.hasOwn(mathFunctions, instruction)) stack.push(mathFunctions[instruction](stack.pop()))\r
    else if (Object.hasOwn(operators, instruction)) {\r
      const right = stack.pop()\r
      stack.push(operators[instruction](stack.pop(), right))\r
    }\r
  }\r
  return stack.length === 1 ? stack[0] : NaN\r
}\r
\r
function svgElement(svg, name, attributes) {\r
  const element = svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg', name)\r
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value))\r
  svg.append(element)\r
  return element\r
}\r
\r
function tickValues(min, max, count) {\r
  const raw = (max - min) / count\r
  const magnitude = 10 ** Math.floor(Math.log10(raw))\r
  const step = ([1, 2, 5, 10].find((factor) => factor * magnitude >= raw) ?? 10) * magnitude\r
  const first = Math.ceil(min / step)\r
  const last = Math.floor(max / step)\r
  return Array.from({ length: Math.min(count + 1, last - first + 1) }, (_, offset) => (first + offset) * step)\r
}\r
\r
function tickLabel(value) {\r
  const magnitude = Math.abs(value)\r
  return value !== 0 && (magnitude >= 100_000 || magnitude < 0.001)\r
    ? value.toExponential(1)\r
    : String(Number(value.toPrecision(8)))\r
}\r
\r
function setupPlot(widget) {\r
  const svg = widget.querySelector('svg')\r
  const sliders = [...widget.querySelectorAll('input[type="range"][data-parameter]')]\r
  const { x: [minX, maxX], y: [minY, maxY], instructions } = JSON.parse(widget.dataset.handoutPlot)\r
  const left = 48\r
  const top = 12\r
  const width = 492\r
  const height = 260\r
  const xPixel = (x) => (x - minX) / (maxX - minX) * width\r
  const yPixel = (y) => (maxY - y) / (maxY - minY) * height\r
  const plot = svgElement(svg, 'svg', { x: left, y: top, width, height, overflow: 'hidden' })\r
  const grid = svgElement(plot, 'g', { class: 'handout-plot__grid', stroke: '#dbe4f3', 'stroke-width': 1, 'aria-hidden': true })\r
  for (const x of tickValues(minX, maxX, 8)) {\r
    const pixel = xPixel(x)\r
    svgElement(grid, 'line', { x1: pixel, y1: 0, x2: pixel, y2: height })\r
    svgElement(svg, 'text', { class: 'handout-plot__tick', x: left + pixel, y: top + height + 16, 'text-anchor': 'middle', fill: '#3f506a', 'font-size': 13 }).textContent = tickLabel(x)\r
  }\r
  for (const y of tickValues(minY, maxY, 6)) {\r
    const pixel = yPixel(y)\r
    svgElement(grid, 'line', { x1: 0, y1: pixel, x2: width, y2: pixel })\r
    svgElement(svg, 'text', { class: 'handout-plot__tick', x: left - 6, y: top + pixel, 'text-anchor': 'end', 'dominant-baseline': 'middle', fill: '#3f506a', 'font-size': 13 }).textContent = tickLabel(y)\r
  }\r
  svgElement(plot, 'rect', { class: 'handout-plot__frame', x: 0, y: 0, width, height, fill: 'none', stroke: '#aebcd1' })\r
  if (minX <= 0 && maxX >= 0) svgElement(plot, 'line', { class: 'handout-plot__axis', x1: xPixel(0), y1: 0, x2: xPixel(0), y2: height, stroke: '#71859f' })\r
  if (minY <= 0 && maxY >= 0) svgElement(plot, 'line', { class: 'handout-plot__axis', x1: 0, y1: yPixel(0), x2: width, y2: yPixel(0), stroke: '#71859f' })\r
  const curve = svgElement(plot, 'path', { class: 'handout-plot__curve', fill: 'none', stroke: '#2457b9', 'stroke-width': 2.5, 'stroke-linejoin': 'round' })\r
  const update = () => {\r
    const parameters = Object.create(null)\r
    for (const slider of sliders) {\r
      const name = slider.dataset.parameter\r
      parameters[name] = Number(slider.value)\r
      const output = slider.parentElement.querySelector('output')\r
      if (output) output.textContent = name + ' = ' + slider.value\r
    }\r
    const points = []\r
    let previous = null\r
    const sampleCount = 560\r
    for (let sample = 0; sample <= sampleCount; sample++) {\r
      const x = minX + (maxX - minX) * sample / sampleCount\r
      const y = yPixel(evaluate(instructions, x, parameters))\r
      if (!Number.isFinite(y)) {\r
        previous = null\r
        continue\r
      }\r
      const connect = previous !== null && Math.abs(previous - y) < height * 1.2\r
      const boundedY = Math.max(-height * 10, Math.min(height * 11, y))\r
      points.push((connect ? 'L' : 'M') + xPixel(x).toFixed(2) + ' ' + boundedY.toFixed(2))\r
      previous = y\r
    }\r
    curve.setAttribute('d', points.join(' '))\r
  }\r
  update()\r
  for (const slider of sliders) slider.addEventListener('input', update)\r
}\r
\r
export function initializeHandoutWidgets(root) {\r
  const selector = '.handout-plot[data-handout-plot]'\r
  const widgets = root.querySelectorAll(selector)\r
  const candidates = root.matches?.(selector) ? [root, ...widgets] : widgets\r
  for (const widget of candidates) {\r
    if (initializedWidgets.has(widget)) continue\r
    try {\r
      setupPlot(widget)\r
      initializedWidgets.add(widget)\r
    } catch {\r
      // Keep the rest of the handout usable if a widget's markup has been modified.\r
    }\r
  }\r
}\r
`;export{t as default};
