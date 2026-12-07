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
(()=>{function ot(y,e){let t=y.getBoundingClientRect(),r=e.getBoundingClientRect(),s=y.offsetWidth/t.width||1;return{left:(r.left-t.left)*s,top:(r.top-t.top)*s,width:r.width*s,height:r.height*s}}function wt(y){let e=y.h/84,t=Math.max(e,.62),r=2.5*Math.max(e,.5),s=y.w/2-r,i=y.h/2-r;return{size:e,grip:t,hw:s,hh:i,tab:{from:s-14*t,to:s+24*t,hh:10*t,r:8*t,blend:6*t},side:y.tab==="left"?-1:1}}var ct=(y,e,t,r,s)=>{let i=Math.abs(y)-t+s,u=Math.abs(e)-r+s;return Math.hypot(Math.max(i,0),Math.max(u,0))+Math.min(Math.max(i,u),0)-s},ft=(y,e,t)=>ct(e,t,y.hw,y.hh,y.hh),dt=(y,e,t)=>{let{tab:r}=y,s=ft(y,e,t),i=ct(e-(r.from+r.to)/2,t,(r.to-r.from)/2,r.hh,r.r),u=Math.max(r.blend-Math.abs(s-i),0)/r.blend;return Math.min(s,i)-u*u*r.blend*.25},H=14,et=1/600,yt=2,xt=2400,Et=5,At=.9,at=5200,ht=46,Rt=14,lt=.6,X=2,Tt=30,kt=30,Mt=.5,Ft=1.2,Lt=2.6,St=.05,_t=60,Ut=5,Pt=3,Dt=4200,It=.05;function Bt(y){let{hw:e,hh:t,tab:r}=y,s=t/((H-1)/2),i=Math.ceil((r.to+e)/s)+4,u=n=>-e+(n-1)*s,d=n=>(n-(H-1)/2)*s,l=new Float32Array(i*H),o=new Int32Array(i*H).fill(-1);for(let n=0;n<H;n++)for(let h=0;h<i;h++)l[n*i+h]=dt(y,u(h),d(n));let g=[];for(let n=0;n<H-1;n++)for(let h=0;h<i-1;h++){let m=n*i+h;Math.min(l[m],l[m+1],l[m+i],l[m+i+1])>=.5||(g.push(h,n),o[m]=o[m+1]=o[m+i]=o[m+i+1]=0)}let v=0;for(let n=0;n<o.length;n++)o[n]===0&&(o[n]=v++);let f=(n,h)=>n<0||h<0||n>=i||h>=H?-1:o[h*i+n],x=new Float32Array(v*2),a=new Uint8Array(v),p=new Float32Array(v);for(let n=0;n<H;n++)for(let h=0;h<i;h++){let m=f(h,n);if(m<0)continue;let S=u(h),D=d(n);x[m*2]=S,x[m*2+1]=D,a[m]=l[n*i+h]<=1.5?1:0,p[m]=ft(y,S,D)>.5&&S>e-s&&Math.abs(D)<r.hh+s*1.5?0:1}let b=[];for(let n=0;n<g.length;n+=2){let h=g[n],m=g[n+1],S=f(h,m),D=f(h+1,m),I=f(h,m+1),R=f(h+1,m+1);h+m&1?b.push(S,D,I,D,R,I):b.push(S,D,R,S,R,I)}if(y.side<0)for(let n=0;n<b.length;n+=3){let h=b[n+1];b[n+1]=b[n+2],b[n+2]=h}let E=[],k=[],L=[],F=(n,h,m)=>{n<0||h<0||(E.push(n,h),k.push(Math.hypot(x[n*2]-x[h*2],x[n*2+1]-x[h*2+1])),L.push(m?1:0))},U=[],_=(n,h,m)=>{n>=0&&h>=0&&m>=0&&U.push(n,h,m)},T=Array.from({length:v},()=>[]);for(let n=0;n<H;n++)for(let h=0;h<i;h++){let m=f(h,n);if(!(m<0)){F(m,f(h+1,n),!1),F(m,f(h,n+1),!1),F(m,f(h+1,n+1),!1),F(f(h+1,n),f(h,n+1),!1);for(let S of[3,9])F(m,f(h+S,n),!0),F(m,f(h,n+S),!0);F(m,f(h+4,n+4),!0),F(f(h+4,n),f(h,n+4),!0),_(f(h-1,n),m,f(h+1,n)),_(f(h,n-1),m,f(h,n+1)),_(f(h-1,n-1),m,f(h+1,n+1)),_(f(h+1,n-1),m,f(h-1,n+1));for(let S=-1;S<=1;S++)for(let D=-1;D<=1;D++){let I=f(h+D,n+S);I>=0&&I!==m&&T[m].push(I)}}}return{gap:s,count:v,rest:x,solid:a,stick:p,faces:new Uint16Array(b),links:new Int32Array(E),lengths:new Float64Array(k),tether:new Uint8Array(L),folds:new Int32Array(U),near:T}}var j=class{shape;count;at;rest;stick;pressed;normal;faces;sticky;glued;was;speed;fixed;solid;landed;near;links;lengths;tether;folds;seen;cx=0;cy=0;scale=1;placed=!1;w=0;h=0;held=-1;px=0;py=0;hx=0;hy=0;hz=0;ox=0;oy=0;ax=0;ay=0;az=0;tug;gap;size;deep;clock=0;still=0;turn=0;constructor(e){let t=wt(e),r=Bt(t);this.shape=t,this.gap=r.gap,this.size=t.size,this.deep=ht*t.size,this.count=r.count,this.rest=r.rest,this.stick=r.stick,this.faces=r.faces,this.solid=r.solid,this.near=r.near,this.links=r.links,this.lengths=r.lengths,this.tether=r.tether,this.folds=r.folds,this.at=new Float64Array(this.count*3),this.was=new Float64Array(this.count*3),this.speed=new Float64Array(this.count*3),this.normal=new Float32Array(this.count*3),this.pressed=Float32Array.from(this.stick),this.seen=new Float32Array(this.count*2),this.fixed=new Uint8Array(this.count),this.landed=new Uint8Array(this.count),this.tug=new Float32Array(this.count);let s=0;for(let i=0;i<this.count;i++)this.stick[i]===1&&s++,this.fixed[i]=this.stick[i]===1&&this.near[i].every(u=>this.stick[u]===1)?1:0,this.normal[i*3+2]=1;this.sticky=this.glued=s}room(e,t){(e!==this.w||t!==this.h)&&(this.still=0),this.w=e,this.h=t}get whole(){return this.glued===this.sticky&&this.held<0}seat(e,t,r){if(this.placed)this.glued>0&&(Math.abs(e-this.cx)>.001||Math.abs(t-this.cy)>.001||Math.abs(r-this.scale)>1e-5)&&(this.still=0);else{this.placed=!0;for(let s=0;s<this.count;s++){let i=s*3;this.at[i]=this.was[i]=e+this.rest[s*2]*r*this.shape.side,this.at[i+1]=this.was[i+1]=t+this.rest[s*2+1]*r,this.at[i+2]=this.was[i+2]=this.stick[s]>0?0:lt}}this.cx=e,this.cy=t,this.scale=r}pick(e,t){let{at:r,seen:s,faces:i,rest:u,stick:d,count:l}=this,o=this.w/2,g=this.h/2;for(let a=0;a<l;a++){let p=1100/(1100-r[a*3+2]);s[a*2]=o+(r[a*3]-o)*p,s[a*2+1]=g+(r[a*3+1]-g)*p}let v=-1,f=-1/0;for(let a=0;a<i.length;a+=3){let p=i[a],b=i[a+1],E=i[a+2],k=s[p*2],L=s[p*2+1],F=s[b*2]-k,U=s[b*2+1]-L,_=s[E*2]-k,T=s[E*2+1]-L,n=F*T-U*_;if(Math.abs(n)<1e-6)continue;let h=((e-k)*T-(t-L)*_)/n,m=(F*(t-L)-U*(e-k))/n,S=1-h-m;if(h<0||m<0||S<0||dt(this.shape,u[p*2]*S+u[b*2]*h+u[E*2]*m,u[p*2+1]*S+u[b*2+1]*h+u[E*2+1]*m)>1)continue;let D=r[p*3+2]*S+r[b*3+2]*h+r[E*3+2]*m;if(D<=f)continue;f=D,v=-1;let I=-1;d[p]===0&&S>I&&(I=S,v=p),d[b]===0&&h>I&&(I=h,v=b),d[E]===0&&m>I&&(v=E)}if(f>-1/0)return v;let x=144;for(let a=0;a<l;a++){if(d[a]!==0||!this.solid[a])continue;let p=(s[a*2]-e)**2+(s[a*2+1]-t)**2;p<x&&(x=p,v=a)}return v}grab(e,t,r){let s=this.at[e*3+2],i=1100/(1100-s);this.held=e,this.px=this.hx=t,this.py=this.hy=r,this.ox=this.w/2+(this.at[e*3]-this.w/2)*i-t,this.oy=this.h/2+(this.at[e*3+1]-this.h/2)*i-r,this.hz=s,this.ax=this.at[e*3],this.ay=this.at[e*3+1],this.az=s,this.still=0}aim(e,t){this.px=Math.min(this.w,Math.max(0,e)),this.py=Math.min(this.h,Math.max(0,t)),this.still=0}drop(){this.held=-1,this.still=0}get holding(){return this.held>=0}frame(e){if(!this.placed||this.still>=.5&&this.held<0)return!1;this.clock+=e;let t=0;for(;this.clock>=et&&t<30;)this.step(et),this.clock-=et,t++;return t===30&&(this.clock=0),this.face(),this.still>=.5&&this.held<0?(this.speed.fill(0),!1):!0}step(e){let{at:t,was:r,speed:s,normal:i,stick:u,fixed:d,rest:l,solid:o,landed:g,count:v,cx:f,cy:x,scale:a,size:p,gap:b}=this,E=a*this.shape.side,k=1-Math.exp(-Et*e),L=Math.exp(-At*e);for(let R=0,c=0;R<v;R++,c+=3){if(g[R]=0,d[R]){t[c]=r[c]=f+l[R*2]*E,t[c+1]=r[c+1]=x+l[R*2+1]*a,t[c+2]=r[c+2]=0,s[c]=s[c+1]=s[c+2]=0;continue}let w=s[c],M=s[c+1]+xt*e,A=s[c+2],P=i[c],W=i[c+1],B=i[c+2],C=(w*P+M*W+A*B)*k;w=(w-P*C)*L,M=(M-W*C)*L,A=(A-B*C)*L;let z=Math.hypot(w,M,A);if(z>at){let N=at/z;w*=N,M*=N,A*=N}r[c]=t[c],r[c+1]=t[c+1],r[c+2]=t[c+2],t[c]+=w*e,t[c+1]+=M*e,t[c+2]+=A*e}if(this.held>=0){let R=1-Math.exp(-e/.012);this.hx+=(this.px-this.hx)*R,this.hy+=(this.py-this.hy)*R,this.hz+=(kt*p-this.hz)*(1-Math.exp(-e/.07));let c=Math.exp(-e/.08);this.ox*=c,this.oy*=c;let w=(1100-this.hz)/1100,M=this.w/2+(this.hx+this.ox-this.w/2)*w,A=this.h/2+(this.hy+this.oy-this.h/2)*w,P=this.hz;if(this.glued>0){let N=M,Z=A,Y=P,it=this.held*2,K=this.tug;K.fill(0);for(let V=0;V<2;V++)for(let O=0;O<v;O++){let rt=u[O];if(rt===0)continue;let st=Math.hypot(l[O*2]-l[it],l[O*2+1]-l[it+1])+.5*p+(1-rt)*b*1.5,J=f+l[O*2]*E,Q=x+l[O*2+1]*a,nt=Math.hypot(M-J,A-Q,P);if(nt<=st)continue;let tt=st/nt;M=J+(M-J)*tt,A=Q+(A-Q)*tt,P*=tt,K[O]=1}let gt=Math.hypot(M-N,A-Z,P-Y);for(let V=0;V<v;V++)K[V]*=gt}let W=M-this.ax,B=A-this.ay,C=P-this.az,z=Math.hypot(W,B,C);if(z>1e-9){let N=Math.min(z*(1-Math.exp(-e/.02)),Dt*e)/z;this.ax+=W*N,this.ay+=B*N,this.az+=C*N}}let F=this.h-X,U=this.w-X,_=this.w/2,T=this.h/2;this.deep+=((this.held>=0||this.glued>0?ht:Rt)*p-this.deep)*(1-Math.exp(-e/.18));let n=this.deep;for(let R=0;R<yt;R++){if(this.held>=0){let c=this.held*3;t[c]=this.ax,t[c+1]=this.ay,t[c+2]=this.az}if(this.glued>0)for(let c=0,w=0;c<v;c++,w+=3){let M=u[c];if(M===0||d[c])continue;let A=1/(1+Mt/(M*M));t[w]+=(f+l[c*2]*E-t[w])*A,t[w+1]+=(x+l[c*2+1]*a-t[w+1])*A,t[w+2]-=t[w+2]*A}this.keep((this.turn++&1)===1),this.flatten();for(let c=0,w=0;c<v;c++,w+=3){if(d[c]||c===this.held)continue;let M=u[c]>0?0:lt;if(t[w+2]<M?t[w+2]=M:t[w+2]>n&&(t[w+2]=n),!o[c])continue;let A=1-t[w+2]/1100,P=T+(F-T)*A;t[w]<_+(X-_)*A?t[w]=_+(X-_)*A:t[w]>_+(U-_)*A&&(t[w]=_+(U-_)*A),t[w+1]>P?(t[w+1]=P,g[c]=1):t[w+1]<T+(X-T)*A&&(t[w+1]=T+(X-T)*A)}}let h=Math.exp(-Tt*e),m=0;for(let R=0,c=0;R<v;R++,c+=3){if(d[R])continue;let w=(t[c]-r[c])/e,M=(t[c+1]-r[c+1])/e,A=(t[c+2]-r[c+2])/e;g[R]&&(w*=h,A*=h),s[c]=w,s[c+1]=M,s[c+2]=A;let P=w*w+M*M+A*A;P>m&&(m=P)}this.still=m<36?this.still+e:0;let S=this.held>=0?Ft*p:Lt*p**.75,D=Ut*p,I=this.held>=0?this.tug:null;if(this.glued>0)for(let R=0,c=0;R<v;R++,c+=3){let w=u[R],M=I?I[R]/D:0;if(w===0||d[R]&&M<=1)continue;let A=0;for(let B of this.near[R]){if(u[B]>=w)continue;let C=B*3,z=Math.hypot(l[B*2]-l[R*2],l[B*2+1]-l[R*2+1]),N=(t[C+2]-t[c+2])*b/z,Z=Math.hypot(t[C]-t[c],t[C+1]-t[c+1],t[C+2]-t[c+2])/z-1,Y=Math.max(0,N)/S+Math.max(0,Z)/St;Y>A&&(A=Y)}A+=M;let P=Math.hypot(t[c]-f-l[R*2]*E,t[c+1]-x-l[R*2+1]*a,t[c+2])/(Pt*p);if(P>A&&(A=P),A<=1)continue;let W=w-_t*(A-1)*e;if(w===1)for(let B of this.near[R])d[B]=0;W<=0?(u[R]=0,this.glued--):u[R]=W}}keep(e){let{at:t,links:r,lengths:s,tether:i,fixed:u,held:d}=this,l=s.length;for(let o=0;o<l;o++){let g=e?l-1-o:o,v=r[g*2],f=r[g*2+1],x=u[v]||v===d?0:1,a=u[f]||f===d?0:1;if(x+a===0)continue;let p=v*3,b=f*3,E=t[b]-t[p],k=t[b+1]-t[p+1],L=t[b+2]-t[p+2],F=Math.hypot(E,k,L);if(F<1e-9||i[g]&&F<=s[g])continue;let U=(F-s[g])/(F*(x+a));t[p]+=E*U*x,t[p+1]+=k*U*x,t[p+2]+=L*U*x,t[b]-=E*U*a,t[b+1]-=k*U*a,t[b+2]-=L*U*a}}flatten(){let{at:e,folds:t,fixed:r,held:s}=this;for(let i=0;i<t.length;i+=3){let u=t[i],d=t[i+1],l=t[i+2],o=r[u]||u===s?0:1,g=r[d]||d===s?0:1,v=r[l]||l===s?0:1;if(o+g+v===0)continue;let f=u*3,x=d*3,a=l*3,p=1/(g+(o+v)*.25+It),b=(e[x]-(e[f]+e[a])*.5)*p,E=(e[x+1]-(e[f+1]+e[a+1])*.5)*p,k=(e[x+2]-(e[f+2]+e[a+2])*.5)*p;e[x]-=b*g,e[x+1]-=E*g,e[x+2]-=k*g,e[f]+=b*o*.5,e[f+1]+=E*o*.5,e[f+2]+=k*o*.5,e[a]+=b*v*.5,e[a+1]+=E*v*.5,e[a+2]+=k*v*.5}}face(){let{at:e,normal:t,faces:r,count:s,stick:i,pressed:u,near:d}=this;for(let l=0;l<s;l++){let o=i[l]*2;for(let g of d[l])o+=i[g];u[l]=o/(d[l].length+2)}t.fill(0);for(let l=0;l<r.length;l+=3){let o=r[l]*3,g=r[l+1]*3,v=r[l+2]*3,f=e[g]-e[o],x=e[g+1]-e[o+1],a=e[g+2]-e[o+2],p=e[v]-e[o],b=e[v+1]-e[o+1],E=e[v+2]-e[o+2],k=x*E-a*b,L=a*p-f*E,F=f*b-x*p;t[o]+=k,t[o+1]+=L,t[o+2]+=F,t[g]+=k,t[g+1]+=L,t[g+2]+=F,t[v]+=k,t[v+1]+=L,t[v+2]+=F}for(let l=0;l<s*3;l+=3){let o=Math.hypot(t[l],t[l+1],t[l+2])||1;t[l]/=o,t[l+1]/=o,t[l+2]/=o}}};var Nt=y=>y.toFixed(4),mt=`const float CAMERA = ${Nt(1100)};`,pt=`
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
}`,zt=({shape:y})=>new Float32Array([y.hw,y.hh,(y.tab.from+y.tab.to)/2,(y.tab.to-y.tab.from)/2,y.tab.hh,y.tab.r,y.tab.blend,y.size,y.grip]),Ht=`#version 300 es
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
}`,Gt=`#version 300 es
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
}`,Wt=`#version 300 es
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
}`,Ot=`#version 300 es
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
}`,Vt=`#version 300 es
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
}`,Xt=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uFrom;
out vec4 color;
void main() { color = vec4(0., 0., 0., texture(uFrom, vUv).a); }`,q=class{constructor(e){this.canvas=e;let t=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!0});if(!t)throw new Error("no webgl2");this.gl=t,this.film=this.program(Ht,Gt),this.shadow=this.program(Wt,Ot),this.blur=this.program(ut,Vt),this.show=this.program(ut,Xt),this.none=t.createVertexArray();for(let r=0;r<2;r++){let s=t.createTexture(),i=t.createFramebuffer();t.bindTexture(t.TEXTURE_2D,s),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),this.targets.push({frame:i,texture:s})}}canvas;gl;film;shadow;blur;show;none;meshes=new Map;targets=[];width=0;height=0;turn=0;program(e,t){let r=this.gl,s=r.createProgram();for(let[i,u]of[[r.VERTEX_SHADER,e],[r.FRAGMENT_SHADER,t]]){let d=r.createShader(i);if(r.shaderSource(d,u),r.compileShader(d),!r.getShaderParameter(d,r.COMPILE_STATUS))throw new Error(`shader: ${r.getShaderInfoLog(d)}`);r.attachShader(s,d),r.deleteShader(d)}if(["aAt","aNormal","aRest","aStick"].forEach((i,u)=>r.bindAttribLocation(s,u,i)),r.linkProgram(s),!r.getProgramParameter(s,r.LINK_STATUS))throw new Error(`program: ${r.getProgramInfoLog(s)}`);return s}load(e){let t=this.gl,r=t.createVertexArray(),s=[];t.bindVertexArray(r),[3,3,2,1].forEach((l,o)=>{let g=t.createBuffer();s.push(g),t.bindBuffer(t.ARRAY_BUFFER,g),o===2?t.bufferData(t.ARRAY_BUFFER,e.rest,t.STATIC_DRAW):t.bufferData(t.ARRAY_BUFFER,e.count*l*4,t.DYNAMIC_DRAW),t.enableVertexAttribArray(o),t.vertexAttribPointer(o,l,t.FLOAT,!1,0,0)});let i=t.createBuffer();s.push(i),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,i),t.bufferData(t.ELEMENT_ARRAY_BUFFER,e.faces.byteLength,t.DYNAMIC_DRAW),t.bindVertexArray(null);let u=e.faces.length/3,d={rows:r,buffers:s,shape:zt(e),places:new Float32Array(e.count*3),order:new Uint16Array(u).map((l,o)=>o),depth:new Float32Array(u),sorted:new Uint16Array(e.faces.length),seen:0};return this.meshes.set(e,d),d}unload(e){for(let t of e.buffers)this.gl.deleteBuffer(t);this.gl.deleteVertexArray(e.rows)}draw(e,t,r,s){let i=this.gl,u=this.canvas;if(i.isContextLost()||t===0||r===0)return;let d=Math.round(t*s),l=Math.round(r*s),o=Math.max(1,Math.round(d/2)),g=Math.max(1,Math.round(l/2));if(d!==this.width||l!==this.height){this.width=u.width=d,this.height=u.height=l;for(let a of this.targets)i.bindTexture(i.TEXTURE_2D,a.texture),i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,o,g,0,i.RGBA,i.UNSIGNED_BYTE,null),i.bindFramebuffer(i.FRAMEBUFFER,a.frame),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,a.texture,0)}this.turn++;let v=e.map(({film:a,fade:p})=>{let b=this.meshes.get(a)??this.load(a),{at:E,faces:k}=a,{places:L,order:F,depth:U,sorted:_}=b;b.seen=this.turn;for(let T=0;T<L.length;T++)L[T]=E[T];for(let T=0;T<U.length;T++)U[T]=E[k[T*3]*3+2]+E[k[T*3+1]*3+2]+E[k[T*3+2]*3+2];F.sort((T,n)=>U[T]-U[n]);for(let T=0;T<F.length;T++){let n=F[T]*3;_[T*3]=k[n],_[T*3+1]=k[n+1],_[T*3+2]=k[n+2]}return i.bindVertexArray(b.rows),i.bindBuffer(i.ARRAY_BUFFER,b.buffers[0]),i.bufferSubData(i.ARRAY_BUFFER,0,L),i.bindBuffer(i.ARRAY_BUFFER,b.buffers[1]),i.bufferSubData(i.ARRAY_BUFFER,0,a.normal),i.bindBuffer(i.ARRAY_BUFFER,b.buffers[3]),i.bufferSubData(i.ARRAY_BUFFER,0,a.pressed),i.bufferSubData(i.ELEMENT_ARRAY_BUFFER,0,_),{mesh:b,fade:p}});for(let[a,p]of this.meshes)p.seen!==this.turn&&(this.unload(p),this.meshes.delete(a));let f=a=>{i.uniform2f(i.getUniformLocation(a,"uView"),t,r);let p=i.getUniformLocation(a,"uShape"),b=i.getUniformLocation(a,"uFade");for(let E of v)i.bindVertexArray(E.mesh.rows),i.uniform1fv(p,E.mesh.shape),i.uniform1f(b,E.fade),i.drawElements(i.TRIANGLES,E.mesh.sorted.length,i.UNSIGNED_SHORT,0)};i.disable(i.DEPTH_TEST),i.disable(i.CULL_FACE),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA),i.clearColor(0,0,0,0),i.bindFramebuffer(i.FRAMEBUFFER,this.targets[0].frame),i.viewport(0,0,o,g),i.clear(i.COLOR_BUFFER_BIT),i.useProgram(this.shadow),f(this.shadow),i.bindVertexArray(this.none),i.disable(i.BLEND),i.useProgram(this.blur),i.activeTexture(i.TEXTURE0),i.uniform1i(i.getUniformLocation(this.blur,"uFrom"),0);let x=i.getUniformLocation(this.blur,"uStep");for(let a=0;a<4;a++){let p=this.targets[a%2],b=this.targets[(a+1)%2],E=(a<2?1:2)*(s/2);i.bindFramebuffer(i.FRAMEBUFFER,b.frame),i.bindTexture(i.TEXTURE_2D,p.texture),i.uniform2f(x,a%2?0:E/o,a%2?E/g:0),i.drawArrays(i.TRIANGLES,0,3)}i.bindFramebuffer(i.FRAMEBUFFER,null),i.viewport(0,0,d,l),i.clear(i.COLOR_BUFFER_BIT),i.enable(i.BLEND),i.useProgram(this.show),i.bindTexture(i.TEXTURE_2D,this.targets[0].texture),i.uniform1i(i.getUniformLocation(this.show,"uFrom"),0),i.drawArrays(i.TRIANGLES,0,3),i.useProgram(this.film),f(this.film),i.bindVertexArray(null)}dispose(){let e=this.gl;for(let t of this.meshes.values())this.unload(t);this.meshes.clear();for(let t of this.targets)e.deleteFramebuffer(t.frame),e.deleteTexture(t.texture);e.deleteVertexArray(this.none);for(let t of[this.film,this.shadow,this.blur,this.show])e.deleteProgram(t)}};var G={button:"e",room:"b",reach:"r",holding:"s"};var $=class{items=[];canvas=null;painter=null;watch=null;zoom=1;raf=0;then=0;until=0;held=null;pointer=-1;swallow=!1;add(e,t="right"){let r={el:e,tab:t,film:null,w:0,h:0,fade:0,state:""};return this.items.push(r),this.watch?.observe(e),this.wake(),()=>{this.items=this.items.filter(s=>s!==r),this.watch?.unobserve(e),delete e.dataset.film,this.held===r&&this.release(),this.wake()}}mount(e,t=1){try{this.painter=new q(e)}catch{return()=>{}}this.canvas=e,this.zoom=t,this.watch=new ResizeObserver(()=>this.wake(200));for(let r of this.items)this.watch.observe(r.el);return window.addEventListener("pointerdown",this.down,!0),window.addEventListener("pointermove",this.move,!0),window.addEventListener("pointerup",this.up,!0),window.addEventListener("pointercancel",this.up,!0),window.addEventListener("click",this.click,!0),window.addEventListener("dragstart",this.drag,!0),window.addEventListener("touchmove",this.touch,{capture:!0,passive:!1}),window.addEventListener("keydown",this.stir,!0),window.addEventListener("keyup",this.stir,!0),window.addEventListener("resize",this.stir),this.wake(),()=>{cancelAnimationFrame(this.raf),this.raf=0,this.then=0,this.held&&this.release(),document.documentElement.classList.remove(G.reach),this.watch?.disconnect(),this.painter?.dispose(),this.watch=null,this.painter=null,this.canvas=null,window.removeEventListener("pointerdown",this.down,!0),window.removeEventListener("pointermove",this.move,!0),window.removeEventListener("pointerup",this.up,!0),window.removeEventListener("pointercancel",this.up,!0),window.removeEventListener("click",this.click,!0),window.removeEventListener("dragstart",this.drag,!0),window.removeEventListener("touchmove",this.touch,!0),window.removeEventListener("keydown",this.stir,!0),window.removeEventListener("keyup",this.stir,!0),window.removeEventListener("resize",this.stir)}}wake(e=0){this.until=Math.max(this.until,performance.now()+e),!this.raf&&this.painter&&(this.raf=requestAnimationFrame(this.frame))}stir=()=>this.wake(700);frame=e=>{this.raf=0;let t=this.canvas,r=this.painter;if(!t||!r)return;let s=this.then?Math.min(.05,(e-this.then)/1e3):1/60;this.then=e;let i=t.offsetWidth,u=t.offsetHeight,d=e<this.until;for(let o of this.items){let g=o.el.offsetWidth,v=o.el.offsetHeight;if(g===0||v===0)continue;(!o.film||o.film.whole&&(g!==o.w||v!==o.h))&&(o.film=new j({w:g,h:v,tab:o.tab}),o.w=g,o.h=v);let f=o.film,x=ot(t,o.el);f.room(i,u),f.seat(x.left+x.width/2,x.top+x.height/2,x.width/o.w),f.frame(s)&&(d=!0),o.fade=Math.min(1,o.fade+s/.22),o.fade<1&&(d=!0);let a=f.glued===0?"off":f.glued<f.sticky?"part":"on";a!==o.state&&(o.el.dataset.film=o.state=a)}let l=[];for(let o of this.items)o.film&&l.push({film:o.film,fade:o.fade});r.draw(l,i,u,Math.min(2,window.devicePixelRatio||1)*this.zoom),d?this.raf=requestAnimationFrame(this.frame):this.then=0};point(e){let t=this.canvas,r=t.getBoundingClientRect(),s=t.offsetWidth/r.width||1;return{x:(e.clientX-r.left)*s,y:(e.clientY-r.top)*s}}find(e,t){for(let r=this.items.length-1;r>=0;r--){let s=this.items[r],i=s.film?s.film.pick(e,t):-1;if(i>=0)return{item:s,at:i}}return null}covered(){let e=document.querySelector("dialog:modal");return e!==null&&!e.contains(this.canvas)}down=e=>{if(this.wake(700),e.button!==0||this.held||this.covered())return;let t=this.point(e),r=this.find(t.x,t.y);if(!r)return;e.preventDefault(),r.item.film.grab(r.at,t.x,t.y),this.held=r.item,this.pointer=e.pointerId,this.swallow=!0,this.items=[...this.items.filter(i=>i!==r.item),r.item];let s=document.documentElement;try{s.setPointerCapture(e.pointerId)}catch{}s.classList.remove(G.reach),s.classList.add(G.holding),s.dataset.filmHeld=""};move=e=>{if(!this.canvas)return;let t=this.point(e);this.held?this.pointer===e.pointerId&&(this.held.film.aim(t.x,t.y),this.wake()):e.pointerType==="mouse"&&!this.covered()&&document.documentElement.classList.toggle(G.reach,this.find(t.x,t.y)!==null)};up=e=>{this.wake(700),!(!this.held||this.pointer!==e.pointerId)&&(this.release(),setTimeout(()=>{this.swallow=!1},0))};release(){this.held?.film?.drop(),this.held=null,this.pointer=-1;let e=document.documentElement;e.classList.remove(G.holding),delete e.dataset.filmHeld,this.wake()}click=e=>{this.swallow&&(this.swallow=!1,e.preventDefault(),e.stopPropagation())};touch=e=>{this.held&&e.cancelable&&e.preventDefault()};drag=e=>{this.held&&e.preventDefault()}};var vt=document.documentElement,bt=matchMedia("(prefers-reduced-motion: reduce)"),jt=document.fonts?.ready??Promise.resolve();for(let y of document.querySelectorAll("[data-peel-room]")){let u=function(){vt.classList.contains("motion-paused")&&!bt.matches?(i?.(),i=void 0,r.hidden=!0):i||(r.hidden=!1,i=s.mount(r))},e=y.querySelector("[data-editor-peel]");if(!e)continue;e.classList.add(G.button),e.setAttribute("data-peel-ready","");let t=()=>{delete e.dataset.pressed};e.addEventListener("pointerdown",d=>{d.button===0&&!d.defaultPrevented&&(e.dataset.pressed="")});for(let d of["pointerup","pointerleave","pointercancel"])e.addEventListener(d,t);if(e.addEventListener("keydown",d=>{d.key!=="Enter"&&d.key!==" "||d.repeat||(e.dataset.pressed="",setTimeout(t,120))}),!("ResizeObserver"in window))continue;let r=document.createElement("canvas");r.className=G.room,r.setAttribute("aria-hidden","true"),y.append(r);let s=new $;s.add(e);let i;jt.then(()=>{u(),new MutationObserver(u).observe(vt,{attributeFilter:["class"]}),bt.addEventListener("change",u)})}})();
