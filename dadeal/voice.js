// One pack per active lobby. Each range is one complete, independent MP3.
// No BGM is part of this manifest. Playback follows the Spine track clock,
// not a wall-clock timeout, so pause, slow motion and dropped frames work.
export function createVoice({$,get,save,speaking}){
 const toggle=$('voiceOn'),volume=$('voiceVolume'),status=$('voiceStatus');
 let library,scene,ctx,gain,source,request,pack,loading,paused=false,rate=1;
 let stamp=0,sequence=[],cursor=0,clock=0;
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
   status.textContent=!toggle.checked?'已关闭':!library?'正在读取语音表…':
     !scene?'此大厅没有对话轨道':pack?'轻点画面或按 T 播放对话':'正在载入角色语音…';
 }
 async function readIndex(){
   const r=await fetch('./voices.json?v=ml5');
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
 function stop(){
   stamp++;stopLine();sequence=[];cursor=0;clock=0;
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
   scene=library[item.id];describe();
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
   if(!ctx||paused||document.hidden)return;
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
   else{stop();request?.abort();request=null;loading=null;pack=null}
   describe();
 };
 document.addEventListener('visibilitychange',()=>pauseScene(paused));
 window.addEventListener('pagehide',stop);
 return {select,clear:()=>{selected=null;clear()},action,tick,pauseScene,speed};
}

