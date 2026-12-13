import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const site=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
assert.ok(process.env.ROI_BASELINE_ROOT,'Set ROI_BASELINE_ROOT to a clean c13b9e2 checkout.');
const baseline=path.resolve(process.env.ROI_BASELINE_ROOT);
assert.notEqual(site,baseline);
const paths=[process.env.PLAYWRIGHT_PATH,path.join(site,'node_modules/playwright-core/index.mjs'),
  path.resolve(site,'../Dadealbit/node_modules/playwright-core/index.mjs')].filter(Boolean);
let pw;
for(const name of paths)try{await fs.access(name);pw=name;break;}catch{}
assert.ok(pw,'Set PLAYWRIGHT_PATH to playwright-core/index.mjs');
const {chromium}=await import(pathToFileURL(pw).href);
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost');
    const parts=decodeURIComponent(url.pathname).split('/');
    const selector=parts[1];
    assert.ok(selector==='base'||selector==='patch');
    const root=selector==='base'?baseline:site;
    const file=path.resolve(root,parts.slice(2).join('/'));
    const relative=path.relative(root,file);
    assert.ok(relative && relative!=='..' && !relative.startsWith('..'+path.sep) && !path.isAbsolute(relative));
    const content=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream'});res.end(content);
  } catch {res.writeHead(404);res.end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const browser=await chromium.launch(process.env.CHROMIUM_PATH?
  {executablePath:process.env.CHROMIUM_PATH,headless:true}:{channel:'msedge',headless:true});
const prefix='http://127.0.0.1:'+server.address().port;
const html='image-to-formula/index.html';
const sample=await (async()=>{
  const p=await browser.newPage();
  try{
    const data=await p.evaluate(()=>{
      const c=document.createElement('canvas');c.width=1152;c.height=576;
      const ctx=c.getContext('2d');
      ctx.fillStyle='#e6bd94';ctx.fillRect(216,140,480,240);
      ctx.fillStyle='#d1e8f6';ctx.fillRect(260,182,412,150);
      ctx.fillStyle='#386a9d';ctx.beginPath();ctx.arc(470,256,48,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fdfdfd';ctx.fillRect(458,238,5,5);ctx.fillRect(529,275,6,5);
      ctx.strokeStyle='#523525';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(268,210);
      ctx.bezierCurveTo(330,146,550,151,652,212);ctx.stroke();
      return c.toDataURL().split(',')[1];
    });
    return {name:'roi-control.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')};
  }finally{await p.close();}
})();
function pageAddress(kind,mode){
  if(mode==='http')return prefix+'/'+kind+'/'+html;
  return pathToFileURL(path.join(kind==='base'?baseline:site,html)).href;
}
const ready=p=>p.waitForFunction(()=>!document.querySelector('#result-stage').hasAttribute('aria-busy')&&
  !document.querySelector('#export-svg').disabled,null,{timeout:45000});
async function pick(p){
  await p.locator('#file').setInputFiles(sample);
  await p.waitForFunction(()=>document.querySelector('#source-name').textContent==='roi-control.png');
  await ready(p);
}
async function exportFile(p,type){
  const [result]=await Promise.all([p.waitForEvent('download'),p.locator('#export-'+type).click()]);
  return fs.readFile(await result.path(),'utf8');
}
async function pair(p){return {svg:await exportFile(p,'svg'),json:await exportFile(p,'json')};}
async function probe(mode) {
  const original=await browser.newPage({acceptDownloads:true}),candidate=await browser.newPage({acceptDownloads:true});
  const errors=[],module=[];
  candidate.on('pageerror',e=>errors.push(e.message));
  candidate.on('request',r=>{if(r.url().includes('/trace-roi.js'))module.push(r.url());});
  try{
    await original.goto(pageAddress('base',mode));
    await candidate.goto(pageAddress('patch',mode));
    for(const side of [768,480]){
      for(const p of [original,candidate]){
        if(side===480){await p.locator('details.art-advanced summary').click();await p.locator('#resolution').fill('480');}
        await ready(p);
      }
      assert.deepEqual(await pair(candidate),await pair(original),'Saturn byte parity '+side);
    }
    for(const p of [original,candidate]){await p.locator('#resolution').fill('768');await pick(p);}
    const old=await pair(original),clean=await pair(candidate);
    assert.deepEqual(clean,old,'default SVG and Desmos JSON must match exactly');
    assert.equal(module.length,0,'no ROI module loaded without a rectangle');
    await candidate.goto(pageAddress('patch',mode)+'?roi=190,134,480,248');
    await pick(candidate);
    const active=await pair(candidate);
    const a=JSON.parse(clean.json),b=JSON.parse(active.json);
    assert.deepEqual(b.bounds,a.bounds);
    assert.deepEqual(b.expressions.slice(0,a.expressions.length),a.expressions);
    const count=b.expressions.length-a.expressions.length;
    assert.ok(count>0&&count<=160,'bounded ROI region count '+count);
    const basePaths=clean.svg.match(/<path .*?\/>/g)??[],extra=active.svg.match(/<path .*?\/>/g)??[];
    assert.deepEqual(extra.slice(0,basePaths.length),basePaths,'base SVG paths byte-identical');
    assert.equal(extra.length-basePaths.length,count,'one Desmos curve per added fill with outlines disabled');
    const svgParity=await candidate.evaluate(({svg,start,graph,rect})=>{
      const d=new DOMParser().parseFromString(svg,'image/svg+xml');
      const output=[...d.querySelectorAll('path')].slice(start);
      const before=d.documentElement;
      const result=output.map((p,k)=>{
        const loops=EquationVector.normalizePath(p.getAttribute('d'));
        const shape={color:p.getAttribute('fill'),opacity:Number(p.getAttribute('fill-opacity')),loops};
        const actual=graph.expressions.at(-output.length+k);
        const expected=EquationVector.regionExpressions(shape,Number(before.getAttribute('height')),start+k,false)[0];
        const equal=actual.latex===expected.latex&&actual.color===expected.color&&actual.fillOpacity===expected.fillOpacity;
        const bounded=loops.every(l=>l.every(seg=>seg.every(([x,y])=>x>=rect[0]-.011&&x<=rect[2]+.011&&y>=rect[1]-.011&&y<=rect[3]+.011)));
        return {equal,bounded};
      });
      return result;
    },{svg:active.svg,start:basePaths.length,graph:b,rect:[190/1.5,134/1.5,670/1.5,382/1.5]});
    assert.ok(svgParity.every(x=>x.equal&&x.bounded),'SVG/Desmos geometry and fixed ROI bounds');
    const rasterParity=await candidate.evaluate(async({oldSvg,newSvg,box})=>{
      const png=await makeArtworkPng(result,false);
      async function decode(url){
        const im=new Image();im.src=url;await im.decode();return im;
      }
      async function raster(svg,w,h){
        const c=document.createElement('canvas');c.width=w;c.height=h;
        const ctx=c.getContext('2d'),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
        try{ctx.drawImage(await decode(url),0,0,w,h);return ctx.getImageData(0,0,w,h).data;}
        finally{URL.revokeObjectURL(url);}
      }
      const img=await decode(png),c=document.createElement('canvas');
      c.width=img.width;c.height=img.height;
      const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
      const p=ctx.getImageData(0,0,c.width,c.height).data;
      const expected=await raster(newSvg,c.width,c.height);
      const old=await raster(oldSvg,768,384),next=await raster(newSvg,768,384);
      let changed=0;
      for(let y=0;y<384;y++)for(let x=0;x<768;x++){
        if(x>=box[0]-1&&x<=box[2]+1&&y>=box[1]-1&&y<=box[3]+1)continue;
        const i=(y*768+x)*4;
        if([0,1,2,3].some(k=>old[i+k]!==next[i+k]))changed++;
      }
      return {editor:p.every((v,i)=>v===expected[i]),outside:changed,
        transparent:next[(95*768+129)*4+3]===0};
    },{oldSvg:clean.svg,newSvg:active.svg,box:[190/1.5,134/1.5,670/1.5,382/1.5]});
    assert.deepEqual(rasterParity,{editor:true,outside:0,transparent:true},'PNG insertion uses exact geometry; no frame or outside change');
    await candidate.locator('#roi-clear').click();
    await ready(candidate);
    assert.deepEqual(await pair(candidate),old,'clearing restores default bytes');
    await candidate.locator('#roi-select').click();
    const rect=await candidate.locator('#source-preview').boundingBox();
    await candidate.mouse.move(rect.x+rect.width*.17,rect.y+rect.height*.21);
    await candidate.mouse.down();
    await candidate.mouse.move(rect.x+rect.width*.58,rect.y+rect.height*.66,{steps:8});
    await candidate.mouse.up();
    await ready(candidate);
    assert.ok(await candidate.locator('#roi-box').isVisible(),'drag selection produces a visible box');
    assert.ok((await exportFile(candidate,'svg')).length>old.svg.length,'drag selection adds geometry');
    assert.deepEqual(errors,[]);
    console.log('PASS',mode,'default+Saturn byte parity, clear/drag, ROI bounds and SVG/Desmos geometry;',count,'extra regions');
  }finally{await original.close();await candidate.close();}
}
try{for(const mode of ['http','file'])await probe(mode);}
finally{await browser.close();server.close();}
