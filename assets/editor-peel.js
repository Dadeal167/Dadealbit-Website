/*! UI Library — https://uilibrary.dev/lab/peel/code/raw
MIT License

Copyright (c) 2026 UI Library

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(()=>{function ot(y,i){let t=y.getBoundingClientRect(),r=i.getBoundingClientRect(),s=y.offsetWidth/t.width||1;return{left:(r.left-t.left)*s,top:(r.top-t.top)*s,width:r.width*s,height:r.height*s}}function bt(y){let i=y.h/84,t=Math.max(i,.62),r=2.5*Math.max(i,.5),s=y.w/2-r,e=y.h/2-r;return{size:i,grip:t,hw:s,hh:e,tab:{from:s-14*t,to:s+24*t,hh:10*t,r:8*t,blend:6*t},side:y.tab==="left"?-1:1}}var ct=(y,i,t,r,s)=>{let e=Math.abs(y)-t+s,u=Math.abs(i)-r+s;return Math.hypot(Math.max(e,0),Math.max(u,0))+Math.min(Math.max(e,u),0)-s},ft=(y,i,t)=>ct(i,t,y.hw,y.hh,y.hh),dt=(y,i,t)=>{let{tab:r}=y,s=ft(y,i,t),e=ct(i-(r.from+r.to)/2,t,(r.to-r.from)/2,r.hh,r.r),u=Math.max(r.blend-Math.abs(s-e),0)/r.blend;return Math.min(s,e)-u*u*r.blend*.25},H=14,et=1/600,gt=2,wt=2400,yt=5,xt=.9,at=5200,ht=46,Et=14,lt=.6,X=2,At=30,Rt=30,Tt=.5,kt=1.2,Mt=2.6,Ft=.05,Lt=60,St=5,_t=3,Ut=4200,Pt=.05;function Dt(y){let{hw:i,hh:t,tab:r}=y,s=t/((H-1)/2),e=Math.ceil((r.to+i)/s)+4,u=n=>-i+(n-1)*s,g=n=>(n-(H-1)/2)*s,l=new Float32Array(e*H),o=new Int32Array(e*H).fill(-1);for(let n=0;n<H;n++)for(let h=0;h<e;h++)l[n*e+h]=dt(y,u(h),g(n));let b=[];for(let n=0;n<H-1;n++)for(let h=0;h<e-1;h++){let d=n*e+h;Math.min(l[d],l[d+1],l[d+e],l[d+e+1])>=.5||(b.push(h,n),o[d]=o[d+1]=o[d+e]=o[d+e+1]=0)}let p=0;for(let n=0;n<o.length;n++)o[n]===0&&(o[n]=p++);let f=(n,h)=>n<0||h<0||n>=e||h>=H?-1:o[h*e+n],x=new Float32Array(p*2),a=new Uint8Array(p),m=new Float32Array(p);for(let n=0;n<H;n++)for(let h=0;h<e;h++){let d=f(h,n);if(d<0)continue;let S=u(h),D=g(n);x[d*2]=S,x[d*2+1]=D,a[d]=l[n*e+h]<=1.5?1:0,m[d]=ft(y,S,D)>.5&&S>i-s&&Math.abs(D)<r.hh+s*1.5?0:1}let v=[];for(let n=0;n<b.length;n+=2){let h=b[n],d=b[n+1],S=f(h,d),D=f(h+1,d),I=f(h,d+1),R=f(h+1,d+1);h+d&1?v.push(S,D,I,D,R,I):v.push(S,D,R,S,R,I)}if(y.side<0)for(let n=0;n<v.length;n+=3){let h=v[n+1];v[n+1]=v[n+2],v[n+2]=h}let E=[],k=[],L=[],F=(n,h,d)=>{n<0||h<0||(E.push(n,h),k.push(Math.hypot(x[n*2]-x[h*2],x[n*2+1]-x[h*2+1])),L.push(d?1:0))},U=[],_=(n,h,d)=>{n>=0&&h>=0&&d>=0&&U.push(n,h,d)},T=Array.from({length:p},()=>[]);for(let n=0;n<H;n++)for(let h=0;h<e;h++){let d=f(h,n);if(!(d<0)){F(d,f(h+1,n),!1),F(d,f(h,n+1),!1),F(d,f(h+1,n+1),!1),F(f(h+1,n),f(h,n+1),!1);for(let S of[3,9])F(d,f(h+S,n),!0),F(d,f(h,n+S),!0);F(d,f(h+4,n+4),!0),F(f(h+4,n),f(h,n+4),!0),_(f(h-1,n),d,f(h+1,n)),_(f(h,n-1),d,f(h,n+1)),_(f(h-1,n-1),d,f(h+1,n+1)),_(f(h+1,n-1),d,f(h-1,n+1));for(let S=-1;S<=1;S++)for(let D=-1;D<=1;D++){let I=f(h+D,n+S);I>=0&&I!==d&&T[d].push(I)}}}return{gap:s,count:p,rest:x,solid:a,stick:m,faces:new Uint16Array(v),links:new Int32Array(E),lengths:new Float64Array(k),tether:new Uint8Array(L),folds:new Int32Array(U),near:T}}var j=class{shape;count;at;rest;stick;pressed;normal;faces;sticky;glued;was;speed;fixed;solid;landed;near;links;lengths;tether;folds;seen;cx=0;cy=0;scale=1;placed=!1;w=0;h=0;held=-1;px=0;py=0;hx=0;hy=0;hz=0;ox=0;oy=0;ax=0;ay=0;az=0;tug;gap;size;deep;clock=0;still=0;turn=0;constructor(i){let t=bt(i),r=Dt(t);this.shape=t,this.gap=r.gap,this.size=t.size,this.deep=ht*t.size,this.count=r.count,this.rest=r.rest,this.stick=r.stick,this.faces=r.faces,this.solid=r.solid,this.near=r.near,this.links=r.links,this.lengths=r.lengths,this.tether=r.tether,this.folds=r.folds,this.at=new Float64Array(this.count*3),this.was=new Float64Array(this.count*3),this.speed=new Float64Array(this.count*3),this.normal=new Float32Array(this.count*3),this.pressed=Float32Array.from(this.stick),this.seen=new Float32Array(this.count*2),this.fixed=new Uint8Array(this.count),this.landed=new Uint8Array(this.count),this.tug=new Float32Array(this.count);let s=0;for(let e=0;e<this.count;e++)this.stick[e]===1&&s++,this.fixed[e]=this.stick[e]===1&&this.near[e].every(u=>this.stick[u]===1)?1:0,this.normal[e*3+2]=1;this.sticky=this.glued=s}room(i,t){(i!==this.w||t!==this.h)&&(this.still=0),this.w=i,this.h=t}get whole(){return this.glued===this.sticky&&this.held<0}seat(i,t,r){if(this.placed)this.glued>0&&(Math.abs(i-this.cx)>.001||Math.abs(t-this.cy)>.001||Math.abs(r-this.scale)>1e-5)&&(this.still=0);else{this.placed=!0;for(let s=0;s<this.count;s++){let e=s*3;this.at[e]=this.was[e]=i+this.rest[s*2]*r*this.shape.side,this.at[e+1]=this.was[e+1]=t+this.rest[s*2+1]*r,this.at[e+2]=this.was[e+2]=this.stick[s]>0?0:lt}}this.cx=i,this.cy=t,this.scale=r}pick(i,t){let{at:r,seen:s,faces:e,rest:u,stick:g,count:l}=this,o=this.w/2,b=this.h/2;for(let a=0;a<l;a++){let m=1100/(1100-r[a*3+2]);s[a*2]=o+(r[a*3]-o)*m,s[a*2+1]=b+(r[a*3+1]-b)*m}let p=-1,f=-1/0;for(let a=0;a<e.length;a+=3){let m=e[a],v=e[a+1],E=e[a+2],k=s[m*2],L=s[m*2+1],F=s[v*2]-k,U=s[v*2+1]-L,_=s[E*2]-k,T=s[E*2+1]-L,n=F*T-U*_;if(Math.abs(n)<1e-6)continue;let h=((i-k)*T-(t-L)*_)/n,d=(F*(t-L)-U*(i-k))/n,S=1-h-d;if(h<0||d<0||S<0||dt(this.shape,u[m*2]*S+u[v*2]*h+u[E*2]*d,u[m*2+1]*S+u[v*2+1]*h+u[E*2+1]*d)>1)continue;let D=r[m*3+2]*S+r[v*3+2]*h+r[E*3+2]*d;if(D<=f)continue;f=D,p=-1;let I=-1;g[m]===0&&S>I&&(I=S,p=m),g[v]===0&&h>I&&(I=h,p=v),g[E]===0&&d>I&&(p=E)}if(f>-1/0)return p;let x=144;for(let a=0;a<l;a++){if(g[a]!==0||!this.solid[a])continue;let m=(s[a*2]-i)**2+(s[a*2+1]-t)**2;m<x&&(x=m,p=a)}return p}grab(i,t,r){let s=this.at[i*3+2],e=1100/(1100-s);this.held=i,this.px=this.hx=t,this.py=this.hy=r,this.ox=this.w/2+(this.at[i*3]-this.w/2)*e-t,this.oy=this.h/2+(this.at[i*3+1]-this.h/2)*e-r,this.hz=s,this.ax=this.at[i*3],this.ay=this.at[i*3+1],this.az=s,this.still=0}aim(i,t){this.px=Math.min(this.w,Math.max(0,i)),this.py=Math.min(this.h,Math.max(0,t)),this.still=0}drop(){this.held=-1,this.still=0}get holding(){return this.held>=0}frame(i){if(!this.placed||this.still>=.5&&this.held<0)return!1;this.clock+=i;let t=0;for(;this.clock>=et&&t<30;)this.step(et),this.clock-=et,t++;return t===30&&(this.clock=0),this.face(),this.still>=.5&&this.held<0?(this.speed.fill(0),!1):!0}step(i){let{at:t,was:r,speed:s,normal:e,stick:u,fixed:g,rest:l,solid:o,landed:b,count:p,cx:f,cy:x,scale:a,size:m,gap:v}=this,E=a*this.shape.side,k=1-Math.exp(-yt*i),L=Math.exp(-xt*i);for(let R=0,c=0;R<p;R++,c+=3){if(b[R]=0,g[R]){t[c]=r[c]=f+l[R*2]*E,t[c+1]=r[c+1]=x+l[R*2+1]*a,t[c+2]=r[c+2]=0,s[c]=s[c+1]=s[c+2]=0;continue}let w=s[c],M=s[c+1]+wt*i,A=s[c+2],P=e[c],W=e[c+1],B=e[c+2],C=(w*P+M*W+A*B)*k;w=(w-P*C)*L,M=(M-W*C)*L,A=(A-B*C)*L;let z=Math.hypot(w,M,A);if(z>at){let N=at/z;w*=N,M*=N,A*=N}r[c]=t[c],r[c+1]=t[c+1],r[c+2]=t[c+2],t[c]+=w*i,t[c+1]+=M*i,t[c+2]+=A*i}if(this.held>=0){let R=1-Math.exp(-i/.012);this.hx+=(this.px-this.hx)*R,this.hy+=(this.py-this.hy)*R,this.hz+=(Rt*m-this.hz)*(1-Math.exp(-i/.07));let c=Math.exp(-i/.08);this.ox*=c,this.oy*=c;let w=(1100-this.hz)/1100,M=this.w/2+(this.hx+this.ox-this.w/2)*w,A=this.h/2+(this.hy+this.oy-this.h/2)*w,P=this.hz;if(this.glued>0){let N=M,Z=A,Y=P,it=this.held*2,K=this.tug;K.fill(0);for(let V=0;V<2;V++)for(let O=0;O<p;O++){let rt=u[O];if(rt===0)continue;let st=Math.hypot(l[O*2]-l[it],l[O*2+1]-l[it+1])+.5*m+(1-rt)*v*1.5,J=f+l[O*2]*E,Q=x+l[O*2+1]*a,nt=Math.hypot(M-J,A-Q,P);if(nt<=st)continue;let tt=st/nt;M=J+(M-J)*tt,A=Q+(A-Q)*tt,P*=tt,K[O]=1}let vt=Math.hypot(M-N,A-Z,P-Y);for(let V=0;V<p;V++)K[V]*=vt}let W=M-this.ax,B=A-this.ay,C=P-this.az,z=Math.hypot(W,B,C);if(z>1e-9){let N=Math.min(z*(1-Math.exp(-i/.02)),Ut*i)/z;this.ax+=W*N,this.ay+=B*N,this.az+=C*N}}let F=this.h-X,U=this.w-X,_=this.w/2,T=this.h/2;this.deep+=((this.held>=0||this.glued>0?ht:Et)*m-this.deep)*(1-Math.exp(-i/.18));let n=this.deep;for(let R=0;R<gt;R++){if(this.held>=0){let c=this.held*3;t[c]=this.ax,t[c+1]=this.ay,t[c+2]=this.az}if(this.glued>0)for(let c=0,w=0;c<p;c++,w+=3){let M=u[c];if(M===0||g[c])continue;let A=1/(1+Tt/(M*M));t[w]+=(f+l[c*2]*E-t[w])*A,t[w+1]+=(x+l[c*2+1]*a-t[w+1])*A,t[w+2]-=t[w+2]*A}this.keep((this.turn++&1)===1),this.flatten();for(let c=0,w=0;c<p;c++,w+=3){if(g[c]||c===this.held)continue;let M=u[c]>0?0:lt;if(t[w+2]<M?t[w+2]=M:t[w+2]>n&&(t[w+2]=n),!o[c])continue;let A=1-t[w+2]/1100,P=T+(F-T)*A;t[w]<_+(X-_)*A?t[w]=_+(X-_)*A:t[w]>_+(U-_)*A&&(t[w]=_+(U-_)*A),t[w+1]>P?(t[w+1]=P,b[c]=1):t[w+1]<T+(X-T)*A&&(t[w+1]=T+(X-T)*A)}}let h=Math.exp(-At*i),d=0;for(let R=0,c=0;R<p;R++,c+=3){if(g[R])continue;let w=(t[c]-r[c])/i,M=(t[c+1]-r[c+1])/i,A=(t[c+2]-r[c+2])/i;b[R]&&(w*=h,A*=h),s[c]=w,s[c+1]=M,s[c+2]=A;let P=w*w+M*M+A*A;P>d&&(d=P)}this.still=d<36?this.still+i:0;let S=this.held>=0?kt*m:Mt*m**.75,D=St*m,I=this.held>=0?this.tug:null;if(this.glued>0)for(let R=0,c=0;R<p;R++,c+=3){let w=u[R],M=I?I[R]/D:0;if(w===0||g[R]&&M<=1)continue;let A=0;for(let B of this.near[R]){if(u[B]>=w)continue;let C=B*3,z=Math.hypot(l[B*2]-l[R*2],l[B*2+1]-l[R*2+1]),N=(t[C+2]-t[c+2])*v/z,Z=Math.hypot(t[C]-t[c],t[C+1]-t[c+1],t[C+2]-t[c+2])/z-1,Y=Math.max(0,N)/S+Math.max(0,Z)/Ft;Y>A&&(A=Y)}A+=M;let P=Math.hypot(t[c]-f-l[R*2]*E,t[c+1]-x-l[R*2+1]*a,t[c+2])/(_t*m);if(P>A&&(A=P),A<=1)continue;let W=w-Lt*(A-1)*i;if(w===1)for(let B of this.near[R])g[B]=0;W<=0?(u[R]=0,this.glued--):u[R]=W}}keep(i){let{at:t,links:r,lengths:s,tether:e,fixed:u,held:g}=this,l=s.length;for(let o=0;o<l;o++){let b=i?l-1-o:o,p=r[b*2],f=r[b*2+1],x=u[p]||p===g?0:1,a=u[f]||f===g?0:1;if(x+a===0)continue;let m=p*3,v=f*3,E=t[v]-t[m],k=t[v+1]-t[m+1],L=t[v+2]-t[m+2],F=Math.hypot(E,k,L);if(F<1e-9||e[b]&&F<=s[b])continue;let U=(F-s[b])/(F*(x+a));t[m]+=E*U*x,t[m+1]+=k*U*x,t[m+2]+=L*U*x,t[v]-=E*U*a,t[v+1]-=k*U*a,t[v+2]-=L*U*a}}flatten(){let{at:i,folds:t,fixed:r,held:s}=this;for(let e=0;e<t.length;e+=3){let u=t[e],g=t[e+1],l=t[e+2],o=r[u]||u===s?0:1,b=r[g]||g===s?0:1,p=r[l]||l===s?0:1;if(o+b+p===0)continue;let f=u*3,x=g*3,a=l*3,m=1/(b+(o+p)*.25+Pt),v=(i[x]-(i[f]+i[a])*.5)*m,E=(i[x+1]-(i[f+1]+i[a+1])*.5)*m,k=(i[x+2]-(i[f+2]+i[a+2])*.5)*m;i[x]-=v*b,i[x+1]-=E*b,i[x+2]-=k*b,i[f]+=v*o*.5,i[f+1]+=E*o*.5,i[f+2]+=k*o*.5,i[a]+=v*p*.5,i[a+1]+=E*p*.5,i[a+2]+=k*p*.5}}face(){let{at:i,normal:t,faces:r,count:s,stick:e,pressed:u,near:g}=this;for(let l=0;l<s;l++){let o=e[l]*2;for(let b of g[l])o+=e[b];u[l]=o/(g[l].length+2)}t.fill(0);for(let l=0;l<r.length;l+=3){let o=r[l]*3,b=r[l+1]*3,p=r[l+2]*3,f=i[b]-i[o],x=i[b+1]-i[o+1],a=i[b+2]-i[o+2],m=i[p]-i[o],v=i[p+1]-i[o+1],E=i[p+2]-i[o+2],k=x*E-a*v,L=a*m-f*E,F=f*v-x*m;t[o]+=k,t[o+1]+=L,t[o+2]+=F,t[b]+=k,t[b+1]+=L,t[b+2]+=F,t[p]+=k,t[p+1]+=L,t[p+2]+=F}for(let l=0;l<s*3;l+=3){let o=Math.hypot(t[l],t[l+1],t[l+2])||1;t[l]/=o,t[l+1]/=o,t[l+2]/=o}}};var Bt=y=>y.toFixed(4),mt=`const float CAMERA = ${Bt(1100)};`,pt=`
uniform float uShape[9];
#define HW uShape[0]
#define HH uShape[1]
#define TAB_MID uShape[2]
#define TAB_HW uShape[3]
#define TAB_HH uShape[4]
#define TAB_R uShape[5]
#define BLEND uShape[6]
#define SIZE uShape[7]
#define GRIP uShape[8]
float roundBox(vec2 p, vec2 size, float r) { vec2 q = abs(p) - size + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float bodySd(vec2 p) { return roundBox(p, vec2(HW, HH), HH); }
float filmSd(vec2 p) {
  float a = bodySd(p), b = roundBox(p - vec2(TAB_MID, 0.), vec2(TAB_HW, TAB_HH), TAB_R), h = max(BLEND - abs(a - b), 0.) / BLEND;
  return min(a, b) - h * h * BLEND * .25;
}`,Ct=({shape:y})=>new Float32Array([y.hw,y.hh,(y.tab.from+y.tab.to)/2,(y.tab.to-y.tab.from)/2,y.tab.hh,y.tab.r,y.tab.blend,y.size,y.grip]),Nt=`#version 300 es
in vec3 aAt;
in vec3 aNormal;
in vec2 aRest;
in float aStick;
uniform vec2 uView;
out vec3 vAt;
out vec3 vNormal;
out vec2 vRest;
out float vStick;
${mt}
void main() {
  vec2 mid = uView * .5;
  vec2 p = mid + (aAt.xy - mid) * (CAMERA / (CAMERA - aAt.z));
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.);
  vAt = aAt; vNormal = aNormal; vRest = aRest; vStick = aStick;
}`,zt=`#version 300 es
precision highp float;
in vec3 vAt;
in vec3 vNormal;
in vec2 vRest;
in float vStick;
uniform vec2 uView;
uniform float uFade;
out vec4 color;
${mt}
${pt}
vec4 over(vec4 under, vec4 top) { return top + under * (1. - top.a); }

// The room the film mirrors: dim, lighter overhead, with a row of tall windows that slide over it as it moves or bends.
float room(vec3 ray, vec2 where) {
  float air = mix(.8, .42, smoothstep(-.7, .8, ray.y));
  float d = dot(where * (.0018 / SIZE) + ray.xy * .28, vec2(.92, .39));
  d = mod(d + .27, .54) - .27;
  float wide = smoothstep(.062, .018, abs(d + .05));
  float thin = smoothstep(.016, .004, abs(d - .1));
  return air + 1.25 * wide + .9 * thin;
}

void main() {
  float sd = filmSd(vRest);
  float soft = max(fwidth(sd), .001) * .7;
  float inside = smoothstep(soft, -soft, sd);
  if (inside < .003) discard;
  vec2 mid = uView * .5;
  vec3 eye = normalize(vec3(mid, CAMERA) - vAt);
  vec3 n = normalize(vNormal);
  float facing = dot(n, eye);
  float back = step(facing, 0.);
  n = facing < 0. ? -n : n;
  float stuck = clamp(vStick, 0., 1.);
  float onTab = smoothstep(-.5 * GRIP, 2. * GRIP, bodySd(vRest));

  // The plastic keeps a little of the light, more of the red than the blue.
  vec4 c = vec4(vec3(0., .29, .71) * .028, .028);
  // A milky veil: thin where the film is pressed on, thicker where air has got under it, thickest on the glue side.
  float veil = mix(mix(.06, .085, back), .045, stuck);
  c = over(c, vec4(vec3(veil), veil));
  // The tab is frosted, with three ridges to pinch.
  float frost = onTab * .6;
  c = over(c, vec4(vec3(.93, .94, .96) * frost, frost));
  vec2 g = (vRest - vec2(HW + 13.5 * GRIP, 0.)) / GRIP;
  float ridge = (1. - smoothstep(.45, 1.05, min(abs(g.x), abs(abs(g.x) - 3.6)))) * (1. - smoothstep(4., 4.9, abs(g.y))) * .3;
  c = over(c, vec4(vec3(.42, .44, .5) * ridge, ridge));
  // What it mirrors: a little head-on, everything at a glancing angle.
  float mirror = mix(.07, .045, stuck);
  mirror = min(.5, mirror + (1. - mirror) * pow(1. - abs(facing), 4.));
  vec3 ray = reflect(-eye, n);
  float light = room(ray, vAt.xy - mid);
  c = over(c, vec4(vec3(light) * mirror, mirror));
  // A soft lamp all round the eye: wherever the film curls, a band of it shines. It goes by how far the film is
  // turned from the page, not from the eye, so film lying flat stays plain wherever on the page it lies.
  float turn = length(n.xy);
  c.rgb += smoothstep(.15, .3, turn) * (1. - smoothstep(.38, .55, turn)) * .13;
  // Its cut edge catches the light.
  float rim = smoothstep(-1.7 * GRIP, -.3 * GRIP, sd) * .17;
  c = over(c, vec4(vec3(.52) * rim, rim));
  color = c * inside * uFade;
}`,Ht=`#version 300 es
in vec3 aAt;
in vec2 aRest;
in float aStick;
uniform vec2 uView;
out vec2 vRest;
out float vLift;
out float vStick;
void main() {
  // The light comes from above and a little to the left: the higher the film, the further its shadow falls.
  vec2 p = aAt.xy + vec2(.22, .46) * aAt.z;
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., 0., 1.);
  vRest = aRest; vLift = aAt.z; vStick = aStick;
}`,Gt=`#version 300 es
precision highp float;
in vec2 vRest;
in float vLift;
in float vStick;
uniform float uFade;
out vec4 color;
${pt}
void main() {
  float sd = filmSd(vRest);
  float soft = max(fwidth(sd), .001);
  float inside = smoothstep(soft, -soft, sd);
  float onTab = smoothstep(-.5 * GRIP, 2. * GRIP, bodySd(vRest));
  float dark = (.022 * (1. - clamp(vStick, 0., 1.)) + .075 * smoothstep(0., 20. * SIZE, vLift)) * mix(1., 1.25, onTab);
  color = vec4(0., 0., 0., dark * inside * uFade);
}`,ut=`#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  vUv = p * .5 + .5;
  gl_Position = vec4(p, 0., 1.);
}`,Wt=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uFrom;
uniform vec2 uStep;
out vec4 color;
void main() {
  vec4 sum = texture(uFrom, vUv) * .227027;
  sum += (texture(uFrom, vUv + uStep * 1.384615) + texture(uFrom, vUv - uStep * 1.384615)) * .316216;
  sum += (texture(uFrom, vUv + uStep * 3.230769) + texture(uFrom, vUv - uStep * 3.230769)) * .070270;
  color = sum;
}`,Ot=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uFrom;
out vec4 color;
void main() { color = vec4(0., 0., 0., texture(uFrom, vUv).a); }`,q=class{constructor(i){this.canvas=i;let t=i.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!0});if(!t)throw new Error("no webgl2");this.gl=t,this.film=this.program(Nt,zt),this.shadow=this.program(Ht,Gt),this.blur=this.program(ut,Wt),this.show=this.program(ut,Ot),this.none=t.createVertexArray();for(let r=0;r<2;r++){let s=t.createTexture(),e=t.createFramebuffer();t.bindTexture(t.TEXTURE_2D,s),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.targets.push({frame:e,texture:s})}}canvas;gl;film;shadow;blur;show;none;meshes=new Map;targets=[];width=0;height=0;turn=0;program(i,t){let r=this.gl,s=r.createProgram();for(let[e,u]of[[r.VERTEX_SHADER,i],[r.FRAGMENT_SHADER,t]]){let g=r.createShader(e);if(r.shaderSource(g,u),r.compileShader(g),!r.getShaderParameter(g,r.COMPILE_STATUS))throw new Error(`shader: ${r.getShaderInfoLog(g)}`);r.attachShader(s,g),r.deleteShader(g)}if(["aAt","aNormal","aRest","aStick"].forEach((e,u)=>r.bindAttribLocation(s,u,e)),r.linkProgram(s),!r.getProgramParameter(s,r.LINK_STATUS))throw new Error(`program: ${r.getProgramInfoLog(s)}`);return s}load(i){let t=this.gl,r=t.createVertexArray(),s=[];t.bindVertexArray(r),[3,3,2,1].forEach((l,o)=>{let b=t.createBuffer();s.push(b),t.bindBuffer(t.ARRAY_BUFFER,b),o===2?t.bufferData(t.ARRAY_BUFFER,i.rest,t.STATIC_DRAW):t.bufferData(t.ARRAY_BUFFER,i.count*l*4,t.DYNAMIC_DRAW),t.enableVertexAttribArray(o),t.vertexAttribPointer(o,l,t.FLOAT,!1,0,0)});let e=t.createBuffer();s.push(e),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,e),t.bufferData(t.ELEMENT_ARRAY_BUFFER,i.faces.byteLength,t.DYNAMIC_DRAW),t.bindVertexArray(null);let u=i.faces.length/3,g={rows:r,buffers:s,shape:Ct(i),places:new Float32Array(i.count*3),order:new Uint16Array(u).map((l,o)=>o),depth:new Float32Array(u),sorted:new Uint16Array(i.faces.length),seen:0};return this.meshes.set(i,g),g}unload(i){for(let t of i.buffers)this.gl.deleteBuffer(t);this.gl.deleteVertexArray(i.rows)}draw(i,t,r,s){let e=this.gl,u=this.canvas;if(e.isContextLost()||t===0||r===0)return;let g=Math.round(t*s),l=Math.round(r*s),o=Math.max(1,Math.round(g/2)),b=Math.max(1,Math.round(l/2));if(g!==this.width||l!==this.height){this.width=u.width=g,this.height=u.height=l;for(let a of this.targets)e.bindTexture(e.TEXTURE_2D,a.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,o,b,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,a.frame),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a.texture,0)}this.turn++;let p=i.map(({film:a,fade:m})=>{let v=this.meshes.get(a)??this.load(a),{at:E,faces:k}=a,{places:L,order:F,depth:U,sorted:_}=v;v.seen=this.turn;for(let T=0;T<L.length;T++)L[T]=E[T];for(let T=0;T<U.length;T++)U[T]=E[k[T*3]*3+2]+E[k[T*3+1]*3+2]+E[k[T*3+2]*3+2];F.sort((T,n)=>U[T]-U[n]);for(let T=0;T<F.length;T++){let n=F[T]*3;_[T*3]=k[n],_[T*3+1]=k[n+1],_[T*3+2]=k[n+2]}return e.bindVertexArray(v.rows),e.bindBuffer(e.ARRAY_BUFFER,v.buffers[0]),e.bufferSubData(e.ARRAY_BUFFER,0,L),e.bindBuffer(e.ARRAY_BUFFER,v.buffers[1]),e.bufferSubData(e.ARRAY_BUFFER,0,a.normal),e.bindBuffer(e.ARRAY_BUFFER,v.buffers[3]),e.bufferSubData(e.ARRAY_BUFFER,0,a.pressed),e.bufferSubData(e.ELEMENT_ARRAY_BUFFER,0,_),{mesh:v,fade:m}});for(let[a,m]of this.meshes)m.seen!==this.turn&&(this.unload(m),this.meshes.delete(a));let f=a=>{e.uniform2f(e.getUniformLocation(a,"uView"),t,r);let m=e.getUniformLocation(a,"uShape"),v=e.getUniformLocation(a,"uFade");for(let E of p)e.bindVertexArray(E.mesh.rows),e.uniform1fv(m,E.mesh.shape),e.uniform1f(v,E.fade),e.drawElements(e.TRIANGLES,E.mesh.sorted.length,e.UNSIGNED_SHORT,0)};e.disable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.clearColor(0,0,0,0),e.bindFramebuffer(e.FRAMEBUFFER,this.targets[0].frame),e.viewport(0,0,o,b),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(this.shadow),f(this.shadow),e.bindVertexArray(this.none),e.disable(e.BLEND),e.useProgram(this.blur),e.activeTexture(e.TEXTURE0),e.uniform1i(e.getUniformLocation(this.blur,"uFrom"),0);let x=e.getUniformLocation(this.blur,"uStep");for(let a=0;a<4;a++){let m=this.targets[a%2],v=this.targets[(a+1)%2],E=(a<2?1:2)*(s/2);e.bindFramebuffer(e.FRAMEBUFFER,v.frame),e.bindTexture(e.TEXTURE_2D,m.texture),e.uniform2f(x,a%2?0:E/o,a%2?E/b:0),e.drawArrays(e.TRIANGLES,0,3)}e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,g,l),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.useProgram(this.show),e.bindTexture(e.TEXTURE_2D,this.targets[0].texture),e.uniform1i(e.getUniformLocation(this.show,"uFrom"),0),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(this.film),f(this.film),e.bindVertexArray(null)}dispose(){let i=this.gl;for(let t of this.meshes.values())this.unload(t);this.meshes.clear();for(let t of this.targets)i.deleteFramebuffer(t.frame),i.deleteTexture(t.texture);i.deleteVertexArray(this.none);for(let t of[this.film,this.shadow,this.blur,this.show])i.deleteProgram(t)}};var G={button:"e",room:"b",reach:"r",holding:"s"};var $=class{items=[];canvas=null;painter=null;watch=null;zoom=1;raf=0;then=0;until=0;held=null;pointer=-1;swallow=!1;add(i,t="right"){let r={el:i,tab:t,film:null,w:0,h:0,fade:0,state:""};return this.items.push(r),this.watch?.observe(i),this.wake(),()=>{this.items=this.items.filter(s=>s!==r),this.watch?.unobserve(i),delete i.dataset.film,this.held===r&&this.release(),this.wake()}}mount(i,t=1){try{this.painter=new q(i)}catch{return()=>{}}this.canvas=i,this.zoom=t,this.watch=new ResizeObserver(()=>this.wake(200));for(let r of this.items)this.watch.observe(r.el);return window.addEventListener("pointerdown",this.down,!0),window.addEventListener("pointermove",this.move,!0),window.addEventListener("pointerup",this.up,!0),window.addEventListener("pointercancel",this.up,!0),window.addEventListener("click",this.click,!0),window.addEventListener("dragstart",this.drag,!0),window.addEventListener("touchmove",this.touch,{capture:!0,passive:!1}),window.addEventListener("keydown",this.stir,!0),window.addEventListener("keyup",this.stir,!0),window.addEventListener("resize",this.stir),this.wake(),()=>{cancelAnimationFrame(this.raf),this.raf=0,this.then=0,this.held&&this.release(),document.documentElement.classList.remove(G.reach),this.watch?.disconnect(),this.painter?.dispose(),this.watch=null,this.painter=null,this.canvas=null,window.removeEventListener("pointerdown",this.down,!0),window.removeEventListener("pointermove",this.move,!0),window.removeEventListener("pointerup",this.up,!0),window.removeEventListener("pointercancel",this.up,!0),window.removeEventListener("click",this.click,!0),window.removeEventListener("dragstart",this.drag,!0),window.removeEventListener("touchmove",this.touch,!0),window.removeEventListener("keydown",this.stir,!0),window.removeEventListener("keyup",this.stir,!0),window.removeEventListener("resize",this.stir)}}wake(i=0){this.until=Math.max(this.until,performance.now()+i),!this.raf&&this.painter&&(this.raf=requestAnimationFrame(this.frame))}stir=()=>this.wake(700);frame=i=>{this.raf=0;let t=this.canvas,r=this.painter;if(!t||!r)return;let s=this.then?Math.min(.05,(i-this.then)/1e3):1/60;this.then=i;let e=t.offsetWidth,u=t.offsetHeight,g=i<this.until;for(let o of this.items){let b=o.el.offsetWidth,p=o.el.offsetHeight;if(b===0||p===0)continue;(!o.film||o.film.whole&&(b!==o.w||p!==o.h))&&(o.film=new j({w:b,h:p,tab:o.tab}),o.w=b,o.h=p);let f=o.film,x=ot(t,o.el);f.room(e,u),f.seat(x.left+x.width/2,x.top+x.height/2,x.width/o.w),f.frame(s)&&(g=!0),o.fade=Math.min(1,o.fade+s/.22),o.fade<1&&(g=!0);let a=f.glued===0?"off":f.glued<f.sticky?"part":"on";a!==o.state&&(o.el.dataset.film=o.state=a)}let l=[];for(let o of this.items)o.film&&l.push({film:o.film,fade:o.fade});r.draw(l,e,u,Math.min(2,window.devicePixelRatio||1)*this.zoom),g?this.raf=requestAnimationFrame(this.frame):this.then=0};point(i){let t=this.canvas,r=t.getBoundingClientRect(),s=t.offsetWidth/r.width||1;return{x:(i.clientX-r.left)*s,y:(i.clientY-r.top)*s}}find(i,t){for(let r=this.items.length-1;r>=0;r--){let s=this.items[r],e=s.film?s.film.pick(i,t):-1;if(e>=0)return{item:s,at:e}}return null}covered(){let i=document.querySelector("dialog:modal");return i!==null&&!i.contains(this.canvas)}down=i=>{if(this.wake(700),i.button!==0||this.held||this.covered())return;let t=this.point(i),r=this.find(t.x,t.y);if(!r)return;i.preventDefault(),r.item.film.grab(r.at,t.x,t.y),this.held=r.item,this.pointer=i.pointerId,this.swallow=!0,this.items=[...this.items.filter(e=>e!==r.item),r.item];let s=document.documentElement;try{s.setPointerCapture(i.pointerId)}catch{}s.classList.remove(G.reach),s.classList.add(G.holding),s.dataset.filmHeld=""};move=i=>{if(!this.canvas)return;let t=this.point(i);this.held?this.pointer===i.pointerId&&(this.held.film.aim(t.x,t.y),this.wake()):i.pointerType==="mouse"&&!this.covered()&&document.documentElement.classList.toggle(G.reach,this.find(t.x,t.y)!==null)};up=i=>{this.wake(700),!(!this.held||this.pointer!==i.pointerId)&&(this.release(),setTimeout(()=>{this.swallow=!1},0))};release(){this.held?.film?.drop(),this.held=null,this.pointer=-1;let i=document.documentElement;i.classList.remove(G.holding),delete i.dataset.filmHeld,this.wake()}click=i=>{this.swallow&&(this.swallow=!1,i.preventDefault(),i.stopPropagation())};touch=i=>{this.held&&i.cancelable&&i.preventDefault()};drag=i=>{this.held&&i.preventDefault()}};var Xt=document.fonts?.ready??Promise.resolve();for(let y of document.querySelectorAll("[data-peel-room]")){let i=y.querySelector("[data-editor-peel]");if(!i)continue;i.classList.add(G.button),i.setAttribute("data-peel-ready","");let t=()=>{delete i.dataset.pressed};i.addEventListener("pointerdown",e=>{e.button===0&&!e.defaultPrevented&&(i.dataset.pressed="")});for(let e of["pointerup","pointerleave","pointercancel"])i.addEventListener(e,t);if(i.addEventListener("keydown",e=>{e.key!=="Enter"&&e.key!==" "||e.repeat||(i.dataset.pressed="",setTimeout(t,120))}),!("ResizeObserver"in window))continue;let r=document.createElement("canvas");r.className=G.room,r.setAttribute("aria-hidden","true"),y.append(r);let s=new $;s.add(i),Xt.then(()=>s.mount(r))}})();
