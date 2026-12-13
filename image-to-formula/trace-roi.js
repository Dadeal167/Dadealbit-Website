/* Local retrace uses the existing VTracer/SVG-to-curve entry points. */
(() => {
  'use strict';
  const MAX_SIDE=560, MAX_PIXELS=180000, MAX_REGIONS=160, MAX_SEGMENTS=3600;
  const clamp=(v,h)=>Math.min(h,Math.max(0,v));
  const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  const hex=(d,i)=>'#'+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('');
  const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i+14.025)/269.025)**2.4);
  function lab([r,g,b]){
    const R=linear[r],G=linear[g],B=linear[b];
    const l=Math.cbrt(.4122214708*R+.5363325363*G+.0514459929*B);
    const m=Math.cbrt(.2119034982*R+.6806995451*G+.1073969566*B);
    const s=Math.cbrt(.0883024619*R+.2817188376*G+.6299787005*B);
    return [.2104542553*l+.793617785*m-.0040720468*s,
      1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
  }
  const delta=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
  function prepareLocalColors(pixels,limit){
    const data=pixels.data,bins=new Map(),keys=new Uint16Array(data.length/4);
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]<16)continue;
      const r=data[i],g=data[i+1],b=data[i+2];
      const key=Math.min(r,g,b)>=240?4096:(r>>4)*256+(g>>4)*16+(b>>4);
      keys[i/4]=key;
      const bin=bins.get(key)??[0,0,0,0];
      bin[0]+=r;bin[1]+=g;bin[2]+=b;bin[3]++;
      bins.set(key,bin);
    }
    const entries=[...bins].map(([key,[r,g,b,count]])=>{
      const color=[r,g,b].map(v=>Math.round(v/count));
      return {key,color,value:lab(color),count,weight:Math.sqrt(count)};
    }).sort((a,b)=>b.count-a.count);
    if(!entries.length)return [];
    const palette=[entries[0]];
    // Keep an actual near-white class, including tiny highlights. It is not
    // made white by fiat: its color still comes only from the selected crop.
    const white=entries.find(c=>c.key===4096&&c.count>=2);
    if(white && white!==palette[0])palette.push(white);
    while(palette.length<limit){
      let best=null,gain=0;
      for(const c of entries){
        const d=Math.min(...palette.map(p=>delta(p.value,c.value)));
        const score=d*c.weight;
        if(score>gain){gain=score;best=c;}
      }
      if(!best)break;
      palette.push(best);
    }
    const mapping=new Map(entries.map(c=>[c.key,palette.reduce((a,b)=>delta(a.value,c.value)<=delta(b.value,c.value)?a:b).color]));
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]<16)continue;
      const color=mapping.get(keys[i/4]);
      data[i]=color[0];data[i+1]=color[1];data[i+2]=color[2];
    }
    return palette;
  }
  function lockPalette(regions,palette) {
    const memo=new Map();
    for(const r of regions){
      if(!memo.has(r.color)){
        const target=lab(rgb(r.color));
        const color=palette.reduce((a,b)=>delta(a.value,target)<=delta(b.value,target)?a:b).color;
        memo.set(r.color,hex(color,0));
      }
      r.color=memo.get(r.color);
    }
  }
  function makeCanvas(w,h){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    return canvas.getContext('2d',{willReadFrequently:true});
  }
  async function readSeam(drawing,rect,ref){
    // A crop of the existing SVG at local resolution, not a second full bitmap.
    const sample=makeCanvas(Math.min(420,ref.width),Math.min(420,ref.height));
    const scaleX=sample.canvas.width/rect.w, scaleY=sample.canvas.height/rect.h;
    const url=URL.createObjectURL(new Blob([EquationVector.toSvg(drawing)],{type:'image/svg+xml'}));
    try{
      const img=new Image();img.src=url;await img.decode();
      sample.drawImage(img,-rect.x*scaleX,-rect.y*scaleY,drawing.width*scaleX,drawing.height*scaleY);
      const dst=sample.getImageData(0,0,sample.canvas.width,sample.canvas.height).data;
      const width=sample.canvas.width,height=sample.canvas.height;
      const samples=[];
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        if(x>1&&y>1&&x<width-2&&y<height-2)continue;
        const i=(y*width+x)*4;
        const px=Math.min(ref.width-1,Math.floor((x+.5)*ref.width/width));
        const py=Math.min(ref.height-1,Math.floor((y+.5)*ref.height/height));
        const o=(py*ref.width+px)*4;
        if(dst[i+3]<235||ref.data[o+3]<235)continue;
        samples.push({x:x/width*ref.width,y:y/height*ref.height,
          original:lab(rgb(hex(ref.data,o))),base:lab(rgb(hex(dst,i))),color:hex(dst,i)});
      }
      return samples;
    }finally{URL.revokeObjectURL(url);}
  }
  function alignSeam(regions,samples,w,h,limit){
    const colors=new Set(regions.map(r=>r.color));
    for(const region of regions){
      const endpoints=region.loops.flatMap(loop=>loop.map(seg=>seg[0]));
      if(!endpoints.some(([x,y])=>x<=1.5||y<=1.5||x>=w-1.5||y>=h-1.5))continue;
      const ink=lab(rgb(region.color));
      const l=Math.min(...endpoints.map(p=>p[0])),t=Math.min(...endpoints.map(p=>p[1]));
      const r=Math.max(...endpoints.map(p=>p[0])),b=Math.max(...endpoints.map(p=>p[1]));
      const histogram=new Map();
      let eligible=0;
      for(const p of samples){
        if(p.x<l-2||p.x>r+2||p.y<t-2||p.y>b+2||delta(p.original,ink)>.032**2)continue;
        eligible++;
        if(delta(p.base,ink)<=.09**2)histogram.set(p.color,(histogram.get(p.color)??0)+1);
      }
      const [match,count]=[...histogram].sort((a,b)=>b[1]-a[1])[0]??[];
      if(count>=5&&count>=eligible*.60&&(colors.has(match)||colors.size<limit+4)) {region.color=match;colors.add(match);}
    }
  }
  function sample(source,box,baseFactor,quality) {
    const zoom=Math.min(baseFactor*2,1.5,MAX_SIDE/Math.max(box.w,box.h),
      Math.sqrt(MAX_PIXELS/(box.w*box.h)))*quality;
    const w=Math.max(1,Math.round(box.w*zoom)),h=Math.max(1,Math.round(box.h*zoom));
    const ctx=makeCanvas(w,h);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(source.image,box.x,box.y,box.w,box.h,0,0,w,h);
    return ctx;
  }
  async function trace(drawing,source,box,maximum,tracePixels,signal){
    const sx=drawing.width/source.width,sy=drawing.height/source.height;
    const rect={x:box.x*sx,y:box.y*sy,w:box.w*sx,h:box.h*sy};
    if(rect.w<2||rect.h<2)return [];
    const limit=Math.min(20,maximum);
    for(const [quality,speckle] of [[1,0],[.84,1],[.6,1]]){
      const ctx=sample(source,box,Math.max(sx,sy),quality);
      const w=ctx.canvas.width,h=ctx.canvas.height;
      const pixels=ctx.getImageData(0,0,w,h);
      if(!pixels.data.some((v,i)=>i%4===3&&v>=16))return [];
      const palette=prepareLocalColors(pixels,limit);
      if(!palette.length)return [];
      const svg=await tracePixels(pixels,signal,{filterSpeckle:speckle,
        layerDifference:2,lengthThreshold:2.5,spliceThreshold:25});
      if(signal.aborted)return [];
      const local=EquationVector.fromSvg(svg,w,h);
      const segments=local.regions.reduce((n,r)=>n+r.loops.reduce((m,l)=>m+l.length,0),0);
      if(local.regions.length>MAX_REGIONS || segments>MAX_SEGMENTS)continue;
      if(!local.regions.length)return [];
      const ref=ctx.getImageData(0,0,w,h);
      lockPalette(local.regions,palette);
      try { alignSeam(local.regions,await readSeam(drawing,rect,ref),w,h,limit); } catch { /* optional alignment */ }
      if(signal.aborted)return [];
      const round=v=>Math.round(v*100)/100;
      return local.regions.map(r=>({...r,loops:r.loops.map(loop=>loop.map(segment=>segment.map(([x,y])=>
        [round(rect.x+clamp(x,w)*rect.w/w),round(rect.y+clamp(y,h)*rect.h/h)])))}));
    }
    return [];
  }
  window.EquationTraceRoi={trace};
})();
