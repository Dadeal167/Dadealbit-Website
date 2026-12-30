// 资源根目录：同域用 './'。分开托管时仅将下行改为完整的 HTTPS 目录，以 / 结尾。
// studio/ 与 studio-voice/ 均位于该目录下。不要在此处写入密钥或签名令牌。
export const RESOURCE_BASE = 'https://assets.dadealbit.xyz/web3d1/';

export function resourceURL(path) {
  if (typeof path !== 'string' || !/^(studio|studio-voice)\//.test(path) ||
      /(?:^|\/)\.\.?(?:\/|$)|[?#%\\]/.test(path)) throw new Error('无效的 3D 资源路径');
  const root = new URL(RESOURCE_BASE, import.meta.url);
  if (root.username || root.password || root.search || root.hash ||
      (root.protocol !== 'https:' && !(root.protocol === 'http:' && ['localhost','127.0.0.1'].includes(root.hostname)))) {
    throw new Error('请使用 HTTPS 资源地址');
  }
  if (!root.pathname.endsWith('/')) root.pathname += '/';
  return new URL(path,root).href;
}
