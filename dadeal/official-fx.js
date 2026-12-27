// Data-driven player for the 282 non-Mika official memorial-lobby FX packs.
// The pack is read-only: particle systems, render materials, flipbooks, 3D FX
// meshes, bone-followers and URP volumes all come from BA_大厅官方特效/lobbies.
import {HDRPost, compileVolumes} from './official-post.js?v=ml2';

// Works both as a local root player and under a GitHub Pages subpath (/dadeal/).
const FX_MODULE_DIR = new URL('./', import.meta.url);
const officialAsset = (kind, file) => new URL(`official/${kind}/${encodeURIComponent(file)}`, FX_MODULE_DIR).href;

const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const fract = x => x - Math.floor(x);

function qmul(a, b) {
  const ax = a[0], ay = a[1], az = a[2], aw = a[3];
  const bx = b[0], by = b[1], bz = b[2], bw = b[3];
  return [aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz];
}
function qrot(q, v) {
  const qx = q[0], qy = q[1], qz = q[2], qw = q[3];
  const vx = v[0], vy = v[1], vz = v[2];
  const tx = 2 * (qy * vz - qz * vy), ty = 2 * (qz * vx - qx * vz), tz = 2 * (qx * vy - qy * vx);
  return [vx + qw * tx + (qy * tz - qz * ty),
    vy + qw * ty + (qz * tx - qx * tz),
    vz + qw * tz + (qx * ty - qy * tx)];
}
function eulerQuat(rx, ry, rz) {
  const qx = [Math.sin(rx / 2), 0, 0, Math.cos(rx / 2)];
  const qy = [0, Math.sin(ry / 2), 0, Math.cos(ry / 2)];
  const qz = [0, 0, Math.sin(rz / 2), Math.cos(rz / 2)];
  return qmul(qmul(qy, qx), qz);
}
function composeChain(transforms) {
  let pos = [0, 0, 0], q = [0, 0, 0, 1], sc = [1, 1, 1];
  for (const t of transforms || []) {
    const p = t.pos || [0, 0, 0], r = t.rot || [0, 0, 0, 1], s = t.scale || [1, 1, 1];
    const rotated = qrot(q, [p[0] * sc[0], p[1] * sc[1], p[2] * sc[2]]);
    pos = [pos[0] + rotated[0], pos[1] + rotated[1], pos[2] + rotated[2]];
    q = qmul(q, r);
    sc = [sc[0] * s[0], sc[1] * s[1], sc[2] * s[2]];
  }
  return {pos, q, sc};
}
function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) / 4294967296);
  };
}
function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// Particle curves only contain sampled keys in this pack; linear interpolation
// matches the visual timing of Unity's numeric curves closely.
function evalCurve(pts, t) {
  if (!pts || !pts.length) return 1;
  if (t <= pts[0][0]) return pts[0][1];
  const end = pts.length - 1;
  if (t >= pts[end][0]) return pts[end][1];
  for (let i = 0; i < end; i++) {
    const a = pts[i], b = pts[i + 1];
    if (t >= a[0] && t <= b[0]) return a[1] + (b[1] - a[1]) * ((t - a[0]) / Math.max(1e-6, b[0] - a[0]));
  }
  return pts[end][1];
}
function evalSpec(s, r, t = 0) {
  if (!s) return 0;
  switch (s.mode) {
    case 0: return Number(s.v) || 0;
    case 3: return (Number(s.min) || 0) + ((Number(s.max) || 0) - (Number(s.min) || 0)) * r;
    case 1: return evalCurve(s.pts, t) * (s.scale === undefined ? 1 : s.scale);
    case 2: {
      const a = evalCurve(s.minPts, t), b = evalCurve(s.maxPts, t), k = s.scale === undefined ? 1 : s.scale;
      return (a + (b - a) * r) * k;
    }
    default: return Number(s.v) || 0;
  }
}
function specMean(s) {
  if (!s) return 0;
  if (s.mode === 0) return Number(s.v) || 0;
  if (s.mode === 3) return ((Number(s.min) || 0) + (Number(s.max) || 0)) / 2;
  if (s.mode === 1) return evalCurve(s.pts, 0) * (s.scale === undefined ? 1 : s.scale);
  if (s.mode === 2) return ((evalCurve(s.minPts, 0) + evalCurve(s.maxPts, 0)) / 2) * (s.scale === undefined ? 1 : s.scale);
  return 0;
}
function sampleKeys(keys, u, discrete) {
  if (!keys || !keys.length) return [1, 1, 1, 1];
  if (discrete) {
    let k = keys[0];
    for (const key of keys) { if (key[0] <= u) k = key; else break; }
    return k.slice(1);
  }
  if (u <= keys[0][0]) return keys[0].slice(1);
  const last = keys[keys.length - 1];
  if (u >= last[0]) return last.slice(1);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (u >= a[0] && u <= b[0]) {
      const f = (u - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * f);
    }
  }
  return last.slice(1);
}
function evalGradient(g, u) {
  if (!g) return [1, 1, 1, 1];
  const rgb = sampleKeys(g.c || g.colorKeys, u, g.mode === 1);
  const al = sampleKeys(g.a || g.alphaKeys, u, g.mode === 1);
  return [rgb[0] ?? 1, rgb[1] ?? 1, rgb[2] ?? 1, al[0] ?? 1];
}
function startColorAt(sc, r) {
  if (!sc) return [1, 1, 1, 1];
  if (sc.mode === 0) return (sc.max || sc.min || [1, 1, 1, 1]).slice(0, 4);
  if (sc.mode === 2) {
    const a = sc.min || sc.max, b = sc.max || sc.min;
    return [0, 1, 2, 3].map(i => mix(a[i] ?? 1, b[i] ?? 1, r));
  }
  if (sc.mode === 1) return evalGradient(sc.grad, r);
  if (sc.mode === 3) return evalGradient(r < 0.5 ? sc.minGrad : sc.maxGrad, fract(r * 7.31 + 0.17));
  if (sc.mode === 4) {
    const c = sc.grad?.c || sc.grad?.colorKeys || [[0, 1, 1, 1]];
    const k = c[Math.min(c.length - 1, Math.floor(r * c.length))];
    const al = sampleKeys(sc.grad?.a || [[0, 1]], k[0]);
    return [k[1], k[2], k[3], al[0]];
  }
  return [1, 1, 1, 1];
}
function colorOverLifeAt(spec, t, rnd) {
  if (!spec) return [1, 1, 1, 1];
  if (spec.mode === 1) return evalGradient(spec.grad, t);
  if (spec.mode === 3) {
    const a = evalGradient(spec.minGrad, t), b = evalGradient(spec.maxGrad, t);
    return [0, 1, 2, 3].map(i => mix(a[i], b[i], rnd));
  }
  return spec.grad ? evalGradient(spec.grad, t) : [1, 1, 1, 1];
}

// ---------------------------------------------------------------------------
// Particle shape module. Positions/velocities are evaluated in 3D (Unity uses
// +Z as the default emission axis); the emitter quaternion/bone then projects
// them onto the Spine plane. This makes tilted authored emitters behave right.
function normalizeShape(shape) {
  const s = shape || {};
  return {
    enabled: !!s.enabled, type: s.type ?? 5,
    radius: s.radius ?? 1, thickness: s.radiusThickness ?? 1,
    angle: s.angle ?? 25, arc: s.arc ?? 360,
    pos: s.pos || [0, 0, 0], rot: s.rot || [0, 0, 0], scale: s.scale || [1, 1, 1]
  };
}
function sampleShape(raw, rng) {
  const s = raw;
  let p = [0, 0, 0], d = [0, 0, 1];
  const sx = Math.abs(s.scale[0] || 0), sy = Math.abs(s.scale[1] || 0), sz = Math.abs(s.scale[2] || 0);
  if (!s.enabled) {
    // Shape disabled: Unity emits from the transform origin along +Z.
  } else if (s.type === 5 || s.type === 15 || s.type === 16) {
    // Box / BoxShell / BoxEdge. Box dimensions are in the shape scale.
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    let x = (rng() * 2 - 1) * hx, y = (rng() * 2 - 1) * hy, z = (rng() * 2 - 1) * hz;
    if (s.type === 15 || s.type === 16) {
      // Surface/edge emission: choose one of the significant axes as the edge.
      if (rng() < 0.5) y = rng() < 0.5 ? -hy : hy; else x = rng() < 0.5 ? -hx : hx;
      if (s.type === 16) z = rng() < 0.5 ? -hz : hz;
    }
    p = [x, y, z];
    // Box-like modules emit forward. Designers rotate the prefab transform
    // (or use velocity/orbital modules) for the in-plane drift.
    d = [0, 0, 1];
  } else if (s.type === 10 || s.type === 12) {
    // Circle / SingleSidedEdge in local XY.
    const arc = Math.max(0, Math.min(360, s.arc)) * Math.PI / 180;
    const a = (rng() - 0.5) * arc;
    const thick = Math.max(0, Math.min(1, s.thickness));
    let r = s.radius * (s.type === 12 ? (sx || 1) : Math.sqrt(1 - thick + thick * rng()));
    if (s.type === 12) { p = [Math.cos(a) * r, 0, 0]; d = [0, 0, 1]; }
    else { p = [Math.cos(a) * r * sx, Math.sin(a) * r * sy, 0]; d = [Math.cos(a), Math.sin(a), 0]; }
  } else if (s.type === 4 || s.type === 8) {
    // Cone / ConeVolume. Base disk in XY, direction within the angle around +Z.
    const ang = clamp(s.angle, 0, 180) * Math.PI / 180;
    const baseR = Math.sqrt(rng()) * s.radius;
    const phi = rng() * TAU;
    if (s.type === 4 || s.type === 8) p = [Math.cos(phi) * baseR * sx, Math.sin(phi) * baseR * sy, 0];
    if (s.type === 8) {
      // ConeVolume: start within the cone body.
      const u = rng();
      p = [p[0] * u, p[1] * u, u * Math.cos(ang) * s.radius];
    }
    const spread = Math.sin(ang) * Math.sqrt(rng());
    const az = rng() * TAU;
    d = [Math.cos(az) * spread, Math.sin(az) * spread, Math.sqrt(Math.max(0, 1 - spread * spread))];
  } else if (s.type === 0 || s.type === 1 || s.type === 2 || s.type === 3) {
    // Sphere / hemisphere volumes (sphere shells use radius thickness).
    let x, y, z, len;
    do { x = rng() * 2 - 1; y = rng() * 2 - 1; z = rng() * 2 - 1; len = Math.hypot(x, y, z); } while (len < 0.08 || len > 1);
    x /= len; y /= len; z /= len;
    if (s.type === 2 || s.type === 3) { if (y < 0) y = -y; if (rng() < 0.5) z = -z; }
    const th = Math.max(0, Math.min(1, s.thickness));
    const r = s.radius * Math.cbrt(1 - th + th * rng());
    p = [x * r * sx, y * r * sy, z * r * sz];
    d = [x, y, z];
  } else if (s.type === 18) {
    // Sprite source: the extracted pack has no sprite boundary; its authored
    // rectangle/footprint is the scale, which is also how bokeh and sun flares
    // are distributed here.
    p = [(rng() - 0.5) * sx, (rng() - 0.5) * sy, 0];
    d = [0, 0, 1];
  } else {
    // Unknown/unsupported shape: stay centered and emit forward.
    d = [0, 0, 1];
  }
  if (s.rot && (s.rot[0] || s.rot[1] || s.rot[2])) {
    // Shape.rotation is serialized in degrees, unlike StartRotation.
    const q = eulerQuat(...s.rot.map(x=>x*Math.PI/180));
    p = qrot(q, p); d = qrot(q, d);
  }
  if (s.pos) p = [p[0] + s.pos[0], p[1] + s.pos[1], p[2] + s.pos[2]];
  return {p, d};
}

// ---------------------------------------------------------------------------
// Shader definitions for the 18 material shaders actually used by active FX.
// The main effects share their exact blend mode from shaders_catalog.json;
// the uncommon DSFX variants are reproduced from their extracted material
// parameters and DXBC notes (mask, distortion, step and matcap families).
const SHADER_MODES = new Map([
  ['DSFX/FX_SHADER_Additive_0', 'additive'],
  ['DSFX/FX_SHADER_AlwaysView_Add', 'mobileadd'],
  ['FX/FX_SHADER_Lobby_Order', 'lobbyorder'],
  ['Sprites/Default', 'spritedefault'],
  ['Mobile/Particles/Additive', 'mobileadd'],
  ['DSFX/FX_SHADER_AlphaBlend_0', 'alpha'],
  ['FX/General Unlit VertexColor', 'alpha'],
  ['DSFX/FX_SHADER_Explosion_Smoke_Blur_0', 'alpha'],
  ['DSFX/FX_SHADER_Explosion_Smoke_Blur_Flowmap_0', 'smoke'],
  ['DSFX/FX_SHADER_AlphaBlend_Add', 'add'],
  ['FX/FX_SHADER_WAKAMOFire_Ptcle', 'waka'],
  ['DSFX/FX_SHADER_AlphaBlend_2_Roz', 'roz'],
  ['DSFX/FX_SHADER_AlphaBlend_Add_Mask_0', 'mask'],
  ['DSFX/FX_SHADER_AlphaBlend_Add_Mask_Channel_0', 'mask'],
  ['DSFX/FX_SHADER_AlphaBlend_Add_Distort_0', 'distort'],
  ['DSFX/FX_SHADER_AlphaBlend_Add_Distort_1a', 'distort'],
  ['DSFX/FX_SHADER_AlphaBlend_Add_Double_Distort_1a', 'doubledistort'],
  ['DSFX/FX_SHADER_Step_Distort_0', 'stepdistort'],
  ['DSFX/FX_SHADER_Step_0', 'step'],
  ['DSFX/FX_SHADER_Matcap_0', 'matcap']
]);
const SLOTS = {
  additive: ['_Texture'], lobbyorder: ['_TextureSample0'], alpha: ['_Texture'], add: ['_Texture'],
  waka: ['_MainTex'], smoke: ['_MainTexRGBA'], roz: ['_Texture'], mask: ['_Tex_Main', '_Tex_Mask'],
  distort: ['_Tex_Main', '_Tex_Mask', '_Tex_Distort'], doubledistort: ['_Tex_Main', '_Tex_Mask', '_Tex_DistortRG'],
  step: ['_Tex_Main', '_Tex_Mask'], stepdistort: ['_Tex_Main', '_Tex_Mask', '_Tex_Distort'],
  matcap: ['_Main_Tex', '_Matcap_Tex'], spritedefault: [], mobileadd: ['_MainTex']
};
const BLEND = {
  additive: ['ONE', 'ONE'], lobbyorder: ['ONE', 'ONE'], spritedefault: ['ONE', 'ONE_MINUS_SRC_ALPHA'],
  mobileadd: ['SRC_ALPHA', 'ONE'], alpha: ['SRC_ALPHA', 'ONE_MINUS_SRC_ALPHA'], add: ['ONE', 'ONE_MINUS_SRC_ALPHA'],
  waka: ['SRC_ALPHA', 'ONE_MINUS_SRC_ALPHA'], smoke: ['SRC_ALPHA', 'ONE_MINUS_SRC_ALPHA'],
  roz: ['SRC_ALPHA', 'ONE_MINUS_SRC_ALPHA'], mask: ['ONE', 'ONE_MINUS_SRC_ALPHA'],
  distort: ['ONE', 'ONE_MINUS_SRC_ALPHA'], doubledistort: ['ONE', 'ONE_MINUS_SRC_ALPHA'],
  step: ['ONE', 'ONE_MINUS_SRC_ALPHA'], stepdistort: ['ONE', 'ONE_MINUS_SRC_ALPHA'],
  matcap: ['SRC_ALPHA', 'ONE_MINUS_SRC_ALPHA']
};
const VERT_FX = `
attribute vec2 a_pos;
attribute vec2 a_uv;
attribute vec4 a_color;
attribute vec4 a_cd0;
attribute vec4 a_cd1;
uniform mat4 u_mvp;
varying vec2 v_uv;
varying vec4 v_color;
varying vec4 v_cd0;
varying vec4 v_cd1;
void main(){ v_uv=a_uv; v_color=a_color; v_cd0=a_cd0; v_cd1=a_cd1; gl_Position=u_mvp*vec4(a_pos,0.0,1.0); }
`;
const COLOR_U = ['_Color', '_Color0', '_Color1', '_Color2', '_Main_Color', '_RColor', '_GColor', '_TintColor', '_Tint', '_SubColor', '_UV_Add_TilingOffset', '_RTilingxyOffsetzw', '_GTilingxyOffsetzw', '_Main_Color'];
const FLOAT_U = ['_Multiply', '_RGBRGBA', '_Float0', '_Float1', '_Float2', '_Float3', '_Float4', '_Float5', '_Float6', '_Float7', '_Float8', '_Float9',
  '_Main_Speed_X', '_Main_Speed_Y', '_Mask_Speed_X', '_Mask_Speed_Y', '_Dis_Speed_X', '_Dis_Speed_Y',
  '_Distortion_Power_X', '_Distortion_Power_Y', '_Main_Distortion_Use', '_Mask_Distortion_Use',
  '_Step_Power', '_Step_Scroll_Use', '_UV_Add_Use', '_AddPower',
  '_RDistort_Power_X', '_RDistort_Power_Y', '_GDistort_Power_X', '_GDistort_Power_Y',
  '_Tex_Main_Distort', '_Tex_Mask_Distort', '_CD_Multiply', '_CD_Tex_Distort_Offset'];
const U_DEFAULTS = {_Multiply: 1, _RGBRGBA: 0, _Float0: 1, _UV_Add_Use: 0, _Step_Power: 0, _Step_Scroll_Use: 0,
  _Main_Distortion_Use: 0, _Mask_Distortion_Use: 0, _Tex_Main_Distort: 0, _Tex_Mask_Distort: 0, _AddPower: 0};
const COLOR_DEFAULTS = {_UV_Add_TilingOffset: [0, 0, 0, 0], _RTilingxyOffsetzw: [1, 1, 0, 0], _GTilingxyOffsetzw: [1, 1, 0, 0]};
function unique(a) { return [...new Set(a)]; }
const COLOR_DECLS = unique(COLOR_U).map(n => `uniform vec4 ${n};`).join('\n');
const FLOAT_DECLS = unique(FLOAT_U).map(n => `uniform float ${n};`).join('\n');
const FS_HEAD = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v_uv;
varying vec4 v_color;
varying vec4 v_cd0;
varying vec4 v_cd1;
uniform sampler2D u_tex0;
uniform sampler2D u_tex1;
uniform sampler2D u_tex2;
uniform vec4 u_st0;
uniform vec4 u_st1;
uniform vec4 u_st2;
uniform float u_cs0;
uniform float u_cs1;
uniform float u_cs2;
uniform float u_time;
${COLOR_DECLS}
${FLOAT_DECLS}
vec3 toLin(vec3 c, float flag){ return flag > 0.5 ? pow(max(c, 0.0), vec3(2.2)) : c; }
vec3 vcol(){ return pow(max(v_color.rgb, 0.0), vec3(2.2)); }
vec2 stuv(vec2 uv, vec4 st){ return uv * st.xy + st.zw; }
vec2 scroll(vec2 uv, float x, float y){ return uv + u_time * vec2(x, y); }
vec4 mainTex(vec2 uv){ return texture2D(u_tex0, stuv(uv, u_st0)); }
vec4 maskTex(vec2 uv){ return texture2D(u_tex1, stuv(uv, u_st1)); }
vec4 distTex(vec2 uv){ return texture2D(u_tex2, stuv(uv, u_st2)); }
float linearR(vec4 t, float flag){ return flag > 0.5 ? pow(max(t.r, 0.0), 2.2) : t.r; }
`;
function fragmentFor(mode) {
  const base = FS_HEAD;
  if (mode === 'additive' || mode === 'lobbyorder') {
    const col = mode === 'lobbyorder' ? '_Color0' : '_Color';
    return base + `
void main(){
  vec4 t = mainTex(scroll(v_uv, _Main_Speed_X, _Main_Speed_Y));
  vec3 c = toLin(t.rgb, u_cs0) * t.a * vcol() * ${col}.rgb * _Multiply * v_color.a;
  gl_FragColor = vec4(c, 0.0);
}`;
  }
  if (mode === 'alpha') return base + `
void main(){
  vec4 t = mainTex(scroll(v_uv, _Main_Speed_X, _Main_Speed_Y));
  vec3 c = toLin(t.rgb, u_cs0) * vcol() * _Color.rgb * _Multiply;
  gl_FragColor = vec4(c, clamp(t.a * v_color.a * _Color.a, 0.0, 1.0));
}`;
  if (mode === 'smoke') return base + `
void main(){
  vec4 t = mainTex(v_uv);
  vec3 c = toLin(t.rgb, u_cs0) * vcol() * _Color.rgb * _Multiply;
  gl_FragColor = vec4(c, clamp(t.a * v_color.a, 0.0, 1.0));
}`;
  if (mode === 'add') return base + `
void main(){
  vec4 t = mainTex(scroll(v_uv, _Main_Speed_X, _Main_Speed_Y));
  float aTex = t.a * _Color.a;
  float a = clamp(aTex * v_color.a, 0.0, 1.0);
  vec3 c = toLin(t.rgb, u_cs0) * vcol() * _Color.rgb * _Multiply * aTex;
  gl_FragColor = vec4(c, clamp(max(c.r, max(c.g, c.b)) * v_color.a, 0.0, 1.0));
}`;
  if (mode === 'waka') return base + `
void main(){
  vec4 t = mainTex(v_uv);
  vec3 c = toLin(t.rgb, u_cs0) * vcol() * _Color0.rgb * _Color0.a * _Multiply;
  gl_FragColor = vec4(c, clamp(t.a * v_color.a, 0.0, 1.0));
}`;
  if (mode === 'roz') return base + `
void main(){
  vec4 t = mainTex(v_uv);
  vec3 c = toLin(t.rgb, u_cs0) * vcol() * _Color0.rgb * _Multiply;
  gl_FragColor = vec4(c, clamp(t.a * v_color.a, 0.0, 1.0));
}`;
  if (mode === 'spritedefault') return base + `
void main(){
  vec3 c = pow(max(v_color.rgb, 0.0), vec3(2.2)) * _Color.rgb;
  float a = clamp(v_color.a * _Color.a, 0.0, 1.0);
  gl_FragColor = vec4(c * a, a);
}`;
  if (mode === 'mobileadd') return base + `
void main(){
  vec4 t = mainTex(v_uv);
  vec3 c = toLin(t.rgb, u_cs0) * vcol() * _Color.rgb * _Multiply;
  gl_FragColor = vec4(c, clamp(t.a * v_color.a, 0.0, 1.0));
}`;
  if (mode === 'mask') return base + `
void main(){
  vec4 tm = mainTex(scroll(v_uv, _Main_Speed_X, _Main_Speed_Y));
  vec4 tk = maskTex(scroll(v_uv, _Mask_Speed_X, _Mask_Speed_Y));
  vec3 m = toLin(tm.rgb, u_cs0);
  if (_RGBRGBA < 0.5) m *= m;
  float k = linearR(tk, u_cs1);
  vec3 c = m * k * vcol() * _Color.rgb * _Multiply * tm.a;
  gl_FragColor = vec4(c, clamp(max(c.r, max(c.g, c.b)) * v_color.a, 0.0, 1.0));
}`;
  if (mode === 'step' || mode === 'stepdistort') {
    const distort = mode === 'stepdistort' ? `
  if (_Main_Distortion_Use > 0.5 || _Mask_Distortion_Use > 0.5) {
    vec4 td = distTex(scroll(v_uv, _Dis_Speed_X, _Dis_Speed_Y));
    vec2 dd = toLin(td.rgb, u_cs2).rg * vec2(_Distortion_Power_X, _Distortion_Power_Y);
    if (_Main_Distortion_Use > 0.5) uvM += dd;
    if (_Mask_Distortion_Use > 0.5) uvK += dd;
  }` : '';
    return base + `
void main(){
  vec2 uvM = stuv(scroll(v_uv, _Main_Speed_X, _Main_Speed_Y), u_st0);
  vec2 uvK = stuv(scroll(v_uv, _Mask_Speed_X, _Mask_Speed_Y), u_st1);
  ${distort}
  vec4 tm = texture2D(u_tex0, uvM);
  vec4 tk = texture2D(u_tex1, uvK);
  vec3 m = toLin(tm.rgb, u_cs0);
  if (_RGBRGBA < 0.5) m *= m;
  float k = linearR(tk, u_cs1);
  float thr = clamp(v_cd0.x * _Step_Power, 0.0, 0.9999);
  float mask = smoothstep(thr - 0.006, thr + 0.006, k) * k;
  vec3 c = m * mask * vcol() * _Color.rgb * _Multiply * tm.a;
  gl_FragColor = vec4(c, clamp(max(c.r, max(c.g, c.b)) * v_color.a, 0.0, 1.0));
}`;
  }
  if (mode === 'distort' || mode === 'doubledistort') {
    const extraDefs = mode === 'doubledistort' ? `
uniform sampler2D u_tex2;` : '';
    return base + `
void main(){
  vec2 uvM = stuv(scroll(v_uv, _Main_Speed_X, _Main_Speed_Y), u_st0);
  vec2 uvK = stuv(scroll(v_uv, _Mask_Speed_X, _Mask_Speed_Y), u_st1);
  vec2 uvD = stuv(scroll(v_uv, _Dis_Speed_X, _Dis_Speed_Y), u_st2);
  ${mode === 'doubledistort' ? `
  vec4 td = texture2D(u_tex2, uvD);
  // Double-distortion RG channels are warped by two independent scroll tiles.
  vec2 dR = texture2D(u_tex2, vec2(uvD.x * max(1.0, _RTilingxyOffsetzw.x) + u_time * _Dis_Speed_X, uvD.y * max(1.0, _RTilingxyOffsetzw.y) + u_time * _Dis_Speed_Y)).rg;
  vec2 dd = (toLin(texture2D(u_tex2, uvD).rgb, u_cs2).rg - vec2(0.5)) * vec2(_RDistort_Power_X, _RDistort_Power_Y) +
       (dR - vec2(0.5)) * vec2(_GDistort_Power_X, _GDistort_Power_Y);
  uvM += dd; uvK += dd;
  ` : `
  if (_Main_Distortion_Use > 0.5 || _Mask_Distortion_Use > 0.5) {
    vec4 td = texture2D(u_tex2, uvD);
    vec2 dd = toLin(td.rgb, u_cs2).rg * vec2(_Distortion_Power_X, _Distortion_Power_Y);
    if (_UV_Add_Use > 0.5) dd *= (_UV_Add_TilingOffset.x * v_uv.x);
    if (_Main_Distortion_Use > 0.5) uvM += dd;
    if (_Mask_Distortion_Use > 0.5) uvK += dd;
  }`}
  vec4 tm = texture2D(u_tex0, uvM);
  vec4 tk = texture2D(u_tex1, uvK);
  vec3 m = toLin(tm.rgb, u_cs0);
  float k = linearR(tk, u_cs1);
  vec3 c = m * k * vcol() * _Color.rgb * (_Multiply > 0.0 ? _Multiply : 1.0) * tm.a;
  gl_FragColor = vec4(c, clamp(max(c.r, max(c.g, c.b)) * v_color.a, 0.0, 1.0));
}`;
  }
  if (mode === 'matcap') return base + `
void main(){
  vec4 tm = mainTex(v_uv);
  vec4 tc = maskTex(v_uv);
  vec3 m = toLin(tm.rgb, u_cs0);
  vec3 mc = toLin(tc.rgb, u_cs1);
  vec3 c = m * mc * vcol() * _Main_Color.rgb * _Main_Color.a * _Multiply;
  gl_FragColor = vec4(c, clamp(tm.a * tc.a * v_color.a, 0.0, 1.0));
}`;
  return base + `
void main(){ gl_FragColor = vec4(toLin(mainTex(v_uv).rgb, u_cs0) * vcol() * _Color.rgb, v_color.a); }`;
}

// ---------------------------------------------------------------------------
export class OfficialLobbyFX {
  constructor(gl) {
    this.gl = gl;
    this.post = new HDRPost(gl);
    this.programs = new Map();
    this.textures = new Map();
    this.meshes = new Map();
    this.vertexBuf = gl.createBuffer();
    this.indexBuf = gl.createBuffer();
    this.maxQuads = 2048;
    this.vertices = new Float32Array(this.maxQuads * 6 * 16);
    this.scene = null;
    this.white = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.white);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  _getProgram(mode) {
    if (this.programs.has(mode)) return this.programs.get(mode);
    const gl = this.gl;
    const compile = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(`FX ${mode} shader: ` + gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT_FX));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fragmentFor(mode)));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(`FX ${mode} link: ` + gl.getProgramInfoLog(p));
    const prog = { program: p, mode,
      a_pos: gl.getAttribLocation(p, 'a_pos'), a_uv: gl.getAttribLocation(p, 'a_uv'),
      a_color: gl.getAttribLocation(p, 'a_color'), a_cd0: gl.getAttribLocation(p, 'a_cd0'), a_cd1: gl.getAttribLocation(p, 'a_cd1'),
      u: {} };
    for (const n of ['u_mvp', 'u_tex0', 'u_tex1', 'u_tex2', 'u_st0', 'u_st1', 'u_st2', 'u_cs0', 'u_cs1', 'u_cs2', 'u_time'])
      prog.u[n] = gl.getUniformLocation(p, n);
    for (const n of unique([...COLOR_U, ...FLOAT_U])) {
      const loc = gl.getUniformLocation(p, n);
      if (loc !== null) prog.u[n] = loc;
    }
    this.programs.set(mode, prog);
    return prog;
  }

  async _texture(file, wrapU = 0, wrapV = 0, signal) {
    const key = file + '|' + wrapU + '|' + wrapV;
    if (this.textures.has(key)) return this.textures.get(key);
    const promise = (async () => {
      const img = new Image();
      img.decoding = 'async';
      img.src = officialAsset('tex', file);
      if (signal) signal.addEventListener('abort', () => img.removeAttribute('src'), {once: true});
      await img.decode();
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      const oldFlip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, oldFlip);
      const pot = (img.naturalWidth & (img.naturalWidth - 1)) === 0 && (img.naturalHeight & (img.naturalHeight - 1)) === 0;
      const canRepeat = this.post.isWebGL2 || pot;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapU === 0 && canRepeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapV === 0 && canRepeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.bindTexture(gl.TEXTURE_2D, null);
      return tex;
    })();
    this.textures.set(key, promise);
    promise.catch(()=>this.textures.delete(key));
    return promise;
  }

  async _mesh(file, signal) {
    if (this.meshes.has(file)) return this.meshes.get(file);
    const promise = (async () => {
      const r = await fetch(officialAsset('mesh', file), {signal});
      if (!r.ok) throw Error('FX mesh ' + file + ': ' + r.status);
      const m = await r.json();
      const gl = this.gl;
      const pos = new Float32Array(m.pos), uv = new Float32Array(m.uv), idx = new Uint16Array(m.idx);
      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
      let minX = 1e30, minY = 1e30, maxX = -1e30, maxY = -1e30;
      for (let i = 0; i < pos.length; i += 3) {
        minX = Math.min(minX, pos[i]); maxX = Math.max(maxX, pos[i]);
        minY = Math.min(minY, pos[i + 1]); maxY = Math.max(maxY, pos[i + 1]);
      }
      const out = {file, name: m.name, pos, uv, idx, ibo, indexCount: idx.length, vCount: pos.length / 3,
        radius: Math.max(0.01, Math.hypot(maxX - minX, maxY - minY) * 0.5)};
      return out;
    })();
    this.meshes.set(file, promise);
    promise.catch(()=>this.meshes.delete(file));
    return promise;
  }

  _resolveMaterial(mat, mode) {
    const slots = SLOTS[mode] || SLOTS.alpha;
    const allFiles = Object.values(mat.tex || {});
    const infos = slots.map((slot, i) => {
      let v = mat.tex?.[slot];
      if (!v && i === 0 && slots.length === 1) v = allFiles[0];
      let st = v && Array.isArray(v.scale) && Math.abs(v.scale[0] ?? 0) + Math.abs(v.scale[1] ?? 0) > 0
        ? [v.scale[0], v.scale[1], v.offset?.[0] || 0, v.offset?.[1] || 0] : [1, 1, 0, 0];
      return v ? {key: v.file + '|' + (v.wrap?.[0] || 0) + '|' + (v.wrap?.[1] || 0),
        file: v.file, wrap: v.wrap || [0, 0], cs: v.cs ? 1 : 0, st} : null;
    });
    // Only these passes use named Blend properties. Fixed DSFX passes
    // often serialize unused One/Zero defaults which must not override them.
    let blend=BLEND[mode]||BLEND.alpha;
    if(mat.shader.endsWith('_Distort_1a')||mat.shader==='FX/General Unlit VertexColor'){
      const factors={0:'ZERO',1:'ONE',5:'SRC_ALPHA',10:'ONE_MINUS_SRC_ALPHA'};
      const src=factors[mat.floats?._SrcBlend],dst=factors[mat.floats?._DstBlend];
      if(src && dst)blend=[src,dst];
    }
    return {mode, info: infos, mat, blend};
  }

  _neededTextures(scene) {
    const set = new Set();
    for (const list of [scene.emitters, scene.staticMeshes])
      for (const n of list)
        for (const mat of n.mats)
          for (const t of mat.info) if (t) set.add(t);
    return [...set];
  }

  async prepare(item, main, signal) {
    if(!item)return null;
    // Airi0 differs only in export bounds/hash and FX_Light_01 blend mode.
    // It has no prefab of its own. Use the matching Airi rig, never a list index.
    const sourceId=item.id==='Airi0_home'?'Airi_home':item.id;
    const path='official/lobby/'+sourceId+'.json';
    if(item.effect && item.effect.replace(/^\.?\//,'')!==path)
      throw Error('大厅特效索引不匹配：'+item.id);
    const r = await fetch(new URL(path,FX_MODULE_DIR), {signal});
    if (!r.ok) throw Error('官方特效定义未能载入：' + item.id + ' (' + r.status + ')');
    let data;
    try {
      // Python wrote several unused _CameraFadeParams values as Infinity.
      data = JSON.parse((await r.text()).replace(/\b-?Infinity\b/g, '1e30').replace(/\bNaN\b/g, '0'));
    } catch (e) {
      signal.throwIfAborted();
      throw Error('官方特效 JSON 无法解析：' + item.id + ' — ' + e.message);
    }
    signal.throwIfAborted();
    if(data.id!==sourceId)throw Error('特效文件与当前大厅不匹配：'+item.id+' / '+data.id);
    const scene = {
      id: item.id, sourceId, data, main, emitters: [], staticMeshes: [], profile: compileVolumes(data),
      time: 0, gl: this.gl, errors: []
    };
    // The official volumes do not serialize the camera's global bloom override.
    // The index's measured highlight ratio supplies that missing global scalar:
    // bright, already-hot plates get a restrained bloom so their artwork stays
    // readable, while dark scenes get the full HDR glow.
    const hot = item.look?.hot;
    if (Number.isFinite(hot)) scene.profile.bloomStrength = clamp(0.76 - 0.95 * hot, 0.25, 0.62);
    this._compileScene(scene);
    // Load images + geometry used by this lobby. Textures stay cached in GPU memory,
    // just like the Spine atlas cache only keeps the current skeleton.
    const needed = this._neededTextures(scene);
    const texJobs = needed.map(t => this._texture(t.file, t.wrap[0], t.wrap[1])
      .then(tex => { t.tex = tex; t.failed = false; })
      .catch(e => { signal.throwIfAborted(); t.tex = this.white; t.failed = true; scene.errors.push('贴图 ' + t.file + '：' + e.message); }));
    const meshJobs = [];
    const meshFiles = new Set();
    for (const e of scene.emitters) if (e.meshFile) meshFiles.add(e.meshFile);
    for (const n of scene.staticMeshes) if (n.meshFile) meshFiles.add(n.meshFile);
    for (const file of meshFiles) meshJobs.push(this._mesh(file).then(m => {
      for (const e of scene.emitters) if (e.meshFile === file) e.mesh = m;
      for (const n of scene.staticMeshes) if (n.meshFile === file) n.mesh = m;
    }).catch(err => { signal.throwIfAborted(); scene.errors.push('网格 ' + file + '：' + err.message); }));
    await Promise.all([...texJobs, ...meshJobs]);
    signal.throwIfAborted();
    if(scene.errors.length)throw Error(item.id+' 特效加载失败：'+[...new Set(scene.errors)].join('；'));
    for(const node of [...scene.emitters,...scene.staticMeshes]){
      if(node.boneName&&!main.skeleton.findBone(node.boneName))
        throw Error(item.id+' 缺少特效挂点：'+node.boneName);
    }
    scene.drawOrder=this._drawOrder(scene);
    this._prewarm(scene);
    return scene;
  }

  _compileScene(scene) {
    const d = scene.data;
    let emitterIndex = 0;
    for (const p of d.particles || []) {
      const r = p.renderer || {};
      if (!p.activeInHierarchy || !r.enabled || !p.ps || !(r.materials?.length)) continue;
      if (p.ps.playOnAwake === false) continue; // Timeline-only flashes in this pack.
      const ps = p.ps;
      if (r.renderMode === 5) continue; // ParticleSystemRenderMode.None
      if (!ps.emission?.enabled && !(ps.emission?.bursts?.length)) continue;
      const mode = SHADER_MODES.get(r.materials[0].shader) || (r.renderMode === 4 ? 'alpha' : 'additive');
      const chain = composeChain(p.transforms);
      // BoneFollower transforms are in Unity units. Root UI transforms are
      // already in pixels relative to the centre of the 1920-high backplate.
      // In Local mode size/speed use only the leaf scale, not its 0.01 parent.
      const shape = normalizeShape(ps.shape);
      const leaf=p.transforms?.at(-1)?.scale??[1,1,1];
      const unitScale=p.boneFollower || ps.scalingMode===1 ? 100 : 1;
      const scale=ps.scalingMode===1 ? leaf : ps.scalingMode===2 ? [1,1,1] : chain.sc;
      const simScaleBase=unitScale*Math.max(1e-5,Math.abs(scale[0]),Math.abs(scale[1]));
      const simScale=simScaleBase;
      // Unity's second material is for Trails, not a second billboard pass.
      const mats=[this._resolveMaterial(r.materials[0],mode)];
      const dur = Math.max(0.01, Number(ps.dur) || 1);
      const events = [];

      for (const b of ps.emission?.bursts || []) {
        const t0 = Math.max(0, Number(b.time) || 0);
        const itv = Math.max(0.001, Number(b.interval) || 0.01);
        const cycles = Number(b.cycles) || 0;
        const count = {spec: b.count, prob: b.prob === undefined ? 1 : Number(b.prob)};
        let k = 0;
        if (cycles === 0) {
          for (let t = t0; t < dur - 1e-6 && k < 5000; t += itv, k++) events.push({t, ...count});
        } else {
          for (let c = 0; c < cycles; c++, k++) { const t = t0 + c * itv; if (t < dur - 1e-6) events.push({t, ...count}); }
        }

      }
      events.sort((a, b) => a.t - b.t);
      const seed = hashString(scene.id + '|' + emitterIndex + '|' + p.name);
      const em = {
        kind: 'particle', index: emitterIndex++, name: p.name, path: p.path || '', ps, shape, chain, simScale, simScaleBase,
        renderer: r, mats, renderMode: r.renderMode || 0, order: Number(r.order) || 0,
        boneName: p.boneFollower?.boneName || null, bone: null,
        meshFile: r.renderMode === 4 ? r.mesh : null, mesh: null,
        dur, events, loop: ps.loop!==false, scale, unitScale,
        pivot:r.pivot||[0,0,0], delay:Math.max(0,evalSpec(ps.delay,0.5)),
        follow:p.boneFollower,
        rawLoop: !!ps.loop, prewarm: !!ps.prewarm && ps.loop !== false,
        rate: ps.emission?.enabled ? Math.max(0, specMean(ps.emission.rate)) : 0,
        rng: makeRng(seed), emitCarry: 0, clock: 0,
        particles: [], drawIndex: emitterIndex, time: 0
      };
      if(ps.emission?.rate?.mode===3)em.rate=Math.max(0,evalSpec(ps.emission.rate,em.rng()));
      scene.emitters.push(em);
    }
    // Non-particle FX meshes: full-screen/object quads and the occasional
    // static water mesh. They use the same material compiler as particles.
    for (const n of d.fxMeshes || []) {
      if (!n.activeInHierarchy || n.enabled === false || !(n.materials?.length)) continue;
      const chain = composeChain(n.transforms);
      const mats = n.materials.map(m => this._resolveMaterial(m, SHADER_MODES.get(m.shader) || 'additive'));
      scene.staticMeshes.push({
        kind: 'mesh', name: n.name, materialList: n.materials, mats, chain,
        meshFile: n.mesh || null, mesh: null, boneName: n.boneFollower?.boneName || null, bone: null,
        order: Number(n.order) || 0, drawIndex: emitterIndex++, source: 'mesh'
      });
    }
    // Active sprite renderers are mostly alpha-zero glow placeholders. Keep
    // any visible ones as colour-only quads when they carry material data.
    for (const n of d.fxSprites || []) {
      if (!n.activeInHierarchy || n.enabled === false || !(n.materials?.length)) continue;
      const col = n.color || [1, 1, 1, 1];
      if ((col[3] ?? 1) <= 0.001) continue;
      const chain = composeChain(n.transforms);
      const mats = n.materials.map(m => this._resolveMaterial(m, SHADER_MODES.get(m.shader) || 'spritedefault'));
      scene.staticMeshes.push({
        kind: 'sprite', name: n.name, mats, chain, meshFile: null, mesh: null,
        boneName: n.boneFollower?.boneName || null, bone: null, order: Number(n.order) || 0,
        drawIndex: emitterIndex++, source: 'sprite', color: col, flipX: !!n.flipX, flipY: !!n.flipY
      });
    }
    scene.emitters.sort((a, b) => a.order - b.order || a.drawIndex - b.drawIndex);
    scene.staticMeshes.sort((a, b) => a.order - b.order || a.drawIndex - b.drawIndex);
  }


  _prewarm(scene) {
    for (const em of scene.emitters) {
      // Prime timed bursts at t=0 for every emitter, then advance prewarmed
      // looping systems by one authored cycle.
      if(!em.delay)this._primeEmitter(scene, em);
      if (!em.prewarm) continue;
      const steps = Math.min(1200, Math.max(1, Math.ceil(em.dur * 24)));
      const dt = em.dur / steps;
      for (let i = 0; i < steps; i++) this._stepEmitter(em, dt, scene);
    }
  }

  _primeEmitter(scene, em) {
    this._emitAt(em, 0, scene);
  }

  _spawn(em, scene) {
    if (em.particles.length >= (em.ps.maxP || 1000)) return;
    const ps = em.ps, rng = em.rng;
    const phase=em.clock%em.dur/em.dur;
    const rLife = rng(), rSpeed = rng(), rSize = rng(), rRot = rng(), rCol = rng();
    const life = Math.max(0.025, evalSpec(ps.life, rLife, phase));
    const size = evalSpec(ps.size, rSize, phase);
    const sizeY = ps.size3D ? evalSpec(ps.sizeY || ps.size, rng(), 0) : size;
    const sizeZ = ps.size3D ? evalSpec(ps.sizeZ || ps.size, rng(), 0) : size;
    const speed = evalSpec(ps.speed, rSpeed, phase);
    const shapeSample = sampleShape(em.shape, rng);
    const rvRot = rng(), rvVel = rng(), rvSize = rng(), rvColor = rng(), rvUV = rng(), rvCd = rng();
    const p = {
      age: 0, life, pos: shapeSample.p.slice(),
      vel: [shapeSample.d[0] * speed, shapeSample.d[1] * speed, shapeSample.d[2] * speed],
      size, sizeY, sizeZ, rotZ: evalSpec(ps.rot, rRot, phase),
      rotX: ps.rotX ? evalSpec(ps.rotX, rng(), 0) : 0, rotY: ps.rotY ? evalSpec(ps.rotY, rng(), 0) : 0,
      startColor: startColorAt(ps.startColor, rCol), colorRand: rvColor,
      sizeRand: rvSize, rotRand: rvRot, velRand: rvVel, uvRand: rvUV, cdRand: rvCd,
      startFrame: ps.uv ? evalSpec(ps.uv.startFrame, rng(), 0) : 0
    };
    if (em.shape.enabled && p.pos.some(v => !Number.isFinite(v))) p.pos = [0, 0, 0];
    em.particles.push(p);
  }

  _emitAt(em, time, scene) {
    // All timed bursts at this instant (time=0 may have several layers).
    for (const ev of em.events) {
      if (Math.abs(ev.t - time) > 1e-7) continue;
      if (ev.prob < 0.999 && em.rng() > ev.prob) continue;
      const n = Math.max(0, Math.round(evalSpec(ev.spec, em.rng(), 0)));
      for (let i = 0; i < n; i++) this._spawn(em, scene);
    }
  }

  _stepEmitter(em, dt, scene) {
    const ps = em.ps;
    if(em.delay>0){
      const wait=Math.min(em.delay,dt);
      em.delay-=wait;dt-=wait;
      if(em.delay>0)return;
      this._primeEmitter(scene,em);
      if(dt<=0)return;
    }
    const oldClock=em.clock;
    // Advance and age live particles.
    const grav = evalSpec(ps.gravity, 0.5, 0) * -9.81;
    const vel = ps.vel;
    for (let i = em.particles.length - 1; i >= 0; i--) {
      const p = em.particles[i];
      p.age += dt;
      if (p.age >= p.life) { em.particles[i] = em.particles[em.particles.length - 1]; em.particles.pop(); continue; }
      const t = Math.min(1, p.age / p.life);
      // Gravity + initial velocity.
      p.vel[1] += grav * dt;
      p.pos[0] += p.vel[0] * dt; p.pos[1] += p.vel[1] * dt; p.pos[2] += p.vel[2] * dt;
      if (vel) {
        const vx = evalSpec(vel.x, p.velRand, t), vy = evalSpec(vel.y, p.velRand, t), vz = evalSpec(vel.z, p.velRand, t);
        p.pos[0] += vx * dt; p.pos[1] += vy * dt; p.pos[2] += vz * dt;
        const ox = evalSpec(vel.orbX, p.velRand, t) * dt, oy = evalSpec(vel.orbY, p.velRand, t) * dt, oz = evalSpec(vel.orbZ, p.velRand, t) * dt;
        if (Math.abs(ox) + Math.abs(oy) + Math.abs(oz) > 1e-8) {
          if (Math.abs(ox) > 1e-8) { const c = Math.cos(ox), s = Math.sin(ox); const y = p.pos[1] * c - p.pos[2] * s, z = p.pos[1] * s + p.pos[2] * c; p.pos[1] = y; p.pos[2] = z; const vy = p.vel[1] * c - p.vel[2] * s, vz = p.vel[1] * s + p.vel[2] * c; p.vel[1] = vy; p.vel[2] = vz; }
          if (Math.abs(oy) > 1e-8) { const c = Math.cos(oy), s = Math.sin(oy); const x = p.pos[0] * c + p.pos[2] * s, z = -p.pos[0] * s + p.pos[2] * c; p.pos[0] = x; p.pos[2] = z; }
          if (Math.abs(oz) > 1e-8) { const c = Math.cos(oz), s = Math.sin(oz); const x = p.pos[0] * c - p.pos[1] * s, y = p.pos[0] * s + p.pos[1] * c; p.pos[0] = x; p.pos[1] = y; }
        }
        const radial = evalSpec(vel.radial, p.velRand, t);
        if (Math.abs(radial) > 1e-8) {
          const rr = Math.hypot(p.pos[0], p.pos[1]) || 1;
          p.pos[0] += radial * (p.pos[0] / rr) * dt; p.pos[1] += radial * (p.pos[1] / rr) * dt;
        }
      }
      if (ps.rotOverLife) {
        const rz = evalSpec(ps.rotOverLife.z, p.rotRand, t);
        if (Number.isFinite(rz)) p.rotZ += rz * dt;
        if (ps.rotOverLife.x) { const rx = evalSpec(ps.rotOverLife.x, p.rotRand, t); if (Number.isFinite(rx)) p.rotX += rx * dt; }
        if (ps.rotOverLife.y) { const ry = evalSpec(ps.rotOverLife.y, p.rotRand, t); if (Number.isFinite(ry)) p.rotY += ry * dt; }
      }
      // Pivot support (particle renderer offset applied at draw time).
    }
    // A one-shot stops emitting at duration, but already-live particles finish.
    if(!em.loop){
      dt=Math.min(dt,Math.max(0,em.dur-oldClock));
      if(dt<=0)return;
    }
    const dur = em.dur;
    const nextClock = oldClock + dt;
    em.clock = nextClock;
    // Burst events in (oldClock, nextClock], including wrapped cycles.
    const c0 = Math.floor(oldClock / dur + 1e-9), c1 = Math.floor(nextClock / dur + 1e-9);
    for (let c = c0; c <= c1 && (em.loop || c===0); c++) {
      for (const ev of em.events) {
        const gt = c * dur + ev.t;
        if (gt > oldClock + 1e-7 && gt <= nextClock + 1e-7) {
          if (ev.prob < 0.999 && em.rng() > ev.prob) continue;
          const n = Math.max(0, Math.round(evalSpec(ev.spec, em.rng(), 0)));
          for (let k = 0; k < n; k++) this._spawn(em, scene);
        }
      }
    }
    if (em.rate > 0) {
      em.emitCarry += em.rate * dt;
      while (em.emitCarry >= 1) { em.emitCarry -= 1; this._spawn(em, scene); }
    }
  }

  _tick(scene, dt) {
    if (dt <= 0) return;
    scene.time += dt;
    for (const em of scene.emitters) this._stepEmitter(em, dt, scene);
  }

  _emitterOrigin(em,skeleton) {
    const bone=em.boneName?skeleton.findBone(em.boneName):null;
    const [x,y]=em.chain.pos;
    if(!bone)return {ox:x,oy:y+960,bone:null};
    // BoneFollower.followScale=false: preserve the animated direction, not
    // the squash/stretch of the character (nor the shear of its parent).
    const norm=Math.hypot(bone.a,bone.c)||1;
    const a=bone.a/norm,c=bone.c/norm;
    const basis=em.follow?.followScale?bone:em.follow?.followRot===false?
      {a:1,b:0,c:0,d:1}:{a,b:-c,c,d:a};
    return {ox:bone.worldX+100*(basis.a*x+basis.b*y),
      oy:bone.worldY+100*(basis.c*x+basis.d*y),bone:basis};
  }

  _projectVec(em,src,bone,out) {
    const s=em.scale;
    const v=qrot(em.chain.q,[src[0]*s[0],src[1]*s[1],src[2]*s[2]]);
    out[0]=(bone?bone.a*v[0]+bone.b*v[1]:v[0])*em.unitScale;
    out[1]=(bone?bone.c*v[0]+bone.d*v[1]:v[1])*em.unitScale;
    return out;
  }

  _particleColor(em, p, t) {
    const ov = colorOverLifeAt(em.ps.colorOverLife, t, p.colorRand);
    return [p.startColor[0] * ov[0], p.startColor[1] * ov[1], p.startColor[2] * ov[2], clamp(p.startColor[3] * ov[3], 0, 1)];
  }
  _particleCustom(em, p, t) {
    const cd = em.ps.customData;
    if (!cd) return null;
    const out = new Float32Array(8);
    for (let i = 0; i < 4; i++) {
      out[i] = evalSpec(cd.vec0?.[i], fract(p.cdRand + i * 0.1731), t);
      out[i + 4] = evalSpec(cd.vec1?.[i], fract(p.cdRand * 1.37 + i * 0.2317), t);
    }
    return out;
  }
  _uvRect(em, p, t, out) {
    const uv = em.ps.uv;
    if (!uv || !(uv.tilesX > 0) || !(uv.tilesY > 0) || uv.tilesX * uv.tilesY <= 1) return out;
    const tx = Math.max(1, uv.tilesX | 0), ty = Math.max(1, uv.tilesY | 0);
    const count = tx * ty;
    let v = evalSpec(uv.frame, p.uvRand, t) * (uv.cycles === undefined ? 1 : uv.cycles) + p.startFrame;
    if (!Number.isFinite(v)) v = p.startFrame;
    v = fract(v);
    const idx = Math.min(count - 1, Math.floor(v * count));
    const col = idx % tx, row = Math.floor(idx / tx);
    out.u0 = col / tx; out.v0 = 1 - (row + 1) / ty; out.du = 1 / tx; out.dv = 1 / ty;
    return out;
  }

  _drawOrder(scene) {
    // Both lists are ordered by renderer order. Interleave them by order while
    // retaining stable authored order inside each list.
    const list = [];
    let i = 0, j = 0;
    while (i < scene.staticMeshes.length || j < scene.emitters.length) {
      const m = scene.staticMeshes[i], e = scene.emitters[j];
      if (m && (!e || m.order <= e.order)) { list.push(m); i++; } else { list.push(e); j++; }
    }
    return list;
  }

  _drawEmitter(scene, em, skeleton, mvp, time) {
    if (em.renderMode === 4 && em.mesh) return this._drawMeshEmitter(scene, em, skeleton, mvp, time);
    if (em.renderMode === 4 && !em.mesh) return; // declared mesh missing
    const {ox,oy,bone}=this._emitterOrigin(em,skeleton);
    const tmp = [0, 0], tmpV = [0, 0];
    for (const mat of em.mats) {
      const n = em.particles.length;
      if (!n) continue;
      if (n * 6 > this.maxQuads * 6) this._ensureCapacity(n);
      const arr = this.vertices;
      let vp = 0;
      const corners = [-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5];
      for (const p of em.particles) {
        const t = Math.min(1, p.age / p.life);
        const size = p.size * evalSpec(em.ps.sizeOverLife?.x || {mode: 0, v: 1}, p.sizeRand, t);
        const sol=em.ps.sizeOverLife;
        const sizeY=p.sizeY*(sol ? evalSpec(sol.sep&&sol.y?sol.y:sol.x,p.sizeRand,t) : 1);
        const sx = size * em.simScale, sy = sizeY * em.simScale;
        if (!Number.isFinite(sx + sy)) continue;
        this._projectVec(em, p.pos, bone, tmp);
        const cx = ox + tmp[0], cy = oy + tmp[1];
        let w = Math.abs(sx), h = Math.abs(sy), ang = p.rotZ;
        if (em.renderMode === 1) {
          // Stretch billboard: align the major axis to projected velocity.
          const vv = [p.vel[0], p.vel[1], p.vel[2]];
          this._projectVec(em, vv, bone, tmpV);
          if (Math.hypot(tmpV[0], tmpV[1]) > 1e-4) ang = Math.atan2(tmpV[1], tmpV[0]);
          const len = em.renderer.lenScale === undefined ? 2 : em.renderer.lenScale;
          w = Math.abs(sx * len) + Math.abs(em.renderer.velScale||0)*Math.hypot(tmpV[0],tmpV[1]);
          h = Math.abs(sy);
        }
        const c = this._particleColor(em, p, t);
        const cd = this._particleCustom(em, p, t);
        const c0 = cd ? cd[0] : 0, c1 = cd ? cd[1] : 0, c2 = cd ? cd[2] : 0, c3 = cd ? cd[3] : 0;
        const d0 = cd ? cd[4] : 0, d1 = cd ? cd[5] : 0, d2 = cd ? cd[6] : 0, d3 = cd ? cd[7] : 0;
        const uvr = this._uvRect(em, p, t, {u0: 0, v0: 0, du: 1, dv: 1});
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let k = 0; k < 6; k++) {
          const u = corners[k * 2], v = corners[k * 2 + 1];
          const lx = (u+em.pivot[0])*w, ly = (v+em.pivot[1])*h;
          arr[vp++] = cx + lx * ca - ly * sa; arr[vp++] = cy + lx * sa + ly * ca;
          arr[vp++] = uvr.u0 + (u + 0.5) * uvr.du; arr[vp++] = uvr.v0 + (v + 0.5) * uvr.dv;
          arr[vp++] = c[0]; arr[vp++] = c[1]; arr[vp++] = c[2]; arr[vp++] = c[3];
          arr[vp++] = c0; arr[vp++] = c1; arr[vp++] = c2; arr[vp++] = c3;
          arr[vp++] = d0; arr[vp++] = d1; arr[vp++] = d2; arr[vp++] = d3;
        }
      }
      this._indexedDraw = 0;
      if (vp > 0) this._drawVertexArray(mat, vp / 16, tmp => {
        const gl = this.gl;
        gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, vp), gl.DYNAMIC_DRAW);
      }, mvp, time);
    }
  }

  _drawMeshEmitter(scene, em, skeleton, mvp, time) {
    const mesh=em.mesh,ps=em.ps;
    const {ox,oy,bone}=this._emitterOrigin(em,skeleton);
    // Get (or build) enough vertex storage for every particle x mesh vertex.
    const maxVerts = Math.max(1, em.particles.length * mesh.vCount);
    const need = maxVerts * 16;
    if (this.vertices.length < need) this.vertices = new Float32Array(Math.ceil(need * 1.25));
    const arr = this.vertices;
    const tmp = [0, 0];
    for (const mat of em.mats) {
      let vp = 0, vcount = 0;
      for (const p of em.particles) {
        const t = Math.min(1, p.age / p.life);
        const sizeMul = evalSpec(ps.sizeOverLife?.x || {mode: 0, v: 1}, p.sizeRand, t);
        // Mesh vertices stay in particle-local units here; _projectVec applies
        // the shared emitter unit scale once, together with the particle offset.
        const sol=ps.sizeOverLife;
        const sx=p.size*sizeMul;
        const sy=p.sizeY*(sol?.sep&&sol.y?evalSpec(sol.y,p.sizeRand,t):sizeMul);
        const sz=p.sizeZ*(sol?.sep&&sol.z?evalSpec(sol.z,p.sizeRand,t):sizeMul);
        if (!(Math.abs(sx) + Math.abs(sy) > 1e-5)) continue;
        const qp = (p.rotX || p.rotY) ? eulerQuat(p.rotX || 0, p.rotY || 0, p.rotZ || 0) : [0, 0, Math.sin(p.rotZ / 2), Math.cos(p.rotZ / 2)];
        const c = this._particleColor(em, p, t);
        const cd = this._particleCustom(em, p, t);
        const c0 = cd ? cd[0] : 0, c1 = cd ? cd[1] : 0, c2 = cd ? cd[2] : 0, c3 = cd ? cd[3] : 0;
        const d0 = cd ? cd[4] : 0, d1 = cd ? cd[5] : 0, d2 = cd ? cd[6] : 0, d3 = cd ? cd[7] : 0;
        const uvr = this._uvRect(em, p, t, {u0: 0, v0: 0, du: 1, dv: 1});
        for (let i = 0; i < mesh.vCount; i++) {
          const pv = qrot(qp, [(mesh.pos[i * 3]+em.pivot[0]) * sx, (mesh.pos[i * 3 + 1]+em.pivot[1]) * sy, (mesh.pos[i * 3 + 2]+em.pivot[2]) * sz]);
          const rv = [pv[0] + p.pos[0], pv[1] + p.pos[1], pv[2] + p.pos[2]];
          this._projectVec(em, rv, bone, tmp);
          arr[vp++] = ox + tmp[0]; arr[vp++] = oy + tmp[1];
          arr[vp++] = uvr.u0 + mesh.uv[i * 2] * uvr.du; arr[vp++] = uvr.v0 + mesh.uv[i * 2 + 1] * uvr.dv;
          arr[vp++] = c[0]; arr[vp++] = c[1]; arr[vp++] = c[2]; arr[vp++] = c[3];
          arr[vp++] = c0; arr[vp++] = c1; arr[vp++] = c2; arr[vp++] = c3;
          arr[vp++] = d0; arr[vp++] = d1; arr[vp++] = d2; arr[vp++] = d3;
        }
        vcount++;
      }
      if (!vcount) continue;
      const indices = new Uint16Array(vcount * mesh.indexCount);
      for (let p = 0; p < vcount; p++) {
        const base = p * mesh.vCount;
        for (let k = 0; k < mesh.indexCount; k++) indices[p * mesh.indexCount + k] = base + mesh.idx[k];
      }
      this._indexedDraw = vcount * mesh.indexCount;
      this._drawVertexArray(mat, vp / 16, () => {
        const gl = this.gl;
        gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, vp), gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuf);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.DYNAMIC_DRAW);
      }, mvp, time);
      this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, null);
      this._indexedDraw = 0;
    }
  }

  _drawVertexArray(mat, count, upload, mvp, time) {
    if (!count) return;
    const gl = this.gl, prog = this._getProgram(mat.mode), u = prog.u;
    gl.useProgram(prog.program);
    gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.depthMask(false);
    gl.blendFunc(gl[mat.blend[0]], gl[mat.blend[1]]);
    gl.uniformMatrix4fv(u.u_mvp, false, mvp);
    gl.uniform1f(u.u_time, time);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mat.info[0]?.tex || this.white);
    gl.uniform1i(u.u_tex0, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mat.info[1]?.tex || this.white);
    gl.uniform1i(u.u_tex1, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, mat.info[2]?.tex || this.white);
    gl.uniform1i(u.u_tex2, 2);
    for (let i = 0; i < 3; i++) {
      const info = mat.info[i];
      gl.uniform4fv(u['u_st' + i], info ? info.st : [1, 1, 0, 0]);
      gl.uniform1f(u['u_cs' + i], info ? info.cs : 0);
    }
    const f = mat.mat.floats || {}, cols = mat.mat.colors || {};
    for (let i = 0; i < FLOAT_U.length; i++) {
      const n = FLOAT_U[i]; if (u[n] === undefined || u[n] === null) continue;
      const val = f[n] !== undefined ? Number(f[n]) : (U_DEFAULTS[n] ?? 0);
      gl.uniform1f(u[n], Number.isFinite(val) ? val : 0);
    }
    for (let i = 0; i < COLOR_U.length; i++) {
      const n = COLOR_U[i]; if (u[n] === undefined || u[n] === null) continue;
      const val = cols[n] || COLOR_DEFAULTS[n] || [1, 1, 1, 1];
      gl.uniform4f(u[n], Number(val[0]) || 0, Number(val[1]) || 0, Number(val[2]) || 0, Number(val[3]) || 0);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuf);
    upload(this.vertexBuf);
    const stride = 64;
    gl.enableVertexAttribArray(prog.a_pos); gl.vertexAttribPointer(prog.a_pos, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(prog.a_uv); gl.vertexAttribPointer(prog.a_uv, 2, gl.FLOAT, false, stride, 8);
    gl.enableVertexAttribArray(prog.a_color); gl.vertexAttribPointer(prog.a_color, 4, gl.FLOAT, false, stride, 16);
    gl.enableVertexAttribArray(prog.a_cd0); gl.vertexAttribPointer(prog.a_cd0, 4, gl.FLOAT, false, stride, 32);
    gl.enableVertexAttribArray(prog.a_cd1); gl.vertexAttribPointer(prog.a_cd1, 4, gl.FLOAT, false, stride, 48);
    // Mesh paths bind an IBO in upload; their caller already knows the count.
    if (this._indexedDraw) gl.drawElements(gl.TRIANGLES, this._indexedDraw, gl.UNSIGNED_SHORT, 0);
    else gl.drawArrays(gl.TRIANGLES, 0, count);
    gl.disableVertexAttribArray(prog.a_pos); gl.disableVertexAttribArray(prog.a_uv); gl.disableVertexAttribArray(prog.a_color);
    gl.disableVertexAttribArray(prog.a_cd0); gl.disableVertexAttribArray(prog.a_cd1);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  _ensureCapacity(quads) {
    this.maxQuads = Math.max(this.maxQuads, quads * 2);
    this.vertices = new Float32Array(this.maxQuads * 6 * 16);
  }

  _drawStatic(scene, node, skeleton, mvp, time) {
    const gl = this.gl, bone = node.boneName ? skeleton.findBone(node.boneName) : null;
    const chain = node.chain, scaleMul = bone ? 100 : 1;
    const q = chain.q;
    let ox, oy;
    if (bone) { const x = chain.pos[0] * 100, y = chain.pos[1] * 100; ox = bone.worldX + bone.a * x + bone.b * y; oy = bone.worldY + bone.c * x + bone.d * y; }
    else { ox = chain.pos[0]; oy = chain.pos[1]+960; }
    const xf = (lx, ly, lz = 0) => {
      const v = qrot(q, [lx * scaleMul, ly * scaleMul, lz * scaleMul]);
      if (bone) return [ox + bone.a * v[0] + bone.b * v[1], oy + bone.c * v[0] + bone.d * v[1]];
      return [ox + v[0], oy + v[1]];
    };
    const color = node.color || [1, 1, 1, 1];
    if (node.source === 'sprite' || !node.mesh) {
      const sx = Math.abs(chain.sc[0] || 1), sy = Math.abs(chain.sc[1] || 1);
      // A Unity built-in Quad is 1x1 local units; sprite Glow quads use the
      // same transform chain. Their authored scale already provides pixel size.
      const fx = node.source === 'sprite' ? (node.flipX ? -1 : 1) : 1, fy = node.source === 'sprite' ? (node.flipY ? -1 : 1) : 1;
      const corners = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
      const arr = this.vertices; let vp = 0;
      for (const c of corners) {
        const p = xf(c[0] * sx * fx, c[1] * sy * fy);
        arr[vp++] = p[0]; arr[vp++] = p[1]; arr[vp++] = c[0] * fx + 0.5; arr[vp++] = c[1] * fy + 0.5;
        arr[vp++] = color[0]; arr[vp++] = color[1]; arr[vp++] = color[2]; arr[vp++] = color[3];
        arr[vp++] = 0; arr[vp++] = 0; arr[vp++] = 0; arr[vp++] = 0; arr[vp++] = 0; arr[vp++] = 0; arr[vp++] = 0; arr[vp++] = 0;
      }
      for (const mat of node.mats) {
        this._indexedDraw = 0;
        this._drawVertexArray(mat, 6, () => gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, 96), gl.DYNAMIC_DRAW), mvp, time);
      }
      return;
    }
    // Actual static 3D mesh (e.g. Hanako's water surface): draw its geometry
    // with the chain's affine transform. Vertex z/depth is projected out.
    for (const mat of node.mats) {
      const arr = this.vertices; let vp = 0;
      for (let i = 0; i < node.mesh.vCount; i++) {
        const p = xf(node.mesh.pos[i * 3], node.mesh.pos[i * 3 + 1], node.mesh.pos[i * 3 + 2]);
        arr[vp++] = p[0]; arr[vp++] = p[1]; arr[vp++] = node.mesh.uv[i * 2]; arr[vp++] = node.mesh.uv[i * 2 + 1];
        arr[vp++] = 1; arr[vp++] = 1; arr[vp++] = 1; arr[vp++] = 1;
        for (let k = 0; k < 8; k++) arr[vp++] = 0;
      }
      this._indexedDraw = node.mesh.indexCount;
      this._drawVertexArray(mat, node.mesh.vCount, () => {
        gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, vp), gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, node.mesh.ibo);
      }, mvp, time);
      this._indexedDraw = 0;
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
  }

  beginScene(scene, w, h) { this.post.beginScene(w, h); }
  render(scene, mvp, skeleton, dt) {
    const gl = this.gl;
    this.scene = scene;
    this._tick(scene, dt);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.post.linearRT.fbo);
    gl.viewport(0, 0, this.post.linearRT.w, this.post.linearRT.h);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    for (const node of scene.drawOrder) {
      if (node.kind === 'particle') this._drawEmitter(scene, node, skeleton, mvp, scene.time);
      else this._drawStatic(scene, node, skeleton, mvp, scene.time);
    }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
  }
  present(scene) { this.post.present(scene.profile, 1); this.scene = null; }
  releaseScene(scene) {
    if (this.scene === scene) this.scene = null;
    // GPU textures and mesh buffers are shared across lobby switches.
  }
  stats(scene) {
    return scene ? {id: scene.id, emitters: scene.emitters.length,
      particles: scene.emitters.reduce((n, e) => n + e.particles.length, 0),
      meshes: scene.staticMeshes.length, errors: scene.errors.slice()} : null;
  }
}
