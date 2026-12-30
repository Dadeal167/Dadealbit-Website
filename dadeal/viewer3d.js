import {resourceURL} from './resource-base.js?v=web3d3';
// Three.js interactive 3D chibi (SD) viewer with authentic Blue Archive anime cel shading,
// official OL smooth-normal inverted-hull ink outlines, weapon toggle, dynamic 3D furniture,
// multi-character combo stage (furniture & victory interactions), and real 3D Halos + FX.
import * as THREE from './vendor/three/three.module.min.js';
import {GLTFLoader} from './vendor/three/GLTFLoader.js';
import {OrbitControls} from './vendor/three/OrbitControls.js';

const ANIM_LABELS = {
  Cafe_Idle: '咖啡厅待机',
  Cafe_Walk: '散步',
  Cafe_Reaction: '互动反应',
  Formation_Idle: '编队待机',
  Formation_Pickup: '拎起来',
  Victory_Start: '胜利演出',
  Victory_End: '胜利待机',
  Victory_Start_Random: '彩蛋胜利',
  Victory_End_Random: '彩蛋待机',
  Victory_Start_Interaction: '联动胜利',
  Victory_End_Interaction: '联动待机',
  Victory_Start_Interaction_01: '联动胜利①',
  Victory_End_Interaction_01: '联动待机①',
  Victory_Start_Interaction_02: '联动胜利②',
  Victory_End_Interaction_02: '联动待机②',
  Normal_Idle: '战斗待机',
};

const ONE_SHOT_PREFIXES = ['Cafe_Reaction', 'Victory_Start'];

const THEMES = [
  {name: '晨光蓝', top: '#eef4ff', bottom: '#cdddf9', floor: '#8eaee8'},
  {name: '咖啡厅', top: '#fff7ee', bottom: '#f2e1cf', floor: '#cfa885'},
  {name: '星幕夜', top: '#1a2242', bottom: '#0e142a', floor: '#556cb6'},
];

function isOneShotClip(name) {
  return ONE_SHOT_PREFIXES.some(p => name === p || name.startsWith(p + '_'));
}

function makeDummyWhiteTex() {
  const tex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

function makeDummyBlackTex() {
  const tex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

function cropMaskSpriteTex(img, sx, sy, sw, sh, gamma = 0.85) {
  const c = document.createElement('canvas');
  c.width = sw;
  c.height = sh;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  const id = ctx.getImageData(0, 0, sw, sh);
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = Math.pow(d[i] / 255, gamma);
    d[i] = 255;
    d[i + 1] = 255;
    d[i + 2] = 255;
    d[i + 3] = Math.round(Math.min(1, lum * 1.15) * 255);
  }
  ctx.putImageData(id, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeSoftGlowDiscTex(innerRgba, midRgba) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.45, midRgba);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeSoftStarFlareTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  // Soft radial halo
  const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 52);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.14)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  // Crisp 4-pointed star spikes
  ctx.save();
  ctx.translate(64, 64);
  for (let rot = 0; rot < 2; rot++) {
    ctx.rotate(rot * Math.PI / 2);
    const sg = ctx.createLinearGradient(-58, 0, 58, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.38, 'rgba(255,255,255,0.55)');
    sg.addColorStop(0.5, 'rgba(255,255,255,1)');
    sg.addColorStop(0.62, 'rgba(255,255,255,0.55)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-58, 0);
    ctx.quadraticCurveTo(0, -6.5, 58, 0);
    ctx.quadraticCurveTo(0, 6.5, -58, 0);
    ctx.fill();
  }
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const FX_CURVE_TS = [0.0, 0.2, 0.5, 0.8, 1.0];
function evalCurve5(vals, u) {
  if (!vals || vals.length < 2) return 1.0;
  if (u <= 0) return vals[0];
  if (u >= 1) return vals[vals.length - 1];
  for (let i = 0; i < FX_CURVE_TS.length - 1; i++) {
    const t0 = FX_CURVE_TS[i], t1 = FX_CURVE_TS[i + 1];
    if (u <= t1) {
      const f = (u - t0) / (t1 - t0);
      return vals[i] + (vals[i + 1] - vals[i]) * f;
    }
  }
  return vals[vals.length - 1];
}

function evalColorCurve5(cols, u, outArr) {
  if (!cols || cols.length < 2) {
    outArr[0] = outArr[1] = outArr[2] = 1.0;
    return;
  }
  if (u <= 0) {
    outArr[0] = cols[0][0]; outArr[1] = cols[0][1]; outArr[2] = cols[0][2];
    return;
  }
  if (u >= 1) {
    const last = cols[cols.length - 1];
    outArr[0] = last[0]; outArr[1] = last[1]; outArr[2] = last[2];
    return;
  }
  for (let i = 0; i < FX_CURVE_TS.length - 1; i++) {
    const t0 = FX_CURVE_TS[i], t1 = FX_CURVE_TS[i + 1];
    if (u <= t1) {
      const f = (u - t0) / (t1 - t0);
      const a = cols[i], b = cols[i + 1];
      outArr[0] = a[0] + (b[0] - a[0]) * f;
      outArr[1] = a[1] + (b[1] - a[1]) * f;
      outArr[2] = a[2] + (b[2] - a[2]) * f;
      return;
    }
  }
}

function srgbChannelToLin(v) {
  const x = Math.max(0, Number(v) || 0);
  if (x <= 1.0) return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  return Math.pow((x + 0.055) / 1.055, 2.4);
}

function srgbColor(arr, fallbackHex = 0xffffff, allowHdr = false) {
  const c = new THREE.Color();
  if (Array.isArray(arr) && arr.length >= 3) {
    let r = Math.max(0, Number(arr[0]) || 0);
    let g = Math.max(0, Number(arr[1]) || 0);
    let b = Math.max(0, Number(arr[2]) || 0);
    if (!allowHdr) {
      r = Math.min(1, r); g = Math.min(1, g); b = Math.min(1, b);
    }
    c.setRGB(srgbChannelToLin(r), srgbChannelToLin(g), srgbChannelToLin(b));
  } else {
    c.setHex(fallbackHex);
  }
  return c;
}

function srgbVec4ToLin(arr, fallback = [0.85, 0.78, 0.78, 0.75]) {
  const a = Array.isArray(arr) && arr.length >= 4 ? arr : fallback;
  return new THREE.Vector4(
    srgbChannelToLin(a[0]),
    srgbChannelToLin(a[1]),
    srgbChannelToLin(a[2]),
    srgbChannelToLin(a[3])
  );
}

function arrToVec4(arr, fallback = [0.2, 0.2, 0.2, 0.2]) {
  const a = Array.isArray(arr) && arr.length >= 4 ? arr : fallback;
  return new THREE.Vector4(Number(a[0]) || 0, Number(a[1]) || 0, Number(a[2]) || 0, Number(a[3]) || 0);
}

/**
 * Official Blue Archive MX/C-Halo/UnlitTextured shader supporting exact _Tint, _GlowMaskColor0, _GlowTint0 & _GlowStrength0!
 */
function createHaloCoreMaterial(baseMap, haloGlow = {}, haloMat = null) {
  const tintArr = haloMat?.tint || [1, 1, 1];
  const gMaskArr = haloMat?.gMask || haloGlow?.mask || [1, 1, 1];
  const gTintArr = haloMat?.gTint || haloGlow?.tint || [0, 0, 0];
  const gStr = Number(haloMat?.gStr ?? (haloGlow?.tint ? 1.0 : 0.0)) || 0.0;
  const gStrict = Number(haloMat?.gStrict ?? 6.0) || 6.0;

  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: {value: baseMap},
      uTint: {value: srgbColor(tintArr, 0xffffff, true)},
      uGlowMask: {value: srgbColor(gMaskArr, 0xffffff, false)},
      uGlowTint: {value: srgbColor(gTintArr, 0x000000, true)},
      uGlowStr: {value: gStr},
      uGlowStrict: {value: gStrict},
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vPosW;
      void main() {
        vUv = uv;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPosW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uTint;
      uniform vec3 uGlowMask;
      uniform vec3 uGlowTint;
      uniform float uGlowStr;
      uniform float uGlowStrict;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vPosW;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        vec3 col = tex.rgb * uTint;
        if (uGlowStr > 0.01) {
          vec3 d = uGlowMask - tex.rgb;
          float gm = clamp(1.0 - dot(d, d) * uGlowStrict, 0.0, 1.0);
          col += uGlowTint * (gm * uGlowStr * 0.48);
        }
        col *= 1.06;
        // Soft hue-preserving HDR rolloff so HDR halos (e.g. Mika & Armed Hoshino) stay bright luminous pastel
        float pk = max(max(col.r, col.g), col.b);
        if (pk > 1.0) {
          col = col * (1.0 + 0.16 * log2(pk)) / (pk + 0.16 * log2(pk));
        }
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), clamp(tex.a * 0.98, 0.0, 1.0));
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
  });
}

function createHaloTrailMaterial(gradMap, maskMap, timeUniform) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uGrad: {value: gradMap},
      uMask: {value: maskMap},
      uTime: timeUniform,
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uGrad;
      uniform sampler2D uMask;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec3 gradCol = texture2D(uGrad, vUv).rgb;
        vec2 maskUv = vec2(fract(vUv.x * 2.0 - uTime * 0.18), vUv.y);
        float m = texture2D(uMask, maskUv).r;
        float tipFade = smoothstep(0.0, 0.10, vUv.x) * (1.0 - smoothstep(0.80, 1.0, vUv.x));
        float edgeFade = smoothstep(0.0, 0.08, vUv.y) * (1.0 - smoothstep(0.92, 1.0, vUv.y));
        float alpha = smoothstep(0.18, 0.42, m) * tipFade * edgeFade * 0.92;
        if (alpha < 0.02) discard;
        vec3 col = gradCol;
        col = mix(col, vec3(1.0, 0.95, 1.0), smoothstep(0.60, 0.92, m) * 0.30);
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), alpha);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/**
 * Authentic Blue Archive anime cel material built directly from disassembled official Unity shaders:
 * MX/C-General/Layer4, MX/C-General/Single, MX/C-Hair, MX/C-Face, MX/C-EyesMouth, MX/C-Weapon.
 */
function createAnimeCelMaterial(baseMap, opts = {}) {
  const {
    kind = 'body', // 'body' | 'hair' | 'face' | 'eyemouth' | 'eyebrow' | 'eyeshadow' | 'weapon' | 'furn'
    side = THREE.DoubleSide,
    maskMap = null,
    specMap = null,
    mouthMap = null,
    mouthGrid = null,
    mouthTile = null,
    mouthFlipX = null,
    matCfg = null,
    color = null,
    transparent = false,
    opacity = 1.0,
    alphaTest = 0.0,
    dummyWhite,
    dummyBlack,
    lightDir,
  } = opts;

  const isFace = kind === 'face';
  const isEyeMouth = kind === 'eyemouth';
  const isEyeAux = kind === 'eyebrow' || kind === 'eyeshadow';
  const isHair = kind === 'hair';
  const isWeapon = kind === 'weapon';
  const isFurn = kind === 'furn';
  const isBody = kind === 'body';

  const baseColor = color ? color.clone() : (matCfg?.tint ? srgbColor(matCfg.tint, 0xffffff, false) : new THREE.Color(0xffffff));

  const mat = new THREE.MeshBasicMaterial({
    map: baseMap || null,
    color: baseColor,
    side,
    transparent: !!transparent,
    opacity,
    alphaTest: alphaTest || 0,
    depthWrite: !transparent,
  });

  const texW = Math.max(1, baseMap?.image?.width || baseMap?.image?.naturalWidth || 256);
  const texH = Math.max(1, baseMap?.image?.height || baseMap?.image?.naturalHeight || 256);
  const maskW = Math.max(1, maskMap?.image?.width || maskMap?.image?.naturalWidth || 256);
  const maskH = Math.max(1, maskMap?.image?.height || maskMap?.image?.naturalHeight || 256);
  const mouthW = Math.max(1, mouthMap?.image?.width || mouthMap?.image?.naturalWidth || 512);
  const mouthH = Math.max(1, mouthMap?.image?.height || mouthMap?.image?.naturalHeight || 512);

  const canRefine = !transparent && baseMap && texW > 8 && texH > 8;
  const sharpByKind = {
    eyemouth: 0.56,
    weapon: 0.52,
    body: 0.44,
    hair: 0.42,
    furn: 0.40,
    face: 0.34,
    eyebrow: 0.30,
    eyeshadow: 0.25,
  };
  const smoothByKind = {
    face: 0.70,
    eyemouth: 0.54,
    body: 0.52,
    hair: 0.54,
    furn: 0.42,
    weapon: 0.32,
    eyebrow: 0.28,
    eyeshadow: 0.28,
  };

  // Official per-material shading parameters (from /studio-materials.json)
  const useLayer4 = isBody && !!matCfg?.layer4;
  // A Layer4 field is a vector. Number([a,b,c,d]) is NaN even when the
  // corresponding scalar is only a fallback for an unmasked submesh.
  const scalar = (v, fallback) => {
    const x = Array.isArray(v) ? v[0] : v;
    return Number.isFinite(x) ? x : fallback;
  };
  const stR = srgbVec4ToLin(matCfg?.stR, [0.95, 0.76, 0.78, 0.65]);
  const stG = srgbVec4ToLin(matCfg?.stG, [0.80, 0.72, 0.74, 0.62]);
  const stB = srgbVec4ToLin(matCfg?.stB, [0.82, 0.84, 0.84, 0.70]);
  const sTh4 = arrToVec4(matCfg?.sTh, [0.20, 0.25, 0.30, 0.35]);
  const rimM4 = arrToVec4(matCfg?.rimM, [3.0, 3.0, 5.0, 5.0]);
  const rimS4 = arrToVec4(matCfg?.rimS, [1.0, 1.0, 1.0, 1.0]);

  const fallbackShadow = isFace
    ? 0xf6d4d8
    : isHair
      ? 0xe8b0ca
      : isWeapon
        ? 0xa8aab4
        : isFurn
          ? 0xdce2f0
          : 0xdfd4e2;
  const shadowTint = srgbColor(matCfg?.sTint, fallbackShadow, false);
  const twoSideTint = srgbColor(matCfg?.two, 0xffffff, false);
  const shadowThresh = scalar(matCfg?.sTh, isFace ? 0.7 : isHair ? 0.55 : isWeapon ? 0.5 : 0.25);
  const maskSens = Number(matCfg?.mSens ?? 1.0);

  // Hair anisotropic specular (exact MX/C-Hair parameters)
  const spDirArr = matCfg?.spDir || [0.4, 0.0, 0.0];
  const spDir = new THREE.Vector3(Number(spDirArr[0]) || 0, Number(spDirArr[1]) || 0, Number(spDirArr[2]) || 0);
  const spTopM = Number(matCfg?.spTopM ?? 3.0);
  const spTopL = Number(matCfg?.spTopL ?? 2.0);
  const spBotA = Number(matCfg?.spBotA ?? 0.3);
  const spBotM = Number(matCfg?.spBotM ?? 11.0);
  const spStr = Number(matCfg?.spStr ?? 0.5);

  // Face local light dir (Unity -> glTF mirrors X)
  const fDirArr = matCfg?.sDir || [-0.342, 0.94, 0.0];
  const faceLightDir = new THREE.Vector3(-fDirArr[0], fDirArr[1], fDirArr[2]);
  if (!(faceLightDir.lengthSq() > 1e-6)) faceLightDir.set(0.342, 0.94, 0);
  faceLightDir.normalize();

  // Official Mask.B self-emission (Body/Hair) & Weapon GlowMaskColor0 glow
  const glowTint = srgbColor(matCfg?.gTint, 0x000000, true);
  const glowStrength = Number(matCfg?.gStr ?? 0.0) || 0.0;
  const wpnGlowMask = srgbColor(matCfg?.gMask, 0xffffff, false);
  const wpnGlowStrict = Number(matCfg?.gStrict ?? 3.0) || 3.0;
  const wpnSpecStr = Number(matCfg?.spStr ?? 0.35) || 0.0;
  const wpnSpecCol = srgbColor(matCfg?.spCol, 0xffffff, false);

  const rimM = scalar(matCfg?.rimM, 5.0);
  const rimL = scalar(matCfg?.rimL, 4.0);
  const rimS = scalar(matCfg?.rimS, 1.0);

  const uniforms = {
    uLightDir: {value: lightDir},
    uFaceLightDir: {value: faceLightDir},
    uShadowTint: {value: shadowTint},
    uTwoSideTint: {value: twoSideTint},
    uStR: {value: stR},
    uStG: {value: stG},
    uStB: {value: stB},
    uSTh4: {value: sTh4},
    uRimM4: {value: rimM4},
    uRimS4: {value: rimS4},
    uViewStrength: {value: arrToVec4(matCfg?.vStr, [0,0,0,0])},
    uViewPower: {value: arrToVec4(matCfg?.vPow, [1,1,1,1])},
    uInvViewStrength: {value: arrToVec4(matCfg?.ivStr, [0,0,0,0])},
    uInvViewPower: {value: arrToVec4(matCfg?.ivPow, [1,1,1,1])},
    uSTh: {value: shadowThresh},
    uMaskSens: {value: maskSens},
    uRimM: {value: rimM},
    uRimL: {value: rimL},
    uRimS: {value: rimS},
    uSpDir: {value: spDir},
    uSpTopM: {value: spTopM},
    uSpTopL: {value: spTopL},
    uSpBotA: {value: spBotA},
    uSpBotM: {value: spBotM},
    uSpStr: {value: spStr},
    uMaskMap: {value: maskMap || dummyWhite},
    uSpecMap: {value: specMap || dummyBlack},
    uMouthMap: {value: mouthMap || dummyBlack},
    uMouthGrid: {value: mouthGrid || new THREE.Vector2(8, 8)},
    uMouthTile: {value: mouthTile || new THREE.Vector2(0, 3)},
    uMouthFlipX: mouthFlipX || {value: 0.0},
    uGlowTint: {value: glowTint},
    uGlowStrength: {value: glowStrength},
    uWpnGlowMask: {value: wpnGlowMask},
    uWpnGlowStrict: {value: wpnGlowStrict},
    uWpnSpecStr: {value: wpnSpecStr},
    uWpnSpecCol: {value: wpnSpecCol},
    uTexSize: {value: new THREE.Vector2(texW, texH)},
    uMaskSize: {value: new THREE.Vector2(maskW, maskH)},
    uMouthSize: {value: new THREE.Vector2(mouthW, mouthH)},
    uSharpness: {value: canRefine ? (sharpByKind[kind] ?? 0.42) : 0.0},
    uSmoothness: {value: canRefine ? (smoothByKind[kind] ?? 0.48) : 0.0},
    uHasMask: {value: maskMap ? 1.0 : 0.0},
    uHasSpec: {value: specMap ? 1.0 : 0.0},
    uHasMouth: {value: isEyeMouth && mouthMap ? 1.0 : 0.0},
    uUseLayer4: {value: useLayer4 ? 1.0 : 0.0},
    uMode: {value: isEyeMouth ? 5.0 : isEyeAux ? 6.0 : isFace ? 1.0 : isHair ? 2.0 : isWeapon ? 3.0 : isFurn ? 4.0 : 0.0},
  };

  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        #if !defined( USE_COLOR_ALPHA ) && !defined( USE_COLOR )
          attribute vec4 color;
        #endif
        varying vec3 vWorldNormalBA;
        varying vec3 vWorldPosBA;
        varying vec2 vUvBA;
        varying float vColAlphaBA;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        #if defined( USE_ENVMAP ) || defined( USE_SKINNING )
          vec3 nObjBA = objectNormal;
        #else
          vec3 nObjBA = normal;
        #endif
        vWorldNormalBA = inverseTransformDirection(normalMatrix * nObjBA, viewMatrix);
        vec4 wpBA = modelMatrix * vec4(transformed, 1.0);
        vWorldPosBA = wpBA.xyz;
        vUvBA = uv;
        vColAlphaBA = color.a;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uLightDir;
        uniform vec3 uFaceLightDir;
        uniform vec3 uShadowTint;
        uniform vec3 uTwoSideTint;
        uniform vec4 uStR;
        uniform vec4 uStG;
        uniform vec4 uStB;
        uniform vec4 uSTh4;
        uniform vec4 uRimM4;
        uniform vec4 uRimS4;
        uniform vec4 uViewStrength;
        uniform vec4 uViewPower;
        uniform vec4 uInvViewStrength;
        uniform vec4 uInvViewPower;
        uniform float uSTh;
        uniform float uMaskSens;
        uniform float uRimM;
        uniform float uRimL;
        uniform float uRimS;
        uniform vec3 uSpDir;
        uniform float uSpTopM;
        uniform float uSpTopL;
        uniform float uSpBotA;
        uniform float uSpBotM;
        uniform float uSpStr;
        uniform sampler2D uMaskMap;
        uniform sampler2D uSpecMap;
        uniform sampler2D uMouthMap;
        uniform vec2 uMouthGrid;
        uniform vec2 uMouthTile;
        uniform float uMouthFlipX;
        uniform vec3 uGlowTint;
        uniform float uGlowStrength;
        uniform vec3 uWpnGlowMask;
        uniform float uWpnGlowStrict;
        uniform float uWpnSpecStr;
        uniform vec3 uWpnSpecCol;
        uniform vec2 uTexSize;
        uniform vec2 uMaskSize;
        uniform vec2 uMouthSize;
        uniform float uSharpness;
        uniform float uSmoothness;
        uniform float uHasMask;
        uniform float uHasSpec;
        uniform float uHasMouth;
        uniform float uUseLayer4;
        uniform float uMode;
        varying vec3 vWorldNormalBA;
        varying vec3 vWorldPosBA;
        varying vec2 vUvBA;
        varying float vColAlphaBA;

        // Keep the toon boundary in place; widen just the transition when
        // its footprint would be smaller than a screen pixel.
        float celShadowBA(float key, float width) {
          float edge = clamp(fwidth(key) * 0.6, width * 0.72, 0.18);
          return smoothstep(-edge, edge, -key - width * 0.5);
        }

        vec4 sampleCatmullRom5BA(sampler2D tex, vec2 uv, vec2 tSize) {
          vec2 texPos = uv * tSize - 0.5;
          vec2 f = fract(texPos);
          vec2 base = texPos - f;
          vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
          vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
          vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
          vec2 w3 = f * f * (-0.5 + 0.5 * f);
          vec2 w12 = w1 + w2;
          vec2 off12 = w2 / max(w12, vec2(1e-5));
          vec2 tc0  = (base - 0.5) / tSize;
          vec2 tc12 = (base + 0.5 + off12) / tSize;
          vec2 tc3  = (base + 2.5) / tSize;
          float c0 = w12.x * w0.y;
          float c1 = w0.x  * w12.y;
          float c2 = w12.x * w12.y;
          float c3 = w3.x  * w12.y;
          float c4 = w12.x * w3.y;
          vec4 acc =
            texture2D(tex, vec2(tc12.x, tc0.y))  * c0 +
            texture2D(tex, vec2(tc0.x,  tc12.y)) * c1 +
            texture2D(tex, vec2(tc12.x, tc12.y)) * c2 +
            texture2D(tex, vec2(tc3.x,  tc12.y)) * c3 +
            texture2D(tex, vec2(tc12.x, tc3.y))  * c4;
          return acc / (c0 + c1 + c2 + c3 + c4);
        }

        vec4 sampleCatmullRom5ClampedBA(sampler2D tex, vec2 uv, vec2 tSize, vec2 uvMin, vec2 uvMax) {
          vec2 texPos = uv * tSize - 0.5;
          vec2 f = fract(texPos);
          vec2 base = texPos - f;
          vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
          vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
          vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
          vec2 w3 = f * f * (-0.5 + 0.5 * f);
          vec2 w12 = w1 + w2;
          vec2 off12 = w2 / max(w12, vec2(1e-5));
          vec2 tc0  = clamp((base - 0.5) / tSize, uvMin, uvMax);
          vec2 tc12 = clamp((base + 0.5 + off12) / tSize, uvMin, uvMax);
          vec2 tc3  = clamp((base + 2.5) / tSize, uvMin, uvMax);
          float c0 = w12.x * w0.y;
          float c1 = w0.x  * w12.y;
          float c2 = w12.x * w12.y;
          float c3 = w3.x  * w12.y;
          float c4 = w12.x * w3.y;
          vec4 acc =
            texture2D(tex, vec2(tc12.x, tc0.y))  * c0 +
            texture2D(tex, vec2(tc0.x,  tc12.y)) * c1 +
            texture2D(tex, vec2(tc12.x, tc12.y)) * c2 +
            texture2D(tex, vec2(tc3.x,  tc12.y)) * c3 +
            texture2D(tex, vec2(tc12.x, tc3.y))  * c4;
          vec4 outC = acc / (c0 + c1 + c2 + c3 + c4);
          return vec4(max(outC.rgb, vec3(0.0)), clamp(outC.a, 0.0, 1.0));
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
          vec4 sampledDiffuseColor = texture2D( map, vMapUv );
          if (uSharpness > 0.001) {
            vec2 duvBA = max(abs(dFdx(vMapUv)), abs(dFdy(vMapUv))) * uTexSize;
            float magBA = 1.0 - smoothstep(0.42, 1.38, max(duvBA.x, duvBA.y));
            if (magBA > 0.02) {
              vec4 bicBA = sampleCatmullRom5BA(map, vMapUv, uTexSize);
              vec2 stBA = 0.72 / uTexSize;
              vec3 cNBA = texture2D(map, vMapUv + vec2(0.0, stBA.y)).rgb;
              vec3 cSBA = texture2D(map, vMapUv - vec2(0.0, stBA.y)).rgb;
              vec3 cEBA = texture2D(map, vMapUv + vec2(stBA.x, 0.0)).rgb;
              vec3 cWBA = texture2D(map, vMapUv - vec2(stBA.x, 0.0)).rgb;
              vec3 mnBA = min(min(min(cNBA, cSBA), min(cEBA, cWBA)), sampledDiffuseColor.rgb);
              vec3 mxBA = max(max(max(cNBA, cSBA), max(cEBA, cWBA)), sampledDiffuseColor.rgb);
              vec3 avgBA = 0.25 * (cNBA + cSBA + cEBA + cWBA);
              vec3 mnP = sqrt(max(mnBA, vec3(0.0)));
              vec3 mxP = sqrt(max(mxBA, vec3(0.0)));
              vec3 bicP = sqrt(max(bicBA.rgb, vec3(0.0)));
              vec3 avgP = sqrt(max(avgBA, vec3(0.0)));
              float contrastBA = max(mxP.r - mnP.r, max(mxP.g - mnP.g, mxP.b - mnP.b));
              float flatMaskBA = 1.0 - smoothstep(0.018, 0.085, contrastBA);
              vec3 refinedP = mix(bicP, mix(bicP, avgP, 0.42), flatMaskBA * uSmoothness);
              float edgeMaskBA = smoothstep(0.072, 0.22, contrastBA);
              vec3 sharpP = refinedP + (refinedP - avgP) * (uSharpness * edgeMaskBA);
              sharpP = clamp(sharpP, mnP, mxP);
              sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, sharpP * sharpP, magBA);
            }
          }
          diffuseColor *= sampledDiffuseColor;
        #endif`
      )
      .replace(
        '#include <opaque_fragment>',
        `vec3 N = normalize(vWorldNormalBA);
        bool isBackBA = !gl_FrontFacing;
        if (isBackBA) N = -N;
        vec3 L = normalize(uLightDir);
        vec3 V = normalize(cameraPosition - vWorldPosBA);
        float ndl = dot(N, L);
        float ndv = dot(N, V);
        vec3 baseCol = outgoingLight;
        vec3 litCol = baseCol;

        // Mode 5: MX/C-EyesMouth (exact official unshadowed eyes & full [0..0.25, 0.75..1.0] mouth quad + horizontal flip!)
        if (uMode > 4.5 && uMode < 5.5) {
          if (uHasMouth > 0.5 && vUvBA.x < 0.249 && vUvBA.y > 0.751) {
            vec2 localUv = clamp(vec2(vUvBA.x * 4.0, (vUvBA.y - 0.75) * 4.0), vec2(0.015), vec2(0.985));
            if (uMouthFlipX > 0.5) localUv.x = 1.0 - localUv.x;
            vec2 tileOrigin = vec2(uMouthTile.x, uMouthGrid.y - 1.0 - uMouthTile.y) / uMouthGrid;
            vec2 tileStep = 1.0 / uMouthGrid;
            vec2 tileUv = tileOrigin + localUv * tileStep;
            vec2 halfPx = 0.55 / uMouthSize;
            vec4 mSample = sampleCatmullRom5ClampedBA(uMouthMap, tileUv, uMouthSize, tileOrigin + halfPx, tileOrigin + tileStep - halfPx);
            baseCol = mix(baseCol, mSample.rgb, mSample.a);
          }
          litCol = baseCol;
        } else if (uMode > 5.5) {
          // Mode 6: MX/C-Eyebrow / Eyeshadow (unshadowed crisp overlay)
          litCol = baseCol;
        } else {
          // Sample official _MaskTex (5-tap smooth on G channel to eliminate DXT1 block staircasing)
          // Official Unity MX/C-Face declares _MaskTex = "black" (maskG = 0 -> maskBias = +1.0 -> seamless bright face matching EyeMouth!)
          vec4 maskRaw = vec4(0.0, 0.0, 0.0, 0.0);
          float maskG = (uMode > 0.5 && uMode < 1.5) ? 0.0 : 0.5;
          if (uHasMask > 0.5) {
            maskRaw = texture2D(uMaskMap, vUvBA);
            vec2 msBA = 1.0 / uMaskSize;
            maskG = (
              maskRaw.g * 2.0 +
              texture2D(uMaskMap, vUvBA + vec2(msBA.x, 0.0)).g +
              texture2D(uMaskMap, vUvBA - vec2(msBA.x, 0.0)).g +
              texture2D(uMaskMap, vUvBA + vec2(0.0, msBA.y)).g +
              texture2D(uMaskMap, vUvBA - vec2(0.0, msBA.y)).g
            ) / 6.0;
          }
          // Official Blue Archive sign: (1.0 - 2.0 * mask.g) -> mask.g=0 bright, 0.5 neutral, 1.0 AO crease shadow!
          float maskBias = (1.0 - 2.0 * maskG) * uMaskSens;

          if (uMode > 3.5) {
            // Mode 4: Cafe Furniture — bright clean anime cel matching Blue Archive Cafe lighting
            float fKey = ndl + 0.52 * ndv - 0.14;
            float fSh = clamp(-6.0 * fKey, 0.0, 1.0);
            litCol = baseCol * mix(vec3(1.0), uShadowTint, fSh * 0.85);
          } else if (uMode > 2.5) {
            // Mode 3: MX/C-Weapon (crisp cel + specular + official _GlowMaskColor0 glow!)
            float wKey = ndl + 0.55 * ndv - uSTh;
            float wSh = clamp(-8.0 * wKey, 0.0, 1.0);
            vec3 wDiff = mix(vec3(1.0), uShadowTint, wSh);
            float wSpec = pow(max(dot(N, normalize(L + V)), 0.0), 24.0) * uWpnSpecStr * (1.0 - wSh) * 0.55;
            litCol = baseCol * (wDiff + wSpec * uWpnSpecCol);
            if (uGlowStrength > 0.01) {
              vec3 gd = uWpnGlowMask - baseCol;
              float gm = clamp(1.0 - dot(gd, gd) * uWpnGlowStrict, 0.0, 1.0);
              litCol += uGlowTint * (gm * uGlowStrength * 0.35);
            }
          } else if (uMode > 1.5) {
            // Mode 2: MX/C-Hair. Keep the strand direction and coverage separate.
            float hTerm = ndl + 0.77 * ndv + maskBias + maskRaw.r * 0.45 - uSTh;
            float roll = 1.0 - smoothstep(-0.42, 0.85, ndl + 0.18 * ndv);
            float hSh = mix(0.18 * roll, 1.0, celShadowBA(hTerm, 1.0/16.0));
            vec3 hDiff = mix(vec3(1.0), mix(uShadowTint, vec3(1.0), 0.14), hSh);
            float rimLight = clamp((1.0 - max(ndv, 0.0)) * uRimM - uRimL, 0.0, 1.0) * vColAlphaBA * uRimS;
            float rimGate = 0.30 + 0.40 * clamp(4.0 * ndl + 0.25, 0.0, 1.0);
            float hSpec = 0.0;
            if (uHasSpec > 0.5 && uSpStr > 0.01) {
              vec4 sp = texture2D(uSpecMap, vUvBA);
              vec3 strand = sp.rgb * 2.0 - 1.0;
              vec3 spN = strand / max(length(strand), 0.001);
              vec3 H = normalize(L + V);
              float d = dot(spN, H) + dot(strand, uSpDir);
              float sTop = (1.0 - d) * uSpTopM - uSpTopL;
              float bTerm = max(d, -uSpBotA) + uSpBotA;
              float sBot = bTerm * bTerm * uSpBotM;
              float band = clamp(d >= 0.0 ? sTop : sBot, 0.0, 1.0);
              float energy = band * sp.a * uSpStr * smoothstep(-0.02, 0.32, hTerm);
              hSpec = energy / (1.0 + energy);
            }
            if (isBackBA) {
              litCol = baseCol * uTwoSideTint * uShadowTint * (0.68 + 0.25 * clamp(ndl, -1.0, 1.0));
            } else {
              vec3 sheen = (0.62 * baseCol + vec3(0.10)) * hSpec;
              litCol = baseCol * (hDiff + rimLight * 0.16 * rimGate) + sheen * (0.55 + rimGate * 0.55);
            }
          } else if (uMode > 0.5) {
            // Mode 1: MX/C-Face. Leave the frontal eye and mouth plane
            // at the atlas colour; shade the jaw and authored creases.
            float faceKey = dot(N, uFaceLightDir) + 0.77 * ndv - uSTh;
            float jaw = (1.0 - smoothstep(0.32, 0.86, ndv))
                      * (1.0 - smoothstep(-0.64, 0.28, faceKey));
            float crease = uHasMask > 0.5 ? max(0.0, maskG - 0.54) * uMaskSens * 1.85 : 0.0;
            float fSh = min(0.82, max(0.54 * jaw, crease));
            litCol = baseCol * mix(vec3(1.0), uShadowTint, fSh);
          } else {
            // Mode 0: MX/C-General/Layer4 & Single (EXACT 4-layer _MaskTex.a decode from DXBC!)
            vec3 sTint = uShadowTint;
            float sTh = uSTh;
            float rM = uRimM;
            float rS = uRimS;
            float viewLight = 0.0;
            if (uUseLayer4 > 0.5) {
              // Anti-alias layer boundaries without interpolating distant layers.
              float aa = clamp(0.5 * fwidth(maskRaw.a), 0.002, 0.045);
              vec3 l = smoothstep(vec3(0.25,0.50,0.75) - aa, vec3(0.25,0.50,0.75) + aa, vec3(maskRaw.a));
              vec4 lw = vec4(1.0 - l.x, l.x - l.y, l.y - l.z, l.z);
              sTint = vec3(dot(uStR, lw), dot(uStG, lw), dot(uStB, lw));
              sTh = dot(uSTh4, lw);
              rM = dot(uRimM4, lw);
              rS = dot(uRimS4, lw);
              // Apply each material's frontal and grazing response. Some
              // layers have signed values or very high gains, so roll off
              // the contribution before adding it to the diffuse texture.
              float v = clamp(ndv, 0.0, 1.0);
              float response = dot(uViewStrength, lw) * pow(v, max(1.0, dot(uViewPower, lw)))
                             + dot(uInvViewStrength, lw) * pow(1.0-v, max(1.0, dot(uInvViewPower, lw)));
              viewLight = 0.32 * response / (1.0 + abs(response));
            }
            float bTerm = ndl + 0.77 * ndv + maskBias - sTh;
            float bSh = celShadowBA(bTerm, 0.1);
            vec3 bDiff = mix(vec3(1.0), sTint, bSh);
            float rimL = uUseLayer4 > 0.5 ? max(rM - 1.0, 0.0) : uRimL;
            float rimLight = clamp((1.0 - max(ndv, 0.0)) * rM - rimL, 0.0, 1.0) * vColAlphaBA * rS;
            float rimGate = 0.30 + 0.40 * clamp(4.0 * ndl + 0.25, 0.0, 1.0);
            if (isBackBA) {
              litCol = baseCol * uTwoSideTint * sTint * (0.68 + 0.25 * clamp(ndl, -1.0, 1.0));
            } else {
              litCol = baseCol * (bDiff + rimLight * rimGate * 0.16 + viewLight * (1.0 - 0.7*bSh));
            }
          }

          // Official Blue Archive MX/C-General & MX/C-Hair self-emission (_MaskTex.b * _GlowTint * _GlowStrength)
          if (uHasMask > 0.5 && uGlowStrength > 0.01 && uMode < 2.5) {
            float gMask = maskRaw.b;
            if (gMask > 0.02) {
              float tPeak = max(max(uGlowTint.r, uGlowTint.g), max(uGlowTint.b, 1e-4));
              vec3 pureTint = uGlowTint / tPeak;
              float gInt = clamp(tPeak * uGlowStrength * 0.42, 0.20, 1.0);
              float gCore = pow(clamp(abs(ndv), 0.0, 1.0), 1.4);
              vec3 glowCol = mix(pureTint, mix(pureTint, vec3(1.0), 0.70), gCore * 0.72);
              vec3 emissive = mix(baseCol, glowCol, 0.58 + 0.42 * gInt);
              litCol = mix(litCol, clamp(emissive, 0.0, 1.0), smoothstep(0.05, 0.45, gMask));
            }
          }
        }

        outgoingLight = clamp(litCol, 0.0, 1.0);
        #include <opaque_fragment>`
      );
  };

  if (kind === 'eyebrow' || kind === 'eyeshadow') {
    mat.polygonOffset = true;
    mat.polygonOffsetFactor = -2;
    mat.polygonOffsetUnits = -2;
  }

  return mat;
}

function createAnimeOutlineMaterial(baseMap, opts = {}) {
  const {kind = 'body', viewport, outlineTint = null} = opts;
  const mat = new THREE.MeshBasicMaterial({
    map: baseMap || null,
    color: 0xffffff,
    side: THREE.BackSide,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });

  const isFace = kind === 'face' || kind === 'eyemouth';
  const outlineScale = isFace ? 0.78 : kind === 'furn' ? 0.80 : 1.0;
  const fallbackHex = kind === 'hair' ? 0x996b88 : isFace ? 0xbd8484 : 0x7a7688;
  const tint = srgbColor(outlineTint, fallbackHex, false);

  mat.userData.uOutlineWidth = {value: outlineScale};
  if (kind !== 'furn') mat.defines = {...mat.defines, ACTOR_INK: 1};

  mat.onBeforeCompile = shader => {
    shader.uniforms.uOutlineWidth = mat.userData.uOutlineWidth;
    shader.uniforms.uViewport = {value: viewport};
    shader.uniforms.uOutlineTint = {value: tint};
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uOutlineWidth;
        uniform vec2 uViewport;
        #ifndef USE_TANGENT
          attribute vec4 tangent;
        #endif
        #if !defined( USE_COLOR_ALPHA ) && !defined( USE_COLOR )
          attribute vec4 color;
        #endif
        varying float vOlWeightBA;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec3 olDir = length(tangent.xyz) > 0.1 ? tangent.xyz : normal;
        #ifdef USE_SKINNING
          olDir = mat3(skinMatrix) * olDir;
        #endif
        vec3 viewDir = normalMatrix * olDir;
        viewDir /= max(length(viewDir), 1e-5);
        vOlWeightBA = color.a;
        #ifdef ACTOR_INK
        // Projected units per CSS pixel depend on vertical FoV and depth,
        // not on window width. Retain the artist's per-vertex brush weight.
        vec2 viewportPx = max(uViewport, vec2(1.0));
        float pixelsPerUnit = 0.5 * viewportPx.y * projectionMatrix[1][1] / max(gl_Position.w, 0.01);
        float stroke = clamp(0.68 + 0.00135 * pixelsPerUnit, 0.82, 2.05);
        vec2 projectedNormal = viewDir.xy + viewDir.z * mvPosition.xy / max(-mvPosition.z, 0.01);
        projectedNormal /= max(length(projectedNormal), 1.0);
        gl_Position.xy += projectedNormal * (2.0 * stroke * uOutlineWidth * vOlWeightBA * gl_Position.w) / viewportPx;
        #else
        float minPx = max(uViewport.y / 1440.0, 1.0) * 2.15;
        float offX = max((minPx / max(uViewport.x, 1.0)) * gl_Position.w, min(gl_Position.w * 0.0018, projectionMatrix[0][0] * 0.0076));
        float wOl = offX * uOutlineWidth * vOlWeightBA;
        gl_Position.x += viewDir.x * wOl;
        gl_Position.y += viewDir.y * wOl * (uViewport.x / max(uViewport.y, 1.0));
        #endif`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uOutlineTint;
        varying float vOlWeightBA;`
      )
      .replace(
        '#include <opaque_fragment>',
        `if (vOlWeightBA < 0.04) discard;
        #ifdef ACTOR_INK
        // Keep ink tinted on dark fabric, without a pale fringe on black hair.
        outgoingLight = mix(outgoingLight, vec3(1.0), 0.055) * uOutlineTint;
        #else
        outgoingLight *= uOutlineTint;
        #endif
        #include <opaque_fragment>`
      );
  };

  return mat;
}

// Pickup backlights in the Echelon prefabs. The same octagonal geometry is
// also used by real rings, and the same glow map by glasses and small sparks.
function pickupLightKind(em) {
  if (!em.luma || em.align) return '';
  const file = em.tex?.split('/').pop() || '';
  if (em.mesh === 'fx_ngone_01' && file === 'fx_tex_circle_ngone_01.png') return 'ngon';
  if (em.mesh === 'fx_circle_01' && file === 'fx_tex_gra_w_01.png') return 'radial';
  if (em.mesh) return '';
  if (em.blend !== 'alpha' && /fx_tex_(?:bokeh|bokhe)_/.test(file)) return 'bokeh';
  if (!em.rm && em.size >= 0.65 && /^fx_tex_circle_glow_01(?:_clamp(?:_\w+)?)?\.png$/.test(file)) return 'aura';
  return '';
}

/**
 * DSFX FX Shader Material:
 * - blend === 'add':    AdditiveBlending
 * - blend === 'premul': Official DSFX_FX_SHADER_AlphaBlend_Add (Src=One, Dst=OneMinusSrcAlpha, out.a = alpha^2 * tex.a)
 *                       -> glows additively when alpha is low/0 AND stays vivid/crisp on bright daylight when alpha is high!
 * - blend === 'alpha':  NormalBlending (crisp stickers, hearts, sweat drops, speech bubbles)
 */
function createFxShaderMaterial(tex, blend = 'premul', hdrBoost = 1.0, doubleSided = true, isLuma = false, light = '') {
  const mode = blend === 'add' ? 1 : blend === 'premul' ? 2 : 0;
  const hdr = Math.max(1.0, Number(hdrBoost) || 1.0);
  const mat = new THREE.ShaderMaterial({
    defines: light ? { PICKUP_LIGHT: 1, PICKUP_BACKLIGHT: light !== 'bokeh' } : {},
    uniforms: {
      uMap: {value: tex},
      uColor: {value: new THREE.Color(1, 1, 1)},
      uAlpha: {value: 0.0},
      uBaseA: {value: 1.0},
      // Invert export_pickup_fx.py's logarithmic encoding for the light pass.
      uHdr: {value: light ? Math.pow(2, (hdr - 1) / 0.35) : hdr},
      uLuma: {value: isLuma ? 1.0 : 0.0},
      uUvRepeat: {value: new THREE.Vector2(1, 1)},
      uUvOffset: {value: new THREE.Vector2(0, 0)},
      uMode: {value: mode},
    },
    vertexShader: `
      uniform vec2 uUvRepeat;
      uniform vec2 uUvOffset;
      varying vec2 vUv;
      void main() {
        vUv = uv * uUvRepeat + uUvOffset;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #ifdef PICKUP_BACKLIGHT
          // Keep the authored projection but let every opaque body pixel occlude the light.
          gl_Position.z = gl_Position.w;
        #endif
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uColor;
      uniform float uAlpha;
      uniform float uBaseA;
      uniform float uHdr;
      uniform float uLuma;
      uniform int uMode;
      varying vec2 vUv;
      void main() {
        #ifdef PICKUP_LIGHT
          // The radial meshes use clamped ramps, unlike other (scrolling) FX.
          // Don't let the bright centre repeat into their last filtered texel.
          vec2 inset = max(0.5 / vec2(textureSize(uMap, 0)), min(fwidth(vUv), vec2(0.25)));
          vec4 tex = texture2D(uMap, clamp(vUv, inset, 1.0 - inset));
          // The exporter stores the sRGB brightness in PNG alpha. Convert it
          // back to linear light, not sRGB output added to a zero-alpha canvas.
          float mask = sRGBTransferEOTF(vec4(tex.aaa, 1.0)).r;
          vec3 light = tex.rgb * uColor * uHdr;
          float peak = max(max(light.r, light.g), light.b);
          vec3 tint = light / max(peak, 0.0001);
          float strength = min(1.0, sqrt(peak));
          #ifdef PICKUP_BACKLIGHT
            tint = mix(tint, vec3(1.0), 0.28);
            // In ordinary alpha materials even black (0_Glow_Base) has coverage.
            if (uMode == 0) {
              tint *= strength;
              strength = 1.0;
            }
          #endif
          // Straight alpha: WebGL applies coverage once, after output conversion.
          gl_FragColor = vec4(tint, mask * uBaseA * uAlpha * strength);
        #else
        vec4 tex = texture2D(uMap, vUv);
        float ta = tex.a;
        if (ta < 0.004 || uAlpha < 0.004) discard;
        if (uMode == 1) {
          // Pure Additive on transparent WebGL canvas:
          // alpha = 0.0 with SrcAlpha=Zero, DstAlpha=One ensures we NEVER overwrite transparent sky alpha (fixes dark brown rings!)
          float boost = 0.92 + 0.55 * (uHdr - 1.0);
          vec3 rgb = tex.rgb * uColor * (ta * uAlpha * boost);
          gl_FragColor = vec4(rgb, 0.0);
        } else if (uMode == 2) {
          // Official DSFX AlphaBlend_Add (Premultiplied Alpha: Src=One, Dst=OneMinusSrcAlpha)
          // Luminous glow textures keep low occlusion alpha so bright daylight backgrounds never get darkened halos!
          float effA = clamp(uBaseA * uAlpha, 0.0, 1.0);
          float boost = 0.95 + 0.55 * (uHdr - 1.0);
          vec3 rgb = tex.rgb * uColor * (ta * uAlpha * boost);
          float alphaScale = uLuma > 0.5 ? 0.16 : 0.84;
          float outA = clamp(effA * effA * ta * alphaScale, 0.0, uLuma > 0.5 ? 0.36 : 0.96);
          gl_FragColor = vec4(rgb, outA);
        } else {
          // Standard AlphaBlend (soften luma-derived water/glow splashes so they stay airy & translucent)
          vec3 colA = uLuma > 0.5 ? mix(tex.rgb * uColor * 1.45, vec3(0.82, 0.94, 1.0), 0.28) : (tex.rgb * uColor);
          float aScale = uLuma > 0.5 ? 0.52 : 1.0;
          gl_FragColor = vec4(colA, clamp(ta * uAlpha * uBaseA * aScale, 0.0, 1.0));
        }
        #endif
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
  });

  if (light) {
    mat.blending = THREE.NormalBlending;
    mat.forceSinglePass = true;
  } else if (mode === 1) {
    // True additive preserving destination alpha so transparent canvas pixels stay transparent over CSS sky!
    mat.blending = THREE.CustomBlending;
    mat.blendEquation = THREE.AddEquation;
    mat.blendSrc = THREE.OneFactor;
    mat.blendDst = THREE.OneFactor;
    mat.blendEquationAlpha = THREE.AddEquation;
    mat.blendSrcAlpha = THREE.ZeroFactor;
    mat.blendDstAlpha = THREE.OneFactor;
  } else if (mode === 2) {
    mat.blending = THREE.CustomBlending;
    mat.blendEquation = THREE.AddEquation;
    mat.blendSrc = THREE.OneFactor;
    mat.blendDst = THREE.OneMinusSrcAlphaFactor;
    mat.blendSrcAlpha = THREE.OneFactor;
    mat.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  } else {
    mat.blending = THREE.NormalBlending;
  }
  return mat;
}

export class Studio3DViewer {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.cb = callbacks;
    this.active = false;
    this.raf = 0;
    this.clock = new THREE.Clock();
    this.loader = new GLTFLoader();
    this.texLoader = new THREE.TextureLoader();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.downPos = null;

    this.actors = [];
    this.furniture = null; // {id, root, mixer, actions, outlineMeshes, meta}
    this.activeCombo = null;
    this.loadToken = 0;
    this.viewport = new THREE.Vector2();
    this.dirty = true;
    this.autoFrame = true;
    this.furnitureToken = 0;
    this.haloScratch = {
      pos: new THREE.Vector3(), offset: new THREE.Vector3(), orientation: new THREE.Quaternion(),
      euler: new THREE.Euler(), up: new THREE.Vector3(0, 1, 0),
      pink: new THREE.Color(0xff7ed0), blue: new THREE.Color(0x7ca2ff),
    };

    this.paused = false;
    this.speed = 1.0;
    this.autoRotate = false;
    this.outlineEnabled = true;
    this.weaponVisible = true;
    this.pickupHeld = false;
    this.liftY = 0;
    this.mouseDraggingPickup = false;
    this.grabState = null;
    this.pickupHoldTimer = 0;
    this.lastHoverCheck = 0;
    this.dragPlane = new THREE.Plane();
    this.dragGrabStart = new THREE.Vector3();
    this.dragBasePos = new THREE.Vector3();
    this.dragTargetPos = new THREE.Vector3();
    this.dragPos = new THREE.Vector3();
    this.dragRight = new THREE.Vector3(1, 0, 0);
    this.dragForward = new THREE.Vector3(0, 0, -1);
    this.dragLateral = 0;
    this.dragLatVel = 0;
    this.swayAngle = 0;
    this.dragScratch = {
      hit: new THREE.Vector3(),
      delta: new THREE.Vector3(),
      camDir: new THREE.Vector3(),
      axis: new THREE.Vector3(0, 0, 1),
    };
    this.haloTimeUniform = {value: 0};
    this.themeIndex = 0;
    this.floorRingEnabled = true;

    this.dummyWhite = makeDummyWhiteTex();
    this.dummyBlack = makeDummyBlackTex();
    this.mouthTexCache = new Map();
    this.matCatalog = null;
    this.matCatalogPromise = null;
    this.fxCatalog = null;
    this.fxCatalogPromise = null;
    this.fxMeshCatalog = null;
    this.fxMeshCatalogPromise = null;
    this.fxMeshGeomCache = new Map();
    this.fxPlaneGeom = new THREE.PlaneGeometry(1, 1);
    this.fxPlaneGeom.userData.shared = true;
    this.fxTexCache = new Map();
    this.fxFallbackGlowTex = makeSoftGlowDiscTex('rgba(255,255,255,1)', 'rgba(255,255,255,0.45)');
    this.fxFallbackGlowTex.userData.shared = true;
    this.fxFallbackStarTex = makeSoftStarFlareTex();
    this.fxFallbackStarTex.userData.shared = true;
    this.fxScratch = {
      p: new THREE.Vector3(),
      cam: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      up: new THREE.Vector3(),
      right: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      q: new THREE.Quaternion(),
      q2: new THREE.Quaternion(),
      m4: new THREE.Matrix4(),
      zAxis: new THREE.Vector3(0, 0, 1),
      colArr: [1, 1, 1],
    };
    this.lightDir = new THREE.Vector3(-0.32, 0.74, 0.59).normalize();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.anisotropy = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(22, 16 / 9, 0.05, 80);
    this.camera.position.set(0, 1.70, 3.92);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = true;
    this.controls.panSpeed = 0.92;
    this.controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT: THREE.MOUSE.PAN,
    };
    this.controls.target.set(0, 0.56, 0);
    this.controls.minDistance = 0.85;
    this.controls.maxDistance = 14.0;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.minPolarAngle = 0.12;
    this.controls.addEventListener('change', () => { this.dirty = true; });
    this.controls.addEventListener('start', () => { this.autoFrame = false; });
    this.controls.update();

    // Soft circular studio floor disc & ring
    this.floorGroup = new THREE.Group();
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d');
    const grad = sctx.createRadialGradient(128, 128, 8, 128, 128, 120);
    grad.addColorStop(0, 'rgba(30, 44, 75, 0.28)');
    grad.addColorStop(0.52, 'rgba(30, 44, 75, 0.12)');
    grad.addColorStop(1, 'rgba(30, 44, 75, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    this.shadowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, depthWrite: false})
    );
    this.shadowDisc.rotation.x = -Math.PI / 2;
    this.shadowDisc.position.y = 0.002;
    this.floorGroup.add(this.shadowDisc);
    // Contact lobes use the same radial texture and plane as the broad floor shadow.
    this.footShadows = ['Bip001_L_Foot', 'Bip001_R_Foot'].map(name => {
      const contact = new THREE.Mesh(this.shadowDisc.geometry, this.shadowDisc.material.clone());
      contact.name = name;
      contact.rotation.x = -Math.PI / 2;
      contact.visible = false;
      this.floorGroup.add(contact);
      return contact;
    });

    this.ringMat = new THREE.MeshBasicMaterial({color: 0x8eaee8, transparent: true, opacity: 0.36, side: THREE.DoubleSide});
    this.floorRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.485, 64), this.ringMat);
    this.floorRing.rotation.x = -Math.PI / 2;
    this.floorRing.position.y = 0.001;
    this.floorGroup.add(this.floorRing);
    this.scene.add(this.floorGroup);

    this.stagePivot = new THREE.Group();
    this.scene.add(this.stagePivot);
    this.modelPivot = new THREE.Group();
    this.stagePivot.add(this.modelPivot);

    this._onResize = () => this.resize();
    this._onPreventMiddle = e => {
      if (e.button === 1) e.preventDefault();
    };
    this._onPointerDown = e => {
      if (e.button === 1) {
        e.preventDefault();
        return;
      }
      if (e.button !== 0 || !this.actors.length) return;
      if (this._canDirectPickup() && !this.paused && this._hitTestSolo(e)) {
        // Intercept before OrbitControls so grabbing the student lifts & drags her instead of spinning the camera.
        e.stopPropagation();
        this.canvas.setPointerCapture?.(e.pointerId);
        this.grabState = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          downAt: performance.now(),
          active: false,
        };
        clearTimeout(this.pickupHoldTimer);
        this.pickupHoldTimer = setTimeout(() => {
          if (this.grabState && !this.grabState.active) {
            this._beginMousePickup(this.grabState.lastX, this.grabState.lastY);
          }
        }, 140);
        return;
      }
      this.downPos = {x: e.clientX, y: e.clientY, t: performance.now()};
    };
    this._onPointerMove = e => {
      if (this.grabState && e.pointerId === this.grabState.pointerId) {
        this.grabState.lastX = e.clientX;
        this.grabState.lastY = e.clientY;
        if (!this.grabState.active) {
          const dist = Math.hypot(e.clientX - this.grabState.startX, e.clientY - this.grabState.startY);
          if (dist >= 7) {
            clearTimeout(this.pickupHoldTimer);
            this._beginMousePickup(e.clientX, e.clientY);
          }
        }
        if (this.mouseDraggingPickup) {
          this._updateMousePickup(e.clientX, e.clientY);
        }
        return;
      }
      if (e.buttons === 0 && e.pointerType === 'mouse' && this.active && !this.canvas.hidden) {
        const now = performance.now();
        if (now - this.lastHoverCheck > 42) {
          this.lastHoverCheck = now;
          const over = this._canDirectPickup() && !this.paused && this._hitTestSolo(e);
          this.canvas.style.cursor = over ? 'grab' : '';
        }
      }
    };
    this._onPointerUp = e => {
      if (this.grabState && e.pointerId === this.grabState.pointerId) {
        clearTimeout(this.pickupHoldTimer);
        const wasActive = this.grabState.active;
        const dx = e.clientX - this.grabState.startX;
        const dy = e.clientY - this.grabState.startY;
        const dt = performance.now() - this.grabState.downAt;
        this.canvas.releasePointerCapture?.(e.pointerId);
        this.grabState = null;
        if (wasActive) {
          this._endMousePickup();
        } else if (Math.hypot(dx, dy) < 7 && dt < 360) {
          const a = this.actors[0];
          if (a?.actions.has('Cafe_Reaction') && !this.pickupHeld) {
            this.play('Cafe_Reaction', false);
          }
        }
        return;
      }
      if (!this.downPos || !this.actors.length) return;
      const dx = e.clientX - this.downPos.x;
      const dy = e.clientY - this.downPos.y;
      const dt = performance.now() - this.downPos.t;
      this.downPos = null;
      if (Math.hypot(dx, dy) < 7 && dt < 360) this._handleTap(e);
    };
    this._onBlur = () => this._cancelMousePickup();

    canvas.addEventListener('mousedown', this._onPreventMiddle);
    canvas.addEventListener('auxclick', this._onPreventMiddle);
    canvas.addEventListener('pointerdown', this._onPointerDown, true);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerup', this._onPointerUp);
    canvas.addEventListener('pointercancel', this._onBlur);
    window.addEventListener('blur', this._onBlur);
    window.addEventListener('resize', this._onResize);
    // The character name, combo controls and web fonts can reflow after loading.
    if (window.ResizeObserver) {
      this.hudObserver = new ResizeObserver(() => {
        if (this.active && !this.canvas.hidden) this.resize();
      });
      for (const el of canvas.parentElement.querySelectorAll('#studioTop, #studioNotice, #studioControls3d')) {
        this.hudObserver.observe(el);
      }
    }

    this.applyTheme(0);
    this.resize();
  }

  // Backwards-compatible getters for solo mode & verification scripts
  get root() { return this.actors[0]?.root || null; }
  get currentItem() { return this.actors[0]?.item || null; }
  get currentClip() { return this.actors[0]?.currentClip || null; }

  getTheme() { return THEMES[this.themeIndex]; }

  cycleTheme() {
    this.applyTheme((this.themeIndex + 1) % THEMES.length);
    return THEMES[this.themeIndex];
  }

  applyTheme(index) {
    this.themeIndex = ((index % THEMES.length) + THEMES.length) % THEMES.length;
    const th = THEMES[this.themeIndex];
    this.ringMat.color.set(th.floor);
    this.dirty = true;
    this.cb.onTheme?.(th);
  }

  setRingColor(color) {
    if (!color || !this.ringMat) return;
    this.ringMat.color.set(color);
    this.dirty = true;
  }

  setFloorRingEnabled(v) {
    this.floorRingEnabled = !!v;
    const soloNoFurn = !this.activeCombo && !this.furniture && this.actors.length === 1;
    if (this.floorRing) {
      this.floorRing.visible = this.floorRingEnabled && soloNoFurn;
    }
    this.dirty = true;
  }

  resize() {
    const w = Math.max(1, this.canvas.clientWidth || window.innerWidth);
    const h = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    const changed = w !== this.viewport.x || h !== this.viewport.y;
    this.viewport.set(w, h);
    // Supersample fine ink and low-res textures cleanly on 1x-2x displays while staying fast on 4K.
    const dpr = Math.min(Math.max(1.5, window.devicePixelRatio || 1), 2.25,
      Math.max(1, Math.sqrt(5200000 / (w * h))));
    if (changed || this.renderer.getPixelRatio() !== dpr) {
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w, h, false);
    }
    const prev = this.safeHeight;
    this._measureFrame();
    if (this.root && this.autoFrame && (changed || this.safeHeight !== prev)) this.resetCamera();
    this.dirty = true;
  }

  _measureFrame() {
    const {x: w, y: h} = this.viewport;
    const rect = id => this.canvas.parentElement.querySelector('#' + id)?.getBoundingClientRect();
    const top = Math.max(rect('studioTop')?.bottom || 0, rect('studioNotice')?.bottom || 0);
    const bottom = rect('studioControls3d')?.top || h;
    this.safeHeight = Math.max(h * 0.28, bottom - top);
    // Offset the projection, not the turntable: orbiting stays centered on the model.
    this.camera.setViewOffset(w, h, 0, (h - top - bottom) / 2, w, h);
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.resize();
    this.clock.start();
    const loop = () => {
      if (!this.active) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      if (!this.paused) {
        this.haloTimeUniform.value += dt * this.speed;
        for (const a of this.actors) a.mixer?.update(dt * this.speed);
        this.furniture?.mixer?.update(dt * this.speed);
      }

      const canLift = !this.activeCombo && !this.furniture;
      const prevDragY = this.dragPos.y;
      if (canLift && this.mouseDraggingPickup) {
        const kPos = 1 - Math.exp(-dt * 18);
        const prevLat = this.dragLateral;
        this.dragPos.lerp(this.dragTargetPos, kPos);
        this.dragLateral = this.dragPos.x * this.dragRight.x + this.dragPos.z * this.dragRight.z;
        const instVel = dt > 0.001 ? (this.dragLateral - prevLat) / dt : 0;
        this.dragLatVel += (instVel - this.dragLatVel) * (1 - Math.exp(-dt * 12));
        const targetSway = THREE.MathUtils.clamp(this.dragLatVel * 0.14, -0.34, 0.34);
        this.swayAngle += (targetSway - this.swayAngle) * (1 - Math.exp(-dt * 14));
        this.liftY = this.dragPos.y;
        this.dirty = true;
      } else {
        const targetLift = canLift && this.pickupHeld ? 0.16 : 0.0;
        this.dragTargetPos.set(0, targetLift, 0);
        const kRet = 1 - Math.exp(-dt * 12);
        this.dragPos.lerp(this.dragTargetPos, kRet);
        if (this.dragPos.distanceToSquared(this.dragTargetPos) < 1e-8) {
          this.dragPos.copy(this.dragTargetPos);
        }
        this.dragLatVel *= Math.exp(-dt * 12);
        this.swayAngle += (0 - this.swayAngle) * (1 - Math.exp(-dt * 12));
        if (Math.abs(this.swayAngle) < 0.0002) this.swayAngle = 0;
        this.liftY = this.dragPos.y;
        if (Math.abs(this.dragPos.y - prevDragY) > 1e-6 || Math.abs(this.swayAngle) > 1e-4 || this.dragPos.x !== 0 || this.dragPos.z !== 0) {
          if (this.pickupHeld && !this.mouseDraggingPickup) {
            const follow = (this.dragPos.y - prevDragY) * 0.42;
            this.camera.position.y += follow;
            this.controls.target.y += follow;
          }
          this.dirty = true;
        }
      }
      this.controls.autoRotate = this.autoRotate && !this.paused && !this.mouseDraggingPickup;
      this.controls.autoRotateSpeed = 1.4;
      this.controls.update(dt);
      if (this.paused && !this.dirty) return;
      this.dirty = false;
      this.modelPivot.position.copy(this.dragPos);
      if (Math.abs(this.swayAngle) > 0.0002) {
        this.modelPivot.quaternion.setFromAxisAngle(this.dragForward, this.swayAngle);
      } else {
        this.modelPivot.quaternion.identity();
      }
      if (!this.paused) {
        for (const a of this.actors) {
          this._updateActorHalo(a, dt, false);
          this._updateActorMouth(a);
          this._updateActorPickupFx(a, dt * this.speed);
        }
        this._updateFurnitureFx(dt * this.speed);
      } else {
        // Orbiting a paused pose changes the view, not particle ages or bursts.
        for (const a of this.actors) {
          for (const p of a.pickupFx.particles) {
            if (p.mesh.userData.pickupGlow) this._syncFxParticle(a.fxContainer, p, 0);
          }
        }
      }
      this._updateFloor();
      this.renderer.render(this.scene, this.camera);
    };
    this.raf = requestAnimationFrame(loop);
  }

  _updateFloor() {
    const solo = !this.furniture && this.actors.length === 1;
    const h = Math.max(0, this.dragPos.y);
    const scale = Math.max(0.36, 1.0 - h * 0.95);
    this.shadowDisc.visible = solo;
    this.shadowDisc.position.set(this.dragPos.x, 0.002, this.dragPos.z);
    this.shadowDisc.scale.set(scale, scale, 1);
    this.shadowDisc.material.opacity = Math.max(0.16, 1.0 - h * 1.15);
    for (const shadow of this.footShadows) {
      const foot = solo && this.actors[0].feet[shadow.name];
      shadow.visible = !!foot;
      if (!foot) continue;
      const p = foot.getWorldPosition(shadow.position);
      const contact = 1 - THREE.MathUtils.smoothstep(p.y, 0.055, 0.17);
      p.set(p.x, 0.003, p.z + 0.018);
      shadow.material.opacity = 0.94 * contact;
      shadow.scale.set(0.26 - contact * 0.06, 0.32 - contact * 0.05, 1);
    }
  }

  stop() {
    this._cancelMousePickup();
    this.active = false;
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  resetCamera(mode = null) {
    this._measureFrame();
    this.autoFrame = true;
    this.dirty = true;
    const furnishing = mode === 'furniture' || !!this.furniture;
    const group = this.actors.length > 1;
    const view = furnishing ? new THREE.Vector3(0.16, 0.42, 0.90) : new THREE.Vector3(0, 0.26, 1);
    view.normalize();
    const right = new THREE.Vector3(view.z, 0, -view.x).normalize();
    const up = new THREE.Vector3().crossVectors(view, right);
    const tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
    const tx = tanV * this.camera.aspect * 0.90;
    const ty = tanV * this.safeHeight / this.viewport.y * (group ? 0.88 : 0.90);
    // For each camera-plane axis, solve both sides of the perspective frustum.
    // The support values include depth, so a floor, a wing or a tall halo can
    // determine the fit without padding the scene out to a bounding sphere.
    let left = -Infinity, rightmost = -Infinity, top = -Infinity, bottom = -Infinity;
    let near = -Infinity, far = Infinity;
    const p = new THREE.Vector3();
    this.stagePivot.updateMatrixWorld(true);
    this.stagePivot.traverseVisible(obj => {
      if (!obj.isMesh || obj.userData.decorative) return;
      const geom = obj.geometry;
      const indices = geom.index?.array;
      const seen = indices && new Uint8Array(geom.attributes.position.count);
      const count = indices ? indices.length : geom.attributes.position.count;
      for (let i = 0; i < count; i++) {
        const j = indices ? indices[i] : i;
        // GLB primitives share the full vertex array; only include their own indices.
        if (seen) {
          if (seen[j]) continue;
          seen[j] = 1;
        }
        obj.getVertexPosition(j, p).applyMatrix4(obj.matrixWorld);
        const x = p.dot(right), y = p.dot(up), z = p.dot(view);
        left = Math.max(left, -x + z * tx);
        rightmost = Math.max(rightmost, x + z * tx);
        bottom = Math.max(bottom, -y + z * ty);
        top = Math.max(top, y + z * ty);
        near = Math.max(near, z);
        far = Math.min(far, z);
      }
    });

    this._clearInertia();
    if (Number.isFinite(near)) {
      const z0 = (near + far) / 2;
      const distance = Math.max(near + 1.1, (left + rightmost) / (2 * tx), (top + bottom) / (2 * ty)) - z0;
      this.controls.maxDistance = Math.max(14, distance * 2);
      this.camera.far = Math.max(80, this.controls.maxDistance * 2);
      this.camera.updateProjectionMatrix();
      this.controls.target.copy(view).multiplyScalar(z0)
        .addScaledVector(right, (rightmost - left) / 2)
        .addScaledVector(up, (top - bottom) / 2);
      this.camera.position.copy(this.controls.target).addScaledVector(view, distance);
    } else {
      this.controls.target.set(0, 0.56, 0);
      this.camera.position.set(0, 1.70, 3.92);
    }
    this.controls.update();
  }

  _clearInertia() {
    // Flush OrbitControls' accumulated damping without jumping past the displayed pose.
    const eye = this.camera.position.clone();
    const target = this.controls.target.clone();
    const damping = this.controls.enableDamping;
    this.controls.enableDamping = false;
    this.controls.autoRotate = false;
    this.controls.update();
    this.controls.enableDamping = damping;
    this.camera.position.copy(eye);
    this.controls.target.copy(target);
    this.controls.update();
  }
  setPaused(val) {
    this.paused = !!val;
    if (this.paused) this._clearInertia();
    this.dirty = true;
    this.cb.onState?.();
  }

  setSpeed(val) {
    this.speed = Number(val) || 1;
  }

  setAutoRotate(val) {
    this.autoRotate = !!val;
    this.cb.onState?.();
  }

  setOutline(val) {
    this.outlineEnabled = !!val;
    this.dirty = true;
    for (const a of this.actors) {
      for (const m of a.outlineMeshes) {
        const isWpn = a.weaponMeshes.includes(m);
        m.visible = this.outlineEnabled && (!isWpn || this.weaponVisible);
      }
    }
    if (this.furniture) {
      for (const m of this.furniture.outlineMeshes) m.visible = this.outlineEnabled;
    }
    this.cb.onState?.();
  }

  setWeaponVisible(val) {
    this.weaponVisible = !!val;
    this.dirty = true;
    for (const a of this.actors) {
      for (const m of a.weaponMeshes) {
        const isOl = a.outlineMeshes.includes(m);
        m.visible = this.weaponVisible && (!isOl || this.outlineEnabled);
      }
    }
    this.cb.onState?.();
  }

  setPickup(active) {
    if (this.activeCombo || this.actors.length !== 1) return;
    const next = !!active;
    if (this.pickupHeld === next) return;
    this.pickupHeld = next;
    const a = this.actors[0];
    if (next && a.actions.has('Formation_Pickup')) {
      this.play('Formation_Pickup', true);
    } else if (!next && a.currentClip === 'Formation_Pickup') {
      this.play(a.actions.has('Cafe_Idle') ? 'Cafe_Idle' : [...a.actions.keys()][0], true);
    }
    this.cb.onState?.();
  }

  _canDirectPickup() {
    return !this.activeCombo && !this.furniture && this.actors.length === 1 && this.actors[0].actions.has('Formation_Pickup');
  }

  _setRayFromClient(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
  }

  _hitTestSolo(e) {
    if (!this.actors.length) return false;
    this._setRayFromClient(e.clientX, e.clientY);
    const hits = this.raycaster.intersectObject(this.modelPivot, true);
    return hits.some(h => h.object?.isMesh && !h.object.userData?.decorative);
  }

  _beginMousePickup(clientX, clientY) {
    if (!this._canDirectPickup() || !this.grabState) return;
    this.grabState.active = true;
    this.mouseDraggingPickup = true;
    this.canvas.style.cursor = 'grabbing';

    const {camDir} = this.dragScratch;
    this.camera.getWorldDirection(camDir);
    // Horizontal camera-plane axes so dragging left/right/up/down always matches screen direction from any orbit angle.
    this.dragForward.set(camDir.x, 0, camDir.z);
    if (this.dragForward.lengthSq() < 1e-5) this.dragForward.set(0, 0, -1);
    this.dragForward.normalize();
    this.dragRight.set(-this.dragForward.z, 0, this.dragForward.x).normalize();

    const anchor = new THREE.Vector3(this.dragPos.x, 0.52, this.dragPos.z);
    this.dragPlane.setFromNormalAndCoplanarPoint(camDir.clone().negate(), anchor);
    this._setRayFromClient(clientX, clientY);
    if (!this.raycaster.ray.intersectPlane(this.dragPlane, this.dragGrabStart)) {
      this.dragGrabStart.copy(anchor);
    }
    this.dragBasePos.set(this.dragPos.x, Math.max(0.18, this.dragPos.y), this.dragPos.z);
    this.dragTargetPos.copy(this.dragBasePos);
    this.dragLatVel = 0;
    this.setPickup(true);
    this.dirty = true;
  }

  _updateMousePickup(clientX, clientY) {
    if (!this.mouseDraggingPickup) return;
    const {hit, delta} = this.dragScratch;
    this._setRayFromClient(clientX, clientY);
    if (!this.raycaster.ray.intersectPlane(this.dragPlane, hit)) return;
    delta.subVectors(hit, this.dragGrabStart);
    const baseLat = this.dragBasePos.x * this.dragRight.x + this.dragBasePos.z * this.dragRight.z;
    const lat = THREE.MathUtils.clamp(baseLat + delta.dot(this.dragRight), -0.95, 0.95);
    const y = THREE.MathUtils.clamp(this.dragBasePos.y + delta.y, 0.10, 0.86);
    this.dragTargetPos.set(this.dragRight.x * lat, y, this.dragRight.z * lat);
    this.dirty = true;
  }

  _endMousePickup() {
    this.mouseDraggingPickup = false;
    this.dragTargetPos.set(0, 0, 0);
    this.canvas.style.cursor = '';
    this.setPickup(false);
    this.dirty = true;
  }

  _cancelMousePickup() {
    clearTimeout(this.pickupHoldTimer);
    if (this.grabState?.pointerId != null) {
      try { this.canvas.releasePointerCapture?.(this.grabState.pointerId); } catch {}
    }
    const wasDragging = this.mouseDraggingPickup;
    this.grabState = null;
    this.mouseDraggingPickup = false;
    this.canvas.style.cursor = '';
    if (wasDragging) {
      this.dragTargetPos.set(0, 0, 0);
      this.setPickup(false);
    }
  }

  _handleTap(e) {
    if (this.activeCombo || this.furniture || this.actors.length !== 1) return;
    const a = this.actors[0];
    this._setRayFromClient(e.clientX, e.clientY);
    const hits = this.raycaster.intersectObject(this.modelPivot, true);
    if (hits.length > 0 && a.actions.has('Cafe_Reaction') && !this.pickupHeld) {
      this.play('Cafe_Reaction', false);
    }
  }

  _loadTex(url, srgb = false) {
    return new Promise(resolve => {
      if (!url) return resolve(null);
      this.texLoader.load(
        resourceURL(url),
        tex => {
          tex.flipY = false;
          tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.anisotropy = this.anisotropy;
          resolve(tex);
        },
        undefined,
        () => resolve(null)
      );
    });
  }

  _updateActorHalo(a, dt, snap = false) {
    if (!a.haloRoot || !a.headBone || !a.haloOffset || !a.headBindInvQuat) return;
    // Only update the ancestor chain here; renderer.render updates the rest once.
    const {pos: headPos, orientation: headQuat, offset, euler, up, pink, blue} = this.haloScratch;
    a.headBone.getWorldPosition(headPos);
    a.headBone.getWorldQuaternion(headQuat);
    a.container.worldToLocal(headPos);

    euler.setFromQuaternion(headQuat.multiply(a.headBindInvQuat), 'YXZ');
    euler.x *= 0.15;
    euler.z *= 0.15;
    const targetQuat = headQuat.setFromEuler(euler);
    const rotOff = offset.copy(a.haloOffset).applyAxisAngle(up, euler.y);
    const bob = Math.sin(this.haloTimeUniform.value * 2.4 + a.bobSeed) * 0.005;
    const targetPos = headPos.add(rotOff);
    targetPos.y += bob;

    if (snap || !a.haloSnapped) {
      a.haloRoot.position.copy(targetPos);
      a.haloRoot.quaternion.copy(targetQuat);
      a.haloSnapped = true;
    } else {
      const aPos = 1 - Math.exp(-Math.max(dt, 0.001) * 14);
      const aRot = 1 - Math.exp(-Math.max(dt, 0.001) * 8);
      a.haloRoot.position.lerp(targetPos, aPos);
      a.haloRoot.quaternion.slerp(targetQuat, aRot);
    }

    const nowT = this.haloTimeUniform.value;
    if (a.haloSpinners.length && !this.paused && !snap) {
      for (const sp of a.haloSpinners) sp.rotation.z += dt * 0.36 * this.speed;
    }

    if (a.haloParticles.length) {
      for (const p of a.haloParticles) {
        if (p.kind === 'orbit') {
          const ang = p.baseAngle + nowT * p.orbitSpeed;
          p.sprite.position.set(
            Math.cos(ang) * p.radius,
            Math.sin(ang) * p.radius,
            p.zOff + Math.sin(nowT * 1.4 + p.phase) * 0.012
          );
          const pulse = 0.80 + 0.24 * Math.sin(nowT * p.pulseSpeed + p.phase);
          p.sprite.scale.set(p.baseSize * pulse, p.baseSize * pulse, 1);
          const cmix = 0.5 + 0.5 * Math.sin(nowT * 0.75 + p.phase);
          p.sprite.material.color.copy(pink).lerp(blue, cmix);
          p.sprite.material.opacity = p.baseOpacity * (0.72 + 0.28 * Math.sin(nowT * p.pulseSpeed + p.phase));
        } else if (p.kind === 'drop') {
          const pulse = 0.82 + 0.26 * Math.sin(nowT * 2.2 + p.phase);
          p.sprite.scale.set(p.baseW * pulse, p.baseH * pulse, 1);
          p.sprite.material.opacity = p.baseOpacity * (0.68 + 0.32 * Math.sin(nowT * 2.2 + p.phase));
        } else if (p.kind === 'aura') {
          const pulse = 0.94 + 0.08 * Math.sin(nowT * 1.6 + p.phase);
          p.sprite.scale.set(p.baseSize * pulse, p.baseSize * pulse, 1);
        }
      }
    }
  }

  _buildActorHaloParticles(a, auxMaps) {
    a.haloParticles = [];
    if (!a.haloRoot) return;
    const fxParent = a.haloFxGroup || a.haloRoot;

    if (auxMaps.halo_fx_atlas?.image) {
      const img = auxMaps.halo_fx_atlas.image;
      const w = img.width;
      const h = img.height;
      const texDrop = cropMaskSpriteTex(img, 0, 0, w, h >> 1, 0.85);
      const texCross = cropMaskSpriteTex(img, 0, h >> 1, w >> 1, h >> 1, 0.72);
      const texOrb = cropMaskSpriteTex(img, w >> 1, h >> 1, w >> 1, h >> 1, 0.80);
      const texAura = makeSoftGlowDiscTex('rgba(255,180,235,0.42)', 'rgba(215,195,255,0.16)');

      const auraSp = new THREE.Sprite(new THREE.SpriteMaterial({map: texAura, transparent: true, depthWrite: false, opacity: 0.75}));
      auraSp.position.set(0, 0, -0.01);
      auraSp.scale.set(0.46, 0.46, 1);
      auraSp.renderOrder = 3;
      fxParent.add(auraSp);
      a.haloParticles.push({kind: 'aura', sprite: auraSp, baseSize: 0.46, phase: 0});

      const drops = [
        {pos: [0, 0, 0.055], w: 0.036, h: 0.064, rot: Math.PI / 2, phase: 0.0, op: 0.82},
        {pos: [0, 0, -0.055], w: 0.034, h: 0.058, rot: -Math.PI / 2, phase: 2.4, op: 0.78},
        {pos: [0, 0, 0.012], w: 0.052, h: 0.052, rot: 0, phase: 1.2, op: 0.65, orb: true},
      ];
      for (const d of drops) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: d.orb ? texOrb : texDrop,
          color: 0xffa6e6,
          transparent: true,
          depthWrite: false,
          opacity: d.op,
          rotation: d.rot,
        }));
        sp.position.set(d.pos[0], d.pos[1], d.pos[2]);
        sp.scale.set(d.w, d.h, 1);
        sp.renderOrder = 6;
        fxParent.add(sp);
        a.haloParticles.push({kind: 'drop', sprite: sp, baseW: d.w, baseH: d.h, baseOpacity: d.op, phase: d.phase});
      }

      const stars = [
        {ang: 0.45, rad: 0.225, z: 0.04, size: 0.068, phase: 0.2},
        {ang: 2.15, rad: 0.215, z: -0.03, size: 0.058, phase: 1.9},
        {ang: 3.70, rad: 0.235, z: 0.02, size: 0.064, phase: 3.6},
        {ang: 5.25, rad: 0.195, z: -0.04, size: 0.050, phase: 5.1},
      ];
      for (const st of stars) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: texCross, color: 0xff8fd6, transparent: true, depthWrite: false, opacity: 0.95}));
        sp.renderOrder = 7;
        fxParent.add(sp);
        a.haloParticles.push({
          kind: 'orbit', sprite: sp, baseAngle: st.ang, radius: st.rad, zOff: st.z,
          baseSize: st.size, orbitSpeed: 0.22, pulseSpeed: 2.4, baseOpacity: 0.95, phase: st.phase,
        });
      }

      for (let i = 0; i < 10; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: texOrb, color: i % 2 === 0 ? 0xff8fd6 : 0x80a6ff,
          transparent: true, depthWrite: false, opacity: 0.88,
        }));
        sp.renderOrder = 6;
        fxParent.add(sp);
        a.haloParticles.push({
          kind: 'orbit', sprite: sp, baseAngle: (i / 10) * Math.PI * 2 + 0.3,
          radius: 0.15 + (i % 4) * 0.035, zOff: ((i % 3) - 1) * 0.032,
          baseSize: 0.015 + (i % 3) * 0.006, orbitSpeed: 0.18 + (i % 3) * 0.05,
          pulseSpeed: 2.8 + (i % 4) * 0.4, baseOpacity: 0.88, phase: i * 0.9,
        });
      }
    } else {
      // Soft ambient aura tinted to this student's official halo color!
      const c = a.item.haloGlow?.mask || a.item.haloGlow?.tint || [0.85, 0.93, 1.0];
      const r = Math.round(Math.min(1, c[0] * 1.08) * 255);
      const g = Math.round(Math.min(1, c[1] * 1.08) * 255);
      const b = Math.round(Math.min(1, c[2] * 1.08) * 255);
      const texAura = makeSoftGlowDiscTex(`rgba(${r},${g},${b},0.34)`, `rgba(${r},${g},${b},0.12)`);
      const auraSp = new THREE.Sprite(new THREE.SpriteMaterial({map: texAura, transparent: true, depthWrite: false, opacity: 0.68}));
      auraSp.position.set(0, 0.02, 0);
      auraSp.scale.set(0.45, 0.45, 1);
      auraSp.renderOrder = 3;
      a.haloRoot.add(auraSp);
      a.haloParticles.push({kind: 'aura', sprite: auraSp, baseSize: 0.45, phase: a.bobSeed});
    }
  }

  _tuneActorMaterials(a, auxMaps) {
    const skinnedTargets = [];
    const matEntry = a.mats || {};
    a.root.traverse(obj => {
      if (obj.name) {
        a.bonesByName.set(obj.name, obj);
        a.bonesByLower.set(obj.name.toLowerCase(), obj);
      }
      const objName = (obj.name || '').toLowerCase();
      if (objName === 'bip001_head' && !a.headBone) a.headBone = obj;
      if (objName === 'bip001_l_foot' || objName === 'bip001_r_foot') a.feet[obj.name] = obj;
      if (objName.includes('haloroot') && !a.haloRoot) a.haloRoot = obj;
      if (objName.includes('halo_fx') && !a.haloFxGroup) a.haloFxGroup = obj;
      if (objName.includes('halo_spin')) a.haloSpinners.push(obj);
      if (!obj.isMesh) return;
      obj.frustumCulled = false;

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const hasOutlineAttrs = !!(obj.geometry?.attributes?.tangent && obj.geometry?.attributes?.color);
      const isSkinned = !!obj.isSkinnedMesh;

      let primaryKind = 'body';
      let primaryMap = null;
      let primaryMatCfg = null;
      let isWeaponMesh = objName.includes('weapon') || objName.includes('shield') || objName.includes('magazine');
      let anyTranslucent = false;

      const replaced = mats.map(m => {
        const name = (m?.name || obj.name || '').toLowerCase();
        if (m.map) m.map.anisotropy = this.anisotropy;
        if (name.includes('halo')) {
          const isTrail = name.includes('trail');
          obj.renderOrder = isTrail ? 5 : 4;
          if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
          if (isTrail && auxMaps.halo_trail_grad && auxMaps.halo_trail_mask) {
            return createHaloTrailMaterial(auxMaps.halo_trail_grad, auxMaps.halo_trail_mask, this.haloTimeUniform);
          }
          if (m.map) return createHaloCoreMaterial(m.map, a.item.haloGlow, matEntry.halo || null);
          return new THREE.MeshBasicMaterial({color: 0xdceeff, transparent: true, opacity: 0.94, side: THREE.DoubleSide});
        }

        let kind = 'body';
        if (name.startsWith('weapon_') || name.includes('weapon') || name.includes('shield')) {
          kind = 'weapon';
          isWeaponMesh = true;
        } else if (name.startsWith('eyemouth_') || name.includes('eyemouth') || name.includes('eyemoutn')) kind = 'eyemouth';
        else if (name.startsWith('eyebrow_') || name.includes('eyebrow')) kind = 'eyebrow';
        else if (name.startsWith('eyeshadow_') || name.includes('eyeshadow')) kind = 'eyeshadow';
        else if (name.startsWith('face_') || name.includes('face')) kind = 'face';
        else if (name.startsWith('hair_') || name.includes('hair')) kind = 'hair';

        let matCfg = null;
        if (kind === 'hair') matCfg = matEntry.hair || null;
        else if (kind === 'face') matCfg = matEntry.face || null;
        else if (kind === 'weapon') matCfg = (name.includes('shield') && matEntry.shield) || matEntry.weapon || null;
        else if (kind === 'body') {
          const isMainBody = name.endsWith('_body') || name.includes('_body_') || !matEntry.prop;
          matCfg = isMainBody ? (matEntry.body || null) : (matEntry.prop || matEntry.body || null);
        }

        primaryKind = kind;
        primaryMap = m.map || null;
        primaryMatCfg = matCfg;
        if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;

        const isTransp =
          (kind === 'body' || kind === 'weapon') &&
          (m.transparent || (typeof m.opacity === 'number' && m.opacity < 0.98) || name.includes('_alpha') || name.includes('glass'));
        if (isTransp) {
          anyTranslucent = true;
          obj.renderOrder = 2;
        }
        const op = isTransp
          ? (name.includes('car_alpha') || name.includes('glass') ? Math.max(0.18, Math.min(0.45, m.opacity ?? 0.22)) : Math.max(0.15, m.opacity ?? 0.72))
          : 1.0;

        const maskMap =
          kind === 'hair'
            ? auxMaps.hair_mask
            : kind === 'face'
              ? auxMaps.face_mask
              : kind === 'body' && (name.endsWith('_body') || !matEntry.prop)
                ? auxMaps.body_mask
                : null;
        const specMap = kind === 'hair' ? auxMaps.hair_spec : null;
        const side = (kind === 'face' || kind === 'eyemouth') ? THREE.FrontSide : THREE.DoubleSide;

        const cel = createAnimeCelMaterial(m.map, {
          kind, side, maskMap, specMap,
          matCfg,
          mouthMap: kind === 'eyemouth' ? a.mouthTex : null,
          mouthGrid: kind === 'eyemouth' ? a.mouthGridVec : null,
          mouthTile: kind === 'eyemouth' ? a.mouthTileVec : null,
          mouthFlipX: kind === 'eyemouth' ? a.mouthFlipXUniform : null,
          transparent: isTransp,
          opacity: op,
          dummyWhite: this.dummyWhite, dummyBlack: this.dummyBlack, lightDir: this.lightDir,
        });
        if (kind === 'eyebrow') {
          if (m.map?.name === 'white') cel.color.set(0x795b65);
          obj.renderOrder = 3;
        }
        return cel;
      });
      obj.material = Array.isArray(obj.material) ? replaced : replaced[0];

      if (isWeaponMesh) {
        obj.visible = this.weaponVisible;
        a.weaponMeshes.push(obj);
      }

      if (isSkinned && hasOutlineAttrs && !anyTranslucent && (primaryKind === 'body' || primaryKind === 'hair' || primaryKind === 'face' || primaryKind === 'weapon')) {
        skinnedTargets.push({obj, kind: primaryKind, map: primaryMap, isWeaponMesh, outlineTint: primaryMatCfg?.ol || null});
      }
      if (isSkinned && primaryKind === 'eyebrow') {
        skinnedTargets.push({obj, kind: 'eyebrow_overlay', map: primaryMap, isWeaponMesh: false, outlineTint: null});
      }
    });

    for (const entry of skinnedTargets) {
      const {obj, kind, map, isWeaponMesh, outlineTint} = entry;
      if (kind === 'eyebrow_overlay') {
        const browMat = new THREE.MeshBasicMaterial({
          map, transparent: true, opacity: 0.24, depthTest: false, depthWrite: false, side: THREE.FrontSide,
          color: map?.name === 'white' ? 0x795b65 : 0xffffff,
        });
        const overlay = new THREE.SkinnedMesh(obj.geometry, browMat);
        overlay.userData.decorative = true;
        overlay.frustumCulled = false;
        overlay.renderOrder = 3;
        overlay.bind(obj.skeleton, obj.bindMatrix);
        obj.parent.add(overlay);
        continue;
      }
      const olMat = createAnimeOutlineMaterial(map, {kind, viewport: this.viewport, outlineTint});
      const olMesh = new THREE.SkinnedMesh(obj.geometry, olMat);
      olMesh.userData.decorative = true;
      olMesh.name = obj.name + '_Outline';
      olMesh.frustumCulled = false;
      olMesh.visible = this.outlineEnabled && (!isWeaponMesh || this.weaponVisible);
      olMesh.bind(obj.skeleton, obj.bindMatrix);
      obj.parent.add(olMesh);
      a.outlineMeshes.push(olMesh);
      if (isWeaponMesh) a.weaponMeshes.push(olMesh);
    }
  }

  _tuneFurnitureMaterials(fRoot, outlineList) {
    const targets = [];
    fRoot.traverse(obj => {
      if (!obj.isMesh) return;
      obj.frustumCulled = false;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const hasOl = !!(obj.geometry?.attributes?.tangent && obj.geometry?.attributes?.color);
      let firstMap = null;
      let anyTransp = false;
      const replaced = mats.map(m => {
        if (m.map) {
          m.map.colorSpace = THREE.SRGBColorSpace;
          m.map.anisotropy = this.anisotropy;
          if (!firstMap) firstMap = m.map;
        }
        const isTransp = !!(m.transparent || (typeof m.opacity === 'number' && m.opacity < 0.98));
        if (isTransp) {
          anyTransp = true;
          obj.renderOrder = 2;
        }
        return createAnimeCelMaterial(m.map, {
          kind: 'furn',
          side: THREE.DoubleSide,
          color: m.color || null,
          transparent: isTransp,
          opacity: typeof m.opacity === 'number' ? m.opacity : 1.0,
          alphaTest: typeof m.alphaTest === 'number' ? m.alphaTest : 0.0,
          dummyWhite: this.dummyWhite,
          dummyBlack: this.dummyBlack,
          lightDir: this.lightDir,
        });
      });
      obj.material = Array.isArray(obj.material) ? replaced : replaced[0];
      if (hasOl && !anyTransp) targets.push({obj, map: firstMap});
    });

    for (const {obj, map} of targets) {
      const olMat = createAnimeOutlineMaterial(map, {kind: 'furn', viewport: this.viewport});
      const olMesh = obj.isSkinnedMesh
        ? new THREE.SkinnedMesh(obj.geometry, olMat)
        : new THREE.Mesh(obj.geometry, olMat);
      olMesh.userData.decorative = true;
      olMesh.frustumCulled = false;
      olMesh.visible = this.outlineEnabled;
      if (obj.isSkinnedMesh) olMesh.bind(obj.skeleton, obj.bindMatrix);
      else {
        olMesh.position.copy(obj.position);
        olMesh.quaternion.copy(obj.quaternion);
        olMesh.scale.copy(obj.scale);
      }
      obj.parent.add(olMesh);
      outlineList.push(olMesh);
    }
  }

  _disposeObjectTree(obj, auxTextures = []) {
    if (!obj) return;
    // GLTF primitives and their ink passes share skeletons, maps and geometry.
    // Shader uniforms are not disposed by Material.dispose().
    const resources = new Set(auxTextures);
    obj.traverse(o => {
      if (o.isMesh || o.isSprite) {
        if (o.isMesh) resources.add(o.geometry); // Sprite geometry belongs to Three.js.
        if (o.skeleton) resources.add(o.skeleton);
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) {
          resources.add(m);
          resources.add(m?.map);
          resources.add(m?.uniforms?.uMap?.value);
        }
      }
    });
    for (const resource of resources) {
      if (resource && !resource.userData?.shared) resource.dispose?.();
    }
  }

  _disposeActor(a) {
    a.mixer.stopAllAction();
    a.mixer.uncacheRoot(a.root);
    a.container.removeFromParent();
    this._disposeObjectTree(a.container, a.auxTextures);
  }

  _disposeFurniture() {
    if (!this.furniture) return;
    if (this.furniture.fx) this._clearFxPool(this.furniture.fx);
    this.furniture.mixer?.stopAllAction?.();
    this.stagePivot.remove(this.furniture.root);
    this._disposeObjectTree(this.furniture.root);
    this.furniture = null;
  }

  _disposeCurrent() {
    this._cancelMousePickup();
    this.furnitureToken++;
    this._disposeFurniture();
    for (const a of this.actors) this._disposeActor(a);
    this.actors = [];
    this.activeCombo = null;
    this.pickupHeld = false;
    this.liftY = 0;
    this.dragPos.set(0, 0, 0);
    this.dragTargetPos.set(0, 0, 0);
    this.swayAngle = 0;
    this.dragLatVel = 0;
    this.modelPivot.position.set(0, 0, 0);
    this.modelPivot.quaternion.identity();
    this.dirty = true;
  }

  _loadSharedMouthTex(url) {
    if (!url) return Promise.resolve(null);
    if (this.mouthTexCache.has(url)) return this.mouthTexCache.get(url);
    const p = new Promise(resolve => {
      this.texLoader.load(
        resourceURL(url),
        tex => {
          tex.flipY = false;
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.generateMipmaps = false;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.userData.shared = true;
          resolve(tex);
        },
        undefined,
        () => resolve(null)
      );
    });
    this.mouthTexCache.set(url, p);
    return p;
  }

  _loadMatCatalog() {
    if (this.matCatalog) return Promise.resolve(this.matCatalog);
    if (!this.matCatalogPromise) {
      this.matCatalogPromise = fetch('./studio-materials.json?v=web3d1')
        .then(r => (r.ok ? r.json() : {}))
        .catch(() => ({}))
        .then(data => {
          this.matCatalog = data || {};
          return this.matCatalog;
        });
    }
    return this.matCatalogPromise;
  }

  _loadFxCatalog() {
    if (this.fxCatalog) return Promise.resolve(this.fxCatalog);
    if (!this.fxCatalogPromise) {
      this.fxCatalogPromise = fetch('./studio-fx.json?v=web3d1')
        .then(r => (r.ok ? r.json() : {}))
        .catch(() => ({}))
        .then(data => {
          this.fxCatalog = data || {};
          return this.fxCatalog;
        });
    }
    return this.fxCatalogPromise;
  }

  _loadFxMeshCatalog() {
    if (this.fxMeshCatalog) return Promise.resolve(this.fxMeshCatalog);
    if (!this.fxMeshCatalogPromise) {
      this.fxMeshCatalogPromise = fetch('./studio-fx-meshes.json?v=web3d1')
        .then(r => (r.ok ? r.json() : {}))
        .catch(() => ({}))
        .then(data => {
          this.fxMeshCatalog = data || {};
          return this.fxMeshCatalog;
        });
    }
    return this.fxMeshCatalogPromise;
  }

  _getFxMeshGeom(meshKey) {
    if (!meshKey) return this.fxPlaneGeom;
    if (this.fxMeshGeomCache.has(meshKey)) return this.fxMeshGeomCache.get(meshKey);
    const raw = this.fxMeshCatalog?.[meshKey];
    if (!raw?.p?.length || !raw?.i?.length) return this.fxPlaneGeom;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(raw.p, 3));
    if (raw.u?.length) geom.setAttribute('uv', new THREE.Float32BufferAttribute(raw.u, 2));
    geom.setIndex(raw.i);
    geom.computeBoundingSphere();
    geom.userData.shared = true;
    this.fxMeshGeomCache.set(meshKey, geom);
    return geom;
  }

  _loadFxTex(url) {
    if (!url) return Promise.resolve(null);
    if (this.fxTexCache.has(url)) return this.fxTexCache.get(url);
    const p = new Promise(resolve => {
      this.texLoader.load(
        resourceURL(url),
        tex => {
          tex.flipY = true;
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = this.anisotropy;
          tex.userData.shared = true;
          resolve(tex);
        },
        undefined,
        () => resolve(null)
      );
    });
    this.fxTexCache.set(url, p);
    return p;
  }

  _clearFxPool(fxState) {
    if (!fxState) return;
    for (const p of fxState.particles) {
      p.mesh.removeFromParent();
      p.mesh.material?.dispose?.();
    }
    fxState.particles.length = 0;
    fxState.states.length = 0;
    fxState.lastTime = -1;
  }

  _resolveActorBone(a, boneName) {
    if (!boneName) return a.bonesByName.get('bone_root') || a.root;
    return (
      a.bonesByName.get(boneName) ||
      a.bonesByLower.get(boneName.toLowerCase()) ||
      a.bonesByName.get(boneName.replace(/ /g, '_')) ||
      a.bonesByName.get('bone_root') ||
      a.root
    );
  }

  _spawnFxParticle(fxState, fxContainer, ownerActor, em, initialAge = 0) {
    if (fxState.particles.length >= 120) return;
    const boneObj = ownerActor ? this._resolveActorBone(ownerActor, em.bone) : null;
    const nlow = (em.name || '').toLowerCase();
    const isFlareLike = /flare|star|spark|glitter|shine/.test(nlow);
    const baseTex = (em.tex && fxState.texMap.get(em.tex)) || (isFlareLike ? this.fxFallbackStarTex : this.fxFallbackGlowTex);
    const isMesh3D = em.rm === 4 && !!em.mesh;
    const geom = isMesh3D ? this._getFxMeshGeom(em.mesh) : this.fxPlaneGeom;

    const blend = em.blend || 'premul';
    const light = ownerActor ? pickupLightKind(em) : '';
    const backlight = !!light && light !== 'bokeh';
    const isBigGlow = !light && !isMesh3D && (em.size || 0) >= 0.72 && /glow|aura|halo|back|light/.test(nlow);
    const mat = createFxShaderMaterial(baseTex, blend, em.hdr || 1.0, true, !!em.luma, light);
    if (em.sheet && (em.sheet[0] > 1 || em.sheet[1] > 1)) {
      mat.uniforms.uUvRepeat.value.set(1 / em.sheet[0], 1 / em.sheet[1]);
    }
    const mesh = new THREE.Mesh(geom, mat);
    mesh.userData.decorative = true;
    if (light) mesh.userData.pickupGlow = light;
    mesh.frustumCulled = false;
    mesh.renderOrder = isBigGlow ? 2 : blend === 'alpha' ? 10 : 9;
    if (backlight) mesh.renderOrder = /_base$/i.test(nlow) ? -2 : -1;
    fxContainer.add(mesh);

    const colArr = em.color || [1, 1, 1, 1.0];
    let baseRgb = [colArr[0] ?? 1, colArr[1] ?? 1, colArr[2] ?? 1];
    if (Array.isArray(em.pal) && em.pal.length >= 2) {
      if (em.pal.length === 2) {
        const f = Math.random();
        baseRgb = [
          em.pal[0][0] + (em.pal[1][0] - em.pal[0][0]) * f,
          em.pal[0][1] + (em.pal[1][1] - em.pal[0][1]) * f,
          em.pal[0][2] + (em.pal[1][2] - em.pal[0][2]) * f,
        ];
      } else {
        const pick = em.pal[Math.floor(Math.random() * em.pal.length)];
        baseRgb = [pick[0], pick[1], pick[2]];
      }
    }

    const rawAlpha = colArr[3] ?? 1.0;
    const hasAlphaCurve = Array.isArray(em.alphaCurve) && em.alphaCurve.some(v => v > 0.02);
    const isZeroAlphaAdd = (blend === 'premul' || blend === 'add') && rawAlpha <= 0.02 && !hasAlphaCurve;

    const rad = em.rad || 0;
    let ox = em.pos?.[0] || 0;
    let oy = em.pos?.[1] || 0;
    let oz = em.pos?.[2] || 0;
    if (Array.isArray(em.box)) {
      ox += (Math.random() - 0.5) * em.box[0];
      oy += (Math.random() - 0.5) * em.box[1];
      oz += (Math.random() - 0.5) * em.box[2];
    } else if (rad > 0) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const rr = rad * Math.cbrt(Math.random());
      ox += rr * Math.sin(phi) * Math.cos(theta);
      oy += rr * Math.sin(phi) * Math.sin(theta);
      oz += rr * Math.cos(phi);
    }
    const localOff = new THREE.Vector3(ox, oy, oz);

    const spd = em.speed || 0;
    const hasVel = Array.isArray(em.vel) && (Math.abs(em.vel[0]) + Math.abs(em.vel[1]) + Math.abs(em.vel[2]) > 0.005);
    const stationary = !hasVel && spd < 0.04 && rad < 0.04 && !em.box;

    // The Z separation of a root-bound glow layer belongs behind the
    // actor in view space. Keep random bokeh offsets in the particle cloud.
    const {p: wp} = this.fxScratch;
    let layerZ = 0;
    if (light === 'bokeh' && em.bone === 'bone_root' && em.pos) {
      wp.fromArray(em.pos);
      boneObj.localToWorld(wp);
      layerZ = fxContainer.worldToLocal(wp).z;
    }
    wp.copy(localOff);
    if (boneObj && ownerActor) {
      boneObj.localToWorld(wp);
      ownerActor.container.worldToLocal(wp);
    }

    const vel = new THREE.Vector3(
      (hasVel ? em.vel[0] : 0) + (Math.random() - 0.5) * spd * 0.9,
      (hasVel ? em.vel[1] : 0) + (0.25 + Math.random() * 0.75) * spd * 0.75,
      (hasVel ? em.vel[2] : 0) + (Math.random() - 0.5) * spd * 0.9
    );

    let sizeX = Math.max(0.015, em.size || 0.16);
    if (isBigGlow && sizeX > 1.25) sizeX = 0.95 + (sizeX - 1.25) * 0.35;
    let sizeY = em.sizeY != null ? em.sizeY : (isMesh3D ? sizeX : sizeX / THREE.MathUtils.clamp(em.sheet ? (em.aspect || 1) * (em.sheet[1] / em.sheet[0]) : (em.aspect || 1), 0.45, 2.2));
    const sizeZ = em.sizeZ != null ? em.sizeZ : sizeX;
    if (isBigGlow) sizeY = Math.min(sizeY, sizeX);

    const baseQuat = new THREE.Quaternion();
    if (Array.isArray(em.quat) && em.quat.length === 4) {
      baseQuat.set(em.quat[0], em.quat[1], em.quat[2], em.quat[3]).normalize();
    }

    const pObj = {
      mesh,
      em,
      boneObj,
      ownerActor,
      localOff,
      stationary,
      pos: wp.clone(),
      vel,
      age: initialAge,
      life: Math.max(0.10, em.life || 0.75),
      sizeX,
      sizeY,
      sizeZ,
      isMesh3D,
      isBigGlow,
      backlight,
      layerZ,
      rm: em.rm || 0,
      align: em.align || 0,
      stretch: em.stretch || 2.0,
      baseQuat,
      baseRgb,
      // Zero-alpha emissive particles carry their fade in the RGB curve.
      baseAlpha: light && rawAlpha === 0 && blend !== 'alpha' ? 1.0 :
        isZeroAlphaAdd ? 0.0 : THREE.MathUtils.clamp(rawAlpha * (isBigGlow ? 0.72 : 1.0), 0.0, 1.0),
      isZeroAlphaAdd,
      hasColCurve: Array.isArray(em.colCurve) && em.colCurve.length >= 2,
      sheet: em.sheet || null,
      scroll: em.scroll || null,
      rot: em.rot || 0,
      rotSpeed: em.rspd || 0,
    };
    fxState.particles.push(pObj);
    this._syncFxParticle(fxContainer, pObj, 0);
  }

  _syncFxParticle(fxContainer, p, dt) {
    const {p: wp, cam, dir, up, right, vel, q, q2, m4, zAxis, colArr} = this.fxScratch;
    const u = THREE.MathUtils.clamp(p.age / p.life, 0, 1);

    if (p.stationary) {
      wp.copy(p.localOff);
      if (p.boneObj && p.ownerActor) {
        p.boneObj.localToWorld(wp);
        p.ownerActor.container.worldToLocal(wp);
      }
    } else {
      if (dt > 0) {
        p.vel.y -= (p.em.grav || 0) * 1.6 * dt;
        p.pos.addScaledVector(p.vel, dt);
        if (!p.ownerActor && (p.em.grav || 0) > 0.25 && p.pos.y < Math.max(0.08, p.sizeY * 0.55)) {
          p.pos.y = Math.max(0.08, p.sizeY * 0.55);
          p.age = p.life;
          p.mesh.material.uniforms.uAlpha.value = 0;
          return;
        }
      }
      wp.copy(p.pos);
    }

    // Rotate the authored layer separation with the camera. Preserve bone
    // motion and leave small foreground flares on the ordinary FX path.
    if (p.mesh.userData.pickupGlow) {
      const layerZ = p.backlight && p.em.bone === 'bone_root' ? wp.z : p.layerZ;
      if (layerZ) {
        fxContainer.getWorldQuaternion(q2).invert().multiply(this.camera.quaternion);
        dir.copy(zAxis).applyQuaternion(q2);
        wp.z -= layerZ;
        wp.addScaledVector(dir, layerZ);
      }
    } else if (!p.isMesh3D && p.rm !== 2 && p.align === 0 && p.ownerActor) {
      cam.copy(this.camera.position);
      fxContainer.worldToLocal(cam);
      dir.subVectors(cam, wp);
      if (dir.lengthSq() > 1e-6) {
        dir.normalize();
        wp.addScaledVector(dir, p.isBigGlow ? -0.16 : 0.045);
      }
    }

    const sCurve = p.em.sizeCurve ? evalCurve5(p.em.sizeCurve, u) : 1.0;
    let aCurve;
    if (p.isZeroAlphaAdd) {
      aCurve = p.hasColCurve ? 1.0 : Math.sin(u * Math.PI);
    } else if (p.em.alphaCurve) {
      aCurve = evalCurve5(p.em.alphaCurve, u);
    } else {
      aCurve = Math.pow(Math.sin(u * Math.PI), 0.50);
    }

    let cr = p.baseRgb[0], cg = p.baseRgb[1], cb = p.baseRgb[2];
    if (p.hasColCurve) {
      evalColorCurve5(p.em.colCurve, u, colArr);
      cr *= colArr[0];
      cg *= colArr[1];
      cb *= colArr[2];
    }
    const mat = p.mesh.material;
    mat.uniforms.uColor.value.setRGB(srgbChannelToLin(cr), srgbChannelToLin(cg), srgbChannelToLin(cb));
    mat.uniforms.uBaseA.value = p.baseAlpha;
    mat.uniforms.uAlpha.value = THREE.MathUtils.clamp(aCurve, 0, 1);

    p.rot += p.rotSpeed * dt;
    p.mesh.position.copy(wp);

    const sx = Math.max(0.002, p.sizeX * Math.max(0.01, sCurve));
    const sy = Math.max(0.002, p.sizeY * Math.max(0.01, sCurve));
    const sz = Math.max(0.002, p.sizeZ * Math.max(0.01, sCurve));

    // FX_MAT_Circle_Ngone_01 and FX_MAT_Gra_W_02_Alpha are planar mesh
    // particles with RenderAlignment=View, not bone-local props.
    if (!p.backlight && (p.isMesh3D || p.align === 1 || p.align === 2)) {
      // 3D FX Mesh OR Local/World-aligned display panel (e.g., arcade monitor screen, claw machine LED marquee)
      p.mesh.quaternion.copy(p.baseQuat);
      if (Math.abs(p.rot) > 1e-4) {
        q.setFromAxisAngle(zAxis, p.rot);
        p.mesh.quaternion.multiply(q);
      }
      p.mesh.scale.set(sx, sy, p.isMesh3D ? sz : 1);
    } else if (p.rm === 2) {
      p.mesh.rotation.set(-Math.PI / 2, 0, p.rot);
      p.mesh.scale.set(sx, sy, 1);
    } else if (p.rm === 1 && p.vel.lengthSq() > 1e-4) {
      fxContainer.getWorldQuaternion(q2);
      vel.copy(p.vel).applyQuaternion(q2).normalize();
      cam.copy(this.camera.position);
      dir.copy(wp).applyMatrix4(fxContainer.matrixWorld);
      dir.subVectors(cam, dir).normalize();
      right.crossVectors(vel, dir);
      if (right.lengthSq() < 1e-5) right.set(1, 0, 0);
      else right.normalize();
      up.crossVectors(dir, right).normalize();
      m4.makeBasis(right, up, dir);
      q.setFromRotationMatrix(m4);
      q2.invert();
      p.mesh.quaternion.copy(q2).multiply(q);
      p.mesh.scale.set(sx, sy * p.stretch, 1);
    } else {
      fxContainer.getWorldQuaternion(q2).invert();
      p.mesh.quaternion.copy(q2).multiply(this.camera.quaternion);
      if (Math.abs(p.rot) > 1e-4) {
        q.setFromAxisAngle(zAxis, p.rot);
        p.mesh.quaternion.multiply(q);
      }
      p.mesh.scale.set(sx, sy, 1);
    }

    if (p.sheet) {
      const total = p.sheet[0] * p.sheet[1];
      const idx = Math.min(total - 1, Math.floor(u * total));
      const col = idx % p.sheet[0];
      const row = Math.floor(idx / p.sheet[0]);
      mat.uniforms.uUvOffset.value.set(col / p.sheet[0], 1 - (row + 1) / p.sheet[1]);
    } else if (p.scroll) {
      mat.uniforms.uUvOffset.value.set((p.scroll[0] * p.age) % 1, (p.scroll[1] * p.age) % 1);
    }
  }

  _stepFxGroups(fxState, fxContainer, ownerActor, groups, t, dt) {
    if (fxState.lastTime >= 0 && t < fxState.lastTime - 0.5) {
      fxState.states.length = 0;
    }
    fxState.lastTime = t;

    while (fxState.states.length < groups.length) {
      fxState.states.push({activeWin: -1, firedBursts: [], rateAccum: [], ambientCycle: []});
    }

    for (let gi = 0; gi < groups.length; gi++) {
      const g = groups[gi];
      const st = fxState.states[gi];
      let winIdx = -1;
      let wStart = 0;
      let wEnd = 0;
      for (let wi = 0; wi < g.windows.length; wi++) {
        const [ws, we] = g.windows[wi];
        if (t >= ws - 0.01 && t <= we + 0.02) {
          winIdx = wi;
          wStart = ws;
          wEnd = we;
          break;
        }
      }
      if (winIdx >= 0) {
        if (st.activeWin !== winIdx) {
          st.activeWin = winIdx;
          st.firedBursts = g.emitters.map(() => new Set());
          st.rateAccum = g.emitters.map(() => 0);
          st.ambientCycle = g.emitters.map(() => -1);
        }
        const isAmbient = wEnd >= 900;
        const el = Math.max(0, t - wStart);
        for (let ei = 0; ei < g.emitters.length; ei++) {
          const em = g.emitters[ei];
          let emTime = el - (em.delay || 0);
          if (emTime < 0) continue;
          if (isAmbient && em.rate <= 0) {
            const period = Math.max(0.5, Math.min(em.life || 2.0, em.dur || 6.0));
            const cyc = Math.floor(emTime / period);
            if (cyc !== st.ambientCycle[ei]) {
              st.ambientCycle[ei] = cyc;
              st.firedBursts[ei].clear();
            }
            emTime = emTime - cyc * period;
          }
          const bursts = em.bursts || [];
          for (let bi = 0; bi < bursts.length; bi++) {
            if (st.firedBursts[ei].has(bi)) continue;
            const [bt, bc] = bursts[bi];
            if (emTime >= bt) {
              st.firedBursts[ei].add(bi);
              const age = emTime - bt;
              if (age < (em.life || 0.75) * 0.94) {
                for (let k = 0; k < bc; k++) this._spawnFxParticle(fxState, fxContainer, ownerActor, em, age);
              }
            }
          }
          if (em.rate > 0 && (em.loop || isAmbient || emTime <= (em.dur || 2.0))) {
            st.rateAccum[ei] += em.rate * dt;
            while (st.rateAccum[ei] >= 1) {
              st.rateAccum[ei] -= 1;
              this._spawnFxParticle(fxState, fxContainer, ownerActor, em, 0);
            }
          }
        }
      } else {
        st.activeWin = -1;
      }
    }

    const list = fxState.particles;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.age += dt;
      if (p.age >= p.life) {
        p.mesh.removeFromParent();
        p.mesh.material?.dispose?.();
        list.splice(i, 1);
        continue;
      }
      this._syncFxParticle(fxContainer, p, dt);
    }
  }

  _updateActorPickupFx(a, dt) {
    if (!a?.pickupFx?.groups?.length) return;
    if (a.currentClip !== 'Formation_Pickup') {
      if (a.pickupFx.particles.length || a.pickupFx.lastTime >= 0) this._clearFxPool(a.pickupFx);
      return;
    }
    const act = a.actions.get('Formation_Pickup');
    if (!act) return;
    const clipLen = Math.max(0.1, act.getClip()?.duration || 6.0);
    const t = ((act.time % clipLen) + clipLen) % clipLen;
    a.container.updateMatrixWorld(true);
    this._stepFxGroups(a.pickupFx, a.fxContainer, a, a.pickupFx.groups, t, dt);
  }

  _updateFurnitureFx(dt) {
    const f = this.furniture;
    if (!f?.fx?.groups?.length) return;
    const activeFurnLow = (f.activeClip || '').toLowerCase();
    const activeCharLow = (this.actors[0]?.currentClip || '').toLowerCase();
    const activeGroups = f.fx.groups.filter(g => {
      const hasClipTags = (g.clips && g.clips.length > 0) || (g.charClips && g.charClips.length > 0);
      if (!hasClipTags) return true;
      if (activeFurnLow && g.clips?.includes(activeFurnLow)) return true;
      if (activeCharLow && g.charClips?.includes(activeCharLow)) return true;
      return false;
    });
    if (!activeGroups.length) {
      if (f.fx.particles.length) this._clearFxPool(f.fx);
      return;
    }
    const refAct = f.activeAction || (this.actors[0] && this.actors[0].actions.get(this.actors[0].currentClip));
    const clipLen = Math.max(0.1, refAct?.getClip()?.duration || 10.0);
    const t = refAct ? (((refAct.time % clipLen) + clipLen) % clipLen) : (this.haloTimeUniform.value % clipLen);
    f.root.updateMatrixWorld(true);
    this._stepFxGroups(f.fx, f.fx.container, null, activeGroups, t, dt);
  }

  _applyMouthTileCode(a, code, flipX = false) {
    if (!a.mouthTileVec) return;
    if (code === -1 || code == null) {
      code = a.mouthDefaultTile ?? 300;
      flipX = false;
    }
    const cols = Math.max(1, a.mouthCols || 8);
    const rows = Math.max(1, a.mouthRows || 8);
    const absCode = Math.abs(Math.trunc(code));
    const row = Math.floor(absCode / 100) % rows;
    const col = (absCode % 100) % cols;
    a.mouthTileVec.set(col, row);
    if (a.mouthFlipXUniform) a.mouthFlipXUniform.value = flipX ? 1.0 : 0.0;
    a.lastMouthCode = code;
    a.lastMouthFlipX = !!flipX;
  }

  _updateActorMouth(a) {
    if (!a?.mouthTileVec) return;
    const evs = a.mouthEventsByClip?.get(a.currentClip);
    if (!evs || !evs.length) {
      if (a.currentClip && a.currentClip.startsWith('Victory_End') && a.lastMouthCode != null) {
        this._applyMouthTileCode(a, a.lastMouthCode, a.lastMouthFlipX);
      } else {
        this._applyMouthTileCode(a, a.mouthDefaultTile ?? 300, false);
      }
      return;
    }
    const act = a.actions.get(a.currentClip);
    const t = act ? act.time : 0;
    if (evs[0][0] > 0.06 && t < evs[0][0] - 0.015) {
      this._applyMouthTileCode(a, a.mouthDefaultTile ?? 300, false);
      return;
    }
    let chosenCode = evs[0][1];
    let chosenFlip = !!evs[0][2];
    for (let i = 0; i < evs.length; i++) {
      if (evs[i][0] <= t + 0.015) {
        chosenCode = evs[i][1];
        chosenFlip = !!evs[i][2];
      } else {
        break;
      }
    }
    this._applyMouthTileCode(a, chosenCode, chosenFlip);
  }

  async _createActorInstance(item, offset = [0, 0, 0], bobSeed = 0) {
    const aux = item.aux || {};
    const mouthMeta = item.mouth || null;
    const [gltf, body_mask, hair_mask, face_mask, hair_spec, halo_trail_grad, halo_trail_mask, halo_fx_atlas, mouthTex, fxCat, matCat] = await Promise.all([
      this.loader.loadAsync(resourceURL(item.url)),
      this._loadTex(aux.body_mask, false),
      this._loadTex(aux.hair_mask, false),
      this._loadTex(aux.face_mask, false),
      this._loadTex(aux.hair_spec, false),
      this._loadTex(aux.halo_trail_grad, true),
      this._loadTex(aux.halo_trail_mask, false),
      this._loadTex(aux.halo_fx_atlas, false),
      this._loadSharedMouthTex(mouthMeta?.tex),
      this._loadFxCatalog(),
      this._loadMatCatalog(),
      this._loadFxMeshCatalog(),
    ]);
    const container = new THREE.Group();
    container.position.set(offset[0] || 0, offset[1] || 0, offset[2] || 0);
    container.add(gltf.scene);

    const fxContainer = new THREE.Group();
    fxContainer.userData.decorative = true;
    container.add(fxContainer);

    const mCols = mouthMeta?.cols || 8;
    const mRows = mouthMeta?.rows || 8;
    const mDef = typeof mouthMeta?.defaultTile === 'number' ? mouthMeta.defaultTile : 300;
    const mouthEventsByClip = new Map();
    for (const an of item.animations || []) {
      if (an.mouthEvents?.length) mouthEventsByClip.set(an.name, an.mouthEvents);
    }

    const pickupGroups = fxCat?.pickupFx?.[item.id] || [];
    const fxTexUrls = new Set();
    for (const g of pickupGroups) {
      for (const em of g.emitters || []) {
        if (em.tex) fxTexUrls.add(em.tex);
      }
    }
    const texMap = new Map();
    if (fxTexUrls.size) {
      await Promise.all([...fxTexUrls].map(async u => {
        const tx = await this._loadFxTex(u);
        if (tx) texMap.set(u, tx);
      }));
    }

    const a = {
      item,
      container,
      fxContainer,
      root: gltf.scene,
      mixer: new THREE.AnimationMixer(gltf.scene),
      actions: new Map(),
      currentClip: null,
      bonesByName: new Map(),
      bonesByLower: new Map(),
      mats: matCat?.[item.id] || null,
      mouthTex,
      mouthCols: mCols,
      mouthRows: mRows,
      mouthDefaultTile: mDef,
      mouthGridVec: new THREE.Vector2(mCols, mRows),
      mouthTileVec: new THREE.Vector2((Math.abs(mDef) % 100) % mCols, Math.floor(Math.abs(mDef) / 100) % mRows),
      mouthFlipXUniform: {value: 0.0},
      lastMouthCode: mDef,
      lastMouthFlipX: false,
      mouthEventsByClip,
      pickupFx: {groups: pickupGroups, texMap, states: [], particles: [], lastTime: -1},
      haloRoot: null,
      haloFxGroup: null,
      headBone: null,
      feet: {},
      haloOffset: null,
      headBindInvQuat: null,
      haloSnapped: false,
      haloSpinners: [],
      haloParticles: [],
      weaponMeshes: [],
      outlineMeshes: [],
      bobSeed,
    };

    const auxMaps = {body_mask, hair_mask, face_mask, hair_spec, halo_trail_grad, halo_trail_mask, halo_fx_atlas};
    a.auxTextures = Object.values(auxMaps).filter(Boolean);
    this._tuneActorMaterials(a, auxMaps);
    this._buildActorHaloParticles(a, auxMaps);

    // Detach HaloRoot from Bip001_Head into actor container for level follow
    if (a.haloRoot && a.headBone) {
      container.updateMatrixWorld(true);
      const hp = new THREE.Vector3();
      const hq = new THREE.Quaternion();
      const rp = new THREE.Vector3();
      a.headBone.getWorldPosition(hp);
      a.headBone.getWorldQuaternion(hq);
      a.haloRoot.getWorldPosition(rp);
      container.worldToLocal(hp);
      container.worldToLocal(rp);
      a.haloOffset = rp.sub(hp);
      a.headBindInvQuat = hq.invert();
      container.attach(a.haloRoot);
    }

    for (const clip of gltf.animations || []) {
      a.actions.set(clip.name, a.mixer.clipAction(clip));
    }
    return a;
  }

  async _ensureFurniture(furnMeta, furnClip = null) {
    const request = ++this.furnitureToken;
    if (!furnMeta) {
      this._disposeFurniture();
      return;
    }
    if (this.furniture?.id === furnMeta.id) {
      this._playFurnitureClip(furnClip);
      return;
    }
    const [gltf, fxCat] = await Promise.all([
      this.loader.loadAsync(resourceURL(furnMeta.url)),
      this._loadFxCatalog(),
      this._loadFxMeshCatalog(),
    ]);
    const fRoot = gltf.scene;
    if (request !== this.furnitureToken) {
      this._disposeObjectTree(fRoot);
      return false;
    }
    this._disposeFurniture();
    const outlineMeshes = [];
    this._tuneFurnitureMaterials(fRoot, outlineMeshes);
    this.stagePivot.add(fRoot);

    const furnFxContainer = new THREE.Group();
    furnFxContainer.userData.decorative = true;
    fRoot.add(furnFxContainer);

    const furnGroups = fxCat?.furnitureFx?.[furnMeta.id] || [];
    const fxTexUrls = new Set();
    for (const g of furnGroups) {
      for (const em of g.emitters || []) {
        if (em.tex) fxTexUrls.add(em.tex);
      }
    }
    const texMap = new Map();
    if (fxTexUrls.size) {
      await Promise.all([...fxTexUrls].map(async u => {
        const tx = await this._loadFxTex(u);
        if (tx) texMap.set(u, tx);
      }));
    }
    if (request !== this.furnitureToken) {
      this._disposeObjectTree(fRoot);
      return false;
    }

    const mixer = new THREE.AnimationMixer(fRoot);
    const actions = new Map();
    for (const clip of gltf.animations || []) actions.set(clip.name, mixer.clipAction(clip));

    this.furniture = {
      id: furnMeta.id,
      root: fRoot,
      mixer,
      actions,
      activeClip: null,
      activeAction: null,
      outlineMeshes,
      meta: furnMeta,
      fx: {groups: furnGroups, texMap, states: [], particles: [], lastTime: -1, container: furnFxContainer},
    };
    this._playFurnitureClip(furnClip);
  }

  _playFurnitureClip(clipName = null) {
    if (!this.furniture) return;
    if (this.furniture.fx) this._clearFxPool(this.furniture.fx);
    const acts = this.furniture.actions;
    if (!acts.size) {
      this.furniture.activeClip = null;
      this.furniture.activeAction = null;
      return;
    }
    const target = (clipName && acts.has(clipName))
      ? clipName
      : [...acts.keys()].find(k => !k.toLowerCase().endsWith('_idle')) || [...acts.keys()][0];
    this.furniture.mixer.stopAllAction();
    const act = acts.get(target);
    this.furniture.activeClip = target;
    this.furniture.activeAction = act || null;
    if (act) {
      act.reset();
      act.setLoop(THREE.LoopRepeat, Infinity);
      act.play();
    }
  }

  async load(item) {
    const token = ++this.loadToken;
    this.cb.onLoading?.(true, `正在载入 3D 模型：${item.actor} · ${item.label}`);
    try {
      const actor = await this._createActorInstance(item, [0, 0, 0], 0);
      if (token !== this.loadToken) {
        this._disposeActor(actor);
        return;
      }
      this._disposeCurrent();
      this.actors = [actor];
      this.modelPivot.add(actor.container);
      this.floorRing.visible = this.floorRingEnabled;

      actor.mixer.addEventListener('finished', () => {
        if (this.pickupHeld || this.activeCombo) return;
        const cur = actor.currentClip || '';
        // Auto-chain Victory_Start* -> Victory_End*
        if (cur.startsWith('Victory_Start')) {
          const endName = cur.replace('Victory_Start', 'Victory_End');
          if (actor.actions.has(endName)) {
            this._playOnActor(actor, endName, true, 0.16);
            this.cb.onState?.();
            return;
          }
        }
        if (actor.actions.has('Cafe_Idle')) {
          this._playOnActor(actor, 'Cafe_Idle', true, 0.22);
          this.cb.onState?.();
        }
      });

      const defaultClip = actor.actions.has('Cafe_Idle')
        ? 'Cafe_Idle'
        : [...actor.actions.keys()][0] || null;
      if (defaultClip) {
        this._playOnActor(actor, defaultClip, true, 0);
        actor.mixer.update(0.001);
      }

      this._updateActorHalo(actor, 0, true);
      this._updateActorMouth(actor);
      this.cb.onLoaded?.(item, this.getAnimations());
      this.resetCamera('solo');
      this._updateFloor();
      this.renderer.render(this.scene, this.camera);
    } finally {
      if (token === this.loadToken) this.cb.onLoading?.(false);
    }
  }

  async loadCombo(combo, charMap, furnMap) {
    const token = ++this.loadToken;
    this.cb.onLoading?.(true, `正在载入多人联动：${combo.title}`);
    try {
      const members = combo.members.filter(m => charMap.has(m.charId));
      if (!members.length) throw new Error('联动角色未就绪');
      const results = await Promise.allSettled(
        members.map((m, idx) => this._createActorInstance(charMap.get(m.charId), m.offset || [0, 0, 0], idx * 1.7))
      );
      const built = results.filter(r => r.status === 'fulfilled').map(r => r.value);
      const failed = results.find(r => r.status === 'rejected');
      if (token !== this.loadToken || failed) {
        for (const a of built) this._disposeActor(a);
        if (token === this.loadToken && failed) throw failed.reason;
        return;
      }
      this._disposeCurrent();
      this.activeCombo = combo;
      this.actors = built;
      for (const a of built) this.modelPivot.add(a.container);
      this.floorRing.visible = false;

      if (combo.furnitureId && furnMap?.[combo.furnitureId]) {
        await this._ensureFurniture(furnMap[combo.furnitureId], combo.furnitureClip || null);
      }
      if (token !== this.loadToken) return;

      // Wire synchronized victory start -> victory end transition on leader actor
      if (combo.kind === 'victory' && built[0]) {
        built[0].mixer.addEventListener('finished', () => {
          if (this.activeCombo !== combo) return;
          for (let i = 0; i < built.length; i++) {
            const endClip = members[i].endClip;
            if (endClip && built[i].actions.has(endClip)) {
              this._playOnActor(built[i], endClip, true, 0.14);
            }
          }
          this.cb.onState?.();
        });
      }

      this.cb.onComboLoaded?.(combo);
      // Sample mid-formation pose briefly to fit camera around final victory/furniture positions, then restart from t=0
      if (combo.kind === 'victory') {
        this.replayCombo(false);
        for (const a of this.actors) {
          a.mixer?.update(2.8);
          this._updateActorHalo(a, 0, true);
        }
        this.resetCamera('combo');
        this.replayCombo(true);
      } else {
        this.replayCombo(true);
        this.resetCamera(combo.furnitureId ? 'furniture' : 'combo');
      }
      this._updateFloor();
      this.renderer.render(this.scene, this.camera);
    } finally {
      if (token === this.loadToken) this.cb.onLoading?.(false);
    }
  }

  replayCombo(emitVoice = true) {
    if (!this.activeCombo || !this.actors.length) return;
    const isVic = this.activeCombo.kind === 'victory';
    const members = this.activeCombo.members;
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      const clip = members[i]?.clip;
      if (clip && a.actions.has(clip)) {
        this._playOnActor(a, clip, !isVic, 0);
        a.mixer.setTime(0);
        a.mixer.update(0.001);
        this._updateActorHalo(a, 0, true);
        this._updateActorMouth(a);
      }
    }
    if (this.furniture) {
      this._playFurnitureClip(this.activeCombo.furnitureClip || null);
      this.furniture.mixer.setTime(0);
      this.furniture.mixer.update(0.001);
    }
    if (emitVoice) this.cb.onComboAction?.(this.activeCombo);
    this.cb.onState?.();
  }

  getAnimations() {
    const a = this.actors[0];
    if (!a) return [];
    const metaByName = new Map((a.item.animations || []).map(x => [x.name, x]));
    return [...a.actions.keys()].map(name => {
      const meta = metaByName.get(name);
      const furnId = meta?.furnitureId || null;
      const furnName = meta?.furnitureName || null;
      let label = ANIM_LABELS[name] || name;
      if (furnName) {
        const suf = name.match(/(_\d+|_Idle)$/i)?.[1] || '';
        label = `🪑 ${furnName}${suf ? suf.replace('_Idle', '·待机').replace('_', '·') : ''}`;
      } else if (meta?.furniture) {
        label = `🪑 ${meta.furniture}`;
      }
      return {
        name,
        label,
        oneShot: isOneShotClip(name),
        furnitureId: furnId,
        furnitureName: furnName,
        furnitureClip: meta?.furnitureClip || null,
      };
    });
  }

  _playOnActor(a, clipName, loop = true, fadeSec = 0.20) {
    this.dirty = true;
    const next = a.actions.get(clipName);
    if (!next) return;
    const prev = a.currentClip ? a.actions.get(a.currentClip) : null;
    next.reset();
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    next.enabled = true;
    next.setEffectiveWeight(1);
    next.setEffectiveTimeScale(1);

    if (prev && prev !== next && fadeSec > 0) {
      prev.crossFadeTo(next, fadeSec, false);
      next.play();
    } else {
      if (prev && prev !== next) prev.stop();
      next.play();
    }
    a.currentClip = clipName;
    if (clipName !== 'Formation_Pickup') this._clearFxPool(a.pickupFx);
    this._updateActorMouth(a);
  }

  async play(clipName, loop = null, fadeSec = 0.20, furnMeta = null, furnClip = null) {
    if (this.activeCombo || !this.actors.length) return;
    const a = this.actors[0];
    if (!a.actions.has(clipName)) return;
    const isOneShot = loop === null ? isOneShotClip(clipName) : !loop;

    if (clipName !== 'Formation_Pickup' && this.pickupHeld) {
      this.pickupHeld = false;
    }

    const previousFurniture = this.furniture?.id;
    const hadFurn = !!this.furniture;
    if (furnMeta) {
      const token = this.loadToken;
      this.cb.onLoading?.(true, `正在载入互动家具：${furnMeta.name}`);
      const pending = this._ensureFurniture(furnMeta, furnClip || null);
      const request = this.furnitureToken;
      try {
        await pending;
      } finally {
        if (token === this.loadToken && request === this.furnitureToken) this.cb.onLoading?.(false);
      }
      if (request !== this.furnitureToken || a !== this.actors[0]) return;
      this.floorRing.visible = false;
      this._playOnActor(a, clipName, !isOneShot, 0);
      a.mixer.setTime(0);
      a.mixer.update(0.001);
      if (this.furniture) {
        this.furniture.mixer.setTime(0);
        this.furniture.mixer.update(0.001);
      }
      this._updateActorHalo(a, 0, true);
      if (previousFurniture !== furnMeta.id) this.resetCamera('furniture');
    } else {
      this.furnitureToken++;
      this.cb.onLoading?.(false);
      if (hadFurn) {
        this._disposeFurniture();
        this.floorRing.visible = this.floorRingEnabled;
      }
      this._playOnActor(a, clipName, !isOneShot, hadFurn || this.paused ? 0 : fadeSec);
      if (hadFurn || this.paused) {
        a.mixer.update(0);
        this._updateActorHalo(a, 0, true);
        if (hadFurn) this.resetCamera('solo');
      }
    }
    this.cb.onAction?.(clipName, a.item, !!furnMeta);
    this.cb.onState?.();
  }
}
