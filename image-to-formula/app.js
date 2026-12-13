'use strict';

const byId = id => document.getElementById(id);
const canvas = byId('source-preview');
const preview = byId('result-preview');
const comparison = byId('comparison');
const sourceStage = byId('source-stage');
const resultStage = byId('result-stage');
const regionList = byId('region-list');
const previousRegions = byId('regions-previous');
const nextRegions = byId('regions-next');
const fileInput = byId('file');
const colors = byId('colors');
const resolution = byId('resolution');
const reduceSpeckles = byId('reduce-speckles');
const outline = byId('outline');
const shape = byId('shape');
const formulaField = byId('formula');
const status = byId('status');
const stageMessage = byId('stage-message');
const copyButton = byId('copy');
const exportJson = byId('export-json');
const exportSvg = byId('export-svg');
const insertArtwork = byId('insert-artwork');
const number = new Intl.NumberFormat('zh-CN');
const scratch = document.createElement('canvas');
const sampler = scratch.getContext('2d', { willReadFrequently: true });
const narrow = matchMedia('(max-width: 760px)');
const modeButtons = [...document.querySelectorAll('.art-modes [data-mode]')];
const zoomOut = byId('zoom-out');
const zoomReset = byId('zoom-reset');
const zoomIn = byId('zoom-in');
const rowsPerPage = 5;

let source;
let result;
let artworkReady = false;
let sendingArtwork = false;
let renderTimer;
let activeTrace;
let loadVersion = 0;
let currentShape = 1;
let regionPage = -1;
let resultPaths = [];
let selectionOutline;
let zoom = 1;
let pan = { x: 0, y: 0 };

const roiSelect = byId('roi-select');
const roiClear = byId('roi-clear');
const roiBox = byId('roi-box');
const roiInfo = byId('roi-info');
let roiPreset = new URLSearchParams(location.search).get('roi');
let roi = null;
let roiGesture = null;
let roiSelecting = false;
let roiModule;

function parseRoi(value, image) {
  const parts = value?.trim().split(',');
  if (!parts || parts.length !== 4 || parts.some(s => !/^\s*\d{1,7}\s*$/.test(s))) return null;
  const [x, y, width, height] = parts.map(Number);
  return checkedRoi(x, y, x + width, y + height, image);
}
function checkedRoi(x0,y0,x1,y1,image) {
  const x=Math.max(0,Math.floor(Math.min(x0,x1))), y=Math.max(0,Math.floor(Math.min(y0,y1)));
  const w=Math.min(image.width,Math.ceil(Math.max(x0,x1)))-x;
  const h=Math.min(image.height,Math.ceil(Math.max(y0,y1)))-y;
  return w>=4 && h>=4 ? {x,y,w,h} : null;
}
function refreshRoiBox() {
  const rect=roiGesture?.rect ?? roi;
  roiBox.hidden=!rect;
  if(!rect || !source)return;
  const pic=canvas.getBoundingClientRect(), stage=sourceStage.getBoundingClientRect();
  const sx=pic.width/source.width, sy=pic.height/source.height;
  Object.assign(roiBox.style,{left:`${pic.left-stage.left+rect.x*sx}px`,top:`${pic.top-stage.top+rect.y*sy}px`,
    width:`${rect.w*sx}px`,height:`${rect.h*sy}px`});
}
function setRoiSelecting(active) {
  roiSelecting=active;
  roiSelect.setAttribute('aria-pressed',String(active));
  if(active)sourceStage.dataset.roiSelecting='true';
  else delete sourceStage.dataset.roiSelecting;
}
function commitRoi(rect) {
  roiPreset=null;
  if(new URLSearchParams(location.search).has('roi')) {
    try { const url=new URL(location.href); url.searchParams.delete('roi'); history.replaceState(null,'',url); } catch { /* file: */ }
  }
  roi=rect;roiClear.hidden=!rect;
  roiInfo.textContent=rect?'正在重描精细框…':'';
  refreshRoiBox();scheduleTrace();
}
function localPoint(event) {
  const box=canvas.getBoundingClientRect();
  const x=(event.clientX-box.left)*source.width/box.width, y=(event.clientY-box.top)*source.height/box.height;
  return {x,y};
}
roiSelect.addEventListener('click',()=>{
  if(!source)return;
  setRoiSelecting(!roiSelecting);
  if(roiSelecting)roiInfo.textContent='在原图拖动选择范围';
  else roiInfo.textContent=roi?'精细框已选':'';
});
roiClear.addEventListener('click',()=>{roiGesture=null;setRoiSelecting(false);commitRoi(null);});
sourceStage.addEventListener('pointerdown',event=>{
  if(!roiSelecting || !source || event.target!==canvas || !event.isPrimary || event.button!==0)return;
  event.preventDefault();
  roiGesture={id:event.pointerId,start:localPoint(event),rect:null};
  sourceStage.setPointerCapture(event.pointerId);
});
sourceStage.addEventListener('pointermove',event=>{
  if(roiGesture?.id!==event.pointerId)return;
  const {start}=roiGesture, dest=localPoint(event);
  roiGesture.rect=checkedRoi(start.x,start.y,dest.x,dest.y,source);
  refreshRoiBox();
});
function releaseRoi(event) {
  if(roiGesture?.id!==event.pointerId)return;
  const {start}=roiGesture, dest=localPoint(event);
  const next=event.type==='pointerup'?checkedRoi(start.x,start.y,dest.x,dest.y,source):null;
  roiGesture=null;setRoiSelecting(false);
  if(next)commitRoi(next);
  else { roiInfo.textContent=roi?'精细框已选':'';refreshRoiBox(); }
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])sourceStage.addEventListener(type,releaseRoi);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && roiSelecting){roiGesture=null;setRoiSelecting(false);roiInfo.textContent=roi?'精细框已选':'';refreshRoiBox();}
});
function getRoiModule() {
  if(!roiModule)roiModule=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='./trace-roi.js?v=1';
    script.onload=()=>resolve(window.EquationTraceRoi);
    script.onerror=()=>{roiModule=null;script.remove();reject(new Error('无法加载精细重描'));};
    document.head.append(script);
  });
  return roiModule;
}

function exampleImage() {
  const image = document.createElement('canvas');
  image.width = 720;
  image.height = 600;
  const ctx = image.getContext('2d');
  const cx = 362;
  const cy = 304;
  const radius = 153;

  function fill(path, color) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  }

  function ring(outer, inner, start, end, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-.38);
    ctx.beginPath();
    ctx.ellipse(0, 0, outer[0], outer[1], 0, start, end);
    ctx.lineTo(inner[0] * Math.cos(end), inner[1] * Math.sin(end));
    ctx.ellipse(0, 0, inner[0], inner[1], 0, end, start, true);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function drawRings(start, end) {
    ring([286, 88], [271, 79], start, end, '#f4d790');
    ring([266, 76], [220, 58], start, end, '#a5a9eb');
    ring([251, 70], [238, 64], start, end, '#f8e9b5');
    ring([212, 52], [192, 45], start, end, '#e49388');
  }

  drawRings(0, 2 * Math.PI);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#f0ad76';
  ctx.fillRect(cx - radius, cy - radius, 2 * radius, 2 * radius);
  fill('M175 269 C283 175 380 240 539 154 L545 222 C405 285 315 233 179 324Z', '#ffdb9d');
  fill('M180 319 C289 229 380 296 545 205 L548 262 C409 340 336 286 180 382Z', '#f2986c');
  fill('M175 366 C300 278 407 349 543 252 L553 441 L170 472Z', '#d86a6e');
  fill('M169 406 C304 331 402 389 540 307 L553 440 L170 475Z', '#9c516f');
  fill('M207 446 C334 381 428 420 530 365 L547 477 L207 477Z', '#6d405f');
  fill('M381 349 C402 337 434 336 437 345 C439 354 408 365 388 364 C377 364 375 354 381 349Z', '#f0ad76');
  ctx.restore();
  drawRings(0, Math.PI);

  fill('M139 130 L147 156 L173 164 L147 172 L139 198 L131 172 L105 164 L131 156Z', '#f8e9b5');
  fill('M551 396 L557 415 L576 421 L557 427 L551 446 L545 427 L526 421 L545 415Z', '#a5a9eb');
  fill('M586 121 L590 131 L600 135 L590 139 L586 149 L582 139 L572 135 L582 131Z', '#f8e9b5');
  return image;
}

function fit(stage, element, width, height) {
  if (!stage.clientWidth) return;
  const scale = Math.min(Math.max(1, stage.clientWidth - 24) / width,
    Math.max(1, stage.clientHeight - 24) / height);
  const fittedWidth = width * scale;
  const fittedHeight = height * scale;
  element.style.width = `${fittedWidth}px`;
  element.style.height = `${fittedHeight}px`;
  element.style.transform = `translate(${pan.x * fittedWidth}px, ${pan.y * fittedHeight}px) scale(${zoom})`;
  stage.dataset.zoomed = String(zoom > 1);
}

function layoutPreviews() {
  if (source) fit(sourceStage, canvas, source.width, source.height);
  if (roi || roiGesture) refreshRoiBox();
  if (result) fit(resultStage, preview, result.width, result.height);
}

function setMode(mode) {
  comparison.dataset.mode = mode;
  byId('source-panel').hidden = mode === 'result';
  byId('result-panel').hidden = mode === 'source';
  for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  layoutPreviews();
}

function clampPan(value) {
  const limit = (zoom - 1) / 2;
  return Math.max(-limit, Math.min(value, limit));
}

function setZoom(next) {
  zoom = Math.max(1, Math.min(4, next));
  pan = { x: clampPan(pan.x), y: clampPan(pan.y) };
  zoomOut.disabled = zoom === 1;
  zoomIn.disabled = zoom === 4;
  zoomReset.textContent = `${Math.round(zoom * 100)}%`;
  layoutPreviews();
}

function enableStageInteractions(stage, frame, selectable = false) {
  let gesture;
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || (!selectable && zoom === 1) || (stage===sourceStage && roiSelecting)) return;
    gesture = { id: event.pointerId, startX: event.clientX, startY: event.clientY, startPan: pan, moved: false };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    if (!gesture.moved && Math.hypot(dx, dy) < 5) return;
    gesture.moved = true;
    if (zoom === 1 || !frame.clientWidth || !frame.clientHeight) return;
    stage.dataset.dragging = 'true';
    pan = {
      x: clampPan(gesture.startPan.x + dx / frame.clientWidth),
      y: clampPan(gesture.startPan.y + dy / frame.clientHeight)
    };
    layoutPreviews();
  });
  function endGesture(event) {
    if (gesture?.id !== event.pointerId) return;
    if (event.type === 'pointerup' && selectable && !gesture.moved && !shape.disabled) {
      const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-region]');
      if (hit && preview.contains(hit)) showFormula(Number(hit.dataset.region));
    }
    gesture = undefined;
    delete stage.dataset.dragging;
  }
  stage.addEventListener('pointerup', endGesture);
  stage.addEventListener('pointercancel', endGesture);
  stage.addEventListener('lostpointercapture', endGesture);
}

function setStatus(message, error = false) {
  status.textContent = message;
  status.dataset.error = error;
}

function setResultControls(enabled) {
  artworkReady = enabled;
  insertArtwork.disabled = !artworkReady || sendingArtwork;
  for (const element of [shape, copyButton, exportJson, exportSvg, ...regionList.children]) element.disabled = !enabled;
  updateRegionPaging(enabled);
}

function updateRegionPaging(enabled) {
  const count = result?.regions.length ?? 0;
  byId('region-pages').hidden = count <= rowsPerPage;
  previousRegions.disabled = !enabled || regionPage <= 0;
  nextRegions.disabled = !enabled || (regionPage + 1) * rowsPerPage >= count;
}

function useSource(image, name, savedSource) {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  source = { image, name, width, height, savedSource };
  roiGesture=null;setRoiSelecting(false);
  roi=parseRoi(roiPreset,source);roiClear.hidden=!roi;roiBox.hidden=!roi;
  roiInfo.textContent=roi?'正在重描精细框…':'';
  for (const setting of [colors, resolution, reduceSpeckles, outline]) setting.disabled = false;
  const factor = Math.min(1, 1000 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * factor));
  canvas.height = Math.max(1, Math.round(height * factor));
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  byId('source-name').textContent = name;
  byId('source-name').title = name;
  byId('source-size').textContent = `${width} × ${height}`;
  result = null;
  showResult(null);
  setZoom(1);
  scheduleTrace();
}

async function loadFile(file) {
  if (!file) return;
  const version = ++loadVersion;
  const url = URL.createObjectURL(file);
  setStatus('正在打开图片…');
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (version === loadVersion) useSource(image, file.name);
  } catch {
    if (version === loadVersion) setStatus('无法读取图片。请尝试 PNG、JPEG 或 WebP。', true);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function scheduleTrace() {
  byId('color-setting').value = `${colors.value} 色`;
  byId('resolution-setting').value = `${resolution.value} px`;
  if (!source) return;
  clearTimeout(renderTimer);
  activeTrace?.abort();
  activeTrace = new AbortController();
  const { signal } = activeTrace;
  setResultControls(false);
  setStatus('正在生成公式…');
  stageMessage.textContent = '正在生成公式…';
  stageMessage.hidden = false;
  resultStage.setAttribute('aria-busy', 'true');
  renderTimer = setTimeout(() => generate(signal), 160);
}

let traceWorker = null;
let vtracerFallbackPromise = null;

function loadVTracerFallback() {
  if (window.VTracer) return Promise.resolve(window.VTracer);
  if (!vtracerFallbackPromise) {
    vtracerFallbackPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = './vendor/vtracer.js';
      script.addEventListener('load', () => {
        if (window.VTracer) resolve(window.VTracer);
        else reject(new Error('VTracer 未就绪'));
      }, { once: true });
      script.addEventListener('error', () => {
        vtracerFallbackPromise = null;
        reject(new Error('无法加载 VTracer'));
      }, { once: true });
      document.head.append(script);
    });
  }
  return vtracerFallbackPromise;
}

function disposeTraceWorker() {
  if (!traceWorker) return;
  traceWorker.terminate();
  traceWorker = null;
}

function getTraceWorker() {
  if (!traceWorker) traceWorker = new Worker('vector-worker.js?v=4');
  return traceWorker;
}

async function tracePixels({ data, width, height }, signal, overrides) {
  const pixels = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  const options = {
    hierarchical: 'stacked', mode: 'spline',
    filterSpeckle: reduceSpeckles.checked ? 2 : 0, colorPrecision: 8, layerDifference: 12,
    lengthThreshold: 3.5, spliceThreshold: 25, pathPrecision: 2, optimize: 0
  };
  if (overrides) Object.assign(options,overrides);
  if (location.protocol === 'file:') {
    const vtracer = await loadVTracerFallback();
    if (signal.aborted) throw signal.reason;
    const input = (overrides || options.filterSpeckle > 0) ? EquationTraceCleanup.prepareTracePixels(pixels, width, height) : pixels;
    return vtracer.convertPixels(input, width, height, options);
  }

  const worker = getTraceWorker();
  return await new Promise((resolve, reject) => {
    let settled = false;
    const finish = (handler, value) => {
      if (settled) return;
      settled = true;
      signal.removeEventListener('abort', onAbort);
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      handler(value);
    };
    const onAbort = () => {
      // Terminate only when aborting an in-flight trace so slider drags don't queue stale work.
      disposeTraceWorker();
      finish(reject, signal.reason);
    };
    const onMessage = ({ data: response }) => {
      if (response.error) finish(reject, new Error(response.error));
      else finish(resolve, response.svg);
    };
    const onError = (event) => {
      disposeTraceWorker();
      finish(reject, new Error(event.message || '无法启动 VTracer'));
    };
    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener('abort', onAbort, { once: true });
    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.postMessage(overrides ? { pixels, width, height, options, forceCleanup: true } :
      { pixels, width, height, options }, [pixels.buffer]);
  });
}

async function generate(signal) {
  try {
    const factor = Math.min(1, resolution.valueAsNumber / Math.max(source.width, source.height));
    scratch.width = Math.max(1, Math.round(source.width * factor));
    scratch.height = Math.max(1, Math.round(source.height * factor));
    sampler.imageSmoothingQuality = 'high';
    sampler.drawImage(source.image, 0, 0, scratch.width, scratch.height);
    const pixels = sampler.getImageData(0, 0, scratch.width, scratch.height);
    const svg = await tracePixels(pixels, signal);
    if (signal.aborted) return;
    const drawing = EquationVector.fromSvg(svg, pixels.width, pixels.height, colors.valueAsNumber,
      () => sampler.getImageData(0, 0, pixels.width, pixels.height));
    const box=roi;
    if(box){
      const start=performance.now(), original=source;
      try {
        const detail=await getRoiModule();
        if(signal.aborted)return;
        const extra=await detail.trace(drawing,original,box,colors.valueAsNumber,tracePixels,signal);
        if(signal.aborted)return;
        if(extra.length){
          drawing.regions.push(...extra);
          drawing.roiCount=extra.length;
          drawing.roiMs=Math.round(performance.now()-start);
          roiInfo.textContent=`精细框 +${extra.length} 个色块 · ${drawing.roiMs} ms`;
        }else roiInfo.textContent='精细框未追加色块（透明或超过预算）';
      } catch {
        if(signal.aborted)return;
        roiInfo.textContent='精细框重描失败，已保留底图';
      }
    }
    result=drawing;
    showResult(result);
    const count = result.regions.length;
    if (count > 1000) setStatus('公式较多，可以降低精度或颜色上限。');
    else setStatus(count ? '已生成' : '图片没有可描绘的不透明区域。');
  } catch (error) {
    if (signal.aborted) return;
    console.error(error);
    result = null;
    showResult(null);
    stageMessage.textContent = '重建失败';
    setStatus('重建失败。请尝试更换图片。', true);
  } finally {
    if (!signal.aborted) resultStage.removeAttribute('aria-busy');
  }
}

function showResult(drawing, index = 1) {
  const count = drawing?.regions.length ?? 0;
  const focusedRegion = regionList.contains(document.activeElement);
  preview.hidden = !count;
  stageMessage.hidden = Boolean(count);
  stageMessage.textContent = count ? '' : '没有可描绘的区域';
  preview.replaceChildren();
  resultPaths = [];
  selectionOutline = null;
  if (count) {
    const parsed = new DOMParser().parseFromString(EquationVector.toSvg(drawing, outline.checked), 'image/svg+xml');
    const svg = document.importNode(parsed.documentElement, true);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', '由贝塞尔公式重建的图像');
    resultPaths = [...svg.querySelectorAll('path')];
    resultPaths.forEach((path, index) => path.setAttribute('data-region', index + 1));
    selectionOutline = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    selectionOutline.setAttribute('class', 'art-selection');
    selectionOutline.setAttribute('fill', 'none');
    selectionOutline.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(selectionOutline);
    preview.append(svg);
  }

  byId('result-size').textContent = drawing?.width ? `${drawing.width} × ${drawing.height}` : '—';
  shape.max = Math.max(1, count);
  byId('shape-total').textContent = `${number.format(count)} 个色块`;
  regionPage = -1;
  showFormula(index);
  setResultControls(Boolean(count));
  if (focusedRegion) regionList.querySelector('[aria-pressed="true"]')?.focus();
  layoutPreviews();
}

function makeRegionButton(region, index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'art-region';
  button.dataset.regionButton = index;
  const swatch = document.createElement('span');
  swatch.className = 'art-swatch';
  swatch.setAttribute('aria-hidden', 'true');
  swatch.style.setProperty('--swatch', region.color);
  const color = document.createElement('span');
  color.className = 'art-meta';
  color.textContent = region.color.toUpperCase();
  button.append(swatch, `色块 ${number.format(index)}`, color);
  button.addEventListener('click', () => showFormula(index));
  return button;
}

function showRegionList(index) {
  const page = Math.floor((index - 1) / rowsPerPage);
  if (regionPage !== page) {
    regionPage = page;
    const first = page * rowsPerPage;
    const regions = result?.regions.slice(first, first + rowsPerPage) ?? [];
    regionList.replaceChildren(...regions.map((region, offset) => makeRegionButton(region, first + offset + 1)));
  }
  for (const button of regionList.children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.regionButton) === index));
  }
  updateRegionPaging(!shape.disabled);
}

function showFormula(index) {
  currentShape = Math.max(1, Math.min(Math.round(index) || 1, result?.regions.length ?? 0));
  shape.value = currentShape;
  const region = result?.regions[currentShape - 1];
  showRegionList(currentShape);
  byId('formula-note').hidden = !region;
  byId('formula-heading').textContent = region ? `色块 ${number.format(currentShape)} 的公式` : '色块公式';
  if (region) {
    const [expression] = EquationVector.regionExpressions(region, result.height, currentShape - 1);
    try {
      katex.render(expression.latex, formulaField, { output: 'mathml' });
    } catch {
      formulaField.textContent = '这个色块的公式无法排版，可复制公式或导出 JSON。';
    }
    const path = resultPaths[currentShape - 1];
    if (path && selectionOutline) selectionOutline.setAttribute('d', path.getAttribute('d'));
  } else {
    formulaField.textContent = '生成后可点选色块查看公式';
  }
  formulaField.tabIndex = region ? 0 : -1;
  formulaField.scrollLeft = 0;
  byId('expression-color').style.setProperty('--swatch', region?.color ?? 'transparent');
}

function download(content, extension, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  const stem = source.name.replace(/\.[^.]+$/, '');
  link.href = url;
  link.download = `${stem}-图片转公式.${extension}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

byId('choose').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  loadFile(fileInput.files[0]);
  fileInput.value = '';
});

const dropTarget = byId('drop-target');
dropTarget.addEventListener('dragover', event => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
  dropTarget.dataset.dropping = 'true';
});
dropTarget.addEventListener('dragleave', event => {
  if (!dropTarget.contains(event.relatedTarget)) delete dropTarget.dataset.dropping;
});
dropTarget.addEventListener('drop', event => {
  event.preventDefault();
  delete dropTarget.dataset.dropping;
  loadFile(event.dataTransfer.files[0]);
});

function loadExample() {
  loadVersion++;
  useSource(exampleImage(), '土星 · 内置示例');
}

byId('example').addEventListener('click', loadExample);
colors.addEventListener('input', scheduleTrace);
resolution.addEventListener('input', scheduleTrace);
reduceSpeckles.addEventListener('change', scheduleTrace);
outline.addEventListener('change', () => {
  if (result && !resultStage.hasAttribute('aria-busy')) showResult(result, currentShape);
});
shape.addEventListener('change', () => {
  if (shape.disabled) return;
  showFormula(Number.isFinite(shape.valueAsNumber) ? shape.valueAsNumber : currentShape);
});
for (const [button, offset] of [[previousRegions, -1], [nextRegions, 1]]) {
  button.addEventListener('click', () => {
    showFormula((regionPage + offset) * rowsPerPage + 1);
    if (button.disabled) regionList.querySelector('[aria-pressed="true"]')?.focus();
  });
}

for (const button of modeButtons) button.addEventListener('click', () => setMode(button.dataset.mode));
narrow.addEventListener('change', ({ matches }) => {
  if (matches && comparison.dataset.mode === 'compare') setMode('result');
});
zoomOut.addEventListener('click', () => setZoom(zoom / 1.25));
zoomIn.addEventListener('click', () => setZoom(zoom * 1.25));
zoomReset.addEventListener('click', () => setZoom(1));
enableStageInteractions(sourceStage, canvas);
enableStageInteractions(resultStage, preview, true);

function copyWithSelection(latex) {
  const buffer = document.createElement('textarea');
  buffer.className = 'clipboard-buffer';
  buffer.readOnly = true;
  buffer.value = latex;
  const focus = document.activeElement;
  document.body.append(buffer);
  try {
    buffer.focus({ preventScroll: true });
    buffer.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    buffer.remove();
    focus?.focus({ preventScroll: true });
  }
}

copyButton.addEventListener('click', async () => {
  const [expression] = EquationVector.regionExpressions(result.regions[currentShape - 1], result.height, currentShape - 1);
  const { latex } = expression;
  try {
    await navigator.clipboard.writeText(latex);
  } catch {
    if (!copyWithSelection(latex)) {
      setStatus('无法访问剪贴板。请检查浏览器权限，或导出 Desmos JSON。', true);
      return;
    }
  }
  setStatus('已复制。绘制本块公式需要先载入 JSON 中的 3 条共享函数。');
});
exportJson.addEventListener('click', () => {
  const graph = EquationVector.desmosGraph(result, outline.checked);
  download(JSON.stringify(graph, null, 2), 'json', 'application/json');
});
exportSvg.addEventListener('click', () => download(EquationVector.toSvg(result, outline.checked), 'svg', 'image/svg+xml'));

if (artworkEmbedded) insertArtwork.textContent = artworkEditing ? '更新稿件配图' : '插入当前稿件';
insertArtwork.addEventListener('click', async () => {
  if (!artworkReady || sendingArtwork) return;
  const drawing = result;
  const original = source;
  const settings = {
    version: 1, name: source.name.slice(0, 120), colors: colors.valueAsNumber,
    resolution: resolution.valueAsNumber, speckles: reduceSpeckles.checked, outline: outline.checked,
  };
  const stem = source.name.replace(/\.[^.]+$/, '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 100);
  const alt = stem ? stem + '（图片转公式）' : '图片转公式配图';
  sendingArtwork = true;
  insertArtwork.disabled = true;
  setStatus('正在准备配图…');
  try {
    await sendArtworkToEditor(() => makeArtworkPng(drawing, settings.outline), alt,
      // The current editor schema does not persist ROI metadata. Send the
      // exact composed PNG rather than saving a project that reopens without it.
      () => drawing.roiCount ? undefined : ({ ...settings, source: captureArtworkSource(original) }));
    if (!artworkEmbedded) setStatus('配图已送到编辑器，请在那里确认插入。');
  } catch (error) {
    setStatus(error instanceof Error ? error.message : '无法插入配图。请稍后重试。', true);
  } finally {
    sendingArtwork = false;
    insertArtwork.disabled = !artworkReady;
  }
});

const resizeObserver = new ResizeObserver(layoutPreviews);
resizeObserver.observe(sourceStage);
resizeObserver.observe(resultStage);
setMode(narrow.matches ? 'result' : 'compare');
if (artworkEditing) {
  for (const setting of [colors, resolution, reduceSpeckles, outline]) setting.disabled = true;
  setStatus('正在恢复配图和描图设置…');
}
connectArtworkEditor(async project => {
  if (!project || typeof project.source !== 'string' ||
      !/^data:image\/(?:png|webp);base64,/.test(project.source)) {
    setStatus('无法读取随稿保存的原图。可以重新选择图片。', true);
    return;
  }
  const version = ++loadVersion;
  try {
    const image = new Image();
    image.src = project.source;
    await image.decode();
    if (version !== loadVersion) return;
    colors.value = project.colors;
    resolution.value = project.resolution;
    reduceSpeckles.checked = project.speckles;
    outline.checked = project.outline;
    useSource(image, project.name, project.source);
  } catch {
    if (version === loadVersion) setStatus('无法打开随稿保存的原图。可以重新选择图片。', true);
  }
});
if (!artworkEditing) loadExample();
