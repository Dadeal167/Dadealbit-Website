import {CHARACTERS, OfficialMikaHaloFX, OfficialSceneFX, URPPostProcessor, makeIdleWind} from './engine.js';

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const fract=x=>x-Math.floor(x);
const specific={
 CH0144:'mist', CH0216:'mist', CH0217:'bubble', CH0251:'rain', Wakamo:'ember',
 CH0183:'bokeh', CH0095:'rain', Misaki:'rain', CH0188:'water', CH0139:'mist',
 CH9999:'prism', CH0209:'spray', CH0192:'steam', CH0071:'petal', CH0263:'petal',
 CH0326:'glint',CH0161:'petal',CH0302:'fireworks',CH0319:'glint', CH0233:'meteor',
 CH0264:'rain',CH0229:'aurora',CH0336:'butterfly',CH0182:'confetti', CH0080:'bokeh'
};
const moods={
 rain:['雨丝',[.56,.72,.98]], mist:['轻雾',[.74,.8,.94]], snow:['飘雪',[.9,.94,1]],
 water:['水光',[.51,.87,1]], bubble:['气泡',[.62,.86,1]], steam:['蒸汽',[1,.87,.81]],
 spray:['水沫',[.67,.93,1]], petal:['落樱',[1,.47,.68]], leaf:['叶影',[.78,.96,.58]],
 ember:['余烬',[1,.37,.09]], prism:['棱镜',[.48,.92,1]], glint:['星屑',[.88,.87,1]],
 bokeh:['散景',[1,.86,.71]], dust:['浮尘',[1,.89,.74]], aurora:['极光',[.37,1,.86]],
 meteor:['流光',[.92,.72,1]], fireworks:['花火',[1,.52,.54]], butterfly:['蝶影',[.81,.66,1]],
 confetti:['彩片',[1,.71,.52]], city:['夜灯',[.99,.72,.59]], glow:['微光',[.78,.83,1]]
};
const rules=[
 ['snow','snow snowfall snowflake'],['rain','rain rainy raindrop'],['petal','petal petals cherry sakura blossom'],
 ['ember','fire flame candle ember'],['bubble','bubble underwater'],['water','ocean sea pool water ripple river'],
 ['mist','fog mist smoke'],['steam','steam'],['leaf','leaf autumn leaves'],['glint','stars star aurora'],
 ['city','neon city'],['bokeh','boke bokeh'],['prism','laser glitch monitor'],['dust','dust sun sky']
];
function derive(item) {
  const l=item.look||{l:135,hot:.14,rgb:[155,165,183],tags:[],side:0,contrast:51};
  const kind=specific[item.id.replace(/_home$/i,'')] || rules.find(([,keys])=>keys.split(' ').some(k=>l.tags.includes(k)))?.[0]
             || (item.multi?'glow':l.l<100?'city':l.hot>.35?'glow':l.contrast>62?'bokeh':'dust');
  const [name,base]=moods[kind];
  const peak=Math.max(...l.rgb,1),color=base.map((v,i)=>v*.72+l.rgb[i]/peak*.28);
  const exposure=clamp((140-l.l)/1280,-.045,.066);
  const gains=l.rgb.map(v=>1+exposure+clamp((v-l.l)/1350,-.025,.025));
  const ppv={gammaW:clamp((130-l.l)/1600,-.016,.045),ca:clamp(.016+l.contrast*.00016,.015,.04),
    bloomStrength:clamp(.76-.95*l.hot,.25,.78),night:false};
  let seed=37;
  for(const c of item.id)seed=(seed*31+c.charCodeAt(0))>>>0;
  return {kind,name,ppv,gains,color,seed,drift:l.side>0?-1:1,energy:clamp(1.08-l.hot,.52,1)};
}

// Camera-space quads anchored to the authored scene. Each record carries its own
// velocity, phase, distance and apparent size. All colors below are linear RGB.
const VERT=`
attribute vec2 a_xy;
attribute vec2 a_uv;
attribute vec4 a_color;
varying mediump vec2 uv;
varying mediump vec4 ink;
void main(){
  gl_Position=vec4(a_xy,0.0,1.0);
  uv=a_uv; ink=a_color;
}`;
const FRAG=`
precision mediump float;
varying mediump vec2 uv;
varying mediump vec4 ink;
uniform sampler2D u_map;
uniform float u_texture;
uniform float u_motion;
void main(){
  vec2 p=uv;
  float k=ink.a;
  float rr=dot(p,p);
  float r=sqrt(rr);
  float a=1.0-smoothstep(0.04,1.0,r);
  if(k<0.5){a=exp(-rr*5.5)+0.25*exp(-rr*35.0);}
  else if(k<1.5){a=0.35*(1.0-smoothstep(0.46,0.9,r))+0.4*exp(-rr*14.0);}
  else if(k<2.5){a=pow(max(0.0,1.0-abs(p.x)),2.0)*smoothstep(-1.0,0.85,p.y)*(1.0-smoothstep(0.75,1.0,p.y));}
  else if(k<3.5){a=0.34*exp(-pow(abs(r-0.71)*14.0,2.0))+0.85*exp(-dot(p-vec2(-0.4,0.45),p-vec2(-0.4,0.45))*55.0);}
  else if(k<4.5){p.x+=0.22*p.y*p.y;a=(1.0-smoothstep(0.33,0.87,length(p)))*(0.78+0.22*p.y);}
  else if(k<5.5){a=0.38*exp(-5.0*rr)+max(0.0,1.0-r)*exp(-24.0*min(abs(p.x),abs(p.y)));}
  else if(k<6.5){a=(1.0-smoothstep(0.46,0.89,max(abs(p.x),abs(p.y))))*0.67;}
  else if(k<7.5){a=(1.0-smoothstep(0.22,0.96,r))*(0.78+0.22*sin(p.x*6.0+p.y+u_motion));}
  else {a=(1.0-smoothstep(0.34,0.73,abs(p.x)+0.5*p.y))*(1.0-smoothstep(0.28,0.43,-p.y));}
  if(u_texture>0.5){
    vec4 m=texture2D(u_map,uv*0.49+0.5);
    float v=dot(m.rgb,vec3(0.25,0.5,0.25))*m.a;
    a=mix(a*(0.52+0.72*v),v*(1.0-smoothstep(0.68,1.0,r)),u_texture-1.0);
  }
  gl_FragColor=vec4(ink.rgb*a,0.0);
}`;

class Atmosphere {
  constructor(gl){
    this.gl=gl;
    this.prog=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(this.prog,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(this.prog);
    if(!gl.getProgramParameter(this.prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.prog));
    this.attrs=['a_xy','a_uv','a_color'].map(n=>gl.getAttribLocation(this.prog,n));
    this.uniform=['u_map','u_texture','u_motion'].map(n=>gl.getUniformLocation(this.prog,n));
    this.buf=gl.createBuffer();
    this.data=new Float32Array(128*6*8);
    this.white=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,this.white);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
    this.corners=[-1,-1,1,-1,1,1,-1,-1,1,1,-1,1];
  }
  quad(x,y,w,h,rot,k,a,red,green,blue) {
    const v=this.view;
    if(a<.00035||Math.abs(x-v.x)>v.w*.5+w+h||Math.abs(y-v.y)>v.h*.5+w+h)return;
    const c=Math.cos(rot),s=Math.sin(rot),buf=this.data;
    let n=this.pos;
    for(let j=0;j<12;j+=2){
      const u=this.corners[j],t=this.corners[j+1];
      buf[n++]=2*(x-v.x+w*c*u-h*s*t)/v.w;
      buf[n++]=2*(y-v.y+w*s*u+h*c*t)/v.h;
      buf[n++]=u;buf[n++]=t;
      buf[n++]=red*a;buf[n++]=green*a;buf[n++]=blue*a;buf[n++]=k;
    }
    this.pos=n;
  }
  draw(v,scene,t,amount){
    this.view=v.view;this.pos=0;
    const {kind,color,drift,energy}=scene.look;
    const [r,g,b]=color,eye=v.eye||v.head;
    const strength=amount*energy;
    for(const [i,p] of scene.dots.entries()){
      const f=fract(p.dt*t+p.phase),s=p.size;
      const ease=Math.sin(Math.PI*f);
      let x=p.x+drift*35*Math.sin(p.phase*31+t*.32),y=p.y;
      let h=s,w=s,angle=0,k=0,a=.052;
      switch(kind){
        case 'rain':
          y=2100-2450*f;x+=drift*f*256;h=s*3.6;w=2.6;angle=drift*.105;k=2;a=.071;break;
        case 'snow':
          y=2070-2250*f;x+=drift*140*f+42*Math.sin(f*8+i);a=.19;break;
        case 'petal':case 'leaf':case 'confetti':case 'butterfly':
          y=2040-2230*f+64*Math.sin(t*.87+i);x+=drift*(f-.5)*465+74*Math.sin(i+f*10);
          angle=t*.9+i;w=s*(.24+.46*Math.abs(Math.sin(t*1.5+i)));
          k=kind==='confetti'?6:4;a=.155;break;
        case 'water':case 'spray':
          y=kind==='spray'?340+p.y*.55+f*100:295+p.y*.39;
          x+=drift*125*f;h=s*.4;w=s*2.55;k=i%4?0:5;a=.135*ease;break;
        case 'bubble':
          y=2200*f-135;k=3;w=h=s*1.6;a=.106;break;
        case 'ember':
          y=2200*f-270;h=s*.93;w=s*.54;a=.36;angle=Math.sin(t+p.phase*42);x+=drift*f*190;break;
        case 'steam':case 'mist':case 'aurora':
          w=260+s*7;h=96+f*134;k=7;x+=drift*(f-.5)*480;
          y=kind==='aurora'?1480+260*Math.sin(p.phase*31+t*.1):130+p.y*.7+260*f;
          angle=kind==='aurora'?.36:.08*Math.cos(t*.25+i);a=.014;break;
        case 'prism':case 'glint':case 'meteor':
          y+=86*f;k=kind==='prism'?8:5;angle=.2*Math.sin(t+i);w=h=s*1.55;a=.139*ease;break;
        case 'bokeh':case 'city':
          y+=130*f;k=1;w=h=s*3.8;a=.033;break;
        case 'fireworks':{
          const ring=Math.floor(i/12),q=(i%12)*Math.PI/6;
          const u=fract(t*.23+ring*.29);x=(ring-1.5)*720+Math.cos(q)*u*435;
          y=1510+Math.sin(q)*u*435-140*u*u;a=.3*Math.sin(Math.PI*u);break;
        }
        default:
          y+=f*180;w=h=s*(i%5?.65:1.75);k=i%5?0:1;a=.064;
      }
      const dist=eye?Math.hypot(x-eye.worldX,y-eye.worldY):1250;
      const fade=clamp((dist-260)/475,0,1)*strength*ease*p.opacity;
      const mix=kind==='confetti'||kind==='fireworks';
      this.quad(x,y,w,h,angle,k,a*fade,mix&&i%3===1?b:r,mix&&i%3===2?r:g,mix&&i%3===0?r:b);
    }
    if(!this.pos)return;
    const gl=this.gl;
    gl.useProgram(this.prog);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,scene.map||this.white);
    gl.uniform1i(this.uniform[0],0);gl.uniform1f(this.uniform[1],scene.map?scene.textureMode:0);
    gl.uniform1f(this.uniform[2],t%500);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);
    gl.bufferData(gl.ARRAY_BUFFER,this.data.subarray(0,this.pos),gl.DYNAMIC_DRAW);
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(this.attrs[i]);
      gl.vertexAttribPointer(this.attrs[i],i===2?4:2,gl.FLOAT,false,32,i*8);
    }
    gl.drawArrays(gl.TRIANGLES,0,this.pos/8);
    this.attrs.forEach(a=>gl.disableVertexAttribArray(a));
    gl.bindBuffer(gl.ARRAY_BUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,null);gl.disable(gl.BLEND);
  }
}
function particles(look){
  let seed=look.seed;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const {kind}=look;
  const [count,speed]=({rain:[74,.64],snow:[41,.068],water:[37,.28],bubble:[30,.075],ember:[43,.122],
    steam:[7,.071],mist:[6,.04],aurora:[6,.03],leaf:[12,.07],petal:[19,.087],glint:[27,.22],
    fireworks:[48,.22],prism:[16,.095],spray:[33,.16]})[kind]||[23,.078];
  return Array.from({length:count},()=>({
    x:(rand()-.5)*3650,y:rand()*2050-115,phase:rand(),size:6+rand()*19,
    dt:speed*(.69+.58*rand()),opacity:.47+.52*rand()
  }));
}

// Guard temporary slot changes: an unkeyed color must not accumulate over frames.
function traceHalo(main,item){
  return main.skeleton.slots.filter(slot=>/halo|heilo|heiro/i.test(slot.data.name+' '+(slot.getAttachment()?.name||'')))
         .map(slot=>({slot,restore:new Float32Array(4),reveal:item.id==='CH0201_home'}));
}
function boost(halo,time){
  const power=1.092+.026*Math.sin(time*1.61);
  for(const h of halo){
    const c=h.slot.color,t=h.restore;
    t[0]=c.r;t[1]=c.g;t[2]=c.b;t[3]=c.a;
    if(h.reveal&&c.a===0)c.a=h.slot.data.name==='Halo_00'?.86:.28;
    c.r*=power;c.g*=power;c.b*=power;
  }
}
function restore(halo){
  for(const {slot,restore:t} of halo){
    const c=slot.color;c.r=t[0];c.g=t[1];c.b=t[2];c.a=t[3];
  }
}

export class Lighting{
  constructor(gl){
    this.gl=gl;
    this.post=new URPPostProcessor(gl);
    this.sprites=new Atmosphere(gl);
    this.mika=new Map();
    this.scene=null;
    this.enabled=true;this.halos=true;this.particles=true;this.bloom=1;
  }
  special(config){
    if(!this.mika.has(config.id)){
      const cfg={...config,basePath:'./mika/'+config.id+'/',officialFxDir:''};
      const halo=new OfficialMikaHaloFX(this.gl),fx=new OfficialSceneFX(this.gl);
      const ready=Promise.all([halo.loadForCharacter(cfg),fx.loadForCharacter(cfg)])
        .then(()=>({cfg,halo,fx})).catch(e=>{this.mika.delete(cfg.id);throw e});
      this.mika.set(config.id,ready);
    }
    return this.mika.get(config.id);
  }
  async prepare(item,main,signal){
    const look=derive(item);
    const next={look,main,halo:traceHalo(main,item),dots:particles(look),time:0,map:null,
                special:null,wind:null,plate:new Float32Array(16),actor:new Float32Array(16)};
    const cfg=CHARACTERS[item.id.replace(/_home$/i,'')];
    if(cfg){
      try { next.special=await this.special(cfg); }
      catch(e){next.issue='未花特效文件未就绪，使用通用光效。';console.warn(e.message);}
      if(next.special){
        next.split=main.data.slots.findIndex(s=>s.name===cfg.splitSlotName);
        next.bgSplit=main.data.slots.findIndex(s=>s.name===cfg.bgSplitSlotName);
        next.wind=cfg.framing?makeIdleWind(main.skeleton):null;
        next.bone=main.skeleton.findBone(cfg.haloPrefab.boneName);
        next.look.name=cfg.framing?'海面 · 流星':'星轨 · 微尘';
        next.look.ppv=cfg.ppv;
      }
    }else if(item.maps?.length){
      const map=item.maps.find(m=>/sakura|bubble|steam|fire_01|smoke|sky_bokeh|waterfall|triangle/.test(m.file))||item.maps[0];
      const img=new Image();img.src=map.url;
      try{
        await img.decode();signal.throwIfAborted();
        const gl=this.gl;
        next.map=gl.createTexture();gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D,next.map);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.bindTexture(gl.TEXTURE_2D,null);
        next.textureMode=/sakura|bubble|triangle/.test(map.file)?1.68:1.12;
      } catch(e){signal.throwIfAborted();next.issue='部分特效纹理不可用';}
    }
    return next;
  }
  release(scene){
    if(scene?.map)this.gl.deleteTexture(scene.map);
    if(scene&&!scene.special)this.post.gains.delete(scene.look.ppv);
    if(this.scene===scene)this.scene=null;
  }
  attach(scene){
    this.scene=scene;
    if(!scene.special)this.post.gains.set(scene.look.ppv,scene.look.gains);
  }
  mikaPass(v,s,matrix,draw){
    const {cfg,halo,fx}=s.special,post=this.post;
    const {main,split,bgSplit,bone,actor,plate}=s;
    const last=main.data.slots.length-1;
    const cam=cfg.camera;
    actor.set(matrix);
    const f=cfg.framing;
    if(f){
      const a=f.angle*Math.PI/180,c=Math.cos(a)*f.scale,d=Math.sin(a)*f.scale;
      actor[0]=matrix[0]*c;actor[1]=matrix[5]*d;
      actor[4]=-matrix[0]*d;actor[5]=matrix[5]*c;
      actor[12]+=matrix[0]*((1-c)*cam.x+d*cam.y);
      actor[13]+=matrix[5]*((1-c)*cam.y-d*cam.x+f.offsetY);
    }
    let cursor=0;
    if(bgSplit>0){
      plate.set(matrix);plate[12]+=12*matrix[0];plate[13]-=4*matrix[5];
      draw(main,0,bgSplit-1,plate);
      if(this.particles){
        post.transferScene(true);
        fx.renderBG(matrix,main.skeleton,true,plate);
        post.transferScene(false,this.enabled&&cfg.ppv.night);
      }
      cursor=bgSplit;
    }
    const renderHalo=()=>{
      if(this.halos&&bone)halo.render(actor,bone,cfg,{enabled:true,brightness:1,scaleMul:1,
        orbitView:cfg.orbitView,offX:cam.haloAnchor?.[0]||0,offY:cam.haloAnchor?.[1]||0});
    };
    if(split>cursor){
      draw(main,cursor,split-1,actor);cursor=split;
      renderHalo();
      const tint=main.skeleton.color,alpha=tint.a;
      try{
        if(cfg.ppv.lightOpacity!==undefined)tint.a*=cfg.ppv.lightOpacity;
        draw(main,cursor,last,actor);
      }finally{tint.a=alpha;}
    }else{
      draw(main,cursor,last,actor);
      renderHalo();
    }
    post.transferScene(true,this.enabled&&cfg.ppv.night);
    if(this.particles)fx.renderFG(matrix,main.skeleton,true);
  }
  render(v,dt,draw){
    const s=this.scene,gl=this.gl,post=this.post;
    const matrix=v.camera.projectionView.values;
    s.time+=dt;
    if(s.special){
      s.special.halo.update(dt);s.special.fx.update(dt);
    }
    const offscreen=this.enabled||this.particles||!!s.special;
    if(offscreen)post.beginScene(v.el.width,v.el.height);
    else{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,v.el.width,v.el.height);}
    gl.clearColor(.07,.09,.16,1);gl.clear(gl.COLOR_BUFFER_BIT);
    if(s.special&&offscreen){
      this.mikaPass(v,s,matrix,draw);
    }else{
      if(this.halos)boost(s.halo,s.time);
      try{
        for(const layer of v.layers){
          if(layer.role==='intro'&&(v.mode!=='intro'||!layer.start))continue;
          draw(layer,-1,-1,matrix);
        }
      }finally{if(this.halos)restore(s.halo);}
      if(!offscreen)return;
      post.transferScene(true);
      if(this.particles)this.sprites.draw(v,s,s.time,1);
    }
    post.endAndPresent(s.look.ppv,this.enabled,this.bloom);
  }
}
