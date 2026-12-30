// Unified background controller for 2D 立绘 (presets + 2,555 official BGs + custom image/color)
// and 3D 模型 (presets + custom image/color + 3D floor ring toggle).
// Persists lightweight settings in localStorage and full-res user images in IndexedDB.
import {bgURL} from './resource-base.js?v=web3d3';

export const STUDIO_PRESETS = [
  {index: 0, name: '晨光蓝', top: '#e7f0ff', bottom: '#c4d8fb', floor: '#8eaee8', dark: 0},
  {index: 1, name: '咖啡厅', top: '#fff6eb', bottom: '#f1dfcc', floor: '#cfa885', dark: 0},
  {index: 2, name: '星幕夜', top: '#1a2242', bottom: '#0e142a', floor: '#556cb6', dark: 1},
];

const QUICK_COLORS = [
  {hex: '#ffffff', name: '纯白'},
  {hex: '#eef3fc', name: '浅蓝灰'},
  {hex: '#fff4e6', name: '暖米白'},
  {hex: '#ffe8f0', name: '樱花粉'},
  {hex: '#1e2c4b', name: '深海蓝'},
  {hex: '#0e1320', name: '纯夜黑'},
  {hex: '#00b140', name: '绿幕抠图'},
  {hex: '#0047bb', name: '蓝幕抠图'},
];

const STORAGE_KEY = 'dadeal.studioBg.v1';
const IDB_NAME = 'DadealStudioBgDB';
const IDB_STORE = 'images';
const BATCH_SIZE = 60;
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

function defaultBranchState(branch) {
  const base = {
    mode: 'preset', // 'preset' | 'official' | 'custom-image' | 'custom-color'
    presetIndex: 0,
    officialId: null,
    customColor: '#1e2c4b',
    fit: 'cover', // 'cover' | 'contain'
    blur: 0,      // 0..24
    dim: 0,       // 0..75
    vignette: false,
    customName: '',
    customDark: 0,
  };
  if (branch === '3d') base.floorRing = true;
  return base;
}

function hexIsDark(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.44;
}

function normalizeHex(raw) {
  const s = String(raw || '').trim();
  const m3 = /^#?([0-9a-f]{3})$/i.exec(s);
  if (m3) {
    const [a, b, c] = m3[1];
    return `#${a}${a}${b}${b}${c}${c}`.toLowerCase();
  }
  const m6 = /^#?([0-9a-f]{6})$/i.exec(s);
  if (m6) return `#${m6[1].toLowerCase()}`;
  return null;
}

function openBgDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return resolve(null);
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGetBlob(key) {
  const db = await openBgDb();
  if (!db) return null;
  return new Promise(resolve => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPutBlob(key, blob) {
  const db = await openBgDb();
  if (!db) return false;
  return new Promise(resolve => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(blob, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function idbDeleteBlob(key) {
  const db = await openBgDb();
  if (!db) return;
  return new Promise(resolve => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function measureImageDark(url) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 24;
        c.height = 24;
        const ctx = c.getContext('2d', {willReadFrequently: true});
        ctx.drawImage(img, 0, 0, 24, 24);
        const data = ctx.getImageData(0, 0, 24, 24).data;
        let lum = 0;
        const n = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          lum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        }
        resolve(lum / n < 0.42 ? 1 : 0);
      } catch {
        resolve(0);
      }
    };
    img.onerror = () => resolve(0);
    img.src = url;
  });
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
}

export function createStudioBg({$, toast, getViewer3d, closePicker}) {
  const stage = $('studioStage');
  const bgLayer = $('studioBgLayer');
  const bgImg = $('studioBgImg');
  const bgShade = $('studioBgShade');
  const dropHint = $('studioDropHint');
  const themeBtn = $('studioTheme');

  const panel = $('studioBgPanel');
  const panelTitle = $('bgPanelTitle');
  const panelClose = $('bgPanelClose');
  const panelTabs = $('bgPanelTabs');

  const paneOfficial = $('bgPaneOfficial');
  const paneCustom = $('bgPaneCustom');
  const panePreset = $('bgPanePreset');

  // Official pane elements
  const officialSearch = $('bgOfficialSearch');
  const officialRandom = $('bgOfficialRandom');
  const officialCats = $('bgOfficialCats');
  const officialAdjust = $('bgOfficialAdjust');
  const officialGrid = $('bgOfficialGrid');
  const officialCount = $('bgOfficialCount');
  const officialResetFilter = $('bgOfficialResetFilter');

  // Custom pane elements
  const customFileInput = $('bgCustomFile');
  const customDropzone = $('bgCustomDropzone');
  const customPreview = $('bgCustomPreview');
  const customPreviewImg = $('bgCustomPreviewImg');
  const customFileName = $('bgCustomFileName');
  const customChooseBtn = $('bgCustomChooseBtn');
  const customClearImgBtn = $('bgCustomClearImgBtn');
  const customColorInput = $('bgCustomColor');
  const customHexInput = $('bgCustomHex');
  const customSwatches = $('bgCustomSwatches');
  const customFitCover = $('bgFitCover');
  const customFitContain = $('bgFitContain');
  const customBlur = $('bgBlur');
  const customBlurVal = $('bgBlurVal');
  const customDim = $('bgDim');
  const customDimVal = $('bgDimVal');
  const customVignette = $('bgVignette');
  const customFloorRingRow = $('bgFloorRingRow');
  const customFloorRing = $('bgFloorRing');
  const customResetAll = $('bgResetAll');

  // Preset pane elements
  const presetGrid = $('bgPresetGrid');

  // State
  const state = {
    spr: defaultBranchState('spr'),
    '3d': defaultBranchState('3d'),
    favOfficial: new Set(),
  };

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.spr && typeof parsed.spr === 'object') {
        Object.assign(state.spr, parsed.spr);
      }
      if (parsed?.['3d'] && typeof parsed['3d'] === 'object') {
        Object.assign(state['3d'], parsed['3d']);
        // 3D branch strictly supports presets + custom backgrounds (never official)
        if (state['3d'].mode === 'official') state['3d'].mode = 'preset';
      }
      if (Array.isArray(parsed?.favOfficial)) {
        state.favOfficial = new Set(parsed.favOfficial.filter(x => typeof x === 'string'));
      }
    } catch {}
  }
  loadSavedState();

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        spr: state.spr,
        '3d': state['3d'],
        favOfficial: [...state.favOfficial],
      }));
    } catch {}
  }

  let branch = 'lobby'; // 'lobby' | 'spr' | '3d'
  let activeTab = 'official'; // 'official' | 'custom' | 'preset'
  let bgCatalog = null;
  let bgCatalogPromise = null;
  let bgMap = new Map();
  let officialCat = 'all'; // 'all' | 'fav' | 'scene' | 'event' | 'cg' | 'loading' | 'ui'
  let officialQuery = '';
  let filteredOfficial = [];
  let renderedCount = 0;
  let imgLoadToken = 0;
  let searchTimer = 0;

  const blobUrls = {spr: null, '3d': null};
  const blobLoaded = {spr: false, '3d': false};

  async function ensureCustomBlob(b) {
    if (b !== 'spr' && b !== '3d') return null;
    if (blobLoaded[b]) return blobUrls[b];
    blobLoaded[b] = true;
    const blob = await idbGetBlob(b);
    if (blob) {
      if (blobUrls[b]) URL.revokeObjectURL(blobUrls[b]);
      blobUrls[b] = URL.createObjectURL(blob);
    }
    return blobUrls[b];
  }

  function loadBgCatalog() {
    if (bgCatalog) return Promise.resolve(bgCatalog);
    if (!bgCatalogPromise) {
      bgCatalogPromise = fetch('./studio-backgrounds.json?v=bg1')
        .then(r => {
          if (!r.ok) throw new Error('无法载入官方背景目录');
          return r.json();
        })
        .then(data => {
          bgCatalog = data;
          bgMap = new Map((data.items || []).map(x => [x.id, x]));
          // Precompute lowercase search string once
          for (const it of data.items || []) {
            it._q = `${it.n} ${it.k} ${it.id} ${it.c}`.toLowerCase();
          }
          return data;
        });
    }
    return bgCatalogPromise;
  }

  function currentState() {
    return branch === '3d' ? state['3d'] : state.spr;
  }

  function applyImageVisuals(st) {
    bgImg.style.objectFit = st.fit === 'contain' ? 'contain' : 'cover';
    const blurPx = Math.max(0, Math.min(24, Number(st.blur) || 0));
    bgImg.style.filter = blurPx > 0 ? `blur(${blurPx}px)` : 'none';
    if (st.fit === 'cover' && blurPx > 0) {
      const scale = 1 + blurPx * 0.008;
      bgImg.style.transform = `scale(${scale.toFixed(3)})`;
    } else {
      bgImg.style.transform = 'none';
    }
    const dim = Math.max(0, Math.min(75, Number(st.dim) || 0));
    const layers = [];
    if (dim > 0) layers.push(`linear-gradient(rgba(8,12,24,${(dim / 100).toFixed(2)}), rgba(8,12,24,${(dim / 100).toFixed(2)}))`);
    if (st.vignette) layers.push('radial-gradient(circle at 50% 45%, transparent 38%, rgba(6,10,22,0.52) 100%)');
    bgShade.style.background = layers.length ? layers.join(', ') : 'none';
  }

  function sync3dFloor() {
    if (branch !== '3d') return;
    const v3d = getViewer3d?.();
    if (!v3d) return;
    const st = state['3d'];
    v3d.setFloorRingEnabled?.(st.floorRing !== false);
    if (st.mode === 'preset') {
      const p = STUDIO_PRESETS[st.presetIndex] || STUDIO_PRESETS[0];
      v3d.setRingColor?.(p.floor);
    } else {
      v3d.setRingColor?.(stage.dataset.dark === '1' ? '#6d88cc' : '#8eaee8');
    }
  }

  function updateThemeButtonLabel(label) {
    themeBtn.textContent = '背景 · ' + label;
  }

  async function applyCurrent() {
    if (branch !== 'spr' && branch !== '3d') return;
    const activeBranch = branch;
    const st = currentState();
    const token = ++imgLoadToken;

    if (st.mode === 'official' && activeBranch === 'spr') {
      try {
        await loadBgCatalog();
      } catch {
        st.mode = 'preset';
      }
      if (branch !== activeBranch || token !== imgLoadToken) return;
      const item = st.officialId ? bgMap.get(st.officialId) : null;
      if (!item) {
        st.mode = 'preset';
      } else {
        bgLayer.style.background = '#0f1526';
        applyImageVisuals(st);
        const isDark = item.d === 1 || (Number(st.dim) || 0) >= 35;
        stage.dataset.dark = isDark ? '1' : '0';
        const shortName = item.n.length > 10 ? item.n.slice(0, 10) + '…' : item.n;
        updateThemeButtonLabel(shortName);

        const fullUrl = bgURL(item.f);
        const thumbUrl = bgURL(item.t);
        if (bgImg.dataset.fullSrc === fullUrl && bgImg.style.opacity === '1') {
          return;
        }
        // Progressive preview: display tiny cached thumbnail first, then swap to full-res
        bgImg.dataset.fullSrc = fullUrl;
        bgImg.src = thumbUrl;
        bgImg.style.opacity = '1';

        const pre = new Image();
        pre.crossOrigin = 'anonymous';
        pre.onload = () => {
          if (branch !== activeBranch || token !== imgLoadToken) return;
          bgImg.src = fullUrl;
          bgImg.style.opacity = '1';
        };
        pre.onerror = () => {
          if (branch !== activeBranch || token !== imgLoadToken) return;
          toast('官方背景原图载入失败，已保留缩略预览');
        };
        pre.src = fullUrl;
        return;
      }
    }

    if (st.mode === 'custom-image') {
      const url = await ensureCustomBlob(activeBranch);
      if (branch !== activeBranch || token !== imgLoadToken) return;
      if (url) {
        bgLayer.style.background = '#0f1526';
        bgImg.dataset.fullSrc = url;
        bgImg.src = url;
        bgImg.style.opacity = '1';
        applyImageVisuals(st);
        const isDark = st.customDark === 1 || (Number(st.dim) || 0) >= 35;
        stage.dataset.dark = isDark ? '1' : '0';
        updateThemeButtonLabel('自定义图');
        sync3dFloor();
        return;
      } else {
        st.mode = 'preset';
        persistState();
      }
    }

    if (st.mode === 'custom-color') {
      const hex = normalizeHex(st.customColor) || '#1e2c4b';
      st.customColor = hex;
      bgImg.style.opacity = '0';
      bgImg.removeAttribute('src');
      bgImg.dataset.fullSrc = '';
      bgLayer.style.background = hex;
      bgShade.style.background = st.vignette
        ? 'radial-gradient(circle at 50% 45%, transparent 38%, rgba(6,10,22,0.45) 100%)'
        : 'none';
      stage.dataset.dark = hexIsDark(hex) ? '1' : '0';
      updateThemeButtonLabel(hex.toUpperCase());
      sync3dFloor();
      return;
    }

    // Default: preset gradient
    const p = STUDIO_PRESETS[st.presetIndex] || STUDIO_PRESETS[0];
    bgImg.style.opacity = '0';
    bgImg.removeAttribute('src');
    bgImg.dataset.fullSrc = '';
    bgLayer.style.background = `radial-gradient(circle at 50% 34%, ${p.top} 0%, ${p.bottom} 100%)`;
    bgShade.style.background = 'none';
    stage.dataset.dark = p.dark ? '1' : '0';
    updateThemeButtonLabel(p.name);
    sync3dFloor();
  }

  // ---------- Panel UI ----------
  function renderPanelTabs() {
    const defs = branch === 'spr'
      ? [
          {id: 'official', label: bgCatalog ? `官方背景 (${bgCatalog.count})` : '官方背景'},
          {id: 'custom', label: '自定义'},
          {id: 'preset', label: '预设渐变'},
        ]
      : [
          {id: 'custom', label: '自定义背景'},
          {id: 'preset', label: '预设渐变'},
        ];
    if (!defs.some(d => d.id === activeTab)) {
      activeTab = defs[0].id;
    }
    panelTabs.replaceChildren(
      ...defs.map(d => {
        const b = document.createElement('button');
        b.textContent = d.label;
        b.classList.toggle('chosen', activeTab === d.id);
        b.onclick = () => {
          activeTab = d.id;
          syncPanelView();
        };
        return b;
      })
    );
  }

  function renderPresetPane() {
    const st = currentState();
    presetGrid.replaceChildren(
      ...STUDIO_PRESETS.map(p => {
        const b = document.createElement('button');
        b.className = 'bgPresetCard' + (st.mode === 'preset' && st.presetIndex === p.index ? ' chosen' : '');
        b.innerHTML = `<span class="bgPresetSwatch" style="background:radial-gradient(circle at 50% 34%, ${p.top} 0%, ${p.bottom} 100%)"></span><strong>${escapeHtml(p.name)}</strong>`;
        b.onclick = () => {
          st.mode = 'preset';
          st.presetIndex = p.index;
          persistState();
          applyCurrent();
          renderPresetPane();
          syncCustomControls();
        };
        return b;
      })
    );
  }

  function renderQuickSwatches() {
    const st = currentState();
    customSwatches.replaceChildren(
      ...QUICK_COLORS.map(c => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'bgColorDot' + (st.mode === 'custom-color' && st.customColor.toLowerCase() === c.hex ? ' chosen' : '');
        b.style.background = c.hex;
        b.title = `${c.name} (${c.hex.toUpperCase()})`;
        b.setAttribute('aria-label', c.name);
        b.onclick = () => {
          st.mode = 'custom-color';
          st.customColor = c.hex;
          persistState();
          applyCurrent();
          syncCustomControls();
        };
        return b;
      })
    );
  }

  async function syncCustomControls() {
    if (branch !== 'spr' && branch !== '3d') return;
    const st = currentState();
    const url = await ensureCustomBlob(branch);

    if (url) {
      customPreview.hidden = false;
      customPreviewImg.src = url;
      customFileName.textContent = st.customName || '已保存本地背景图';
      customClearImgBtn.hidden = false;
      customDropzone.classList.toggle('activeImage', st.mode === 'custom-image');
    } else {
      customPreview.hidden = true;
      customPreviewImg.removeAttribute('src');
      customFileName.textContent = '';
      customClearImgBtn.hidden = true;
      customDropzone.classList.remove('activeImage');
    }

    const hex = normalizeHex(st.customColor) || '#1e2c4b';
    customColorInput.value = hex;
    if (document.activeElement !== customHexInput) {
      customHexInput.value = hex.toUpperCase();
    }
    renderQuickSwatches();

    customFitCover.classList.toggle('chosen', st.fit !== 'contain');
    customFitContain.classList.toggle('chosen', st.fit === 'contain');
    customBlur.value = String(st.blur || 0);
    customBlurVal.textContent = `${st.blur || 0}px`;
    customDim.value = String(st.dim || 0);
    customDimVal.textContent = `${st.dim || 0}%`;
    customVignette.checked = !!st.vignette;

    customFloorRingRow.hidden = branch !== '3d';
    if (branch === '3d') {
      customFloorRing.checked = st.floorRing !== false;
    }

    syncOfficialAdjustBar();
  }

  function syncOfficialAdjustBar() {
    if (branch !== 'spr' || !officialAdjust) return;
    const st = state.spr;
    const show = st.mode === 'official';
    officialAdjust.hidden = !show;
    if (!show) return;
    const fitBtn = officialAdjust.querySelector('[data-oa="fit"]');
    const blurIn = officialAdjust.querySelector('[data-oa="blur"]');
    const blurOut = officialAdjust.querySelector('[data-oa="blurVal"]');
    const dimIn = officialAdjust.querySelector('[data-oa="dim"]');
    const dimOut = officialAdjust.querySelector('[data-oa="dimVal"]');
    const vigBtn = officialAdjust.querySelector('[data-oa="vignette"]');
    if (fitBtn) fitBtn.textContent = st.fit === 'contain' ? '完整适应' : '铺满画面';
    if (blurIn) blurIn.value = String(st.blur || 0);
    if (blurOut) blurOut.textContent = `${st.blur || 0}px`;
    if (dimIn) dimIn.value = String(st.dim || 0);
    if (dimOut) dimOut.textContent = `${st.dim || 0}%`;
    if (vigBtn) vigBtn.classList.toggle('chosen', !!st.vignette);
  }

  function renderOfficialCats() {
    if (!bgCatalog) return;
    const defs = [
      {id: 'all', label: `全部 (${bgCatalog.count})`},
      {id: 'fav', label: `收藏 (${state.favOfficial.size})`},
      ...(bgCatalog.categories || []).map(c => ({id: c.id, label: `${c.label} (${c.count})`})),
    ];
    officialCats.replaceChildren(
      ...defs.map(d => {
        const b = document.createElement('button');
        b.textContent = d.label;
        b.classList.toggle('chosen', officialCat === d.id);
        b.onclick = () => {
          officialCat = d.id;
          renderOfficialCats();
          rebuildOfficialList();
        };
        return b;
      })
    );
  }

  function rebuildOfficialList() {
    if (!bgCatalog) return;
    const tokens = officialQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    filteredOfficial = (bgCatalog.items || []).filter(it => {
      if (officialCat === 'fav' && !state.favOfficial.has(it.id)) return false;
      if (officialCat !== 'all' && officialCat !== 'fav' && it.c !== officialCat) return false;
      if (tokens.length) {
        for (const tok of tokens) {
          if (!it._q.includes(tok)) return false;
        }
      }
      return true;
    });
    renderedCount = 0;
    officialGrid.replaceChildren();
    officialGrid.scrollTop = 0;
    if (!filteredOfficial.length) {
      const empty = document.createElement('div');
      empty.className = 'bgEmpty';
      empty.textContent = officialCat === 'fav' ? '还没有收藏任何官方背景，点卡片右上角 ☆ 即可收藏。' : '没有找到匹配的官方背景，试试其他关键词（如：教室、海滩、夜晚、夏莱、圣三一）。';
      officialGrid.appendChild(empty);
      officialCount.textContent = '显示 0 张';
      return;
    }
    appendOfficialBatch();
  }

  function makeOfficialCard(it) {
    const st = state.spr;
    const card = document.createElement('div');
    card.className = 'bgCard' + (st.mode === 'official' && st.officialId === it.id ? ' chosen' : '');
    card.dataset.bgId = it.id;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.title = `${it.n} (${it.k} · ${it.w}×${it.h})`;

    const imgWrap = document.createElement('div');
    imgWrap.className = 'bgCardThumb';
    const img = document.createElement('img');
    img.src = bgURL(it.t);
    img.alt = it.n;
    img.loading = 'lazy';
    img.decoding = 'async';
    imgWrap.appendChild(img);

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    const isFav = state.favOfficial.has(it.id);
    favBtn.className = 'bgFavBtn' + (isFav ? ' saved' : '');
    favBtn.textContent = isFav ? '★' : '☆';
    favBtn.title = isFav ? '取消收藏' : '收藏此背景';
    favBtn.onclick = e => {
      e.stopPropagation();
      if (state.favOfficial.has(it.id)) state.favOfficial.delete(it.id);
      else state.favOfficial.add(it.id);
      persistState();
      const nowFav = state.favOfficial.has(it.id);
      favBtn.classList.toggle('saved', nowFav);
      favBtn.textContent = nowFav ? '★' : '☆';
      renderOfficialCats();
      if (officialCat === 'fav' && !nowFav) rebuildOfficialList();
    };
    imgWrap.appendChild(favBtn);

    const cap = document.createElement('div');
    cap.className = 'bgCardCap';
    cap.innerHTML = `<strong>${escapeHtml(it.n)}</strong><small>${escapeHtml(it.k)}</small>`;

    card.append(imgWrap, cap);
    const selectThis = () => {
      state.spr.mode = 'official';
      state.spr.officialId = it.id;
      persistState();
      applyCurrent();
      for (const node of officialGrid.querySelectorAll('.bgCard.chosen')) node.classList.remove('chosen');
      card.classList.add('chosen');
      syncOfficialAdjustBar();
      renderPresetPane();
    };
    card.onclick = selectThis;
    card.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectThis();
      }
    };
    return card;
  }

  function appendOfficialBatch() {
    if (renderedCount >= filteredOfficial.length) return;
    const end = Math.min(renderedCount + BATCH_SIZE, filteredOfficial.length);
    const frag = document.createDocumentFragment();
    for (let i = renderedCount; i < end; i++) {
      frag.appendChild(makeOfficialCard(filteredOfficial[i]));
    }
    officialGrid.appendChild(frag);
    renderedCount = end;
    officialCount.textContent = renderedCount < filteredOfficial.length
      ? `共 ${filteredOfficial.length} 张（已显示 ${renderedCount}，向下滚动继续加载）`
      : `共 ${filteredOfficial.length} 张`;
  }

  async function ensureOfficialRendered() {
    if (branch !== 'spr') return;
    if (!bgCatalog) {
      officialGrid.innerHTML = '<div class="bgEmpty">正在载入全部 2,555 张官方背景目录…</div>';
      officialCount.textContent = '载入中…';
      try {
        await loadBgCatalog();
      } catch (e) {
        console.error(e);
        officialGrid.innerHTML = '<div class="bgEmpty">官方背景目录载入失败，请稍后重试。</div>';
        return;
      }
      renderPanelTabs();
    }
    renderOfficialCats();
    if (!officialGrid.children.length || officialGrid.querySelector('.bgEmpty')) {
      rebuildOfficialList();
    } else {
      for (const c of officialGrid.querySelectorAll('.bgCard')) {
        c.classList.toggle('chosen', state.spr.mode === 'official' && c.dataset.bgId === state.spr.officialId);
      }
    }
    syncOfficialAdjustBar();
  }

  function syncPanelView() {
    panelTitle.textContent = branch === 'spr' ? '2D 立绘背景' : '3D 模型背景';
    renderPanelTabs();
    paneOfficial.hidden = !(branch === 'spr' && activeTab === 'official');
    paneCustom.hidden = activeTab !== 'custom';
    panePreset.hidden = activeTab !== 'preset';

    if (branch === 'spr' && activeTab === 'official') {
      ensureOfficialRendered();
    } else if (activeTab === 'custom') {
      syncCustomControls();
    } else if (activeTab === 'preset') {
      renderPresetPane();
    }
  }

  function openPanel() {
    if (branch !== 'spr' && branch !== '3d') return;
    closePicker?.();
    const st = currentState();
    if (branch === 'spr') {
      if (st.mode === 'custom-image' || st.mode === 'custom-color') activeTab = 'custom';
      else activeTab = 'official';
    } else {
      activeTab = st.mode === 'preset' ? 'custom' : 'custom';
    }
    panel.hidden = false;
    themeBtn.setAttribute('aria-expanded', 'true');
    syncPanelView();
  }

  function closePanel() {
    panel.hidden = true;
    themeBtn.setAttribute('aria-expanded', 'false');
  }

  function togglePanel() {
    if (panel.hidden) openPanel();
    else closePanel();
  }

  // ---------- Upload / Drop / Paste Custom Image ----------
  async function applyCustomImageFile(file) {
    if (branch !== 'spr' && branch !== '3d') return;
    if (!file || !file.type.startsWith('image/')) {
      toast('请选择图片文件（PNG / JPG / WebP / GIF）');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast('图片超过 25 MB，请压缩后再试');
      return;
    }
    const targetBranch = branch;
    const url = URL.createObjectURL(file);
    const dark = await measureImageDark(url);
    if (blobUrls[targetBranch]) URL.revokeObjectURL(blobUrls[targetBranch]);
    blobUrls[targetBranch] = url;
    blobLoaded[targetBranch] = true;

    const saved = await idbPutBlob(targetBranch, file);
    const st = state[targetBranch];
    st.mode = 'custom-image';
    st.customName = file.name || '粘贴的图片';
    st.customDark = dark;
    persistState();

    if (branch === targetBranch) {
      await applyCurrent();
      await syncCustomControls();
      renderPresetPane();
    }
    toast(saved ? '已应用自定义背景图（刷新自动保留）' : '已应用自定义背景图');
  }

  // ---------- Event Wiring ----------
  panelClose.onclick = closePanel;
  officialGrid.addEventListener('scroll', () => {
    if (officialGrid.scrollTop + officialGrid.clientHeight >= officialGrid.scrollHeight - 260) {
      appendOfficialBatch();
    }
  }, {passive: true});

  officialSearch.oninput = () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      officialQuery = officialSearch.value;
      rebuildOfficialList();
    }, 80);
  };

  officialResetFilter.onclick = () => {
    officialCat = 'all';
    officialQuery = '';
    officialSearch.value = '';
    renderOfficialCats();
    rebuildOfficialList();
  };

  officialRandom.onclick = async () => {
    await loadBgCatalog();
    const pool = filteredOfficial.length ? filteredOfficial : (bgCatalog?.items || []);
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    state.spr.mode = 'official';
    state.spr.officialId = pick.id;
    persistState();
    await applyCurrent();
    for (const c of officialGrid.querySelectorAll('.bgCard')) {
      c.classList.toggle('chosen', c.dataset.bgId === pick.id);
    }
    syncOfficialAdjustBar();
    toast(`已随机切换：${pick.n}`);
  };

  // Inline adjust controls inside Official pane
  if (officialAdjust) {
    officialAdjust.querySelector('[data-oa="fit"]')?.addEventListener('click', () => {
      state.spr.fit = state.spr.fit === 'contain' ? 'cover' : 'contain';
      persistState();
      applyCurrent();
      syncOfficialAdjustBar();
    });
    officialAdjust.querySelector('[data-oa="blur"]')?.addEventListener('input', e => {
      state.spr.blur = Number(e.target.value) || 0;
      persistState();
      applyCurrent();
      syncOfficialAdjustBar();
    });
    officialAdjust.querySelector('[data-oa="dim"]')?.addEventListener('input', e => {
      state.spr.dim = Number(e.target.value) || 0;
      persistState();
      applyCurrent();
      syncOfficialAdjustBar();
    });
    officialAdjust.querySelector('[data-oa="vignette"]')?.addEventListener('click', () => {
      state.spr.vignette = !state.spr.vignette;
      persistState();
      applyCurrent();
      syncOfficialAdjustBar();
    });
  }

  // Custom image upload controls
  customChooseBtn.onclick = () => customFileInput.click();
  customDropzone.onclick = e => {
    if (e.target.closest('button')) return;
    if (blobUrls[branch] && currentState().mode !== 'custom-image') {
      currentState().mode = 'custom-image';
      persistState();
      applyCurrent();
      syncCustomControls();
      toast('已切回已保存的自定义背景图');
    } else {
      customFileInput.click();
    }
  };
  customFileInput.onchange = () => {
    const f = customFileInput.files?.[0];
    customFileInput.value = '';
    if (f) applyCustomImageFile(f);
  };
  customClearImgBtn.onclick = async () => {
    const targetBranch = branch;
    await idbDeleteBlob(targetBranch);
    if (blobUrls[targetBranch]) {
      URL.revokeObjectURL(blobUrls[targetBranch]);
      blobUrls[targetBranch] = null;
    }
    const st = state[targetBranch];
    st.customName = '';
    st.customDark = 0;
    if (st.mode === 'custom-image') st.mode = 'preset';
    persistState();
    await applyCurrent();
    await syncCustomControls();
    renderPresetPane();
    toast('已清除自定义背景图');
  };

  // Custom solid color
  customColorInput.oninput = () => {
    const st = currentState();
    st.mode = 'custom-color';
    st.customColor = customColorInput.value.toLowerCase();
    customHexInput.value = st.customColor.toUpperCase();
    persistState();
    applyCurrent();
    renderQuickSwatches();
    renderPresetPane();
  };
  customHexInput.onchange = () => {
    const hex = normalizeHex(customHexInput.value);
    if (!hex) {
      customHexInput.value = (currentState().customColor || '#1e2c4b').toUpperCase();
      toast('请输入合法的十六进制色值，如 #1E2C4B');
      return;
    }
    const st = currentState();
    st.mode = 'custom-color';
    st.customColor = hex;
    customColorInput.value = hex;
    customHexInput.value = hex.toUpperCase();
    persistState();
    applyCurrent();
    renderQuickSwatches();
    renderPresetPane();
  };

  // Fit / Blur / Dim / Vignette / 3D floor ring
  customFitCover.onclick = () => {
    const st = currentState();
    st.fit = 'cover';
    persistState();
    applyCurrent();
    syncCustomControls();
  };
  customFitContain.onclick = () => {
    const st = currentState();
    st.fit = 'contain';
    persistState();
    applyCurrent();
    syncCustomControls();
  };
  customBlur.oninput = () => {
    const st = currentState();
    st.blur = Number(customBlur.value) || 0;
    customBlurVal.textContent = `${st.blur}px`;
    persistState();
    applyCurrent();
    syncOfficialAdjustBar();
  };
  customDim.oninput = () => {
    const st = currentState();
    st.dim = Number(customDim.value) || 0;
    customDimVal.textContent = `${st.dim}%`;
    persistState();
    applyCurrent();
    syncOfficialAdjustBar();
  };
  customVignette.onchange = () => {
    const st = currentState();
    st.vignette = customVignette.checked;
    persistState();
    applyCurrent();
    syncOfficialAdjustBar();
  };
  customFloorRing.onchange = () => {
    if (branch !== '3d') return;
    state['3d'].floorRing = customFloorRing.checked;
    persistState();
    sync3dFloor();
  };
  customResetAll.onclick = () => {
    const st = currentState();
    st.mode = 'preset';
    st.presetIndex = 0;
    st.fit = 'cover';
    st.blur = 0;
    st.dim = 0;
    st.vignette = false;
    if (branch === '3d') st.floorRing = true;
    persistState();
    applyCurrent();
    syncCustomControls();
    renderPresetPane();
    toast('已恢复默认背景');
  };

  // Drag & drop image onto #studioStage
  let dragDepth = 0;
  function hasFiles(e) {
    return e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files');
  }
  stage.addEventListener('dragenter', e => {
    if ((branch !== 'spr' && branch !== '3d') || !hasFiles(e)) return;
    e.preventDefault();
    dragDepth++;
    if (dropHint) dropHint.hidden = false;
  });
  stage.addEventListener('dragover', e => {
    if ((branch !== 'spr' && branch !== '3d') || !hasFiles(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  });
  stage.addEventListener('dragleave', e => {
    if (!hasFiles(e)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0 && dropHint) dropHint.hidden = true;
  });
  stage.addEventListener('drop', e => {
    dragDepth = 0;
    if (dropHint) dropHint.hidden = true;
    if ((branch !== 'spr' && branch !== '3d') || !hasFiles(e)) return;
    e.preventDefault();
    const f = [...(e.dataTransfer.files || [])].find(x => x.type.startsWith('image/'));
    if (f) applyCustomImageFile(f);
    else toast('请拖入图片文件（PNG / JPG / WebP / GIF）');
  });

  // Paste image via Ctrl+V while in spr / 3d mode
  window.addEventListener('paste', e => {
    if (branch !== 'spr' && branch !== '3d') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type && item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) {
          e.preventDefault();
          applyCustomImageFile(f);
          break;
        }
      }
    }
  });

  // Close panel on Escape or clicking onto canvas
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) {
      closePanel();
      e.stopPropagation();
    }
  });
  $('model3dCanvas').addEventListener('pointerdown', () => { if (!panel.hidden) closePanel(); }, true);
  $('sprCanvas').addEventListener('pointerdown', () => { if (!panel.hidden) closePanel(); }, true);

  return {
    setBranch(nextBranch) {
      branch = nextBranch;
      closePanel();
      if (branch === 'spr' || branch === '3d') {
        applyCurrent();
      }
    },
    sync3dFloor,
    togglePanel,
    closePanel,
    isOpen: () => !panel.hidden,
  };
}
