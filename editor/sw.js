const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-a74bf15691a5";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-a74bf15691a5.html");
const core = ["releases/1.3.0-a74bf15691a5/icons/app-192.png","releases/1.3.0-a74bf15691a5/icons/app-512.png","releases/1.3.0-a74bf15691a5/icons/app-maskable-512.png","releases/1.3.0-a74bf15691a5/manifest.webmanifest","releases/1.3.0-a74bf15691a5/assets/index-DeSVS0Ea.js","releases/1.3.0-a74bf15691a5/assets/index-BBBRLqrl.css","releases/1.3.0-a74bf15691a5/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-a74bf15691a5/LICENSE","releases/1.3.0-a74bf15691a5/assets/AcademicAssistantDrawer-CLEW9reb.js","releases/1.3.0-a74bf15691a5/assets/AcademicAssistantDrawer-Cl7EY_Mr.css","releases/1.3.0-a74bf15691a5/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-a74bf15691a5/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-a74bf15691a5/assets/KnowledgeGraphModal-B2dFhdjX.js","releases/1.3.0-a74bf15691a5/assets/KnowledgeGraphModal-BUqoi-ZW.css","releases/1.3.0-a74bf15691a5/assets/LobbyControls-Bq7aEmjD.js","releases/1.3.0-a74bf15691a5/assets/SharedDocument-SH5qz_gd.js","releases/1.3.0-a74bf15691a5/assets/SlideDeckModal-C9uFccD0.css","releases/1.3.0-a74bf15691a5/assets/SlideDeckModal-Dz9V3Fl8.js","releases/1.3.0-a74bf15691a5/assets/SplitViewPane-C8zAwYLX.js","releases/1.3.0-a74bf15691a5/assets/SplitViewPane-UHxGsjL0.css","releases/1.3.0-a74bf15691a5/assets/abnfDiagram-S7VZAUFO-MYliLGwq.js","releases/1.3.0-a74bf15691a5/assets/architectureDiagram-YGSQEFNW-DV0VIJP1.js","releases/1.3.0-a74bf15691a5/assets/blockDiagram-APKKGZFW-DuwrX3Sf.js","releases/1.3.0-a74bf15691a5/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-a74bf15691a5/assets/browser-BzBbrBKd.js","releases/1.3.0-a74bf15691a5/assets/c4Diagram-KJ2TOQU5-C-q5JfeM.js","releases/1.3.0-a74bf15691a5/assets/chunk-2Q5K7J3B-D_6zDAYa.js","releases/1.3.0-a74bf15691a5/assets/chunk-5VM5RSS4-C9Y12R36.js","releases/1.3.0-a74bf15691a5/assets/chunk-HFQBQIA3-Cm8DkCg2.js","releases/1.3.0-a74bf15691a5/assets/chunk-JWPE2WC7-DcZ7OT8O.js","releases/1.3.0-a74bf15691a5/assets/chunk-KQLB2F66-nJftL7tN.js","releases/1.3.0-a74bf15691a5/assets/chunk-KS47KZWR-DAXLTFqx.js","releases/1.3.0-a74bf15691a5/assets/chunk-OY52VR5R-Bc4cQybz.js","releases/1.3.0-a74bf15691a5/assets/chunk-TU62E6Q5-CbIONTcE.js","releases/1.3.0-a74bf15691a5/assets/chunk-XXDRQBXY-DVavMjzO.js","releases/1.3.0-a74bf15691a5/assets/classDiagram-v2-L25IHNXF-DXVgCiQs.js","releases/1.3.0-a74bf15691a5/assets/cose-bilkent-JH36ORCC-D-5GXTP8.js","releases/1.3.0-a74bf15691a5/assets/cynefin-EF2NZ3EQ-B-5NNq0w.js","releases/1.3.0-a74bf15691a5/assets/cynefinDiagram-L36ESFBY-DHh66jII.js","releases/1.3.0-a74bf15691a5/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-a74bf15691a5/assets/d3-scale-4DPf7zan.js","releases/1.3.0-a74bf15691a5/assets/dagre-SPEB5RXH-DgBUd3Fx.js","releases/1.3.0-a74bf15691a5/assets/diagram-3B7GL73J-lEtoPHUu.js","releases/1.3.0-a74bf15691a5/assets/diagram-DNEMPZML-BOYFxPz9.js","releases/1.3.0-a74bf15691a5/assets/diagram-L3MUGCDN-BJMHxHLG.js","releases/1.3.0-a74bf15691a5/assets/diagram-LA4NIPWU-S_HnlKKy.js","releases/1.3.0-a74bf15691a5/assets/diagram-MHCOC4E2-DL_cDlyO.js","releases/1.3.0-a74bf15691a5/assets/diagram-XPFHEONP-D4jQKsFf.js","releases/1.3.0-a74bf15691a5/assets/ebnfDiagram-UZSYDL2S-DvM4tc3p.js","releases/1.3.0-a74bf15691a5/assets/elk-XV6XMXQE-2p_2srnO.js","releases/1.3.0-a74bf15691a5/assets/erDiagram-EYBAPDEH-DXkP05Rc.js","releases/1.3.0-a74bf15691a5/assets/exportLatex-B4thMWpL.js","releases/1.3.0-a74bf15691a5/assets/exportWord-BfFBx_Ku.js","releases/1.3.0-a74bf15691a5/assets/flowDiagram-MALGAFMO-Cogj3MLU.js","releases/1.3.0-a74bf15691a5/assets/ganttDiagram-23REXITY-CZETT-zX.js","releases/1.3.0-a74bf15691a5/assets/gitGraphDiagram-STJD7YCW-B7RIIZtg.js","releases/1.3.0-a74bf15691a5/assets/graph-D8UmR1vK.js","releases/1.3.0-a74bf15691a5/assets/imageFormat-CgPExc25.js","releases/1.3.0-a74bf15691a5/assets/index-BBBRLqrl.css","releases/1.3.0-a74bf15691a5/assets/index-DeSVS0Ea.js","releases/1.3.0-a74bf15691a5/assets/infoDiagram-KBXO4MBG-Dk64guyt.js","releases/1.3.0-a74bf15691a5/assets/ishikawaDiagram-M35NCXHK-CubCTlob.js","releases/1.3.0-a74bf15691a5/assets/journeyDiagram-OPLOXDXO-BpcVPpIW.js","releases/1.3.0-a74bf15691a5/assets/kanban-definition-BZKZHSQY-cg5hyGxX.js","releases/1.3.0-a74bf15691a5/assets/katex-DbHk1ER-.js","releases/1.3.0-a74bf15691a5/assets/mermaid.core-DbvMFM1t.js","releases/1.3.0-a74bf15691a5/assets/mindmap-definition-I2QAS2VK-0ozBgaRP.js","releases/1.3.0-a74bf15691a5/assets/pegDiagram-FD4XPPHP-DBW5-iiq.js","releases/1.3.0-a74bf15691a5/assets/pieDiagram-J4AKIIQI-C9-ofM2f.js","releases/1.3.0-a74bf15691a5/assets/quadrantDiagram-XTYBLID2-CeSPXzQF.js","releases/1.3.0-a74bf15691a5/assets/railroadDiagram-MRQ6NCDL-EAQ_VD65.js","releases/1.3.0-a74bf15691a5/assets/requirementDiagram-Y7LWUY3S-DLWLWm2n.js","releases/1.3.0-a74bf15691a5/assets/sankeyDiagram-WGJFYUXA-bqUaMTY0.js","releases/1.3.0-a74bf15691a5/assets/sequenceDiagram-5NDRBG5M-Xe2AXH-5.js","releases/1.3.0-a74bf15691a5/assets/sizeCapture-INFHLROL-36th2sm9.js","releases/1.3.0-a74bf15691a5/assets/slideDeck-DRU-0Pmj.js","releases/1.3.0-a74bf15691a5/assets/stateDiagram-v2-FJ4FJNEA-B0f824Lz.js","releases/1.3.0-a74bf15691a5/assets/swimlanes-UMQ2AFYF-D3rxqVhv.js","releases/1.3.0-a74bf15691a5/assets/swimlanesDiagram-OMPLPG4O-BsqGcZMK.js","releases/1.3.0-a74bf15691a5/assets/timeline-definition-SEUHKTQE-CJW3dSVm.js","releases/1.3.0-a74bf15691a5/assets/usecaseDiagram-AFA6YXN4-LhyuNtZY.js","releases/1.3.0-a74bf15691a5/assets/vennDiagram-NNMJR3RB-CIh3FIEp.js","releases/1.3.0-a74bf15691a5/assets/wardleyDiagram-S7YFUSEH-GPoxOJb1.js","releases/1.3.0-a74bf15691a5/assets/xychartDiagram-GGNKY7IX-DCF2hWuL.js","releases/1.3.0-a74bf15691a5/icons/app-192.png","releases/1.3.0-a74bf15691a5/icons/app-512.png","releases/1.3.0-a74bf15691a5/icons/app-maskable-512.png","releases/1.3.0-a74bf15691a5/manifest.webmanifest"].map(localUrl));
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
