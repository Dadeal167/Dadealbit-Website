import {createVoice} from './voice.js?v=ml11';
import {createMusic} from './music.js?v=web3d4';
import {Viewer} from "./viewer.js?v=ml6";
import {createStudio} from './studio.js?v=web3d4';

const $=id=>document.getElementById(id);
const icons={
 group:'M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M16 3.5a4 4 0 0 1 0 7.2M18 14a5 5 0 0 1 4 5v2',
 filter:'M3 5h18l-7 8v5l-4 2v-7Z',
 note:'M9 17V6l11-3v11M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 10l11-3',
 down:'M5 9l7 7 7-7',up:'M5 15l7-7 7 7',
 heart:'M20.8 4.9a5.6 5.6 0 0 0-7.9 0l-.9.9-.9-.9a5.6 5.6 0 1 0-7.9 7.9L12 21l8.8-8.2a5.6 5.6 0 0 0 0-7.9Z',
 search:'M17.3 10a7.3 7.3 0 1 1-14.6 0 7.3 7.3 0 0 1 14.6 0ZM15.4 15.4 21 21',
 expand:'M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4',
 shrink:'M8 3v5H3m18 0h-5V3m0 18v-5h5M3 16h5v5',
 eye:'M2 12Q6 4.5 12 4.5T22 12q-4 7.5-10 7.5T2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 tune:'M3 6h4m5 0h9M3 18h9m5 0h4M12 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
 prev:'M5 5v14m14-14-10 7 10 7Z',next:'M19 5v14M5 5l10 7-10 7Z',
 play:'M6 4.8a1 1 0 0 1 1.5-.9l12 7.2q1.3.9 0 1.8l-12 7.2A1 1 0 0 1 6 19.2Z',
 pause:'M6 5h3.5v14H6ZM14.5 5H18v14h-3.5Z',
 replay:'M3.5 10a8.7 8.7 0 1 1 .8 6M3.5 4v6h6',
 chat:'M21.5 11.5a8.9 8.9 0 0 1-9.3 8.6 11.1 11.1 0 0 1-4.1-.8L3 21l1.3-4.7a8.5 8.5 0 0 1-1.8-4.8 9.5 8.6 0 0 1 19 0ZM8 12h.2m3.7 0h.2m3.7 0h.2',
 hand:'M7.5 12.5V6a1.7 1.7 0 0 1 3.4 0V11 3.7a1.7 1.7 0 0 1 3.4 0V11 5a1.7 1.7 0 0 1 3.4 0v7-4a1.7 1.7 0 0 1 3.4 0v6a7.6 7.6 0 0 1-7.7 7.9c-4.2 0-5.6-2.1-7.2-4.1l-3.3-4.5c-1.5-2.1 1.1-4 2.6-2.5l2 1.7',
 close:'M6 6l12 12M18 6 6 18'
};
function icon(el,key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const path=document.createElementNS(svg.namespaceURI,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 path.setAttribute('d',icons[key]);svg.append(path);el.replaceChildren(svg);
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));

const dialog=$('library');
let library=[], favorites=new Set(), current=null, pending=null, tab='all', viewer;
let filtered=[], nextLine=0, toastTimer;
const FACE_COLUMNS=18;
const nameOrder=new Intl.Collator('zh-CN-u-co-pinyin',{usage:'sort',sensitivity:'base',numeric:true});
function get(k){try{return localStorage.getItem('shiguang.'+k)}catch{return null}}
function save(k,v){try{localStorage.setItem('shiguang.'+k,v)}catch{}}
try { favorites=new Set(JSON.parse(get('saved')||'[]')); }catch{}
function make(tag,cls,text){
 const e=document.createElement(tag);if(cls)e.className=cls;
 if(text)e.textContent=text;
 return e;
}
const norm=x=>x.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const label=item=>item.note?item.note:item.multi?'特典':item.label;
function toast(text){
 clearTimeout(toastTimer);
 $('toast').hidden=false;$('toast').textContent=text;
 toastTimer=setTimeout(()=>$('toast').hidden=true,1550);
}
const music=createMusic({$,icon,get,save,toast});
const voice=createVoice({$,get,save,speaking:music.speaking});
let lobbySuspended=false, wasPaused=false;
const studio=createStudio({
 $,toast,get,save,speaking:music.speaking,music,openMenu:openLibrary,closeMenu,
 getCurrentLobby:()=>current,
 selectLobbyById:id=>{const hit=library.find(x=>x.id===id);if(hit)select(hit)},
 setLobbySuspended:flag=>{
  if(lobbySuspended===!!flag)return;
  lobbySuspended=!!flag;
  if(viewer){
   if(lobbySuspended){wasPaused=viewer.paused;viewer.paused=true;sync()}
   else{viewer.paused=wasPaused;viewer.last=performance.now();sync()}
  }
 }
});
const fine=matchMedia('(any-pointer: fine)');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const tabPages={browse:'catalog',music:'musicPanel',settings:'options'};
function showSection(key){
 dialog.classList.remove('searching');
 for(const [name,page] of Object.entries(tabPages)){
   $(page).hidden=key!==name;
   $(name).setAttribute('aria-pressed',String(name===key));
 }
 showLines(false);
 if(key==='browse'&&dialog.open)$('results').querySelector('.active')?.scrollIntoView({block:'nearest'});
}
function showLines(on){
 $('lines').hidden=!on;
 $('talkList').setAttribute('aria-expanded',String(on));
 if(on)$('lines').scrollIntoView({block:'nearest'});
}
for(const key in tabPages)$(key).onclick=()=>showSection(key);

// The site's own packaged editor effect. Keep the overlay in the native
// dialog's top layer when open; it neither intercepts input nor enters WebGL.
function moveOverlay(){
 const host=dialog.open?dialog:document.body;
 for(const node of [$('sparkCanvas'),$('toast')]){
   if(node&&node.parentElement!==host)host.append(node);
 }
}
function setPointer(){
 const available=fine.matches&&!!window.websitePointer;
 $('pointerOptions').hidden=!available;
 const mode=$('pointerMode').value;
 const enabled=available&&!reduce.matches&&mode!=='off';
 window.websitePointer?.apply(enabled);
 document.documentElement.dataset.fxCursor=available&&$('cursorOn').checked?'1':'0';
 window.setInputContext?.('mouse',enabled&&mode==='clickTrail');
 if(window.spark){window.spark.lastPos=null;window.spark.isDown=false}
 moveOverlay();
}
$('cursorOn').checked=get('cursor')!=='off';
$('pointerMode').value=['clickTrail','click','off'].includes(get('spark'))?get('spark'):'clickTrail';
$('cursorOn').onchange=()=>{save('cursor',$('cursorOn').checked?'on':'off');setPointer()};
$('pointerMode').onchange=()=>{save('spark',$('pointerMode').value);setPointer()};
for(const mq of [fine,reduce])mq.addEventListener('change',setPointer);
setPointer();
window.addEventListener('blur',()=>{if(window.spark){window.spark.isDown=false;window.spark.lastPos=null}});

function closeMenu(){
 if(dialog.open)dialog.close();
 dialog.classList.remove('searching');
 showLines(false);
 $('toast').hidden=true;
 moveOverlay();
}
dialog.addEventListener('close',moveOverlay);
dialog.addEventListener('cancel',e=>{e.preventDefault();closeMenu()});

// Keep two bounded render slots. Only the front slot owns input, UI and
// voice events. The other can load Spine/FX without mutating the live scene.
// A long press opens a native modal while the finger still owns pointer
// capture. Suppress its synthetic click, not the next physical tap.
let openedByHold=false;
document.addEventListener('pointerdown',()=>{openedByHold=false},true);
document.addEventListener('click',e=>{
 if(openedByHold&&e.detail>0){
   openedByHold=false;e.preventDefault();e.stopImmediatePropagation();
 }
},true);
let spare=null, preparing=null, switching=false, lastFailed=null;
function activate(slot){
 viewer=slot;
}
function createSlot(canvas){
 const slot=new Viewer(canvas,(type,e)=>{
   if(slot!==viewer){
     if(type==='error')slot.renderError=e;
     return;
   }
   if(type==='error')failure(e);
   else if(type==='menu'){openedByHold=true;openLibrary()}
   else if(type==='tap'){if(!dialog.open&&!pending&&!viewer.paused)talk()}
   else if(type==='voice')voice.action(e);
   else if(type==='voiceClock')voice.tick(e);
   else sync();
 });
 return slot;
}
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
function checkFrame(slot){
 if(slot.renderError)throw slot.renderError;
 if(!slot.main||slot.gl.isContextLost())throw Error('新大厅的画面暂未就绪');
}
async function handoff(next){
 const old=viewer,front=old.el,back=next.el;
 next.speed=old.speed;next.follow=old.follow;
 next.last=performance.now();
 back.inert=false;
 // load() has rendered a full frame. Let both WebGL surfaces advance,
 // keeping the old surface opaque underneath, even if frame rates differ.
 await nextFrame();
 checkFrame(next);
 const fade=back.animate([{opacity:0},{opacity:1}],{
   duration:reduce.matches?0:620,easing:'cubic-bezier(.42,0,.22,1)',fill:'forwards'
 });
 try{
   await fade.finished;
   await nextFrame();
   checkFrame(next);
   const focused=document.activeElement===front;
   front.hidden=true;front.inert=true;
   front.id='transition';back.id='scene';
   for(const key of ['tabindex','aria-label','aria-keyshortcuts']){
     back.setAttribute(key,front.getAttribute(key));
     front.removeAttribute(key);
   }
   front.setAttribute('aria-hidden','true');back.removeAttribute('aria-hidden');
   activate(next);spare=old;
   if(focused)back.focus({preventScroll:true});
 }finally{fade.cancel()}
}

function failure(e){
 voice.clear();music.clear();
 $('loading').hidden=true;$('error').hidden=false;
 $('reason').textContent=e.message||String(e);
 closeMenu();
 $('scene').inert=false;
}
function sync(){
 if(!viewer?.main)return;
 const v=viewer;
 music.pauseScene(v.paused);voice.pauseScene(v.paused);
 icon($('pause'),v.paused?'play':'pause');
 $('pause').title=v.paused?'继续 (空格)':'暂停 (空格)';
 $('pause').setAttribute('aria-label',v.paused?'继续':'暂停');
 $('pat').classList.toggle('active',v.mode==='pat');
 $('intro').classList.toggle('active',v.mode==='intro');
 $('speech').classList.toggle('live',v.mode==='talk');
 $('talk').lastElementChild.textContent=v.mode==='talk'?'对话 '+(v.talkNum+1):'对话';
 for(const [i,b] of [...$('phrases').children].entries())b.classList.toggle('chosen',v.mode==='talk'&&i===v.talkNum);
 $('zoom').value=Math.round(v.zoom*100);
 $('percent').textContent=$('zoom').value+'%';
 $('drag').checked=v.drag;
 $('follow').checked=v.follow;
 $('scene').classList.toggle('pan',v.drag);
}
function renderIdentity(){
 const item=current;
 const star=favorites.has(item.id);
 document.title='Dadealbit Memorial_lobby · '+item.actor+' · '+label(item);
 $('actor').textContent=item.actor;
 $('portrait').replaceChildren(avatarFor(item));
 $('school').textContent=item.school||'角色名称待核对';
 $('heart').classList.toggle('saved',star);
 $('heart').setAttribute('aria-pressed',star);
 $('heart').title=star?'取消收藏':'收藏当前版本';
 const choices=library.filter(x=>x.student===item.student);
 $('costumes').replaceChildren(...choices.map(x=>{
   const tag=make(choices.length===1?'span':'button',item.id===x.id?'chosen':'',label(x));
   if(choices.length>1){tag.onclick=()=>select(x);tag.setAttribute('aria-pressed',x.id===item.id)}
   return tag;
 }));
 $('intro').hidden=!viewer.main.start;
 $('pat').hidden=!viewer.canPat;
 $('speech').hidden=!viewer.talks.length;
 $('phrases').replaceChildren(...viewer.talks.map((name,i)=>{
   const b=make('button','', '对话 '+(i+1));
   b.onclick=()=>talk(i);
   return b;
 }));
 sync();
}
function select(item){
 if(lobbySuspended)studio.setBranch('lobby');
 if(!item||!viewer)return;
 closeMenu();
 if(item===pending||(!pending&&item===current&&viewer.main&&$('error').hidden))return;
 pending=item;
 // Supersede unfinished loads. Once two scenes are blending, finish the
 // blend and go straight to the newest request; never snap backwards.
 if(switching){preparing?.request?.abort();return}
 return switchLoop();
}
async function switchLoop(){
 switching=true;
 try{
   while(pending){
     const item=pending;
     if(current===item&&viewer.main){pending=null;break}
     let next=null;
     const replace=!!(current&&viewer.main);
     try{
       $('error').hidden=true;
       $('message').textContent='正在载入 '+item.actor+' · '+label(item);
       $('loading').hidden=false;
       next=replace?(spare??=createSlot($('transition'))):viewer;
       next.el.inert=true;
       next.el.hidden=false;
       next.renderError=null;
       next.speed=viewer.speed;next.follow=viewer.follow;
       preparing=next;
       music.prepare(item);
       await next.load(item);
       if(pending!==item)throw new DOMException('已改选','AbortError');
       preparing=null;
       checkFrame(next);
       if(replace)await handoff(next);
       else next.el.inert=false;
     }catch(e){
       preparing=null;
       music.cancelPrepare();
       if(next&&next!==viewer)next.park();
       if(pending!==item)continue;
       pending=null;lastFailed=item;
       if(current&&viewer.main){
         console.warn('未能切换大厅，保留原场景',item.id,e);
         toast('载入失败，继续播放当前大厅');
       }else failure(e);
       break;
     }
     current=item;lastFailed=null;nextLine=0;
     if(pending===item)pending=null;
     // Neither the old speech nor its music is interrupted during loading.
     voice.select(item);music.select(item);
     if(replace)spare.park();
     if(lobbySuspended){viewer.paused=true;sync()}
     renderIdentity();
     $('controls').hidden=false;
     if(dialog.open)listEntries();
     save('last',item.id);
   }
 }finally{
   switching=false;preparing=null;
   $('loading').hidden=true;
 }
}

function step(delta){
 if(!library.length)return;
 const active=pending||current;
 const list=filtered.includes(active)&&filtered.length>1?filtered:library;
 select(list[(list.indexOf(active)+delta+list.length)%list.length]);
}
function prepare(){
 const schools=new Map(),skins=new Set();
 for(const item of library){
   if(item.school&&!schools.has(item.school))schools.set(item.school,schools.size);
   if(!item.multi&&item.school)skins.add(item.label);
   item.hue=[225,329,170,275,19,191,245,350,148][(schools.get(item.school)||0)%9];
   item.hay=norm([item.id,item.actor,item.code,item.school,label(item),item.label,item.note,item.aliases].join('|'));
 }
 for(const name of schools.keys())$('schoolSelect').add(new Option(name,name));
 for(const name of skins)$('variant').add(new Option(name,name));
 library.sort((a,b)=>nameOrder.compare(a.actor,b.actor));
 $('libraryCount').textContent=library.length;
 filtered=library;
}
function listEntries(){
 const terms=$('query').value.trim().split(/\s+/).filter(Boolean).map(norm);
 const school=$('schoolSelect').value,variant=$('variant').value;
 filtered=library.filter(x=>
   (!school||x.school===school)&&(!variant||variant===x.label)&&terms.every(t=>x.hay.includes(t))&&
   (tab==='all'||tab==='multi'&&x.multi||tab==='saved'&&favorites.has(x.id)||tab==='unknown'&&!x.school)
 );
 for(const b of $('tabs').children){
   b.classList.toggle('chosen',b.dataset.tab===tab);
   b.setAttribute('aria-pressed',b.dataset.tab===tab);
 }
 const list=$('results'),frag=document.createDocumentFragment();
 for(const item of filtered){
   const b=make('button','entry'+(item.id===current?.id?' active':''));
   b.title=item.id;
   if(item.id===current?.id)b.setAttribute('aria-current','true');
   const avatar=avatarFor(item);
   const info=make('span','info');
   info.append(make('b','',item.actor),make('small','',(item.school||'名称待核对')+' · '+item.code));
   b.append(avatar,info,make('span','version',label(item)));
   if(favorites.has(item.id)){const f=make('i','saved');icon(f,'heart');b.append(f)}
   b.onclick=()=>select(item);
   frag.append(b);
 }
 if(!filtered.length)frag.append(make('p','empty',tab==='saved'&&!favorites.size?'点击角色名旁的爱心，收藏喜欢的版本。':'没有匹配的大厅，请更换关键词或清空筛选。'));
 list.replaceChildren(frag);list.scrollTop=0;
 const narrowed=!!(terms.length||school||variant||tab!=='all');
 $('filter').classList.toggle('used',!!(school||variant));
 $('resetList').hidden=!narrowed;
 $('resultCount').textContent=narrowed?filtered.length+' / '+library.length+' 组大厅':
   (fine.matches?'Alt + W  ·  收起菜单':'轻触菜单外侧收起');
}
function avatarFor(item){
 if(item.portrait){
   const img=make('img','avatar portrait');
   img.src=item.portrait;img.alt='';img.loading='lazy';img.decoding='async';
   return img;
 }
 const avatar=make('span','avatar');
 avatar.style.setProperty('--hue',item.hue);
 if(Number.isInteger(item.face)){
   avatar.classList.add('face');avatar.setAttribute('aria-hidden','true');
   const col=item.face%FACE_COLUMNS,row=Math.floor(item.face/FACE_COLUMNS);
   avatar.style.setProperty('--face-x',col*100/(FACE_COLUMNS-1)+'%');
   avatar.style.setProperty('--face-y',row*100/(FACE_COLUMNS-1)+'%');
 }else{
   avatar.classList.add('mono');avatar.textContent=item.school?item.actor.split(' ').at(-1)[0]:'?';
 }
 return avatar;
}
function openLibrary(){
 if(dialog.open){closeMenu();return}
 if(!library.length||(!current&&$('error').hidden&&pending))return;
 viewer?.cancelHold();
 if(viewer)viewer.pointer=null;
 $('controls').hidden=!viewer?.main||!current;
 listEntries();showSection('browse');
 dialog.showModal();
 moveOverlay();
 // Never summon a mobile keyboard just because the drawer was opened.
 if(fine.matches&&matchMedia('(pointer:fine)').matches){
   $('query').focus({preventScroll:true});$('query').select();
 }
 $('results').querySelector('.active')?.scrollIntoView({block:'center'});
}
// Keep the list stationary between touchstart, input blur and click. On a
// small phone, a soft keyboard must not cover the only matching result.
function resizeSearch(){
 if(!dialog.classList.contains('searching'))return;
 const vp=window.visualViewport;
 dialog.style.setProperty('--available',(vp?.height||innerHeight)+'px');
 dialog.style.setProperty('--top',(vp?.offsetTop||0)+'px');
}
$('query').addEventListener('focus',()=>{
 if(!matchMedia('(pointer:coarse)').matches)return;
 dialog.classList.add('searching');
 resizeSearch();
});
window.visualViewport?.addEventListener('resize',resizeSearch);
window.visualViewport?.addEventListener('scroll',resizeSearch);
$('filter').onclick=()=>{
 $('selectors').hidden=!$('selectors').hidden;
 $('filter').setAttribute('aria-expanded',String(!$('selectors').hidden));
};
function filters(t){
 $('query').value=$('schoolSelect').value=$('variant').value='';
 tab=t;listEntries();
}
function talk(index=nextLine){
 if(!viewer?.main||!viewer.talks.length)return;
 closeMenu();viewer.play('talk',index);nextLine=(index+1)%viewer.talks.length;
}
function pause(){
 if(!viewer?.main)return;
 viewer.paused=!viewer.paused;viewer.last=performance.now();sync();
}
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
 }catch{toast('当前浏览器不支持全屏，请尝试 F11')}
}

$('choose').onclick=openLibrary;
$('closeLib').onclick=closeMenu;
dialog.onpointerdown=e=>{if(e.target===dialog)e.preventDefault()};
dialog.onclick=e=>{if(e.target===dialog)closeMenu()};
$('query').oninput=$('schoolSelect').onchange=$('variant').onchange=listEntries;
$('query').onkeydown=e=>{
 if(e.key!=='Enter'||e.isComposing||!filtered.length)return;
 // Closing a native dialog restores focus to the opener before keyup.
 e.preventDefault();
 e.stopPropagation();
 select(filtered[0]);
};
for(const b of $('tabs').children)b.onclick=()=>filters(b.dataset.tab);
$('resetList').onclick=()=>filters('all');
$('heart').onclick=()=>{
 if(!current)return;
 const id=current.id;
 if(favorites.has(id)){favorites.delete(id);toast('已取消收藏')}
 else{favorites.add(id);toast('已收藏 '+current.actor+' · '+label(current))}
 save('saved',JSON.stringify([...favorites]));
 renderIdentity();
 const scroll=$('results').scrollTop;
 listEntries();$('results').scrollTop=scroll;
};
$('fullscreen').onclick=fullscreen;
document.onfullscreenchange=()=>icon($('fullscreen'),document.fullscreenElement?'shrink':'expand');
$('pause').onclick=pause;
$('prev').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
$('intro').onclick=()=>{closeMenu();viewer.play(viewer.mode==='intro'?'idle':'intro')};
$('pat').onclick=()=>{closeMenu();viewer.play(viewer.mode==='pat'?'end':'pat')};
$('talk').onclick=()=>talk();
$('talkList').onclick=()=>showLines($('lines').hidden);
$('retry').onclick=()=>viewer&&lastFailed?select(lastFailed):location.reload();
$('reset').onclick=()=>{viewer.resetCamera();sync();toast('已恢复默认镜头')};
$('speed').onchange=e=>{viewer.speed=Number(e.target.value);voice.speed(viewer.speed)};
$('zoom').oninput=e=>{viewer.zoom=Number(e.target.value)/100;viewer.dirty=true;sync()};
$('drag').onchange=e=>{viewer.drag=e.target.checked;sync()};
$('follow').onchange=e=>{viewer.follow=e.target.checked;sync()};
window.addEventListener('keydown',e=>{
 if(e.isComposing||e.metaKey||e.ctrlKey)return;
 if(e.altKey&&e.code==='KeyW'){e.preventDefault();if(!e.repeat)openLibrary();return}
 if(dialog.open&&e.code==='KeyH'&&!e.target.matches('input,select')){closeMenu();return}
 if(dialog.open||e.altKey)return;
 if(e.key==='Escape'){closeMenu();return}
 if(e.target.matches('input,select')||!viewer?.main||!current)return;
 if(e.code==='KeyM'&&!e.repeat){e.preventDefault();music.toggle();return}
 if(e.code==='KeyF'){fullscreen();return}
 if(studio.branch!=='lobby'){
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)studio.togglePause()}
  return;
 }
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)pause()}
 else if(e.key==='ArrowLeft')step(-1);
 else if(e.key==='ArrowRight')step(1);
 else if(e.code==='KeyT'&&!e.repeat)talk();
});

async function init(){
 $('controls').hidden=true;
 const initBranch=studio.initialRoute();
 if(initBranch.mode!=='lobby')music.setOverride(337);
 const r=await fetch('./library.json?v=ml4');
 if(!r.ok)throw Error('记忆大厅资料未能载入，请刷新重试。');
 library=await r.json();
 music.load(library);
 prepare();
 activate(createSlot($('scene')));
 await select(library.find(x=>x.id===get('last'))||library[0]);
 if(initBranch.mode!=='lobby')await studio.setBranch(initBranch.mode,initBranch.id,initBranch.combo);
}
init().catch(failure);
