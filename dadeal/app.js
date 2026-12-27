import {createMusic} from './music.js?v=ml3';
import {Viewer} from "./viewer.js?v=ml2";

const $=id=>document.getElementById(id);
const icons={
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
let library=[], favorites=new Set(), current=null, pending=null, tab='all', generation=0, viewer;
let filtered=[], nextLine=0, toastTimer, peekTimer;
const FACE_COLUMNS=17;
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
const label=item=>item.note?item.note:item.label;
function toast(text){
 clearTimeout(toastTimer);
 $('toast').hidden=false;$('toast').textContent=text;
 toastTimer=setTimeout(()=>$('toast').hidden=true,1550);
}
const music=createMusic({$,icon,get,save,toast});
function popup(id){
 const show=id&&$(id).hidden;
 for(const k of ['options','lines','musicPanel'])$(k).hidden=!(id===k&&show);
 $('settings').classList.toggle('on',!$('options').hidden);
 $('music').setAttribute('aria-expanded',String(!$('musicPanel').hidden));
}
function quiet(enable){
 popup();
 document.body.classList.toggle('quiet',enable);
 document.querySelectorAll('.chrome').forEach(el=>el.inert=enable);
 $('restore').hidden=!enable;
 $('restore').classList.toggle('peek',enable);
 clearTimeout(peekTimer);
 if(enable)peekTimer=setTimeout(()=>$('restore').classList.remove('peek'),1800);
}
function failure(e){
 music.clear();
 $('loading').hidden=true;$('error').hidden=false;
 $('reason').textContent=e.message||String(e);
 quiet(false);
}
function sync(){
 if(!viewer?.main)return;
 const v=viewer;
 music.pauseScene(v.paused);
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
async function select(item){
 if(!item||!viewer)return;
 dialog.close();popup();quiet(false);
 const seq=++generation;
 pending=item;$('error').hidden=true;
 $('message').textContent='正在载入 '+item.actor+' · '+label(item);
 $('loading').hidden=false;$('controls').hidden=true;
 try{
   await viewer.load(item);
   if(seq!==generation)return;
   current=item;pending=null;nextLine=0;
   music.select(item);
   renderIdentity();
   $('loading').hidden=true;$('controls').hidden=false;
   save('last',item.id);
 }catch(e){
   if(seq!==generation)return;
   failure(e);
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
   item.hay=norm([item.id,item.actor,item.code,item.school,item.label,item.note,item.aliases].join('|'));
 }
 for(const name of schools.keys())$('schoolSelect').add(new Option(name,name));
 for(const name of skins)$('variant').add(new Option(name,name));
 library.sort((a,b)=>nameOrder.compare(a.actor,b.actor));
 $('libraryCount').textContent=library.length+' 组';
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
 $('resultCount').textContent=filtered.length+' / '+library.length+' 组大厅';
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
 if(dialog.open){dialog.close();return}
 quiet(false);viewer?.cancelHold();
 listEntries();dialog.showModal();
 $('query').focus({preventScroll:true});$('query').select();
 $('results').querySelector('.active')?.scrollIntoView({block:'center'});
}
function filters(t){
 $('query').value=$('schoolSelect').value=$('variant').value='';
 tab=t;listEntries();
}
function talk(index=nextLine){
 if(!viewer?.main||!viewer.talks.length)return;
 popup();viewer.play('talk',index);nextLine=(index+1)%viewer.talks.length;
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

$('open').onclick=$('choose').onclick=openLibrary;
$('closeLib').onclick=()=>dialog.close();
dialog.onclick=e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX>r.right||e.clientY<r.top||e.clientX<r.left||e.clientY>r.bottom)dialog.close();
};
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
 if(tab==='saved')listEntries();
};
$('music').onclick=()=>popup('musicPanel');
$('settings').onclick=()=>popup('options');
$('hide').onclick=()=>quiet(true);
$('restore').onclick=()=>quiet(false);
$('fullscreen').onclick=fullscreen;
document.onfullscreenchange=()=>icon($('fullscreen'),document.fullscreenElement?'shrink':'expand');
$('pause').onclick=pause;
$('prev').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
$('intro').onclick=()=>viewer.play(viewer.mode==='intro'?'idle':'intro');
$('pat').onclick=()=>viewer.play(viewer.mode==='pat'?'end':'pat');
$('talk').onclick=()=>talk();
$('talkList').onclick=()=>popup('lines');
$('retry').onclick=()=>viewer&&pending?select(pending):location.reload();
$('reset').onclick=()=>{viewer.resetCamera();sync();toast('已恢复默认镜头')};
$('speed').onchange=e=>viewer.speed=Number(e.target.value);
$('zoom').oninput=e=>{viewer.zoom=Number(e.target.value)/100;viewer.dirty=true;sync()};
$('drag').onchange=e=>{viewer.drag=e.target.checked;sync()};
$('follow').onchange=e=>{viewer.follow=e.target.checked;sync()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>popup());
window.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.popup,#settings,#talkList,#music'))popup();
});
$('scene').addEventListener('click',e=>{
 if(document.body.classList.contains('quiet')&&!viewer?.drag&&!viewer?.near(viewer.world(e)))quiet(false);
});
window.addEventListener('keydown',e=>{
 if(e.isComposing||e.metaKey||e.ctrlKey)return;
 if(e.altKey&&e.code==='KeyW'){e.preventDefault();openLibrary();return}
 if(dialog.open||e.altKey)return;
 if(e.key==='Escape'){quiet(false);return}
 if(e.target.matches('input,select')||!viewer?.main||pending)return;
 if(e.code==='KeyM'&&!e.repeat){e.preventDefault();music.toggle();return}
 if(e.code==='Space'&&e.target.closest('#musicPanel, #music'))return;
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)pause()}
 else if(e.key==='ArrowLeft')step(-1);
 else if(e.key==='ArrowRight')step(1);
 else if(e.code==='KeyF')fullscreen();
 else if(e.code==='KeyH')quiet(!document.body.classList.contains('quiet'));
 else if(e.code==='KeyT')talk();
});

async function init(){
 $('controls').hidden=true;
 const r=await fetch('./library.json');
 if(!r.ok)throw Error('记忆大厅资料未能载入，请刷新重试。');
 library=await r.json();
 music.load(library);
 prepare();
 viewer=new Viewer($('scene'),(type,e)=>type==='error'?failure(e):sync());
 await select(library.find(x=>x.id===get('last'))||library[0]);
}
init().catch(failure);
