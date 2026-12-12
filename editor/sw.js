const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-dcfb2b3b91da";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-dcfb2b3b91da.html");
const core = ["releases/1.3.0-dcfb2b3b91da/icons/app-192.png","releases/1.3.0-dcfb2b3b91da/icons/app-512.png","releases/1.3.0-dcfb2b3b91da/icons/app-maskable-512.png","releases/1.3.0-dcfb2b3b91da/manifest.webmanifest","releases/1.3.0-dcfb2b3b91da/assets/index-B7GXjNhD.js","releases/1.3.0-dcfb2b3b91da/assets/index-CBS0u3_B.css","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-dcfb2b3b91da/LICENSE","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-dcfb2b3b91da/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-dcfb2b3b91da/assets/LobbyControls-BwhdRhLd.js","releases/1.3.0-dcfb2b3b91da/assets/SharedDocument-gD84ZJiQ.js","releases/1.3.0-dcfb2b3b91da/assets/SlideDeckModal-C9uFccD0.css","releases/1.3.0-dcfb2b3b91da/assets/SlideDeckModal-CGLjKhoR.js","releases/1.3.0-dcfb2b3b91da/assets/abnfDiagram-S7VZAUFO-ns0J7SKE.js","releases/1.3.0-dcfb2b3b91da/assets/architectureDiagram-YGSQEFNW-Mgyxdtdz.js","releases/1.3.0-dcfb2b3b91da/assets/blockDiagram-APKKGZFW-makKLjOU.js","releases/1.3.0-dcfb2b3b91da/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-dcfb2b3b91da/assets/browser-BzBbrBKd.js","releases/1.3.0-dcfb2b3b91da/assets/c4Diagram-KJ2TOQU5-C09nqhc3.js","releases/1.3.0-dcfb2b3b91da/assets/chunk-2Q5K7J3B-C-gj6b8I.js","releases/1.3.0-dcfb2b3b91da/assets/chunk-5VM5RSS4-BrjldJ9p.js","releases/1.3.0-dcfb2b3b91da/assets/chunk-HFQBQIA3-Cvnz5l_7.js","releases/1.3.0-dcfb2b3b91da/assets/chunk-JWPE2WC7-DVWMuL4-.js","releases/1.3.0-dcfb2b3b91da/assets/chunk-KQLB2F66-we8FGmqY.js","releases/1.3.0-dcfb2b3b91da/assets/chunk-KS47KZWR-Bo78xcmE.js","releases/1.3.0-dcfb2b3b91da/assets/chunk-OY52VR5R-omyLbiVL.js","releases/1.3.0-dcfb2b3b91da/assets/chunk-TU62E6Q5-DMlXK8s1.js","releases/1.3.0-dcfb2b3b91da/assets/chunk-XXDRQBXY-Dd0auFa8.js","releases/1.3.0-dcfb2b3b91da/assets/classDiagram-v2-L25IHNXF-D-QvDD0g.js","releases/1.3.0-dcfb2b3b91da/assets/cose-bilkent-JH36ORCC-BuGzvqIq.js","releases/1.3.0-dcfb2b3b91da/assets/cynefin-EF2NZ3EQ-DBX-xlgc.js","releases/1.3.0-dcfb2b3b91da/assets/cynefinDiagram-L36ESFBY-Bv_WNsKT.js","releases/1.3.0-dcfb2b3b91da/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-dcfb2b3b91da/assets/d3-scale-4DPf7zan.js","releases/1.3.0-dcfb2b3b91da/assets/dagre-SPEB5RXH-Ct91w0DU.js","releases/1.3.0-dcfb2b3b91da/assets/diagram-3B7GL73J-DhZ0NLJS.js","releases/1.3.0-dcfb2b3b91da/assets/diagram-DNEMPZML-xHw85l1Q.js","releases/1.3.0-dcfb2b3b91da/assets/diagram-L3MUGCDN-BTgI5XHc.js","releases/1.3.0-dcfb2b3b91da/assets/diagram-LA4NIPWU-DMZBCBln.js","releases/1.3.0-dcfb2b3b91da/assets/diagram-MHCOC4E2-ClQg3rV9.js","releases/1.3.0-dcfb2b3b91da/assets/diagram-XPFHEONP-DxRls3Y_.js","releases/1.3.0-dcfb2b3b91da/assets/ebnfDiagram-UZSYDL2S-B13iDLhz.js","releases/1.3.0-dcfb2b3b91da/assets/elk-XV6XMXQE-CduGndOv.js","releases/1.3.0-dcfb2b3b91da/assets/erDiagram-EYBAPDEH-Cg9otPK6.js","releases/1.3.0-dcfb2b3b91da/assets/exportLatex-DXeIlNel.js","releases/1.3.0-dcfb2b3b91da/assets/exportWord-BquekBaX.js","releases/1.3.0-dcfb2b3b91da/assets/flowDiagram-MALGAFMO-DPykhke4.js","releases/1.3.0-dcfb2b3b91da/assets/ganttDiagram-23REXITY-jxQE90Me.js","releases/1.3.0-dcfb2b3b91da/assets/gitGraphDiagram-STJD7YCW-BAE71pKA.js","releases/1.3.0-dcfb2b3b91da/assets/graph-D8UmR1vK.js","releases/1.3.0-dcfb2b3b91da/assets/imageFormat-CgPExc25.js","releases/1.3.0-dcfb2b3b91da/assets/index-B7GXjNhD.js","releases/1.3.0-dcfb2b3b91da/assets/index-CBS0u3_B.css","releases/1.3.0-dcfb2b3b91da/assets/infoDiagram-KBXO4MBG-CAfNlUte.js","releases/1.3.0-dcfb2b3b91da/assets/ishikawaDiagram-M35NCXHK-1DMI0s5E.js","releases/1.3.0-dcfb2b3b91da/assets/journeyDiagram-OPLOXDXO-DQPLS00V.js","releases/1.3.0-dcfb2b3b91da/assets/kanban-definition-BZKZHSQY-Bd-EFgFf.js","releases/1.3.0-dcfb2b3b91da/assets/katex-DbHk1ER-.js","releases/1.3.0-dcfb2b3b91da/assets/mermaid.core-CYaxxe0y.js","releases/1.3.0-dcfb2b3b91da/assets/mindmap-definition-I2QAS2VK-Z3lAiFuo.js","releases/1.3.0-dcfb2b3b91da/assets/pegDiagram-FD4XPPHP-Aw4t-69b.js","releases/1.3.0-dcfb2b3b91da/assets/pieDiagram-J4AKIIQI-D6cfrBMW.js","releases/1.3.0-dcfb2b3b91da/assets/quadrantDiagram-XTYBLID2-D3XKQ6Bd.js","releases/1.3.0-dcfb2b3b91da/assets/railroadDiagram-MRQ6NCDL-CqSHfvnf.js","releases/1.3.0-dcfb2b3b91da/assets/requirementDiagram-Y7LWUY3S-BcBTY4_Z.js","releases/1.3.0-dcfb2b3b91da/assets/sankeyDiagram-WGJFYUXA-SlSnLBOk.js","releases/1.3.0-dcfb2b3b91da/assets/sequenceDiagram-5NDRBG5M-CJwXJj8s.js","releases/1.3.0-dcfb2b3b91da/assets/sizeCapture-INFHLROL-CO3ojU0W.js","releases/1.3.0-dcfb2b3b91da/assets/slideDeck-1kl8V8HP.js","releases/1.3.0-dcfb2b3b91da/assets/stateDiagram-v2-FJ4FJNEA-BdDq3_tb.js","releases/1.3.0-dcfb2b3b91da/assets/swimlanes-UMQ2AFYF-CdZJzwm8.js","releases/1.3.0-dcfb2b3b91da/assets/swimlanesDiagram-OMPLPG4O-JCYgkVCS.js","releases/1.3.0-dcfb2b3b91da/assets/timeline-definition-SEUHKTQE-B8BBXdVM.js","releases/1.3.0-dcfb2b3b91da/assets/usecaseDiagram-AFA6YXN4-9eMIoXmZ.js","releases/1.3.0-dcfb2b3b91da/assets/vennDiagram-NNMJR3RB-C0HwSgvw.js","releases/1.3.0-dcfb2b3b91da/assets/wardleyDiagram-S7YFUSEH-CJVH89xe.js","releases/1.3.0-dcfb2b3b91da/assets/xychartDiagram-GGNKY7IX-DuzeAsI6.js","releases/1.3.0-dcfb2b3b91da/icons/app-192.png","releases/1.3.0-dcfb2b3b91da/icons/app-512.png","releases/1.3.0-dcfb2b3b91da/icons/app-maskable-512.png","releases/1.3.0-dcfb2b3b91da/manifest.webmanifest"].map(localUrl));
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
