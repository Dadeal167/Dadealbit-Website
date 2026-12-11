const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-dae7c4b03346";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-dae7c4b03346.html");
const core = ["releases/1.3.0-dae7c4b03346/icons/app-192.png","releases/1.3.0-dae7c4b03346/icons/app-512.png","releases/1.3.0-dae7c4b03346/icons/app-maskable-512.png","releases/1.3.0-dae7c4b03346/manifest.webmanifest","releases/1.3.0-dae7c4b03346/assets/index-C1j5maVE.js","releases/1.3.0-dae7c4b03346/assets/index-BlkrZYfk.css","releases/1.3.0-dae7c4b03346/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-dae7c4b03346/LICENSE","releases/1.3.0-dae7c4b03346/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-dae7c4b03346/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-dae7c4b03346/assets/LobbyControls-CbhY1tDB.js","releases/1.3.0-dae7c4b03346/assets/abnfDiagram-S7VZAUFO-F0OAaY0D.js","releases/1.3.0-dae7c4b03346/assets/architectureDiagram-YGSQEFNW-CCCkDavd.js","releases/1.3.0-dae7c4b03346/assets/blockDiagram-APKKGZFW-DQnVrSnU.js","releases/1.3.0-dae7c4b03346/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-dae7c4b03346/assets/browser-BzBbrBKd.js","releases/1.3.0-dae7c4b03346/assets/c4Diagram-KJ2TOQU5-CpYt33Jh.js","releases/1.3.0-dae7c4b03346/assets/chunk-2Q5K7J3B-BOIZU_e8.js","releases/1.3.0-dae7c4b03346/assets/chunk-5VM5RSS4-91O2fvgR.js","releases/1.3.0-dae7c4b03346/assets/chunk-HFQBQIA3-BBUXLJH7.js","releases/1.3.0-dae7c4b03346/assets/chunk-JWPE2WC7-BLB_S965.js","releases/1.3.0-dae7c4b03346/assets/chunk-KQLB2F66-CkL3Bz75.js","releases/1.3.0-dae7c4b03346/assets/chunk-KS47KZWR-fVqd0DiX.js","releases/1.3.0-dae7c4b03346/assets/chunk-OY52VR5R-DVb4gVZH.js","releases/1.3.0-dae7c4b03346/assets/chunk-TU62E6Q5-D5GFeZnd.js","releases/1.3.0-dae7c4b03346/assets/chunk-XXDRQBXY-CPDdOU4u.js","releases/1.3.0-dae7c4b03346/assets/classDiagram-v2-L25IHNXF-CU8zzso9.js","releases/1.3.0-dae7c4b03346/assets/cose-bilkent-JH36ORCC-uqVMV9x4.js","releases/1.3.0-dae7c4b03346/assets/cynefin-EF2NZ3EQ-CfRdWLIo.js","releases/1.3.0-dae7c4b03346/assets/cynefinDiagram-L36ESFBY-CAvBksPl.js","releases/1.3.0-dae7c4b03346/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-dae7c4b03346/assets/d3-scale-4DPf7zan.js","releases/1.3.0-dae7c4b03346/assets/dagre-SPEB5RXH-DQwhbdVJ.js","releases/1.3.0-dae7c4b03346/assets/diagram-3B7GL73J-DvX3OilF.js","releases/1.3.0-dae7c4b03346/assets/diagram-DNEMPZML-kjDwOM7D.js","releases/1.3.0-dae7c4b03346/assets/diagram-L3MUGCDN-DmASBXgK.js","releases/1.3.0-dae7c4b03346/assets/diagram-LA4NIPWU-C0RolWnQ.js","releases/1.3.0-dae7c4b03346/assets/diagram-MHCOC4E2-D3c1pFXi.js","releases/1.3.0-dae7c4b03346/assets/diagram-XPFHEONP-Dcu_LS4g.js","releases/1.3.0-dae7c4b03346/assets/ebnfDiagram-UZSYDL2S-Pu6vWErW.js","releases/1.3.0-dae7c4b03346/assets/elk-XV6XMXQE-D1BlBvki.js","releases/1.3.0-dae7c4b03346/assets/erDiagram-EYBAPDEH-Bez9OjSf.js","releases/1.3.0-dae7c4b03346/assets/exportWord-DO6aalu4.js","releases/1.3.0-dae7c4b03346/assets/flowDiagram-MALGAFMO-C2boJpTz.js","releases/1.3.0-dae7c4b03346/assets/ganttDiagram-23REXITY-D2qtU2JZ.js","releases/1.3.0-dae7c4b03346/assets/gitGraphDiagram-STJD7YCW-BQms319q.js","releases/1.3.0-dae7c4b03346/assets/graph-D8UmR1vK.js","releases/1.3.0-dae7c4b03346/assets/index-BlkrZYfk.css","releases/1.3.0-dae7c4b03346/assets/index-C1j5maVE.js","releases/1.3.0-dae7c4b03346/assets/infoDiagram-KBXO4MBG-CUdZ35Fu.js","releases/1.3.0-dae7c4b03346/assets/ishikawaDiagram-M35NCXHK-CGEn1pfl.js","releases/1.3.0-dae7c4b03346/assets/journeyDiagram-OPLOXDXO-Cn2AE-yp.js","releases/1.3.0-dae7c4b03346/assets/kanban-definition-BZKZHSQY-BzYxRNMg.js","releases/1.3.0-dae7c4b03346/assets/katex-DbHk1ER-.js","releases/1.3.0-dae7c4b03346/assets/mermaid.core-DcZDNIca.js","releases/1.3.0-dae7c4b03346/assets/mindmap-definition-I2QAS2VK-YjoPbG2A.js","releases/1.3.0-dae7c4b03346/assets/pegDiagram-FD4XPPHP-Zgs8jRri.js","releases/1.3.0-dae7c4b03346/assets/pieDiagram-J4AKIIQI-ZymQR6ep.js","releases/1.3.0-dae7c4b03346/assets/quadrantDiagram-XTYBLID2--PYZJit9.js","releases/1.3.0-dae7c4b03346/assets/railroadDiagram-MRQ6NCDL-DexYPP7v.js","releases/1.3.0-dae7c4b03346/assets/requirementDiagram-Y7LWUY3S-B4N8DRgD.js","releases/1.3.0-dae7c4b03346/assets/sankeyDiagram-WGJFYUXA-C7T_wkoW.js","releases/1.3.0-dae7c4b03346/assets/sequenceDiagram-5NDRBG5M-CxWaK7G-.js","releases/1.3.0-dae7c4b03346/assets/sizeCapture-INFHLROL-CjrbeZRJ.js","releases/1.3.0-dae7c4b03346/assets/stateDiagram-v2-FJ4FJNEA-D33fzTic.js","releases/1.3.0-dae7c4b03346/assets/swimlanes-UMQ2AFYF-BwswEB7v.js","releases/1.3.0-dae7c4b03346/assets/swimlanesDiagram-OMPLPG4O-BkLGt_ZB.js","releases/1.3.0-dae7c4b03346/assets/timeline-definition-SEUHKTQE-DlH1zmR7.js","releases/1.3.0-dae7c4b03346/assets/usecaseDiagram-AFA6YXN4-Bp1wBB-q.js","releases/1.3.0-dae7c4b03346/assets/vennDiagram-NNMJR3RB-CldB47Vf.js","releases/1.3.0-dae7c4b03346/assets/wardleyDiagram-S7YFUSEH-BmFlCyjG.js","releases/1.3.0-dae7c4b03346/assets/xychartDiagram-GGNKY7IX-DkF8_Qef.js","releases/1.3.0-dae7c4b03346/icons/app-192.png","releases/1.3.0-dae7c4b03346/icons/app-512.png","releases/1.3.0-dae7c4b03346/icons/app-maskable-512.png","releases/1.3.0-dae7c4b03346/manifest.webmanifest"].map(localUrl));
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
