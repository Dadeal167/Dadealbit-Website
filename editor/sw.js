const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-7c7b71ed818c";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-7c7b71ed818c.html");
const core = ["releases/1.3.0-7c7b71ed818c/icons/app-192.png","releases/1.3.0-7c7b71ed818c/icons/app-512.png","releases/1.3.0-7c7b71ed818c/icons/app-maskable-512.png","releases/1.3.0-7c7b71ed818c/manifest.webmanifest","releases/1.3.0-7c7b71ed818c/assets/index-CNYVBr8E.js","releases/1.3.0-7c7b71ed818c/assets/index-BlkrZYfk.css","releases/1.3.0-7c7b71ed818c/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-7c7b71ed818c/LICENSE","releases/1.3.0-7c7b71ed818c/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-7c7b71ed818c/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-7c7b71ed818c/assets/LobbyControls-2qC0EO1p.js","releases/1.3.0-7c7b71ed818c/assets/SharedDocument-hmbbWDnx.js","releases/1.3.0-7c7b71ed818c/assets/abnfDiagram-S7VZAUFO-COtT-U39.js","releases/1.3.0-7c7b71ed818c/assets/architectureDiagram-YGSQEFNW-2mQyZN07.js","releases/1.3.0-7c7b71ed818c/assets/blockDiagram-APKKGZFW-DiTIQF0z.js","releases/1.3.0-7c7b71ed818c/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-7c7b71ed818c/assets/browser-BzBbrBKd.js","releases/1.3.0-7c7b71ed818c/assets/c4Diagram-KJ2TOQU5-CWp6YHsp.js","releases/1.3.0-7c7b71ed818c/assets/chunk-2Q5K7J3B-DbkIk84Y.js","releases/1.3.0-7c7b71ed818c/assets/chunk-5VM5RSS4-Et9XJeOr.js","releases/1.3.0-7c7b71ed818c/assets/chunk-HFQBQIA3-DnKP8-qV.js","releases/1.3.0-7c7b71ed818c/assets/chunk-JWPE2WC7-D1PWPJmY.js","releases/1.3.0-7c7b71ed818c/assets/chunk-KQLB2F66-DmoboBn8.js","releases/1.3.0-7c7b71ed818c/assets/chunk-KS47KZWR-CvyrS3WD.js","releases/1.3.0-7c7b71ed818c/assets/chunk-OY52VR5R-C4iyEqgV.js","releases/1.3.0-7c7b71ed818c/assets/chunk-TU62E6Q5-CGyd6IOI.js","releases/1.3.0-7c7b71ed818c/assets/chunk-XXDRQBXY-DTARr52L.js","releases/1.3.0-7c7b71ed818c/assets/classDiagram-v2-L25IHNXF-yJgFvPXw.js","releases/1.3.0-7c7b71ed818c/assets/cose-bilkent-JH36ORCC-BFkc9a9Q.js","releases/1.3.0-7c7b71ed818c/assets/cynefin-EF2NZ3EQ-ynOdLkMn.js","releases/1.3.0-7c7b71ed818c/assets/cynefinDiagram-L36ESFBY-TYXCDpxS.js","releases/1.3.0-7c7b71ed818c/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-7c7b71ed818c/assets/d3-scale-4DPf7zan.js","releases/1.3.0-7c7b71ed818c/assets/dagre-SPEB5RXH-CCLDVNxT.js","releases/1.3.0-7c7b71ed818c/assets/diagram-3B7GL73J-Cv0R7Jm6.js","releases/1.3.0-7c7b71ed818c/assets/diagram-DNEMPZML-DLVdGP5u.js","releases/1.3.0-7c7b71ed818c/assets/diagram-L3MUGCDN-BLzo8BZc.js","releases/1.3.0-7c7b71ed818c/assets/diagram-LA4NIPWU-Dtqzqz7A.js","releases/1.3.0-7c7b71ed818c/assets/diagram-MHCOC4E2-DYm4jk0U.js","releases/1.3.0-7c7b71ed818c/assets/diagram-XPFHEONP-9bWlFVDz.js","releases/1.3.0-7c7b71ed818c/assets/ebnfDiagram-UZSYDL2S-ZF4o2_hK.js","releases/1.3.0-7c7b71ed818c/assets/elk-XV6XMXQE-B_9xmOoR.js","releases/1.3.0-7c7b71ed818c/assets/erDiagram-EYBAPDEH-C_yBshOi.js","releases/1.3.0-7c7b71ed818c/assets/exportWord-DaQrK8La.js","releases/1.3.0-7c7b71ed818c/assets/flowDiagram-MALGAFMO-OMlFIoYG.js","releases/1.3.0-7c7b71ed818c/assets/ganttDiagram-23REXITY-MjVuze_r.js","releases/1.3.0-7c7b71ed818c/assets/gitGraphDiagram-STJD7YCW-Cl8Pxf3x.js","releases/1.3.0-7c7b71ed818c/assets/graph-D8UmR1vK.js","releases/1.3.0-7c7b71ed818c/assets/index-BlkrZYfk.css","releases/1.3.0-7c7b71ed818c/assets/index-CNYVBr8E.js","releases/1.3.0-7c7b71ed818c/assets/infoDiagram-KBXO4MBG-BCUOXwsu.js","releases/1.3.0-7c7b71ed818c/assets/ishikawaDiagram-M35NCXHK-CnQIvXOm.js","releases/1.3.0-7c7b71ed818c/assets/journeyDiagram-OPLOXDXO-Bkoks9kj.js","releases/1.3.0-7c7b71ed818c/assets/kanban-definition-BZKZHSQY-CeHLYeQ8.js","releases/1.3.0-7c7b71ed818c/assets/katex-DbHk1ER-.js","releases/1.3.0-7c7b71ed818c/assets/mermaid.core-DKOXDB9_.js","releases/1.3.0-7c7b71ed818c/assets/mindmap-definition-I2QAS2VK-BzxrStkF.js","releases/1.3.0-7c7b71ed818c/assets/pegDiagram-FD4XPPHP-mnUlIVh2.js","releases/1.3.0-7c7b71ed818c/assets/pieDiagram-J4AKIIQI-CvDoOrAE.js","releases/1.3.0-7c7b71ed818c/assets/quadrantDiagram-XTYBLID2-RvjesCH6.js","releases/1.3.0-7c7b71ed818c/assets/railroadDiagram-MRQ6NCDL-CiyBByco.js","releases/1.3.0-7c7b71ed818c/assets/requirementDiagram-Y7LWUY3S-CS8aA-tS.js","releases/1.3.0-7c7b71ed818c/assets/sankeyDiagram-WGJFYUXA-Dn7MkCQo.js","releases/1.3.0-7c7b71ed818c/assets/sequenceDiagram-5NDRBG5M-T8MjOZZ2.js","releases/1.3.0-7c7b71ed818c/assets/sizeCapture-INFHLROL-B0X7CaUW.js","releases/1.3.0-7c7b71ed818c/assets/stateDiagram-v2-FJ4FJNEA-DaDdR1CQ.js","releases/1.3.0-7c7b71ed818c/assets/swimlanes-UMQ2AFYF-BnXrTqg1.js","releases/1.3.0-7c7b71ed818c/assets/swimlanesDiagram-OMPLPG4O-DYWsYqyv.js","releases/1.3.0-7c7b71ed818c/assets/timeline-definition-SEUHKTQE-BP3o63lf.js","releases/1.3.0-7c7b71ed818c/assets/usecaseDiagram-AFA6YXN4-CBpUF6vC.js","releases/1.3.0-7c7b71ed818c/assets/vennDiagram-NNMJR3RB-CqTEP5nf.js","releases/1.3.0-7c7b71ed818c/assets/wardleyDiagram-S7YFUSEH-DTOu6cp8.js","releases/1.3.0-7c7b71ed818c/assets/xychartDiagram-GGNKY7IX-B-HE3abQ.js","releases/1.3.0-7c7b71ed818c/icons/app-192.png","releases/1.3.0-7c7b71ed818c/icons/app-512.png","releases/1.3.0-7c7b71ed818c/icons/app-maskable-512.png","releases/1.3.0-7c7b71ed818c/manifest.webmanifest"].map(localUrl));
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
