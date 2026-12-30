import {resourceURL} from './resource-base.js?v=web3d1';

export function createStudio({$, toast, get, save, speaking, openMenu, closeMenu, getCurrentLobby, selectLobbyById, setLobbySuspended}) {
  const stage = $('studioStage');
  const canvas3d = $('model3dCanvas');
  const prevBtn = $('studioPrevBtn');
  const pickBtn = $('studioPickBtn');
  const nextBtn = $('studioNextBtn');
  const comboBtn = $('studioComboBtn');

  const picker = $('studioPicker');
  const searchInput = $('studioSearch');
  const schoolSelect = $('studioSchool');
  const pickerClose = $('studioPickerClose');
  const pickerTabs = $('studioPickerTabs');
  const pickerList = $('studioPickerList');
  const pickerCount = $('studioPickerCount');
  const pickerReset = $('studioPickerReset');

  const animList = $('animList');
  const ctrl3d = $('studioControls3d');
  const pickupBtn = $('pickupBtn');
  const voiceBtn = $('studioVoiceBtn');
  const outlineBtn = $('outlineBtn');
  const weaponBtn = $('weaponBtn');
  const autoRotateBtn = $('autoRotateBtn');
  const pause3dBtn = $('pause3dBtn');
  const replayComboBtn = $('replayComboBtn');
  const themeBtn = $('studioTheme');
  const resetBtn = $('studioReset');
  const menuBtn = $('studioMenuBtn');
  const notice = $('studioNotice');

  let catalog = null;
  let catalogPromise = null;
  let studioVoices = null;
  let studioVoicesPromise = null;
  let voiceEnabled = (get?.('studioVoice') ?? 'on') !== 'off';
  let studioAudio = null;
  let lastVoiceUrl = null;
  const voiceCursor = new Map();
  let char3dMap = new Map();
  let branch = 'lobby';
  let lobbyTitle = document.title;
  let viewer3d = null;
  let active3dId = null;
  let activeComboId = null;

  let pickerTab = 'all';
  let pickerQuery = '';
  let pickerSchool = '';

  function applyThemeBg(th) {
    if (!th) return;
    stage.style.background = `radial-gradient(circle at 50% 34%, ${th.top} 0%, ${th.bottom} 100%)`;
    stage.dataset.dark = th.name === '星幕夜' ? '1' : '0';
    themeBtn.textContent = '背景 · ' + th.name;
  }

  function loadCatalog() {
    if (catalog) return Promise.resolve(catalog);
    if (!catalogPromise) {
      catalogPromise = fetch('./studio-catalog.json?v=web3d1')
        .then(r => {
          if (!r.ok) throw new Error('无法载入展馆目录');
          return r.json();
        })
        .then(data => {
          catalog = data;
          char3dMap = new Map((data.models3d || []).map(c => [c.id, c]));
          return data;
        });
    }
    return catalogPromise;
  }

  function loadStudioVoices() {
    if (studioVoices) return Promise.resolve(studioVoices);
    if (!studioVoicesPromise) {
      studioVoicesPromise = fetch('./studio-voices.json?v=web3d1')
        .then(r => (r.ok ? r.json() : {}))
        .catch(() => ({}))
        .then(data => {
          studioVoices = data || {};
          return studioVoices;
        });
    }
    return studioVoicesPromise;
  }

  function getVoiceVolume() {
    const el = $('voiceVolume');
    const v = el ? Number(el.value) / 100 : 0.78;
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.78;
  }

  function stopStudioVoice() {
    if (!studioAudio) return;
    try {
      studioAudio.pause();
      studioAudio.currentTime = 0;
    } catch {}
    speaking?.(false);
  }

  function playStudioVoiceUrl(relUrl) {
    if (!relUrl || !voiceEnabled || branch !== '3d') return;
    stopStudioVoice();
    if (!studioAudio) {
      studioAudio = new Audio();
      studioAudio.preload = 'none';
      studioAudio.addEventListener('ended', () => speaking?.(false));
      studioAudio.addEventListener('error', () => speaking?.(false));
    }
    lastVoiceUrl = relUrl;
    studioAudio.volume = getVoiceVolume();
    studioAudio.src = resourceURL(relUrl);
    speaking?.(true);
    const p = studioAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => speaking?.(false));
    }
  }

  function voiceCategoryForClip(clipName, hasFurniture = false) {
    if (!clipName) return null;
    if (clipName === 'Formation_Pickup') return 'pickup';
    if (clipName === 'Formation_Idle') return 'formation';
    if (clipName === 'Cafe_Reaction') return 'reaction';
    if (clipName.startsWith('Victory_Start')) return 'victory';
    if (clipName === 'Normal_Idle') return 'battle';
    if (hasFurniture || clipName.toLowerCase().startsWith('my_')) return 'furniture';
    return null;
  }

  async function triggerSoloVoice(clipName, item, hasFurniture = false) {
    if (!voiceEnabled || !item || branch !== '3d') return;
    const cat = voiceCategoryForClip(clipName, hasFurniture);
    if (!cat) return;
    const map = await loadStudioVoices();
    const entry = map?.[item.id];
    const list = entry?.[cat];
    if (!list?.length) return;
    const key = `${item.id}:${list[0]}`;
    const idx = voiceCursor.get(key) || 0;
    voiceCursor.set(key, (idx + 1) % list.length);
    playStudioVoiceUrl(list[idx]);
  }

  async function triggerComboVoice(combo) {
    if (!voiceEnabled || !combo || branch !== '3d') return;
    const map = await loadStudioVoices();
    const wantCat = combo.kind === 'victory' ? 'victory' : 'furniture';
    const candidates = [];
    for (const m of combo.members || []) {
      const entry = map?.[m.charId];
      const list = entry?.[wantCat] || entry?.reaction;
      if (list?.length) candidates.push({charId: m.charId, cat: entry?.[wantCat] ? wantCat : 'reaction', list});
    }
    if (!candidates.length) return;
    const mKey = `combo:${combo.id}`;
    const mIdx = voiceCursor.get(mKey) || 0;
    voiceCursor.set(mKey, (mIdx + 1) % candidates.length);
    const chosen = candidates[mIdx];
    const lKey = `${chosen.charId}:${chosen.list[0]}`;
    const lIdx = voiceCursor.get(lKey) || 0;
    voiceCursor.set(lKey, (lIdx + 1) % chosen.list.length);
    playStudioVoiceUrl(chosen.list[lIdx]);
  }

  function syncVoiceButton() {
    if (!voiceBtn) return;
    voiceBtn.classList.toggle('chosen', voiceEnabled);
    voiceBtn.setAttribute('aria-pressed', String(voiceEnabled));
    voiceBtn.textContent = voiceEnabled ? '语音' : '静音';
  }
  syncVoiceButton();
  $('voiceVolume')?.addEventListener('input', () => {
    if (studioAudio) studioAudio.volume = getVoiceVolume();
  });

  async function ensure3D() {
    if (viewer3d) return viewer3d;
    const {Studio3DViewer} = await import('./viewer3d.js?v=web3d1');
    viewer3d = new Studio3DViewer(canvas3d, {
      onTheme: applyThemeBg,
      onLoading: (on, msg) => {
        if (branch !== '3d') return;
        $('loading').hidden = !on;
        if (msg) $('message').textContent = msg;
      },
      onLoaded: (item, anims) => {
        stopStudioVoice();
        active3dId = item.id;
        activeComboId = null;
        renderTopBar();
        renderAnims(anims);
        sync3dState();
      },
      onComboLoaded: combo => {
        stopStudioVoice();
        activeComboId = combo.id;
        renderTopBar();
        renderComboDock(combo);
        sync3dState();
      },
      onAction: (clipName, item, hasFurniture) => {
        triggerSoloVoice(clipName, item, hasFurniture);
      },
      onComboAction: combo => {
        triggerComboVoice(combo);
      },
      onState: () => {
        if (viewer3d?.paused) stopStudioVoice();
        sync3dState();
      },
    });
    return viewer3d;
  }

  function updateBranchButtons() {
    document.querySelectorAll('[data-branch]').forEach(btn => {
      const on = btn.dataset.branch === branch;
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.toggle('chosen', on);
    });
  }

  function syncUrl() {
    try {
      const u = new URL(location.href);
      if (/\/3d\/?$/i.test(u.pathname)) {
        u.pathname = u.pathname.replace(/\/3d\/?$/i, '/');
      }
      if (branch === 'lobby') {
        u.searchParams.delete('mode');
        u.searchParams.delete('id');
        u.searchParams.delete('combo');
      } else {
        u.searchParams.set('mode', branch);
        if (branch === '3d' && activeComboId) {
          u.searchParams.set('combo', activeComboId);
          u.searchParams.delete('id');
        } else {
          u.searchParams.delete('combo');
          const curId = active3dId;
          if (curId) u.searchParams.set('id', curId);
        }
      }
      u.hash = '';
      history.replaceState(null, '', u.pathname + u.search);
    } catch {}
  }

  function renderTopBar() {
    if (!catalog) return;
    if (branch === '3d') {
      const combos = catalog.combos || [];
      comboBtn.hidden = combos.length === 0;
      comboBtn.classList.toggle('chosen', !!activeComboId);
      comboBtn.textContent = `多人联动 (${combos.length})`;
      if (activeComboId) {
        const cb = combos.find(c => c.id === activeComboId);
        pickBtn.textContent = cb ? `${cb.title} ▾` : '选择角色/联动 ▾';
        notice.textContent = `${cb?.subtitle || '多人同台联动'} · 中键拖动平移 · 拖拽 360° 旋转 · 滚轮缩放`;
      } else {
        const item = char3dMap.get(active3dId);
        const total = catalog.models3d.length;
        pickBtn.textContent = item ? `${item.actor} · ${item.label} ▾ (${total})` : `选择角色 (${total}) ▾`;
        notice.textContent = `左键按住角色直接拎起 · 轻点互动 · 中键拖动平移 · 空白拖拽旋转 · 滚轮缩放`;
      }
    }
  }

  function openPicker(forceTab = null) {
    if (!catalog) return;
    if (forceTab) {
      pickerTab = forceTab;
    } else if (branch === '3d' && !['all', 'combos', 'furniture'].includes(pickerTab)) {
      pickerTab = activeComboId ? 'combos' : 'all';
    }
    populateSchoolFilter();
    renderPickerTabs();
    renderPickerList();
    picker.hidden = false;
    pickBtn.setAttribute('aria-expanded', 'true');
    searchInput.focus();
  }

  function closePicker() {
    picker.hidden = true;
    pickBtn.setAttribute('aria-expanded', 'false');
  }

  function populateSchoolFilter() {
    const list = catalog?.models3d || [];
    const schools = [...new Set(list.map(x => x.school).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
    const cur = pickerSchool;
    schoolSelect.replaceChildren(
      Object.assign(document.createElement('option'), {value: '', textContent: '全部学园'}),
      ...schools.map(s => Object.assign(document.createElement('option'), {value: s, textContent: s}))
    );
    schoolSelect.value = schools.includes(cur) ? cur : '';
    pickerSchool = schoolSelect.value;
    schoolSelect.hidden = branch === '3d' && pickerTab === 'combos';
  }

  function renderPickerTabs() {
    const defs = [
          {id: 'all', label: `全部学生 (${catalog.models3d.length})`},
          {id: 'combos', label: `多人联动 (${(catalog.combos || []).length})`},
          {id: 'furniture', label: `有家具互动 (${catalog.models3d.filter(x => (x.animations || []).some(a => a.furnitureId)).length})`},
        ];
    pickerTabs.replaceChildren(
      ...defs.map(d => {
        const b = document.createElement('button');
        b.textContent = d.label;
        b.classList.toggle('chosen', pickerTab === d.id);
        b.onclick = () => {
          pickerTab = d.id;
          schoolSelect.hidden = branch === '3d' && pickerTab === 'combos';
          renderPickerTabs();
          renderPickerList();
        };
        return b;
      })
    );
  }

  function getFilteredSoloList() {
    if (!catalog) return [];
    const q = pickerQuery.trim().toLowerCase();
    const list = catalog.models3d;
    return list.filter(x => {
      if (branch === '3d' && pickerTab === 'furniture') {
        if (!(x.animations || []).some(a => a.furnitureId)) return false;
      }
      if (pickerSchool && x.school !== pickerSchool) return false;
      if (q) {
        const hay = `${x.actor} ${x.label} ${x.school} ${x.club || ''} ${x.code} ${x.id} ${(x.animations || []).map(a => a.furnitureName || '').join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderPickerList() {
    if (!catalog) return;
    const q = pickerQuery.trim().toLowerCase();
    if (branch === '3d' && pickerTab === 'combos') {
      const combos = (catalog.combos || []).filter(c => {
        if (!q) return true;
        return `${c.title} ${c.subtitle} ${c.id}`.toLowerCase().includes(q);
      });
      pickerCount.textContent = `共 ${combos.length} 组多人联动演出`;
      const frag = document.createDocumentFragment();
      for (const cb of combos) {
        const b = document.createElement('button');
        b.className = 'pickerCard' + (cb.id === activeComboId ? ' chosen' : '');
        const tag = cb.kind === 'furniture' ? '家具合演' : '联动胜利';
        b.innerHTML = `<strong>${escapeHtml(cb.title)}</strong><span><em class="tagCombo">${tag}</em>${escapeHtml(cb.subtitle)}</span>`;
        b.onclick = () => { closePicker(); selectCombo(cb); };
        frag.appendChild(b);
      }
      pickerList.replaceChildren(frag);
      return;
    }

    const items = getFilteredSoloList();
    const curId = activeComboId ? null : active3dId;
    pickerCount.textContent = `显示 ${items.length} 项`;
    const frag = document.createDocumentFragment();
    for (const item of items) {
      const b = document.createElement('button');
      b.className = 'pickerCard' + (item.id === curId ? ' chosen' : '');
      const tags = [];
      if (branch === '3d') {
        if ((item.animations || []).some(a => a.furnitureId)) tags.push('<em>家具</em>');
        if ((item.animations || []).some(a => a.name.toLowerCase().includes('interaction'))) tags.push('<em class="tagCombo">联动</em>');
      }
      const title = item.label && item.label !== '原版' ? `${item.actor} · ${item.label}` : item.actor;
      b.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(item.school || '')}${tags.join('')}</span>`;
      b.onclick = () => { closePicker(); selectItem(item); };
      frag.appendChild(b);
    }
    pickerList.replaceChildren(frag);
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  }

  function renderAnims(anims) {
    replayComboBtn.hidden = true;
    pickupBtn.hidden = false;
    const furnMap = catalog?.furniture || {};
    animList.replaceChildren(
      ...anims.map(a => {
        const b = document.createElement('button');
        b.className = 'studioChip' + (a.furnitureId ? ' furnChip' : a.name.includes('Interaction') ? ' comboChip' : '');
        b.dataset.clip = a.name;
        b.textContent = a.label;
        b.onclick = () => {
          const furnMeta = a.furnitureId ? furnMap[a.furnitureId] || null : null;
          viewer3d?.play(a.name, a.oneShot ? false : true, 0.20, furnMeta, a.furnitureClip || null);
        };
        return b;
      })
    );
  }

  function renderComboDock(combo) {
    replayComboBtn.hidden = false;
    pickupBtn.hidden = true;
    // Allow quick-jumping to any individual member in the combo!
    animList.replaceChildren(
      ...combo.members.map(m => {
        const ch = char3dMap.get(m.charId);
        const b = document.createElement('button');
        b.className = 'studioChip comboChip';
        b.textContent = ch ? `单看 ${ch.actor}·${ch.label}` : m.charId;
        b.onclick = () => { if (ch) selectItem(ch); };
        return b;
      })
    );
  }

  function sync3dState() {
    if (!viewer3d) return;
    for (const b of animList.children) {
      b.classList.toggle('chosen', !activeComboId && b.dataset.clip === viewer3d.currentClip);
    }
    pickupBtn.classList.toggle('chosen', viewer3d.pickupHeld);
    pickupBtn.setAttribute('aria-pressed', String(viewer3d.pickupHeld));
    outlineBtn.classList.toggle('chosen', viewer3d.outlineEnabled);
    outlineBtn.setAttribute('aria-pressed', String(viewer3d.outlineEnabled));
    weaponBtn.classList.toggle('chosen', viewer3d.weaponVisible);
    weaponBtn.setAttribute('aria-pressed', String(viewer3d.weaponVisible));
    autoRotateBtn.classList.toggle('chosen', viewer3d.autoRotate);
    autoRotateBtn.setAttribute('aria-pressed', String(viewer3d.autoRotate));
    pause3dBtn.textContent = viewer3d.paused ? '继续' : '暂停';
    syncUrl();
  }

  async function selectItem(item) {
    if (!item) return;
    try {
      if (branch === '3d') {
        const v = await ensure3D();
        await v.load(item);
        if (branch !== '3d' || active3dId !== item.id) return;
        document.title = `Dadealbit 3D · ${item.actor} · ${item.label}`;
      }
      syncUrl();
    } catch (e) {
      console.error(e);
      if (!active3dId && !activeComboId) await setBranch('lobby');
      toast('3D 模型加载失败，请稍后重试');
    }
  }

  async function selectCombo(combo) {
    if (!combo || !catalog) return;
    try {
      const v = await ensure3D();
      await v.loadCombo(combo, char3dMap, catalog.furniture || {});
      if (branch !== '3d' || activeComboId !== combo.id) return;
      document.title = `Dadealbit 3D 联动 · ${combo.title}`;
      syncUrl();
    } catch (e) {
      console.error(e);
      if (!active3dId && !activeComboId) await setBranch('lobby');
      toast('3D 联动加载失败，请稍后重试');
    }
  }

  function stepCurrent(delta) {
    if (!catalog) return;
    if (branch === '3d' && activeComboId) {
      const combos = catalog.combos || [];
      if (!combos.length) return;
      const idx = combos.findIndex(c => c.id === activeComboId);
      const next = combos[(idx + delta + combos.length) % combos.length];
      selectCombo(next);
      return;
    }
    const list = catalog.models3d;
    if (!list.length) return;
    const curId = active3dId;
    const idx = Math.max(0, list.findIndex(x => x.id === curId));
    const next = list[(idx + delta + list.length) % list.length];
    selectItem(next);
  }

  function findBestMatch(list, wantId, lobbyItem = null) {
    if (!list?.length) return null;
    if (wantId) {
      const w = wantId.toLowerCase();
      const base = w.replace(/_home$/, '');
      const exact = list.find(
        x =>
          x.id.toLowerCase() === w ||
          x.id.toLowerCase() === base ||
          x.id.toLowerCase() === base + '_original' ||
          (x.code && x.code.toLowerCase() === base)
      );
      if (exact) return exact;
    }
    if (lobbyItem?.actor) {
      const byName = list.find(x => x.actor === lobbyItem.actor && x.label === lobbyItem.label)
        || list.find(x => x.actor === lobbyItem.actor);
      if (byName) return byName;
    }
    return list.find(x => x.id === 'ch0069' || x.id === 'ch0069_spr') || list[0];
  }

  async function setBranch(nextBranch, preferredId = null, preferredCombo = null) {
    if (nextBranch !== '3d') nextBranch = 'lobby';
    const prevBranch = branch;
    if (prevBranch === 'lobby') lobbyTitle = document.title;
    branch = nextBranch;
    updateBranchButtons();
    closeMenu();
    closePicker();

    if (branch === 'lobby') {
      stopStudioVoice();
      viewer3d?.stop();
      stage.hidden = true;
      canvas3d.hidden = true;
      setLobbySuspended(false);
      document.title = lobbyTitle;
      $('loading').hidden = true;
      syncUrl();
      return;
    }

    setLobbySuspended(true);
    stage.hidden = false;
    ctrl3d.hidden = branch !== '3d';
    canvas3d.hidden = branch !== '3d';

    try {
      const cat = await loadCatalog();
      if (branch !== '3d') return;
      if (branch === '3d') {
        loadStudioVoices();
        const v = await ensure3D();
        if (branch !== '3d') return;
        applyThemeBg(v.getTheme());
        v.start();

        if (preferredCombo) {
          const cb = (cat.combos || []).find(c => c.id === preferredCombo);
          if (cb) {
            await selectCombo(cb);
            return;
          }
        }
        const curLobby = getCurrentLobby();
        const wantId = preferredId || (prevBranch === 'lobby' ? curLobby?.id : active3dId);
        const target = findBestMatch(cat.models3d, wantId, prevBranch === 'lobby' ? curLobby : null);
        if (active3dId !== target.id || activeComboId) {
          await selectItem(target);
        } else {
          renderTopBar();
          sync3dState();
          document.title = `Dadealbit 3D · ${target.actor} · ${target.label}`;
        }
      }
      syncUrl();
    } catch (e) {
      console.error(e);
      catalogPromise = null;
      if (branch === '3d') await setBranch('lobby');
      toast('暂时无法加载 3D 展馆，请稍后重试');
    }
  }

  document.querySelectorAll('[data-branch]').forEach(btn => {
    btn.onclick = () => setBranch(btn.dataset.branch);
  });

  prevBtn.onclick = () => stepCurrent(-1);
  nextBtn.onclick = () => stepCurrent(1);
  pickBtn.onclick = () => (picker.hidden ? openPicker() : closePicker());
  comboBtn.onclick = () => (!picker.hidden && pickerTab === 'combos' ? closePicker() : openPicker('combos'));
  pickerClose.onclick = closePicker;
  searchInput.oninput = () => { pickerQuery = searchInput.value; renderPickerList(); };
  schoolSelect.onchange = () => { pickerSchool = schoolSelect.value; renderPickerList(); };
  pickerReset.onclick = () => {
    pickerQuery = '';
    pickerSchool = '';
    searchInput.value = '';
    schoolSelect.value = '';
    renderPickerList();
  };

  // Close picker on Escape or clicking outside onto canvas
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !picker.hidden) {
      closePicker();
      e.stopPropagation();
    }
  });
  canvas3d.addEventListener('pointerdown', () => { if (!picker.hidden) closePicker(); }, true);

  let pickupDownAt = 0;
  let pickupWasActive = false;
  pickupBtn.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !viewer3d) return;
    pickupDownAt = performance.now();
    pickupWasActive = viewer3d.pickupHeld;
    viewer3d.setPickup(true);
    pickupBtn.setPointerCapture?.(e.pointerId);
  });
  const endPickup = () => {
    if (!viewer3d || !pickupDownAt) return;
    const heldMs = performance.now() - pickupDownAt;
    pickupDownAt = 0;
    if (heldMs > 260 || pickupWasActive) viewer3d.setPickup(false);
  };
  pickupBtn.addEventListener('pointerup', endPickup);
  pickupBtn.addEventListener('pointercancel', () => { pickupDownAt = 0; viewer3d?.setPickup(false); });

  if (voiceBtn) {
    voiceBtn.onclick = () => {
      voiceEnabled = !voiceEnabled;
      save?.('studioVoice', voiceEnabled ? 'on' : 'off');
      if (!voiceEnabled) stopStudioVoice();
      syncVoiceButton();
    };
  }
  outlineBtn.onclick = () => viewer3d?.setOutline(!viewer3d.outlineEnabled);
  weaponBtn.onclick = () => viewer3d?.setWeaponVisible(!viewer3d.weaponVisible);
  autoRotateBtn.onclick = () => viewer3d?.setAutoRotate(!viewer3d.autoRotate);
  pause3dBtn.onclick = () => viewer3d?.setPaused(!viewer3d.paused);
  replayComboBtn.onclick = () => viewer3d?.replayCombo();

  themeBtn.onclick = () => {
    if (branch === '3d') viewer3d?.cycleTheme();
  };
  resetBtn.onclick = () => {
    if (branch === '3d') viewer3d?.resetCamera();
    toast('已恢复默认镜头');
  };
  menuBtn.onclick = () => { closePicker(); openMenu(); };

  function initialRoute() {
    const params = new URLSearchParams(location.search);
    const modeParam = (params.get('mode') || '').toLowerCase();
    const idParam = params.get('id') || null;
    const comboParam = params.get('combo') || null;
    const hash = location.hash.replace(/^#\/?/, '').toLowerCase();
    const p = location.pathname.toLowerCase();
    let mode = 'lobby';
    if (modeParam === '3d' || hash === '3d' || /\/3d\/?$/.test(p) || comboParam) mode = '3d';
    return {mode, id: idParam, combo: comboParam};
  }

  function togglePause() {
    if (branch === '3d' && viewer3d) {
      viewer3d.setPaused(!viewer3d.paused);
      return true;
    }
    return false;
  }

  return {
    get branch() { return branch; },
    setBranch,
    initialRoute,
    togglePause,
  };
}
