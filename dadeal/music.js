// Hosted MP3 BGM tracks live under ./music/<name>.mp3 on both the online site
// and the local player, with optional local-directory override as fallback.
const ascii=new TextDecoder('ascii');
const AC=window.AudioContext||window.webkitAudioContext;
const local=['127.0.0.1','localhost'].includes(location.hostname);
const TRACK_NAMES={Theme_337:'Step by Step (Night Arrange)'};
const titleOf=n=>TRACK_NAMES[n]||n.replace(/^Theme_/,'Theme ').replaceAll('_',' ');
const cleanVolume=n=>Math.max(0,Math.min(100,Number.isFinite(n)?n:30));

function isAudioPayload(buf){
  if(buf.byteLength<4)return false;
  const u8=new Uint8Array(buf,0,4);
  if(u8[0]===0x4f&&u8[1]===0x67&&u8[2]===0x67&&u8[3]===0x53)return true; // OggS
  if(u8[0]===0x49&&u8[1]===0x44&&u8[2]===0x33)return true; // ID3
  if(u8[0]===0xff&&(u8[1]&0xe0)===0xe0)return true; // MP3 frame sync
  return false;
}

async function matchDirectory(files,names){
  const found=new Map(), numeric=new Map(), wanted=new Map();
  for(const name of names){
    wanted.set(name.toLowerCase()+'.ogg',name);
    wanted.set(name.toLowerCase()+'.mp3',name);
  }
  let catalog;
  for(const file of files){
    const key=file.name.toLowerCase();
    if(wanted.has(key)){
      const target=wanted.get(key);
      if(!found.has(target)||key.endsWith('.ogg'))found.set(target,file);
    }else if(key==='mediacatalog.bytes')catalog=file;
    else if(/^\d+_\d+$/.test(key)){
      const keyId=key.split('_')[1];
      if(!numeric.has(keyId))numeric.set(keyId,[]);
      numeric.get(keyId).push(file);
    }
  }
  if(catalog&&catalog.size<16*1024*1024){
    const buffer=await catalog.arrayBuffer();
    const bytes=new DataView(buffer),str=ascii.decode(buffer);
    const pattern=/(?:GameData|Prologue)\\Audio\\BGM\\([A-Za-z0-9_ -]+)\.ogg/gi;
    for(const m of str.matchAll(pattern)){
      const name=m[1],leaf=name+'.ogg',off=m.index+m[0].length+8;
      const end=off+leaf.length;
      if(!names.has(name)||str.slice(off,end)!==leaf||end+12>buffer.byteLength)continue;
      if(bytes.getUint32(end+4,true)!==0)continue;
      const candidates=numeric.get(String(bytes.getUint32(end+8,true)))||[];
      for(const file of candidates){
        const f=file.handle?await file.handle.getFile():file;
        if(f.size===bytes.getUint32(end,true)){found.set(name,f);break}
      }
    }
  }
  return found;
}

// Use a read-only picker where possible; never enumerate unrelated subfolders.
async function directoryFiles(folder,depth=0){
  const files=[];
  for await(const [name,handle] of folder.entries()){
    // Only descend into the two known exported music folders.
    if(handle.kind==='directory'&&depth===0&&/^(gamedata|prologue)$/i.test(name)){
      try{
        const audio=await handle.getDirectoryHandle('Audio');
        files.push(...await directoryFiles(await audio.getDirectoryHandle('BGM'),1));
      }catch{}
    }else if(handle.kind==='directory'&&name.toLowerCase()==='catalog'){
      try{files.push(await (await handle.getFileHandle('MediaCatalog.bytes')).getFile())}catch{}
    }else if(handle.kind==='file'&&(/\.(ogg|mp3)$/i.test(name)||name.toLowerCase()==='mediacatalog.bytes')){
      files.push(await handle.getFile());
    }else if(handle.kind==='file'&&/^\d+_\d+$/.test(name)){
      // Delay opening non-OGG assets: use the numeric catalog suffix first.
      files.push({name,handle});
    }
  }
  return files;
}

export function createMusic({$,icon,get,save,toast}){
  let duck,voiced=false;
  let ctx,gain,source,config,item,track,active,serial=0,request,enabled=get('music')!=='off',paused=false;
  let overrideId=null;
  const listeners=new Set();
  let files=new Map(),busy=false,failure='',titles=new Set(),initial=true;
  const volume=$('musicVolume');
  volume.value=cleanVolume(Number(get('musicVolume')??30));
  const updateVolume=()=>{
    $('volumeValue').value=volume.value+'%';
    if(ctx&&gain)gain.gain.setTargetAtTime((+volume.value/100)*(track?.[3]??1),ctx.currentTime,.025);
  };
  volume.oninput=()=>{updateVolume();save('musicVolume',volume.value)};
  updateVolume();

  const resolveTrack=()=>overrideId!=null?config?.tracks[String(overrideId)]:config?.tracks[config.lobbies[item?.id]];
  const isPaused=()=>overrideId!=null?false:paused;
  const hosted=()=>!!track&&(!local||overrideId!=null||item?.localBgm===track[0]);
  const available=()=>!!track&&(files.has(track[0])||hosted());
  function emit(){
    const playing=!!source&&enabled&&!isPaused()&&ctx?.state==='running';
    const info={enabled,playing,available:available(),trackName:track?titleOf(track[0]):'',active,overrideId};
    for(const fn of listeners)fn(info);
  }
  function refresh(){
    const effPaused=isPaused();
    const playing=!!source&&enabled&&!effPaused&&ctx?.state==='running';
    $('music').classList.toggle('playing',playing);
    $('music').title=playing?'正在播放 · '+titleOf(active):'背景音乐 (M)';
    $('trackTitle').textContent=track?titleOf(track[0]):initial?'读取曲目…':'暂无对应曲目';
    $('musicToggle').disabled=!track||busy;
    icon($('musicToggle'),enabled&&available()?'pause':'play');
    $('musicToggle').title=enabled&&available()?'关闭音乐 (M)':available()?'播放音乐 (M)':'选择本机曲库';
    $('musicToggle').setAttribute('aria-label',$('musicToggle').title);
    const modeHint=overrideId!=null?'2D/3D 默认夜间配乐':'随大厅切换';
    $('trackState').textContent=failure||(busy?'正在匹配本机曲库…':!track?modeHint:
      !available()?'尚未连接本机曲库':!enabled?'已就绪 · '+modeHint:effPaused?'随画面暂停':
      !source?'正在载入…':active!==track[0]?'正在切换配乐…':ctx?.state!=='running'?'等待浏览器允许播放':'正在播放 · 循环');
    $('musicPicker').hidden=available()&&!failure&&!files.size;
    $('musicImport').disabled=busy;
    $('musicImport').textContent=files.size?'更换曲库 · '+files.size+' / '+titles.size+' 首':'选择本机曲库';
    emit();
  }
  let warm=null;
  const tails=new Set();
  function cancelPrepare(){
    warm?.controller.abort();warm=null;
  }
  async function decode(name,file,signal){
    let data;
    if(file)data=await file.arrayBuffer();
    else{
      const base='./music/'+encodeURIComponent(name);
      let response=await fetch(base+'.mp3',{signal});
      if(!response.ok&&local&&response.status===404){
        response=await fetch(base+'.ogg',{signal});
      }
      if(!response.ok)throw Error('BGM '+response.status);
      data=await response.arrayBuffer();
    }
    signal.throwIfAborted();
    if(!isAudioPayload(data))throw Error('Invalid audio');
    return ctx.decodeAudioData(data);
  }
  // Decoding is speculative: it cannot change the audible gain or source.
  function prepare(next){
    cancelPrepare();
    const name=config?.tracks[config.lobbies[next.id]]?.[0];
    if(!enabled||!ctx||!name||name===active)return;
    const file=files.get(name);
    if(!file&&local&&next.localBgm!==name)return;
    const controller=new AbortController();
    warm={name,controller,buffer:decode(name,file,controller.signal).catch(()=>null)};
  }
  function stop(){
    cancelPrepare();serial++;request?.abort();request=null;
    if(source){source.stop();source.disconnect();gain.disconnect();source=null;gain=null}
    for(const node of tails)node.stop();
    tails.clear();active=null;
  }
  let armed=false;
  function unlock(){
    if(!enabled||isPaused()||!ctx)return;
    if(ctx.state==='running'){disarm();return}
    ctx.resume().then(()=>{if(ctx?.state==='running')disarm();refresh()}).catch(()=>{});
  }
  function arm(){
    if(armed)return;armed=true;
    window.addEventListener('pointerdown',unlock,true);
    window.addEventListener('keydown',unlock,true);
  }
  function disarm(){
    if(!armed)return;armed=false;
    window.removeEventListener('pointerdown',unlock,true);
    window.removeEventListener('keydown',unlock,true);
  }
  function wake(interactive=false){
    if(!ctx){
      ctx=new AC();
      duck=ctx.createGain();duck.gain.value=voiced ? .37 : 1;
      duck.connect(ctx.destination);
      ctx.onstatechange=()=>{if(ctx?.state==='running')disarm();refresh()};
    }
    if(ctx.state!=='running'&&!isPaused()){
      arm();
      ctx.resume().then(()=>{if(ctx?.state==='running')disarm();refresh()}).catch(()=>{
        if(interactive)failure='请再次点击播放';
        refresh();
      });
    }
  }
  function retire(node,level,now,duration){
    tails.add(node);
    node.onended=()=>{tails.delete(node);node.disconnect();level.disconnect()};
    const g=level.gain;
    if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);
    else{
      const old=g.value;
      g.cancelScheduledValues(now);g.setValueAtTime(old,now);
    }
    g.linearRampToValueAtTime(0,now+duration);
    node.stop(now+duration);
  }
  async function play(){
    if(!enabled||!available()){stop();refresh();return}
    try{wake()}catch{failure='浏览器未开启音频';enabled=false;refresh();return}
    const ticket=++serial,name=track[0],file=files.get(name);
    request?.abort();request=null;
    if(source&&active===name){cancelPrepare();updateVolume();refresh();return}
    const ready=warm?.name===name?warm:null;
    if(ready)warm=null;else cancelPrepare();
    const controller=request=ready?.controller??new AbortController();
    refresh();
    try{
      const buffer=await (ready?.buffer??decode(name,file,controller.signal));
      if(ticket!==serial)return;
      if(!buffer)throw Error('BGM decode');
      const next=ctx.createBufferSource(),level=ctx.createGain();
      next.buffer=buffer;next.loop=true;
      const [,start,end]=track;
      const until=end>0?Math.min(end,buffer.duration):buffer.duration;
      next.loopStart=start>=0&&start<until?start:0;
      next.loopEnd=until;
      const now=ctx.currentTime,duration=source ? .24 : .38;
      level.gain.setValueAtTime(0,now);
      level.gain.linearRampToValueAtTime((+volume.value/100)*(track[3]??1),now+duration);
      next.connect(level);level.connect(duck);next.start(now);
      // Start the replacement first, then drain the old song. An unchanged
      // track never gets here and keeps its original playback clock.
      if(source)retire(source,gain,now,duration);
      source=next;gain=level;active=name;
    }catch(e){
      if(ticket!==serial)return;
      if(source)failure='新曲无法载入，继续播放上一首';
      else{failure='曲目载入失败，请稍后重试或检查网络';enabled=false;stop()}
      toast(failure);
    }
    refresh();
  }

  async function importFiles(list){
    if(!config||busy)return;
    busy=true;failure='';refresh();
    try{
      const result=await matchDirectory(list,titles);
      if(!result.size)throw Error('No tracks');
      files=result;stop();
      toast('已匹配 '+files.size+' / '+titles.size+' 首本地音乐');
      if(available()){wake(true);enabled=true;save('music','on');play()}
      else failure='该目录中没有当前曲目';
    }catch{failure='未找到可用曲目，请选择音乐目录或 MediaPatch';toast(failure)}
    finally{busy=false;refresh()}
  }
  async function choose(){
    if(!config||busy)return;
    try{
      wake(true);
      if(!window.showDirectoryPicker){$('musicFiles').click();return}
      const folder=await window.showDirectoryPicker({mode:'read'});
      busy=true;refresh();
      const list=await directoryFiles(folder);busy=false;
      await importFiles(list);
    }catch(e){
      busy=false;refresh();
      if(e.name!=='AbortError')$('musicFiles').click();
    }
  }
  $('musicImport').onclick=choose;
  $('musicFiles').onchange=e=>{
    const list=Array.from(e.target.files);e.target.value='';
    if(list.length)importFiles(list);
  };
  function toggle(){
    if(busy||!track)return;
    if(enabled&&available()){
      if(ctx&&ctx.state!=='running'&&!isPaused()){wake(true);return}
      enabled=false;save('music','off');disarm();stop();ctx?.suspend().catch(()=>{});refresh();return;
    }
    if(!available()){choose();return}
    try{wake(true);failure='';enabled=true;save('music','on');play()}
    catch{failure='浏览器未开启音频';enabled=false;refresh()}
  }
  $('musicToggle').onclick=toggle;
  function syncActiveTrack(){
    track=resolveTrack();
    if(!track||!enabled||!available()){stop();refresh();return}
    if(ctx&&enabled){
      if(isPaused())ctx.suspend().catch(()=>{});
      else wake();
    }
    play();
  }
  function select(next){
    item=next;failure='';
    if(overrideId!=null){refresh();return}
    syncActiveTrack();
  }
  function setOverride(trackId){
    const nextId=trackId==null?null:String(trackId);
    if(overrideId===nextId)return;
    overrideId=nextId;failure='';
    syncActiveTrack();
  }
  function pauseScene(value){
    paused=value;
    if(ctx&&enabled){
      if(isPaused())ctx.suspend().catch(()=>{});
      else wake();
    }
    refresh();
  }
  async function load(){
    try{
      const r=await fetch('./bgm.json?v=ml5');
      if(!r.ok)throw Error('BGM map');
      config=await r.json();
      titles=new Set(Object.values(config.tracks).map(t=>t[0]));
      initial=false;syncActiveTrack();
    }catch{initial=false;failure='曲目表加载失败，请刷新';refresh()}
  }
  window.addEventListener('pagehide',()=>{enabled=false;disarm();stop();refresh()});
  refresh();
  function speaking(value){
    voiced=value;
    if(duck)duck.gain.setTargetAtTime(value ? .37 : 1,ctx.currentTime,value ? .055 : .2);
  }
  function onChange(fn){
    if(typeof fn!=='function')return()=>{};
    listeners.add(fn);
    emit();
    return()=>listeners.delete(fn);
  }
  return {load,select,setOverride,onChange,toggle,pauseScene,prepare,cancelPrepare,speaking,clear:()=>select(null)};
}
