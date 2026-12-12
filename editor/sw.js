const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.3.0-d7ec29cdc10b";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.3.0-d7ec29cdc10b.html");
const core = ["releases/1.3.0-d7ec29cdc10b/icons/app-192.png","releases/1.3.0-d7ec29cdc10b/icons/app-512.png","releases/1.3.0-d7ec29cdc10b/icons/app-maskable-512.png","releases/1.3.0-d7ec29cdc10b/manifest.webmanifest","releases/1.3.0-d7ec29cdc10b/assets/index-dsbOOxqP.js","releases/1.3.0-d7ec29cdc10b/assets/index-BBBRLqrl.css","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.3.0-d7ec29cdc10b/LICENSE","releases/1.3.0-d7ec29cdc10b/assets/AcademicAssistantDrawer-Cl7EY_Mr.css","releases/1.3.0-d7ec29cdc10b/assets/AcademicAssistantDrawer-DWDr_GUG.js","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.3.0-d7ec29cdc10b/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.3.0-d7ec29cdc10b/assets/KnowledgeGraphModal-BUqoi-ZW.css","releases/1.3.0-d7ec29cdc10b/assets/KnowledgeGraphModal-C-N0ePNM.js","releases/1.3.0-d7ec29cdc10b/assets/LobbyControls-Dh3aMiyU.js","releases/1.3.0-d7ec29cdc10b/assets/SharedDocument-7l65JxJK.js","releases/1.3.0-d7ec29cdc10b/assets/SlideDeckModal-CC4IkmP3.css","releases/1.3.0-d7ec29cdc10b/assets/SlideDeckModal-DfP-e3Nj.js","releases/1.3.0-d7ec29cdc10b/assets/SplitViewPane-Ad97_xkz.js","releases/1.3.0-d7ec29cdc10b/assets/SplitViewPane-UHxGsjL0.css","releases/1.3.0-d7ec29cdc10b/assets/abnfDiagram-S7VZAUFO-iW1Loxc-.js","releases/1.3.0-d7ec29cdc10b/assets/architectureDiagram-YGSQEFNW-C7AlTgrV.js","releases/1.3.0-d7ec29cdc10b/assets/blockDiagram-APKKGZFW-CAbk0ykh.js","releases/1.3.0-d7ec29cdc10b/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.3.0-d7ec29cdc10b/assets/browser-BzBbrBKd.js","releases/1.3.0-d7ec29cdc10b/assets/c4Diagram-KJ2TOQU5-PLziHF9d.js","releases/1.3.0-d7ec29cdc10b/assets/chunk-2Q5K7J3B-B8WbVwmZ.js","releases/1.3.0-d7ec29cdc10b/assets/chunk-5VM5RSS4-rEIpQClf.js","releases/1.3.0-d7ec29cdc10b/assets/chunk-HFQBQIA3-Bdm441ry.js","releases/1.3.0-d7ec29cdc10b/assets/chunk-JWPE2WC7-asLKhy-y.js","releases/1.3.0-d7ec29cdc10b/assets/chunk-KQLB2F66-CrtCR3f-.js","releases/1.3.0-d7ec29cdc10b/assets/chunk-KS47KZWR-u6-IDmj0.js","releases/1.3.0-d7ec29cdc10b/assets/chunk-OY52VR5R-C7XBj0lW.js","releases/1.3.0-d7ec29cdc10b/assets/chunk-TU62E6Q5-DZ67JVYR.js","releases/1.3.0-d7ec29cdc10b/assets/chunk-XXDRQBXY-CytDVvba.js","releases/1.3.0-d7ec29cdc10b/assets/classDiagram-v2-L25IHNXF-Dg3x4_Gt.js","releases/1.3.0-d7ec29cdc10b/assets/cose-bilkent-JH36ORCC-I3WEFNPL.js","releases/1.3.0-d7ec29cdc10b/assets/cynefin-EF2NZ3EQ-DgojVxl5.js","releases/1.3.0-d7ec29cdc10b/assets/cynefinDiagram-L36ESFBY-BKTS7f1J.js","releases/1.3.0-d7ec29cdc10b/assets/cytoscape.esm-BHa1VTXv.js","releases/1.3.0-d7ec29cdc10b/assets/d3-scale-4DPf7zan.js","releases/1.3.0-d7ec29cdc10b/assets/dagre-SPEB5RXH-DWp1lFJQ.js","releases/1.3.0-d7ec29cdc10b/assets/diagram-3B7GL73J-CGS1Etpy.js","releases/1.3.0-d7ec29cdc10b/assets/diagram-DNEMPZML-CtY7Ofjm.js","releases/1.3.0-d7ec29cdc10b/assets/diagram-L3MUGCDN-CwkRgsEA.js","releases/1.3.0-d7ec29cdc10b/assets/diagram-LA4NIPWU-vRpzHVf2.js","releases/1.3.0-d7ec29cdc10b/assets/diagram-MHCOC4E2-DCHDP2m2.js","releases/1.3.0-d7ec29cdc10b/assets/diagram-XPFHEONP-D0R6AVuB.js","releases/1.3.0-d7ec29cdc10b/assets/ebnfDiagram-UZSYDL2S-DwSjNR5v.js","releases/1.3.0-d7ec29cdc10b/assets/elk-XV6XMXQE-CFEMq-Si.js","releases/1.3.0-d7ec29cdc10b/assets/erDiagram-EYBAPDEH-B-GyG3Lj.js","releases/1.3.0-d7ec29cdc10b/assets/exportLatex-Bvy7b2pt.js","releases/1.3.0-d7ec29cdc10b/assets/exportWord-klfRTqxP.js","releases/1.3.0-d7ec29cdc10b/assets/flowDiagram-MALGAFMO-Ac_gcmrT.js","releases/1.3.0-d7ec29cdc10b/assets/ganttDiagram-23REXITY-DmhI53-5.js","releases/1.3.0-d7ec29cdc10b/assets/gitGraphDiagram-STJD7YCW-OljNfnFm.js","releases/1.3.0-d7ec29cdc10b/assets/graph-D8UmR1vK.js","releases/1.3.0-d7ec29cdc10b/assets/imageFormat-CgPExc25.js","releases/1.3.0-d7ec29cdc10b/assets/index-BBBRLqrl.css","releases/1.3.0-d7ec29cdc10b/assets/index-dsbOOxqP.js","releases/1.3.0-d7ec29cdc10b/assets/infoDiagram-KBXO4MBG-CnNFpw_t.js","releases/1.3.0-d7ec29cdc10b/assets/ishikawaDiagram-M35NCXHK-Bd6jQTTF.js","releases/1.3.0-d7ec29cdc10b/assets/journeyDiagram-OPLOXDXO-BspY9XlO.js","releases/1.3.0-d7ec29cdc10b/assets/kanban-definition-BZKZHSQY-D5A-WOlb.js","releases/1.3.0-d7ec29cdc10b/assets/katex-DbHk1ER-.js","releases/1.3.0-d7ec29cdc10b/assets/mermaid.core-BMYUeTTP.js","releases/1.3.0-d7ec29cdc10b/assets/mindmap-definition-I2QAS2VK-Cf5Ve6KD.js","releases/1.3.0-d7ec29cdc10b/assets/pegDiagram-FD4XPPHP-BQbRjB0P.js","releases/1.3.0-d7ec29cdc10b/assets/pieDiagram-J4AKIIQI-DRMm1YMf.js","releases/1.3.0-d7ec29cdc10b/assets/quadrantDiagram-XTYBLID2-gfS8ZImN.js","releases/1.3.0-d7ec29cdc10b/assets/railroadDiagram-MRQ6NCDL-Bf5de-p3.js","releases/1.3.0-d7ec29cdc10b/assets/requirementDiagram-Y7LWUY3S-DyPGxG0v.js","releases/1.3.0-d7ec29cdc10b/assets/sankeyDiagram-WGJFYUXA-BQcSVmNJ.js","releases/1.3.0-d7ec29cdc10b/assets/sequenceDiagram-5NDRBG5M-BxWPmAiQ.js","releases/1.3.0-d7ec29cdc10b/assets/sizeCapture-INFHLROL-C0tvjXpM.js","releases/1.3.0-d7ec29cdc10b/assets/slideDeck-CHFKKENJ.js","releases/1.3.0-d7ec29cdc10b/assets/stateDiagram-v2-FJ4FJNEA-NCyXW5jT.js","releases/1.3.0-d7ec29cdc10b/assets/swimlanes-UMQ2AFYF-mEqKXwdX.js","releases/1.3.0-d7ec29cdc10b/assets/swimlanesDiagram-OMPLPG4O-GIxi_5qu.js","releases/1.3.0-d7ec29cdc10b/assets/timeline-definition-SEUHKTQE-uh0wW_y6.js","releases/1.3.0-d7ec29cdc10b/assets/usecaseDiagram-AFA6YXN4-BDV4V3Jp.js","releases/1.3.0-d7ec29cdc10b/assets/vennDiagram-NNMJR3RB-jHS6myVx.js","releases/1.3.0-d7ec29cdc10b/assets/wardleyDiagram-S7YFUSEH-D0v4G1ai.js","releases/1.3.0-d7ec29cdc10b/assets/xychartDiagram-GGNKY7IX-_--nHkSg.js","releases/1.3.0-d7ec29cdc10b/icons/app-192.png","releases/1.3.0-d7ec29cdc10b/icons/app-512.png","releases/1.3.0-d7ec29cdc10b/icons/app-maskable-512.png","releases/1.3.0-d7ec29cdc10b/manifest.webmanifest"].map(localUrl));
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
