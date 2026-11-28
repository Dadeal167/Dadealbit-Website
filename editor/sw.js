const scope = new URL(self.registration.scope);
const cachePrefix = 'dadealbit-editor:' + scope.pathname + ':';
const cacheName = cachePrefix + "1.2.1-eb7dffe08d35";
const localUrl = path => new URL(path, scope).href;
const shellUrl = localUrl("shell-1.2.1-eb7dffe08d35.html");
const core = ["releases/1.2.1-eb7dffe08d35/assets/index-CfTgCt_A.js","releases/1.2.1-eb7dffe08d35/assets/index-xKt3ftKv.css","releases/1.2.1-eb7dffe08d35/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size3-Regular-CTq5MqoE.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"].map(localUrl);
const assets = new Set(["releases/1.2.1-eb7dffe08d35/LICENSE","releases/1.2.1-eb7dffe08d35/assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_AMS-Regular-DMm9YOAa.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_AMS-Regular-DRggAlZN.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Caligraphic-Bold-ATXxdsX0.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Caligraphic-Bold-BEiXGLvX.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Caligraphic-Regular-CTRA-rTL.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Caligraphic-Regular-wX97UBjC.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Fraktur-Bold-BdnERNNW.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Fraktur-Bold-BsDP51OF.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Fraktur-Regular-CB_wures.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Fraktur-Regular-Dxdc4cR9.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Bold-Cx986IdX.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Bold-Jm3AIy58.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Bold-waoOVXN0.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-BoldItalic-DzxPMmG6.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-BoldItalic-SpSLRI95.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Italic-3WenGoN9.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Italic-BMLOBm91.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Regular-B22Nviop.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Regular-Dr94JaBh.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Main-Regular-ypZvNtVU.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Math-BoldItalic-B3XSjfu4.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Math-BoldItalic-iY-2wyZ7.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Math-Italic-DA0__PXp.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Math-Italic-flOr_0UB.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Math-Italic-t53AETM-.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Bold-CFMepnvq.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Bold-DbIhKOiC.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Italic-DN2j7dab.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Italic-YYjJ1zSn.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Regular-BNo7hRIc.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Regular-CS6fqUqJ.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Script-Regular-C5JkGWo-.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Script-Regular-D3wIWfF6.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Script-Regular-D5yQViql.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size1-Regular-C195tn64.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size1-Regular-Dbsnue_I.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size2-Regular-B7gKUWhC.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size2-Regular-oD1tc_U0.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size3-Regular-CTq5MqoE.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size3-Regular-DgpXs0kz.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size4-Regular-BF-4gkZK.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size4-Regular-DWFBv043.ttf","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Typewriter-Regular-C0xS9mPB.woff","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","releases/1.2.1-eb7dffe08d35/assets/KaTeX_Typewriter-Regular-D3Ib7_Hf.ttf","releases/1.2.1-eb7dffe08d35/assets/LobbyControls-BjjSXqQ2.js","releases/1.2.1-eb7dffe08d35/assets/SharedDocument-BB4aM40l.js","releases/1.2.1-eb7dffe08d35/assets/abnfDiagram-S7VZAUFO-39DNXiwp.js","releases/1.2.1-eb7dffe08d35/assets/architectureDiagram-YGSQEFNW-CGm8LJc0.js","releases/1.2.1-eb7dffe08d35/assets/blockDiagram-APKKGZFW-PV7jsRk7.js","releases/1.2.1-eb7dffe08d35/assets/bpmnIcons-APHXDYXF-ByGoYv9M.js","releases/1.2.1-eb7dffe08d35/assets/browser-DMN3_0Vc.js","releases/1.2.1-eb7dffe08d35/assets/c4Diagram-KJ2TOQU5-M3U4UXtn.js","releases/1.2.1-eb7dffe08d35/assets/chunk-2Q5K7J3B-79z4QkUW.js","releases/1.2.1-eb7dffe08d35/assets/chunk-5VM5RSS4-T3QJmqsO.js","releases/1.2.1-eb7dffe08d35/assets/chunk-HFQBQIA3-BgNL8SCe.js","releases/1.2.1-eb7dffe08d35/assets/chunk-JWPE2WC7-CA1YkgCg.js","releases/1.2.1-eb7dffe08d35/assets/chunk-KQLB2F66-D8Kcuwxr.js","releases/1.2.1-eb7dffe08d35/assets/chunk-KS47KZWR-BzJkPpWc.js","releases/1.2.1-eb7dffe08d35/assets/chunk-OY52VR5R-B-jMjFIq.js","releases/1.2.1-eb7dffe08d35/assets/chunk-TU62E6Q5-DldNM_O9.js","releases/1.2.1-eb7dffe08d35/assets/chunk-XXDRQBXY-BpRWVcRZ.js","releases/1.2.1-eb7dffe08d35/assets/classDiagram-v2-L25IHNXF-BQQPWCAs.js","releases/1.2.1-eb7dffe08d35/assets/cose-bilkent-JH36ORCC-DAKxM_hR.js","releases/1.2.1-eb7dffe08d35/assets/cynefin-EF2NZ3EQ-BBMz-FzX.js","releases/1.2.1-eb7dffe08d35/assets/cynefinDiagram-L36ESFBY-D6XV2kYR.js","releases/1.2.1-eb7dffe08d35/assets/cytoscape.esm-BHa1VTXv.js","releases/1.2.1-eb7dffe08d35/assets/d3-scale-4DPf7zan.js","releases/1.2.1-eb7dffe08d35/assets/dagre-SPEB5RXH-BxYQ2Fjs.js","releases/1.2.1-eb7dffe08d35/assets/diagram-3B7GL73J-CcwYBdqN.js","releases/1.2.1-eb7dffe08d35/assets/diagram-DNEMPZML-M8a904-3.js","releases/1.2.1-eb7dffe08d35/assets/diagram-L3MUGCDN-DzAlJjmQ.js","releases/1.2.1-eb7dffe08d35/assets/diagram-LA4NIPWU-138gMH_Y.js","releases/1.2.1-eb7dffe08d35/assets/diagram-MHCOC4E2-BihgtReV.js","releases/1.2.1-eb7dffe08d35/assets/diagram-XPFHEONP-CuchG0-j.js","releases/1.2.1-eb7dffe08d35/assets/ebnfDiagram-UZSYDL2S-vpGBq1ic.js","releases/1.2.1-eb7dffe08d35/assets/elk-XV6XMXQE-BxGFTPTD.js","releases/1.2.1-eb7dffe08d35/assets/erDiagram-EYBAPDEH-BdUcQhMJ.js","releases/1.2.1-eb7dffe08d35/assets/exportWord-CL8taoWI.js","releases/1.2.1-eb7dffe08d35/assets/flowDiagram-MALGAFMO-C8J0ljXD.js","releases/1.2.1-eb7dffe08d35/assets/ganttDiagram-23REXITY-Cq1p_ofo.js","releases/1.2.1-eb7dffe08d35/assets/gitGraphDiagram-STJD7YCW-hMeWpjF2.js","releases/1.2.1-eb7dffe08d35/assets/graph-D8UmR1vK.js","releases/1.2.1-eb7dffe08d35/assets/index-CfTgCt_A.js","releases/1.2.1-eb7dffe08d35/assets/index-xKt3ftKv.css","releases/1.2.1-eb7dffe08d35/assets/infoDiagram-KBXO4MBG-yOvwTxGj.js","releases/1.2.1-eb7dffe08d35/assets/ishikawaDiagram-M35NCXHK-CIpuD8E8.js","releases/1.2.1-eb7dffe08d35/assets/journeyDiagram-OPLOXDXO-B2TeOCHE.js","releases/1.2.1-eb7dffe08d35/assets/kanban-definition-BZKZHSQY-INvvgJTP.js","releases/1.2.1-eb7dffe08d35/assets/katex-DbHk1ER-.js","releases/1.2.1-eb7dffe08d35/assets/mermaid.core-SIdVKbmN.js","releases/1.2.1-eb7dffe08d35/assets/mindmap-definition-I2QAS2VK-BwSF6_Ri.js","releases/1.2.1-eb7dffe08d35/assets/pegDiagram-FD4XPPHP-Q2pyQMwk.js","releases/1.2.1-eb7dffe08d35/assets/pieDiagram-J4AKIIQI-DO2Ad5rd.js","releases/1.2.1-eb7dffe08d35/assets/quadrantDiagram-XTYBLID2-CJDDUnih.js","releases/1.2.1-eb7dffe08d35/assets/railroadDiagram-MRQ6NCDL-Q4nGjc0B.js","releases/1.2.1-eb7dffe08d35/assets/requirementDiagram-Y7LWUY3S-BbK9-MyB.js","releases/1.2.1-eb7dffe08d35/assets/sankeyDiagram-WGJFYUXA-DS5qKsgt.js","releases/1.2.1-eb7dffe08d35/assets/sequenceDiagram-5NDRBG5M-DKRxUQMy.js","releases/1.2.1-eb7dffe08d35/assets/sizeCapture-INFHLROL-CDgsO_cK.js","releases/1.2.1-eb7dffe08d35/assets/stateDiagram-v2-FJ4FJNEA-BQvCGFL3.js","releases/1.2.1-eb7dffe08d35/assets/swimlanes-UMQ2AFYF-BCbdq5pW.js","releases/1.2.1-eb7dffe08d35/assets/swimlanesDiagram-OMPLPG4O-BGes2i5W.js","releases/1.2.1-eb7dffe08d35/assets/timeline-definition-SEUHKTQE-CFbwOkOH.js","releases/1.2.1-eb7dffe08d35/assets/usecaseDiagram-AFA6YXN4-DIRUlEEA.js","releases/1.2.1-eb7dffe08d35/assets/vennDiagram-NNMJR3RB-DC9Xbo7b.js","releases/1.2.1-eb7dffe08d35/assets/wardleyDiagram-S7YFUSEH-BaxcKo03.js","releases/1.2.1-eb7dffe08d35/assets/xychartDiagram-GGNKY7IX-tOU5P7Iw.js"].map(localUrl));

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
  if (!shell) return fetch(request);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(request, { signal: controller.signal });
    if (response.ok) return response;
  } catch {
    // The last complete shell is still usable when the network is down.
  } finally {
    clearTimeout(timeout);
  }
  return shell;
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
