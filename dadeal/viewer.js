// Local Spine 4.2 scene player. Nothing is written back to skeleton data or textures.
import {OfficialLobbyFX} from './official-fx.js?v=ml2';
const sp = window.spine;
const clamp = (x,a,b) => Math.max(a, Math.min(b,x));
// Some older animations have FX outside the actual painted backplate.
// Do not use those FX extents to fit a wide display.
const narrowPlates=new Set([
  'Kaede','CH0266','Izuna','Ayane','Chise','Fuuka','Hibiki','Utaha','Hasumi',
  'Hihumi','Hina','CH0230','Iori','Mashiro','Tomoe','Mutsuki','CH0196','Asuna',
  'Chinatsu','Yoshimi','Kayoko','Cherino','Haruna','CH0337','Kotama','CH0257','CH0317'
].map(name=>name+'_home'));
function findBone(skeleton, ...names) {
  const wanted = names.map(n=>n.toLowerCase());
  return skeleton.bones.find(b=>wanted.includes(b.data.name.toLowerCase()));
}
async function read(url,signal) {
  const r=await fetch(url,{signal});
  if(!r.ok) throw Error("文件读取失败："+url);
  return r;
}
async function image(url,signal) {
  const img = new Image();
  const abort=()=>{img.removeAttribute('src')};
  signal.addEventListener('abort',abort,{once:true});
  try {
    signal.throwIfAborted();
    img.src=url;
    await img.decode();
    signal.throwIfAborted();
    return img;
  } finally { signal.removeEventListener('abort',abort); }
}

export class Viewer{
  constructor(canvas, notify) {
    this.el=canvas;
    this.notify=notify;
    this.layers=[];
    this.speed=1;
    this.paused=false;
    this.drag=false;
    this.follow=true;
    this.pointer=null;
    this.held=null;
    this.mode='idle';
    this.talkNum=0;
    this.last=0;
    this.offset={x:0,y:0};
    this.zoom=1;
    this.view={x:0,y:960,w:3200,h:1920};
    sp.GLTexture.DISABLE_UNPACK_PREMULTIPLIED_ALPHA_WEBGL=true;
    const opts={alpha:false,antialias:true,powerPreference:'high-performance'};
    const gl=this.gl=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
    if(!gl) throw Error('浏览器未开启 WebGL，请先启用硬件加速。');
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    this.ctx=new sp.ManagedWebGLRenderingContext(gl);
    this.shader=sp.Shader.newTwoColoredTextured(this.ctx);
    // Apply the stock Spine two-colour tint before decoding RGB. The atlas
    // and alpha remain straight; lighting blends in linear HDR, not sRGB8.
    const frag=this.shader.fsSource.replace(/gl_FragColor\.rgb\s*=\s*([^;]+);/,
      'gl_FragColor.rgb = pow(max($1, vec3(0.0)), vec3(2.2));');
    if(frag===this.shader.fsSource)throw Error('Spine 4.2 着色器版本不符');
    this.linearShader=new sp.Shader(this.ctx,this.shader.vsSource,frag);
    this.batcher=new sp.PolygonBatcher(this.ctx,true);
    this.renderer=new sp.SkeletonRenderer(this.ctx,true);
    this.renderer.premultipliedAlpha=false;
    this.camera=new sp.OrthoCamera(3200,1920);
    this.fx=new OfficialLobbyFX(gl);
    this.effects=null;
    this.events();
    this.tick=t=>{
      const delta=this.last ? clamp((t-this.last)/1000,0,.065) : 0;
      this.last=t;
      if(!document.hidden && !this.el.hidden && !this.el.inert && this.main && !gl.isContextLost()){
        const resized=this.viewport();
        if(!this.paused||this.dirty||resized){
          try {this.draw(this.paused?0:delta*this.speed);}
          catch (e) {this.clear();this.notify('error',e);}
        }
      }
      requestAnimationFrame(this.tick);
    };
    requestAnimationFrame(this.tick);
  }

  async readLayer(layer,signal) {
    const [text,bytes,pages] = await Promise.all([
      read(layer.url+'a',signal).then(r=>r.text()),
      read(layer.url+'s',signal).then(r=>r.arrayBuffer()).then(async bytes=>{
        if(!layer.gzip)return bytes;
        if(typeof DecompressionStream==='undefined')throw Error('当前浏览器不支持解压大厅骨骼，请更新浏览器。');
        const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
        return new Response(stream).arrayBuffer();
      }),
      Promise.all(Object.entries(layer.pages).map(async ([name,url])=>[name,await image(url,signal)]))
    ]);
    signal.throwIfAborted();
    const atlas = new sp.TextureAtlas(text.replace(/^\uFEFF/,''));
    const images=new Map(pages);
    try {
      for(const p of atlas.pages){
        const img=images.get(p.name);
        if(!img||img.naturalWidth>this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE))throw Error('无法载入图集页：'+p.name);
        p.setTexture(new sp.GLTexture(this.ctx,img));
      }
      const data=new sp.SkeletonBinary(new sp.AtlasAttachmentLoader(atlas)).readSkeletonData(new Uint8Array(bytes));
      const skeleton=new sp.Skeleton(data);
      const config=new sp.AnimationStateData(data);
      config.defaultMix=.22;
      const state=new sp.AnimationState(config);
      const idle=data.animations.find(a=>/^idle(_01)?$/i.test(a.name))?.name;
      const start=data.animations.find(a=>/^start_idle_0?1$/i.test(a.name))?.name;
      if(!idle&&layer.role==='main')throw Error('找不到待机轨道。');
      return {atlas,data,skeleton,state,idle,start,role:layer.role};
    } catch(e){atlas.dispose();throw e;}
  }

  clear(){
    this.cancelHold();
    this.pointer=null;
    if(this.mika?.scene)this.mika.release(this.mika.scene);
    this.fx.releaseScene(this.effects);
    this.effects=null;
    for(const l of this.layers)l.atlas.dispose();
    this.layers=[];
    this.main=null;
  }
  park(){
    // The old canvas is never recycled before the composite is fully opaque.
    // Drop skeleton references and full-size targets, but reuse GL programs.
    this.el.hidden=true;this.el.inert=true;
    this.request?.abort();this.request=null;
    this.clear();
    this.item=this.head=this.eye=this.eyeKey=this.patKey=null;
    this.el.classList.remove('pan');
    this.el.width=this.el.height=1;
    if(!this.gl.isContextLost()){
      for(const post of [this.fx.post,this.mika?.post]){
        if(post?.w>1)post.ensureSize(1,1);
      }
    }
  }
  async load(item){
    this.request?.abort();
    const controller=this.request=new AbortController();
    if(item.error)throw Error(item.error);
    const {signal}=controller;
    const pending=[];
    try {
      // Decode one layer at a time. Never cache an entire library in GPU memory.
      for(const l of item.layers){
        const next=await this.readLayer(l,signal);
        pending.push(next);
        signal.throwIfAborted();
      }
      const main=pending.find(l=>l.role==='main');
      const s=main.skeleton;
      this.clear();
      this.layers=pending;
      this.main=main;
      this.item=item;
      this.head=findBone(s,'Touch_Point') || findBone(s,'Touch_Eye','Head');
      this.eye=findBone(s,'Touch_Eye');
      this.eyeKey=findBone(s,'Touch_Eye_Key','Touch_Eye_Kye');
      this.patKey=findBone(s,'Touch_Point_Key','Touch_Point_Kye');
      this.talks=main.data.animations.filter(a=>/^Talk_\d+_M$/i.test(a.name)).map(a=>a.name).sort();
      this.canPat=!!main.data.findAnimation('Pat_01_M');
      this.resetCamera();
      this.play('idle');
      if(item.id==='CH0069_home'||item.id==='CH0294_home'){
        const {Lighting}=await import('./effects.js?v=ml2');
        signal.throwIfAborted();
        this.mika??=new Lighting(this.gl);
        const scene=await this.mika.prepare(item,main,signal);
        signal.throwIfAborted();
        if(!scene.special||!scene.bone)throw Error('未花专用光环或场景未就绪：'+item.id);
        this.mika.attach(scene);
        const phase=scene.special.cfg.framing?.idlePhase;
        if(phase)this.main.state.getCurrent(0).trackTime=phase;
      }else{
        const effects=await this.fx.prepare(item,main,signal);
        signal.throwIfAborted();
        this.effects=effects;
      }
      this.viewport();
      this.draw(0);
      this.last=performance.now();
    } catch(e){
      controller.abort();
      if(this.layers===pending)this.clear();
      else for(const l of pending)l.atlas.dispose();
      throw e;
    }
  }

  resetCamera(){
    this.zoom=this.item?.id==='CH0069_home'?1.1:1;
    this.offset={x:0,y:0};
    this.drag=false;
    this.dirty=true;
  }
  viewport(){
    const el=this.el, ratio=Math.min(devicePixelRatio||1,2,3000/Math.max(1,el.clientWidth),2400/Math.max(1,el.clientHeight));
    const w=Math.max(1,Math.round(el.clientWidth*ratio)), h=Math.max(1,Math.round(el.clientHeight*ratio));
    if(el.width===w&&el.height===h)return false;
    el.width=w;el.height=h;
    this.gl.viewport(0,0,w,h);
    return true;
  }
  frame(){
    const aspect=this.el.width/this.el.height, data=this.main.data;
    const plate=clamp(data.width-60,2980,narrowPlates.has(this.item.id)?3050:3370);
    const height=Math.min(1920,plate/aspect)/this.zoom;
    const width=height*aspect;
    const crop=clamp((2000-width)/1050,0,1);
    const desired=clamp(this.anchor.x,-Math.max(0,(plate-width)/2),Math.max(0,(plate-width)/2));
    const x=crop*desired+this.offset.x;
    const y=960+clamp((1920-height)*.25,0,400)*clamp((this.anchor.y-960)/300,-1,1)+this.offset.y;
    Object.assign(this.view,{w:width,h:height,x,y});
    this.camera.setViewport(width,height);
    this.camera.position.x=x;this.camera.position.y=y;
    this.camera.update();
  }

  play(mode,n=0){
    if(!this.main)return;
    if((mode==='intro'&&!this.main.start)||(mode==='talk'&&!this.talks[n])||(mode==='pat'&&!this.canPat))return;
    this.paused=false;
    this.mode=mode;
    this.talkNum=n;
    this.remaining=0;
    const {state,data}=this.main;
    if(mode==='idle'||mode==='intro'){
      this.holdTarget=null;
      this.eyeOffset={x:0,y:0};
      this.patOffset={x:0,y:0};
      for(const layer of this.layers){
        const {state,skeleton,idle,start,role}=layer;
        state.clearTracks();
        skeleton.setToSetupPose();
        const useStart=mode==='intro'&&start;
        const name=useStart?start:idle;
        if(!name)continue;
        const entry=state.setAnimation(0,name,!useStart);
        if(!useStart&&role==='main')entry.trackTime=this.mika?.scene?.special.cfg.framing?.idlePhase??0;
        state.apply(skeleton);
        skeleton.updateWorldTransform(sp.Physics.reset);
        if(role==='main'&&mode==='intro')this.remaining=data.findAnimation(start).duration;
      }
      if(mode==='idle'||!this.anchor)this.anchor={x:this.head?.worldX||0,y:this.head?.worldY||1160};
    } else {
      // Preserve the base idle clock when stacking speech or touch.
      const current=state.getCurrent(0);
      if(!current||current.animation.name!==this.main.idle){
        for(const l of this.layers)if(l.idle)l.state.setAnimation(0,l.idle,true);
      }
      const primary=mode==='talk'?this.talks[n]:mode==='pat'?'Pat_01_M':'PatEnd_01_M';
      let length=0;
      for(const [track,name] of [[1,primary],[2,primary.replace(/_M$/i,'_A')]]){
        const a=data.findAnimation(name);
        if(a){
          state.setAnimation(track,name,false);
          length=Math.max(length,a.duration);
          if(mode!=='pat')state.addEmptyAnimation(track,.24,a.duration);
        }else if(state.getCurrent(track))state.setEmptyAnimation(track,.18);
      }
      this.remaining=mode==='pat'?Infinity:length+.24;
    }
    this.dirty=true;
    this.notify('voice',mode==='talk'?this.talks[n]:mode==='intro'?this.main.start:null);
    this.notify('state');
  }
  localOffset(bone,p,radius,gain){
    if(!bone||!p)return {x:0,y:0};
    const x=p.x-bone.worldX,y=p.y-bone.worldY;
    const det=bone.a*bone.d-bone.b*bone.c;
    if(Math.abs(det)<1e-6)return {x:0,y:0};
    const dx=(x*bone.d-y*bone.b)/det,dy=(y*bone.a-x*bone.c)/det;
    const k=gain*Math.min(1,radius/Math.max(.001,Math.hypot(dx,dy)));
    return {x:dx*k,y:dy*k};
  }
  offsetBone(bone,value,target,dt){
    if(!bone)return;
    const k=1-Math.exp(-dt*12);
    for(const axis of ['x','y']){
      value[axis]+=(target[axis]-value[axis])*k;
      bone[axis]+=value[axis];
    }
  }
  update(layer,dt){
    const {skeleton:s,state}=layer,main=layer===this.main;
    if(main){
      this.eyeKey?.setToSetupPose();
      this.patKey?.setToSetupPose();
    }
    state.update(dt);
    if(main&&(this.mode==='talk'||this.mode==='intro')){
      const track=state.getCurrent(this.mode==='talk'?1:0);
      if(track&&track.animation.name!=='<empty>')this.notify('voiceClock',track.trackTime);
    }
    state.apply(s);
    if(main){
      if(this.mode==='idle')this.mika?.scene?.wind?.(state.getCurrent(0));
      s.updateWorldTransform(sp.Physics.none);
      const focus=this.follow&&this.mode==='idle'&&this.held!=='pan'?this.pointer:null;
      this.offsetBone(this.eyeKey,this.eyeOffset,this.localOffset(this.eye,focus,140,.5),dt);
      this.offsetBone(this.patKey,this.patOffset,this.localOffset(this.head,this.mode==='pat'?this.holdTarget:null,110,.57),dt);
    }
    s.update(dt);
    s.updateWorldTransform(sp.Physics.update);
  }
  draw(dt){
    this.dirty=false;
    if(this.mode!=='idle'&&(this.remaining-=dt)<=0){
      if(this.mode==='intro')this.play('idle');
      else{this.mode='idle';this.notify('voice',null);this.notify('state');}
    }
    this.frame();
    const {gl}=this;
    if(this.mika?.scene){
      this.update(this.main,dt);
      this.mika.render(this,dt,(layer,from,to,matrix)=>{
        const {shader,batcher}=this;
        gl.activeTexture(gl.TEXTURE0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
        gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
        shader.bind();
        shader.setUniformi(sp.Shader.SAMPLER,0);
        shader.setUniform4x4f(sp.Shader.MVP_MATRIX,matrix);
        batcher.begin(shader);
        this.renderer.draw(batcher,layer.skeleton,from,to);
        batcher.end();shader.unbind();
      });
      gl.depthMask(true);
      return;
    }
    if(this.effects){
      this.fx.beginScene(this.effects,this.el.width,this.el.height);
      gl.clearColor(.003,.005,.018,1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      this.drawLayers(dt,this.linearShader);
      this.fx.render(this.effects,this.camera.projectionView.values,this.main.skeleton,dt);
      this.fx.present(this.effects);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,this.el.width,this.el.height);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(true);
      return;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,this.el.width,this.el.height);
    gl.clearColor(.07,.09,.16,1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.drawLayers(dt);
  }
  drawLayers(dt,shader=this.shader){
    const {gl,batcher}=this;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    shader.bind();
    shader.setUniformi(sp.Shader.SAMPLER,0);
    shader.setUniform4x4f(sp.Shader.MVP_MATRIX,this.camera.projectionView.values);
    batcher.begin(shader);
    for(const l of this.layers){
      if(l.role==='intro'&&(this.mode!=='intro'||!l.start))continue;
      this.update(l,dt);
      this.renderer.draw(batcher,l.skeleton);
    }
    batcher.end();
    shader.unbind();
  }

  world(e){
    const r=this.el.getBoundingClientRect(),v=this.view;
    return {x:v.x+((e.clientX-r.left)/r.width-.5)*v.w,
            y:v.y+(.5-(e.clientY-r.top)/r.height)*v.h};
  }
  near(p){
    const b=this.head;
    return b && this.canPat && Math.hypot(p.x-b.worldX,p.y-b.worldY)<clamp(340*b.getWorldScaleX(),200,510);
  }
  cancelLongPress(){
    if(!this.touchStart)return;
    clearTimeout(this.touchStart.timer);
    this.touchStart=null;
  }
  cancelHold(){
    this.tapStart=null;
    this.cancelLongPress();
    if(this.held==='pat'&&this.mode==='pat')this.play('end');
    this.held=null;
    this.holdTarget=null;
    this.el.classList.remove('grabbing','pat');
  }
  events(){
    const el=this.el;
    // Classify a touch before starting pat/pan. A stationary long press
    // opens the drawer even over a head, and never triggers a pat first.
    const begin=e=>{
      const p=this.world(e);
      if(this.drag){
        this.held='pan';
        this.start={x:e.clientX,y:e.clientY,ox:this.offset.x,oy:this.offset.y};
        el.classList.add('grabbing');
      }else if(this.near(p)){
        this.held='pat';
        this.play('pat');
        this.holdTarget=p;
      }else return;
      this.pointerId=e.pointerId;
      if(el.hasPointerCapture(e.pointerId)===false)el.setPointerCapture(e.pointerId);
    };
    el.onpointerdown=e=>{
      if(!e.isPrimary){this.tapStart=null;this.cancelLongPress();return}
      if(!this.main||e.button!==0||this.held)return;
      this.tapStart=this.drag?null:e;
      if(e.pointerType!=='touch'){begin(e);return}
      e.preventDefault();
      this.cancelLongPress();
      el.setPointerCapture(e.pointerId);
      this.touchStart={event:e,timer:setTimeout(()=>{
        this.touchStart=null;this.tapStart=null;
        this.pointer=null;
        if(!document.hidden&&el.hasPointerCapture(e.pointerId))this.notify('menu');
      },530)};
    };
    el.addEventListener('contextmenu',e=>{
      if(this.touchStart||e.pointerType==='touch'||matchMedia('(pointer:coarse)').matches)e.preventDefault();
    });
    el.onpointermove=e=>{
      if(!this.main||!e.isPrimary)return;
      if(this.tapStart&&Math.hypot(e.clientX-this.tapStart.clientX,e.clientY-this.tapStart.clientY)>10)this.tapStart=null;
      const start=this.touchStart?.event;
      if(start&&e.pointerId===start.pointerId){
        if(Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<=10)return;
        this.cancelLongPress();begin(start);
      }
      const p=this.world(e);
      this.pointer=p;
      if(this.held==='pan'){
        const s=this.start;
        this.offset.x=s.ox-(e.clientX-s.x)*this.view.w/el.clientWidth;
        this.offset.y=s.oy+(e.clientY-s.y)*this.view.h/el.clientHeight;
        this.dirty=true;
      }else if(this.held==='pat')this.holdTarget=p;
      el.classList.toggle('pat',!this.drag&&this.near(p));
    };
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
      const tap=this.tapStart;
      this.tapStart=null;
      // A short, stationary release only. Captured pans/pats, a held
      // finger, pointer cancellation and menu gestures never speak.
      if(tap&&e.type==='pointerup'&&e.pointerId===tap.pointerId&&!this.held&&
          e.timeStamp-tap.timeStamp<500&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<=10)
        this.notify('tap');
      if(e.pointerId===this.touchStart?.event.pointerId)this.cancelLongPress();
      if(e.pointerId===this.pointerId)this.cancelHold();
      if(e.pointerType!=='mouse')this.pointer=null;
    };
    el.onpointerleave=()=>{this.pointer=null;};
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.cancelHold()});
    window.addEventListener('blur',()=>{this.cancelHold();this.pointer=null;});
    el.addEventListener('wheel',e=>{
      e.preventDefault();
      if(!this.main||e.deltaY===0)return;
      this.zoom=clamp(this.zoom*(e.deltaY<0?1.1:1/1.1),.65,3);
      this.dirty=true;
      this.notify('state');
    },{passive:false});
    el.addEventListener('webglcontextlost',e=>e.preventDefault());
    el.addEventListener('webglcontextrestored',()=>{this.dirty=true;});
  }
}
