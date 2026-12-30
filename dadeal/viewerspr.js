import {sprURL} from './resource-base.js?v=web3d2';
// Spine 4.2 WebGL 2D Standing Portrait (*_spr) Viewer for Blue Archive characters.
// Reuses the global window.spine loaded from ./spine.js (zero extra runtime).

const SPR_THEMES = [
  {name: '晨光蓝', top: '#e7f0ff', bottom: '#c4d8fb'},
  {name: '咖啡厅', top: '#fff6eb', bottom: '#f1dfcc'},
  {name: '星幕夜', top: '#1a2242', bottom: '#0e142a'},
];

export class StudioSprViewer {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.cb = callbacks;
    this.active = false;
    this.raf = 0;
    this.lastTime = 0;
    this.paused = false;
    this.speed = 1.0;
    this.zoom = 1.0;
    this.panX = 0;
    this.panY = 0;
    this.dragging = false;
    this.dragOrigin = null;
    this.currentItem = null;
    this.currentExpr = null;
    this.blinkEnabled = true;
    this.idleEnabled = true;
    this.nextBlink = 2.6;
    this.themeIndex = 0;

    this.gl = canvas.getContext('webgl2', {alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true})
      || canvas.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true});
    if (!this.gl) throw new Error('浏览器未启用 WebGL');

    this.ctx = new window.spine.ManagedWebGLRenderingContext(this.gl);
    this.shader = window.spine.Shader.newTwoColoredTextured(this.ctx);
    this.batcher = new window.spine.PolygonBatcher(this.ctx);
    this.mvp = new window.spine.Matrix4();
    this.renderer = new window.spine.SkeletonRenderer(this.ctx);
    this.renderer.premultipliedAlpha = false;

    this.skeleton = null;
    this.state = null;
    this.bounds = {x: 0, y: 0, w: 1000, h: 1200};
    this.textures = [];
    this.animNames = [];
    this.expressions = [];

    this._onResize = () => this.resize();
    this._onWheel = e => {
      if (!this.active) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
      this.zoom = Math.max(0.45, Math.min(3.5, this.zoom * factor));
    };
    this._onPointerDown = e => {
      if (e.button !== 0) return;
      this.dragging = true;
      this.dragOrigin = {x: e.clientX, y: e.clientY, px: this.panX, py: this.panY};
      canvas.setPointerCapture?.(e.pointerId);
    };
    this._onPointerMove = e => {
      if (!this.dragging || !this.dragOrigin) return;
      this.panX = this.dragOrigin.px + (e.clientX - this.dragOrigin.x);
      this.panY = this.dragOrigin.py + (e.clientY - this.dragOrigin.y);
    };
    this._onPointerUp = () => {
      this.dragging = false;
      this.dragOrigin = null;
    };

    canvas.addEventListener('wheel', this._onWheel, {passive: false});
    canvas.addEventListener('pointerdown', this._onPointerDown);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerup', this._onPointerUp);
    canvas.addEventListener('pointercancel', this._onPointerUp);
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  getTheme() {
    return SPR_THEMES[this.themeIndex];
  }

  cycleTheme() {
    this.themeIndex = (this.themeIndex + 1) % SPR_THEMES.length;
    this.cb.onTheme?.(SPR_THEMES[this.themeIndex]);
    return SPR_THEMES[this.themeIndex];
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round((this.canvas.clientWidth || window.innerWidth) * dpr));
    const h = Math.max(1, Math.round((this.canvas.clientHeight || window.innerHeight) * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  resetCamera() {
    this.zoom = 1.0;
    this.panX = 0;
    this.panY = 0;
  }

  setPaused(v) {
    this.paused = !!v;
    this.cb.onState?.();
  }

  setSpeed(v) {
    this.speed = Number(v) || 1;
  }

  setBlink(v) {
    this.blinkEnabled = !!v;
    this.cb.onState?.();
  }

  _disposeCurrent() {
    for (const tex of this.textures) {
      tex?.dispose?.();
    }
    this.textures = [];
    this.skeleton = null;
    this.state = null;
    this.animNames = [];
    this.expressions = [];
    this.currentExpr = null;
  }

  _loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('无法载入立绘贴图：' + url));
      img.src = url;
    });
  }

  async load(item) {
    this.currentItem = item;
    this.cb.onLoading?.(true, `正在载入 2D 立绘：${item.actor} · ${item.label}`);
    try {
      const [skelRes, atlasRes] = await Promise.all([
        fetch(sprURL(item.skel)),
        fetch(sprURL(item.atlas)),
      ]);
      if (!skelRes.ok || !atlasRes.ok) throw new Error('无法读取 2D 立绘资源');
      const [skelBuf, atlasText] = await Promise.all([skelRes.arrayBuffer(), atlasRes.text()]);
      if (this.currentItem !== item) return;

      const pageImgs = new Map();
      await Promise.all(
        Object.entries(item.pages).map(async ([pageName, url]) => {
          pageImgs.set(pageName, await this._loadImage(sprURL(url)));
        })
      );
      if (this.currentItem !== item) return;

      this._disposeCurrent();
      const atlas = new window.spine.TextureAtlas(atlasText);
      for (const page of atlas.pages) {
        const img = pageImgs.get(page.name) || [...pageImgs.values()][0];
        const glTex = new window.spine.GLTexture(this.ctx, img, false);
        this.textures.push(glTex);
        page.setTexture(glTex);
      }

      const loader = new window.spine.AtlasAttachmentLoader(atlas);
      const bin = new window.spine.SkeletonBinary(loader);
      const skelData = bin.readSkeletonData(new Uint8Array(skelBuf));

      this.skeleton = new window.spine.Skeleton(skelData);
      this.skeleton.setToSetupPose();
      this.skeleton.updateWorldTransform(window.spine.Physics.update);

      const stateData = new window.spine.AnimationStateData(skelData);
      stateData.defaultMix = 0.12;
      this.state = new window.spine.AnimationState(stateData);

      this.animNames = skelData.animations.map(a => a.name);
      this.expressions = this.animNames
        .filter(n => !/^(idle_01|eye_close_01|dummy)$/i.test(n))
        .sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));

      const hasIdle = this.animNames.find(n => /^idle_01$/i.test(n));
      if (hasIdle) this.state.setAnimation(0, hasIdle, true);

      const firstExpr = this.expressions.includes('00') ? '00' : (this.expressions[0] || null);
      if (firstExpr) this.setExpression(firstExpr);

      this.state.apply(this.skeleton);
      this.skeleton.updateWorldTransform(window.spine.Physics.update);

      const offset = new window.spine.Vector2();
      const size = new window.spine.Vector2();
      this.skeleton.getBounds(offset, size, []);
      if (size.x > 10 && size.y > 10) {
        this.bounds = {x: offset.x, y: offset.y, w: size.x, h: size.y};
      } else {
        this.bounds = {x: -500, y: 0, w: 1000, h: 1350};
      }

      this.resetCamera();
      this.renderFrame(0);
      this.cb.onLoaded?.(item, this.expressions);
    } finally {
      this.cb.onLoading?.(false);
    }
  }

  setExpression(exprName) {
    if (!this.state || !this.animNames.includes(exprName)) return;
    this.currentExpr = exprName;
    this.state.setAnimation(1, exprName, true);
    this.cb.onState?.();
  }

  triggerBlink() {
    if (!this.state) return;
    const blinkName = this.animNames.find(n => /^eye_close_01$/i.test(n));
    if (blinkName) {
      this.state.setAnimation(2, blinkName, false);
      this.state.addEmptyAnimation(2, 0.08, 0);
    }
  }

  renderFrame(dt) {
    const gl = this.gl;
    this.resize();
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!this.skeleton || !this.state) return;

    if (!this.paused && dt > 0) {
      const scaled = dt * this.speed;
      this.state.update(scaled);
      if (this.blinkEnabled) {
        this.nextBlink -= scaled;
        if (this.nextBlink <= 0) {
          this.triggerBlink();
          this.nextBlink = 2.4 + Math.random() * 3.4;
        }
      }
    }

    this.state.apply(this.skeleton);
    this.skeleton.updateWorldTransform(window.spine.Physics.update);

    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Fit full standing portrait cleanly with comfortable headroom & bottom margin for floating dock
    const fitH = this.bounds.h * 1.34;
    const fitW = this.bounds.w * 1.32;
    const scale = Math.min(cw / fitW, ch / fitH) * this.zoom;

    const worldW = cw / scale;
    const worldH = ch / scale;
    const cx = this.bounds.x + this.bounds.w * 0.5 - (this.panX * dpr) / scale;
    const cy = this.bounds.y + this.bounds.h * 0.45 + (this.panY * dpr) / scale;

    this.mvp.ortho2d(cx - worldW * 0.5, cy - worldH * 0.5, worldW, worldH);

    this.shader.bind();
    this.shader.setUniformi(window.spine.Shader.SAMPLER, 0);
    this.shader.setUniform4x4f(window.spine.Shader.MVP_MATRIX, this.mvp.values);

    this.batcher.begin(this.shader);
    this.renderer.draw(this.batcher, this.skeleton);
    this.batcher.end();
    this.shader.unbind();
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.lastTime = performance.now();
    const loop = now => {
      if (!this.active) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this.renderFrame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.active = false;
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }
}
