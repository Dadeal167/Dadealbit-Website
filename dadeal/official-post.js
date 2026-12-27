// URP-style HDR post processing for the official memorial-lobby FX profiles.
// Pipeline: display-space Spine -> linear RGBA16F -> FX -> 5-mip Bloom ->
// Panini / chromatic aberration -> volume color grading -> gamma output.
const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main(){ v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }
`;
const PRECISION = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
precision highp sampler2D;
#else
precision mediump float;
precision mediump sampler2D;
#endif
varying vec2 v_uv;
`;
const TRANSFER = `${PRECISION}
uniform sampler2D u_tex;
uniform float u_exponent;
void main(){
  vec4 c = texture2D(u_tex, v_uv);
  gl_FragColor = vec4(pow(max(c.rgb, 0.0), vec3(u_exponent)), c.a);
}`;
const BLOOM_DOWN = `${PRECISION}
uniform sampler2D u_tex;
uniform vec2 u_texel;
uniform float u_prefilter;
vec3 tap(float x,float y){ return texture2D(u_tex, v_uv + vec2(x,y) * u_texel).rgb; }
void main(){
  vec3 c = 0.125 * (tap(0.0,0.0) + tap(-1.0,-1.0) + tap(1.0,-1.0) + tap(-1.0,1.0) + tap(1.0,1.0));
  c += 0.0625 * (tap(-2.0,0.0) + tap(2.0,0.0) + tap(0.0,-2.0) + tap(0.0,2.0));
  c += 0.03125 * (tap(-2.0,-2.0) + tap(2.0,-2.0) + tap(-2.0,2.0) + tap(2.0,2.0));
  if (u_prefilter > 0.5) {
    float br = max(c.r, max(c.g, c.b));
    float soft = clamp(br - 1.0 + 0.5, 0.0, 1.0);
    soft = soft * soft / 2.0;
    c *= min(max(soft, br - 1.0), 3.5) / max(br, 0.0001);
  }
  gl_FragColor = vec4(c, 1.0);
}`;
const BLOOM_UP = `${PRECISION}
uniform sampler2D u_tex;
uniform sampler2D u_high;
uniform vec2 u_texel;
vec3 tap(float x,float y){ return texture2D(u_tex, v_uv + vec2(x,y) * u_texel).rgb; }
void main(){
  vec3 lowMip = 4.0 * tap(0.0,0.0);
  lowMip += 2.0 * (tap(-1.0,0.0) + tap(1.0,0.0) + tap(0.0,-1.0) + tap(0.0,1.0));
  lowMip += tap(-1.0,-1.0) + tap(1.0,-1.0) + tap(-1.0,1.0) + tap(1.0,1.0);
  lowMip *= 0.0625;
  vec3 highMip = texture2D(u_high, v_uv).rgb;
  gl_FragColor = vec4(mix(highMip, lowMip, 0.65), 1.0);
}`;
const COMPOSITE = `${PRECISION}
uniform sampler2D u_tex;
uniform sampler2D u_bloom;
uniform float u_bloomInt;
uniform float u_ca;
uniform float u_paniniDistance;
uniform float u_paniniCrop;
uniform vec2 u_viewExtents;
uniform vec3 u_lift;
uniform vec3 u_invGamma;
uniform vec3 u_gain;
uniform float u_exposure;
uniform float u_contrast;
uniform vec3 u_colorFilter;
uniform float u_saturation;
uniform float u_hue;

float luma(vec3 c){ return dot(c, vec3(0.2126729, 0.7151522, 0.0721750)); }
vec3 LinearToLogC(vec3 x){
  return vec3(x.r <= 0.011361 ? 5.555556*x.r + 0.047996 : 0.244161*log(5.555556*x.r + 0.047996)/2.302585093 + 0.386036,
              x.g <= 0.011361 ? 5.555556*x.g + 0.047996 : 0.244161*log(5.555556*x.g + 0.047996)/2.302585093 + 0.386036,
              x.b <= 0.011361 ? 5.555556*x.b + 0.047996 : 0.244161*log(5.555556*x.b + 0.047996)/2.302585093 + 0.386036);
}
vec3 LogCToLinear(vec3 x){
  return vec3(x.r <= 0.1530537 ? (x.r - 0.092819) / 5.301883 : (pow(10.0, (x.r - 0.386036)/0.244161) - 0.047996) / 5.555556,
              x.g <= 0.1530537 ? (x.g - 0.092819) / 5.301883 : (pow(10.0, (x.g - 0.386036)/0.244161) - 0.047996) / 5.555556,
              x.b <= 0.1530537 ? (x.b - 0.092819) / 5.301883 : (pow(10.0, (x.b - 0.386036)/0.244161) - 0.047996) / 5.555556);
}
vec2 CalcCropExtents(vec2 extent, float d){
  float hyp = sqrt(1.0 + extent.x * extent.x);
  return extent * ((1.0 + d) / (1.0 + d * hyp));
}
vec2 PaniniGeneric(vec2 viewPos, float d){
  float a = 1.0 + d;
  float xx = viewPos.x * viewPos.x;
  float root = sqrt(max(0.0, a*a + (1.0 - d*d) * xx));
  return viewPos * ((a + d * root) / max(a*a - d*d * xx, 0.00001));
}
vec2 paniniUV(vec2 uv){
  float d = clamp(u_paniniDistance, 0.0, 1.0);
  if (d < 0.0001) return uv;
  vec2 ratios = CalcCropExtents(u_viewExtents, d) / u_viewExtents;
  float fit = mix(1.0, min(1.0, min(ratios.x, ratios.y)), clamp(u_paniniCrop, 0.0, 1.0));
  vec2 view = (uv * 2.0 - 1.0) * u_viewExtents * fit;
  vec2 ndc = PaniniGeneric(view, d) / u_viewExtents;
  return clamp(ndc * 0.5 + 0.5, 0.0, 1.0);
}
vec3 rgb2hsv(vec3 c){
  vec4 K = vec4(0.0, -1.0/3.0, 2.0/3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  float e = 1.0e-10;
  return vec3(abs(q.z + (q.w - q.y) / (6.0*d + e)), d / (q.x + e), q.x);
}
vec3 hsv2rgb(vec3 c){
  vec4 K = vec4(1.0, 2.0/3.0, 1.0/3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}
void main(){
  vec3 lin;
  vec2 uv = paniniUV(v_uv);
  vec2 radial = 2.0 * v_uv - 1.0;
  vec2 delta = -radial * dot(radial, radial) * (0.05 * u_ca / 3.0);
  lin.r = texture2D(u_tex, uv).r;
  lin.g = texture2D(u_tex, paniniUV(v_uv + delta)).g;
  lin.b = texture2D(u_tex, paniniUV(v_uv + 2.0 * delta)).b;
  lin += texture2D(u_bloom, uv).rgb * u_bloomInt;

  // ColorAdjustments (post exposure, log contrast, color filter).
  lin *= exp2(u_exposure);
  if (abs(u_contrast - 1.0) > 0.00001) {
    const float midGray = 0.4135884;
    vec3 logc = LinearToLogC(max(lin, vec3(0.0)));
    lin = LogCToLinear((logc - midGray) * u_contrast + midGray);
  }
  lin *= u_colorFilter;
  lin = max(lin, vec3(0.0));

  // LiftGammaGain, prepared exactly like URP ColorUtils.PrepareLiftGammaGain.
  lin = lin * u_gain + u_lift;
  lin = sign(lin) * pow(abs(lin), u_invGamma);
  lin = max(lin, vec3(0.0));

  // ColorAdjustments hue/saturation, applied after LGG in URP's HDR LUT builder.
  if (abs(u_hue) > 0.000001 || abs(u_saturation - 1.0) > 0.000001) {
    vec3 hsv = rgb2hsv(lin);
    hsv.x = fract(hsv.x + u_hue);
    hsv.y = clamp(hsv.y * u_saturation, 0.0, 1.0);
    lin = hsv2rgb(hsv);
  }

  gl_FragColor = vec4(pow(clamp(lin, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

const srgbToLinear = x => x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
const luminance = c => c[0] * 0.2126729 + c[1] * 0.7151522 + c[2] * 0.0721750;
const mix = (a, b, w) => a + (b - a) * w;

// Mirrors ColorUtils.PrepareLiftGammaGain then the LutBuilderHdr operation
// colorLinear = colorLinear * gain + lift; pow(abs(color), invGamma).
function prepareLGG(rawLift, rawGamma, rawGain) {
  const l0 = rawLift.slice(0, 3).map(v => srgbToLinear(v) * 0.15);
  const ll = luminance(l0);
  const lift = l0.map(v => v - ll + rawLift[3]);
  const g0 = rawGamma.slice(0, 3).map(v => srgbToLinear(v) * 0.8);
  const gl = luminance(g0);
  const invGamma = g0.map(v => 1 / Math.max(v - gl + rawGamma[3] + 1, 0.001));
  const a0 = rawGain.slice(0, 3).map(v => srgbToLinear(v) * 0.8);
  const al = luminance(a0);
  const gain = a0.map(v => v - al + rawGain[3] + 1);
  return { lift, invGamma, gain };
}

export function compileVolumes(data) {
  const zero = () => 0;
  const state = {
    ca: 0,
    paniniDistance: 0,
    paniniCrop: 0,
    lift: [1, 1, 1, 0], gamma: [1, 1, 1, 0], gain: [1, 1, 1, 0],
    postExposure: 0, contrast: 0, colorFilter: [1, 1, 1, 1],
    hueShift: 0, saturation: 0,
    bloomStrength: 0.62,
    fov: Number(data.cameraFovDeg) || 10
  };
  const active = (data.volumes || []).filter(v => v && v.activeInHierarchy && v.enabled && (v.weight || 0) > 0)
    .sort((a, b) => (a.priority || 0) - (b.priority || 0));
  for (const v of active) {
    const w = Math.min(1, Math.max(0, Number(v.weight) || 0));
    const comps = v.components || {};
    if (comps.ChromaticAberration?.active) {
      state.ca = mix(state.ca, Number(comps.ChromaticAberration.params?.intensity) || 0, w);
    }
    if (comps.PaniniProjection?.active) {
      const p = comps.PaniniProjection.params || {};
      state.paniniDistance = mix(state.paniniDistance, p.distance === undefined ? 0 : p.distance, w);
      state.paniniCrop = mix(state.paniniCrop, p.cropToFit === undefined ? 0 : p.cropToFit, w);
    }
    if (comps.LiftGammaGain?.active) {
      const p = comps.LiftGammaGain.params || {};
      for (const k of ['lift', 'gamma', 'gain']) {
        if (Array.isArray(p[k])) for (let i = 0; i < 4; i++) state[k][i] = mix(state[k][i], Number(p[k][i]) || 0, w);
      }
    }
    if (comps.ColorAdjustments?.active) {
      const p = comps.ColorAdjustments.params || {};
      for (const k of ['postExposure', 'contrast', 'hueShift', 'saturation']) {
        if (p[k] !== undefined) state[k] = mix(state[k], Number(p[k]) || 0, w);
      }
      if (Array.isArray(p.colorFilter)) for (let i = 0; i < 3; i++) state.colorFilter[i] = mix(state.colorFilter[i], p.colorFilter[i], w);
    }
  }
  const lgg = prepareLGG(state.lift, state.gamma, state.gain);
  return {
    ...state,
    lift: undefined, gamma: undefined, gain: undefined,
    lggLift: lgg.lift, lggInvGamma: lgg.invGamma, lggGain: lgg.gain,
    contrastFactor: 1 + state.contrast / 100,
    saturationFactor: 1 + state.saturation / 100,
    hue: state.hueShift / 360,
    colorFilterLinear: state.colorFilter.slice(0, 3).map(srgbToLinear)
  };
}

export class HDRPost {
  constructor(gl) {
    this.gl = gl;
    this.isWebGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const half = this.isWebGL2 ? null : gl.getExtension('OES_texture_half_float');
    this.halfType = this.isWebGL2 ? gl.HALF_FLOAT : half?.HALF_FLOAT_OES;
    this.useFloat = this.isWebGL2
      ? !!gl.getExtension('EXT_color_buffer_float')
      : !!(half && gl.getExtension('OES_texture_half_float_linear') && gl.getExtension('EXT_color_buffer_half_float'));
    this.progTransfer = this._compile(VERT, TRANSFER);
    this.progDown = this._compile(VERT, BLOOM_DOWN);
    this.progUp = this._compile(VERT, BLOOM_UP);
    this.progComposite = this._compile(VERT, COMPOSITE);
    this.quadVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    this.w = this.h = 0;
    this.sceneRT = this.linearRT = null;
    this.down = [];
    this.up = [];
  }
  _compile(vsSource, fsSource) {
    const gl = this.gl;
    const make = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error('URP post shader: ' + gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('URP post link: ' + gl.getProgramInfoLog(p));
    const out = { program: p, a_pos: gl.getAttribLocation(p, 'a_pos') };
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(p, i);
      out[info.name] = gl.getUniformLocation(p, info.name);
    }
    return out;
  }
  _createRT(w, h) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (this.useFloat) {
      gl.texImage2D(gl.TEXTURE_2D, 0, this.isWebGL2 ? gl.RGBA16F : gl.RGBA, w, h, 0, gl.RGBA, this.halfType, null);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!ok) {
      gl.deleteFramebuffer(fbo); gl.deleteTexture(tex);
      if (!this.useFloat) throw Error('Incomplete HDR framebuffer ' + w + 'x' + h);
      this.useFloat = false;
      return this._createRT(w, h);
    }
    return { fbo, tex, w, h };
  }
  _deleteRT(rt) { if (rt) { this.gl.deleteFramebuffer(rt.fbo); this.gl.deleteTexture(rt.tex); } }
  ensureSize(w, h) {
    if (this.w === w && this.h === h && this.sceneRT) return;
    for (const rt of [this.sceneRT, this.linearRT, ...this.down, ...this.up]) this._deleteRT(rt);
    this.down = []; this.up = [];
    this.w = w; this.h = h;
    this.sceneRT = this._createRT(w, h);
    this.linearRT = this._createRT(w, h);
    const levels = 5;
    for (let i = 1; i <= levels; i++) {
      const ww = Math.max(1, w >> i), hh = Math.max(1, h >> i);
      this.down.push(this._createRT(ww, hh));
      if (i < levels) this.up.push(this._createRT(ww, hh));
    }
  }
  beginScene(w, h) {
    this.ensureSize(w, h);
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneRT.fbo);
    gl.viewport(0, 0, w, h);
  }
  _drawQuad(prog) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.enableVertexAttribArray(prog.a_pos);
    gl.vertexAttribPointer(prog.a_pos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(prog.a_pos);
  }
  _pass(prog, src, dst) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.fbo : null);
    gl.viewport(0, 0, dst ? dst.w : this.w, dst ? dst.h : this.h);
    gl.useProgram(prog.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    gl.uniform1i(prog.u_tex, 0);
    if (prog.u_texel) gl.uniform2f(prog.u_texel, 1 / src.w, 1 / src.h);
  }
  transferScene(toLinear) {
    const gl = this.gl;
    gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
    this._pass(this.progTransfer, toLinear ? this.sceneRT : this.linearRT, toLinear ? this.linearRT : this.sceneRT);
    gl.uniform1f(this.progTransfer.u_exponent, toLinear ? 2.2 : 1 / 2.2);
    this._drawQuad(this.progTransfer);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }
  _bloom() {
    const gl = this.gl;
    let src = this.linearRT;
    for (let i = 0; i < this.down.length; i++) {
      this._pass(this.progDown, src, this.down[i]);
      gl.uniform1f(this.progDown.u_prefilter, i === 0 ? 1 : 0);
      this._drawQuad(this.progDown);
      src = this.down[i];
    }
    for (let i = this.up.length - 1; i >= 0; i--) {
      this._pass(this.progUp, src, this.up[i]);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.down[i].tex);
      gl.uniform1i(this.progUp.u_high, 1);
      this._drawQuad(this.progUp);
      src = this.up[i];
    }
    return src;
  }
  present(profile, userBloomMul = 1) {
    const gl = this.gl;
    gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
    const bloomInt = profile.bloomStrength * userBloomMul;
    const bloom = bloomInt > 0 ? this._bloom() : this.linearRT;
    const p = this.progComposite;
    this._pass(p, this.linearRT, null);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, bloom.tex);
    gl.uniform1i(p.u_bloom, 1);
    gl.uniform1f(p.u_bloomInt, bloomInt);
    const viewY = Math.tan((profile.fov || 10) * Math.PI / 360);
    gl.uniform2f(p.u_viewExtents, viewY * this.w / this.h, viewY);
    gl.uniform1f(p.u_ca, profile.ca);
    gl.uniform1f(p.u_paniniDistance, profile.paniniDistance);
    gl.uniform1f(p.u_paniniCrop, profile.paniniCrop);
    gl.uniform3fv(p.u_lift, profile.lggLift);
    gl.uniform3fv(p.u_invGamma, profile.lggInvGamma);
    gl.uniform3fv(p.u_gain, profile.lggGain);
    gl.uniform1f(p.u_exposure, profile.postExposure);
    gl.uniform1f(p.u_contrast, profile.contrastFactor);
    gl.uniform3fv(p.u_colorFilter, profile.colorFilterLinear);
    gl.uniform1f(p.u_saturation, profile.saturationFactor);
    gl.uniform1f(p.u_hue, profile.hue);
    this._drawQuad(p);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
}
