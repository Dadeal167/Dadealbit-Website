const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-ab95ca20c754";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-ab95ca20c754.html");
const core = ["releases/1.3.0-ab95ca20c754/icons/app-192.png","releases/1.3.0-ab95ca20c754/icons/app-512.png","releases/1.3.0-ab95ca20c754/icons/app-maskable-512.png","releases/1.3.0-ab95ca20c754/manifest.webmanifest","releases/1.3.0-ab95ca20c754/assets/index--gOX3NUU.js","releases/1.3.0-ab95ca20c754/assets/index-CGEdDrsV.css","releases/1.3.0-ab95ca20c754/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-ab95ca20c754/LICENSE","releases/1.3.0-ab95ca20c754/assets/AcademicAssistantDrawer-CI550B4x.css","releases/1.3.0-ab95ca20c754/assets/AcademicAssistantDrawer-gjvVzqKX.js","releases/1.3.0-ab95ca20c754/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-ab95ca20c754/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-ab95ca20c754/assets/KnowledgeGraphModal-BUqoi-ZW.css","releases/1.3.0-ab95ca20c754/assets/KnowledgeGraphModal-C-bvihsG.js","releases/1.3.0-ab95ca20c754/assets/LobbyControls-CrEQJEQ2.js","releases/1.3.0-ab95ca20c754/assets/SharedDocument-bF2MeMMd.js","releases/1.3.0-ab95ca20c754/assets/SlideDeckModal-CC4IkmP3.css","releases/1.3.0-ab95ca20c754/assets/SlideDeckModal-LHbqkQiv.js","releases/1.3.0-ab95ca20c754/assets/SplitViewPane-UHxGsjL0.css","releases/1.3.0-ab95ca20c754/assets/SplitViewPane-eDSEDXKi.js","releases/1.3.0-ab95ca20c754/assets/abnfDiagram-S7VZAUFO-CATdyt9b.js","releases/1.3.0-ab95ca20c754/assets/architectureDiagram-YGSQEFNW-lKR2AfIF.js","releases/1.3.0-ab95ca20c754/assets/blockDiagram-APKKGZFW-D4_FBm6D.js","releases/1.3.0-ab95ca20c754/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-ab95ca20c754/assets/browser-BzBbrBKd.js","releases/1.3.0-ab95ca20c754/assets/c4Diagram-KJ2TOQU5-Dxt-NUBK.js","releases/1.3.0-ab95ca20c754/assets/chunk-2Q5K7J3B-zJ4QEXca.js","releases/1.3.0-ab95ca20c754/assets/chunk-5VM5RSS4-VJcgq48w.js","releases/1.3.0-ab95ca20c754/assets/chunk-HFQBQIA3-DylgSpzX.js","releases/1.3.0-ab95ca20c754/assets/chunk-JWPE2WC7-C8W37sUs.js","releases/1.3.0-ab95ca20c754/assets/chunk-KQLB2F66-C9QqG5Qf.js","releases/1.3.0-ab95ca20c754/assets/chunk-KS47KZWR-CffBdsuh.js","releases/1.3.0-ab95ca20c754/assets/chunk-OY52VR5R-BdAIyAqZ.js","releases/1.3.0-ab95ca20c754/assets/chunk-TU62E6Q5-DVuULsgZ.js","releases/1.3.0-ab95ca20c754/assets/chunk-XXDRQBXY-lZ8AMWyO.js","releases/1.3.0-ab95ca20c754/assets/classDiagram-v2-L25IHNXF-pfHvD6AC.js","releases/1.3.0-ab95ca20c754/assets/cose-bilkent-JH36ORCC-BKxQodPh.js","releases/1.3.0-ab95ca20c754/assets/cynefin-EF2NZ3EQ-CiOSEPzW.js","releases/1.3.0-ab95ca20c754/assets/cynefinDiagram-L36ESFBY-C9qcjRkS.js","releases/1.3.0-ab95ca20c754/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-ab95ca20c754/assets/d3-scale-4DPf7zan.js","releases/1.3.0-ab95ca20c754/assets/dagre-SPEB5RXH-4yLiuWos.js","releases/1.3.0-ab95ca20c754/assets/diagram-3B7GL73J-C911k6mc.js","releases/1.3.0-ab95ca20c754/assets/diagram-DNEMPZML-iiG_rM6a.js","releases/1.3.0-ab95ca20c754/assets/diagram-L3MUGCDN-BCSkchOq.js","releases/1.3.0-ab95ca20c754/assets/diagram-LA4NIPWU-O6peJnb4.js","releases/1.3.0-ab95ca20c754/assets/diagram-MHCOC4E2-tawa9L5I.js","releases/1.3.0-ab95ca20c754/assets/diagram-XPFHEONP-BOijw-qn.js","releases/1.3.0-ab95ca20c754/assets/ebnfDiagram-UZSYDL2S-jXz8CNRn.js","releases/1.3.0-ab95ca20c754/assets/elk-XV6XMXQE-BHWmJmK8.js","releases/1.3.0-ab95ca20c754/assets/erDiagram-EYBAPDEH-Cn_DM4wI.js","releases/1.3.0-ab95ca20c754/assets/exportLatex-DpQ4mPEY.js","releases/1.3.0-ab95ca20c754/assets/exportWord-BRJ1B3TD.js","releases/1.3.0-ab95ca20c754/assets/flowDiagram-MALGAFMO-XC_GEnVv.js","releases/1.3.0-ab95ca20c754/assets/ganttDiagram-23REXITY-L-nB_Mru.js","releases/1.3.0-ab95ca20c754/assets/gitGraphDiagram-STJD7YCW-BwA24vYe.js","releases/1.3.0-ab95ca20c754/assets/graph-D8UmR1vK.js","releases/1.3.0-ab95ca20c754/assets/imageFormat-CgPExc25.js","releases/1.3.0-ab95ca20c754/assets/index--gOX3NUU.js","releases/1.3.0-ab95ca20c754/assets/index-CGEdDrsV.css","releases/1.3.0-ab95ca20c754/assets/infoDiagram-KBXO4MBG-BZ25CuXJ.js","releases/1.3.0-ab95ca20c754/assets/ishikawaDiagram-M35NCXHK-fvtOYZS8.js","releases/1.3.0-ab95ca20c754/assets/journeyDiagram-OPLOXDXO-DursY2jo.js","releases/1.3.0-ab95ca20c754/assets/kanban-definition-BZKZHSQY-DCq6QT0g.js","releases/1.3.0-ab95ca20c754/assets/katex-DbHk1ER-.js","releases/1.3.0-ab95ca20c754/assets/mermaid.core-Dd1sSwpp.js","releases/1.3.0-ab95ca20c754/assets/mindmap-definition-I2QAS2VK-BoUSKX9t.js","releases/1.3.0-ab95ca20c754/assets/pegDiagram-FD4XPPHP-jA_Fg0Ia.js","releases/1.3.0-ab95ca20c754/assets/pieDiagram-J4AKIIQI-DqhT8fyz.js","releases/1.3.0-ab95ca20c754/assets/quadrantDiagram-XTYBLID2-DJYoU2pA.js","releases/1.3.0-ab95ca20c754/assets/railroadDiagram-MRQ6NCDL-D-5AYUkM.js","releases/1.3.0-ab95ca20c754/assets/requirementDiagram-Y7LWUY3S-BPMekOEx.js","releases/1.3.0-ab95ca20c754/assets/sankeyDiagram-WGJFYUXA-CGKKa-iJ.js","releases/1.3.0-ab95ca20c754/assets/sequenceDiagram-5NDRBG5M-C-dx6YuD.js","releases/1.3.0-ab95ca20c754/assets/sizeCapture-INFHLROL-73i5983I.js","releases/1.3.0-ab95ca20c754/assets/slideDeck-jRUPdLFu.js","releases/1.3.0-ab95ca20c754/assets/stateDiagram-v2-FJ4FJNEA-yzT96-JA.js","releases/1.3.0-ab95ca20c754/assets/swimlanes-UMQ2AFYF-CfWnqzjU.js","releases/1.3.0-ab95ca20c754/assets/swimlanesDiagram-OMPLPG4O-bZKKFMdR.js","releases/1.3.0-ab95ca20c754/assets/timeline-definition-SEUHKTQE-STEiJp1S.js","releases/1.3.0-ab95ca20c754/assets/usecaseDiagram-AFA6YXN4-CBhSyKFe.js","releases/1.3.0-ab95ca20c754/assets/vennDiagram-NNMJR3RB-oUh1W-cd.js","releases/1.3.0-ab95ca20c754/assets/wardleyDiagram-S7YFUSEH-DIp4fjqi.js","releases/1.3.0-ab95ca20c754/assets/xychartDiagram-GGNKY7IX-BLyUR7JX.js","releases/1.3.0-ab95ca20c754/icons/app-192.png","releases/1.3.0-ab95ca20c754/icons/app-512.png","releases/1.3.0-ab95ca20c754/icons/app-maskable-512.png","releases/1.3.0-ab95ca20c754/manifest.webmanifest"].map(localUrl));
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
