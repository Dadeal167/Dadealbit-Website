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
const copyDesmosScript = byId('copy-desmos-script');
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
const overlayLayer = byId('overlay-layer');
const overlaySplit = byId('overlay-split');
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
const roiControls = document.querySelector('.art-roi-controls');
const animBar = byId('anim-bar');
const animPlay = byId('anim-play');
const animK = byId('anim-k');
const animKValue = byId('anim-k-value');
const animSpeed = byId('anim-speed');
const animMeta = byId('anim-meta');
const animFramesField = byId('anim-frames-field');
const animFrames = byId('anim-frames');
const animFramesSetting = byId('anim-frames-setting');
const animRangeField = byId('anim-range-field');
const animRangeSetting = byId('anim-range-setting');
const animStart = byId('anim-start');
const animEnd = byId('anim-end');
const animLoadField = byId('anim-load-field');
const animLoad = byId('anim-load');
const defaultFormulaNote = byId('formula-note').textContent;

let roiPreset = new URLSearchParams(location.search).get('roi');
let roi = null;
let roiGesture = null;
let roiSelecting = false;
let roiModule;
let animModule;
let animGraph = null;
let animCurvesByFrame = [];
let animPreviewUrls = [];
let currentFrame = 1;
let animPlaying = false;
let animPlayTimer = 0;
let savedStaticSettings = null;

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

function loadScriptOnce(src, ready) {
  if (ready()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => ready() ? resolve() : reject(new Error(`脚本未就绪：${src}`));
    script.onerror = () => { script.remove(); reject(new Error(`无法加载脚本：${src}`)); };
    document.head.append(script);
  });
}

function getAnimModule() {
  if (!animModule) {
    animModule = Promise.all([
      loadScriptOnce('./vendor/polygon-clipping.js', () => Boolean(window.polygonClipping)),
      loadScriptOnce('./trace-anim.js?v=1', () => Boolean(window.EquationTraceAnim))
    ]).then(() => window.EquationTraceAnim).catch(error => {
      animModule = null;
      throw error;
    });
  }
  return animModule;
}

function stopAnimPlayback() {
  if (animPlayTimer) {
    clearTimeout(animPlayTimer);
    animPlayTimer = 0;
  }
  animPlaying = false;
  if (animPlay) {
    animPlay.textContent = '▶ 播放';
    animPlay.setAttribute('aria-pressed', 'false');
  }
}

function clearAnimPreviewUrls() {
  for (const url of animPreviewUrls) if (url) URL.revokeObjectURL(url);
  animPreviewUrls = [];
}

function drawSourceCanvas(image, width, height) {
  const factor = Math.min(1, 1000 / Math.max(width, height));
  const w = Math.max(1, Math.round(width * factor));
  const h = Math.max(1, Math.round(height * factor));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(image, 0, 0, w, h);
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

function setOverlaySplit(pct) {
  const clamped = Math.max(0, Math.min(100, Number(pct)));
  comparison.style.setProperty('--overlay-split', `${clamped}%`);
  if (overlaySplit && Number(overlaySplit.value) !== clamped) overlaySplit.value = String(clamped);
}

function setMode(mode) {
  comparison.dataset.mode = mode;
  byId('source-panel').hidden = mode === 'result';
  byId('result-panel').hidden = mode === 'source';
  if (overlayLayer) overlayLayer.hidden = mode !== 'overlay';
  if (mode === 'overlay') {
    if (roiSelecting) setRoiSelecting(false);
    setOverlaySplit(overlaySplit ? overlaySplit.value : 50);
  }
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
  for (const element of [shape, copyButton, copyDesmosScript, exportJson, exportSvg, ...regionList.children]) element.disabled = !enabled;
  updateRegionPaging(enabled);
}

function activeItemCount() {
  if (result?.animated) return (animCurvesByFrame[currentFrame - 1] ?? []).length;
  return result?.regions?.length ?? 0;
}

function updateRegionPaging(enabled) {
  const count = activeItemCount();
  byId('region-pages').hidden = count <= rowsPerPage;
  previousRegions.disabled = !enabled || regionPage <= 0;
  nextRegions.disabled = !enabled || (regionPage + 1) * rowsPerPage >= count;
}

function useSource(image, name, savedSource) {
  stopAnimPlayback();
  clearAnimPreviewUrls();
  animGraph = null;
  animCurvesByFrame = [];
  if (savedStaticSettings) {
    colors.value = savedStaticSettings.colors;
    resolution.value = savedStaticSettings.resolution;
    savedStaticSettings = null;
  }
  animBar.hidden = true;
  animFramesField.hidden = true;
  animRangeField.hidden = true;
  animLoadField.hidden = true;
  if (roiControls) roiControls.hidden = false;
  byId('formula-note').textContent = defaultFormulaNote;
  const shapeLabel = byId('shape-label');
  if (shapeLabel) shapeLabel.textContent = '跳到色块';

  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  source = { image, name, width, height, savedSource };
  roiGesture=null;setRoiSelecting(false);
  roi=parseRoi(roiPreset,source);roiClear.hidden=!roi;roiBox.hidden=!roi;
  roiInfo.textContent=roi?'正在重描精细框…':'';
  for (const setting of [colors, resolution, reduceSpeckles, outline]) setting.disabled = false;
  drawSourceCanvas(image, width, height);
  byId('source-name').textContent = name;
  byId('source-name').title = name;
  byId('source-size').textContent = `${width} × ${height}`;
  result = null;
  showResult(null);
  setZoom(1);
  scheduleTrace();
}

function useAnimatedSource(info, name) {
  stopAnimPlayback();
  clearAnimPreviewUrls();
  animGraph = null;
  animCurvesByFrame = [];
  if (!source?.animated) {
    savedStaticSettings = { colors: colors.value, resolution: resolution.value };
    if (colors.valueAsNumber > 24) colors.value = '24';
    if (resolution.valueAsNumber > 640) resolution.value = '640';
  }
  source = {
    animated: true,
    name,
    width: info.width,
    height: info.height,
    bytes: info.bytes,
    type: info.type,
    rawFrameCount: info.rawFrameCount,
    rangeStart: 1,
    rangeEnd: info.rawFrameCount,
    maxFrames: info.maxFrames,
    poster: info.poster,
    frames: [],
    totalDurationMs: 0
  };
  roi = null;
  roiGesture = null;
  setRoiSelecting(false);
  roiClear.hidden = true;
  roiBox.hidden = true;
  roiInfo.textContent = '';
  if (roiControls) roiControls.hidden = true;
  const shapeLabel = byId('shape-label');
  if (shapeLabel) shapeLabel.textContent = '跳到公式组';
  animBar.hidden = false;
  animFramesField.hidden = false;
  animRangeField.hidden = info.rawFrameCount <= 2;
  animLoadField.hidden = false;
  animStart.min = '1';
  animStart.max = String(Math.max(1, info.rawFrameCount - 1));
  animStart.value = '1';
  animEnd.min = '2';
  animEnd.max = String(info.rawFrameCount);
  animEnd.value = String(info.rawFrameCount);
  animRangeSetting.value = `1–${info.rawFrameCount} 帧`;
  animFrames.min = '2';
  animFrames.max = String(info.maxFrames);
  animFrames.value = String(info.defaultFrames);
  animFrames.disabled = info.maxFrames <= 2;
  animFramesSetting.value = `${info.defaultFrames} 帧`;
  animK.min = '1';
  animK.max = String(info.defaultFrames);
  animK.value = '1';
  animK.disabled = true;
  animPlay.disabled = true;
  animKValue.value = `1 / ${info.defaultFrames}`;
  animMeta.textContent = `原动图 ${info.rawFrameCount} 帧`;

  for (const setting of [colors, resolution, reduceSpeckles, outline]) setting.disabled = false;
  drawSourceCanvas(info.poster, info.width, info.height);
  byId('source-name').textContent = name;
  byId('source-name').title = name;
  byId('source-size').textContent = `${info.width} × ${info.height} · ${info.rawFrameCount} 帧`;
  result = null;
  showResult(null);
  setZoom(1);
  scheduleTrace();
}

async function loadFile(file) {
  if (!file) return;
  const version = ++loadVersion;
  setStatus('正在打开图片…');
  try {
    if (window.EquationAnimation?.probeAnimatedFile) {
      const animated = await window.EquationAnimation.probeAnimatedFile(file);
      if (version !== loadVersion) return;
      if (animated) {
        useAnimatedSource(animated, file.name);
        return;
      }
    }
  } catch (error) {
    console.warn('Animated decode probe skipped:', error);
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (version === loadVersion) useSource(image, file.name);
  } catch {
    if (version === loadVersion) setStatus('无法读取图片。请尝试 PNG、JPEG、WebP 或 GIF。', true);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function scheduleTrace() {
  byId('color-setting').value = `${colors.value} 色`;
  byId('resolution-setting').value = `${resolution.value} px`;
  if (source?.animated) animFramesSetting.value = `${animFrames.value} 帧`;
  if (!source) return;
  stopAnimPlayback();
  clearTimeout(renderTimer);
  activeTrace?.abort();
  activeTrace = new AbortController();
  const { signal } = activeTrace;
  setResultControls(false);
  if (source.animated) {
    animPlay.disabled = true;
    animK.disabled = true;
  }
  const busyText = source.animated ? '正在准备动画帧…' : '正在生成公式…';
  setStatus(busyText);
  stageMessage.textContent = busyText;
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

function runAnimWorkerTrace(worker, payload, buffers, signal) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (handler, value) => {
      if (settled) return;
      settled = true;
      signal.removeEventListener('abort', onAbort);
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      handler(value);
    };
    const onAbort = () => finish(reject, signal.reason);
    const onMessage = ({ data: response }) => {
      if (response.error) finish(reject, new Error(response.error));
      else finish(resolve, response);
    };
    const onError = (event) => finish(reject, new Error(event.message || '无法启动动画描图线程'));
    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener('abort', onAbort, { once: true });
    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.postMessage(payload, buffers);
  });
}

async function traceAnimatedFramesParallel(framePayloads, sharedPalette, signal, animMod, onProgress) {
  const maxColors = colors.valueAsNumber;
  const total = framePayloads.length;
  const results = new Array(total);
  let completed = 0;

  if (location.protocol === 'file:' || total <= 1) {
    const vtracer = await loadVTracerFallback();
    for (let i = 0; i < total; i++) {
      if (signal.aborted) throw signal.reason;
      const { data, width, height } = framePayloads[i];
      const pixels = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
      results[i] = animMod.traceAnimatedFrame(pixels, width, height, maxColors, sharedPalette, vtracer.convertPixels);
      onProgress(++completed, total);
    }
    return results;
  }

  const poolSize = Math.max(1, Math.min(4, navigator.hardwareConcurrency || 2, total));
  const workers = Array.from({ length: poolSize }, () => new Worker('anim-worker.js?v=1'));
  const terminateAll = () => {
    for (const worker of workers) worker.terminate();
  };
  const onAbort = () => terminateAll();
  signal.addEventListener('abort', onAbort, { once: true });

  let nextIndex = 0;
  try {
    await Promise.all(workers.map(async worker => {
      while (nextIndex < total) {
        if (signal.aborted) throw signal.reason;
        const i = nextIndex++;
        const { data, width, height } = framePayloads[i];
        const pixels = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
        const traced = await runAnimWorkerTrace(
          worker,
          { pixels, width, height, maxColors, sharedPalette },
          [pixels.buffer],
          signal
        );
        if (signal.aborted) throw signal.reason;
        results[i] = traced;
        onProgress(++completed, total);
      }
    }));
    return results;
  } finally {
    signal.removeEventListener('abort', onAbort);
    terminateAll();
  }
}

async function generate(signal) {
  try {
    const factor = Math.min(1, resolution.valueAsNumber / Math.max(source.width, source.height));
    scratch.width = Math.max(1, Math.round(source.width * factor));
    scratch.height = Math.max(1, Math.round(source.height * factor));
    sampler.imageSmoothingQuality = 'high';

    if (source.animated) {
      const range = window.EquationAnimation.clampRange(source.rawFrameCount, animStart.valueAsNumber, animEnd.valueAsNumber);
      const maxSelectable = Math.min(window.EquationAnimation.MAX_SELECTABLE_FRAMES, range.span);
      const targetFrames = Math.max(2, Math.min(maxSelectable, animFrames.valueAsNumber || maxSelectable));
      setStatus('正在加载动图引擎并解码帧…');
      stageMessage.textContent = '正在解码动画帧…';
      const [animMod, extracted] = await Promise.all([
        getAnimModule(),
        window.EquationAnimation.extractFrames(source.bytes, source.type, source.rawFrameCount, targetFrames, signal, range.start, range.end)
      ]);
      if (signal.aborted) return;
      source.frames = extracted.frames;
      source.totalDurationMs = extracted.totalDurationMs;

      const framePayloads = extracted.frames.map(frame => {
        sampler.clearRect(0, 0, scratch.width, scratch.height);
        sampler.drawImage(frame.canvas, 0, 0, scratch.width, scratch.height);
        return sampler.getImageData(0, 0, scratch.width, scratch.height);
      });

      setStatus('正在统一全局调色板…');
      stageMessage.textContent = '正在统一全局调色板…';
      const keyframeCount = Math.min(4, framePayloads.length);
      const smoothedKeyframes = [];
      for (let k = 0; k < keyframeCount; k++) {
        const idx = Math.floor((k * framePayloads.length) / keyframeCount);
        const { data, width, height } = framePayloads[idx];
        smoothedKeyframes.push(animMod.edgeSmooth(data, width, height));
      }
      const sharedPalette = animMod.buildPalette(smoothedKeyframes, colors.valueAsNumber, 600000)
        .map(({ rgb, fixed }) => ({ rgb, fixed }));
      if (signal.aborted) return;

      const progressText = (done, total) => `正在描图：已完成 ${done} / ${total} 帧…`;
      setStatus(progressText(0, framePayloads.length));
      stageMessage.textContent = progressText(0, framePayloads.length);
      const tracedRaw = await traceAnimatedFramesParallel(framePayloads, sharedPalette, signal, animMod, (done, total) => {
        if (!signal.aborted) {
          const msg = progressText(done, total);
          setStatus(msg);
          stageMessage.textContent = msg;
        }
      });
      if (signal.aborted) return;

      const tracedFrames = tracedRaw.map((traced, i) => {
        const parsed = EquationVector.fromSvg(traced.svg, framePayloads[i].width, framePayloads[i].height, Infinity);
        const refined = animMod.refineAnimatedFrame(parsed, traced.pixels, reduceSpeckles.checked, traced.highlights);
        refined.displayDurationMs = extracted.frames[i].displayDurationMs;
        return refined;
      });
      result = {
        animated: true,
        width: tracedFrames[0].width,
        height: tracedFrames[0].height,
        frames: tracedFrames,
        totalDurationMs: extracted.totalDurationMs,
        rawFrameCount: extracted.rawFrameCount,
        rangeStart: extracted.rangeStart,
        rangeEnd: extracted.rangeEnd
      };
      showAnimatedResult(result, 1);
      return;
    }

    sampler.clearRect(0, 0, scratch.width, scratch.height);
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

function syncAnimPeriod() {
  if (!result?.animated || !animGraph?.controlExpressions?.length) return;
  const speed = Number(animSpeed.value) || 1;
  const period = Math.max(400, Math.min(30000, Math.round((result.totalDurationMs || result.frames.length * 100) / speed)));
  animGraph.controlExpressions[0].slider.animationPeriod = period;
  if (animGraph.animation) animGraph.animation.animationPeriod = period;
}

function scheduleNextAnimTick() {
  if (!animPlaying || !result?.animated) return;
  const frame = result.frames[currentFrame - 1];
  const speed = Number(animSpeed.value) || 1;
  const delay = Math.max(30, Math.round((frame?.displayDurationMs || 100) / speed));
  animPlayTimer = setTimeout(() => {
    if (!animPlaying || !result?.animated) return;
    const next = (currentFrame % result.frames.length) + 1;
    showAnimatedFrame(next, false);
    scheduleNextAnimTick();
  }, delay);
}

function startAnimPlayback() {
  if (!result?.animated || !animGraph || animPlaying) return;
  animPlaying = true;
  animPlay.textContent = '⏸ 暂停';
  animPlay.setAttribute('aria-pressed', 'true');
  scheduleNextAnimTick();
}

function makeAnimBatchButton(expression, index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'art-region';
  button.dataset.regionButton = index;
  const swatch = document.createElement('span');
  swatch.className = 'art-swatch';
  swatch.setAttribute('aria-hidden', 'true');
  swatch.style.setProperty('--swatch', expression.color || 'transparent');
  const countMatch = /1\.\.\.(\d+)/.exec(expression.latex || '');
  const meta = document.createElement('span');
  meta.className = 'art-meta';
  meta.textContent = countMatch ? `${number.format(Number(countMatch[1]))} 块` : (expression.fill ? '填充' : '描边');
  button.append(swatch, `公式组 ${number.format(index)}`, meta);
  button.addEventListener('click', () => showAnimatedFormula(index));
  return button;
}

function showAnimatedFormula(index) {
  const curves = animCurvesByFrame[currentFrame - 1] ?? [];
  currentShape = Math.max(1, Math.min(Math.round(index) || 1, curves.length));
  shape.value = currentShape;
  const page = Math.floor((currentShape - 1) / rowsPerPage);
  if (regionPage !== page) {
    regionPage = page;
    const first = page * rowsPerPage;
    const slice = curves.slice(first, first + rowsPerPage);
    regionList.replaceChildren(...slice.map((expr, offset) => makeAnimBatchButton(expr, first + offset + 1)));
  }
  for (const button of regionList.children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.regionButton) === currentShape));
  }
  updateRegionPaging(!shape.disabled);

  const expression = curves[currentShape - 1];
  const note = byId('formula-note');
  note.hidden = !expression;
  note.textContent = '动图模式采用多边形批处理公式与变量 k 滑块。导出 Desmos JSON 包含全部帧、k 滑块与顶点列表，可直接配合浏览器扩展一键载入播放。';
  byId('formula-heading').textContent = expression
    ? `第 ${currentFrame} 帧 · 公式组 ${number.format(currentShape)}`
    : '动画公式';
  if (expression) {
    try {
      katex.render(expression.latex, formulaField, { output: 'mathml' });
    } catch {
      formulaField.textContent = expression.latex;
    }
  } else {
    formulaField.textContent = '当前帧没有可显示的动画公式';
  }
  formulaField.tabIndex = expression ? 0 : -1;
  formulaField.scrollLeft = 0;
  byId('expression-color').style.setProperty('--swatch', expression?.color ?? 'transparent');
}

function showAnimatedFrame(frameNumber, updateDetails = true) {
  if (!result?.animated || !animGraph) return;
  const totalFrames = result.frames.length;
  currentFrame = Math.max(1, Math.min(Math.round(frameNumber) || 1, totalFrames));
  animK.value = String(currentFrame);
  animKValue.value = `${currentFrame} / ${totalFrames}`;

  const sourceFrame = source?.frames?.[currentFrame - 1];
  if (sourceFrame?.canvas) drawSourceCanvas(sourceFrame.canvas, source.width, source.height);

  const url = animPreviewUrls[currentFrame - 1];
  preview.hidden = !url;
  stageMessage.hidden = Boolean(url);
  if (url) {
    let img = preview.querySelector('img.art-anim-frame');
    if (!img) {
      preview.replaceChildren();
      img = document.createElement('img');
      img.className = 'art-anim-frame';
      img.alt = '由多边形公式重建的动画帧';
      preview.append(img);
    }
    img.src = url;
    img.dataset.frame = String(currentFrame);
  } else {
    preview.replaceChildren();
    stageMessage.textContent = `第 ${currentFrame} 帧没有可描绘的轮廓`;
  }

  if (updateDetails) {
    const curves = animCurvesByFrame[currentFrame - 1] ?? [];
    const stat = animGraph.animation?.frameStats?.[currentFrame - 1];
    byId('shape-total').textContent = stat
      ? `第 ${currentFrame} 帧 · ${number.format(stat.curveCount)} 块 / ${curves.length} 组`
      : `第 ${currentFrame} 帧 · ${curves.length} 组公式`;
    shape.max = Math.max(1, curves.length);
    regionPage = -1;
    showAnimatedFormula(1);
    setResultControls(Boolean(curves.length));
  }
}

function showAnimatedResult(animResult, startFrame = 1) {
  stopAnimPlayback();
  clearAnimPreviewUrls();
  const animMod = window.EquationTraceAnim;
  const totalFrames = animResult.frames.length;
  const speed = Number(animSpeed.value) || 1;
  const hasAny = animResult.frames.some(frame => frame.regions.length > 0);
  animGraph = hasAny && animMod
    ? animMod.desmosAnimatedGraph(animResult.frames, {
      outline: outline.checked,
      load: animLoad.value,
      frameVar: 'k',
      totalDurationMs: animResult.totalDurationMs,
      speed
    })
    : null;

  animCurvesByFrame = Array.from({ length: totalFrames }, (_, i) => {
    const folder = `equation_art_frame_${i + 1}`;
    return animGraph?.expressions.filter(expr => expr.folderId === folder && (expr.fill || expr.lines)) ?? [];
  });
  animPreviewUrls = animResult.frames.map((frame, i) => {
    const items = animGraph?.framePreviews?.[i];
    if (!items?.length) return null;
    const svg = animMod.renderFrameSvg(frame, animGraph, i);
    return URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  });

  const totalCurves = animGraph?.stats.curveCount ?? 0;
  const totalBatches = animGraph?.stats.batchCount ?? 0;
  const avgShapes = totalFrames ? Math.round(totalCurves / totalFrames) : 0;
  const loopSec = ((animResult.totalDurationMs || totalFrames * 100) / 1000).toFixed(1);

  byId('result-size').textContent = animResult.width ? `${animResult.width} × ${animResult.height} · ${totalFrames} 帧` : '—';
  animK.min = '1';
  animK.max = String(totalFrames);
  animK.disabled = !totalCurves;
  animPlay.disabled = !totalCurves;
  const trimmed = animResult.rangeStart > 1 || animResult.rangeEnd < animResult.rawFrameCount;
  const rangeLabel = trimmed
    ? `第 ${animResult.rangeStart}–${animResult.rangeEnd} 帧 / 共 ${animResult.rawFrameCount} 帧`
    : `原动图 ${animResult.rawFrameCount} 帧`;
  animMeta.textContent = totalCurves
    ? `${rangeLabel} · 约 ${loopSec}s · 均 ${number.format(avgShapes)} 块/帧 · ${number.format(totalBatches)} 条公式`
    : rangeLabel;

  showAnimatedFrame(startFrame, true);
  setResultControls(Boolean(totalCurves));
  setStatus(totalCurves
    ? `已生成 ${totalFrames} 帧动画（拖动变量 k 或点击播放预览）`
    : '动画没有可描绘的不透明区域。');
  layoutPreviews();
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

function download(content, extension, type, suffix = '') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  const stem = source.name.replace(/\.[^.]+$/, '');
  link.href = url;
  link.download = suffix ? `${stem}-${suffix}-图片转公式.${extension}` : `${stem}-图片转公式.${extension}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

byId('choose').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  loadFile(fileInput.files[0]);
  fileInput.value = '';
});

const dropTarget = byId('drop-target');
let windowDragDepth = 0;
window.addEventListener('dragenter', event => {
  if (!event.dataTransfer?.types?.includes('Files')) return;
  windowDragDepth++;
  dropTarget.dataset.dropping = 'true';
});
window.addEventListener('dragover', event => {
  if (!event.dataTransfer?.types?.includes('Files')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
  dropTarget.dataset.dropping = 'true';
});
window.addEventListener('dragleave', event => {
  if (windowDragDepth <= 0) return;
  windowDragDepth--;
  if (windowDragDepth <= 0 || event.relatedTarget === null) {
    windowDragDepth = 0;
    delete dropTarget.dataset.dropping;
  }
});
window.addEventListener('drop', event => {
  windowDragDepth = 0;
  delete dropTarget.dataset.dropping;
  const file = event.dataTransfer?.files?.[0];
  if (!file) return;
  event.preventDefault();
  loadFile(file);
});

function isTextInputTarget(target) {
  if (!(target instanceof Element)) return false;
  if (target.isContentEditable) return true;
  if (target.tagName === 'TEXTAREA') return true;
  if (target.tagName === 'INPUT') {
    const type = (target.getAttribute('type') || 'text').toLowerCase();
    return !['range', 'checkbox', 'radio', 'button', 'submit', 'reset', 'color', 'file'].includes(type);
  }
  return false;
}

window.addEventListener('paste', event => {
  if (isTextInputTarget(event.target)) return;
  const dt = event.clipboardData;
  if (!dt) return;
  let file = null;
  for (const item of Array.from(dt.items || [])) {
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      file = item.getAsFile();
      if (file) break;
    }
  }
  if (!file) {
    file = Array.from(dt.files || []).find(f => f.type.startsWith('image/')) || null;
  }
  if (!file) return;
  event.preventDefault();
  const named = file.name ? file : new File([file], '剪贴板图片.png', { type: file.type || 'image/png' });
  loadFile(named);
});

function loadExample() {
  loadVersion++;
  useSource(exampleImage(), '土星 · 内置示例');
}

const artThemeButton = byId('art-theme');
if (artThemeButton) {
  const syncArtTheme = (dark, persist = false) => {
    if (dark) document.documentElement.dataset.theme = 'dark';
    else delete document.documentElement.dataset.theme;
    artThemeButton.setAttribute('aria-pressed', String(dark));
    artThemeButton.textContent = dark ? '浅色' : '深色';
    if (persist && !artworkEmbedded) {
      try { localStorage.setItem('dadealbit-tool-theme', dark ? 'dark' : 'light'); } catch { /* 禁用存储时忽略 */ }
    }
  };
  syncArtTheme(document.documentElement.dataset.theme === 'dark', false);
  artThemeButton.addEventListener('click', () => {
    syncArtTheme(document.documentElement.dataset.theme !== 'dark', true);
  });
}

byId('example').addEventListener('click', loadExample);
colors.addEventListener('input', scheduleTrace);
resolution.addEventListener('input', scheduleTrace);
animFrames.addEventListener('input', scheduleTrace);
function handleAnimRangeChange(changed) {
  if (!source?.animated) return;
  const total = source.rawFrameCount;
  let start = Math.floor(Number(animStart.value) || 1);
  let end = Math.floor(Number(animEnd.value) || total);
  start = Math.max(1, Math.min(total - 1, start));
  end = Math.max(2, Math.min(total, end));
  if (start >= end) {
    if (changed === 'start') {
      end = Math.min(total, start + 1);
      start = Math.max(1, end - 1);
    } else {
      start = Math.max(1, end - 1);
      end = Math.min(total, start + 1);
    }
  }
  animStart.value = String(start);
  animEnd.value = String(end);
  if (start === source.rangeStart && end === source.rangeEnd) return;
  source.rangeStart = start;
  source.rangeEnd = end;
  const span = end - start + 1;
  const maxFrames = Math.min(window.EquationAnimation.MAX_SELECTABLE_FRAMES, span);
  animFrames.max = String(maxFrames);
  animFrames.disabled = maxFrames <= 2;
  if (animFrames.valueAsNumber > maxFrames) animFrames.value = String(maxFrames);
  if (animFrames.valueAsNumber < 2) animFrames.value = '2';
  animFramesSetting.value = `${animFrames.value} 帧`;
  animRangeSetting.value = `${start}–${end} 帧`;
  scheduleTrace();
}
animStart.addEventListener('change', () => handleAnimRangeChange('start'));
animEnd.addEventListener('change', () => handleAnimRangeChange('end'));
reduceSpeckles.addEventListener('change', scheduleTrace);
animLoad.addEventListener('change', () => {
  if (result?.animated && !resultStage.hasAttribute('aria-busy')) showAnimatedResult(result, currentFrame);
});
outline.addEventListener('change', () => {
  if (!result || resultStage.hasAttribute('aria-busy')) return;
  if (result.animated) showAnimatedResult(result, currentFrame);
  else showResult(result, currentShape);
});
animPlay.addEventListener('click', () => {
  if (animPlaying) {
    stopAnimPlayback();
    showAnimatedFrame(currentFrame, true);
  } else {
    startAnimPlayback();
  }
});
animK.addEventListener('input', () => {
  stopAnimPlayback();
  showAnimatedFrame(animK.valueAsNumber, true);
});
animSpeed.addEventListener('change', syncAnimPeriod);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && animPlaying) {
    stopAnimPlayback();
    showAnimatedFrame(currentFrame, true);
  }
});
shape.addEventListener('change', () => {
  if (shape.disabled) return;
  const next = Number.isFinite(shape.valueAsNumber) ? shape.valueAsNumber : currentShape;
  if (result?.animated) showAnimatedFormula(next);
  else showFormula(next);
});
for (const [button, offset] of [[previousRegions, -1], [nextRegions, 1]]) {
  button.addEventListener('click', () => {
    const next = (regionPage + offset) * rowsPerPage + 1;
    if (result?.animated) showAnimatedFormula(next);
    else showFormula(next);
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
if (overlaySplit) {
  overlaySplit.addEventListener('input', () => setOverlaySplit(overlaySplit.value));
}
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
  let latex;
  let note;
  if (result?.animated) {
    const curves = animCurvesByFrame[currentFrame - 1] ?? [];
    const expression = curves[Math.max(0, Math.min(currentShape - 1, curves.length - 1))];
    if (!expression) return;
    latex = expression.latex;
    note = '已复制本组动画公式。绘制前请先载入 Desmos JSON 中的共享函数、顶点列表和 k 滑块。';
  } else {
    const [expression] = EquationVector.regionExpressions(result.regions[currentShape - 1], result.height, currentShape - 1);
    latex = expression.latex;
    note = '已复制。绘制本块公式需要先载入 JSON 中的 3 条共享函数。';
  }
  try {
    await navigator.clipboard.writeText(latex);
  } catch {
    if (!copyWithSelection(latex)) {
      setStatus('无法访问剪贴板。请检查浏览器权限，或导出 Desmos JSON。', true);
      return;
    }
  }
  setStatus(note);
});
function buildDesmosConsoleScript(rawGraph) {
  let payload;
  if (rawGraph.dataFolder) {
    payload = {
      bounds: rawGraph.bounds,
      dataFolder: rawGraph.dataFolder,
      layerFolders: rawGraph.layerFolders || [],
      controlExpressions: rawGraph.controlExpressions || [],
      expressions: rawGraph.expressions || []
    };
  } else {
    const dataFolder = { id: 'equation_art_data', type: 'folder', title: '贝塞尔求值与共享函数', collapsed: true };
    const fillFolder = { id: 'equation_art_fills', type: 'folder', title: '色块填充', collapsed: true };
    const expressions = (rawGraph.expressions || []).map(expr => ({
      ...expr,
      folderId: /^equation_art_helper_/.test(expr.id || '') ? dataFolder.id : fillFolder.id
    }));
    payload = {
      bounds: rawGraph.bounds,
      dataFolder,
      layerFolders: [fillFolder],
      controlExpressions: [],
      expressions
    };
  }
  const serialized = JSON.stringify(payload);
  return `(() => {
  const g = ${serialized};
  const calc = window.Calc;
  if (!calc || typeof calc.setState !== 'function') {
    console.error('请先打开 https://www.desmos.com/calculator 并等待画板加载完成后再运行此脚本。');
    return;
  }
  const original = calc.getState();
  const folderIds = new Set(['equation_art_data', 'equation_art_fills', 'equation_art_roi', 'equation_art_ink']);
  if (g.dataFolder && g.dataFolder.id) folderIds.add(g.dataFolder.id);
  for (const f of (g.layerFolders || [])) if (f && f.id) folderIds.add(f.id);
  const isGen = id => folderIds.has(id) || /^equation_art_(?:helper|shape)_\\d+(?:_outline_\\d+)?$/.test(id || '') || /^equation_art_frame(?:_\\d+)?$/.test(id || '');
  const retained = original.expressions.list.filter(item => !isGen(item.id) && !(item.folderId && isGen(item.folderId)));
  const hasOther = retained.some(item => item.latex || item.type !== 'expression');
  const [first, ...rest] = g.expressions;
  const imported = first ? [{ ...first, id: 'equation_art_helper_' + Date.now() }, ...rest] : [];
  const paper = calc.graphpaperBounds && calc.graphpaperBounds.pixelCoordinates;
  const b = g.bounds;
  let viewport = { xmin: b.left, xmax: b.right, ymin: b.bottom, ymax: b.top };
  if (paper && paper.width > 0 && paper.height > 0) {
    const scale = Math.min(paper.width / (b.right - b.left), paper.height / (b.top - b.bottom));
    if (Number.isFinite(scale) && scale > 0) {
      const cx = (b.left + b.right) / 2, cy = (b.bottom + b.top) / 2;
      viewport = { xmin: cx - paper.width / scale / 2, xmax: cx + paper.width / scale / 2, ymin: cy - paper.height / scale / 2, ymax: cy + paper.height / scale / 2 };
    }
  }
  const settings = { ...original.graph, viewport };
  if (settings.__v12ViewportLatexStash) {
    settings.__v12ViewportLatexStash = Object.fromEntries(Object.entries(viewport).map(([k, v]) => [k, String(v)]));
  }
  if (!hasOther) Object.assign(settings, { showGrid: false, showXAxis: false, showYAxis: false });
  const folders = [g.dataFolder, ...(g.layerFolders || [])].filter(Boolean);
  const grouped = folders.flatMap(f => [f, ...imported.filter(e => e.folderId === f.id)]);
  const kept = hasOther ? retained : [];
  const list = [...kept, ...(g.controlExpressions || []), ...grouped, ...imported.filter(e => !e.folderId)];
  calc.setState({ ...original, graph: settings, expressions: { ...original.expressions, list } }, { allowUndo: true });
  console.info('Dadealbit 图片转公式已导入 Desmos（共 ' + imported.length + ' 条表达式）。');
})();`;
}

copyDesmosScript.addEventListener('click', async () => {
  const graph = result?.animated ? animGraph : (result ? EquationVector.desmosGraph(result, outline.checked) : null);
  if (!graph) return;
  const script = buildDesmosConsoleScript(graph);
  try {
    await navigator.clipboard.writeText(script);
  } catch {
    if (!copyWithSelection(script)) {
      setStatus('无法访问剪贴板。请检查浏览器权限，或改用「导出 Desmos JSON」。', true);
      return;
    }
  }
  setStatus(result?.animated
    ? '已复制 Desmos 动画导入脚本！打开 Desmos 按 F12 切到 Console 粘贴回车，点击 k 滑块即可播放。'
    : '已复制 Desmos 导入脚本！打开 Desmos 按 F12 切到 Console 粘贴回车即可绘制。');
});
exportJson.addEventListener('click', () => {
  if (result?.animated) {
    if (!animGraph) return;
    download(JSON.stringify(animGraph, null, 2), 'json', 'application/json', '动画');
    return;
  }
  const graph = EquationVector.desmosGraph(result, outline.checked);
  download(JSON.stringify(graph, null, 2), 'json', 'application/json');
});
exportSvg.addEventListener('click', () => {
  if (result?.animated) {
    const frame = result.frames[currentFrame - 1];
    if (frame) download(EquationVector.toSvg(frame, outline.checked), 'svg', 'image/svg+xml', `第${currentFrame}帧`);
    return;
  }
  download(EquationVector.toSvg(result, outline.checked), 'svg', 'image/svg+xml');
});

if (artworkEmbedded) insertArtwork.textContent = artworkEditing ? '更新稿件配图' : '插入当前稿件';
insertArtwork.addEventListener('click', async () => {
  if (!artworkReady || sendingArtwork) return;
  const drawing = result?.animated ? result.frames[currentFrame - 1] : result;
  if (!drawing) return;
  const isAnimated = Boolean(result?.animated);
  const frameIndex = currentFrame;
  const original = source;
  const settings = {
    version: 1, name: source.name.slice(0, 120), colors: colors.valueAsNumber,
    resolution: resolution.valueAsNumber, speckles: reduceSpeckles.checked, outline: outline.checked,
  };
  const stem = source.name.replace(/\.[^.]+$/, '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 100);
  const alt = isAnimated
    ? (stem ? `${stem}（第 ${frameIndex} 帧 · 图片转公式）` : `第 ${frameIndex} 帧（图片转公式）`)
    : (stem ? stem + '（图片转公式）' : '图片转公式配图');
  sendingArtwork = true;
  insertArtwork.disabled = true;
  setStatus('正在准备配图…');
  try {
    await sendArtworkToEditor(() => makeArtworkPng(drawing, settings.outline), alt,
      // The current editor schema does not persist ROI or animated metadata. Send the
      // exact composed PNG rather than saving a project that reopens without it.
      () => (isAnimated || drawing.roiCount) ? undefined : ({ ...settings, source: captureArtworkSource(original) }));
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
