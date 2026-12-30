// External static asset base URLs for 3D chibi showcase (web3d1), 2D standing portraits (spr1), and official backgrounds (bg1).
export const RESOURCE_BASE = 'https://assets.dadealbit.xyz/web3d1/';
export const SPR_BASE = 'https://assets.dadealbit.xyz/spr1/';
export const BG_BASE = 'https://assets.dadealbit.xyz/bg1/';

function joinBase(base, path) {
  const clean = String(path || '').replace(/^\.?\//, '');
  if (!clean) return base;
  return new URL(clean, base).href;
}

export function resourceURL(path) {
  return joinBase(RESOURCE_BASE, path);
}

export function sprURL(path) {
  return joinBase(SPR_BASE, path);
}

export function bgURL(path) {
  return joinBase(BG_BASE, path);
}
