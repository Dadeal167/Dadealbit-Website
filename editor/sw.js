const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-c9b90440889e";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-c9b90440889e.html");
const core = ["releases/1.3.0-c9b90440889e/icons/app-192.png","releases/1.3.0-c9b90440889e/icons/app-512.png","releases/1.3.0-c9b90440889e/icons/app-maskable-512.png","releases/1.3.0-c9b90440889e/manifest.webmanifest","releases/1.3.0-c9b90440889e/assets/index-BOOc_qZi.js","releases/1.3.0-c9b90440889e/assets/index-nr1wZwiO.css","releases/1.3.0-c9b90440889e/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-c9b90440889e/LICENSE","releases/1.3.0-c9b90440889e/assets/AcademicAssistantDrawer-CI550B4x.css","releases/1.3.0-c9b90440889e/assets/AcademicAssistantDrawer-D1CZlAeY.js","releases/1.3.0-c9b90440889e/assets/CloudAuthForm-BB4ktYFM.js","releases/1.3.0-c9b90440889e/assets/CloudAuthForm-BD3k2Dpd.css","releases/1.3.0-c9b90440889e/assets/FeedbackModal-D0U46uDn.js","releases/1.3.0-c9b90440889e/assets/GitHubCat-BCIjnmaN.js","releases/1.3.0-c9b90440889e/assets/GitHubCat-DEvJOoho.css","releases/1.3.0-c9b90440889e/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-c9b90440889e/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-c9b90440889e/assets/KnowledgeGraphModal-BUqoi-ZW.css","releases/1.3.0-c9b90440889e/assets/KnowledgeGraphModal-DKK1HkcY.js","releases/1.3.0-c9b90440889e/assets/LobbyControls-CroO2HGv.js","releases/1.3.0-c9b90440889e/assets/SharedDocument-DmfUHXK-.js","releases/1.3.0-c9b90440889e/assets/SlideDeckModal-CC4IkmP3.css","releases/1.3.0-c9b90440889e/assets/SlideDeckModal-Cc7piWNz.js","releases/1.3.0-c9b90440889e/assets/SplitViewPane-DOfIF6Qa.js","releases/1.3.0-c9b90440889e/assets/SplitViewPane-UHxGsjL0.css","releases/1.3.0-c9b90440889e/assets/abnfDiagram-S7VZAUFO-D7ajCvSQ.js","releases/1.3.0-c9b90440889e/assets/architectureDiagram-YGSQEFNW-BhyukoCh.js","releases/1.3.0-c9b90440889e/assets/blockDiagram-APKKGZFW-B3ueZafq.js","releases/1.3.0-c9b90440889e/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-c9b90440889e/assets/browser-BzBbrBKd.js","releases/1.3.0-c9b90440889e/assets/c4Diagram-KJ2TOQU5-BO1QFrBS.js","releases/1.3.0-c9b90440889e/assets/chunk-2Q5K7J3B-B2MytcXQ.js","releases/1.3.0-c9b90440889e/assets/chunk-5VM5RSS4-DV8GXEw2.js","releases/1.3.0-c9b90440889e/assets/chunk-HFQBQIA3-D-mXymf5.js","releases/1.3.0-c9b90440889e/assets/chunk-JWPE2WC7-oCr-jrrr.js","releases/1.3.0-c9b90440889e/assets/chunk-KQLB2F66-D7WLg5F6.js","releases/1.3.0-c9b90440889e/assets/chunk-KS47KZWR-5QQ0QIYI.js","releases/1.3.0-c9b90440889e/assets/chunk-OY52VR5R-DSkT2rV_.js","releases/1.3.0-c9b90440889e/assets/chunk-TU62E6Q5-BkEBh3SS.js","releases/1.3.0-c9b90440889e/assets/chunk-XXDRQBXY-Dk9kmtSf.js","releases/1.3.0-c9b90440889e/assets/classDiagram-v2-L25IHNXF-E9RTCfIu.js","releases/1.3.0-c9b90440889e/assets/cose-bilkent-JH36ORCC-Bc5Z_Yqv.js","releases/1.3.0-c9b90440889e/assets/cynefin-EF2NZ3EQ-LKLSHFco.js","releases/1.3.0-c9b90440889e/assets/cynefinDiagram-L36ESFBY-CWLb1O-x.js","releases/1.3.0-c9b90440889e/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-c9b90440889e/assets/d3-scale-4DPf7zan.js","releases/1.3.0-c9b90440889e/assets/dagre-SPEB5RXH-DZwiespc.js","releases/1.3.0-c9b90440889e/assets/diagram-3B7GL73J-OcRZr8cm.js","releases/1.3.0-c9b90440889e/assets/diagram-DNEMPZML-B6j3lZtj.js","releases/1.3.0-c9b90440889e/assets/diagram-L3MUGCDN-UqTKq4r3.js","releases/1.3.0-c9b90440889e/assets/diagram-LA4NIPWU-Bxf_KbCG.js","releases/1.3.0-c9b90440889e/assets/diagram-MHCOC4E2-2pyh6Nqk.js","releases/1.3.0-c9b90440889e/assets/diagram-XPFHEONP-DRRNAKWA.js","releases/1.3.0-c9b90440889e/assets/ebnfDiagram-UZSYDL2S-e-j3l99w.js","releases/1.3.0-c9b90440889e/assets/elk-XV6XMXQE-C8xfFKJ0.js","releases/1.3.0-c9b90440889e/assets/erDiagram-EYBAPDEH-BB6AMoyQ.js","releases/1.3.0-c9b90440889e/assets/exportLatex-87_4G2RL.js","releases/1.3.0-c9b90440889e/assets/exportWord-WYvVo74i.js","releases/1.3.0-c9b90440889e/assets/flowDiagram-MALGAFMO-CTdQSPgb.js","releases/1.3.0-c9b90440889e/assets/ganttDiagram-23REXITY-BAa3z51-.js","releases/1.3.0-c9b90440889e/assets/gitGraphDiagram-STJD7YCW-D4FWNfXJ.js","releases/1.3.0-c9b90440889e/assets/graph-D8UmR1vK.js","releases/1.3.0-c9b90440889e/assets/imageFormat-CgPExc25.js","releases/1.3.0-c9b90440889e/assets/index-BOOc_qZi.js","releases/1.3.0-c9b90440889e/assets/index-nr1wZwiO.css","releases/1.3.0-c9b90440889e/assets/infoDiagram-KBXO4MBG-tRcy5x32.js","releases/1.3.0-c9b90440889e/assets/ishikawaDiagram-M35NCXHK-CeEP2hf3.js","releases/1.3.0-c9b90440889e/assets/journeyDiagram-OPLOXDXO-VKU0jF4U.js","releases/1.3.0-c9b90440889e/assets/kanban-definition-BZKZHSQY-COL6xR3b.js","releases/1.3.0-c9b90440889e/assets/katex-DbHk1ER-.js","releases/1.3.0-c9b90440889e/assets/mermaid.core-i8SdPCTA.js","releases/1.3.0-c9b90440889e/assets/mindmap-definition-I2QAS2VK-RaIZzPwe.js","releases/1.3.0-c9b90440889e/assets/pegDiagram-FD4XPPHP-KinmtcUz.js","releases/1.3.0-c9b90440889e/assets/pieDiagram-J4AKIIQI-DjyNZ0FJ.js","releases/1.3.0-c9b90440889e/assets/quadrantDiagram-XTYBLID2-nl-C8FW9.js","releases/1.3.0-c9b90440889e/assets/railroadDiagram-MRQ6NCDL-RqT2it3i.js","releases/1.3.0-c9b90440889e/assets/requirementDiagram-Y7LWUY3S-BEg3hnRY.js","releases/1.3.0-c9b90440889e/assets/sankeyDiagram-WGJFYUXA-DFyuvvWc.js","releases/1.3.0-c9b90440889e/assets/sequenceDiagram-5NDRBG5M-Dlby6jZO.js","releases/1.3.0-c9b90440889e/assets/sizeCapture-INFHLROL-cRpieir_.js","releases/1.3.0-c9b90440889e/assets/slideDeck-4VDdfdpD.js","releases/1.3.0-c9b90440889e/assets/stateDiagram-v2-FJ4FJNEA-BOy8laBY.js","releases/1.3.0-c9b90440889e/assets/swimlanes-UMQ2AFYF-CudfmXiO.js","releases/1.3.0-c9b90440889e/assets/swimlanesDiagram-OMPLPG4O-DF4EWayj.js","releases/1.3.0-c9b90440889e/assets/timeline-definition-SEUHKTQE-BoSOig9X.js","releases/1.3.0-c9b90440889e/assets/usecaseDiagram-AFA6YXN4-B4NIKYTC.js","releases/1.3.0-c9b90440889e/assets/vennDiagram-NNMJR3RB-DKtdnA4Y.js","releases/1.3.0-c9b90440889e/assets/wardleyDiagram-S7YFUSEH-D1vUG-FG.js","releases/1.3.0-c9b90440889e/assets/xychartDiagram-GGNKY7IX-BAeCAxsi.js","releases/1.3.0-c9b90440889e/icons/app-192.png","releases/1.3.0-c9b90440889e/icons/app-512.png","releases/1.3.0-c9b90440889e/icons/app-maskable-512.png","releases/1.3.0-c9b90440889e/manifest.webmanifest"].map(localUrl));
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
