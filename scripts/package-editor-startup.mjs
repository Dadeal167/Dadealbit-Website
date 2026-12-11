export function renderEditorShell(html, releasePath, files) {
  const appIcon = `./${releasePath}icons/app-192.png`
  const hostedHtml = html.replace(/\b(src|href)=(['"])\.\/([^'"]+)\2/g, (attribute, name, quote, file) => (
    files.has(file) ? `${name}=${quote}./${releasePath}${file}${quote}` : attribute
  ))
  return hostedHtml
    .replace(/<script\s+type="module"(?=[\s>])/i, '<script data-editor-entry type="module"')
    .replace(/<link\s+rel="icon"\s+href="data:,"\s*\/?>/i, `<link rel="icon" href="${appIcon}" type="image/png">`)
    .replace('</head>', () => `<link rel="manifest" href="./${releasePath}manifest.webmanifest">
  <meta name="description" content="Dadealbit 在线 Markdown 编辑器，支持数学公式实时预览、讲义排版、本地离线草稿与云端同步。">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Dadealbit">
  <meta property="og:url" content="https://dadealbit.xyz/editor/">
  <meta property="og:title" content="在线编辑器 · Dadealbit">
  <meta property="og:description" content="在浏览器里写数学公式、整理笔记和排出讲义，支持离线写作与云端同步。">
  <meta property="og:image" content="https://dadealbit.xyz/assets/editor-writing-preview.png">
  <link rel="canonical" href="https://dadealbit.xyz/editor/">
  <link rel="apple-touch-icon" href="${appIcon}">
  <meta name="theme-color" content="#f3f7ff">
</head>`)
    .replace(/<meta\s+charset=[^>]+>/i, match => `${match}\n${startupHead}`)
    .replace('</body>', () => `${startupBody}\n  </body>`)
}

const startupHead = `<script>
    if ((location.protocol === 'http:' && ['dadealbit.xyz', 'www.dadealbit.xyz'].includes(location.hostname))
        || location.hostname === 'www.dadealbit.xyz') {
      const canonicalUrl = new URL(location.href)
      canonicalUrl.protocol = 'https:'
      canonicalUrl.hostname = 'dadealbit.xyz'
      location.replace(canonicalUrl.href)
    }
    window.addEventListener('error', event => {
      if (event.target instanceof HTMLScriptElement && event.target.hasAttribute('data-editor-entry')) {
        document.documentElement.setAttribute('data-editor-entry-failed', '');
      }
    }, true);
  </script>
  ${startupStyles()}`

function startupStyles() {
  return `<style>
    #editor-startup {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: grid;
      place-items: center;
      overflow: auto;
      box-sizing: border-box;
      padding: 24px;
      color-scheme: light;
      color: #18213b;
      background: radial-gradient(ellipse at 50% 26%, #fff, #f3f7ff 70%);
      font: 1rem/1.6 system-ui, "Microsoft YaHei", sans-serif;
    }
    #editor-startup section {
      box-sizing: border-box;
      width: min(100%, 30rem);
      padding: clamp(1.5rem, 6vw, 2.5rem);
      border: 1px solid #dce4f2;
      border-radius: 1.5rem;
      background: #fff;
      box-shadow: 0 .5rem 2.5rem #3158d714;
      text-align: center;
    }
    #editor-startup h1 { margin: 0; color: inherit; font-size: clamp(1.25rem, 5vw, 1.5rem); line-height: 1.35; }
    #editor-startup p { margin: .75rem 0 0; color: #566078; }
    #editor-startup [hidden] { display: none; }
    #editor-startup a, #editor-startup button {
      display: inline-flex;
      min-height: 44px;
      align-items: center;
      margin-top: .75rem;
      padding-inline: .75rem;
      border-radius: .625rem;
      color: #3158d7;
      font: inherit;
      font-size: .875rem;
    }
    #editor-startup button { border: 0; background: #3158d7; color: #fff; cursor: pointer; }
    #editor-startup :focus-visible { outline: 2px solid #3158d7; outline-offset: 3px; }
  </style>`
}

const offlineDownload = 'https://github.com/Dadeal167/Dadeal.bit-Markdown-Editor/releases/latest'

const startupBody = `<aside id="editor-startup" aria-labelledby="startup-title">
    <section>
      <h1 id="startup-title">Dadealbit Markdown 编辑器</h1>
      <p id="startup-status" role="status">正在加载编辑器…</p>
      <button id="startup-retry" type="button" hidden>重新加载</button>
      <a href="../">返回官网</a>
      <a id="startup-fallback" href="${offlineDownload}" hidden>下载离线版</a>
      <noscript><p>请启用 JavaScript 后重新打开编辑器。</p></noscript>
    </section>
  </aside>
  <script>
    (() => {
      const root = document.getElementById('root');
      const startup = document.getElementById('editor-startup');
      const status = document.getElementById('startup-status');
      const retry = document.getElementById('startup-retry');
      const fallback = document.getElementById('startup-fallback');
      function showRecovery(message) {
        status.textContent = message;
        retry.hidden = false;
        fallback.hidden = false;
      }
      const slow = setTimeout(() => showRecovery('网络较慢，编辑器仍在加载。'), 8000);
      const timeout = setTimeout(() => showRecovery('编辑器启动超时。请检查网络连接后重试。'), 30000);
      retry.onclick = () => location.reload();

      function registerOfflineCache() {
        if (!('serviceWorker' in navigator)) return;
        navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
      }

      function updateStartup() {
        if (!root.firstElementChild) {
          if (document.documentElement.hasAttribute('data-editor-entry-failed')) {
            clearTimeout(slow);
            clearTimeout(timeout);
            showRecovery('编辑器资源加载失败。请检查网络连接后重试。');
          }
          return;
        }
        observer.disconnect();
        clearTimeout(slow);
        clearTimeout(timeout);
        startup.remove();
        if (document.readyState === 'complete') registerOfflineCache();
        else window.addEventListener('load', registerOfflineCache, { once: true });
      }

      const observer = new MutationObserver(updateStartup);
      observer.observe(root, { childList: true });
      observer.observe(document.documentElement, { attributeFilter: ['data-editor-entry-failed'] });
      updateStartup();
    })();
  </script>`

const offlineRecovery = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dadealbit Markdown 编辑器</title>${startupStyles()}</head>
<body><main id="editor-startup"><section>
  <h1>Dadealbit Markdown 编辑器</h1>
  <p>编辑器暂时打不开。请联网重试，或使用已经下载的离线版。</p>
  <a href="">重新加载</a>
  <a href="../">返回官网</a>
  <a href="${offlineDownload}">下载离线版</a>
</section></main></body></html>`

export function renderEditorWorker({ release, releasePath, files, coreFiles, offlineShell }) {
  return `const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + ${JSON.stringify(release)};
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl(${JSON.stringify(offlineShell)});
const core = ${JSON.stringify(coreFiles.map(file => releasePath + file))}.map(localUrl);
const assets = new Set(${JSON.stringify(files.map(file => releasePath + file))}.map(localUrl));
const recoveryHtml = ${JSON.stringify(offlineRecovery)};

self.addEventListener('install', event => {
  const requests = [shellUrl, ...core].map(url => new Request(url, { redirect: 'error' }));
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function openEditor(request) {
  const shell = await caches.open(cacheName).then(cache => cache.match(shellUrl)).catch(() => null);
  const controller = new AbortController();
  const timeout = shell ? setTimeout(() => controller.abort(), 5000) : undefined;
  try {
    const response = await fetch(request, { signal: controller.signal });
    if (response.ok || (!shell && response.status < 500)) return response;
  } catch {
    // The last complete shell is still usable when the network is down.
  } finally {
    clearTimeout(timeout);
  }
  return shell ?? new Response(recoveryHtml, { status: 503, headers: {
    'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
  } });
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;

  if (request.mode === 'navigate' && [scope.pathname, scope.pathname + 'index.html'].includes(url.pathname)) {
    event.respondWith(openEditor(request));
  } else if (assets.has(url.href) && !request.headers.has('range')) {
    event.respondWith((async () => {
      let cache;
      try {
        cache = await caches.open(cacheName);
        const saved = await cache.match(request);
        if (saved) return saved;
      } catch {
        // The editor still loads normally when browser storage is unavailable.
      }

      const response = await fetch(request);
      if (cache && response.ok && response.type === 'basic' && !response.redirected) {
        event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
      }
      return response;
    })());
  }
});
`;
}
