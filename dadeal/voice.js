// One pack per active lobby. Each range is one complete, independent MP3.
// No BGM is part of this manifest. Playback follows the Spine track clock,
// not a wall-clock timeout, so pause, slow motion and dropped frames work.
export function createVoice({$,get,save,speaking}){
 const toggle=$('voiceOn'),volume=$('voiceVolume'),status=$('voiceStatus');
 let library,scene,ctx,gain,source,request,pack,loading,paused=false,rate=1;
 let stamp=0,sequence=[],cursor=0,clock=0;
 // [track ms, byte start, byte end, duration ms?, zh-CN?].
 // Subtitles and audio share a cue, not a separate wall-clock timer.
 // Kivo Wiki contributors via StuArchive · CC BY-NC-SA 4.0. Matched,
 // line-broken and supplemented with new translations. See Sounds.
 const subs=$('captions'),subOn=$('captionOn');
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let track=null,displayed='',pageCue=null,pages=[],charEls=[],rowStarts=[],revealed=0;
 subOn.checked=get('captions')!=='off';
 function paint(text,shown=Infinity){
   if(text!==displayed){
     displayed=text;charEls=[];rowStarts=[];revealed=0;
     if(!text){subs.replaceChildren();return}
     let idx=0;
     const rows=text.split('\n').map(line=>{
       const row=document.createElement('div');
       const start=idx;
       rowStarts.push([row,start]);
       const nodes=Array.from(line).map(ch=>{
         const el=document.createElement('span');
         // Some CJK fonts put the ellipsis at the baseline. Keep the
         // real punctuation for assistive technology, but centre its dots.
         el.className=ch==='…'?'dots ch':'ch';
         el.textContent=ch;
         charEls.push(el);idx++;
         return el;
       });
       row.replaceChildren(...nodes);
       return row;
     });
     subs.replaceChildren(...rows);
   }
   if(!text)return;
   const target=Math.max(0,Math.min(charEls.length,shown));
   if(target===revealed&&revealed>0)return;
   if(target>revealed){
     for(let i=revealed;i<target;i++)charEls[i].classList.add('on');
   }else{
     for(let i=target;i<revealed;i++)charEls[i].classList.remove('on');
   }
   for(let r=0;r<rowStarts.length;r++){
     const [row,start]=rowStarts[r];
     row.classList.toggle('pending',r>0&&target<=start);
   }
   revealed=target;
 }
 function paginate(cue){
   // Keep the game line breaks where possible. For a narrow screen,
   // split again near punctuation without moving the first baseline.
   const max=Math.max(6,Math.floor(subs.clientWidth/parseFloat(getComputedStyle(subs).fontSize)-1.5));
   const rows=[];
   for(let line of cue[4].split('\n')){
     while(line.length>max){
       let pos=Math.ceil(line.length/Math.ceil(line.length/max));
       for(let j=pos;j>pos*.6;j--){
         if(/[。！？，；、…!?]/.test(line[j-1])){pos=j;break}
       }
       while(pos<max&&/[。！？，；、…!?）”」]/.test(line[pos]))pos++;
       while(pos>1&&/[。！？，；、…!?）”」]/.test(line[pos]))pos--;
       rows.push(line.slice(0,pos));line=line.slice(pos);
     }
     rows.push(line);
   }
   pages=[];
   let total=0;
   for(let i=0;i<rows.length;i+=2){
     const text=rows.slice(i,i+2).join('\n');
     const chars=Array.from(text).filter(c=>c!=='\n').length;
     total+=Math.max(1,chars);pages.push({text,chars,start:0,end:total});
   }
   let prev=0;
   for(const page of pages){
     page.start=prev;
     page.end=cue[3]*page.end/total;
     prev=page.end;
   }
   pageCue=cue;
 }
 function subtitle(){
   if(!track||!subOn.checked)return paint('');
   const rows=scene?.tracks[track];
   if(!rows)return paint('');
   const ms=clock*1000+2;
   let cue=null;
   for(const row of rows){if(row[0]>ms)break;cue=row}
   if(!cue?.[4])return paint('');
   const elapsed=ms-cue[0];
   if(elapsed>=cue[3]+160)return paint('');
   if(cue!==pageCue)paginate(cue);
   const page=pages.find(p=>elapsed<p.end)||pages.at(-1);
   if(reduceMotion.matches)return paint(page.text,page.chars);
   const dur=Math.max(1,page.end-page.start);
   const step=Math.min(46,Math.max(18,(dur*.72)/Math.max(1,page.chars)));
   const shown=Math.min(page.chars,Math.max(1,Math.floor(Math.max(0,elapsed-page.start)/step)+1));
   paint(page.text,shown);
 }
 subOn.onchange=()=>{save('captions',subOn.checked?'on':'off');subtitle()};
 new ResizeObserver(()=>{pageCue=null;subtitle()}).observe(subs);
 toggle.checked=get('voice')!=='off';
 volume.value=get('voiceVolume')??'78';
 function level(){
   $('voiceValue').value=volume.value+'%';
   if(gain)gain.gain.setTargetAtTime(+volume.value/100,ctx.currentTime,.018);
   speaking(!!source&&+volume.value>0);
 }
 volume.oninput=()=>{level();save('voiceVolume',volume.value)};
 level();
 function describe(){
   status.textContent=!toggle.checked?'角色语音已关闭':!library?'正在读取语音表…':
     !scene?'此大厅没有对话轨道':pack?'轻点画面或按 T 播放对话':'正在载入角色语音…';
 }
 async function readIndex(){
   const r=await fetch('./voices.json?v=ml8');
   if(!r.ok)throw Error('voice index');
   return r.json();
 }
 let index=readIndex().catch(()=>null);
 function stopLine(){
   if(source){
     source.onended=null;
     source.stop();source.disconnect();source=null;
     speaking(false);
   }
 }
 function stopAudio(){
   stamp++;stopLine();sequence=[];cursor=0;
 }
 function stop(){
   stopAudio();clock=0;track=pageCue=null;pages=[];paint('');
 }
 function clear(){
   stop();request?.abort();request=null;
   loading=null;pack=null;scene=null;
 }
 function fetchPack(){
   if(pack)return Promise.resolve(pack);
   if(loading)return loading;
   if(!scene||!toggle.checked)return Promise.resolve(null);
   const controller=request=new AbortController(),target=scene;
   const task=(async()=>{
     try{
       const r=await fetch('./voice/'+encodeURIComponent(target.file),{signal:controller.signal});
       if(!r.ok)throw Error('voice data');
       const b=await r.arrayBuffer();
       if(b.byteLength!==target.bytes)throw Error('short voice pack');
       if(controller.signal.aborted)return null;
       pack=b;describe();return b;
     }catch{
       if(!controller.signal.aborted)status.textContent='语音未载入，播放对话时重试';
       return null;
     }finally{if(request===controller)loading=null}
   })();
   loading=task;return task;
 }
 let selected=null;
 async function select(item){
   clear();selected=item;describe();
   library=await index;
   if(selected!==item)return;
   if(!library){status.textContent='语音表不可用，请刷新重试';return}
   scene=library[item.id];describe();subtitle();
   if(!navigator.connection?.saveData)fetchPack();
 }
 function pauseScene(value){
   paused=value;
   if(!ctx)return;
   if(paused||document.hidden){
     if(ctx.state!=='closed')ctx.suspend().catch(()=>{});
   }else if(ctx.state!=='running'&&toggle.checked){
     ctx.resume().catch(()=>{status.textContent='请再次点按对话'});
   }
 }
 function speed(value){
   rate=value;
   if(source)source.playbackRate.setValueAtTime(rate,ctx.currentTime);
 }
 function tick(seconds){
   clock=seconds;
   if(paused||document.hidden)return;
   subtitle();
   if(!ctx)return;
   while(cursor<sequence.length&&sequence[cursor].at<=seconds+.002){
     const cue=sequence[cursor];
     if(!cue.done)break;
     cursor++;
     if(!cue.buffer)continue;
     if(cursor<sequence.length&&sequence[cursor].at<=seconds)continue;
     const late=Math.max(0,seconds-cue.at);
     if(late>=cue.buffer.duration)continue;
     stopLine();
     const node=source=ctx.createBufferSource();
     node.buffer=cue.buffer;node.playbackRate.value=rate;
     node.connect(gain);
     node.onended=()=>{
       node.disconnect();
       if(node===source){source=null;speaking(false)}
     };
     speaking(+volume.value>0);
     node.start(0,late<.15?late:0);
   }
 }
 async function action(name){
   stop();
   track=name;
   if(!name||!toggle.checked)return;
   const serial=stamp;
   try{
     if(!ctx){
       ctx=new AudioContext();
       gain=ctx.createGain();gain.gain.value=+volume.value/100;
       gain.connect(ctx.destination);
     }
     // Called in the trusted click/keypress task, before awaiting network.
     pauseScene(false);
     if(!library)await index;
     if(serial!==stamp)return;
     const lines=scene?.tracks[name];
     if(!lines)return;
     const bytes=await fetchPack();
     if(serial!==stamp||!bytes)return;
     sequence=lines.map(([ms,lo,hi])=>({at:ms/1000,lo,hi,done:false}));
     for(const cue of sequence){
       if(serial!==stamp)return;
       try{
         cue.buffer=await ctx.decodeAudioData(bytes.slice(cue.lo,cue.hi));
       }catch{
         if(serial===stamp)status.textContent='有一条语音无法解码';
       }
       if(serial!==stamp)return;
       cue.done=true;tick(clock);
     }
   }catch{if(serial===stamp)status.textContent='无法播放语音，请检查浏览器音频权限'}
 }
 toggle.onchange=()=>{
   save('voice',toggle.checked?'on':'off');
   if(toggle.checked)fetchPack();
   else{stopAudio();request?.abort();request=null;loading=null;pack=null}
   describe();
 };
 document.addEventListener('visibilitychange',()=>pauseScene(paused));
 window.addEventListener('pagehide',stop);
 return {select,clear:()=>{selected=null;clear()},action,tick,pauseScene,speed};
}

