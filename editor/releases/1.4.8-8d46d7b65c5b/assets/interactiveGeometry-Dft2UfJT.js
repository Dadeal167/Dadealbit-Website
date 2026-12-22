import{b1 as ce}from"./index-CTUCUiRM.js";import"./editor-core-lQe94lko.js";import"./katex-vendor-DSDcEZsW.js";const U="img[data-handout-geometry]",Y=new WeakSet,M=640,w=360,j=/^#[0-9a-f]{6}$/i,$=new Map([["point",[0,0]],["midpoint",[2,2]],["segment",[2,2]],["line",[2,2]],["ray",[2,2]],["vector",[2,2]],["fixedSegment",[1,1]],["polygon",[3,80]],["polyline",[2,80]],["triangle",[3,3]],["rectangle",[2,2]],["circle",[2,2]],["radiusCircle",[1,1]],["circumcircle",[3,3]],["perpendicular",[2,2]],["parallel",[2,2]],["perpendicularBisector",[2,2]],["angleBisector",[3,3]],["text",[1,1]]]),x=(o,l)=>({x:o,y:l}),C=(o,l)=>x(o.x+l.x,o.y+l.y),P=(o,l)=>x(o.x-l.x,o.y-l.y),E=(o,l)=>x(o.x*l,o.y*l),T=o=>Math.hypot(o.x,o.y),O=(o,l)=>E(C(o,l),.5),W=o=>x(-o.y,o.x),B=o=>T(o)>1e-10?E(o,1/T(o)):null,I=o=>Number.isFinite(o)&&Math.abs(o)<=1e6;function _(o){if(typeof o!="string"||o.length>256*1024)return null;let l;try{l=JSON.parse(o)}catch{return null}if(l?.version!==1||!Array.isArray(l.objects)||l.objects.length>240)return null;const a=new Map;for(const e of l.objects){if(!e||!Number.isSafeInteger(e.id)||e.id<1||a.has(e.id)||e.hidden!==void 0&&typeof e.hidden!="boolean"||e.refs!==void 0&&(!Array.isArray(e.refs)||e.refs.length>80||e.refs.some(k=>!a.has(k))))return null;a.set(e.id,e)}const d=new Set;function f(e){if(!d.has(e)){d.add(e);for(const k of a.get(e).refs??[])f(k)}}for(const e of a.values())e.hidden||f(e.id);const c=[],t=new Map;for(const e of a.values()){if(!d.has(e.id))continue;const k=$.get(e.kind),m=e.refs??[];if(!k||m.length<k[0]||m.length>k[1])return null;const n=e.kind==="point",g=e.kind==="radiusCircle"||e.kind==="fixedSegment";if(n&&(!I(e.x)||!I(e.y))||g&&(!I(e.value)||e.value<=0))return null;const S=e.kind==="parallel"||e.kind==="perpendicular";if(m.some((A,b)=>{const v=t.get(A);return S&&b===1?!["linear","segment","line","ray","vector"].includes(v):v!=="point"}))return null;t.set(e.id,["fixedSegment","perpendicular","parallel","perpendicularBisector","angleBisector"].includes(e.kind)?"linear":e.kind==="midpoint"?"point":e.kind),c.push({id:e.id,kind:e.kind,refs:m,color:typeof e.color=="string"&&j.test(e.color)?e.color:"#245cb0",name:typeof e.name=="string"?e.name.slice(0,40):"",hidden:e.hidden===!0,label:e.label!==!1,...n?{x:e.x,y:e.y}:{},...g?{value:e.value}:{},...e.kind==="text"&&typeof e.text=="string"?{text:e.text.slice(0,90)}:{}})}if(!c.some(e=>e.kind==="point"&&!e.hidden))return null;const u=l.options;return{version:1,objects:c,options:{axesColor:typeof u?.axesColor=="string"&&j.test(u.axesColor)?u.axesColor:"#526a87",gridColor:typeof u?.gridColor=="string"&&j.test(u.gridColor)?u.gridColor:"#d3dfed",background:typeof u?.background=="string"&&j.test(u.background)?u.background:"#fcfdff",grid:u?.grid!=="off"&&u?.grid!==!1,axisX:u?.axisX!==!1,axisY:u?.axisY!==!1,labels:u?.labels!==!1}}}function F(o,l){const a=new Map;for(const d of o){const f=d.refs.map(n=>a.get(n));if(f.some(n=>!n))continue;const[c,t,u]=f.map(n=>n.position),e=n=>({position:n,type:"point"}),k=(n,g,S="line")=>({start:n,end:g,span:S,type:"line"});let m;switch(d.kind){case"point":m=e(l.get(d.id));break;case"midpoint":m=e(O(c,t));break;case"segment":case"line":case"ray":case"vector":m=k(c,t,d.kind);break;case"fixedSegment":m=k(c,C(c,x(d.value,0)),"segment");break;case"parallel":case"perpendicular":{const n=f[1],g=P(n.end,n.start),S=d.kind==="parallel"?g:W(g);m=k(c,C(c,S));break}case"perpendicularBisector":{const n=O(c,t);m=k(n,C(n,W(P(t,c))));break}case"angleBisector":{const n=B(P(c,t)),g=B(P(u,t));if(n&&g){const S=B(C(n,g))??W(n);m=k(t,C(t,S),"ray")}break}case"rectangle":m={type:"path",points:[c,x(t.x,c.y),t,x(c.x,t.y)],closed:!0};break;case"polygon":case"polyline":case"triangle":m={type:"path",points:f.map(n=>n.position),closed:d.kind!=="polyline"};break;case"circle":case"radiusCircle":m={type:"circle",center:c,radius:d.kind==="circle"?T(P(t,c)):d.value};break;case"circumcircle":{const n=P(t,c),g=P(u,c),S=2*(n.x*g.y-n.y*g.x);if(Math.abs(S)>1e-10){const A=n.x**2+n.y**2,b=g.x**2+g.y**2,v=x((A*g.y-b*n.y)/S,(n.x*b-g.x*A)/S),G=T(v);I(G)&&(m={type:"circle",center:C(c,v),radius:G})}break}case"text":m={type:"label",position:c,text:d.text};break}m&&a.set(d.id,m)}return a}function Q(o,l){const a=[];for(const m of o){const n=l.get(m.id);if(!(!n||m.hidden)&&(n.position&&a.push(n.position),n.type==="line"&&a.push(n.start,n.end),n.type==="path"&&a.push(...n.points),n.type==="circle")){const g=x(n.radius,n.radius);a.push(P(n.center,g),C(n.center,g))}}const d=a.map(({x:m})=>m),f=a.map(({y:m})=>m),c=Math.min(...d),t=Math.max(...d),u=Math.min(...f),e=Math.max(...f),k=Math.min(100,(M-112)/Math.max(t-c,1),(w-90)/Math.max(e-u,1));return{x:(c+t)/2,y:(u+e)/2,zoom:k}}function V(o,l){const a=d=>Number(d.toPrecision(5));return o+" ("+a(l.x)+", "+a(l.y)+")"}function Z(o){const l=_(o.dataset.handoutGeometry);if(!l)return;const{objects:a,options:d}=l,f=o.ownerDocument,c=f.createElement("canvas");c.width=M*2,c.height=w*2,c.setAttribute("aria-label",o.alt||"互动坐标图");const t=c.getContext("2d");if(!t)return;t.scale(2,2);const u=f.createElement("span");u.className="handout-geometry";const e=f.createElement("span");e.className="handout-geometry-surface";const k=f.createElement("span");k.className="handout-geometry-controls";const m=f.createElement("button");m.type="button",m.textContent="复位";const n=f.createElement("span");n.textContent="拖动自由点，或聚焦后用方向键移动。";const g=f.createElement("output");g.className="handout-geometry-status",k.append(n,m,g),e.append(c),u.append(e,k);const S=new Map(a.filter(({kind:r})=>r==="point").map(({id:r,x:p,y:s})=>[r,x(p,s)]));let A=new Map(S);const b=Q(a,F(a,A)),v=r=>x(M/2+(r.x-b.x)*b.zoom,w/2-(r.y-b.y)*b.zoom),G=r=>x(b.x+(r.x-M/2)/b.zoom,b.y-(r.y-w/2)/b.zoom),L=new Map,J=[...a.filter(({kind:r})=>r!=="point"&&r!=="midpoint"),...a.filter(({kind:r})=>r==="point"||r==="midpoint")];function N(r,p){t.beginPath(),t.moveTo(r.x,r.y),t.lineTo(p.x,p.y),t.stroke()}function K(){t.fillStyle=d.background,t.fillRect(0,0,M,w);const r=v(x(0,0));t.lineWidth=1;const p=10**Math.floor(Math.log10(50/b.zoom)),s=[1,2,5,10].find(i=>i*p*b.zoom>=42)??10,y=p*s*b.zoom;if(d.grid){t.strokeStyle=d.gridColor;for(let i=r.x%y;i<=M;i+=y)N(x(i,0),x(i,w));for(let i=r.y%y;i<=w;i+=y)N(x(0,i),x(M,i))}t.strokeStyle=d.axesColor,t.fillStyle=d.axesColor,d.axisX&&r.y>=0&&r.y<w&&(N(x(0,r.y),x(M,r.y)),t.fillText("x",M-14,Math.max(13,r.y-6))),d.axisY&&r.x>=0&&r.x<M&&(N(x(r.x,0),x(r.x,w)),t.fillText("y",Math.min(M-14,r.x+6),13))}function D(){t.font="13px system-ui, sans-serif",K();const r=F(a,A);for(const p of J){const s=r.get(p.id);if(!(p.hidden||!s)){if(t.strokeStyle=p.color,t.fillStyle=p.color,t.lineWidth=2,s.type==="point"){const y=v(s.position);t.beginPath(),t.arc(y.x,y.y,p.kind==="point"?5:3.5,0,Math.PI*2),t.fill(),d.labels&&p.label&&p.name&&t.fillText(p.name,y.x+8,y.y-8);const i=L.get(p.id);i&&(i.style.left=y.x/M*100+"%",i.style.top=y.y/w*100+"%",i.setAttribute("aria-label",V(i.dataset.pointName,s.position)))}else if(s.type==="line"){const y=P(s.end,s.start),i=B(y);if(!i)continue;const h=s.span==="line"?P(s.start,E(i,1600/b.zoom)):s.start,z=s.span==="line"||s.span==="ray"?C(s.start,E(i,1600/b.zoom)):s.end;if(N(v(h),v(z)),s.span==="vector"){const H=E(i,11/b.zoom),R=E(W(H),.45),X=v(z);N(X,v(C(P(z,H),R))),N(X,v(P(P(z,H),R)))}}else if(s.type==="path"){t.beginPath();const y=v(s.points[0]);t.moveTo(y.x,y.y);for(const i of s.points.slice(1)){const h=v(i);t.lineTo(h.x,h.y)}s.closed&&(t.closePath(),t.globalAlpha=.12,t.fill(),t.globalAlpha=1),t.stroke()}else if(s.type==="circle"){const y=v(s.center);t.beginPath(),t.arc(y.x,y.y,s.radius*b.zoom,0,Math.PI*2),t.stroke()}else if(s.text){const y=v(s.position);t.fillText(s.text,y.x+8,y.y-8)}}}}function q(r,p,s){const y=x(Math.max(12,Math.min(M-12,p)),Math.max(12,Math.min(w-12,s))),i=G(y);A.set(r,i),D(),g.value=V(L.get(r).dataset.pointName,i)}for(const r of a){let y=function(i){const h=e.getBoundingClientRect();return!h.width||!h.height?null:x((i.clientX-h.left)/h.width*M,(i.clientY-h.top)/h.height*w)};if(r.kind!=="point"||r.hidden)continue;const p=f.createElement("button");p.type="button",p.className="handout-geometry-point",p.dataset.pointName=r.name||"自由点 "+r.id,L.set(r.id,p),e.append(p);let s=null;p.addEventListener("pointerdown",i=>{const h=y(i);s!==null||i.button!==0||!h||(p.setPointerCapture(i.pointerId),s={id:i.pointerId,offset:P(v(A.get(r.id)),h)})}),p.addEventListener("pointermove",i=>{if(s?.id!==i.pointerId)return;const h=y(i);h&&q(r.id,h.x+s.offset.x,h.y+s.offset.y)}),p.addEventListener("lostpointercapture",()=>{s=null}),p.addEventListener("keydown",i=>{const h=i.shiftKey?20:4,z={ArrowDown:[0,h],ArrowLeft:[-h,0],ArrowRight:[h,0],ArrowUp:[0,-h]}[i.key];if(!z||!Array.isArray(z))return;i.preventDefault(),i.stopPropagation();const H=v(A.get(r.id));q(r.id,H.x+z[0],H.y+z[1])})}m.addEventListener("click",()=>{A=new Map(S),D(),g.value="已复位"}),D(),o.before(u),o.hidden=!0}function re(o){const l=[...o.querySelectorAll(U)];for(const a of l)Y.has(a)||(Y.add(a),Z(a))}const ee=`const geometrySelector = 'img[data-handout-geometry]'\r
const geometryInitialized = new WeakSet()\r
const geometryWidth = 640\r
const geometryHeight = 360\r
const geometryHex = /^#[0-9a-f]{6}$/i\r
const geometryTypes = new Map([\r
  ['point', [0, 0]], ['midpoint', [2, 2]], ['segment', [2, 2]], ['line', [2, 2]],\r
  ['ray', [2, 2]], ['vector', [2, 2]], ['fixedSegment', [1, 1]], ['polygon', [3, 80]],\r
  ['polyline', [2, 80]], ['triangle', [3, 3]], ['rectangle', [2, 2]], ['circle', [2, 2]],\r
  ['radiusCircle', [1, 1]], ['circumcircle', [3, 3]], ['perpendicular', [2, 2]], ['parallel', [2, 2]],\r
  ['perpendicularBisector', [2, 2]], ['angleBisector', [3, 3]], ['text', [1, 1]],\r
])\r
const geometryPoint = (x, y) => ({ x, y })\r
const geometryAdd = (a, b) => geometryPoint(a.x + b.x, a.y + b.y)\r
const geometrySubtract = (a, b) => geometryPoint(a.x - b.x, a.y - b.y)\r
const geometryScale = (a, factor) => geometryPoint(a.x * factor, a.y * factor)\r
const geometryLength = (a) => Math.hypot(a.x, a.y)\r
const geometryMiddle = (a, b) => geometryScale(geometryAdd(a, b), .5)\r
const geometryPerpendicular = (a) => geometryPoint(-a.y, a.x)\r
const geometryNormalized = (a) => geometryLength(a) > 1e-10 ? geometryScale(a, 1 / geometryLength(a)) : null\r
const geometryBounded = (value) => Number.isFinite(value) && Math.abs(value) <= 1_000_000\r
\r
/** Extract only declarative data needed by the offline renderer. */\r
export function handoutGeometryData(snapshot) {\r
  if (typeof snapshot !== 'string' || snapshot.length > 256 * 1024) return null\r
  let state\r
  try { state = JSON.parse(snapshot) } catch { return null }\r
  if (state?.version !== 1 || !Array.isArray(state.objects) || state.objects.length > 240) return null\r
  const original = new Map()\r
  for (const item of state.objects) {\r
    if (!item || !Number.isSafeInteger(item.id) || item.id < 1 || original.has(item.id)) return null\r
    if (item.hidden !== undefined && typeof item.hidden !== 'boolean') return null\r
    if (item.refs !== undefined && (!Array.isArray(item.refs) || item.refs.length > 80 ||\r
      item.refs.some((ref) => !original.has(ref)))) return null\r
    original.set(item.id, item)\r
  }\r
\r
  // A hidden object can still define a visible construction. Retain its full dependency chain.\r
  const required = new Set()\r
  function add(id) {\r
    if (required.has(id)) return\r
    required.add(id)\r
    for (const ref of original.get(id).refs ?? []) add(ref)\r
  }\r
  for (const item of original.values()) if (!item.hidden) add(item.id)\r
\r
  const objects = []\r
  const kinds = new Map()\r
  for (const item of original.values()) {\r
    if (!required.has(item.id)) continue\r
    const rule = geometryTypes.get(item.kind)\r
    const refs = item.refs ?? []\r
    if (!rule || refs.length < rule[0] || refs.length > rule[1]) return null\r
    const point = item.kind === 'point'\r
    const needsValue = item.kind === 'radiusCircle' || item.kind === 'fixedSegment'\r
    if (point && (!geometryBounded(item.x) || !geometryBounded(item.y))) return null\r
    if (needsValue && (!geometryBounded(item.value) || item.value <= 0)) return null\r
    const parallel = item.kind === 'parallel' || item.kind === 'perpendicular'\r
    if (refs.some((ref, index) => {\r
      const kind = kinds.get(ref)\r
      return parallel && index === 1\r
        ? !['linear', 'segment', 'line', 'ray', 'vector'].includes(kind)\r
        : kind !== 'point'\r
    })) return null\r
    kinds.set(item.id, ['fixedSegment', 'perpendicular', 'parallel', 'perpendicularBisector', 'angleBisector'].includes(item.kind)\r
      ? 'linear'\r
      : item.kind === 'midpoint' ? 'point' : item.kind)\r
    objects.push({\r
      id: item.id, kind: item.kind, refs,\r
      color: typeof item.color === 'string' && geometryHex.test(item.color) ? item.color : '#245cb0',\r
      name: typeof item.name === 'string' ? item.name.slice(0, 40) : '',\r
      hidden: item.hidden === true, label: item.label !== false,\r
      ...(point ? { x: item.x, y: item.y } : {}),\r
      ...(needsValue ? { value: item.value } : {}),\r
      ...(item.kind === 'text' && typeof item.text === 'string' ? { text: item.text.slice(0, 90) } : {}),\r
    })\r
  }\r
  if (!objects.some((item) => item.kind === 'point' && !item.hidden)) return null\r
  const options = state.options\r
  return {\r
    version: 1,\r
    objects,\r
    options: {\r
      axesColor: typeof options?.axesColor === 'string' && geometryHex.test(options.axesColor) ? options.axesColor : '#526a87',\r
      gridColor: typeof options?.gridColor === 'string' && geometryHex.test(options.gridColor) ? options.gridColor : '#d3dfed',\r
      background: typeof options?.background === 'string' && geometryHex.test(options.background) ? options.background : '#fcfdff',\r
      grid: options?.grid !== 'off' && options?.grid !== false,\r
      axisX: options?.axisX !== false, axisY: options?.axisY !== false, labels: options?.labels !== false,\r
    },\r
  }\r
}\r
\r
function handoutGeometryShapes(objects, locations) {\r
  const shapes = new Map()\r
  for (const item of objects) {\r
    const refs = item.refs.map((reference) => shapes.get(reference))\r
    if (refs.some((shape) => !shape)) continue\r
    const [a, b, c] = refs.map((shape) => shape.position)\r
    const point = (position) => ({ position, type: 'point' })\r
    const line = (start, end, span = 'line') => ({ start, end, span, type: 'line' })\r
    let result\r
    switch (item.kind) {\r
      case 'point': result = point(locations.get(item.id)); break\r
      case 'midpoint': result = point(geometryMiddle(a, b)); break\r
      case 'segment': case 'line': case 'ray': case 'vector': result = line(a, b, item.kind); break\r
      case 'fixedSegment': result = line(a, geometryAdd(a, geometryPoint(item.value, 0)), 'segment'); break\r
      case 'parallel': case 'perpendicular': {\r
        const reference = refs[1]\r
        const delta = geometrySubtract(reference.end, reference.start)\r
        const direction = item.kind === 'parallel' ? delta : geometryPerpendicular(delta)\r
        result = line(a, geometryAdd(a, direction))\r
        break\r
      }\r
      case 'perpendicularBisector': {\r
        const center = geometryMiddle(a, b)\r
        result = line(center, geometryAdd(center, geometryPerpendicular(geometrySubtract(b, a))))\r
        break\r
      }\r
      case 'angleBisector': {\r
        const first = geometryNormalized(geometrySubtract(a, b))\r
        const second = geometryNormalized(geometrySubtract(c, b))\r
        if (first && second) {\r
          const direction = geometryNormalized(geometryAdd(first, second)) ?? geometryPerpendicular(first)\r
          result = line(b, geometryAdd(b, direction), 'ray')\r
        }\r
        break\r
      }\r
      case 'rectangle':\r
        result = { type: 'path', points: [a, geometryPoint(b.x, a.y), b, geometryPoint(a.x, b.y)], closed: true }\r
        break\r
      case 'polygon': case 'polyline': case 'triangle':\r
        result = { type: 'path', points: refs.map((shape) => shape.position), closed: item.kind !== 'polyline' }\r
        break\r
      case 'circle': case 'radiusCircle':\r
        result = { type: 'circle', center: a, radius: item.kind === 'circle' ? geometryLength(geometrySubtract(b, a)) : item.value }\r
        break\r
      case 'circumcircle': {\r
        const u = geometrySubtract(b, a)\r
        const v = geometrySubtract(c, a)\r
        const determinant = 2 * (u.x * v.y - u.y * v.x)\r
        if (Math.abs(determinant) > 1e-10) {\r
          const lu = u.x ** 2 + u.y ** 2\r
          const lv = v.x ** 2 + v.y ** 2\r
          const relative = geometryPoint((lu * v.y - lv * u.y) / determinant, (u.x * lv - v.x * lu) / determinant)\r
          const radius = geometryLength(relative)\r
          if (geometryBounded(radius)) result = { type: 'circle', center: geometryAdd(a, relative), radius }\r
        }\r
        break\r
      }\r
      case 'text': result = { type: 'label', position: a, text: item.text }; break\r
    }\r
    if (result) shapes.set(item.id, result)\r
  }\r
  return shapes\r
}\r
\r
function handoutGeometryFrame(objects, shapes) {\r
  const points = []\r
  for (const item of objects) {\r
    const shape = shapes.get(item.id)\r
    if (!shape || item.hidden) continue\r
    if (shape.position) points.push(shape.position)\r
    if (shape.type === 'line') points.push(shape.start, shape.end)\r
    if (shape.type === 'path') points.push(...shape.points)\r
    if (shape.type === 'circle') {\r
      const edge = geometryPoint(shape.radius, shape.radius)\r
      points.push(geometrySubtract(shape.center, edge), geometryAdd(shape.center, edge))\r
    }\r
  }\r
  const xs = points.map(({ x }) => x)\r
  const ys = points.map(({ y }) => y)\r
  const left = Math.min(...xs), right = Math.max(...xs)\r
  const bottom = Math.min(...ys), top = Math.max(...ys)\r
  const zoom = Math.min(100, (geometryWidth - 112) / Math.max(right - left, 1), (geometryHeight - 90) / Math.max(top - bottom, 1))\r
  return { x: (left + right) / 2, y: (bottom + top) / 2, zoom }\r
}\r
\r
function geometryCaption(name, point) {\r
  const round = (number) => Number(number.toPrecision(5))\r
  return name + ' (' + round(point.x) + ', ' + round(point.y) + ')'\r
}\r
\r
function prepareHandoutGeometryImage(image) {\r
  const data = handoutGeometryData(image.dataset.handoutGeometry)\r
  if (!data) return\r
  const { objects, options } = data\r
  const doc = image.ownerDocument\r
  const canvas = doc.createElement('canvas')\r
  canvas.width = geometryWidth * 2\r
  canvas.height = geometryHeight * 2\r
  canvas.setAttribute('aria-label', image.alt || '互动坐标图')\r
  const ctx = canvas.getContext('2d')\r
  if (!ctx) return\r
  ctx.scale(2, 2)\r
  const figure = doc.createElement('span')\r
  figure.className = 'handout-geometry'\r
  const surface = doc.createElement('span')\r
  surface.className = 'handout-geometry-surface'\r
  const operation = doc.createElement('span')\r
  operation.className = 'handout-geometry-controls'\r
  const clear = doc.createElement('button')\r
  clear.type = 'button'\r
  clear.textContent = '复位'\r
  const instructions = doc.createElement('span')\r
  instructions.textContent = '拖动自由点，或聚焦后用方向键移动。'\r
  const status = doc.createElement('output')\r
  status.className = 'handout-geometry-status'\r
  operation.append(instructions, clear, status)\r
  surface.append(canvas)\r
  figure.append(surface, operation)\r
  const positions = new Map(objects.filter(({ kind }) => kind === 'point').map(({ id, x, y }) => [id, geometryPoint(x, y)]))\r
  let current = new Map(positions)\r
  const frame = handoutGeometryFrame(objects, handoutGeometryShapes(objects, current))\r
  const screen = (p) => geometryPoint(geometryWidth / 2 + (p.x - frame.x) * frame.zoom,\r
    geometryHeight / 2 - (p.y - frame.y) * frame.zoom)\r
  const world = (p) => geometryPoint(frame.x + (p.x - geometryWidth / 2) / frame.zoom,\r
    frame.y - (p.y - geometryHeight / 2) / frame.zoom)\r
  const controls = new Map()\r
  const paintOrder = [...objects.filter(({ kind }) => kind !== 'point' && kind !== 'midpoint'),\r
    ...objects.filter(({ kind }) => kind === 'point' || kind === 'midpoint')]\r
\r
  function stroke(a, b) {\r
    ctx.beginPath()\r
    ctx.moveTo(a.x, a.y)\r
    ctx.lineTo(b.x, b.y)\r
    ctx.stroke()\r
  }\r
\r
  function paintGrid() {\r
    ctx.fillStyle = options.background\r
    ctx.fillRect(0, 0, geometryWidth, geometryHeight)\r
    const origin = screen(geometryPoint(0, 0))\r
    ctx.lineWidth = 1\r
    const unit = 10 ** Math.floor(Math.log10(50 / frame.zoom))\r
    const scale = [1, 2, 5, 10].find((value) => value * unit * frame.zoom >= 42) ?? 10\r
    const step = unit * scale * frame.zoom\r
    if (options.grid) {\r
      ctx.strokeStyle = options.gridColor\r
      for (let x = origin.x % step; x <= geometryWidth; x += step) stroke(geometryPoint(x, 0), geometryPoint(x, geometryHeight))\r
      for (let y = origin.y % step; y <= geometryHeight; y += step) stroke(geometryPoint(0, y), geometryPoint(geometryWidth, y))\r
    }\r
    ctx.strokeStyle = options.axesColor\r
    ctx.fillStyle = options.axesColor\r
    if (options.axisX && origin.y >= 0 && origin.y < geometryHeight) {\r
      stroke(geometryPoint(0, origin.y), geometryPoint(geometryWidth, origin.y))\r
      ctx.fillText('x', geometryWidth - 14, Math.max(13, origin.y - 6))\r
    }\r
    if (options.axisY && origin.x >= 0 && origin.x < geometryWidth) {\r
      stroke(geometryPoint(origin.x, 0), geometryPoint(origin.x, geometryHeight))\r
      ctx.fillText('y', Math.min(geometryWidth - 14, origin.x + 6), 13)\r
    }\r
  }\r
\r
  function paint() {\r
    ctx.font = '13px system-ui, sans-serif'\r
    paintGrid()\r
    const shapes = handoutGeometryShapes(objects, current)\r
    for (const item of paintOrder) {\r
      const shape = shapes.get(item.id)\r
      if (item.hidden || !shape) continue\r
      ctx.strokeStyle = item.color\r
      ctx.fillStyle = item.color\r
      ctx.lineWidth = 2\r
      if (shape.type === 'point') {\r
        const at = screen(shape.position)\r
        ctx.beginPath()\r
        ctx.arc(at.x, at.y, item.kind === 'point' ? 5 : 3.5, 0, Math.PI * 2)\r
        ctx.fill()\r
        if (options.labels && item.label && item.name) ctx.fillText(item.name, at.x + 8, at.y - 8)\r
        const button = controls.get(item.id)\r
        if (button) {\r
          button.style.left = (at.x / geometryWidth * 100) + '%'\r
          button.style.top = (at.y / geometryHeight * 100) + '%'\r
          button.setAttribute('aria-label', geometryCaption(button.dataset.pointName, shape.position))\r
        }\r
      } else if (shape.type === 'line') {\r
        const delta = geometrySubtract(shape.end, shape.start)\r
        const direction = geometryNormalized(delta)\r
        if (!direction) continue\r
        const first = shape.span === 'line' ? geometrySubtract(shape.start, geometryScale(direction, 1600 / frame.zoom)) : shape.start\r
        const end = shape.span === 'line' || shape.span === 'ray'\r
          ? geometryAdd(shape.start, geometryScale(direction, 1600 / frame.zoom)) : shape.end\r
        stroke(screen(first), screen(end))\r
        if (shape.span === 'vector') {\r
          const wing = geometryScale(direction, 11 / frame.zoom)\r
          const side = geometryScale(geometryPerpendicular(wing), .45)\r
          const tip = screen(end)\r
          stroke(tip, screen(geometryAdd(geometrySubtract(end, wing), side)))\r
          stroke(tip, screen(geometrySubtract(geometrySubtract(end, wing), side)))\r
        }\r
      } else if (shape.type === 'path') {\r
        ctx.beginPath()\r
        const first = screen(shape.points[0])\r
        ctx.moveTo(first.x, first.y)\r
        for (const p of shape.points.slice(1)) {\r
          const at = screen(p)\r
          ctx.lineTo(at.x, at.y)\r
        }\r
        if (shape.closed) {\r
          ctx.closePath()\r
          ctx.globalAlpha = .12\r
          ctx.fill()\r
          ctx.globalAlpha = 1\r
        }\r
        ctx.stroke()\r
      } else if (shape.type === 'circle') {\r
        const center = screen(shape.center)\r
        ctx.beginPath()\r
        ctx.arc(center.x, center.y, shape.radius * frame.zoom, 0, Math.PI * 2)\r
        ctx.stroke()\r
      } else if (shape.text) {\r
        const at = screen(shape.position)\r
        ctx.fillText(shape.text, at.x + 8, at.y - 8)\r
      }\r
    }\r
  }\r
\r
  function move(id, x, y) {\r
    const clamped = geometryPoint(Math.max(12, Math.min(geometryWidth - 12, x)),\r
      Math.max(12, Math.min(geometryHeight - 12, y)))\r
    const at = world(clamped)\r
    current.set(id, at)\r
    paint()\r
    status.value = geometryCaption(controls.get(id).dataset.pointName, at)\r
  }\r
\r
  for (const item of objects) {\r
    if (item.kind !== 'point' || item.hidden) continue\r
    const button = doc.createElement('button')\r
    button.type = 'button'\r
    button.className = 'handout-geometry-point'\r
    button.dataset.pointName = item.name || '自由点 ' + item.id\r
    controls.set(item.id, button)\r
    surface.append(button)\r
    let active = null\r
    function relativePointer(event) {\r
      const bounds = surface.getBoundingClientRect()\r
      if (!bounds.width || !bounds.height) return null\r
      return geometryPoint((event.clientX - bounds.left) / bounds.width * geometryWidth,\r
        (event.clientY - bounds.top) / bounds.height * geometryHeight)\r
    }\r
    button.addEventListener('pointerdown', (event) => {\r
      const pointer = relativePointer(event)\r
      if (active !== null || event.button !== 0 || !pointer) return\r
      button.setPointerCapture(event.pointerId)\r
      active = { id: event.pointerId, offset: geometrySubtract(screen(current.get(item.id)), pointer) }\r
    })\r
    button.addEventListener('pointermove', (event) => {\r
      if (active?.id !== event.pointerId) return\r
      const pointer = relativePointer(event)\r
      if (pointer) move(item.id, pointer.x + active.offset.x, pointer.y + active.offset.y)\r
    })\r
    button.addEventListener('lostpointercapture', () => { active = null })\r
    button.addEventListener('keydown', (event) => {\r
      const step = event.shiftKey ? 20 : 4\r
      const delta = { ArrowDown: [0, step], ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step] }[event.key]\r
      if (!delta || !Array.isArray(delta)) return\r
      event.preventDefault()\r
      event.stopPropagation()\r
      const point = screen(current.get(item.id))\r
      move(item.id, point.x + delta[0], point.y + delta[1])\r
    })\r
  }\r
  clear.addEventListener('click', () => {\r
    current = new Map(positions)\r
    paint()\r
    status.value = '已复位'\r
  })\r
  paint()\r
  image.before(figure)\r
  image.hidden = true\r
}\r
\r
export function initializeHandoutGeometry(root) {\r
  const images = [...root.querySelectorAll(geometrySelector)]\r
  for (const image of images) {\r
    if (geometryInitialized.has(image)) continue\r
    geometryInitialized.add(image)\r
    prepareHandoutGeometryImage(image)\r
  }\r
}\r
`,oe=`
;(() => {
`+ee.replace(/\bexport (?=function (?:handoutGeometryData|initializeHandoutGeometry)\b)/g,"")+`
initializeHandoutGeometry(document)
})()`;function ie(o,l){const a=[...o.querySelectorAll("img")];let d=0;l.descendants(f=>{if(f.type.name!=="image")return!0;const c=a[d++],t=f.attrs.plotState;if(c?.getAttribute("src")!==f.attrs.src||typeof t!="string"||!t)return!1;const u=_(t);return u&&c.setAttribute("data-handout-geometry",JSON.stringify(u)),!1})}export{re as initializeHandoutGeometry,ce as interactiveGeometryCss,oe as interactiveGeometryScript,ie as markHandoutGeometryImages};
