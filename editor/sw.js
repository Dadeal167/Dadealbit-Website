const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-31c574b3773b";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-31c574b3773b.html");
const core = ["releases/1.3.0-31c574b3773b/icons/app-192.png","releases/1.3.0-31c574b3773b/icons/app-512.png","releases/1.3.0-31c574b3773b/icons/app-maskable-512.png","releases/1.3.0-31c574b3773b/manifest.webmanifest","releases/1.3.0-31c574b3773b/assets/index-ks-wezYr.js","releases/1.3.0-31c574b3773b/assets/index-_Cimvrio.css","releases/1.3.0-31c574b3773b/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-31c574b3773b/LICENSE","releases/1.3.0-31c574b3773b/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-31c574b3773b/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-31c574b3773b/assets/LobbyControls-DPscb85Z.js","releases/1.3.0-31c574b3773b/assets/SharedDocument-tG4mwnb3.js","releases/1.3.0-31c574b3773b/assets/abnfDiagram-S7VZAUFO-aVhrjfGp.js","releases/1.3.0-31c574b3773b/assets/architectureDiagram-YGSQEFNW-t4o1OvkQ.js","releases/1.3.0-31c574b3773b/assets/blockDiagram-APKKGZFW-DzSMz2mC.js","releases/1.3.0-31c574b3773b/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-31c574b3773b/assets/browser-BzBbrBKd.js","releases/1.3.0-31c574b3773b/assets/c4Diagram-KJ2TOQU5-CwT0Pih1.js","releases/1.3.0-31c574b3773b/assets/chunk-2Q5K7J3B-DQMJvhdx.js","releases/1.3.0-31c574b3773b/assets/chunk-5VM5RSS4-C9UI6ebi.js","releases/1.3.0-31c574b3773b/assets/chunk-HFQBQIA3-UvJtQFn0.js","releases/1.3.0-31c574b3773b/assets/chunk-JWPE2WC7-CCiRFmyZ.js","releases/1.3.0-31c574b3773b/assets/chunk-KQLB2F66-BxY-nHby.js","releases/1.3.0-31c574b3773b/assets/chunk-KS47KZWR-Cm9ZVmfd.js","releases/1.3.0-31c574b3773b/assets/chunk-OY52VR5R-CljsRS1N.js","releases/1.3.0-31c574b3773b/assets/chunk-TU62E6Q5-CfnOxm3v.js","releases/1.3.0-31c574b3773b/assets/chunk-XXDRQBXY-CuqvPMKX.js","releases/1.3.0-31c574b3773b/assets/classDiagram-v2-L25IHNXF-DfJPkkJ_.js","releases/1.3.0-31c574b3773b/assets/cose-bilkent-JH36ORCC-BiMnvUzp.js","releases/1.3.0-31c574b3773b/assets/cynefin-EF2NZ3EQ-eC4xK0rF.js","releases/1.3.0-31c574b3773b/assets/cynefinDiagram-L36ESFBY-CU2kSaib.js","releases/1.3.0-31c574b3773b/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-31c574b3773b/assets/d3-scale-4DPf7zan.js","releases/1.3.0-31c574b3773b/assets/dagre-SPEB5RXH-8p0yK0oh.js","releases/1.3.0-31c574b3773b/assets/diagram-3B7GL73J-CgjJIOc5.js","releases/1.3.0-31c574b3773b/assets/diagram-DNEMPZML-BAaqrAs6.js","releases/1.3.0-31c574b3773b/assets/diagram-L3MUGCDN-CN0JHcuq.js","releases/1.3.0-31c574b3773b/assets/diagram-LA4NIPWU-DIYawF1l.js","releases/1.3.0-31c574b3773b/assets/diagram-MHCOC4E2-PYhYEniK.js","releases/1.3.0-31c574b3773b/assets/diagram-XPFHEONP-BAU0dPWy.js","releases/1.3.0-31c574b3773b/assets/ebnfDiagram-UZSYDL2S-CCBYmXhU.js","releases/1.3.0-31c574b3773b/assets/elk-XV6XMXQE-Bw62Q34j.js","releases/1.3.0-31c574b3773b/assets/erDiagram-EYBAPDEH-DjCjF2um.js","releases/1.3.0-31c574b3773b/assets/exportWord-Bsm-qQg5.js","releases/1.3.0-31c574b3773b/assets/flowDiagram-MALGAFMO-CECxEIao.js","releases/1.3.0-31c574b3773b/assets/ganttDiagram-23REXITY-DS6isnQS.js","releases/1.3.0-31c574b3773b/assets/gitGraphDiagram-STJD7YCW-AsyvwGET.js","releases/1.3.0-31c574b3773b/assets/graph-D8UmR1vK.js","releases/1.3.0-31c574b3773b/assets/index-_Cimvrio.css","releases/1.3.0-31c574b3773b/assets/index-ks-wezYr.js","releases/1.3.0-31c574b3773b/assets/infoDiagram-KBXO4MBG-Bw-IlkQL.js","releases/1.3.0-31c574b3773b/assets/ishikawaDiagram-M35NCXHK-CTZ2xT7C.js","releases/1.3.0-31c574b3773b/assets/journeyDiagram-OPLOXDXO-CSMVsuP3.js","releases/1.3.0-31c574b3773b/assets/kanban-definition-BZKZHSQY-Bbxntrwm.js","releases/1.3.0-31c574b3773b/assets/katex-DbHk1ER-.js","releases/1.3.0-31c574b3773b/assets/mermaid.core-BuALn0I4.js","releases/1.3.0-31c574b3773b/assets/mindmap-definition-I2QAS2VK-Bu7yYLKf.js","releases/1.3.0-31c574b3773b/assets/pegDiagram-FD4XPPHP-BUGlAXeN.js","releases/1.3.0-31c574b3773b/assets/pieDiagram-J4AKIIQI-DN1Kammc.js","releases/1.3.0-31c574b3773b/assets/quadrantDiagram-XTYBLID2-CTUnfqD4.js","releases/1.3.0-31c574b3773b/assets/railroadDiagram-MRQ6NCDL-dfv7itd5.js","releases/1.3.0-31c574b3773b/assets/requirementDiagram-Y7LWUY3S-D30Qj-dz.js","releases/1.3.0-31c574b3773b/assets/sankeyDiagram-WGJFYUXA-WNU5_m_j.js","releases/1.3.0-31c574b3773b/assets/sequenceDiagram-5NDRBG5M-DuFXVFPo.js","releases/1.3.0-31c574b3773b/assets/sizeCapture-INFHLROL-DX_KOmQM.js","releases/1.3.0-31c574b3773b/assets/stateDiagram-v2-FJ4FJNEA-BTqhsdm_.js","releases/1.3.0-31c574b3773b/assets/swimlanes-UMQ2AFYF-BSJObRiJ.js","releases/1.3.0-31c574b3773b/assets/swimlanesDiagram-OMPLPG4O-BiePI52i.js","releases/1.3.0-31c574b3773b/assets/timeline-definition-SEUHKTQE-Dt_G3evd.js","releases/1.3.0-31c574b3773b/assets/usecaseDiagram-AFA6YXN4-AYtzgrS3.js","releases/1.3.0-31c574b3773b/assets/vennDiagram-NNMJR3RB-7BaOxinw.js","releases/1.3.0-31c574b3773b/assets/wardleyDiagram-S7YFUSEH-CDO52AYB.js","releases/1.3.0-31c574b3773b/assets/xychartDiagram-GGNKY7IX-X-STOoOU.js","releases/1.3.0-31c574b3773b/icons/app-192.png","releases/1.3.0-31c574b3773b/icons/app-512.png","releases/1.3.0-31c574b3773b/icons/app-maskable-512.png","releases/1.3.0-31c574b3773b/manifest.webmanifest"].map(localUrl));
const recoveryHtml = "<!doctype html>\n<html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Dadealbit Markdown 编辑器</title><style>\n    #editor-startup {\n      position: fixed;\n      inset: 0;\n      z-index: 2147483647;\n      display: grid;\n      place-items: center;\n      overflow: auto;\n      box-sizing: border-box;\n      padding: 24px;\n      color-scheme: light;\n      color: #18213b;\n      background: radial-gradient(ellipse at 50% 26%, #fff, #f3f7ff 70%);\n      font: 1rem/1.6 system-ui, \"Microsoft YaHei\", sans-serif;\n    }\n    #editor-startup section {\n      box-sizing: border-box;\n      width: min(100%, 30rem);\n      padding: clamp(1.5rem, 6vw, 2.5rem);\n      border: 1px solid #dce4f2;\n      border-radius: 1.5rem;\n      background: #fff;\n      box-shadow: 0 .5rem 2.5rem #3158d714;\n      text-align: center;\n    }\n    #editor-startup h1 { margin: 0; color: inherit; font-size: clamp(1.25rem, 5vw, 1.5rem); line-height: 1.35; }\n    #editor-startup p { margin: .75rem 0 0; color: #566078; }\n    #editor-startup [hidden] { display: none; }\n    #editor-startup a, #editor-startup button {\n      display: inline-flex;\n      min-height: 44px;\n      align-items: center;\n      margin-top: .75rem;\n      padding-inline: .75rem;\n      border-radius: .625rem;\n      color: #3158d7;\n      font: inherit;\n      font-size: .875rem;\n    }\n    #editor-startup button { border: 0; background: #3158d7; color: #fff; cursor: pointer; }\n    #editor-startup :focus-visible { outline: 2px solid #3158d7; outline-offset: 3px; }\n  </style></head>\n<body><main id=\"editor-startup\"><section>\n  <h1>Dadealbit Markdown 编辑器</h1>\n  <p>编辑器暂时打不开。请联网重试，或使用已经下载的离线版。</p>\n  <a href=\"\">重新加载</a>\n  <a href=\"../\">返回官网</a>\n  <a href=\"https://github.com/Dadeal167/Dadeal.bit-Markdown-Editor/releases/latest\">下载离线版</a>\n</section></main></body></html>";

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
