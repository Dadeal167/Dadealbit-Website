// Read-only integration of the local memorial_lobby renderer, version 76a11bd6.
// Kept as an ES module so no legacy DOM controls or standalone render loop run here.
// Only shaders, math, effect profiles and renderer classes; no embedded image data.
const ZOOM_STEP = 1.1;
const CHARACTERS = {
  CH0069: {
    id: "CH0069",
    name: "圣园未花（原版）",
    basePath: "CH0069_Mika/",
    skel: "CH0069_home.skel",
    atlas: "CH0069_home.atlas",
    officialFxDir: "official_fx/",
    prefabLabel: "FX_LobbyCH0069",
    trailTexFile: "FX_TEX_Halo_02.png",
    camera: { x: 0, y: 975, height: 1940, coverWidth: 3380, cropBias: 0.0, zoom: ZOOM_STEP },
    haloCamera: { x: 0, y: 1210, height: 1920 },
    bgSplitSlotName: null,
    splitSlotName: "FX_Char_05",
    patRadius: 340,
    // Exact unpacked PPPV_Lobby_CH0069 URP Post-Processing profile
    ppv: {
      ca: 0.09,
      gammaW: 0.0,
      gain: [0.9524, 0.9282, 1.0],
      gainW: 0.0643,
      bloomStrength: 1.0,
      sceneFxLabel: "FX_01 _S_02 · PPV"
    },
    // Exact official Unity Prefab hierarchy under Halo_point (1 Unity unit = 100 Spine units)
    haloPrefab: {
      boneName: "Halo_point",
      rootPos: [3.16, -0.75, 0.0],
      rootQuat: [0.0, 0.0, -0.7236, 0.6902], // -92.7 deg around Z
      halo1: { pos: [0.0, 0.35, 0.0], size: 3.0, mesh: "halo_02", startColor: [1, 1, 1, 1], fudge: 0 },
      halo2: { pos: [0.0, 0.35, 0.0], size: 3.0, mesh: "halo_01", startColor: [1, 1, 1, 1], fudge: -20 },
      halo3: { pos: [0.0, -0.89, 0.0], size: 3.0, mesh: "halo_03", startColor: [1, 1, 1, 1], fudge: -60 },
      trail1: { pos: [0.0, 0.65, -0.25], quat: [-0.6149, 0, 0, 0.7886], size: 7.0, startRotZ: 0.0, rotSpeedZ: 0.1047, row: 0, startColor: [1, 1, 1, 1], fudge: -10 },
      trail2: { pos: [0.0, 0.65, -0.25], quat: [-0.6149, 0, 0, 0.7886], size: 7.0, startRotZ: Math.PI, rotSpeedZ: 0.1047, row: 1, startColor: [1, 1, 1, 1], fudge: -10 },
      particle: { pos: [0.0, 0.14, -0.08], quat: [-0.5840, 0, 0, 0.8117], count: 5, radius: 5.67, sizeMin: 0.4, sizeMax: 0.5, orbZ: -0.05, life: 5.0, rotZ: 2.8187, fudge: -69.64 },
      stars: [
        { pos: [0.0, -1.28, -0.73], quat: [-0.6149, 0, 0, 0.7886], maxP: 3, rate: 2.0, radius: 5.17, sizeMin: 0.8, sizeMax: 1.5, lifeMin: 15.0, lifeMax: 18.0, orbMin: -0.03, orbMax: -0.06, rotZ: 2.0385, fudge: -254.66 }
      ]
    },
    note: "完全按 <code>LobbyCH0069.prefab</code> / <code>FX_LobbyCH0069</code> 原始参数驱动：挂载 <code>Halo_point</code>，偏移 <code>(3.16, -0.75)</code>、旋转 <code>-92.7°</code>；使用官方 3D 网格 <code>halo_01~03</code> 与 <code>halo_trail</code>、<code>FX_TEX_Halo_01/02</code> + <code>FX_TEX_Noise_03</code> 畸变着色器及 Ring Buffer 轨道星粒。"
  },
  CH0294: {
    id: "CH0294",
    name: "圣园未花（泳装）",
    basePath: "CH0294_Mika_Swimsuit/",
    skel: "CH0294_home.skel",
    atlas: "CH0294_home.atlas",
    officialFxDir: "official_fx/",
    prefabLabel: "FX_LobbyCH00294_Halo",
    trailTexFile: "FX_TEX_Halo_02a.png",
    camera: { x: 9, y: 958, height: 1934, coverWidth: 3400, cropBias: 0.33, haloAnchor: [-46, 92] },
    // Measured framing of the character plane, independent of the sky/horizon.
    framing: { angle: 1.24, scale: 0.996, offsetY: 2, idlePhase: 2.24 },
    // Project near/far orbit particles in the lobby camera only.
    // Relative azimuth (radians), orbital parallax, apparent size.
    orbitView: [
      { phase: 0.006, depth: 1.003, size: 1.04 },
      { phase: -0.926, depth: 0.582, size: 0.58 },
      { phase: -1.81, depth: 1.319, size: 0.78, roll: -0.82 }
    ],
    haloCamera: { x: 20, y: 1290, height: 1880 },
    bgSplitSlotName: "R_Wing_2",
    splitSlotName: "FX_light_02",
    patRadius: 340,
    // URP profile values from PPPV_Lobby_CH0294, plus scene-specific display calibration.
    ppv: {
      ca: 0.10,
      gammaW: 0.08810574,
      gain: [0.99115187, 0.98794430, 1.0],
      gainW: 0.0,
      bloomStrength: 1.0,
      // CH0294 has two pairs of overlapping Additive light cards in the atlas.
      night: true,
      lightOpacity: 0.068,
      sceneFxLabel: "Shootingstar · Sea · Boke · PPV"
    },
    // Keep the original prefab transforms in the dedicated halo view.
    haloPrefab: {
      boneName: "Halo",
      rootPos: [1.75, -0.18, 0.0],
      rootQuat: [0.0, 0.0, -0.7236, 0.6902], // -92.7 deg around Z
      halo1: { pos: [0.0, 0.35, 0.0], size: 3.0, mesh: "halo_02", startColor: [0.993, 0.958, 1.0, 1.0], fudge: 0 },
      halo2: { pos: [0.0, 0.35, 0.0], size: 3.0, mesh: "halo_01", startColor: [0.993, 0.958, 1.0, 1.0], fudge: -20 },
      halo3: { pos: [0.0, -0.60, 0.0], size: 2.01, mesh: "halo_03", startColor: [1, 1, 1, 1], fudge: -60 },
      trail1: { pos: [0.0, 0.65, -0.25], quat: [-0.6149, 0, 0, 0.7886], size: 7.0, startRotZ: 0.0, rotSpeedZ: 0.1047, row: 0, startColor: [0.931, 0.929, 1.0, 1.0], fudge: -10 },
      trail2: { pos: [0.0, 0.65, -0.25], quat: [-0.6149, 0, 0, 0.7886], size: 7.0, startRotZ: Math.PI, rotSpeedZ: 0.1047, row: 1, startColor: [0.931, 0.929, 1.0, 1.0], fudge: -10 },
      particle: { phaseOffset: [0.40, -0.42, -0.25, -0.55, -1.12], billboardScale: 1.97,
        pos: [0.0, -1.43, -0.62], quat: [-0.5911, 0, 0, 0.8066], count: 5, radius: 5.67, sizeMin: 0.4, sizeMax: 0.69, orbZ: -0.05, life: 5.0, rotZ: 2.8187, fudge: -69.64 },
      stars: [
        { phaseOffset: [0, -0.53, 0], pos: [0.0, -0.86, -0.59], quat: [-0.5878, 0, 0, 0.8090], maxP: 3, rate: 1.0, radius: 4.12, sizeMin: 0.8, sizeMax: 1.5, lifeMin: 15.0, lifeMax: 18.0, orbMin: -0.03, orbMax: -0.06, rotZ: 2.0385, fudge: -254.66 },
        { pos: [0.0,  2.94,  0.43], quat: [-0.5926, 0, 0, 0.8055], maxP: 3, rate: 1.0, radius: 5.17, sizeMin: 0.8, sizeMax: 1.5, lifeMin: 15.0, lifeMax: 18.0, orbMin: -0.03, orbMax: -0.06, rotZ: 2.0385, fudge: -254.66 }
      ]
    },
    note: "完全按 <code>LobbyCH0294.prefab</code> / <code>FX_LobbyCH00294_Halo</code> 原始参数驱动：挂载 <code>Halo</code> 骨骼，偏移 <code>(1.75, -0.18)</code>、旋转 <code>-92.7°</code>；使用官方粉蓝渐变拖尾贴图 <code>FX_TEX_Halo_02a</code> + <code>FX_TEX_Noise_03</code> 畸变着色器与双层星粒（<code>star_1</code> / <code>star_2</code>）。"
  }
};

// =========================================================================
// Unity Left-Handed 3D Math Helpers (exact match to Unity Transform & ParticleSystem)
// =========================================================================
function quatMul(a, b) {
  const ax = a[0], ay = a[1], az = a[2], aw = a[3];
  const bx = b[0], by = b[1], bz = b[2], bw = b[3];
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz
  ];
}

// Unity Quaternion.Euler(rx, ry, rz) in radians = qY(ry) * qX(rx) * qZ(rz)
function quatFromUnityEulerRad(rx, ry, rz) {
  const qx = [Math.sin(rx * 0.5), 0, 0, Math.cos(rx * 0.5)];
  const qy = [0, Math.sin(ry * 0.5), 0, Math.cos(ry * 0.5)];
  const qz = [0, 0, Math.sin(rz * 0.5), Math.cos(rz * 0.5)];
  return quatMul(quatMul(qy, qx), qz);
}

function quatRotateVec3(q, v) {
  const qx = q[0], qy = q[1], qz = q[2], qw = q[3];
  const vx = v[0], vy = v[1], vz = v[2];
  // t = 2 * cross(q.xyz, v)
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  return [
    vx + qw * tx + (qy * tz - qz * ty),
    vy + qw * ty + (qz * tx - qx * tz),
    vz + qw * tz + (qx * ty - qy * tx)
  ];
}

function evalCurve(pts, t) {
  if (!pts.length) return 1;
  if (t <= pts[0][0]) return pts[0][1];
  if (t >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const t0 = pts[i][0], t1 = pts[i + 1][0];
    if (t >= t0 && t <= t1) {
      const f = (t - t0) / Math.max(1e-6, t1 - t0);
      return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
    }
  }
  return pts[pts.length - 1][1];
}

// Exact Unity ColorOverLifetime curve extracted from halo1/2/3/trail1/2/particle:
// [[0.126, 0.82], [0.489, 0.84], [0.87, 0.82]]
function evalHaloBreath(u) {
  if (u <= 0.126) return 0.82;
  if (u <= 0.489) return 0.82 + 0.02 * ((u - 0.126) / (0.489 - 0.126));
  if (u <= 0.870) return 0.84 - 0.02 * ((u - 0.489) / (0.870 - 0.489));
  return 0.82;
}

// Exact Unity SizeOverLifetime curve extracted from star / star_1 / star_2 (21 keyframes!)
const STAR_SIZE_CURVE = [
  [0.0, 0.0], [0.051, 1.0], [0.105, 0.8057], [0.159, 0.9951], [0.218, 0.8065],
  [0.279, 0.9951], [0.337, 0.8124], [0.386, 1.0], [0.438, 0.8327], [0.505, 0.9951],
  [0.559, 0.8294], [0.623, 0.9951], [0.662, 0.8393], [0.708, 1.0], [0.753, 0.8492],
  [0.793, 1.0], [0.836, 0.8536], [0.877, 1.0], [0.902, 0.8672], [0.941, 1.0],
  [0.968, 0.8462], [1.0, 0.0]
];

// =========================================================================
// Exact Disassembled Official DSFX WebGL Shaders (verified via D3DDisassemble):
//   1. DSFX/FX_SHADER_AlphaBlend_Add  (Blend One OneMinusSrcAlpha)
//   2. DSFX/FX_SHADER_Step_Distort_0  (Blend One OneMinusSrcAlpha + _UV_Add_Use=1)
//   3. DSFX/FX_SHADER_Step_0_MXChar   (Blend SrcAlpha OneMinusSrcAlpha + ge(maskLin, 0.0279))
// =========================================================================
const VS_OFFICIAL_FX = `
  attribute vec2 a_pos;
  attribute vec2 a_uv;
  uniform mat4 u_mvp;
  varying vec2 v_uv;
  void main() {
    v_uv = a_uv;
    gl_Position = u_mvp * vec4(a_pos, 0.0, 1.0);
  }
`;

// 1. DSFX/FX_SHADER_AlphaBlend_Add (exact DXBC: Blend One OneMinusSrcAlpha, premultiplied HDR!)
const FS_HALO_MAT01 = `
  precision mediump float;
  varying vec2 v_uv;
  uniform sampler2D u_tex;
  uniform vec4 u_color;  // Linear RGB gain + alpha
  uniform vec4 u_uvRect; // (u0, v0, uScale, vScale)
  void main() {
    vec2 uv = u_uvRect.xy + v_uv * u_uvRect.zw;
    vec4 tex = texture2D(u_tex, uv);
    float a = clamp(tex.a * u_color.a, 0.0, 1.0);
    // sRGB texture -> Linear -> multiply by official linear _Color (1.498) * breath^2.2
    vec3 lin = pow(max(tex.rgb, vec3(0.0)), vec3(2.2)) * u_color.rgb;
    // Preserve HDR values > 1.0 inside RGBA16F scene buffer for authentic URP Bloom
    vec3 col = pow(min(lin, vec3(1.0)), vec3(1.0 / 2.2)) + max(lin - vec3(1.0), vec3(0.0)) * 0.60;
    // Exact DXBC (Blend One OneMinusSrcAlpha): o.rgb = col * alpha, o.a = saturate(alpha)
    gl_FragColor = vec4(col * a, a);
  }
`;

// 2. DSFX/FX_SHADER_Step_Distort_0 (exact disassembled DXBC!)
//    Official DXBC instructions verified from FX_MAT_Halo_02 / FX_MAT_Halo_02a:
//      v1       = TextureSheet 1x2 UV: (u, rowOffset + v * 0.5)
//      dUv      = (v1.x * 3.0 - time * 0.04, v1.y * -0.5 + 1.05)
//      nLin     = pow(FX_TEX_Noise_03(dUv).rg, 2.2)   // m_ColorSpace = 1 (sRGB -> Linear 0.076..0.369)
//      dist     = nLin * (-1.0, -0.5)                 // _Distortion_Power_X, _Distortion_Power_Y
//      uvAdd    = 0.7 * v1.x                          // _UV_Add_Use = 1, _UV_Add_TilingOffset = (0.7, 0, 0, 0)
//      uvMain   = v1 * (1.3, 1.0) + dist * uvAdd      // _Tex_Main_ST = (1.3, 1.0, 0, 0), wrap = Clamp
const FS_HALO_MAT02 = `
  precision mediump float;
  varying vec2 v_uv;
  uniform sampler2D u_main;
  uniform sampler2D u_distort;
  uniform float u_time;
  uniform float u_rowOffset; // 0.5 for trail1 (top), 0.0 for trail2 (bottom)
  uniform vec4 u_color;      // Linear RGB gain + alpha
  void main() {
    vec2 v1 = vec2(v_uv.x, u_rowOffset + v_uv.y * 0.5);
    vec2 dUv = vec2(v1.x * 3.0 - u_time * 0.04, v1.y * -0.5 + 1.05);
    vec2 nLin = pow(max(texture2D(u_distort, dUv).rg, vec2(0.0)), vec2(2.2));
    vec2 dist = nLin * vec2(-1.0, -0.5);
    float uvAdd = 0.7 * v1.x;
    vec2 uvMain = vec2(v1.x * 1.3 + dist.x * uvAdd, v1.y + dist.y * uvAdd);
    // Official Clamp wrapU/wrapV; keep safely within own row's transparent border (top cloud V:0.584..0.95, bot V:0.114..0.396)
    float vMin = u_rowOffset + 0.002;
    float vMax = u_rowOffset + 0.498;
    vec4 tex = texture2D(u_main, vec2(clamp(uvMain.x, 0.0, 1.0), clamp(uvMain.y, vMin, vMax)));
    float a = clamp(tex.a * u_color.a, 0.0, 1.0);
    vec3 lin = pow(max(tex.rgb, vec3(0.0)), vec3(2.2)) * u_color.rgb;
    vec3 col = pow(min(lin, vec3(1.0)), vec3(1.0 / 2.2)) + max(lin - vec3(1.0), vec3(0.0)) * 0.60;
    gl_FragColor = vec4(col * a, a);
  }
`;

// 3. DSFX/FX_SHADER_Step_0_MXChar (exact disassembled DXBC!)
//    ge r0.x, pow(mask.r, 2.2), CustomData.vector0_0 (0.0279 active -> 1.0 dissolve)
//    No fake aura or white-mix; soft anime glow comes from real URP HDR Bloom!
const FS_HALO_STAR = `
  precision mediump float;
  varying vec2 v_uv;
  uniform sampler2D u_mask;
  uniform vec4 u_color;  // Linear HDR RGB (_Color = 2.1185 * ColorOverLifetime) + alpha
  uniform float u_step;  // Official CustomData.vector0_0 linear step threshold (0.0279 -> 1.0)
  void main() {
    vec2 uv = vec2(v_uv.x * 0.5, v_uv.y * 0.5);
    float maskLin = pow(max(texture2D(u_mask, uv).r, 0.0), 2.2);
    // Exact DXBC hard step with minimal sub-pixel AA edge
    float stepMask = smoothstep(u_step - 0.006, u_step + 0.006, maskLin);
    float a = clamp(stepMask * u_color.a, 0.0, 1.0);
    if (a <= 0.001) discard;
    vec3 lin = u_color.rgb;
    // Retain HDR > 1.0 energy to drive real URP Bloom
    vec3 col = pow(min(lin, vec3(1.0)), vec3(1.0 / 2.2)) + max(lin - vec3(1.0), vec3(0.0)) * 0.50;
    gl_FragColor = vec4(col, a);
  }
`;

// 4. Scene FX accumulate linear radiance with (ONE, ONE); never add to coverage.
// Billboard batches carry color per vertex. The flare mesh instead uses
// a constant attribute so its original position/UV layout stays untouched.
const VS_SCENE_ADD = `
  attribute vec2 a_pos;
  attribute vec2 a_uv;
  attribute vec4 a_color;
  uniform mat4 u_mvp;
  varying vec2 v_uv;
  varying mediump vec4 v_color;
  void main() {
    v_uv = a_uv;
    v_color = a_color;
    gl_Position = u_mvp * vec4(a_pos, 0.0, 1.0);
  }
`;
const FS_SCENE_ADD = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif
  varying vec2 v_uv;
  uniform sampler2D u_tex;
  uniform vec4 u_uvRect;   // (u0, v0, uScale, vScale)
  varying mediump vec4 v_color;
  uniform float u_mode;    // 0 black-background sprite, 1 alpha flare, 2 bokeh atlas
  uniform float u_floor;   // Small black floor subtraction (e.g. 0.015 for FX_Dirt_01_F_01)
  // Four nearby samples soften the flare in linear light, not the sea bokeh.
  vec3 flareTap(vec2 uv) {
    vec4 t = texture2D(u_tex, uv);
    return pow(t.rgb, vec3(2.2)) * t.a;
  }
  void main() {
    vec2 uv = u_uvRect.xy + v_uv * u_uvRect.zw;
    vec4 tex = texture2D(u_tex, uv);
    vec3 base = max(tex.rgb - vec3(u_floor), vec3(0.0));
    vec3 lin = pow(base, vec3(2.2)) * ((u_mode > 0.5) ? tex.a : 1.0);
    if (u_mode > 1.5) {
      // Preserve the soft edge of the defocused atlas lens, but give
      // its interior the flat illumination of an out-of-focus disk.
      float r = length(v_uv - vec2(0.5));
      float pupil = 1.0 - smoothstep(0.218, 0.278, r);
      lin = mix(lin, vec3(0.28 * pupil), 0.72);
    }
    lin *= v_color.rgb * v_color.a;
    if (u_mode > 0.5 && u_mode < 1.5) {
      // Chromatic core, increasingly white diffraction along the four rays.
      vec2 d = vec2(0.013);
      vec3 scattered = (flareTap(uv + d) + flareTap(uv - d)
                      + flareTap(uv + vec2(d.x, -d.y)) + flareTap(uv + vec2(-d.x, d.y))) * 0.25;
      lin = mix(lin, scattered * v_color.rgb * v_color.a, 0.58);
      vec2 axis = abs(v_uv - vec2(0.5));
      float radiance = dot(lin, vec3(0.25, 0.5, 0.25));
      float ray = smoothstep(0.025, 0.13, max(axis.x, axis.y))
                * (1.0 - smoothstep(0.012, 0.05, min(axis.x, axis.y)));
      vec3 tint = (v_color.r < v_color.g) ? vec3(1.07, 1.25, 1.74) : vec3(0.95, 0.8, 1.32);
      lin = mix(lin * 0.93, radiance * tint, 0.78 * ray);
    }
    gl_FragColor = vec4(lin, 0.0);
  }
`;

const FS_STARLINE_MASKED = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif
  varying vec2 v_uv;
  uniform sampler2D u_main;
  uniform sampler2D u_mask;
  uniform vec4 u_color; // pow(startColor, 2.2) * material gain, colOverLife
  uniform float u_mode; // 0 trail, 1 glow, 2 distant streak, 3 hot filament
  void main() {
    vec3 lin;
    if (u_mode < 0.5 || u_mode > 1.5) {
      // test01a: Trail_Flare_01h + Grad_02h. Only mask V repeats.
      vec2 uvMain = clamp(vec2(-v_uv.x + 1.20, v_uv.y * 0.5 + 0.25), 0.0, 1.0);
      vec2 uvMask = vec2(clamp(-v_uv.x + 1.10, 0.0, 1.0), fract(v_uv.y));
      vec4 r2 = texture2D(u_main, uvMain);
      vec4 r0 = texture2D(u_mask, uvMask);
      lin = pow(r2.rgb, vec3(2.2)) * r2.a * pow(r0.r, 2.2);
      // The additional streak layers taper at their mesh boundaries.
      if (u_mode > 2.5) {
        // A sub-streak near the tip, not a second bright segment mid-tail.
        lin *= (0.67 + 0.34 * smoothstep(0.74, 1.0, v_uv.x));
        lin *= 1.0 - smoothstep(0.948, 1.0, v_uv.x);
      } else if (u_mode > 1.5) {
        float y = (v_uv.y - 0.5) * 6.2;
        lin *= exp(-y * y) * (1.0 - smoothstep(0.979, 1.0, v_uv.x));
      }
    } else {
      // test01d: Glow_Trail_01a + Gra_W_05Clamp. _RGBRGBA == 0 squares linear RGB.
      vec2 uvMain = clamp(vec2(-6.0 * v_uv.x + 5.9, v_uv.y), 0.0, 1.0);
      vec2 uvMask = clamp(vec2(-v_uv.x + 1.02, v_uv.y), 0.0, 1.0);
      vec3 tM = pow(texture2D(u_main, uvMain).rgb, vec3(2.2));
      float mK = pow(texture2D(u_mask, uvMask).r, 2.2);
      lin = (tM * tM) * mK;
    }
    lin *= u_color.rgb * u_color.a;
    gl_FragColor = vec4(lin, 0.0);
  }
`;

// 5. URP: linear scene, five-level Bloom, Panini, chromatic aberration and grading.
const VS_POST_QUAD = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const POST_PRECISION = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    precision highp sampler2D;
  #else
    precision mediump float;
    precision mediump sampler2D;
  #endif
  varying vec2 v_uv;
`;

// Spine and the existing halo write display RGB. Convert only at pass boundaries
// so the original straight-alpha draws never blend into a linear target.
const FS_SCENE_TRANSFER = `${POST_PRECISION}
  uniform sampler2D u_tex;
  uniform float u_exponent;
  uniform vec2 u_footprint;
  void main() {
    vec4 c;
    if (u_footprint.x > 0.0) {
      vec2 a = u_footprint, b = vec2(a.x, -a.y);
      c = 0.25 * (texture2D(u_tex, v_uv + a) + texture2D(u_tex, v_uv - a)
                + texture2D(u_tex, v_uv + b) + texture2D(u_tex, v_uv - b));
    } else {
      c = texture2D(u_tex, v_uv);
    }
    gl_FragColor = vec4(pow(max(c.rgb, vec3(0.0)), vec3(u_exponent)), c.a);
  }
`;

const FS_BLOOM_DOWN = `${POST_PRECISION}
  uniform sampler2D u_tex;
  uniform vec2 u_texel;
  uniform float u_prefilter; // -1 defocus, 0 normal downsample, 1 Bloom prefilter
  vec3 tap(float x, float y) {
    return texture2D(u_tex, v_uv + vec2(x, y) * u_texel).rgb;
  }
  void main() {
    // 13 bilinear taps: overlapping box filters with unit total weight.
    // Filter before thresholding so subpixel flares don't blink between texels.
    vec3 c = 0.125 * (tap(0.0, 0.0) +
             tap(-1.0, -1.0) + tap(1.0, -1.0) + tap(-1.0, 1.0) + tap(1.0, 1.0));
    c += 0.0625 * (tap(-2.0, 0.0) + tap(2.0, 0.0) + tap(0.0, -2.0) + tap(0.0, 2.0));
    c += 0.03125 * (tap(-2.0, -2.0) + tap(2.0, -2.0) + tap(-2.0, 2.0) + tap(2.0, 2.0));
    if (u_prefilter > 0.5) {
      const float threshold = 1.0;
      const float knee = 0.5;
      float br = max(c.r, max(c.g, c.b));
      float soft = clamp(br - threshold + knee, 0.0, 2.0 * knee);
      soft = soft * soft / (4.0 * knee);
      c *= min(max(soft, br - threshold), 3.5) / max(br, 0.0001);
    } else if (u_prefilter < -0.5) {
      // Sky only: bright defocused highlights lose chroma towards the
      // white point. Leave the faint violet wake and dark sky alone.
      float peak = max(c.r, max(c.g, c.b));
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(c, vec3(luma), 0.32 * smoothstep(0.8, 1.4, peak));
      // A soft shoulder keeps the four arms distinct from the hot core.
      c /= 1.0 + 0.064 * max(peak - 1.75, 0.0);
    }
    gl_FragColor = vec4(c, 1.0);
  }
`;

const FS_BLOOM_UP = `${POST_PRECISION}
  uniform sampler2D u_tex;
  uniform sampler2D u_high;
  uniform vec2 u_texel;
  vec3 tap(float x, float y) {
    return texture2D(u_tex, v_uv + vec2(x, y) * u_texel).rgb;
  }
  void main() {
    // Separable [1 2 1] tent in low-mip texels; no energy gain per level.
    vec3 lowMip = 4.0 * tap(0.0, 0.0);
    lowMip += 2.0 * (tap(-1.0, 0.0) + tap(1.0, 0.0) + tap(0.0, -1.0) + tap(0.0, 1.0));
    lowMip += tap(-1.0, -1.0) + tap(1.0, -1.0) + tap(-1.0, 1.0) + tap(1.0, 1.0);
    lowMip *= 0.0625;
    vec3 highMip = texture2D(u_high, v_uv).rgb;
    const float scatter = 0.65;
    gl_FragColor = vec4(mix(highMip, lowMip, scatter), 1.0);
  }
`;

const FS_URP_COMPOSITE = `${POST_PRECISION}
  uniform sampler2D u_tex;
  uniform sampler2D u_bloom;
  uniform float u_bloomInt;
  uniform float u_ca;
  uniform vec3 u_gain;
  uniform float u_invGamma;
  uniform vec2 u_viewExtents;
  uniform float u_enabled;
  uniform float u_night;

  // Project the view corner onto the cylinder, then fit both axes uniformly.
  vec2 CalcCropExtents(vec2 extent, float d) {
    float hyp = sqrt(1.0 + extent.x * extent.x);
    return extent * ((1.0 + d) / (1.0 + d * hyp));
  }
  vec2 Panini_Generic(vec2 viewPos, float d) {
    // Inverse cylinder projection. Positive root; at d=1 the scale is 4/(4-x^2).
    float a = 1.0 + d;
    float xx = viewPos.x * viewPos.x;
    float root = sqrt(a * a + (1.0 - d * d) * xx);
    return viewPos * ((a + d * root) / (a * a - d * d * xx));
  }
  vec2 paniniUV(vec2 uv) {
    const float distance = 1.0;
    const float cropToFit = 1.0;
    vec2 ratios = CalcCropExtents(u_viewExtents, distance) / u_viewExtents;
    float fit = mix(1.0, min(1.0, min(ratios.x, ratios.y)), cropToFit);
    vec2 view = (uv * 2.0 - 1.0) * u_viewExtents * fit;
    vec2 ndc = Panini_Generic(view, distance) / u_viewExtents;
    return clamp(ndc * 0.5 + 0.5, 0.0, 1.0);
  }
  vec3 LiftGammaGain(vec3 linearRGB) {
    // Both profiles have neutral lift and achromatic gamma.
    const vec3 lift = vec3(0.0);
    return pow(max(linearRGB * u_gain + lift, vec3(0.0)), vec3(u_invGamma));
  }
  void main() {
    vec3 lin;
    if (u_enabled > 0.5) {
      vec2 uv = paniniUV(v_uv);
      // URP UberPost: red at the original position, green/blue step inward.
      vec2 radial = 2.0 * v_uv - 1.0;
      // Limit peripheral channel separation on the night profile's thin silhouettes.
      vec2 delta = -radial * dot(radial, radial) * (0.05 * u_ca / 3.0) * mix(1.0, 0.14, u_night);
      lin.r = texture2D(u_tex, uv).r;
      lin.g = texture2D(u_tex, paniniUV(v_uv + delta)).g;
      lin.b = texture2D(u_tex, paniniUV(v_uv + 2.0 * delta)).b;
      if (u_bloomInt > 0.0) lin += texture2D(u_bloom, uv).rgb * u_bloomInt;
      lin = LiftGammaGain(lin * mix(1.0, 0.94, u_night));
      // Recover shadow contrast lost in lifting the gamma of the night sky.
      vec3 toe = vec3(0.005, 0.003, 0.005);
      lin -= u_night * (1.0 - smoothstep(0.05, 0.52, lin)) * toe * lin / (lin + toe);
      // Cool the pale highlights without lifting the blue sky or clipping flares.
      if (u_night > 0.5) {
        float light = dot(lin, vec3(0.2126, 0.7152, 0.0722));
        float high = smoothstep(0.46, 0.67, light);
        float rose = smoothstep(0.15, 0.25, lin.r - lin.g - max(0.0, lin.b - lin.r) * 0.42);
        lin += rose * (1.0 - high) * vec3(0.022, 0.018, 0.013);
        lin += high * (1.0 - smoothstep(0.78, 1.0, light)) * vec3(-0.003, -0.019, 0.021);
      }
      // A later knee keeps the cool rim lights distinct from the midtones.
      float knee = mix(0.60, 0.73, u_night);
      vec3 excess = max(lin - knee, vec3(0.0));
      vec3 mapped = min(lin, vec3(knee)) + excess / (1.0 + excess / (1.0 - knee));
      // Retain some of the original hue in bright hair, halos and flares.
      float peak = max(lin.r, max(lin.g, lin.b));
      float scale = max(mapped.r, max(mapped.g, mapped.b)) / max(peak, 0.0001);
      // The high-energy centers of stars approach white, not saturated violet.
      float retainHue = 0.35 * (1.0 - u_night * smoothstep(1.0, 2.8, peak));
      lin = mix(mapped, lin * scale, retainHue);
    } else {
      lin = texture2D(u_tex, v_uv).rgb;
    }
    gl_FragColor = vec4(pow(clamp(lin, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }
`;

// =========================================================================
// 1:1 Official Unity ParticleSystem & Mesh Halo Renderer
// =========================================================================
class OfficialMikaHaloFX {
  constructor(gl) {
    this.gl = gl;
    this.time = 0;
    this.progMat01 = this._compile(VS_OFFICIAL_FX, FS_HALO_MAT01);
    this.progMat02 = this._compile(VS_OFFICIAL_FX, FS_HALO_MAT02);
    this.progStar  = this._compile(VS_OFFICIAL_FX, FS_HALO_STAR);

    this.vbo = gl.createBuffer();
    this.ibo = gl.createBuffer();
    this.cache = {};
    this.activeAssets = null;
    this.particlesState = null;

    this._quadIdx = new Uint16Array([0, 1, 2, 0, 2, 3]);
    this._quadVerts = new Float32Array(4 * 4);
  }

  _compile(vsSrc, fsSrc) {
    const gl = this.gl;
    const make = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error("Official Halo Shader Error: " + gl.getShaderInfoLog(s));
      }
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error("Official Halo Link Error: " + gl.getProgramInfoLog(p));
    }
    return {
      program: p,
      a_pos: gl.getAttribLocation(p, "a_pos"),
      a_uv: gl.getAttribLocation(p, "a_uv"),
      u_mvp: gl.getUniformLocation(p, "u_mvp"),
      u_tex: gl.getUniformLocation(p, "u_tex"),
      u_main: gl.getUniformLocation(p, "u_main"),
      u_distort: gl.getUniformLocation(p, "u_distort"),
      u_mask: gl.getUniformLocation(p, "u_mask"),
      u_color: gl.getUniformLocation(p, "u_color"),
      u_uvRect: gl.getUniformLocation(p, "u_uvRect"),
      u_time: gl.getUniformLocation(p, "u_time"),
      u_rowOffset: gl.getUniformLocation(p, "u_rowOffset"),
      u_step: gl.getUniformLocation(p, "u_step")
    };
  }

  _uploadTex(img, repeat) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    // Flip Y on upload so v=0 is bottom and v=1 is top (exact match to Unity UVs!)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); // Immediately restore for Spine!
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return { tex, width: img.width, height: img.height };
  }

  // Cache two padded copies of tile 0: near and far points have different diffusion.
  // The full halo view and the mesh materials still use the unmodified atlas.
  _softDot(atlas) {
    const tile = atlas.width / 8;
    const pad = document.createElement("canvas");
    pad.width = 4 * tile;
    pad.height = 2 * tile;
    const ctx = pad.getContext("2d");
    if (!ctx) return null;
    ctx.shadowColor = "rgba(255, 80, 235, 0.95)";
    for (const [column, spread] of [[0, 0.082], [1, 0.275]]) {
      ctx.shadowBlur = tile * spread;
      ctx.filter = "blur(" + (tile * spread * 0.158) + "px)";
      ctx.drawImage(atlas, 0, 0, tile, tile, (2 * column + 0.5) * tile, tile / 2, tile, tile);
    }
    return this._uploadTex(pad, false).tex;
  }

  _loadTex(url, repeat, diffuseDot = false) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const asset = this._uploadTex(img, repeat);
          if (diffuseDot) asset.softDot = this._softDot(img);
          resolve(asset);
        } catch (err) { reject(err); }
      };
      img.onerror = () => reject(new Error("Failed to load official FX texture: " + url));
      img.src = url;
    });
  }

  async loadForCharacter(cfg) {
    if (this.cache[cfg.id]) {
      this.activeAssets = this.cache[cfg.id];
      this._initParticleInstances(cfg.haloPrefab);
      return;
    }
    const dir = cfg.basePath + cfg.officialFxDir;
    const [meshesJson, texHalo01, texHalo02, texNoise03, texStarMask] = await Promise.all([
      fetch(dir + "official_halo_meshes.json").then(r => {
        if (!r.ok) throw new Error("Failed to load official_halo_meshes.json");
        return r.json();
      }),
      this._loadTex(dir + "FX_TEX_Halo_01.png", false, !!cfg.orbitView),
      this._loadTex(dir + cfg.trailTexFile, false),
      this._loadTex(dir + "FX_TEX_Noise_03.png", true),
      this._loadTex(dir + "FX_TEX_CH0069_Halo_01.png", false)
    ]);

    // Precompute flat Float32Arrays & Uint16Arrays for each official 3D mesh
    const meshes = {};
    for (const [name, m] of Object.entries(meshesJson)) {
      meshes[name] = {
        pos: new Float32Array(m.pos),
        uv: new Float32Array(m.uv),
        idx: new Uint16Array(m.idx),
        vCount: m.pos.length / 3,
        projBuf: new Float32Array((m.pos.length / 3) * 4) // interleaved [x, y, u, v]
      };
    }

    const bundle = { meshes, texHalo01, texHalo02, texNoise03, texStarMask };
    this.cache[cfg.id] = bundle;
    this.activeAssets = bundle;
    this._initParticleInstances(cfg.haloPrefab);
  }

  _initParticleInstances(prefab) {
    // Deterministic pleasant seeded RNG matching Unity's prewarmed circular distribution
    let seed = 69294;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // 1. Official Ring-Buffer orbiting pink-outlined circles (`particle`: 5 persistent dots on exact rim rThick=0)
    const pCfg = prefab.particle;
    const dots = [];
    for (let i = 0; i < pCfg.count; i++) {
      const ang = (i / pCfg.count) * Math.PI * 2 + (rand() - 0.5) * 0.45;
      dots.push({
        angle: ang + (pCfg.phaseOffset?.[i] || 0.0),
        radius: pCfg.radius, // Exact official ShapeModule radiusThickness = 0.0
        size: pCfg.sizeMin + rand() * (pCfg.sizeMax - pCfg.sizeMin),
        phase: rand(),
        life: pCfg.life,
        orbZ: pCfg.orbZ,
        rotZ: pCfg.rotZ
      });
    }

    // 2. Official prewarmed twinkling 4-point cross stars (`star` / `star_1` & `star_2` on exact rim rThick=0)
    const starGroups = prefab.stars.map((sCfg, gIdx) => {
      const list = [];
      for (let i = 0; i < sCfg.maxP; i++) {
        const life = sCfg.lifeMin + rand() * (sCfg.lifeMax - sCfg.lifeMin);
        const age = ((i + 0.25 + gIdx * 0.31) / sCfg.maxP) * life;
        // Distribute around the tilted perimeter ring (starting on left/upper-left & right sides)
        const ang = Math.PI * 0.85 + (i / sCfg.maxP) * Math.PI * 2 + gIdx * 1.1 + (sCfg.phaseOffset?.[i] || 0.0);
        list.push({
          age,
          life,
          angle: ang,
          radius: sCfg.radius, // Exact official ShapeModule radiusThickness = 0.0
          size: sCfg.sizeMin + rand() * (sCfg.sizeMax - sCfg.sizeMin),
          orbZ: sCfg.orbMin + rand() * (sCfg.orbMax - sCfg.orbMin),
          rotZ: sCfg.rotZ
        });
      }
      return { cfg: sCfg, list, rand };
    });

    this.particlesState = { dots, starGroups };
  }

  update(dt) {
    this.time += dt;
    if (!this.particlesState) return;
    for (const d of this.particlesState.dots) {
      d.angle += d.orbZ * dt;
      d.phase = (d.phase + dt / d.life) % 1.0;
    }
    for (const sg of this.particlesState.starGroups) {
      for (const st of sg.list) {
        st.age += dt;
        st.angle += st.orbZ * dt;
        if (st.age >= st.life) {
          st.age -= st.life;
          st.angle = sg.rand() * Math.PI * 2;
          st.radius = sg.cfg.radius;
          st.size = sg.cfg.sizeMin + sg.rand() * (sg.cfg.sizeMax - sg.cfg.sizeMin);
        }
      }
    }
  }

  // Transform a 3D point in `root` local Unity coordinates directly into Spine 2D world coordinates
  _rootToSpine(rx, ry, rz, rootCtx) {
    // Apply root local rotation (rootQuat) + rootPos, then bone 2D transform * 100 * userScale
    const rv = quatRotateVec3(rootCtx.rootQuat, [rx, ry, rz]);
    const bx = (rv[0] + rootCtx.rootPos[0]) * 100.0 * rootCtx.scaleMul;
    const by = (rv[1] + rootCtx.rootPos[1]) * 100.0 * rootCtx.scaleMul;
    // Apply Spine bone 2x2 matrix (a, b, c, d) + (worldX, worldY) + user offset
    const wx = rootCtx.bone.worldX + rootCtx.bone.a * bx + rootCtx.bone.b * by + rootCtx.extraOffX;
    const wy = rootCtx.bone.worldY + rootCtx.bone.c * bx + rootCtx.bone.d * by + rootCtx.extraOffY;
    return [wx, wy];
  }

  _bindInterleaved(prog) {
    const gl = this.gl;
    gl.enableVertexAttribArray(prog.a_pos);
    gl.vertexAttribPointer(prog.a_pos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(prog.a_uv);
    gl.vertexAttribPointer(prog.a_uv, 2, gl.FLOAT, false, 16, 8);
  }

  _drawOfficialMesh(meshName, childPos, childQuat, partScale, partQuat, prog, mvp, rootCtx) {
    const m = this.activeAssets.meshes[meshName];
    if (!m) return;
    const gl = this.gl;
    const pos = m.pos, uv = m.uv, out = m.projBuf;
    const vCount = m.vCount;

    for (let i = 0; i < vCount; i++) {
      const vx = pos[i * 3] * partScale;
      const vy = pos[i * 3 + 1] * partScale;
      const vz = pos[i * 3 + 2] * partScale;
      // 1. Particle local 3D rotation
      const pv = quatRotateVec3(partQuat, [vx, vy, vz]);
      // 2. Child Transform local rotation + position (relative to `root`)
      const cv = childQuat ? quatRotateVec3(childQuat, pv) : pv;
      const rx = cv[0] + childPos[0];
      const ry = cv[1] + childPos[1];
      const rz = cv[2] + childPos[2];
      // 3. Project through `root` -> Spine bone -> Spine 2D world coords
      const sw = this._rootToSpine(rx, ry, rz, rootCtx);
      const o = i * 4;
      out[o]     = sw[0];
      out[o + 1] = sw[1];
      out[o + 2] = uv[i * 2];
      out[o + 3] = uv[i * 2 + 1];
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, out, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.DYNAMIC_DRAW);
    this._bindInterleaved(prog);
    gl.uniformMatrix4fv(prog.u_mvp, false, mvp);
    gl.drawElements(gl.TRIANGLES, m.idx.length, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(prog.a_pos);
    gl.disableVertexAttribArray(prog.a_uv);
  }

  _drawBillboard(cx, cy, worldSize, rotRad, prog, mvp) {
    const gl = this.gl;
    const h = worldSize * 0.5;
    const c = Math.cos(rotRad), s = Math.sin(rotRad);
    const corners = [[-h, -h, 0, 0], [h, -h, 1, 0], [h, h, 1, 1], [-h, h, 0, 1]];
    const v = this._quadVerts;
    for (let i = 0; i < 4; i++) {
      const lx = corners[i][0], ly = corners[i][1];
      const o = i * 4;
      v[o]     = cx + lx * c - ly * s;
      v[o + 1] = cy + lx * s + ly * c;
      v[o + 2] = corners[i][2];
      v[o + 3] = corners[i][3];
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this._quadIdx, gl.DYNAMIC_DRAW);
    this._bindInterleaved(prog);
    gl.uniformMatrix4fv(prog.u_mvp, false, mvp);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(prog.a_pos);
    gl.disableVertexAttribArray(prog.a_uv);
  }

  render(mvp, bone, cfg, opts) {
    if (!opts.enabled || !this.activeAssets || !this.particlesState || !bone) return;
    const gl = this.gl;
    const pf = cfg.haloPrefab;
    const boneScale = (Math.abs(bone.getWorldScaleX()) + Math.abs(bone.getWorldScaleY())) * 0.5;
    const rootCtx = {
      bone,
      rootPos: pf.rootPos,
      rootQuat: pf.rootQuat,
      scaleMul: opts.scaleMul,
      extraOffX: opts.offX * boneScale,
      extraOffY: opts.offY * boneScale
    };

    gl.enable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    // Exact disassembled DXBC blend mode for FX_SHADER_AlphaBlend_Add & FX_SHADER_Step_Distort_0:
    // Blend One OneMinusSrcAlpha (premultiplied alpha + HDR additive edge glow!)
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // Unity Linear Color Space: ColorOverLifetime (0.82..0.84 sRGB -> 0.646..0.681 linear) * _Color (1.498 linear)
    const breath = evalHaloBreath((this.time % 4.0) / 4.0);
    const mat01GainLin = 1.498039 * Math.pow(breath, 2.2) * opts.brightness;
    const qOrb = quatFromUnityEulerRad(-Math.PI * 0.5, 0.0, Math.PI); // Official rotX=-90, rotY=0, rotZ=180

    const drawHaloMeshNode = (node) => {
      const p = this.progMat01;
      gl.useProgram(p.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.activeAssets.texHalo01.tex);
      gl.uniform1i(p.u_tex, 0);
      gl.uniform4f(p.u_uvRect, 0.0, 0.0, 1.0, 1.0);
      const sc = node.startColor;
      gl.uniform4f(
        p.u_color,
        Math.pow(sc[0], 2.2) * mat01GainLin,
        Math.pow(sc[1], 2.2) * mat01GainLin,
        Math.pow(sc[2], 2.2) * mat01GainLin,
        sc[3]
      );
      this._drawOfficialMesh(node.mesh, node.pos, null, node.size, qOrb, p, mvp, rootCtx);
    };

    const drawTrailNode = (node) => {
      const p = this.progMat02;
      gl.useProgram(p.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.activeAssets.texHalo02.tex);
      gl.uniform1i(p.u_main, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.activeAssets.texNoise03.tex);
      gl.uniform1i(p.u_distort, 1);
      gl.uniform1f(p.u_time, this.time);
      // row 0 = top half (v in 0.5..1.0), row 1 = bottom half (v in 0.0..0.5)
      gl.uniform1f(p.u_rowOffset, node.row === 0 ? 0.5 : 0.0);
      const sc = node.startColor;
      gl.uniform4f(
        p.u_color,
        Math.pow(sc[0], 2.2) * mat01GainLin,
        Math.pow(sc[1], 2.2) * mat01GainLin,
        Math.pow(sc[2], 2.2) * mat01GainLin,
        sc[3]
      );
      // Official RotOverLifetime Z = +0.1047 rad/s with startRot = (0, 180°, startRotZ)
      const rz = node.startRotZ + this.time * node.rotSpeedZ;
      const qTrail = quatFromUnityEulerRad(0.0, Math.PI, rz);
      this._drawOfficialMesh("halo_trail", node.pos, node.quat, node.size, qTrail, p, mvp, rootCtx);
    };

    // ---------------------------------------------------------------------
    // EXACT OFFICIAL DRAW ORDER BY sortingFudge (back -> front):
    //   1. halo1 (fudge =  0)    : Upper/back half of planetary orb (halo_02)
    //   2. trail1 & trail2 (-10) : Orbiting distorted cloud ribbons (halo_trail)
    //   3. halo2 (fudge = -20)   : Lower/front half of orb + bottom drip-spire (halo_01)
    //   4. halo3 (fudge = -60)   : Crisp pink-outlined elliptical outer ring (halo_03)
    //   5. particle (-69.64)     : 5 orbiting pink-outlined circles (FX_TEX_Halo_01 8x8 tile 0)
    //   6. star / star_1,2 (-254): Twinkling pink & blue 4-point cross stars
    // ---------------------------------------------------------------------

    // Layer 1: halo1 (back/top orb)
    drawHaloMeshNode(pf.halo1);

    // Layer 2: trail1 & trail2 (orbiting 3D spiral ribbons)
    drawTrailNode(pf.trail1);
    drawTrailNode(pf.trail2);

    // Layer 3: halo2 (front/bottom orb & vertical spike occluding the ribbons!)
    drawHaloMeshNode(pf.halo2);

    // Layer 4: halo3 (outer elliptical outlined ring)
    drawHaloMeshNode(pf.halo3);

    // Layer 5: particle (5 persistent orbiting pink-outlined dots on Circle radius=5.67)
    {
      const pCfg = pf.particle;
      const p = this.progMat01;
      gl.useProgram(p.program);
      gl.activeTexture(gl.TEXTURE0);
      const atlas = this.activeAssets.texHalo01;
      const softDot = opts.orbitView && atlas.softDot;
      gl.bindTexture(gl.TEXTURE_2D, softDot || atlas.tex);
      gl.uniform1i(p.u_tex, 0);
      // TextureSheet (8x8) tile 0 = top-left cell (u: 0..0.125, v: 0.875..1.0)
      if (!softDot) gl.uniform4f(p.u_uvRect, 0.0, 0.875, 0.125, 0.125);
      if (opts.orbitView) {
        gl.uniform4f(p.u_color, mat01GainLin * 0.82, mat01GainLin * 1.01, mat01GainLin * 1.13, 1.0);
      } else {
        gl.uniform4f(p.u_color, mat01GainLin, mat01GainLin, mat01GainLin, 1.0);
      }

      const dots = this.particlesState.dots;
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i], view = opts.orbitView?.[i];
        const angle = d.angle + (view?.phase ?? 0);
        const radius = d.radius * (view?.depth ?? 1);
        const lx = Math.cos(angle) * radius;
        const ly = Math.sin(angle) * radius;
        const cv = quatRotateVec3(pCfg.quat, [lx, ly, 0]);
        const sw = this._rootToSpine(cv[0] + pCfg.pos[0], cv[1] + pCfg.pos[1], cv[2] + pCfg.pos[2], rootCtx);
        // Official SizeOverLifetime: smooth breathe between 1.0 and 0.5
        const sCurve = 0.5 + 0.5 * Math.cos(d.phase * Math.PI * 2);
        const szWorld = d.size * (pCfg.billboardScale || 1.0) * (0.55 + 0.45 * sCurve) * 100.0 * boneScale * opts.scaleMul;
        if (softDot) gl.uniform4f(p.u_uvRect, view?.size < 1 ? 0.5 : 0, 0, 0.5, 1);
        const width = szWorld * (view?.size ?? 1) * (softDot ? 2 : 1);
        this._drawBillboard(sw[0], sw[1], width, (view?.roll ?? 0) - d.rotZ, p, mvp);
      }
    }

    // Layer 6: star / star_1 & star_2 (exact DXBC FX_SHADER_Step_0_MXChar: SrcAlpha OneMinusSrcAlpha + linear threshold 0.0279)
    {
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const p = this.progStar;
      gl.useProgram(p.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.activeAssets.texStarMask.tex);
      gl.uniform1i(p.u_mask, 0);

      for (const sg of this.particlesState.starGroups) {
        const sCfg = sg.cfg;
        for (const st of sg.list) {
          const normT = Math.min(1.0, Math.max(0.0, st.age / st.life));
          const sizeMul = evalCurve(STAR_SIZE_CURVE, normT);
          if (sizeMul <= 0.01) continue;
          const lx = Math.cos(st.angle) * st.radius;
          const ly = Math.sin(st.angle) * st.radius;
          const cv = quatRotateVec3(sCfg.quat, [lx, ly, 0]);
          const sw = this._rootToSpine(cv[0] + sCfg.pos[0], cv[1] + sCfg.pos[1], cv[2] + sCfg.pos[2], rootCtx);
          // Official ColorOverLifetime: pink [1.0, 0.561, 0.842] (t<=0.398) -> blue [0.505, 0.611, 1.0] (t>=0.573)
          const blend = Math.min(1.0, Math.max(0.0, (normT - 0.398) / (0.573 - 0.398)));
          const sr = 1.0 + (0.5047 - 1.0) * blend;
          const sgC = 0.5613 + (0.6108 - 0.5613) * blend;
          const sb = 0.8424 + (1.0 - 0.8424) * blend;
          // Official _Color = 2.1185 Linear
          const gainLin = 2.1185 * opts.brightness;
          const alphaFade = Math.min(1.0, normT * 20.0);
          // Exact official CustomData.vector0_0 linear dissolve curve: 0.0279 active, ramps to 1.0 at t=0.973..1.0
          const stepThresh = normT < 0.973 ? 0.0279 : 0.0279 + ((normT - 0.973) / 0.027) * 0.9721;
          gl.uniform1f(p.u_step, stepThresh);
          gl.uniform4f(
            p.u_color,
            Math.pow(sr, 2.2) * gainLin,
            Math.pow(sgC, 2.2) * gainLin,
            Math.pow(sb, 2.2) * gainLin,
            alphaFade
          );
          const szWorld = st.size * sizeMul * 100.0 * boneScale * opts.scaleMul;
          // Unity billboard startRotation is clockwise -> negate for CCW math coordinates
          this._drawBillboard(sw[0], sw[1], szWorld, -st.rotZ, p, mvp);
        }
      }
    }

    // Restore default WebGL state cleanly for Spine PolygonBatcher
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
  }
}

// =========================================================================
// Official Scene Particle Systems Renderer (Data-driven from official_scene_fx.json):
//   - CH0069: CH0069_BG/FX_01 _S_02 (6 additive bokeh layers + 2 floating dust layers)
//   - CH0294: BG -> FX_LobbyCH0294_Shootingstar_03 (3D shooting stars!) + FX_B_sea / FX_B_sea_1 (ocean sparkles on bone BG_B)
//             FG -> FX_All/FX_Boke (7 dreamy foreground bokeh layers on All_Layer)
// =========================================================================
class OfficialSceneFX {
  constructor(gl) {
    this.gl = gl;
    this.progAdd = this._compile(VS_SCENE_ADD, FS_SCENE_ADD);
    this.progStarline = this._compile(VS_OFFICIAL_FX, FS_STARLINE_MASKED);
    this.vbo = gl.createBuffer();
    // Shared topology for a batch; keep the mesh index buffer independent.
    this.batchIBO = gl.createBuffer();
    const capacity = 64;
    const indices = new Uint16Array(capacity * 6);
    for (let i = 0; i < capacity; i++) {
      const v = i * 4;
      indices.set([v, v + 1, v + 2, v, v + 2, v + 3], i * 6);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.batchIBO);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
    this.batchVerts = new Float32Array(capacity * 4 * 8);
    this.cache = {};
    this.active = null;
    this.time = 0;
  }

  _compile(vsSrc, fsSrc) {
    const gl = this.gl;
    const make = (t, src) => {
      const s = gl.createShader(t);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("SceneFX Shader Error: " + gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("SceneFX Link Error: " + gl.getProgramInfoLog(p));
    return {
      program: p,
      a_pos: gl.getAttribLocation(p, "a_pos"),
      a_uv: gl.getAttribLocation(p, "a_uv"),
      a_color: gl.getAttribLocation(p, "a_color"),
      u_mvp: gl.getUniformLocation(p, "u_mvp"),
      u_tex: gl.getUniformLocation(p, "u_tex"),
      u_main: gl.getUniformLocation(p, "u_main"),
      u_mask: gl.getUniformLocation(p, "u_mask"),
      u_uvRect: gl.getUniformLocation(p, "u_uvRect"),
      u_color: gl.getUniformLocation(p, "u_color"),
      u_mode: gl.getUniformLocation(p, "u_mode"),
      u_floor: gl.getUniformLocation(p, "u_floor")
    };
  }

  _loadTex(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const gl = this.gl;
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        // Tiny sea bokeh can cover only a few pixels. Filter the footprint
        // rather than sampling a moving point on a 512 px sprite (WebGL 1: POT).
        const mip = /bokh?e/i.test(url) &&
          (img.width & (img.width - 1)) === 0 && (img.height & (img.height - 1)) === 0;
        if (mip) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        resolve(tex);
      };
      img.onerror = () => reject(new Error("Failed to load scene FX texture: " + url));
      img.src = url;
    });
  }

  async loadForCharacter(cfg) {
    if (this.cache[cfg.id]) {
      this.active = this.cache[cfg.id];
      return;
    }
    const dir = cfg.basePath + cfg.officialFxDir;
    const json = await fetch(dir + "official_scene_fx.json").then(r => {
      if (!r.ok) throw new Error("Failed to load official_scene_fx.json");
      return r.json();
    });

    // Gather all unique texture files referenced by scene emitters
    const texNames = new Set();
    for (const n of json.emitters) {
      if (n.mat && n.mat.tex) {
        for (const v of Object.values(n.mat.tex)) {
          if (v && v[0]) texNames.add(v[0]);
        }
      }
    }
    const texEntries = await Promise.all([...texNames].map(async fn => [fn, await this._loadTex(dir + fn)]));
    const textures = Object.fromEntries(texEntries);

    // Load official 3D shooting star meshes for CH0294
    let starMeshes = null;
    if (cfg.id === "CH0294") {
      const smJson = await fetch(dir + "official_starline_meshes.json").then(r => r.json());
      starMeshes = {};
      for (const [k, m] of Object.entries(smJson)) {
        // Indices are immutable, even as the projected vertices move.
        const indexBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
        this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.idx), this.gl.STATIC_DRAW);
        starMeshes[k] = {
          pos: new Float32Array(m.pos),
          uv: new Float32Array(m.uv),
          indexBuffer, indexCount: m.idx.length,
          vCount: m.pos.length / 3,
          projBuf: new Float32Array((m.pos.length / 3) * 4)
        };
      }
      this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, null);
    }

    const bundle = this._buildSimulation(cfg.id, json.emitters, textures, starMeshes);
    this.cache[cfg.id] = bundle;
    this.active = bundle;
  }

  _buildSimulation(charId, rawNodes, textures, starMeshes) {
    let seed = charId === "CH0069" ? 690069 : 294294;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const evalRange = (c, fallback = 1) => {
      if (!c) return fallback;
      if (c.mode === 3) return c.min + rand() * (c.max - c.min);
      return c.v !== undefined ? c.v : fallback;
    };

    const bgEmitters = [];
    const fgEmitters = [];
    const shootingStars = [], distantTrails = [];

    if (charId === "CH0069") {
      const rootFx = rawNodes.find(n => n.name === "FX_01 _S_02");
      const rootOff = rootFx ? rootFx.pos : [0, 3.71, 0];
      for (const n of rawNodes) {
        if (!n.ps || !n.mat) continue;
        const ps = n.ps;
        const isDust = n.name.startsWith("dust");
        const texFile = Object.values(n.mat.tex)[0]?.[0];
        const rate = ps.rate?.v || 0;
        const burst = ps.bursts?.length ? (ps.bursts[0][1] / Math.max(1, ps.dur)) : 0;
        const avgLife = ps.life.mode === 3 ? 0.5 * (ps.life.min + ps.life.max) : (ps.life.v || 5);
        const targetCount = Math.min(isDust ? 42 : 6, Math.max(2, Math.round((rate + burst) * avgLife)));
        const em = {
          name: n.name,
          boneName: null, // CH0069_BG shares exact origin with Spine root
          parentPos: rootOff,
          parentQuat: [0, 0, 0, 1],
          parentScale: 1.0,
          pos: n.pos,
          rot: n.rot,
          scale: n.scale,
          shapeScale: ps.shape.scale,
          texFile,
          uvRect: ps.uv ? [0.5, 0.5, 0.5, 0.5] : [0, 0, 1, 1],
          matColor: n.mat.color,
          startColor: ps.startColor,
          colLife: ps.colorOverLife,
          sizeLife: ps.sizeOverLife,
          lifeSpec: ps.life,
          sizeSpec: ps.size,
          velY: isDust ? 0.12 : (ps.vel?.y?.v || -0.05),
          velX: isDust ? 0.04 : 0.0,
          floor: isDust ? 0.015 : 0.0,
          isDust,
          gainScale: isDust ? 0.65 : 0.42,
          particles: []
        };
        for (let i = 0; i < targetCount; i++) {
          em.particles.push(this._spawnBillboardParticle(em, rand, true));
        }
        fgEmitters.push(em);
      }
    } else {
      // CH0294: 1. Shooting stars (FX_LobbyCH0294_Shootingstar_03 on All_Layer -> BG pass behind Mika)
      // Read the two sRGB gradient keys (not the unrelated min/max fields).
      // Use slow_2's test01d colors for both sizes: (.236,.130,.340) / (.123,.136,.330).
      const slow1 = rawNodes.find(n => n.name === "starline_slow_1");
      const slow2 = rawNodes.find(n => n.name === "starline_slow_2");
      const glow = rawNodes.find(n => n.path === slow2.path + "/starline_1");
      const linearKeys = (node, gain) => node.ps.startColor.grad.c.map(key =>
        key.slice(1, 4).map(c => Math.pow(c, 2.2) * gain)
      );
      const makeProfile = node => {
        const flare = rawNodes.find(n => n.path === node.path + "/starline");
        return {
          pos: node.pos, quat: node.rot,
          dirX: quatRotateVec3(node.rot, [1, 0, 0]),
          dirZ: quatRotateVec3(node.rot, [0, 0, 1]),
          size: node.ps.size.v, // slow_1: 4.6, slow_2: 2.4
          smallMesh: node === slow2,
          dur: node.ps.dur, life: node.ps.life.v, // 10 s cycle, 8 s lifetime
          trail: linearKeys(node, 32.0),
          glow: linearKeys(glow, 8.0),
          flare: linearKeys(flare, 18.379),
          pivotY: glow.mat.pivot[1], // [0, -0.05, 0]
          trailLife: node.ps.colorOverLife, headLife: flare.ps.colorOverLife
        };
      };
      const large = makeProfile(slow1), small = makeProfile(slow2);
      // Prewarm the three near tracks at 1/3-cycle intervals. Entry heights
      // are in All_Layer space; do not bake a screen size into their motion.
      const tracks = [
        { profile: large, lateral: 5.12, top: 9.63, speed: 12.6, key: 0 },
        { profile: large, lateral: 2.92, top: 9.26, speed: 11.0, key: 0 },
        { profile: small, lateral: -12.1, top: 5.45, speed: 16.0, key: 1 }
      ];
      tracks.forEach(({ profile, lateral, top, speed, key }, i) => {
        shootingStars.push({
          ...profile, lateral, top, speed, key, lane: lateral,
          age: 7.30 - i * profile.dur / tracks.length
        });
      });

      // The JSON burst pairs omit repeatInterval. The _03 prefab repeats
      // slow_1 at 0.45 s, slow_2 at 0.35 s. Resolve these as faint distant
      // trails rather than respawning the three foreground flares.
      for (const [profile, interval, lanes] of [
        [large, 0.45, [9.0, -6.7, 7.28, -10.26, 6.5]],
        [small, 0.35, [-12.8, 5.05, 5.12, 7.83, -14.55, -7.65]]
      ]) {
        for (let i = 0; i < lanes.length; i++) {
          distantTrails.push({
            ...profile, dur: interval * lanes.length, age: interval * (i + 0.4),
            lateral: lanes[i], lane: lanes[i], key: i === 0 || i === 1 || i === 4 ? 1 : 0,
            speed: 10.5 + (i % 3) * 2.55
          });
        }
      }

      // 2. FX_B_sea & FX_B_sea_1 (mounted on Spine bone BG_B -> BG pass behind Mika)
      for (const parentName of ["FX_B_sea_1", "FX_B_sea"]) {
        const pNode = rawNodes.find(n => n.name === parentName);
        if (!pNode) continue;
        for (const n of rawNodes) {
          if (!n.ps || !n.mat || !n.path.includes("/" + parentName + "/")) continue;
          const ps = n.ps;
          const texFile = Object.values(n.mat.tex)[0]?.[0];
          const horizon = n.name === "boke_B_1";
          const sparkle = n.name.startsWith("F_star");
          const maxP = horizon ? (parentName === "FX_B_sea" ? 62 : 32) :
            Math.min(ps.maxP || 12, sparkle ? 10 : 18);
          const em = {
            name: parentName + "/" + n.name,
            boneName: "BG_B",
            parentPos: pNode.pos,
            parentQuat: pNode.rot,
            parentScale: pNode.scale[0] || 1.0,
            pos: n.pos,
            rot: n.rot,
            scale: n.scale,
            shapeScale: ps.shape.scale,
            texFile,
            uvRect: [0, 0, 1, 1],
            matColor: n.mat.color,
            startColor: ps.startColor,
            colLife: ps.colorOverLife,
            sizeLife: ps.sizeOverLife,
            lifeSpec: ps.life,
            sizeSpec: ps.size,
            velX: 0,
            velY: 0.04,
            floor: 0.0,
            isDust: false,
            // Round lights form the horizon; the small cross flares are secondary.
            horizon, count: maxP,
            yOffset: horizon && parentName === "FX_B_sea" ? -22 : 0,
            sizeMul: horizon ? 0.76 : (sparkle ? 1.17 : 0.40),
            gainScale: horizon ? 1.12 : (texFile === "FX_SunFlare_01_F_01.png" ? 0.28 : (sparkle ? 1.21 : 1.19)),
            particles: []
          };
          for (let i = 0; i < maxP; i++) {
            em.particles.push(this._spawnBillboardParticle(em, rand, true, i));
          }
          bgEmitters.push(em);
        }
      }

      // 3. FX_All/FX_Boke (mounted on Spine bone All_Layer -> FG pass in front of Mika)
      const bokeParent = rawNodes.find(n => n.name === "FX_Boke");
      if (bokeParent) {
        for (const n of rawNodes) {
          if (!n.ps || !n.mat || !n.path.includes("/FX_Boke/")) continue;
          const ps = n.ps;
          const texFile = Object.values(n.mat.tex)[0]?.[0];
          const maxP = Math.min(ps.maxP || 3, 4);
          const em = {
            name: "FX_Boke/" + n.name,
            boneName: "All_Layer",
            parentPos: bokeParent.pos,
            parentQuat: bokeParent.rot,
            parentScale: 1.0,
            pos: n.pos,
            rot: n.rot,
            scale: n.scale,
            shapeScale: ps.shape.scale,
            texFile,
            uvRect: ps.uv ? [0.5, 0.5, 0.5, 0.5] : [0, 0, 1, 1],
            matColor: n.mat.color,
            startColor: ps.startColor,
            colLife: ps.colorOverLife,
            sizeLife: ps.sizeOverLife,
            lifeSpec: ps.life,
            sizeSpec: ps.size,
            velX: 0,
            velY: 0.15,
            floor: 0.0,
            isDust: false,
            // Keep large, softly focused foreground circles above the waterline.
            spread: !!ps.uv, count: maxP,
            sizeMul: ps.uv ? (n.name === "boke_7" ? 1.04 : 0.65) : 1.0,
            yOffset: n.name === "boke_7" ? 309 : (n.name === "boke_9" ? 749 : 0),
            gainScale: ps.uv ? (n.name === "boke_7" ? 0.26 : 0.183) : 0.11,
            particles: []
          };
          for (let i = 0; i < maxP; i++) {
            em.particles.push(this._spawnBillboardParticle(em, rand, true, i));
          }
          fgEmitters.push(em);
        }
      }
      // Fill the more diffuse reflections below the narrow horizon.
      const reflections = bgEmitters.find(e => e.name === "FX_B_sea/F_boke_6");
      if (reflections) {
        for (let i = reflections.particles.length; i < 36; i++) {
          reflections.particles.push(this._spawnBillboardParticle(reflections, rand, true));
        }
      }
    }

    // Emitter transforms are static; only the parent Spine bone animates.
    for (const em of [...bgEmitters, ...fgEmitters]) {
      const [x, y] = this._emitterPoint(em, 0, 0);
      const [xx, xy] = this._emitterPoint(em, 1, 0);
      const [yx, yy] = this._emitterPoint(em, 0, 1);
      em.basis = [x, y, xx - x, xy - y, yx - x, yy - y];
    }

    return { charId, textures, starMeshes, bgEmitters, fgEmitters, shootingStars, distantTrails, rand, evalRange };
  }

  _spawnBillboardParticle(em, rand, prewarm, index = 0) {
    const life = em.lifeSpec.mode === 3
      ? em.lifeSpec.min + rand() * (em.lifeSpec.max - em.lifeSpec.min)
      : (em.lifeSpec.v || 5);
    const s0 = em.sizeSpec.mode === 3
      ? em.sizeSpec.min + rand() * (em.sizeSpec.max - em.sizeSpec.min)
      : (em.sizeSpec.v || 1);
    const sc = em.startColor;
    const c = (sc.mode === 2 && sc.min && rand() > 0.5) ? sc.min : sc.max;
    // Stratify the narrow horizon and the large foreground atlas sprites;
    // retain random jitter inside each slice on subsequent spawns.
    const u = em.spread ? (index + 0.25 + rand() * 0.5) / em.count : rand();
    const v = em.horizon ? (index + rand()) / em.count : rand();
    // Compress the near lens field in depth; leave the sea sparkles spread across the horizon.
    const bx = em.spread ? ((u - 0.5) * 0.74 + 0.087) * em.shapeScale[0]
      : (u - 0.5) * (em.horizon ? 0.15 : (em.shapeScale[0] || 0));
    const by = (v - 0.5) * (em.shapeScale[1] || 0) * (em.spread ? -0.42 : 1.0);
    const age = prewarm ? rand() * life : 0;
    const vx = em.isDust ? (rand() - 0.5) * 0.18 : em.velX;
    const vy = em.isDust ? (0.04 + rand() * 0.16) : em.velY;
    return {
      lx: bx + vx * age,
      ly: by + vy * age,
      vx,
      vy,
      age,
      life: Math.max(0.5, life),
      size: Math.abs(s0) * (em.scale[0] || 1),
      linearRGB: c.slice(0, 3).map((v, i) => Math.pow(v, 2.2) * em.matColor[i] * em.gainScale),
      alpha: c[3]
    };
  }

  _evalGradAlpha(grad, t) {
    if (!grad || !grad.a || !grad.a.length) return Math.sin(t * Math.PI);
    const ks = grad.a;
    if (t <= ks[0][0]) return ks[0][1];
    if (t >= ks[ks.length - 1][0]) return ks[ks.length - 1][1];
    for (let i = 0; i < ks.length - 1; i++) {
      if (t >= ks[i][0] && t <= ks[i + 1][0]) {
        const f = (t - ks[i][0]) / Math.max(1e-5, ks[i + 1][0] - ks[i][0]);
        return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * f;
      }
    }
    return ks[ks.length - 1][1];
  }

  update(dt) {
    this.time += dt;
    const a = this.active;
    if (!a || dt <= 0) return;

    for (const list of [a.bgEmitters, a.fgEmitters]) {
      for (const em of list) {
        for (let i = 0; i < em.particles.length; i++) {
          const p = em.particles[i];
          p.age += dt;
          p.lx += p.vx * dt;
          p.ly += p.vy * dt;
          if (p.age >= p.life) {
            em.particles[i] = this._spawnBillboardParticle(em, a.rand, false, i);
          }
        }
      }
    }

    for (const group of [a.shootingStars, a.distantTrails]) {
      for (const ss of group) {
        ss.age += dt;
        if (ss.age < ss.dur) continue;
        ss.age %= ss.dur;
        ss.lateral = ss.lane + (a.rand() - 0.5) * (group === a.distantTrails ? 3.6 : 1.65);
        ss.speed = 10.5 + a.rand() * 6.0;
        ss.key = a.rand() < 0.57 ? 0 : 1;
      }
    }
  }

  _emitterPoint(em, lx, ly) {
    // Local particle -> emitter -> container -> Spine units (before bone).
    const ev = quatRotateVec3(em.rot, [lx, ly, 0]);
    const cx = (ev[0] + em.pos[0]) * em.parentScale;
    const cy = (ev[1] + em.pos[1]) * em.parentScale;
    const pv = quatRotateVec3(em.parentQuat, [cx, cy, 0]);
    const bx = (pv[0] + em.parentPos[0]) * 100.0;
    const by = (pv[1] + em.parentPos[1]) * 100.0;
    return [bx, by];
  }

  _bindInterleaved(prog) {
    const gl = this.gl;
    gl.enableVertexAttribArray(prog.a_pos);
    gl.vertexAttribPointer(prog.a_pos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(prog.a_uv);
    gl.vertexAttribPointer(prog.a_uv, 2, gl.FLOAT, false, 16, 8);
  }

  _flushBillboards(count) {
    const gl = this.gl;
    gl.bufferData(gl.ARRAY_BUFFER, this.batchVerts.subarray(0, count * 32), gl.STREAM_DRAW);
    gl.drawElements(gl.TRIANGLES, count * 6, gl.UNSIGNED_SHORT, 0);
  }

  _renderEmitterList(list, mvp, skeleton) {
    const a = this.active;
    if (!a || !list.length) return;
    const gl = this.gl;
    const prog = this.progAdd;
    gl.enable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(prog.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(prog.u_tex, 0);
    gl.uniformMatrix4fv(prog.u_mvp, false, mvp);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.batchIBO);
    gl.enableVertexAttribArray(prog.a_pos);
    gl.enableVertexAttribArray(prog.a_uv);
    gl.enableVertexAttribArray(prog.a_color);
    gl.vertexAttribPointer(prog.a_pos, 2, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(prog.a_uv, 2, gl.FLOAT, false, 32, 8);
    gl.vertexAttribPointer(prog.a_color, 4, gl.FLOAT, false, 32, 16);
    const v = this.batchVerts;

    for (const em of list) {
      const tex = a.textures[em.texFile];
      if (!tex) continue;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform4f(prog.u_uvRect, em.uvRect[0], em.uvRect[1], em.uvRect[2], em.uvRect[3]);
      gl.uniform1f(prog.u_mode, em.spread ? 2.0 : 0.0);
      gl.uniform1f(prog.u_floor, em.floor);
      const bone = em.boneName && skeleton ? skeleton.findBone(em.boneName) : null;
      const [ox, oy, xx, xy, yx, yy] = em.basis;
      let count = 0;
      for (const p of em.particles) {
        const t = Math.min(1, Math.max(0, p.age / p.life));
        const al = this._evalGradAlpha(em.colLife, t) * p.alpha;
        if (al <= 0.0) continue;
        const szMul = em.sizeLife && em.sizeLife.pts?.length ? evalCurve(em.sizeLife.pts, t) : 1.0;
        const sz = p.size * szMul * 100.0 * (em.sizeMul || 1.0);
        if (sz <= 1.0) continue;
        const bx = ox + xx * p.lx + yx * p.ly;
        const by = oy + xy * p.lx + yy * p.ly;
        const cx = bone ? bone.worldX + bone.a * bx + bone.b * by : bx;
        const cy = (bone ? bone.worldY + bone.c * bx + bone.d * by : by) + (em.yOffset || 0);
        const half = sz * 0.5;
        for (let k = 0, o = count * 32; k < 4; k++, o += 8) {
          const right = k === 1 || k === 2;
          const top = k > 1;
          v[o] = right ? cx + half : cx - half;
          v[o + 1] = top ? cy + half : cy - half;
          v[o + 2] = right ? 1 : 0;
          v[o + 3] = top ? 1 : 0;
          v[o + 4] = p.linearRGB[0];
          v[o + 5] = p.linearRGB[1];
          v[o + 6] = p.linearRGB[2];
          v[o + 7] = al;
        }
        if (++count * 32 === v.length) {
          this._flushBillboards(count);
          count = 0;
        }
      }
      if (count) this._flushBillboards(count);
    }
    gl.disableVertexAttribArray(prog.a_color);
    gl.disableVertexAttribArray(prog.a_pos);
    gl.disableVertexAttribArray(prog.a_uv);
  }

  _renderShootingStars(mvp, skeleton) {
    const a = this.active;
    if (!a || !a.shootingStars.length || !a.starMeshes) return;
    const gl = this.gl;
    const allLayer = skeleton ? skeleton.findBone("All_Layer") : null;
    const ox = allLayer ? allLayer.worldX : 0;
    const oy = allLayer ? allLayer.worldY : 962;

    const mA = a.starMeshes["FX_MESH_CH0294_StarLine_test01a"];
    const mB = a.starMeshes["FX_MESH_CH0294_StarLine_test01b"];
    const mD = a.starMeshes["FX_MESH_CH0294_StarLine_test01d"];
    const tTrail = a.textures["FX_TEX_Trail_Flare_01h.png"];
    const tGrad = a.textures["FX_TEX_Grad_02h.png"];
    const tGlow = a.textures["FX_TEX_Glow_Trail_01a.png"];
    const tMask = a.textures["FX_TEX_Gra_W_05Clamp.png"];
    const tFlare = a.textures["FX_TEX_Flare_17b.png"];
    if (!mA || !mB || !mD || !tTrail || !tGrad || !tGlow || !tMask || !tFlare) return;

    // In these meshes the flare sits at the negative-Y end, not at the
    // transform origin. Use that shared tip as the pivot for all three layers.
    const tip = mA.pos[1];
    const drawStarMesh = (mesh, ss, headX, headY, prog, width, length, shift = 0.0) => {
      const pos = mesh.pos, uv = mesh.uv, out = mesh.projBuf;
      const scale = ss.size;
      for (let i = 0; i < mesh.vCount; i++) {
        let side = pos[i * 3] * width;
        let axis = (tip - pos[i * 3 + 1]) * length + shift;
        if (mesh === mB) {
          // Billboard roll relative to the tilted streak.
          const x = side;
          side = 0.96617 * x + 0.25790 * axis;
          axis = 0.96617 * axis - 0.25790 * x;
        }
        const o = i * 4;
        out[o]     = ox + (headX + (ss.dirX[0] * side + ss.dirZ[0] * axis) * scale) * 100.0;
        out[o + 1] = oy + (headY + (ss.dirX[1] * side + ss.dirZ[1] * axis) * scale) * 100.0;
        out[o + 2] = uv[i * 2];
        out[o + 3] = uv[i * 2 + 1];
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, out, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indexBuffer);
      this._bindInterleaved(prog);
      gl.uniformMatrix4fv(prog.u_mvp, false, mvp);
      gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(prog.a_pos);
      gl.disableVertexAttribArray(prog.a_uv);
    };

    gl.enable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.blendFunc(gl.ONE, gl.ONE);

    // Intersect each prefab flight axis with the local sky at the head height.
    const trackX = (ss, y) => ss.pos[0] + ss.dirX[0] * ss.lateral +
      (y - ss.pos[1] - ss.dirX[1] * ss.lateral) * ss.dirZ[0] / ss.dirZ[1];
    const p = this.progStarline;
    const bindTrail = (main, mask, mode) => {
      gl.useProgram(p.program);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, main); gl.uniform1i(p.u_main, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mask); gl.uniform1i(p.u_mask, 1);
      gl.uniform1f(p.u_mode, mode);
    };
    bindTrail(tTrail, tGrad, 2.0);
    for (const ss of a.distantTrails) {
      const t = ss.age / ss.dur;
      const y = 10.0 + ss.dirZ[1] * ss.age * ss.speed * 0.68;
      const fade = Math.min(1.0, t * 6.0, (1.0 - t) * 4.0);
      const s = ss.smallMesh ? 1.6 : 1.0;
      gl.uniform4f(p.u_color, ...ss.trail[ss.key], fade * (ss.key ? 0.046 : 0.48));
      drawStarMesh(mA, ss, trackX(ss, y), y, p, 1.85 * s, 0.82 * s);
    }

    for (const ss of a.shootingStars) {
      if (ss.age >= ss.life) continue;
      // Project the distant sky layer separately from particle dimensions.
      // Let the authored fade run as the head leaves the visible sky.
      const age = ss.age / ss.life;
      const ramp = Math.min(1.0, ss.age / 0.55);
      const t = Math.max(0.0, 1.0 - (1.0 - age) * 6.0);
      const trailLife = ramp * this._evalGradAlpha(ss.trailLife, t);
      const headLife = ramp * this._evalGradAlpha(ss.headLife, t);
      const y = ss.top + ss.dirZ[1] * ss.speed * ss.age * 0.15;
      const x = trackX(ss, y);
      const s = ss.smallMesh ? 1.65 : 1.0;

      // test01a: full-length colored tail and its short, hot central filament.
      bindTrail(tTrail, tGrad, 0.0);
      gl.uniform4f(p.u_color, ...ss.trail[ss.key], trailLife * (ss.key ? 0.18 : 0.79));
      drawStarMesh(mA, ss, x, y, p, 2.04 * s, 0.85 * s);
      if (ss.key === 1) {
        // Cyan scatter at the cool end of the blue trail.
        gl.uniform4f(p.u_color, 0.12, 0.20, 0.129, trailLife);
        drawStarMesh(mA, ss, x, y, p, 2.34 * s, 0.81 * s);
      }
      gl.uniform1f(p.u_mode, 3.0);
      if (ss.key === 1) gl.uniform4f(p.u_color, 0.93, 0.98, 1.0, headLife);
      else gl.uniform4f(p.u_color, 0.70, 0.76, 0.52, headLife);
      const reach = ss.key === 1 ? 0.34 : 0.23;
      drawStarMesh(mA, ss, x, y, p, 1.28 * s, reach * s, -0.009 * s);

      // test01d: align the bright lobe of the -6x UV window with the head,
      // then apply the original negative axial pivot in particle units.
      bindTrail(tGlow, tMask, 1.0);
      gl.uniform4f(p.u_color, ...ss.glow[ss.key], headLife * 0.48);
      const lobe = (1.0 - (5.9 - 0.32) / 6.0) * -tip;
      drawStarMesh(mD, ss, x, y, p, 2.22 * s, 1.35 * s, (lobe * 1.35 + ss.pivotY) * s);
      // Low-frequency scatter from the same glow texture. Keep it on the
      // masked lobe, not a screen-space disk attached to a fixed pixel.
      if (ss.key === 0) gl.uniform4f(p.u_color, 0.244 + 0.39 * age * age * age, 0.048 + 0.03 * age * age, 0.005, headLife);
      else gl.uniform4f(p.u_color, 0.078, 0.141, 0.091, headLife);
      drawStarMesh(mD, ss, x, y, p, 2.85 * s, 1.4 * s, (lobe * 1.4 + ss.pivotY) * s);

      // test01b: alpha-masked four-point flare, registered on the same tip.
      const b = this.progAdd;
      gl.useProgram(b.program);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tFlare); gl.uniform1i(b.u_tex, 0);
      gl.uniform4f(b.u_uvRect, 0, 0, 1, 1);
      gl.uniform1f(b.u_mode, 1.0);
      gl.uniform1f(b.u_floor, 0.0);
      gl.disableVertexAttribArray(b.a_color);
      gl.vertexAttrib4f(b.a_color, ...ss.flare[ss.key], headLife);
      // A slight increase in angular size as the flare approaches the horizon.
      const flareScale = s * (1.91 + 0.83 * age * age * age) * (ss.smallMesh ? 1.175 : 1.0);
      drawStarMesh(mB, ss, x, y, b, flareScale, flareScale);
    }
  }

  renderBG(mvp, skeleton, enabled, plateMvp = mvp) {
    if (!enabled || !this.active) return;
    this._renderShootingStars(mvp, skeleton);
    this._renderEmitterList(this.active.bgEmitters, plateMvp, skeleton);
    this._restoreGL();
  }

  renderFG(mvp, skeleton, enabled) {
    if (!enabled || !this.active) return;
    this._renderEmitterList(this.active.fgEmitters, mvp, skeleton);
    this._restoreGL();
  }

  _restoreGL() {
    const gl = this.gl;
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
  }
}

// =========================================================================
// URP HDR post-processing (linear FX, Bloom, Panini, ChromaticAberration, LiftGammaGain)
// =========================================================================
class URPPostProcessor {
  constructor(gl) {
    this.gl = gl;
    this.isWebGL2 = (typeof WebGL2RenderingContext !== "undefined") && (gl instanceof WebGL2RenderingContext);
    const half = this.isWebGL2 ? null : gl.getExtension("OES_texture_half_float");
    this.halfType = this.isWebGL2 ? gl.HALF_FLOAT : half?.HALF_FLOAT_OES;
    this.useFloat = this.isWebGL2
      ? !!gl.getExtension("EXT_color_buffer_float")
      : !!(half && gl.getExtension("OES_texture_half_float_linear") && gl.getExtension("EXT_color_buffer_half_float"));
    this.progTransfer = this._compile(VS_POST_QUAD, FS_SCENE_TRANSFER);
    this.progDown = this._compile(VS_POST_QUAD, FS_BLOOM_DOWN);
    this.progUp = this._compile(VS_POST_QUAD, FS_BLOOM_UP);
    this.progComposite = this._compile(VS_POST_QUAD, FS_URP_COMPOSITE);

    this.quadVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    this.w = 0;
    this.h = 0;
    this.sceneRT = null;
    this.linearRT = null;
    this.down = [];
    this.up = [];
    // URP PrepareLiftGammaGain: remove gain luminance before adding 1 + gain.w.
    this.gains = new Map();
    for (const { ppv } of Object.values(CHARACTERS)) {
      const g = ppv.gain.map(c => 0.8 * Math.pow((c + 0.055) / 1.055, 2.4));
      const luma = g[0] * 0.2126729 + g[1] * 0.7151522 + g[2] * 0.0721750;
      this.gains.set(ppv, g.map(c => c - luma + 1.0 + ppv.gainW));
    }
  }

  _compile(vsSrc, fsSrc) {
    const gl = this.gl;
    const make = (t, src) => {
      const s = gl.createShader(t);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("URP Post Shader Error: " + gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("URP Post Link Error: " + gl.getProgramInfoLog(p));
    const prog = { program: p, a_pos: gl.getAttribLocation(p, "a_pos") };
    const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(p, i);
      prog[name] = gl.getUniformLocation(p, name);
    }
    return prog;
  }

  _createRT(w, h) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (this.useFloat) {
      const format = this.isWebGL2 ? gl.RGBA16F : gl.RGBA;
      gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, gl.RGBA, this.halfType, null);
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
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(tex);
      if (!this.useFloat) throw new Error("Incomplete URP framebuffer: " + w + "x" + h);
      this.useFloat = false;
      return this._createRT(w, h);
    }
    return { fbo, tex, w, h };
  }

  _deleteRT(rt) {
    if (!rt) return;
    this.gl.deleteFramebuffer(rt.fbo);
    this.gl.deleteTexture(rt.tex);
  }

  ensureSize(w, h) {
    if (this.w === w && this.h === h && this.sceneRT) return;
    this._deleteRT(this.sceneRT);
    this._deleteRT(this.linearRT);
    for (const rt of this.down) this._deleteRT(rt);
    for (const rt of this.up) this._deleteRT(rt);
    this.down.length = this.up.length = 0;
    this.w = w; this.h = h;
    this.sceneRT = this._createRT(w, h);
    this.linearRT = this._createRT(w, h);
    // Each upsample reads both its matching down level and the previous
    // low-resolution result. Keep destinations distinct to avoid feedback.
    const levels = 5;
    for (let i = 1; i <= levels; i++) {
      const width = Math.max(1, w >> i), height = Math.max(1, h >> i);
      this.down.push(this._createRT(width, height));
      if (i < levels) this.up.push(this._createRT(width, height));
    }
    // LobbyCameraConfigPP.FieldOfView is the vertical FOV, in degrees.
    this.viewY = Math.tan(10.0 * Math.PI / 360.0);
    this.viewX = this.viewY * w / h;
  }

  beginScene(w, h) {
    this.ensureSize(w, h);
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneRT.fbo);
    gl.viewport(0, 0, w, h);
  }

  _drawFSQuad(prog) {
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

  transferScene(toLinear, soften = false) {
    const gl = this.gl, p = this.progTransfer;
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    let source = toLinear ? this.sceneRT : this.linearRT;
    if (soften && !toLinear) {
      // The sky is out of focus. Reuse the half-resolution target before
      // Bloom, filtering linear light without thresholding the background.
      const down = this.progDown;
      this._pass(down, source, this.down[0]);
      const step = Math.max(0.5, this.h * 0.00152);
      gl.uniform2f(down.u_texel, step / this.w, step / this.h);
      gl.uniform1f(down.u_prefilter, -1.0);
      this._drawFSQuad(down);
      source = this.down[0];
    }
    this._pass(p, source, toLinear ? this.linearRT : this.sceneRT);
    gl.uniform1f(p.u_exponent, toLinear ? 2.2 : 1.0 / 2.2);
    // One small reconstruction footprint for thin foreground outlines.
    // They share the display target with Spine, not the half-size sky pass.
    const radius = soften && toLinear ? Math.max(0.18, this.h * 0.0002) : 0.0;
    gl.uniform2f(p.u_footprint, radius / this.w, radius / this.h);
    this._drawFSQuad(p);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  _bloom() {
    const gl = this.gl;
    let src = this.linearRT;
    for (let i = 0; i < this.down.length; i++) {
      this._pass(this.progDown, src, this.down[i]);
      gl.uniform1f(this.progDown.u_prefilter, i === 0 ? 1.0 : 0.0);
      this._drawFSQuad(this.progDown);
      src = this.down[i];
    }
    for (let i = this.up.length - 1; i >= 0; i--) {
      this._pass(this.progUp, src, this.up[i]);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.down[i].tex);
      gl.uniform1i(this.progUp.u_high, 1);
      this._drawFSQuad(this.progUp);
      src = this.up[i];
    }
    return src;
  }

  endAndPresent(ppv, enabled, userBloomMul) {
    const gl = this.gl;
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    const bloomInt = enabled ? ppv.bloomStrength * userBloomMul : 0.0;
    const bloom = bloomInt > 0.0 ? this._bloom() : this.linearRT;

    const pc = this.progComposite;
    this._pass(pc, this.linearRT, null);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, bloom.tex);
    gl.uniform1i(pc.u_bloom, 1);
    gl.uniform1f(pc.u_bloomInt, bloomInt);
    gl.uniform2f(pc.u_viewExtents, this.viewX, this.viewY);
    gl.uniform1f(pc.u_ca, ppv.ca);
    gl.uniform3fv(pc.u_gain, this.gains.get(ppv));
    gl.uniform1f(pc.u_invGamma, 1.0 / (1.0 + ppv.gammaW));
    gl.uniform1f(pc.u_enabled, enabled ? 1.0 : 0.0);
    gl.uniform1f(pc.u_night, ppv.night ? 1.0 : 0.0);
    this._drawFSQuad(pc);

    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }
}

// =========================================================================
function makeIdleWind(skeleton) {
  const idle = skeleton.data.findAnimation("Idle_01");
  if (!idle) return null;
  const groups = [
    [/^Neck_Ribbon_01/, -0.52],
    [/^Neck_Ribbon_02/,  0.18],
    [/^(bone47|01_R_sidehair_01|bone50)/, -5.01],
    [/^bone46(?!c2)/, -2.35],
    [/^(bone14b|bone14c|bone82)/, 0.18]
  ];
  const tracks = groups.map(([pattern, offset]) => ({
    offset, curves: idle.timelines.filter(t => t.boneIndex != null &&
      pattern.test(skeleton.bones[t.boneIndex].data.name))
  }));
  // Local trim in degrees and response to the original wind curve.
  // Damp the free ends so the two streamers stay separated as they reverse.
  const trim = [
    ["Neck_Ribbon_01", -2.82], ["Neck_Ribbon_01b", 7.72, 0.55],
    ["Neck_Ribbon_01c", -12.8, 0.61, 0.28],
    ["Neck_Ribbon_02", -1.55], ["Neck_Ribbon_02b", 1.9, 0.75],
    ["Neck_Ribbon_02c", -4.9, 0.71, 0.05],
    ["01_R_sidehair_01", 7.68], ["01_R_sidehair_01b", -7.7],
    ["01_R_sidehair_01c", -9.3, 0.71],
    ["bone47b", 0.2], ["bone47d", -2.7], ["bone47e", -1.3],
    ["bone46e2", -2.55], ["bone46e2b", 1.75], ["bone46e2c", 0.65],
    ["bone46e2d", -2.0, 0.64], ["bone46f", -4.4]
  ].map(([name, turn, gain = 1, stretch = 1]) => ({
    bone: skeleton.findBone(name), turn, gain, stretch
  }));
  return entry => {
    if (!entry || entry.animation !== idle) return;
    const mix = entry.mixingFrom && entry.mixDuration > 0
      ? Math.min(1, entry.mixTime / entry.mixDuration) : 1;
    const time = entry.getAnimationTime();
    for (const { curves, offset } of tracks) {
      const phase = (time + offset + idle.duration) % idle.duration;
      for (const curve of curves) {
        curve.apply(skeleton, -1, phase, null, mix, spine.MixBlend.replace, spine.MixDirection.mixIn);
      }
    }
    for (const { bone, turn, gain, stretch } of trim) {
      bone.rotation += (turn + (bone.rotation - bone.data.rotation) * (gain - 1)) * mix;
      if (stretch !== 1) {
        bone.scaleX += (bone.scaleX - bone.data.scaleX) * (stretch - 1) * mix;
        bone.scaleY += (bone.scaleY - bone.data.scaleY) * (stretch - 1) * mix;
      }
    }
  };
}

export {CHARACTERS, OfficialMikaHaloFX, OfficialSceneFX, URPPostProcessor, makeIdleWind};
