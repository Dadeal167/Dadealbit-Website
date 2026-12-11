const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-2ac37e67f15b";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-2ac37e67f15b.html");
const core = ["releases/1.3.0-2ac37e67f15b/icons/app-192.png","releases/1.3.0-2ac37e67f15b/icons/app-512.png","releases/1.3.0-2ac37e67f15b/icons/app-maskable-512.png","releases/1.3.0-2ac37e67f15b/manifest.webmanifest","releases/1.3.0-2ac37e67f15b/assets/index-BwSAmQ2p.js","releases/1.3.0-2ac37e67f15b/assets/index-Cmi3Fkef.css","releases/1.3.0-2ac37e67f15b/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-2ac37e67f15b/LICENSE","releases/1.3.0-2ac37e67f15b/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-2ac37e67f15b/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-2ac37e67f15b/assets/LobbyControls-DwA30oE8.js","releases/1.3.0-2ac37e67f15b/assets/SharedDocument-DD7mufMZ.js","releases/1.3.0-2ac37e67f15b/assets/abnfDiagram-S7VZAUFO-BZS0CF2v.js","releases/1.3.0-2ac37e67f15b/assets/architectureDiagram-YGSQEFNW-DkuP9zth.js","releases/1.3.0-2ac37e67f15b/assets/blockDiagram-APKKGZFW-D5Ns0xyk.js","releases/1.3.0-2ac37e67f15b/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-2ac37e67f15b/assets/browser-BzBbrBKd.js","releases/1.3.0-2ac37e67f15b/assets/c4Diagram-KJ2TOQU5-BSFUlCUy.js","releases/1.3.0-2ac37e67f15b/assets/chunk-2Q5K7J3B-BY37R_NX.js","releases/1.3.0-2ac37e67f15b/assets/chunk-5VM5RSS4-Ck-VVUzK.js","releases/1.3.0-2ac37e67f15b/assets/chunk-HFQBQIA3-BRMpWuiE.js","releases/1.3.0-2ac37e67f15b/assets/chunk-JWPE2WC7-ByZd7uQv.js","releases/1.3.0-2ac37e67f15b/assets/chunk-KQLB2F66-ure3llB7.js","releases/1.3.0-2ac37e67f15b/assets/chunk-KS47KZWR-JKzd_ulG.js","releases/1.3.0-2ac37e67f15b/assets/chunk-OY52VR5R-CgySEeI7.js","releases/1.3.0-2ac37e67f15b/assets/chunk-TU62E6Q5-CKSLtLr4.js","releases/1.3.0-2ac37e67f15b/assets/chunk-XXDRQBXY-2NXRTn2G.js","releases/1.3.0-2ac37e67f15b/assets/classDiagram-v2-L25IHNXF-jy4g8U80.js","releases/1.3.0-2ac37e67f15b/assets/cose-bilkent-JH36ORCC-qwWSjKIU.js","releases/1.3.0-2ac37e67f15b/assets/cynefin-EF2NZ3EQ-UKV7yut_.js","releases/1.3.0-2ac37e67f15b/assets/cynefinDiagram-L36ESFBY-CI-yomQ0.js","releases/1.3.0-2ac37e67f15b/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-2ac37e67f15b/assets/d3-scale-4DPf7zan.js","releases/1.3.0-2ac37e67f15b/assets/dagre-SPEB5RXH-D8H2C447.js","releases/1.3.0-2ac37e67f15b/assets/diagram-3B7GL73J-DMc39SKf.js","releases/1.3.0-2ac37e67f15b/assets/diagram-DNEMPZML-ClgVGjdR.js","releases/1.3.0-2ac37e67f15b/assets/diagram-L3MUGCDN-o3m1rRtg.js","releases/1.3.0-2ac37e67f15b/assets/diagram-LA4NIPWU-DSCL6nnU.js","releases/1.3.0-2ac37e67f15b/assets/diagram-MHCOC4E2-BRsRJ5SM.js","releases/1.3.0-2ac37e67f15b/assets/diagram-XPFHEONP-01PrlD4-.js","releases/1.3.0-2ac37e67f15b/assets/ebnfDiagram-UZSYDL2S-DDWhUSVo.js","releases/1.3.0-2ac37e67f15b/assets/elk-XV6XMXQE-DSTyFspu.js","releases/1.3.0-2ac37e67f15b/assets/erDiagram-EYBAPDEH-DNt3C8bq.js","releases/1.3.0-2ac37e67f15b/assets/exportWord-q_Rxo-I5.js","releases/1.3.0-2ac37e67f15b/assets/flowDiagram-MALGAFMO-dTmNrxKu.js","releases/1.3.0-2ac37e67f15b/assets/ganttDiagram-23REXITY-DY1MkJgG.js","releases/1.3.0-2ac37e67f15b/assets/gitGraphDiagram-STJD7YCW-Dwt3fDaz.js","releases/1.3.0-2ac37e67f15b/assets/graph-D8UmR1vK.js","releases/1.3.0-2ac37e67f15b/assets/index-BwSAmQ2p.js","releases/1.3.0-2ac37e67f15b/assets/index-Cmi3Fkef.css","releases/1.3.0-2ac37e67f15b/assets/infoDiagram-KBXO4MBG-DW3cXLKU.js","releases/1.3.0-2ac37e67f15b/assets/ishikawaDiagram-M35NCXHK-17jTVtKz.js","releases/1.3.0-2ac37e67f15b/assets/journeyDiagram-OPLOXDXO-Blmn6D_U.js","releases/1.3.0-2ac37e67f15b/assets/kanban-definition-BZKZHSQY-CURc6YVQ.js","releases/1.3.0-2ac37e67f15b/assets/katex-DbHk1ER-.js","releases/1.3.0-2ac37e67f15b/assets/mermaid.core-CoVJeyot.js","releases/1.3.0-2ac37e67f15b/assets/mindmap-definition-I2QAS2VK-OnkCR7fw.js","releases/1.3.0-2ac37e67f15b/assets/pegDiagram-FD4XPPHP-ePLshjRy.js","releases/1.3.0-2ac37e67f15b/assets/pieDiagram-J4AKIIQI-B1SVZEa8.js","releases/1.3.0-2ac37e67f15b/assets/quadrantDiagram-XTYBLID2-TT262bn1.js","releases/1.3.0-2ac37e67f15b/assets/railroadDiagram-MRQ6NCDL-Bbjn53Pl.js","releases/1.3.0-2ac37e67f15b/assets/requirementDiagram-Y7LWUY3S-lHEctnTv.js","releases/1.3.0-2ac37e67f15b/assets/sankeyDiagram-WGJFYUXA-C7h-nSbD.js","releases/1.3.0-2ac37e67f15b/assets/sequenceDiagram-5NDRBG5M-BaCiNbJ9.js","releases/1.3.0-2ac37e67f15b/assets/sizeCapture-INFHLROL-_pAaKQii.js","releases/1.3.0-2ac37e67f15b/assets/stateDiagram-v2-FJ4FJNEA-n44XS8wJ.js","releases/1.3.0-2ac37e67f15b/assets/swimlanes-UMQ2AFYF-Dud1x2Yi.js","releases/1.3.0-2ac37e67f15b/assets/swimlanesDiagram-OMPLPG4O-D0Q8WGaW.js","releases/1.3.0-2ac37e67f15b/assets/timeline-definition-SEUHKTQE-BVfJMxfy.js","releases/1.3.0-2ac37e67f15b/assets/usecaseDiagram-AFA6YXN4-CS3ir2lr.js","releases/1.3.0-2ac37e67f15b/assets/vennDiagram-NNMJR3RB-D4SP6Jox.js","releases/1.3.0-2ac37e67f15b/assets/wardleyDiagram-S7YFUSEH-Ck148-fQ.js","releases/1.3.0-2ac37e67f15b/assets/xychartDiagram-GGNKY7IX-WtVyMWiN.js","releases/1.3.0-2ac37e67f15b/icons/app-192.png","releases/1.3.0-2ac37e67f15b/icons/app-512.png","releases/1.3.0-2ac37e67f15b/icons/app-maskable-512.png","releases/1.3.0-2ac37e67f15b/manifest.webmanifest"].map(localUrl));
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
