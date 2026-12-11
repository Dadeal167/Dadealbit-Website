const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-d0f92fd85970";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-d0f92fd85970.html");
const core = ["releases/1.3.0-d0f92fd85970/icons/app-192.png","releases/1.3.0-d0f92fd85970/icons/app-512.png","releases/1.3.0-d0f92fd85970/icons/app-maskable-512.png","releases/1.3.0-d0f92fd85970/manifest.webmanifest","releases/1.3.0-d0f92fd85970/assets/index-DYWoa3yC.js","releases/1.3.0-d0f92fd85970/assets/index-BhCCx70S.css","releases/1.3.0-d0f92fd85970/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-d0f92fd85970/LICENSE","releases/1.3.0-d0f92fd85970/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-d0f92fd85970/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-d0f92fd85970/assets/LobbyControls-DxoNMhhF.js","releases/1.3.0-d0f92fd85970/assets/SharedDocument-DP2wqUwj.js","releases/1.3.0-d0f92fd85970/assets/abnfDiagram-S7VZAUFO-CBFhxp2K.js","releases/1.3.0-d0f92fd85970/assets/architectureDiagram-YGSQEFNW-Cr5dUqNO.js","releases/1.3.0-d0f92fd85970/assets/blockDiagram-APKKGZFW-BLoCs_TT.js","releases/1.3.0-d0f92fd85970/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-d0f92fd85970/assets/browser-BzBbrBKd.js","releases/1.3.0-d0f92fd85970/assets/c4Diagram-KJ2TOQU5-pDHXMZzA.js","releases/1.3.0-d0f92fd85970/assets/chunk-2Q5K7J3B-DMV-PS50.js","releases/1.3.0-d0f92fd85970/assets/chunk-5VM5RSS4-CebIKviJ.js","releases/1.3.0-d0f92fd85970/assets/chunk-HFQBQIA3-D-y8zwf9.js","releases/1.3.0-d0f92fd85970/assets/chunk-JWPE2WC7-C-WbWUQL.js","releases/1.3.0-d0f92fd85970/assets/chunk-KQLB2F66-CAOdsnvD.js","releases/1.3.0-d0f92fd85970/assets/chunk-KS47KZWR-JVgzL6wc.js","releases/1.3.0-d0f92fd85970/assets/chunk-OY52VR5R-D1T6uBPR.js","releases/1.3.0-d0f92fd85970/assets/chunk-TU62E6Q5-D3QPXo6T.js","releases/1.3.0-d0f92fd85970/assets/chunk-XXDRQBXY-jgCR9lfu.js","releases/1.3.0-d0f92fd85970/assets/classDiagram-v2-L25IHNXF-DUcrMkGM.js","releases/1.3.0-d0f92fd85970/assets/cose-bilkent-JH36ORCC-CiJo4PVl.js","releases/1.3.0-d0f92fd85970/assets/cynefin-EF2NZ3EQ-EOpFdqAm.js","releases/1.3.0-d0f92fd85970/assets/cynefinDiagram-L36ESFBY-tCxDOQXU.js","releases/1.3.0-d0f92fd85970/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-d0f92fd85970/assets/d3-scale-4DPf7zan.js","releases/1.3.0-d0f92fd85970/assets/dagre-SPEB5RXH-CP_ZA4sx.js","releases/1.3.0-d0f92fd85970/assets/diagram-3B7GL73J-CkVbYZRe.js","releases/1.3.0-d0f92fd85970/assets/diagram-DNEMPZML-Bjl50LPW.js","releases/1.3.0-d0f92fd85970/assets/diagram-L3MUGCDN-CfAUqElO.js","releases/1.3.0-d0f92fd85970/assets/diagram-LA4NIPWU-DCIJtezV.js","releases/1.3.0-d0f92fd85970/assets/diagram-MHCOC4E2-BIb-2fEk.js","releases/1.3.0-d0f92fd85970/assets/diagram-XPFHEONP-9TRX4SwW.js","releases/1.3.0-d0f92fd85970/assets/ebnfDiagram-UZSYDL2S-ByrFhuNs.js","releases/1.3.0-d0f92fd85970/assets/elk-XV6XMXQE-EV8q1uqg.js","releases/1.3.0-d0f92fd85970/assets/erDiagram-EYBAPDEH-bL9eoxgg.js","releases/1.3.0-d0f92fd85970/assets/exportWord-DsXOOWjb.js","releases/1.3.0-d0f92fd85970/assets/flowDiagram-MALGAFMO-BtumYRCN.js","releases/1.3.0-d0f92fd85970/assets/ganttDiagram-23REXITY-BeEvV7y-.js","releases/1.3.0-d0f92fd85970/assets/gitGraphDiagram-STJD7YCW-DCLi6TW7.js","releases/1.3.0-d0f92fd85970/assets/graph-D8UmR1vK.js","releases/1.3.0-d0f92fd85970/assets/index-BhCCx70S.css","releases/1.3.0-d0f92fd85970/assets/index-DYWoa3yC.js","releases/1.3.0-d0f92fd85970/assets/infoDiagram-KBXO4MBG-BD6kLYIA.js","releases/1.3.0-d0f92fd85970/assets/ishikawaDiagram-M35NCXHK-BDk5fMRo.js","releases/1.3.0-d0f92fd85970/assets/journeyDiagram-OPLOXDXO-Ds55ExqT.js","releases/1.3.0-d0f92fd85970/assets/kanban-definition-BZKZHSQY-qiw2A8c8.js","releases/1.3.0-d0f92fd85970/assets/katex-DbHk1ER-.js","releases/1.3.0-d0f92fd85970/assets/mermaid.core-B_DSNS5k.js","releases/1.3.0-d0f92fd85970/assets/mindmap-definition-I2QAS2VK-DcSdyVRn.js","releases/1.3.0-d0f92fd85970/assets/pegDiagram-FD4XPPHP-CuRGd6C9.js","releases/1.3.0-d0f92fd85970/assets/pieDiagram-J4AKIIQI-CQXBdRmk.js","releases/1.3.0-d0f92fd85970/assets/quadrantDiagram-XTYBLID2-DPVXXu0t.js","releases/1.3.0-d0f92fd85970/assets/railroadDiagram-MRQ6NCDL-C8uvXkeE.js","releases/1.3.0-d0f92fd85970/assets/requirementDiagram-Y7LWUY3S-CjK3Ct1Y.js","releases/1.3.0-d0f92fd85970/assets/sankeyDiagram-WGJFYUXA-Dn6lu8OK.js","releases/1.3.0-d0f92fd85970/assets/sequenceDiagram-5NDRBG5M-COOXFQs4.js","releases/1.3.0-d0f92fd85970/assets/sizeCapture-INFHLROL-CNhvd6BZ.js","releases/1.3.0-d0f92fd85970/assets/stateDiagram-v2-FJ4FJNEA-0Lnn1N1b.js","releases/1.3.0-d0f92fd85970/assets/swimlanes-UMQ2AFYF-BxbyEKgU.js","releases/1.3.0-d0f92fd85970/assets/swimlanesDiagram-OMPLPG4O-DvLNqwVc.js","releases/1.3.0-d0f92fd85970/assets/timeline-definition-SEUHKTQE-Jag_aYpp.js","releases/1.3.0-d0f92fd85970/assets/usecaseDiagram-AFA6YXN4-DskLN51s.js","releases/1.3.0-d0f92fd85970/assets/vennDiagram-NNMJR3RB-B3j0_MR3.js","releases/1.3.0-d0f92fd85970/assets/wardleyDiagram-S7YFUSEH-hIiwZM5c.js","releases/1.3.0-d0f92fd85970/assets/xychartDiagram-GGNKY7IX-B-dAiXir.js","releases/1.3.0-d0f92fd85970/icons/app-192.png","releases/1.3.0-d0f92fd85970/icons/app-512.png","releases/1.3.0-d0f92fd85970/icons/app-maskable-512.png","releases/1.3.0-d0f92fd85970/manifest.webmanifest"].map(localUrl));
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
