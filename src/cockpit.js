/* ドライバー視点。コースと車を WebGL で立体に描く。高さ z は上が正、d(横位置) は右が正 */
let G3=null,G3bad=0;
const EYE={x:-.08,z:.9},isDrv=()=>OPT.view=='drv'&&R&&!R.o.demo&&!G3bad;
const C32={};function c32(h,k=1,a=1){const key=h+k.toFixed(2)+a;let v=C32[key];if(v!=null)return v;let r=128,g=128,b=128;const m=/^#(..)(..)(..)$/.exec(h);if(m)[r,g,b]=[1,2,3].map(i=>parseInt(m[i],16));else if(/^#...$/.test(h))[r,g,b]=[1,2,3].map(i=>parseInt(h[i],16)*17);const q=x=>Math.max(0,Math.min(255,Math.round(x*k)));return C32[key]=(Math.round(a*255)<<24|q(b)<<16|q(g)<<8|q(r))>>>0}
/* 頂点 [x,y,z,色,u,v,材質]。面の明るさは向きから決める */
function Mesh(){let f=new Float32Array(7*2048),w=new Uint32Array(f.buffer),n=0;const o={get n(){return n},get data(){return f.subarray(0,n*7)},reset(){n=0},
 v(x,y,z,c,a=0,b=0,m=0){if((n+1)*7>f.length){const g=new Float32Array(f.length*2);new Uint32Array(g.buffer).set(w);f=g;w=new Uint32Array(f.buffer)}const i=n++*7;f[i]=x;f[i+1]=y;f[i+2]=z;w[i+3]=c;f[i+4]=a;f[i+5]=b;f[i+6]=m},
 tri(a,b,c,h,k){if(k==null)k=o.k(a,b,c);const q=c32(h,k);for(const p of[a,b,c])o.v(p[0],p[1],p[2],q)},
 k(a,b,c){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0],l=Math.hypot(x,y,z)||1;return Math.round((.64+.36*Math.abs(z)/l+.14*Math.abs(x)/l)*20)/20},
 quad(a,b,c,d,h,{m=0,uv,k,al=1}={}){if(k==null)k=m==0||m==5?o.k(a,b,d)||1:1;const q=c32(h,k,al),P=[a,b,c,d],U=uv||[[0,0],[1,0],[1,1],[0,1]];for(const i of[0,1,2,0,2,3])o.v(P[i][0],P[i][1],P[i][2]||0,q,U[i][0],U[i][1],m)},
 /* 中心(x,y)、向きa、長さl(前後)、幅w、高さz0〜z1 */
 box(x,y,a,l,w,z0,z1,h,{top,m=0,uv,bot}={}){const c=Math.cos(a),s=Math.sin(a),p=(u,v,z)=>[x+c*u-s*v,y+s*u+c*v,z],L=l/2,Q=w/2,S=[[-L,-Q,L,-Q,l],[L,-Q,L,Q,w],[L,Q,-L,Q,l],[-L,Q,-L,-Q,w]];for(const[a0,b0,a1,b1,e]of S)o.quad(p(a0,b0,z0),p(a1,b1,z0),p(a1,b1,z1),p(a0,b0,z1),h,{m,uv:uv&&[[0,0],[e/uv,0],[e/uv,(z1-z0)/uv],[0,(z1-z0)/uv]]});o.quad(p(-L,-Q,z1),p(L,-Q,z1),p(L,Q,z1),p(-L,Q,z1),top||h);if(bot)o.quad(p(-L,-Q,z0),p(L,-Q,z0),p(L,Q,z0),p(-L,Q,z0),h,{k:.5})}};return o}
const VS=`attribute vec3 p;attribute vec4 c;attribute vec3 t;uniform mat4 V,M;varying vec4 C;varying vec3 T;varying vec3 W;varying float D;void main(){vec4 w=M*vec4(p,1.);gl_Position=V*w;C=c;T=t;W=w.xyz;D=gl_Position.w;}`;
const FS=`precision highp float;varying vec4 C;varying vec3 T;varying vec3 W;varying float D;uniform vec3 fog,g0,g1;uniform vec4 tint;uniform float wet,time,cheer,stripe,rng;uniform sampler2D tx;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 c=C.rgb;float a=C.a,F=1.,m=T.z,near=clamp(1.-D/90.,0.,1.);
if(m<.5){}
else if(m<1.5){c=mod(floor(W.x/stripe),2.)<1.?g1:g0;c*=.93+.1*n(W.xy*.35)+near*.2*(h(floor(W.xy*3.))-.5);}
else if(m<2.5){c*=.96+.06*n(W.xy*.6)+near*.14*(h(floor(W.xy*7.))-.5);float l=abs(T.x);c*=1.-.07*smoothstep(.62,.2,l);c*=1.-.1*step(fract(T.y/32.),.012)*near;c=mix(c,c*vec3(.58,.62,.72),wet);}
else if(m<3.5){c=fract(T.y/5.2)<.5?vec3(.85,.15,.11):vec3(.96);}
else if(m<4.5){vec2 q=vec2(T.x*1.7,T.y*1.5);q.y-=cheer*.22*max(0.,sin(time*9.+floor(q.x)*1.9));vec2 i=floor(q),f=fract(q);float r=h(i);vec3 k=r<.17?vec3(.94,.23,.13):r<.36?vec3(1.):r<.52?vec3(.97,.84,.11):r<.7?vec3(.17,.37,.77):r<.86?vec3(.95,.71,.55):vec3(.21,.79,.76);float b=step(.12,f.x)*step(f.x,.88)*step(f.y,.82);c=mix(c,f.y>.5?mix(k,vec3(.93,.72,.56),step(.3,f.x)*step(f.x,.7)):k,b*clamp(1.4-D/260.,.45,1.));}
else if(m<5.5){vec2 f=fract(T.xy);c=mix(c,vec3(.25,.33,.42)*(.8+.4*h(floor(T.xy))),step(.28,f.x)*step(f.x,.72)*step(.3,f.y)*step(f.y,.78)*clamp(1.3-D/420.,0.,1.));}
else if(m<6.5){vec2 f=abs(fract(vec2(T.x+T.y,T.x-T.y)*1.1)-.5);float g=step(.44,max(f.x,f.y));a=mix(.10,g*.5,clamp(1.6-D/28.,0.,1.));if(fract(T.x/7.)<.02||T.y>.985*3.)a=.85;}
else if(m<7.5){float b=mod(floor(T.x/14.),6.);vec3 k=b<1.?vec3(.85,.15,.11):b<2.?vec3(.95):b<3.?vec3(.97,.84,.11):b<4.?vec3(.95):b<5.?vec3(.17,.37,.77):vec3(.95);c=k*(T.y>.9?1.05:.86+.14*step(.45,fract(T.y*2.)));}
else if(m<8.5){c=mod(floor(T.x)+floor(T.y),2.)<1.?vec3(.09):vec3(.97);}
else if(m<9.5){vec4 q=texture2D(tx,T.xy);c=q.rgb*C.rgb;a=q.a*C.a;if(a<.08)discard;}
else if(m<10.5){F=0.;}
else if(m>11.5){vec2 q=T.xy*2.-1.;a*=smoothstep(1.,.15,length(q));}
else if(m<11.5){float s=n(W.xy*.22+time*.35)*.6+n(W.xy*.9-time*.5)*.4;c=mix(vec3(.15,.50,.72),vec3(.42,.74,.90),smoothstep(.52,.8,s));}
if(F>.5){c=mix(c,vec3(dot(c,vec3(.33)))*.86,wet*.42);c=mix(c,fog,clamp((D-90.)/rng,0.,1.)*.88);}
gl_FragColor=vec4(c*tint.rgb,a*tint.a);}`;
function gl3(){if(G3)return G3;if(G3bad)return null;const cv3=$('c3');let g=null;try{g=cv3.getContext('webgl',{antialias:true,alpha:false})}catch(e){}if(g&&g.isContextLost())return null;
 const sh=(t,s)=>{const q=g.createShader(t);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(q));return q};
 try{if(!g)throw 0;const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));['p','c','t'].forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw 0;g.useProgram(p);const U={};for(const n of['V','M','fog','g0','g1','tint','wet','time','cheer','stripe','rng','tx'])U[n]=g.getUniformLocation(p,n);for(let i=0;i<3;i++)g.enableVertexAttribArray(i);
  // 鏡に映す後ろの景色
  const ft=g.createTexture();g.bindTexture(g.TEXTURE_2D,ft);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,512,128,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);const rb=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,rb);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,512,128);const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,ft,0);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,rb);g.bindFramebuffer(g.FRAMEBUFFER,null);
  G3={g,U,ft,fb,at:null,cars:{},dyn:{b:g.createBuffer(),m:Mesh()},top:{b:g.createBuffer(),m:Mesh()},q:1,ft0:0,fr:0};G3.wh=[wheel3('#f8d51c'),wheel3('#5b8cf0')].map(vbo);G3.sw=vbo(steer3());G3.sky={};
  if(!cv3.dataset.on){cv3.dataset.on=1;cv3.addEventListener('webglcontextlost',e=>{e.preventDefault();G3=null});}
  return G3}catch(e){G3bad=1;G3=null;console.warn('3D',e&&e.message);return null}}
function vbo(m){const g=G3.g,b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,m.data,g.STATIC_DRAW);return{b,n:m.n}}
/* ===== 形 ===== */
function wheel3(mk){const m=Mesh(),n=14;/* 直径1・幅1 */for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,x=Math.cos(a)*.5,z=Math.sin(a)*.5,X=Math.cos(b)*.5,Z=Math.sin(b)*.5,c=i==0?mk:i%2?'#1b1c20':'#3d4047';m.quad([x,-.5,z],[X,-.5,Z],[X,.5,Z],[x,.5,z],c,{k:1});for(const s of[-.5,.5]){m.tri([0,s,0],[x,s,z],[X,s,Z],'#1d1e22',1);const e=.56;m.tri([0,s*1.02,0],[x*e,s*1.02,z*e],[X*e,s*1.02,Z*e],i%4<2?'#b8bcc2':'#8d9299',1)}}return m}
function steer3(){const m=Mesh(),n=18;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;if(Math.cos(a+.17)<-.86)continue;const p=(t,r,x)=>[x,Math.sin(t)*r,Math.cos(t)*r];m.quad(p(a,.125,-.012),p(b,.125,-.012),p(b,.152,-.012),p(a,.152,-.012),'#2b2d33',{k:1});m.quad(p(a,.152,-.012),p(b,.152,-.012),p(b,.15,.02),p(a,.15,.02),'#17181b',{k:1})}
 m.box(0,0,0,.02,.25,-.016,.018,'#3a3c42');m.box(0,0,0,.02,.07,-.055,.05,'#55585f');m.quad([-.014,-.03,-.012],[-.014,.03,-.012],[-.014,.03,.034],[-.014,-.03,.034],'#f8d51c',{k:1});
 for(const s of[-1,1]){m.box(-.012,s*.143,0,.05,.045,-.035,.05,'#d8261c',{top:'#f03a22'});m.box(-.05,s*.15,0,.04,.045,-.045,.02,'#b81d15')}return m}
/* 車。paintCar と同じ寸法・同じ塗り分け（前が+x、実寸m） */
function car3(o,own){const m=Mesh(),[A,B,C]=o.col,pat=o.pat,rear=pat=='nose'||pat=='rear'?B:A,wing=pat=='plain'?A:B,K='#17181b';
 const sec=(x,w,a,b)=>[[x,-w,a],[x,-w,a+(b-a)*.62],[x,-w*.55,b],[x,w*.55,b],[x,w,a+(b-a)*.62],[x,w,a]];
 const loft=(S,col,top)=>{for(let i=0;i<S.length-1;i++){const p=sec(...S[i]),q=sec(...S[i+1]);for(let e=0;e<5;e++)m.quad(p[e],p[e+1],q[e+1],q[e],e==2&&top?top:col)}for(const s of[S[0],S[S.length-1]]){const p=sec(...s);m.quad(p[0],p[1],p[4],p[5],col);m.quad(p[1],p[2],p[3],p[4],col)}};
 const nose=pat=='side'?B:A;loft([[2.12,.07,.17,.29],[1.7,.12,.15,.4],[1.3,.18,.1,.49]],nose,pat=='stripe'?B:null);loft([[1.3,.18,.1,.49],[.95,.25,.07,.56],[.52,.31,.05,.63]],A,pat=='stripe'?B:null);
 // 操縦席：左右の縁と、暗い内側
 for(const s of[-1,1]){m.quad([.52,s*.31,.05],[-.3,s*.34,.05],[-.3,s*.34,.64],[.52,s*.31,.58],A);m.quad([.52,s*.31,.58],[-.3,s*.34,.64],[-.3,s*.25,.68],[.46,s*.21,.64],A);m.quad([.46,s*.21,.64],[-.3,s*.25,.68],[-.3,s*.23,.3],[.5,s*.19,.3],K)}m.quad([.5,-.19,.3],[.5,.19,.3],[-.3,.23,.3],[-.3,-.23,.3],'#26282d');m.quad([.5,-.21,.3],[.5,.21,.3],[.46,.2,.645],[.46,-.2,.645],'#26282d');m.quad([-.28,-.24,.3],[-.28,.24,.3],[-.3,.2,.72],[-.3,-.2,.72],K);
 if(!own){const r=.155,x=.06,z=.77;for(let i=0;i<8;i++)for(let j=0;j<4;j++){const p=(a,b)=>{const t=a/8*6.2832,u=b/4*Math.PI-Math.PI/2;return[x+Math.cos(t)*Math.cos(u)*r,Math.sin(t)*Math.cos(u)*r,z+Math.sin(u)*r*1.08]};m.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),j==2&&(i==0||i==7)?'#22252b':o.hel,{k:.8+j*.08})}}
 // 吸気口とエンジンカバー
 loft([[-.28,.14,.55,1],[-.5,.15,.5,.98],[-1.1,.11,.4,.72],[-1.72,.07,.3,.46]],rear,pat=='stripe'?B:null);m.quad([-.275,-.09,.82],[-.275,.09,.82],[-.275,.06,.96],[-.275,-.06,.96],'#0e0f11',{k:1});
 const pod=(x0,x1,col,w0,w1)=>{for(const s of[-1,1]){const p=(x,y,z)=>[x,s*y,z],t=.5,u=x1<-1?.34:.5;m.quad(p(x0,w0,.05),p(x1,w1,.05),p(x1,w1,u-.07),p(x0,w0,t-.07),col);m.quad(p(x0,w0,t-.07),p(x1,w1,u-.07),p(x1,w1-.1,u),p(x0,w0-.1,t),col);m.quad(p(x0,w0-.1,t),p(x1,w1-.1,u),p(x1,.1,u+.04),p(x0,.28,t+.04),col)}};
 pod(.42,-.25,pat=='nose'||pat=='rear'||pat=='plain'?A:pat=='side'?B:A,.64,.66);pod(-.25,-1.1,pat=='side'?B:rear,.66,.42);pod(-1.1,-1.75,rear,.42,.2);
 for(const s of[-1,1]){m.quad([.42,s*.3,.08],[.42,s*.62,.08],[.42,s*.56,.46],[.42,s*.3,.48],'#0e0f11',{k:1})}
 m.box(-.6,0,0,2.6,1.24,.03,.05,'#26282c');
 // 前後のウイング
 m.box(1.87,0,0,.3,1.44,.1,.13,A);m.quad([1.76,-.72,.14],[1.76,.72,.14],[1.64,.72,.25],[1.64,-.72,.25],wing);for(const s of[-1,1])m.box(1.87,s*.72,0,.52,.03,.05,.3,C);
 m.box(-1.95,0,0,.34,1.02,.8,.84,wing);m.quad([-2,-.51,.84],[-2,.51,.84],[-2.14,.51,.95],[-2.14,-.51,.95],wing);m.box(-1.9,0,0,.24,1.02,.5,.53,K);for(const s of[-1,1])m.box(-1.9,s*.52,0,.54,.03,.3,.98,C);m.quad([-1.5,-.05,.3],[-1.5,.05,.3],[-1.9,.05,.8],[-1.9,-.05,.8],K);m.box(-1.84,0,0,.06,.1,.28,.36,'#c8202a');
 // サスペンション
 const rod=(a,b)=>{m.quad([a[0]-.025,a[1],a[2]],[a[0]+.025,a[1],a[2]],[b[0]+.025,b[1],b[2]],[b[0]-.025,b[1],b[2]],'#33363c');m.quad([a[0],a[1],a[2]-.018],[a[0],a[1],a[2]+.018],[b[0],b[1],b[2]+.018],[b[0],b[1],b[2]-.018],'#26282c')};for(const s of[-1,1]){rod([1.15,s*.18,.42],[1.36,s*.78,.36]);rod([1.55,s*.13,.36],[1.36,s*.78,.36]);rod([1.3,s*.16,.14],[1.36,s*.78,.2]);rod([-1.05,s*.3,.34],[-1.42,s*.68,.4]);rod([-1.7,s*.15,.3],[-1.42,s*.68,.4])}
 // ミラーの本体
 for(const s of[-1,1]){m.box(.84,s*.53,0,.06,.27,.665,.79,A);m.box(.8,s*.38,0,.04,.14,.6,.66,K)}return m}
/* 人。足・胴・頭の3つの箱 */
function man3(m,x,y,a,col,hat,arm){m.box(x,y,a,.45,.8,0,1.25,col==='#e9ecef'?'#c9ccd0':col);m.box(x,y,a,.6,1.05,1.2,2.3,col);m.box(x,y,a,.55,.55,2.3,2.85,hat);if(arm){const c=Math.cos(a),s=Math.sin(a);for(const e of[-.42,.42])m.box(x+c*.6-s*e,y+s*.6+c*e,a,1,.24,1.75,2,col)}}
/* ===== コース ===== */
/* 鈴鹿の立体交差：上を通る区間を持ち上げる */
function hill(T){if(T.hz)return T.hz;const z=new Float32Array(T.N);if(T.cross){const q=T.cross[1];for(let e=-50;e<=50;e++)z[(q+e+T.N)%T.N]=7.6*Math.cos(Math.min(1,Math.max(0,(Math.abs(e)-6)/44))*Math.PI/2)**2}return T.hz=z}
function zAt(T,s){const z=hill(T),f=((s%T.L+T.L)%T.L)/T.ds,i=Math.floor(f)%T.N;return lerp(z[i],z[(i+1)%T.N],f-Math.floor(f))}
function track3(T){const S=T.scn,N=T.N,hz=hill(T),F=Mesh(),O=Mesh(),A=Mesh(),ix=i=>(i%N+N)%N,off=(i,d,z)=>{i=ix(i);return[T.X[i]-T.ty[i]*d,T.Y[i]+T.tx[i]*d,(z||0)+hz[i]]},up=i=>hz[ix(i)]>.01||hz[ix(i+1)]>.01,hw=T.hw,st=T.street;
 const strip=(M,i0,i1,a,b,col,o={},zz=0)=>{const fa=typeof a=='function'?a:()=>a,fb=typeof b=='function'?b:()=>b;for(let i=i0;i<i1;i++){if(M===F&&up(i))continue;const u=i*T.ds,v=(i+1)*T.ds;M.quad(off(i,fa(ix(i)),zz),off(i,fb(ix(i)),zz),off(i+1,fb(ix(i+1)),zz),off(i+1,fa(ix(i+1)),zz),col,{...o,uv:[[fa(ix(i))/hw,u],[fb(ix(i))/hw,u],[fb(ix(i+1))/hw,v],[fa(ix(i+1))/hw,v]]})}};
 // --- 地面（塗り重ね順） ---
 if(S.seaQ)for(const c of S.seaQ){const far=c.far||c[0];for(let k=0;k<c.length;k++){const a=c[k],b=c[(k+1)%c.length];for(const p of[far,a,b])F.v(p[0],p[1],0,c32('#2f8fc4'),0,0,11)}}
 for(let sd=0;sd<2;sd++){const z=sd?1:-1;for(let i=0;i<N;i++)if(T.gr[sd][i]){const a=hw+6,b=j=>Math.max(a+.5,T.lim[sd][ix(j)]-.6);F.quad(off(i,z*a),off(i+1,z*a),off(i+1,z*b(i+1)),off(i,z*b(i)),'#d9c496')}}
 if(st)strip(F,0,N,-hw-2.6,hw+2.6,'#8a8c8e');
 const P=T.pit,pw=(w,d,z)=>{const p=P.at(w,d);return[p[0],p[1],z||0]},pb=(w0,w1,f,h,col,o)=>{const n=Math.ceil((w1-w0)/4);for(let i=0;i<n;i++){const a=w0+(w1-w0)*i/n,b=w0+(w1-w0)*(i+1)/n;F.quad(pw(a,f(a)),pw(a,h(a)),pw(b,h(b)),pw(b,f(b)),col,o)}},out=w=>Math.max(hw,pitProf(P,w)+2.8*Math.min(1,sm01((w-P.a)/30),sm01((P.b-w)/30)));
 pb(P.a,P.b,()=>hw-.2,out,'#777b81');pb(P.w0-14,P.w1+14,()=>P.fast+2.4,()=>P.gar+1,'#a3a6a8');pb(P.a+4,P.b-4,w=>out(w)-.18,w=>out(w)+.18,'#f4f4f0');
 const kerbs=(M,z)=>{for(const c of T.cor)for(const sg of[-1,1]){const a=c.i-(sg==c.s?1:4),b=c.j+(sg==c.s?2:7);for(let i=a;i<b;i++)if((M===F)!=up(i))M.quad(off(i,sg*(hw-.1),z),off(i,sg*(hw+1.25),z+(M===F?0:.03)),off(i+1,sg*(hw+1.25),z+(M===F?0:.03)),off(i+1,sg*(hw-.1),z),'#ffffff',{m:3,uv:[[0,i*T.ds],[1,i*T.ds],[1,(i+1)*T.ds],[0,(i+1)*T.ds]]})}};kerbs(F,0);
 strip(F,0,N,-hw-.25,hw+.25,'#f4f4f0');strip(F,0,N,-hw+.25,hw-.25,'#6c6f76',{m:2});
 {const w=1.7;strip(F,0,N,i=>T.o[i]-w,i=>T.o[i]+w,'#1e1e22',{al:.16,k:1})}
 F.quad(off(0,-hw),off(0,hw),[off(0,hw)[0]+T.tx[0]*2.4,off(0,hw)[1]+T.ty[0]*2.4],[off(0,-hw)[0]+T.tx[0]*2.4,off(0,-hw)[1]+T.ty[0]*2.4],'#ffffff',{m:8,uv:[[0,0],[14,0],[14,2],[0,2]]});
 for(let i=0;i<26;i++){const p=place(T,-(10+i*8)+3.9,(i%2?1:-1)*hw*.38),c=Math.cos(p[2]),s=Math.sin(p[2]),q=(u,v)=>[p[0]+c*u-s*v,p[1]+s*u+c*v],ln=(a,b,e,f)=>F.quad(q(a,b),q(e,b),q(e,f),q(a,f),'#ffffff',{k:1,al:.8});ln(-.18,-2.1,.18,2.1);ln(-1.6,-2.1,0,-1.85);ln(-1.6,1.85,0,2.1)}
 const U=S.tun;if(U)strip(F,U.a,U.b,i=>-T.lim[0][i]-.6,i=>T.lim[1][i]+.6,'#0e0c1a',{al:.55,k:1});
 // --- 立っているもの ---
 const R0=[];/* 場所ごとに分け、遠いものは描かない */const cell=(x,y,f)=>{R0.push([Math.floor(x/160)+','+Math.floor(y/160),f])};
 if(T.cross){const q=T.cross[1],lo=T.cross[0],dist=i=>{let d=1e9;for(let e=-30;e<=30;e++){const j=ix(lo+e),p=off(i,0);d=Math.min(d,Math.hypot(T.X[j]-p[0],T.Y[j]-p[1]))}return d};const e=hw+2.4;cell(T.X[q],T.Y[q],()=>{strip(O,q-51,q+51,-e,e,T.street?'#8a8c8e':'#4f9b36',{},-.02);strip(O,q-51,q+51,-hw-.25,hw+.25,'#f4f4f0',{},0);strip(O,q-51,q+51,-hw+.25,hw-.25,'#6c6f76',{m:2},.015);for(let i=q-51;i<q+51;i++){const open=dist(i)<hw+3.4||dist(i+1)<hw+3.4;for(const s of[-1,1]){const a=off(i,s*e),b=off(i+1,s*e);if(open){O.quad(a,b,[b[0],b[1],b[2]-1.1],[a[0],a[1],a[2]-1.1],'#c9ccd0');continue}const c=off(i,s*(e+hz[ix(i)]*1.2)),d=off(i+1,s*(e+hz[ix(i+1)]*1.2));c[2]=d[2]=0;O.quad(a,b,d,c,'#4f9b36',{k:.86});if(dist(i-1)<hw+3.4||dist(i+2)<hw+3.4)O.quad(off(i,-e),off(i,e),[...off(i,e).slice(0,2),0],[...off(i,-e).slice(0,2),0],'#a3a6a8')}if(open)O.quad(off(i,-e,-1.1),off(i,e,-1.1),off(i+1,e,-1.1),off(i+1,-e,-1.1),'#6d7078',{k:.7})}kerbs(O,.03)})}
 for(let sd=0;sd<2;sd++){const z=sd?1:-1,L=j=>z*(T.lim[sd][ix(j)]+.3);for(let i=0;i<N;i++){if(P.sd==sd&&(pitMouth(T,i)||pitMouth(T,ix(i+1))))continue;const w=pitW(T,i*T.ds);if(P.sd==sd&&w>P.a+74&&w<P.b-64)continue;if(U&&i>=U.a&&i<U.b)continue;const h=st?1.25:1.15;cell(...off(i,L(i)).slice(0,2),()=>{const u=i*T.ds,v=u+T.ds;O.quad(off(i,L(i)),off(i+1,L(i+1)),off(i+1,L(i+1),h),off(i,L(i),h),'#ffffff',{m:7,uv:[[u,0],[v,0],[v,1],[u,1]]});O.quad(off(i,L(i),h),off(i+1,L(i+1),h),off(i+1,L(i+1)+z*.35,h),off(i,L(i)+z*.35,h),'#dfe3e6',{k:1});if(st)A.quad(off(i,L(i),h),off(i+1,L(i+1),h),off(i+1,L(i+1),h+3),off(i,L(i),h+3),'#4a4d54',{m:6,uv:[[u,0],[v,0],[v,3],[u,3]]})})}}
 // ピットの壁
 {const a=P.a+76,b=P.b-66,n=Math.ceil((b-a)/4);for(let i=0;i<n;i++){const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n,p=pw(u,0);cell(p[0],p[1],()=>{for(const d of[P.wall,P.wall+1.3])O.quad(pw(u,d),pw(v,d),pw(v,d,1.3),pw(u,d,1.3),'#eceef0',{k:.9});O.quad(pw(u,P.wall,1.3),pw(u,P.wall+1.3,1.3),pw(v,P.wall+1.3,1.3),pw(v,P.wall,1.3),'#ffffff',{k:1})})}}
 const forest=T.c.kind=='forest';for(const o of S.ob)cell(o.x,o.y,()=>{const c=Math.cos(o.a),s=Math.sin(o.a),l=(u,v,z)=>[o.x+c*u-s*v,o.y+s*u+c*v,z];
  if(o.t=='tree'){const r=o.w,n=6,ring=(R1,z1,R2,z2,col,k)=>{for(let i=0;i<n;i++){const a=i/n*6.283+o.e,b=(i+1)/n*6.283+o.e,f=k*(.84+.22*Math.cos(a+.6)),q=(t,e,z)=>[o.x+Math.cos(t)*e,o.y+Math.sin(t)*e,z];if(R2<.01)O.tri(q(a,R1,z1),q(b,R1,z1),q(a,0,z2),col,f);else O.quad(q(a,R1,z1),q(b,R1,z1),q(b,R2,z2),q(a,R2,z2),col,{k:f})}};O.box(o.x,o.y,0,.7,.7,0,r*.8,'#6b4a2e');
   if(forest){const H=r*3.1;ring(r*.85,r*.6,0,H*.72,o.e<.5?'#24602f':'#2d6d33',.9);ring(r*.62,H*.45,0,H,o.e<.5?'#2c6c36':'#387a3a',1.05)}else{const q=o.e<.5?'#2f7a34':'#3b8a3a';ring(r*.55,r*.6,r,r*1.3,q,.78);ring(r,r*1.3,r*.72,r*2.1,q,1);ring(r*.72,r*2.1,0,r*2.5,o.e<.5?'#469a43':'#58a94b',1.05)}}
  else if(o.t=='bld')O.box(o.x,o.y,o.a,o.w,o.h,0,8+Math.floor(o.e*6)*3.4,o.c,{m:5,uv:3.4,top:'#b9a88c'});
  else if(o.t=='stand'){const f=o.f,w=o.w/2,d=o.h/2;O.quad(l(-w,-f*d,1.6),l(w,-f*d,1.6),l(w,f*d*.8,8),l(-w,f*d*.8,8),'#9a9ea5',{m:4,uv:[[0,0],[o.w,0],[o.w,10],[0,10]]});O.quad(l(-w,-f*d,0),l(w,-f*d,0),l(w,-f*d,1.6),l(-w,-f*d,1.6),'#2b5fc4');O.quad(l(-w,f*d*.8,0),l(w,f*d*.8,0),l(w,f*d*.8,11),l(-w,f*d*.8,11),'#c9ccd0');for(const e of[-w,w]){O.tri(l(e,-f*d,0),l(e,f*d*.8,0),l(e,f*d*.8,8),'#b0b4ba');O.tri(l(e,-f*d,0),l(e,-f*d,1.6),l(e,f*d*.8,8),'#b0b4ba');O.box(...l(e*.96,-f*d*.1).slice(0,2),0,.3,.3,4,11.4,'#e9ecef')}O.quad(l(-w-.4,-f*d*.4,11.6),l(w+.4,-f*d*.4,11.6),l(w+.4,f*d,11),l(-w-.4,f*d,11),'#eceef0',{k:1})}
  else if(o.t=='boat'){const w=o.w;O.box(o.x,o.y,o.a,w,w*.3,0,w*.12,'#ffffff');O.box(...l(-w*.1,0).slice(0,2),o.a,w*.45,w*.2,w*.12,w*.26,o.e<.5?'#c9a26a':'#9fb6c4');O.box(...l(w*.1,0).slice(0,2),o.a,.25,.25,0,w*.8,'#f4f4f0')}
  else if(o.t=='brd'){for(const e of[-1.3,1.3])O.box(...l(0,e).slice(0,2),o.a,.16,.16,0,2.2,'#6d7078');const b=(v,z)=>l(-.12,v,z);O.box(...l(0,0).slice(0,2),o.a,.14,3.6,1.5,3.5,'#ffffff');O.quad(b(-1.7,1.6),b(1.7,1.6),b(1.7,3.4),b(-1.7,3.4),'#ffffff',{m:9,uv:uvOf(o.n==100?0:1)})}});
 // トンネル
 if(U){const o=hw+9,H=7,TP=17;for(let i=U.a;i<U.b;i++)cell(...off(i,0).slice(0,2),()=>{const a=-T.lim[0][ix(i)]-.6,b=T.lim[1][ix(i)]+.6,c=-T.lim[0][ix(i+1)]-.6,d=T.lim[1][ix(i+1)]+.6,lt=i%3==1;for(const[u,v]of[[a,c],[b,d]]){O.quad(off(i,u),off(i+1,v),off(i+1,v,1.3),off(i,u,1.3),i%4<2?'#8c7434':'#57463a',{k:1});O.quad(off(i,u,1.3),off(i+1,v,1.3),off(i+1,v,H),off(i,u,H),lt?'#7d5f40':'#5c4938',{k:1});if(lt){const g=u<0?.08:-.08;O.quad(off(i,u+g,4.4),off(i+1,v+g,4.4),off(i+1,v+g,5),off(i,u+g,5),'#ffe2a0',{m:10})}}O.quad(off(i,a,H),off(i,b,H),off(i+1,d,H),off(i+1,c,H),lt?'#4b3c33':'#352c2a',{k:1});for(const e of[-o,o])O.quad(off(i,e),off(i+1,e),off(i+1,e,TP),off(i,e,TP),'#ece2cd',{m:5,uv:[[i*1.2,0],[i*1.2+1.2,0],[i*1.2+1.2,5],[i*1.2,5]]});O.quad(off(i,-o,TP),off(i,o,TP),off(i+1,o,TP),off(i+1,-o,TP),'#d08a63')});
  for(const i of[U.a,U.b])cell(...off(i,0).slice(0,2),()=>{const a=-T.lim[0][ix(i)]-.6,b=T.lim[1][ix(i)]+.6;O.quad(off(i,-o,H),off(i,o,H),off(i,o,TP),off(i,-o,TP),'#ece2cd',{k:.95});O.quad(off(i,-o),off(i,a),off(i,a,H),off(i,-o,H),'#d9cbb0');O.quad(off(i,b),off(i,o),off(i,o,H),off(i,b,H),'#d9cbb0');O.quad(off(i+(i==U.a?-.0:0),a,H-.1),off(i,b,H-.1),off(i,b,H+1),off(i,a,H+1),'#f8d51c',{k:1})})}
 R0.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);const cells=[];let k0=null;for(const[k,f]of R0){if(k!==k0){const[x,y]=k.split(',');cells.push({x:+x*160+80,y:+y*160+80,o:O.n,a:A.n,on:0,an:0});k0=k}f();const c=cells[cells.length-1];c.on=O.n-c.o;c.an=A.n-c.a}
 return{F:vbo(F),O:vbo(O),A:vbo(A),cells}}
/* 文字の画像。0:100m 1:50m、2以降はチーム名 */
const uvOf=i=>{const x=(i%2)*.5,y=Math.floor(i/2)/16,e=.004;return[[x+e,y+1/16-e],[x+.5-e,y+1/16-e],[x+.5-e,y+e],[x+e,y+e]]};
function atlas(){const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';const put=(i,t,bg,fg)=>{const x=(i%2)*256,y=Math.floor(i/2)*64;g.fillStyle=bg;g.fillRect(x,y,256,64);g.fillStyle=fg;g.fillText(t,x+128,y+35,236)};g.font='bold 62px sans-serif';put(0,'100','#fff','#16181c');put(1,'50','#fff','#16181c');g.font='40px DotGothic16,sans-serif';const lum=h=>{const m=/^#(..)(..)(..)$/.exec(h);return m?parseInt(m[1],16)*.3+parseInt(m[2],16)*.59+parseInt(m[3],16)*.11:200};R.pits.t.forEach((k,i)=>{const own=k=='ME',h=own?{team:'わがチーム',col:R.me?R.me.col:['#888','#aaa','#fff']}:by(CHS,k);put(i+2,h.team,h.col[0],lum(h.col[0])>130?'#16181c':'#ffffff')});
 const gl=G3.g,t=G3.tx||(G3.tx=gl.createTexture());gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
/* 1レースごとに変わるもの：ガレージ */
function pit3(){const m=Mesh(),T=R.T,P=T.pit,hs=i=>(i*7919%97)/97;R.pits.t.forEach((k,n)=>{const w=R.pits.at[k],p=P.at(w,P.gar),L=R.pits.st-.5,own=k=='ME',h=own?{col:R.me?R.me.col:['#888888','#aaaaaa','#ffffff']}:by(CHS,k),z=P.z,c=Math.cos(p[2]),s=Math.sin(p[2]),l=(u,v,e)=>[p[0]+c*u-s*v*z,p[1]+s*u+c*v*z,e],q=(a,b,e,f,col,o)=>m.quad(l(a,b,e),l(a+0,b,f),l(-a,b,f),l(-a,b,e),col,o),K=L/2;
  q(K,7,0,4.2,'#33363c');for(const e of[-K,K])m.quad(l(e,0,0),l(e,13,0),l(e,13,7.4),l(e,0,7.4),'#d9dbde');m.quad(l(-K,0,7.4),l(K,0,7.4),l(K,13,7.4),l(-K,13,7.4),'#eceae4');m.quad(l(-K,0,.02),l(K,0,.02),l(K,7,.02),l(-K,7,.02),'#55585f',{k:1});
  const a=z>0?[-K,K]:[K,-K];/* 看板は走路側から読める向き */const U=uvOf(n+2);m.quad(l(a[0]*-1,-.05,4.2),l(a[1]*-1,-.05,4.2),l(a[1]*-1,-.05,6.3),l(a[0]*-1,-.05,6.3),'#ffffff',{m:9,uv:U});m.quad(l(-K,-.05,6.3),l(K,-.05,6.3),l(K,-.05,7.4),l(-K,-.05,7.4),h.col[1]==h.col[0]?h.col[2]:h.col[1],{k:.95});
  m.box(...l(-K+1.6,1.3).slice(0,2),p[2],1.9,1,0,1.9,'#c8202a');for(let i=0;i<3;i++)m.box(...l(K-1.4,1.3).slice(0,2),p[2],1.4,1.4,i*.75,i*.75+.68,'#1d1e22');const hat=h.col[1]==h.col[0]?'#ffffff':h.col[1];for(let i=0;i<2;i++)man3(m,...l(-1.6+i*2.6+hs(n*5+i),2.2+hs(n+i)).slice(0,2),p[2]-z*Math.PI/2,h.col[0],hat,0);
  const e=P.at(w,P.wall+2.3);man3(m,e[0],e[1],e[2]-z*Math.PI/2,h.col[0],hat,1)});return vbo(m)}
/* ===== 描画 ===== */
const M4={id:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 car(x,y,z,a,s){const c=Math.cos(a)*s,n=Math.sin(a)*s;return new Float32Array([c,n,0,0,-n,c,0,0,0,0,s,0,x,y,z,1])},
 tr(x,y,z,sx=1,sy=1,sz=1){return new Float32Array([sx,0,0,0,0,sy,0,0,0,0,sz,0,x,y,z,1])},rz(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},ry(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},rx(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])}};
function view3(e,yaw,pit,rol,sx,sy){const cy=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),cr=Math.cos(rol),sr=Math.sin(rol),f=[cy*cp,s*cp,sp],r0=[-s,cy,0],u0=[-cy*sp,-s*sp,cp],r=[0,1,2].map(i=>r0[i]*cr+u0[i]*sr),u=[0,1,2].map(i=>u0[i]*cr-r0[i]*sr),n=.16,F=2600,A=(F+n)/(F-n),B=-2*F*n/(F-n),d=v=>v[0]*e[0]+v[1]*e[1]+v[2]*e[2],o=new Float32Array(16);for(let j=0;j<3;j++){o[j*4]=sx*r[j];o[j*4+1]=sy*u[j];o[j*4+2]=A*f[j];o[j*4+3]=f[j]}o[12]=-sx*d(r);o[13]=-sy*d(u);o[14]=-A*d(f)+B;o[15]=-d(f);o.f=f;return o}
function draw3(b,a=0,n=b.n){if(!n)return;const g=G3.g;if(G3.cur!==b.b){G3.cur=b.b;g.bindBuffer(g.ARRAY_BUFFER,b.b);g.vertexAttribPointer(0,3,g.FLOAT,false,28,0);g.vertexAttribPointer(1,4,g.UNSIGNED_BYTE,true,28,12);g.vertexAttribPointer(2,3,g.FLOAT,false,28,16)}g.drawArrays(g.TRIANGLES,a,n)}
const put3=(d)=>{const g=G3.g;G3.cur=null;g.bindBuffer(g.ARRAY_BUFFER,d.b);g.bufferData(g.ARRAY_BUFFER,d.m.data,g.DYNAMIC_DRAW);d.n=d.m.n};
function sky3(T){const k=T.c.kind;if(G3.sky.k==k)return G3.sky.v;const m=Mesh(),n=48,r=1500,ring=(z0,z1,a,b)=>{for(let i=0;i<n;i++){const t=i/n*6.2832,u=(i+1)/n*6.2832,p=(t,z)=>[Math.cos(t)*r,Math.sin(t)*r,z];const A=p(t,z0),B=p(u,z0),C=p(u,z1),D=p(t,z1);for(const[q,c]of[[A,a],[B,a],[C,b],[A,a],[C,b],[D,b]])m.v(q[0],q[1],q[2],c32(c),0,0,10)}};
 ring(-300,0,'#d7e8f0','#d7e8f0');ring(0,160,'#d7e8f0','#b3d7ee');ring(160,520,'#b3d7ee','#7fbbe6');ring(520,1500,'#7fbbe6','#4f9bd8');ring(1500,9000,'#4f9bd8','#3f8ccc');
 const H=(t,a)=>(Math.sin(t*3+a)+Math.sin(t*7+a*2)*.6+Math.sin(t*13+a*5)*.35)*.5+1,hills=(a,b,c0,R1)=>{for(let i=0;i<96;i++){const t=i/96*6.2832,u=(i+1)/96*6.2832,z=(t)=>a+b*H(t,R1),p=(t,z)=>[Math.cos(t)*(1480-R1*40),Math.sin(t)*(1480-R1*40),z];const q=c32(c0);for(const v of[p(t,-20),p(u,-20),p(u,z(u)),p(t,-20),p(u,z(u)),p(t,z(t))])m.v(v[0],v[1],v[2],q,0,0,10)}};
 if(k=='sea'){hills(90,120,'#a9b7b8',1);hills(20,70,'#b8b39c',2)}else if(k=='city')hills(10,34,'#b9b3a8',1);else{hills(20,42,'#9fc2c8',1);hills(8,20,k=='forest'?'#4f8a58':'#78ad74',2)}
 G3.sky={k,v:vbo(m)};return G3.sky.v}
const hex3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
/* 1回ぶんの景色。own は操縦席を描くか、far は見える距離 */
function scene3(V,e,f,own,far){const g=G3.g,U=G3.U,T=R.T,S=G3.at,th=TH[T.c.kind],wt=R.wet,tin=(r,gg,b,a=1)=>g.uniform4f(U.tint,r,gg,b,a),M=m=>g.uniformMatrix4fv(U.M,false,m);
 g.uniformMatrix4fv(U.V,false,V);const fg=[lerp(.84,.6,wt),lerp(.91,.64,wt),lerp(.94,.68,wt)];g.uniform3f(U.fog,...fg);g.uniform1f(U.rng,far*1.25);g.uniform3f(U.g0,...hex3(th[0]));g.uniform3f(U.g1,...hex3(th[1]));g.uniform1f(U.stripe,T.street?14:11);g.uniform1f(U.wet,wt);g.uniform1f(U.time,R.t%1000);g.uniform1f(U.cheer,CALM.matches?0:Math.min(1,R.chr||0));
 g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);const w1=lerp(1,.72,wt);tin(w1,w1,lerp(1,.74,wt));M(M4.tr(e[0],e[1],0));draw3(sky3(T));tin(1,1,1);
 draw3(G3.gnd);M(M4.id);draw3(S.F);draw3(G3.dyn);
 g.enable(g.DEPTH_TEST);g.depthMask(true);const vis=(c,r)=>{const dx=c.x-e[0],dy=c.y-e[1],l=Math.hypot(dx,dy);return l<far+120&&dx*V.f[0]+dy*V.f[1]>-r};
 const cs=S.cells.filter(c=>vis(c,125));for(const c of cs)draw3(S.O,c.o,c.on);draw3(G3.pit);draw3(G3.top);
 const near=[];for(const o of R.cars){if(o.gone||o===f&&!own)continue;const dx=o.x-e[0],dy=o.y-e[1],l=dx*dx+dy*dy;if(l>far*far*.8||dx*V.f[0]+dy*V.f[1]<-8)continue;const t=inTun(o)?.62:1,ca=Math.cos(o.h),sa=Math.sin(o.h),hit=own&&o!==f&&Math.abs(dx*ca+dy*sa)<4.9&&Math.abs(dy*ca-dx*sa)<2.5;if(hit){near.push(o);continue}tin(t,t*.95,t*.85);body3(o,o===f,l<14400)}
 tin(1,1,1);M(M4.id);g.depthMask(false);for(const c of cs)draw3(S.A,c.a,c.an);
 if(near.length){g.depthMask(true);tin(1,1,1,.3);for(const o of near)body3(o,0,1);tin(1,1,1);g.depthMask(false)}
 if(R.gst3){tin(1,1,1,.38);body3(R.gst3,0,1);tin(1,1,1)}if(G3.smk&&G3.smk.n){M(M4.id);draw3(G3.smk)}g.depthMask(true)}
function body3(o,own,wh){const g=G3.g,U=G3.U,key=(own?'o':'')+o.col.join()+o.pat+o.hel,b=G3.cars[key]||(G3.cars[key]=vbo(car3(o,own))),z=o.z3||0,M=M4.mul(M4.car(o.x,o.y,z,o.h-(o.dr||0),CS),M4.ry(own?0:-(o.pt3||0)));g.uniformMatrix4fv(U.M,false,M);draw3(b);if(!wh)return;
 const mk=G3.wh[o.ty===4||o.su&&o.su.ty&&o.su.ty.includes(4)?1:0];for(const s of[-1,1])for(const[x,y,d,w,a,p]of[[1.36,.92,.68,.32,o.sa||0,o.rf||0],[-1.42,.88,.72,.46,0,o.rr||0]]){g.uniformMatrix4fv(U.M,false,M4.mul(M4.mul(M4.mul(M,M4.tr(x,s*y,d/2)),M4.mul(M4.rz(a),M4.ry(p))),M4.tr(0,0,0,d,w,d)));draw3(mk)}
 if(own){const st=o.me?(R.go<0?inp().s:o.st||0)*1.5-(o.dr||0)*2:(o.sa||0)*6;G3.sr=lerp(G3.sr||0,clamp(st,-2.2,2.2),.25);g.uniformMatrix4fv(U.M,false,M4.mul(M4.mul(M,M4.tr(.4,0,.6)),M4.mul(M4.ry(-.35),M4.rx(-G3.sr))));draw3(G3.sw);
  // 鏡
  g.uniformMatrix4fv(U.M,false,M);g.bindTexture(g.TEXTURE_2D,G3.ft);draw3(G3.mir);g.bindTexture(g.TEXTURE_2D,G3.tx)}}
/* 毎コマ作り直すもの：影、タイヤ跡、走行ライン、旗、煙、ピットの人 */
function dyn3(f){const T=R.T,d=G3.dyn.m,t=G3.top.m,s=(G3.smk=G3.smk||{b:G3.g.createBuffer(),m:Mesh()}).m;d.reset();t.reset();s.reset();const hz=hill(T);
 for(const k of R.skid){if((k[0]-f.x)**2+(k[1]-f.y)**2>40000)continue;for(const o of[-1.5,1.5]){const u=-Math.sin(k[4]),v=Math.cos(k[4]),p=(x,y,w)=>[x+u*(o+w),y+v*(o+w),0];d.quad(p(k[0],k[1],-.3),p(k[0],k[1],.3),p(k[2],k[3],.3),p(k[2],k[3],-.3),'#141416',{k:1,al:.4})}}
 if(R.wet<.6&&R.me&&R.G.ln&&OPT.line!==false&&!R.me.pit&&!R.me.fin||R.me&&R.G.ln&&OPT.line!==false&&!R.me.pit&&!R.me.fin)guideEach((i,j,cl,al)=>{const z=hz[i],M=z>.01?t:d,w=.42,p=(i,e)=>[T.lx[i]-T.ty[i]*e,T.ly[i]+T.tx[i]*e,hz[i]?hz[i]+.05:0];M.quad(p(i,-w),p(i,w),p(j,w),p(j,-w),cl,{k:1,al:Math.round(al*10)/10})});
 for(const o of R.cars){if(o.gone)continue;o.z3=zAt(T,o.s);o.pt3=Math.atan((zAt(T,o.s+5)-zAt(T,o.s-5))/10);if((o.x-f.x)**2+(o.y-f.y)**2>62500||o.z3>.05)continue;const a=o.h-(o.dr||0),c=Math.cos(a),n=Math.sin(a),p=(u,v)=>[o.x+c*u-n*v+.5,o.y+n*u+c*v+.6,0];d.quad(p(-3.6,-1.8),p(3.5,-1.8),p(3.5,1.8),p(-3.6,1.8),'#0a0c10',{k:1,al:.34})}
 // ピットの枠と作業
 const P=T.pit;for(const k of R.pits.t){const p=P.at(R.pits.at[k],P.work);if((p[0]-f.x)**2+(p[1]-f.y)**2>40000)continue;const c=Math.cos(p[2]),n=Math.sin(p[2]),q=(u,v)=>[p[0]+c*u-n*v,p[1]+n*u+c*v,0],ln=(a,b,e,g)=>d.quad(q(a,b),q(e,b),q(e,g),q(a,g),k=='ME'?'#f8d51c':'#ffffff',{k:1,al:.8});ln(-4.6,-2.6,4.6,-2.35);ln(-4.6,2.35,4.6,2.6);ln(-4.6,-2.5,-4.35,2.5);ln(4.35,-2.5,4.6,2.5);ln(2.9,-2.5,3.1,2.5)}
 const crew=(o,run)=>{const col=o.col[0],hat=o.col[1]==col?(o.col[2]==col?'#ffffff':o.col[2]):o.col[1],z=P.z,c=Math.cos(o.h),n=Math.sin(o.h),l=(u,v)=>[o.x+c*u-n*v,o.y+n*u+c*v],m=(u,v,a,C,H,A)=>man3(t,...l(u,v),o.h+a,C,H,A),left=run?o.svc:99,tt=run?o.svT-o.svc:-1,out=run&&left<.9;for(const[x,y]of[[2.31,1],[2.31,-1],[-2.41,1],[-2.41,-1]]){const b=run&&!out?Math.sin(R.t*31+x)*.05:0;m(x,y*(out?4:2.7)+b,-y*Math.PI/2,col,hat,!out);m(x+(x>0?1.5:-1.5),y*(out?4.4:3.1),-y*Math.PI/2,col,hat,!out);t.box(...l(x+(x>0?-1.3:1.3),y*(out?4.2:3.3)),o.h,1.25,.6,.1,1.3,'#1d1e22')}
  if(!out)m(5.4,0,Math.PI,col,hat,1);m(-5.6,0,0,col,hat,1);if(o.pj&&o.pj.fuel)m(-.7,z*(out?4:2.4),-z*Math.PI/2,'#e9ecef','#d8261c',1);
  // 合図の棒（赤：停止、緑：発進）
  const go=run&&left<.45,e=l(6.6,-z*2.6),a=o.h+Math.PI/2,q=l(6.5,go?-z*2.2:-z*.5);man3(t,...e,o.h+Math.PI,'#f07a1e','#ffffff',1);const r=.8,zc=go?4.2:2.5;for(let i=0;i<10;i++){const A=i/10*6.283,B=(i+1)/10*6.283,pt=(a0,r)=>[q[0]+Math.cos(a)*Math.cos(a0)*r,q[1]+Math.sin(a)*Math.cos(a0)*r,zc+Math.sin(a0)*r];t.tri(pt(A,0),pt(A,r),pt(B,r),go?'#23a34a':'#d8261c',1)}};
 for(const o of R.cars)if(o.pit==2)crew(o,o.svc!=null);if(R.me&&R.me.pit==1)crew({...R.me,...pitPose(),svc:null,pj:{change:true}},0);
 // 係員と旗
 if(R.mar)for(const[k,S,D]of R.mar){const i=((Math.floor(S/T.ds)%T.N)+T.N)%T.N,sd=k=='check'?D>0:D>=0,p=place(T,i*T.ds,(sd?1:-1)*(T.street?T.lim[sd?1:0][i]+1.2:Math.min(T.lim[sd?1:0][i]-.6,T.hw+4)));if((p[0]-f.x)**2+(p[1]-f.y)**2>250000)continue;const z=hz[i]+(T.street?1.3:0),a=p[2]+Math.PI,u=sd?1:-1,rx=-Math.sin(p[2]),ry=Math.cos(p[2]);t.box(p[0],p[1],a,.7,1.1,z,z+2.2,'#f07a1e');t.box(p[0],p[1],a,.55,.55,z+2.2,z+2.8,'#ffffff');const w=Math.sin(R.t*7)*.5,fx=e=>[p[0]-rx*u*e,p[1]-ry*u*e];t.box(...fx(.8),a,.12,.12,z+1.5,z+5.6,'#5a4630');const n=6,h=2.2,W=3.4;for(let e=0;e<n;e++){const A=fx(.8+e*W/n),B=fx(.8+(e+1)*W/n),za=z+5.5+Math.sin(R.t*9-e*.8)*.25*e/n+w*e/n,zb=z+5.5+Math.sin(R.t*9-(e+1)*.8)*.25*(e+1)/n+w*(e+1)/n;if(k=='check')for(let r=0;r<4;r++)t.quad([...A,za-h*r/4],[...B,zb-h*r/4],[...B,zb-h*(r+1)/4],[...A,za-h*(r+1)/4],(e+r)%2?'#16181c':'#ffffff',{k:1});else t.quad([...A,za],[...B,zb],[...B,zb-h],[...A,za-h],FCOL[k].length==4?'#ffffff':FCOL[k],{k:e%2?1:.92})}}
 // 煙・火花・水しぶき
 const ya=f.h+Math.PI/2,bb=(x,y,z,r,c,al)=>{const u=Math.cos(ya)*r,v=Math.sin(ya)*r;s.quad([x-u,y-v,z-r],[x+u,y+v,z-r],[x+u,y+v,z+r],[x-u,y-v,z+r],c,{m:12,k:1,al:Math.round(al*12)/12})};
 for(const p of R.smoke){if((p.x-f.x)**2+(p.y-f.y)**2>40000)continue;bb(p.x,p.y,p.r*.9,p.r*1.3,/^#...$/.test(p.c)?'#555555':p.c,Math.max(0,p.a*.55))}
 for(const p of R.spk){const e=.06+.5*Math.random();bb(p.x,p.y,.12+e*p.t,.045,p.t>.25?'#fff6c8':'#ffb02e',1)}
 if(R.wet>.25)for(const o of R.cars){if(o===f||o.gone||o.v<20)continue;const q=(o.x-f.x)**2+(o.y-f.y)**2;if(q>22500)continue;for(let i=0;i<4;i++)bb(o.x-Math.cos(o.h)*(4+i*3.2)+(Math.random()-.5)*1.5,o.y-Math.sin(o.h)*(4+i*3.2)+(Math.random()-.5)*1.5,o.z3+1+i*.35,1.9+i*.8,'#dfe8ee',R.wet*clamp(o.v/70,0,1)*(.5-i*.08))}
 put3(G3.dyn);put3(G3.top);put3(G3.smk)}
/* 画面全体 */
function render3(dt){const T=R.T,f=foc(),q=gl3();if(!q){if(!G3bad)return false;OPT.view='near';say('この端末ではドライバー視点を表示できません');return false}
 const g=q.g,c3=$('c3'),calm=CALM.matches,c=R.cam;if(c3.hidden){c3.hidden=false;q.at=null}R.chr=cheer();c.x=f.x;c.y=f.y;c.ox=c.oy=0;if(dt>0){const ac=clamp((f.v-(c.pv??f.v))/dt,-45,25);c.pv=f.v;c.ac=(c.ac||0)+(ac-(c.ac||0))*Math.min(1,dt*3.5)}
 // 重い端末では、描く細かさを自動で下げる
 if(dt>0&&!R.paused){q.ft0=lerp(q.ft0||.016,dt,.04);if(++q.fr>90&&q.ft0>.03&&q.q>.5){q.q=Math.max(.5,q.q-.2);q.fr=0;q.ft0=.016}}const px=Math.min(DPR,1.75)*q.q,w=Math.round(W*px),h=Math.round(H*px);if(c3.width!=w||c3.height!=h){c3.width=w;c3.height=h}
 if(!q.at||q.id!=T.id){if(q.at)for(const k of['F','O','A'])g.deleteBuffer(q.at[k].b);q.cur=null;q.at=track3(T);q.id=T.id;q.pr=null}if(q.pr!==R){q.pr=R;q.cur=null;if(q.pit)g.deleteBuffer(q.pit.b);atlas();q.pit=pit3();q.yaw=null}
 if(!q.gnd){const m=Mesh();m.quad([-2500,-2500],[2500,-2500],[2500,2500],[-2500,2500],'#ffffff',{m:1});q.gnd=vbo(m);const k=Mesh();for(const s of[-1,1]){const y=s*.53,x=.805,u0=s<0?0:.5,a=[x,y-.12,.677],b=[x,y+.12,.677],d=[x,y+.12,.778],e=[x,y-.12,.778];k.quad(a,b,d,e,'#ffffff',{m:9,uv:[[u0+.02,.04],[u0+.48,.04],[u0+.48,.96],[u0+.02,.96]]})}q.mir=vbo(k);q.cur=null}
 for(const o of R.cars)if(!o.gone)wheelStep(o,dt);const tn=tunStep(f,dt);dyn3(f);
 // 幽霊（自己ベスト）
 R.gst3=null;if(R.ghost&&R.me&&R.me.lap>=0&&R.o.mode=='ta'){const t=(R.go-R.me.t0)*10,i=Math.floor(t),a=R.ghost[i],b=R.ghost[i+1];if(a&&b&&R.me.dist>0){const k=t-i,o={x:lerp(a[0],b[0],k)/4,y:lerp(a[1],b[1],k)/4,h:a[2]/50,col:R.me.col,pat:R.me.pat,hel:R.me.hel,rf:R.me.rf,rr:R.me.rr};if((o.x-f.x)**2+(o.y-f.y)**2>36)R.gst3=o,o.z3=0}}
 const a=f.h-(f.dr||0),cs=Math.cos(a),sn=Math.sin(a),hs=clamp((f.v-30)/55,0,1),sh=calm||R.paused?0:(hs*hs*.012+Math.max(0,R.shake||0)*.06+(f.sf==1?.03:f.sf>1&&f.v>5?.05:0))*(T.c.bump*.7+.6),ez=EYE.z*CS+(f.z3||0)+(Math.random()-.5)*sh,ex=f.x+cs*EYE.x*CS,ey=f.y+sn*EYE.x*CS;
 const lk=clamp((f.sa||0)*.55,-.16,.16);q.lk=lerp(q.lk||0,lk,Math.min(1,dt*5));const pitch=(f.pt3||0)-.055+(calm?0:clamp((c.ac||0)*.0011,-.035,.016))+(Math.random()-.5)*sh*.25,roll=calm?0:-q.lk*.16;
 const th=.9,asp=W/H,ty=Math.min(.86,Math.max(.5,th/asp)),tx=ty*asp;
 g.enable(g.CULL_FACE);g.disable(g.CULL_FACE);
 // 鏡：後ろの景色を左右反転して描く
 if(asp>.9&&(q.fr2=(q.fr2||0)+1)%2){g.bindFramebuffer(g.FRAMEBUFFER,q.fb);g.viewport(0,0,512,128);g.clearColor(.8,.9,.95,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.bindTexture(g.TEXTURE_2D,q.tx);const E=[f.x-cs*1,f.y-sn*1,ez+.5];scene3(view3(E,a+Math.PI,-.03,0,-1/.95,1/.26),E,f,false,260);g.bindFramebuffer(g.FRAMEBUFFER,null)}
 g.viewport(0,0,w,h);g.clearColor(.8,.9,.95,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.bindTexture(g.TEXTURE_2D,q.tx);const E=[ex,ey,ez],V=view3(E,a+q.lk,pitch,roll,1/tx,1/ty);scene3(V,E,f,true,900);q.V=V;
 // 名前・雨などは上の2D画面に重ねる
 const k=cx;k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,cv.width,cv.height);
 if(OPT.tags!==false){k.textAlign='center';const bx=[];for(const o of R.cars.filter(o=>o!==f&&!o.gone&&o.pit!=2).sort((a,b)=>(a.x-ex)**2+(a.y-ey)**2-(b.x-ex)**2-(b.y-ey)**2)){const dx=o.x-ex,dy=o.y-ey,l=Math.hypot(dx,dy);if(l>95||l<5||(T.cross&&Math.abs((o.z3||0)-(f.z3||0))>4)||inTun(o)!=inTun(f)&&tn.dark<.5)continue;const z=(o.z3||0)+2.5,p=j=>V[j]*o.x+V[4+j]*o.y+V[8+j]*z+V[12+j],cw=p(3);if(cw<4)continue;const X=(p(0)/cw*.5+.5)*cv.width,Y=(.5-p(1)/cw*.5)*cv.height;if(X<0||X>cv.width)continue;const fz=Math.round(clamp(17-l*.07,11,15)*DPR),hw=o.name.length*fz*.5;if(bx.some(b=>Math.abs(b[0]-X)<b[2]+hw&&Math.abs(b[1]-Y)<fz*1.15))continue;bx.push([X,Y,hw]);k.font=`${fz}px DotGothic16,sans-serif`;k.globalAlpha=clamp((95-l)/25,0,1);k.lineWidth=3*DPR;k.strokeStyle='rgba(20,22,26,.8)';k.strokeText(o.name,X,Y);k.fillStyle='#fff';k.fillText(o.name,X,Y)}k.globalAlpha=1}
 if(T.scn.tun)tunEye(k,tn,calm);
 if(R.wet>.06&&tn.dark<.5){k.strokeStyle=`rgba(225,238,255,${.4*R.wet})`;k.lineWidth=DPR*1.2;k.beginPath();const n=Math.round(90*R.wet),L=(10+f.v*.5)*DPR;for(let i=0;i<n;i++){const x=Math.random()*cv.width,y=Math.random()*cv.height*.8,u=(x/cv.width-.5)*2,v=(y/cv.height-.42)*2;k.moveTo(x,y);k.lineTo(x+u*L*(.2+f.v/90),y+(.5+v*f.v/60)*L)}k.stroke()}
 return true}
function off3(){const c=$('c3');if(!c.hidden)c.hidden=true}
/* 視点の切り替え（V、右スティック押し込み、画面のボタン） */
function flipView(){if(!R||R.o.demo)return;if(OPT.view=='drv')OPT.view=OPT.vw0||'near';else{if(!gl3()){say('この端末ではドライバー視点を表示できません');return}OPT.vw0=OPT.view;OPT.view='drv'}saveSoon()}
