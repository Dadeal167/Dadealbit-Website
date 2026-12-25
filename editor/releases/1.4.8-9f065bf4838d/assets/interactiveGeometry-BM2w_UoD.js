import{b1 as ce}from"./index-BRkJGYNR.js";import"./editor-core-lQe94lko.js";import"./katex-vendor-DSDcEZsW.js";const U="img[data-handout-geometry]",Y=new WeakSet,M=640,w=360,j=/^#[0-9a-f]{6}$/i,$=new Map([["point",[0,0]],["midpoint",[2,2]],["segment",[2,2]],["line",[2,2]],["ray",[2,2]],["vector",[2,2]],["fixedSegment",[1,1]],["polygon",[3,80]],["polyline",[2,80]],["triangle",[3,3]],["rectangle",[2,2]],["circle",[2,2]],["radiusCircle",[1,1]],["circumcircle",[3,3]],["perpendicular",[2,2]],["parallel",[2,2]],["perpendicularBisector",[2,2]],["angleBisector",[3,3]],["text",[1,1]]]),x=(i,l)=>({x:i,y:l}),C=(i,l)=>x(i.x+l.x,i.y+l.y),P=(i,l)=>x(i.x-l.x,i.y-l.y),E=(i,l)=>x(i.x*l,i.y*l),T=i=>Math.hypot(i.x,i.y),O=(i,l)=>E(C(i,l),.5),W=i=>x(-i.y,i.x),B=i=>T(i)>1e-10?E(i,1/T(i)):null,I=i=>Number.isFinite(i)&&Math.abs(i)<=1e6;function _(i){if(typeof i!="string"||i.length>256*1024)return null;let l;try{l=JSON.parse(i)}catch{return null}if(l?.version!==1||!Array.isArray(l.objects)||l.objects.length>240)return null;const a=new Map;for(const e of l.objects){if(!e||!Number.isSafeInteger(e.id)||e.id<1||a.has(e.id)||e.hidden!==void 0&&typeof e.hidden!="boolean"||e.refs!==void 0&&(!Array.isArray(e.refs)||e.refs.length>80||e.refs.some(k=>!a.has(k))))return null;a.set(e.id,e)}const d=new Set;function f(e){if(!d.has(e)){d.add(e);for(const k of a.get(e).refs??[])f(k)}}for(const e of a.values())e.hidden||f(e.id);const c=[],t=new Map;for(const e of a.values()){if(!d.has(e.id))continue;const k=$.get(e.kind),m=e.refs??[];if(!k||m.length<k[0]||m.length>k[1])return null;const n=e.kind==="point",g=e.kind==="radiusCircle"||e.kind==="fixedSegment";if(n&&(!I(e.x)||!I(e.y))||g&&(!I(e.value)||e.value<=0))return null;const S=e.kind==="parallel"||e.kind==="perpendicular";if(m.some((A,b)=>{const v=t.get(A);return S&&b===1?!["linear","segment","line","ray","vector"].includes(v):v!=="point"}))return null;t.set(e.id,["fixedSegment","perpendicular","parallel","perpendicularBisector","angleBisector"].includes(e.kind)?"linear":e.kind==="midpoint"?"point":e.kind),c.push({id:e.id,kind:e.kind,refs:m,color:typeof e.color=="string"&&j.test(e.color)?e.color:"#245cb0",name:typeof e.name=="string"?e.name.slice(0,40):"",hidden:e.hidden===!0,label:e.label!==!1,...n?{x:e.x,y:e.y}:{},...g?{value:e.value}:{},...e.kind==="text"&&typeof e.text=="string"?{text:e.text.slice(0,90)}:{}})}if(!c.some(e=>e.kind==="point"&&!e.hidden))return null;const u=l.options;return{version:1,objects:c,options:{axesColor:typeof u?.axesColor=="string"&&j.test(u.axesColor)?u.axesColor:"#526a87",gridColor:typeof u?.gridColor=="string"&&j.test(u.gridColor)?u.gridColor:"#d3dfed",background:typeof u?.background=="string"&&j.test(u.background)?u.background:"#fcfdff",grid:u?.grid!=="off"&&u?.grid!==!1,axisX:u?.axisX!==!1,axisY:u?.axisY!==!1,labels:u?.labels!==!1}}}function F(i,l){const a=new Map;for(const d of i){const f=d.refs.map(n=>a.get(n));if(f.some(n=>!n))continue;const[c,t,u]=f.map(n=>n.position),e=n=>({position:n,type:"point"}),k=(n,g,S="line")=>({start:n,end:g,span:S,type:"line"});let m;switch(d.kind){case"point":m=e(l.get(d.id));break;case"midpoint":m=e(O(c,t));break;case"segment":case"line":case"ray":case"vector":m=k(c,t,d.kind);break;case"fixedSegment":m=k(c,C(c,x(d.value,0)),"segment");break;case"parallel":case"perpendicular":{const n=f[1],g=P(n.end,n.start),S=d.kind==="parallel"?g:W(g);m=k(c,C(c,S));break}case"perpendicularBisector":{const n=O(c,t);m=k(n,C(n,W(P(t,c))));break}case"angleBisector":{const n=B(P(c,t)),g=B(P(u,t));if(n&&g){const S=B(C(n,g))??W(n);m=k(t,C(t,S),"ray")}break}case"rectangle":m={type:"path",points:[c,x(t.x,c.y),t,x(c.x,t.y)],closed:!0};break;case"polygon":case"polyline":case"triangle":m={type:"path",points:f.map(n=>n.position),closed:d.kind!=="polyline"};break;case"circle":case"radiusCircle":m={type:"circle",center:c,radius:d.kind==="circle"?T(P(t,c)):d.value};break;case"circumcircle":{const n=P(t,c),g=P(u,c),S=2*(n.x*g.y-n.y*g.x);if(Math.abs(S)>1e-10){const A=n.x**2+n.y**2,b=g.x**2+g.y**2,v=x((A*g.y-b*n.y)/S,(n.x*b-g.x*A)/S),G=T(v);I(G)&&(m={type:"circle",center:C(c,v),radius:G})}break}case"text":m={type:"label",position:c,text:d.text};break}m&&a.set(d.id,m)}return a}function Q(i,l){const a=[];for(const m of i){const n=l.get(m.id);if(!(!n||m.hidden)&&(n.position&&a.push(n.position),n.type==="line"&&a.push(n.start,n.end),n.type==="path"&&a.push(...n.points),n.type==="circle")){const g=x(n.radius,n.radius);a.push(P(n.center,g),C(n.center,g))}}const d=a.map(({x:m})=>m),f=a.map(({y:m})=>m),c=Math.min(...d),t=Math.max(...d),u=Math.min(...f),e=Math.max(...f),k=Math.min(100,(M-112)/Math.max(t-c,1),(w-90)/Math.max(e-u,1));return{x:(c+t)/2,y:(u+e)/2,zoom:k}}function V(i,l){const a=d=>Number(d.toPrecision(5));return i+" ("+a(l.x)+", "+a(l.y)+")"}function Z(i){const l=_(i.dataset.handoutGeometry);if(!l)return;const{objects:a,options:d}=l,f=i.ownerDocument,c=f.createElement("canvas");c.width=M*2,c.height=w*2,c.setAttribute("aria-label",i.alt||"互动坐标图");const t=c.getContext("2d");if(!t)return;t.scale(2,2);const u=f.createElement("span");u.className="handout-geometry";const e=f.createElement("span");e.className="handout-geometry-surface";const k=f.createElement("span");k.className="handout-geometry-controls";const m=f.createElement("button");m.type="button",m.textContent="复位";const n=f.createElement("span");n.textContent="拖动自由点，或聚焦后用方向键移动。";const g=f.createElement("output");g.className="handout-geometry-status",k.append(n,m,g),e.append(c),u.append(e,k);const S=new Map(a.filter(({kind:o})=>o==="point").map(({id:o,x:p,y:s})=>[o,x(p,s)]));let A=new Map(S);const b=Q(a,F(a,A)),v=o=>x(M/2+(o.x-b.x)*b.zoom,w/2-(o.y-b.y)*b.zoom),G=o=>x(b.x+(o.x-M/2)/b.zoom,b.y-(o.y-w/2)/b.zoom),L=new Map,J=[...a.filter(({kind:o})=>o!=="point"&&o!=="midpoint"),...a.filter(({kind:o})=>o==="point"||o==="midpoint")];function N(o,p){t.beginPath(),t.moveTo(o.x,o.y),t.lineTo(p.x,p.y),t.stroke()}function K(){t.fillStyle=d.background,t.fillRect(0,0,M,w);const o=v(x(0,0));t.lineWidth=1;const p=10**Math.floor(Math.log10(50/b.zoom)),s=[1,2,5,10].find(r=>r*p*b.zoom>=42)??10,y=p*s*b.zoom;if(d.grid){t.strokeStyle=d.gridColor;for(let r=o.x%y;r<=M;r+=y)N(x(r,0),x(r,w));for(let r=o.y%y;r<=w;r+=y)N(x(0,r),x(M,r))}t.strokeStyle=d.axesColor,t.fillStyle=d.axesColor,d.axisX&&o.y>=0&&o.y<w&&(N(x(0,o.y),x(M,o.y)),t.fillText("x",M-14,Math.max(13,o.y-6))),d.axisY&&o.x>=0&&o.x<M&&(N(x(o.x,0),x(o.x,w)),t.fillText("y",Math.min(M-14,o.x+6),13))}function D(){t.font="13px system-ui, sans-serif",K();const o=F(a,A);for(const p of J){const s=o.get(p.id);if(!(p.hidden||!s)){if(t.strokeStyle=p.color,t.fillStyle=p.color,t.lineWidth=2,s.type==="point"){const y=v(s.position);t.beginPath(),t.arc(y.x,y.y,p.kind==="point"?5:3.5,0,Math.PI*2),t.fill(),d.labels&&p.label&&p.name&&t.fillText(p.name,y.x+8,y.y-8);const r=L.get(p.id);r&&(r.style.left=y.x/M*100+"%",r.style.top=y.y/w*100+"%",r.setAttribute("aria-label",V(r.dataset.pointName,s.position)))}else if(s.type==="line"){const y=P(s.end,s.start),r=B(y);if(!r)continue;const h=s.span==="line"?P(s.start,E(r,1600/b.zoom)):s.start,z=s.span==="line"||s.span==="ray"?C(s.start,E(r,1600/b.zoom)):s.end;if(N(v(h),v(z)),s.span==="vector"){const H=E(r,11/b.zoom),R=E(W(H),.45),X=v(z);N(X,v(C(P(z,H),R))),N(X,v(P(P(z,H),R)))}}else if(s.type==="path"){t.beginPath();const y=v(s.points[0]);t.moveTo(y.x,y.y);for(const r of s.points.slice(1)){const h=v(r);t.lineTo(h.x,h.y)}s.closed&&(t.closePath(),t.globalAlpha=.12,t.fill(),t.globalAlpha=1),t.stroke()}else if(s.type==="circle"){const y=v(s.center);t.beginPath(),t.arc(y.x,y.y,s.radius*b.zoom,0,Math.PI*2),t.stroke()}else if(s.text){const y=v(s.position);t.fillText(s.text,y.x+8,y.y-8)}}}}function q(o,p,s){const y=x(Math.max(12,Math.min(M-12,p)),Math.max(12,Math.min(w-12,s))),r=G(y);A.set(o,r),D(),g.value=V(L.get(o).dataset.pointName,r)}for(const o of a){let y=function(r){const h=e.getBoundingClientRect();return!h.width||!h.height?null:x((r.clientX-h.left)/h.width*M,(r.clientY-h.top)/h.height*w)};if(o.kind!=="point"||o.hidden)continue;const p=f.createElement("button");p.type="button",p.className="handout-geometry-point",p.dataset.pointName=o.name||"自由点 "+o.id,L.set(o.id,p),e.append(p);let s=null;p.addEventListener("pointerdown",r=>{const h=y(r);s!==null||r.button!==0||!h||(p.setPointerCapture(r.pointerId),s={id:r.pointerId,offset:P(v(A.get(o.id)),h)})}),p.addEventListener("pointermove",r=>{if(s?.id!==r.pointerId)return;const h=y(r);h&&q(o.id,h.x+s.offset.x,h.y+s.offset.y)}),p.addEventListener("lostpointercapture",()=>{s=null}),p.addEventListener("keydown",r=>{const h=r.shiftKey?20:4,z={ArrowDown:[0,h],ArrowLeft:[-h,0],ArrowRight:[h,0],ArrowUp:[0,-h]}[r.key];if(!z||!Array.isArray(z))return;r.preventDefault(),r.stopPropagation();const H=v(A.get(o.id));q(o.id,H.x+z[0],H.y+z[1])})}m.addEventListener("click",()=>{A=new Map(S),D(),g.value="已复位"}),D(),i.before(u),i.hidden=!0}function oe(i){const l=[...i.querySelectorAll(U)];for(const a of l)Y.has(a)||(Y.add(a),Z(a))}const ee=`const geometrySelector = 'img[data-handout-geometry]'
const geometryInitialized = new WeakSet()
const geometryWidth = 640
const geometryHeight = 360
const geometryHex = /^#[0-9a-f]{6}$/i
const geometryTypes = new Map([
  ['point', [0, 0]], ['midpoint', [2, 2]], ['segment', [2, 2]], ['line', [2, 2]],
  ['ray', [2, 2]], ['vector', [2, 2]], ['fixedSegment', [1, 1]], ['polygon', [3, 80]],
  ['polyline', [2, 80]], ['triangle', [3, 3]], ['rectangle', [2, 2]], ['circle', [2, 2]],
  ['radiusCircle', [1, 1]], ['circumcircle', [3, 3]], ['perpendicular', [2, 2]], ['parallel', [2, 2]],
  ['perpendicularBisector', [2, 2]], ['angleBisector', [3, 3]], ['text', [1, 1]],
])
const geometryPoint = (x, y) => ({ x, y })
const geometryAdd = (a, b) => geometryPoint(a.x + b.x, a.y + b.y)
const geometrySubtract = (a, b) => geometryPoint(a.x - b.x, a.y - b.y)
const geometryScale = (a, factor) => geometryPoint(a.x * factor, a.y * factor)
const geometryLength = (a) => Math.hypot(a.x, a.y)
const geometryMiddle = (a, b) => geometryScale(geometryAdd(a, b), .5)
const geometryPerpendicular = (a) => geometryPoint(-a.y, a.x)
const geometryNormalized = (a) => geometryLength(a) > 1e-10 ? geometryScale(a, 1 / geometryLength(a)) : null
const geometryBounded = (value) => Number.isFinite(value) && Math.abs(value) <= 1_000_000

/** Extract only declarative data needed by the offline renderer. */
export function handoutGeometryData(snapshot) {
  if (typeof snapshot !== 'string' || snapshot.length > 256 * 1024) return null
  let state
  try { state = JSON.parse(snapshot) } catch { return null }
  if (state?.version !== 1 || !Array.isArray(state.objects) || state.objects.length > 240) return null
  const original = new Map()
  for (const item of state.objects) {
    if (!item || !Number.isSafeInteger(item.id) || item.id < 1 || original.has(item.id)) return null
    if (item.hidden !== undefined && typeof item.hidden !== 'boolean') return null
    if (item.refs !== undefined && (!Array.isArray(item.refs) || item.refs.length > 80 ||
      item.refs.some((ref) => !original.has(ref)))) return null
    original.set(item.id, item)
  }

  // A hidden object can still define a visible construction. Retain its full dependency chain.
  const required = new Set()
  function add(id) {
    if (required.has(id)) return
    required.add(id)
    for (const ref of original.get(id).refs ?? []) add(ref)
  }
  for (const item of original.values()) if (!item.hidden) add(item.id)

  const objects = []
  const kinds = new Map()
  for (const item of original.values()) {
    if (!required.has(item.id)) continue
    const rule = geometryTypes.get(item.kind)
    const refs = item.refs ?? []
    if (!rule || refs.length < rule[0] || refs.length > rule[1]) return null
    const point = item.kind === 'point'
    const needsValue = item.kind === 'radiusCircle' || item.kind === 'fixedSegment'
    if (point && (!geometryBounded(item.x) || !geometryBounded(item.y))) return null
    if (needsValue && (!geometryBounded(item.value) || item.value <= 0)) return null
    const parallel = item.kind === 'parallel' || item.kind === 'perpendicular'
    if (refs.some((ref, index) => {
      const kind = kinds.get(ref)
      return parallel && index === 1
        ? !['linear', 'segment', 'line', 'ray', 'vector'].includes(kind)
        : kind !== 'point'
    })) return null
    kinds.set(item.id, ['fixedSegment', 'perpendicular', 'parallel', 'perpendicularBisector', 'angleBisector'].includes(item.kind)
      ? 'linear'
      : item.kind === 'midpoint' ? 'point' : item.kind)
    objects.push({
      id: item.id, kind: item.kind, refs,
      color: typeof item.color === 'string' && geometryHex.test(item.color) ? item.color : '#245cb0',
      name: typeof item.name === 'string' ? item.name.slice(0, 40) : '',
      hidden: item.hidden === true, label: item.label !== false,
      ...(point ? { x: item.x, y: item.y } : {}),
      ...(needsValue ? { value: item.value } : {}),
      ...(item.kind === 'text' && typeof item.text === 'string' ? { text: item.text.slice(0, 90) } : {}),
    })
  }
  if (!objects.some((item) => item.kind === 'point' && !item.hidden)) return null
  const options = state.options
  return {
    version: 1,
    objects,
    options: {
      axesColor: typeof options?.axesColor === 'string' && geometryHex.test(options.axesColor) ? options.axesColor : '#526a87',
      gridColor: typeof options?.gridColor === 'string' && geometryHex.test(options.gridColor) ? options.gridColor : '#d3dfed',
      background: typeof options?.background === 'string' && geometryHex.test(options.background) ? options.background : '#fcfdff',
      grid: options?.grid !== 'off' && options?.grid !== false,
      axisX: options?.axisX !== false, axisY: options?.axisY !== false, labels: options?.labels !== false,
    },
  }
}

function handoutGeometryShapes(objects, locations) {
  const shapes = new Map()
  for (const item of objects) {
    const refs = item.refs.map((reference) => shapes.get(reference))
    if (refs.some((shape) => !shape)) continue
    const [a, b, c] = refs.map((shape) => shape.position)
    const point = (position) => ({ position, type: 'point' })
    const line = (start, end, span = 'line') => ({ start, end, span, type: 'line' })
    let result
    switch (item.kind) {
      case 'point': result = point(locations.get(item.id)); break
      case 'midpoint': result = point(geometryMiddle(a, b)); break
      case 'segment': case 'line': case 'ray': case 'vector': result = line(a, b, item.kind); break
      case 'fixedSegment': result = line(a, geometryAdd(a, geometryPoint(item.value, 0)), 'segment'); break
      case 'parallel': case 'perpendicular': {
        const reference = refs[1]
        const delta = geometrySubtract(reference.end, reference.start)
        const direction = item.kind === 'parallel' ? delta : geometryPerpendicular(delta)
        result = line(a, geometryAdd(a, direction))
        break
      }
      case 'perpendicularBisector': {
        const center = geometryMiddle(a, b)
        result = line(center, geometryAdd(center, geometryPerpendicular(geometrySubtract(b, a))))
        break
      }
      case 'angleBisector': {
        const first = geometryNormalized(geometrySubtract(a, b))
        const second = geometryNormalized(geometrySubtract(c, b))
        if (first && second) {
          const direction = geometryNormalized(geometryAdd(first, second)) ?? geometryPerpendicular(first)
          result = line(b, geometryAdd(b, direction), 'ray')
        }
        break
      }
      case 'rectangle':
        result = { type: 'path', points: [a, geometryPoint(b.x, a.y), b, geometryPoint(a.x, b.y)], closed: true }
        break
      case 'polygon': case 'polyline': case 'triangle':
        result = { type: 'path', points: refs.map((shape) => shape.position), closed: item.kind !== 'polyline' }
        break
      case 'circle': case 'radiusCircle':
        result = { type: 'circle', center: a, radius: item.kind === 'circle' ? geometryLength(geometrySubtract(b, a)) : item.value }
        break
      case 'circumcircle': {
        const u = geometrySubtract(b, a)
        const v = geometrySubtract(c, a)
        const determinant = 2 * (u.x * v.y - u.y * v.x)
        if (Math.abs(determinant) > 1e-10) {
          const lu = u.x ** 2 + u.y ** 2
          const lv = v.x ** 2 + v.y ** 2
          const relative = geometryPoint((lu * v.y - lv * u.y) / determinant, (u.x * lv - v.x * lu) / determinant)
          const radius = geometryLength(relative)
          if (geometryBounded(radius)) result = { type: 'circle', center: geometryAdd(a, relative), radius }
        }
        break
      }
      case 'text': result = { type: 'label', position: a, text: item.text }; break
    }
    if (result) shapes.set(item.id, result)
  }
  return shapes
}

function handoutGeometryFrame(objects, shapes) {
  const points = []
  for (const item of objects) {
    const shape = shapes.get(item.id)
    if (!shape || item.hidden) continue
    if (shape.position) points.push(shape.position)
    if (shape.type === 'line') points.push(shape.start, shape.end)
    if (shape.type === 'path') points.push(...shape.points)
    if (shape.type === 'circle') {
      const edge = geometryPoint(shape.radius, shape.radius)
      points.push(geometrySubtract(shape.center, edge), geometryAdd(shape.center, edge))
    }
  }
  const xs = points.map(({ x }) => x)
  const ys = points.map(({ y }) => y)
  const left = Math.min(...xs), right = Math.max(...xs)
  const bottom = Math.min(...ys), top = Math.max(...ys)
  const zoom = Math.min(100, (geometryWidth - 112) / Math.max(right - left, 1), (geometryHeight - 90) / Math.max(top - bottom, 1))
  return { x: (left + right) / 2, y: (bottom + top) / 2, zoom }
}

function geometryCaption(name, point) {
  const round = (number) => Number(number.toPrecision(5))
  return name + ' (' + round(point.x) + ', ' + round(point.y) + ')'
}

function prepareHandoutGeometryImage(image) {
  const data = handoutGeometryData(image.dataset.handoutGeometry)
  if (!data) return
  const { objects, options } = data
  const doc = image.ownerDocument
  const canvas = doc.createElement('canvas')
  canvas.width = geometryWidth * 2
  canvas.height = geometryHeight * 2
  canvas.setAttribute('aria-label', image.alt || '互动坐标图')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(2, 2)
  const figure = doc.createElement('span')
  figure.className = 'handout-geometry'
  const surface = doc.createElement('span')
  surface.className = 'handout-geometry-surface'
  const operation = doc.createElement('span')
  operation.className = 'handout-geometry-controls'
  const clear = doc.createElement('button')
  clear.type = 'button'
  clear.textContent = '复位'
  const instructions = doc.createElement('span')
  instructions.textContent = '拖动自由点，或聚焦后用方向键移动。'
  const status = doc.createElement('output')
  status.className = 'handout-geometry-status'
  operation.append(instructions, clear, status)
  surface.append(canvas)
  figure.append(surface, operation)
  const positions = new Map(objects.filter(({ kind }) => kind === 'point').map(({ id, x, y }) => [id, geometryPoint(x, y)]))
  let current = new Map(positions)
  const frame = handoutGeometryFrame(objects, handoutGeometryShapes(objects, current))
  const screen = (p) => geometryPoint(geometryWidth / 2 + (p.x - frame.x) * frame.zoom,
    geometryHeight / 2 - (p.y - frame.y) * frame.zoom)
  const world = (p) => geometryPoint(frame.x + (p.x - geometryWidth / 2) / frame.zoom,
    frame.y - (p.y - geometryHeight / 2) / frame.zoom)
  const controls = new Map()
  const paintOrder = [...objects.filter(({ kind }) => kind !== 'point' && kind !== 'midpoint'),
    ...objects.filter(({ kind }) => kind === 'point' || kind === 'midpoint')]

  function stroke(a, b) {
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }

  function paintGrid() {
    ctx.fillStyle = options.background
    ctx.fillRect(0, 0, geometryWidth, geometryHeight)
    const origin = screen(geometryPoint(0, 0))
    ctx.lineWidth = 1
    const unit = 10 ** Math.floor(Math.log10(50 / frame.zoom))
    const scale = [1, 2, 5, 10].find((value) => value * unit * frame.zoom >= 42) ?? 10
    const step = unit * scale * frame.zoom
    if (options.grid) {
      ctx.strokeStyle = options.gridColor
      for (let x = origin.x % step; x <= geometryWidth; x += step) stroke(geometryPoint(x, 0), geometryPoint(x, geometryHeight))
      for (let y = origin.y % step; y <= geometryHeight; y += step) stroke(geometryPoint(0, y), geometryPoint(geometryWidth, y))
    }
    ctx.strokeStyle = options.axesColor
    ctx.fillStyle = options.axesColor
    if (options.axisX && origin.y >= 0 && origin.y < geometryHeight) {
      stroke(geometryPoint(0, origin.y), geometryPoint(geometryWidth, origin.y))
      ctx.fillText('x', geometryWidth - 14, Math.max(13, origin.y - 6))
    }
    if (options.axisY && origin.x >= 0 && origin.x < geometryWidth) {
      stroke(geometryPoint(origin.x, 0), geometryPoint(origin.x, geometryHeight))
      ctx.fillText('y', Math.min(geometryWidth - 14, origin.x + 6), 13)
    }
  }

  function paint() {
    ctx.font = '13px system-ui, sans-serif'
    paintGrid()
    const shapes = handoutGeometryShapes(objects, current)
    for (const item of paintOrder) {
      const shape = shapes.get(item.id)
      if (item.hidden || !shape) continue
      ctx.strokeStyle = item.color
      ctx.fillStyle = item.color
      ctx.lineWidth = 2
      if (shape.type === 'point') {
        const at = screen(shape.position)
        ctx.beginPath()
        ctx.arc(at.x, at.y, item.kind === 'point' ? 5 : 3.5, 0, Math.PI * 2)
        ctx.fill()
        if (options.labels && item.label && item.name) ctx.fillText(item.name, at.x + 8, at.y - 8)
        const button = controls.get(item.id)
        if (button) {
          button.style.left = (at.x / geometryWidth * 100) + '%'
          button.style.top = (at.y / geometryHeight * 100) + '%'
          button.setAttribute('aria-label', geometryCaption(button.dataset.pointName, shape.position))
        }
      } else if (shape.type === 'line') {
        const delta = geometrySubtract(shape.end, shape.start)
        const direction = geometryNormalized(delta)
        if (!direction) continue
        const first = shape.span === 'line' ? geometrySubtract(shape.start, geometryScale(direction, 1600 / frame.zoom)) : shape.start
        const end = shape.span === 'line' || shape.span === 'ray'
          ? geometryAdd(shape.start, geometryScale(direction, 1600 / frame.zoom)) : shape.end
        stroke(screen(first), screen(end))
        if (shape.span === 'vector') {
          const wing = geometryScale(direction, 11 / frame.zoom)
          const side = geometryScale(geometryPerpendicular(wing), .45)
          const tip = screen(end)
          stroke(tip, screen(geometryAdd(geometrySubtract(end, wing), side)))
          stroke(tip, screen(geometrySubtract(geometrySubtract(end, wing), side)))
        }
      } else if (shape.type === 'path') {
        ctx.beginPath()
        const first = screen(shape.points[0])
        ctx.moveTo(first.x, first.y)
        for (const p of shape.points.slice(1)) {
          const at = screen(p)
          ctx.lineTo(at.x, at.y)
        }
        if (shape.closed) {
          ctx.closePath()
          ctx.globalAlpha = .12
          ctx.fill()
          ctx.globalAlpha = 1
        }
        ctx.stroke()
      } else if (shape.type === 'circle') {
        const center = screen(shape.center)
        ctx.beginPath()
        ctx.arc(center.x, center.y, shape.radius * frame.zoom, 0, Math.PI * 2)
        ctx.stroke()
      } else if (shape.text) {
        const at = screen(shape.position)
        ctx.fillText(shape.text, at.x + 8, at.y - 8)
      }
    }
  }

  function move(id, x, y) {
    const clamped = geometryPoint(Math.max(12, Math.min(geometryWidth - 12, x)),
      Math.max(12, Math.min(geometryHeight - 12, y)))
    const at = world(clamped)
    current.set(id, at)
    paint()
    status.value = geometryCaption(controls.get(id).dataset.pointName, at)
  }

  for (const item of objects) {
    if (item.kind !== 'point' || item.hidden) continue
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'handout-geometry-point'
    button.dataset.pointName = item.name || '自由点 ' + item.id
    controls.set(item.id, button)
    surface.append(button)
    let active = null
    function relativePointer(event) {
      const bounds = surface.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return null
      return geometryPoint((event.clientX - bounds.left) / bounds.width * geometryWidth,
        (event.clientY - bounds.top) / bounds.height * geometryHeight)
    }
    button.addEventListener('pointerdown', (event) => {
      const pointer = relativePointer(event)
      if (active !== null || event.button !== 0 || !pointer) return
      button.setPointerCapture(event.pointerId)
      active = { id: event.pointerId, offset: geometrySubtract(screen(current.get(item.id)), pointer) }
    })
    button.addEventListener('pointermove', (event) => {
      if (active?.id !== event.pointerId) return
      const pointer = relativePointer(event)
      if (pointer) move(item.id, pointer.x + active.offset.x, pointer.y + active.offset.y)
    })
    button.addEventListener('lostpointercapture', () => { active = null })
    button.addEventListener('keydown', (event) => {
      const step = event.shiftKey ? 20 : 4
      const delta = { ArrowDown: [0, step], ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step] }[event.key]
      if (!delta || !Array.isArray(delta)) return
      event.preventDefault()
      event.stopPropagation()
      const point = screen(current.get(item.id))
      move(item.id, point.x + delta[0], point.y + delta[1])
    })
  }
  clear.addEventListener('click', () => {
    current = new Map(positions)
    paint()
    status.value = '已复位'
  })
  paint()
  image.before(figure)
  image.hidden = true
}

export function initializeHandoutGeometry(root) {
  const images = [...root.querySelectorAll(geometrySelector)]
  for (const image of images) {
    if (geometryInitialized.has(image)) continue
    geometryInitialized.add(image)
    prepareHandoutGeometryImage(image)
  }
}
`,ie=`
;(() => {
`+ee.replace(/\bexport (?=function (?:handoutGeometryData|initializeHandoutGeometry)\b)/g,"")+`
initializeHandoutGeometry(document)
})()`;function re(i,l){const a=[...i.querySelectorAll("img")];let d=0;l.descendants(f=>{if(f.type.name!=="image")return!0;const c=a[d++],t=f.attrs.plotState;if(c?.getAttribute("src")!==f.attrs.src||typeof t!="string"||!t)return!1;const u=_(t);return u&&c.setAttribute("data-handout-geometry",JSON.stringify(u)),!1})}export{oe as initializeHandoutGeometry,ce as interactiveGeometryCss,ie as interactiveGeometryScript,re as markHandoutGeometryImages};
