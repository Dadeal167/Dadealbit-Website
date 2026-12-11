const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-d79d1dafafb5";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-d79d1dafafb5.html");
const core = ["releases/1.3.0-d79d1dafafb5/icons/app-192.png","releases/1.3.0-d79d1dafafb5/icons/app-512.png","releases/1.3.0-d79d1dafafb5/icons/app-maskable-512.png","releases/1.3.0-d79d1dafafb5/manifest.webmanifest","releases/1.3.0-d79d1dafafb5/assets/index-DN0QmfHz.js","releases/1.3.0-d79d1dafafb5/assets/index-CsRxwgmm.css","releases/1.3.0-d79d1dafafb5/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-d79d1dafafb5/LICENSE","releases/1.3.0-d79d1dafafb5/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-d79d1dafafb5/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-d79d1dafafb5/assets/LobbyControls-DtETvP4A.js","releases/1.3.0-d79d1dafafb5/assets/SharedDocument-CGo_iHZ4.js","releases/1.3.0-d79d1dafafb5/assets/abnfDiagram-S7VZAUFO-DyZlGNqA.js","releases/1.3.0-d79d1dafafb5/assets/architectureDiagram-YGSQEFNW-dva40sSA.js","releases/1.3.0-d79d1dafafb5/assets/blockDiagram-APKKGZFW-CytK0pqG.js","releases/1.3.0-d79d1dafafb5/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-d79d1dafafb5/assets/browser-BzBbrBKd.js","releases/1.3.0-d79d1dafafb5/assets/c4Diagram-KJ2TOQU5-DXrjySr0.js","releases/1.3.0-d79d1dafafb5/assets/chunk-2Q5K7J3B-DA60o3so.js","releases/1.3.0-d79d1dafafb5/assets/chunk-5VM5RSS4-CI7hcpqu.js","releases/1.3.0-d79d1dafafb5/assets/chunk-HFQBQIA3-Bpui_hWO.js","releases/1.3.0-d79d1dafafb5/assets/chunk-JWPE2WC7-CEm5BnhP.js","releases/1.3.0-d79d1dafafb5/assets/chunk-KQLB2F66-BEbRCxfe.js","releases/1.3.0-d79d1dafafb5/assets/chunk-KS47KZWR-BE-U2rdf.js","releases/1.3.0-d79d1dafafb5/assets/chunk-OY52VR5R-DfbGh2i5.js","releases/1.3.0-d79d1dafafb5/assets/chunk-TU62E6Q5-RZDBgFxl.js","releases/1.3.0-d79d1dafafb5/assets/chunk-XXDRQBXY-DAXLQTqq.js","releases/1.3.0-d79d1dafafb5/assets/classDiagram-v2-L25IHNXF-Dnf2UnWL.js","releases/1.3.0-d79d1dafafb5/assets/cose-bilkent-JH36ORCC-0X2MZbGv.js","releases/1.3.0-d79d1dafafb5/assets/cynefin-EF2NZ3EQ-B_5muDpS.js","releases/1.3.0-d79d1dafafb5/assets/cynefinDiagram-L36ESFBY-BeKNL1S0.js","releases/1.3.0-d79d1dafafb5/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-d79d1dafafb5/assets/d3-scale-4DPf7zan.js","releases/1.3.0-d79d1dafafb5/assets/dagre-SPEB5RXH-kMq7GIZG.js","releases/1.3.0-d79d1dafafb5/assets/diagram-3B7GL73J-9XXCZ_Ql.js","releases/1.3.0-d79d1dafafb5/assets/diagram-DNEMPZML-BtAB_RBb.js","releases/1.3.0-d79d1dafafb5/assets/diagram-L3MUGCDN-BHv5yy98.js","releases/1.3.0-d79d1dafafb5/assets/diagram-LA4NIPWU-DNweIswn.js","releases/1.3.0-d79d1dafafb5/assets/diagram-MHCOC4E2-DJBEGe7U.js","releases/1.3.0-d79d1dafafb5/assets/diagram-XPFHEONP-BO3vnvdt.js","releases/1.3.0-d79d1dafafb5/assets/ebnfDiagram-UZSYDL2S-DosMMjTv.js","releases/1.3.0-d79d1dafafb5/assets/elk-XV6XMXQE-zd_B5bKY.js","releases/1.3.0-d79d1dafafb5/assets/erDiagram-EYBAPDEH-Bv09EVyO.js","releases/1.3.0-d79d1dafafb5/assets/exportWord-BR2080vO.js","releases/1.3.0-d79d1dafafb5/assets/flowDiagram-MALGAFMO-Cdwukfaw.js","releases/1.3.0-d79d1dafafb5/assets/ganttDiagram-23REXITY-dipumi4_.js","releases/1.3.0-d79d1dafafb5/assets/gitGraphDiagram-STJD7YCW-eq1bNdxk.js","releases/1.3.0-d79d1dafafb5/assets/graph-D8UmR1vK.js","releases/1.3.0-d79d1dafafb5/assets/index-CsRxwgmm.css","releases/1.3.0-d79d1dafafb5/assets/index-DN0QmfHz.js","releases/1.3.0-d79d1dafafb5/assets/infoDiagram-KBXO4MBG-aOQOmOfI.js","releases/1.3.0-d79d1dafafb5/assets/ishikawaDiagram-M35NCXHK-BFnUKXqf.js","releases/1.3.0-d79d1dafafb5/assets/journeyDiagram-OPLOXDXO-CDEYQMLS.js","releases/1.3.0-d79d1dafafb5/assets/kanban-definition-BZKZHSQY-CvRsi0nv.js","releases/1.3.0-d79d1dafafb5/assets/katex-DbHk1ER-.js","releases/1.3.0-d79d1dafafb5/assets/mermaid.core-BfTxCTxc.js","releases/1.3.0-d79d1dafafb5/assets/mindmap-definition-I2QAS2VK-n-Jl96FJ.js","releases/1.3.0-d79d1dafafb5/assets/pegDiagram-FD4XPPHP-CWOuRaQH.js","releases/1.3.0-d79d1dafafb5/assets/pieDiagram-J4AKIIQI-DKlXvNsW.js","releases/1.3.0-d79d1dafafb5/assets/quadrantDiagram-XTYBLID2-fCUnUvlz.js","releases/1.3.0-d79d1dafafb5/assets/railroadDiagram-MRQ6NCDL-Dwm37U_A.js","releases/1.3.0-d79d1dafafb5/assets/requirementDiagram-Y7LWUY3S-sALlb3ti.js","releases/1.3.0-d79d1dafafb5/assets/sankeyDiagram-WGJFYUXA-rIzOuwmu.js","releases/1.3.0-d79d1dafafb5/assets/sequenceDiagram-5NDRBG5M-DllV0jOY.js","releases/1.3.0-d79d1dafafb5/assets/sizeCapture-INFHLROL-d10uqA03.js","releases/1.3.0-d79d1dafafb5/assets/stateDiagram-v2-FJ4FJNEA-CKKIWBN0.js","releases/1.3.0-d79d1dafafb5/assets/swimlanes-UMQ2AFYF-COKqZPYN.js","releases/1.3.0-d79d1dafafb5/assets/swimlanesDiagram-OMPLPG4O-1e5vWd6H.js","releases/1.3.0-d79d1dafafb5/assets/timeline-definition-SEUHKTQE-C0QaUjvM.js","releases/1.3.0-d79d1dafafb5/assets/usecaseDiagram-AFA6YXN4-CWVYCbkT.js","releases/1.3.0-d79d1dafafb5/assets/vennDiagram-NNMJR3RB-BzZenU8k.js","releases/1.3.0-d79d1dafafb5/assets/wardleyDiagram-S7YFUSEH-mMmTVuuy.js","releases/1.3.0-d79d1dafafb5/assets/xychartDiagram-GGNKY7IX-BaSyuUet.js","releases/1.3.0-d79d1dafafb5/icons/app-192.png","releases/1.3.0-d79d1dafafb5/icons/app-512.png","releases/1.3.0-d79d1dafafb5/icons/app-maskable-512.png","releases/1.3.0-d79d1dafafb5/manifest.webmanifest"].map(localUrl));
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
