/* 旗。yellow 停止車両・スピン / white 遅い車 / blue 周回遅れにされる / green 解除 / check ゴール */
const FLAG={yellow:'イエローフラッグ',white:'ホワイトフラッグ',blue:'ブルーフラッグ',green:'グリーンフラッグ',check:'チェッカーフラッグ'};
const FCOL={yellow:'#f8d51c',white:'#fff',blue:'#1f56c8',green:'#23a34a'};
function flagStep(dt){
 const m=foc(),T=R.T;R.mar=R.mar||[];for(const o of R.cars){
  if(o.out){if(o.outT==null)o.outT=R.t;/* しばらくしたら撤去 */if(!o.me&&!o.gone&&o.v<.5&&R.t-o.outT>90&&(!m||Math.abs(wrapD(o.dist-m.dist))>260))o.gone=1}
  else if(o.q&&!o.pit&&!o.fin&&R.go>12){const s=o.v<.62*o.q.r.V[Math.floor(o.s/T.ds)%T.N];o.slo=s?Math.min(3,(o.slo||0)+dt):Math.max(0,(o.slo||0)-dt*2)}else o.slo=0}
 if(!m||R.o.mode!='race'){R.fl=null;return}
 R.fT=(R.fT||0)-dt;if(R.fT>0)return;R.fT=.1;const mar=[],look=Math.max(380,m.v*6.5);let y=null,w=null,b=null;
 for(const o of R.cars){if(o===m||o.pit||o.gone)continue;const g=wrapD(o.dist-m.dist),stop=o.out||(R.go>12&&!o.fin&&o.v<10);
  if(stop){mar.push(['yellow',o.s-45,o.d]);if(g>-12&&g<look&&(!y||g<y[0]))y=[g,o]}
  else if(o.slo>.7){mar.push(['white',o.s-20,o.d]);if(g>0&&g<look*.8&&m.v>o.v&&(!w||g<w[0]))w=[g,o]}
  else if(g<0&&g>-75&&o.dist-m.dist>T.L*.5&&!m.fin&&!m.out&&!m.pit)b=!b||g>b[0]?[g,o]:b}
 const old=R.fl;let f=null;
 if(R.flag)f={k:'check',a:m.fin?'ゴール':'この周でゴール'};
 else if(m.pit||m.out||R.go<0)f=null;
 else if(y)f={k:'yellow',a:y[1].out?'この先に停止車両':'この先にトラブル車',g:y[0]};
 else if(w)f={k:'white',a:'この先に遅い車',g:w[0]};
 else if(old&&(old.k=='yellow'||old.k=='white'))f={k:'green',a:'通常走行に戻る',e:R.t+2.2};
 else if(old&&old.k=='green'&&R.t<old.e)f=old;
 else if(b)f={k:'blue',a:m.me?'後ろの速い車に道をゆずる':'周回遅れ。道をゆずる'};
 else if(old&&old.k=='blue'&&R.t<old.h)f=old;
 if(f&&f.k=='blue'&&f!=old)f.h=R.t+1.2;
 if(f&&(f.k=='blue'||f.k=='green')){const p=Math.ceil((m.s+50)/140)*140;mar.push([f.k,p,0])}
 if(R.flag)mar.push(['check',3,T.pit.sd?-1:1]);
 if(f&&(!old||old.k!=f.k)&&(f.k=='yellow'||f.k=='white'||f.k=='blue'))beep(f.k=='yellow'?990:740);
 R.fl=f;R.mar=mar}
const wrapD=g=>g-Math.round(g/R.T.L)*R.T.L;
/* はためく旗。左端が竿、(0,0)が竿の上端 */
function cloth(g,k,w,h,t,amp){const n=14,e=w/n;for(let i=0;i<n;i++){const y=Math.sin(t*9-i*.55)*amp*(i/n),sh=Math.cos(t*9-i*.55)*(i/n);if(k=='check'){for(let r=0;r<4;r++){g.fillStyle=((i>>1)+r)%2?'#16181c':'#fff';g.fillRect(i*e,y+r*h/4,e*1.08,h/4*1.03)}}else{g.fillStyle=FCOL[k];g.fillRect(i*e,y,e*1.08,h)}g.fillStyle=sh>0?`rgba(255,255,255,${sh*.22})`:`rgba(0,0,0,${-sh*.24})`;g.fillRect(i*e,y,e*1.08,h)}
 g.strokeStyle='#16181c';g.lineWidth=h*.05;g.beginPath();for(let i=0;i<=n;i++)g.lineTo(i*e,Math.sin(t*9-i*.55)*amp*(i/n));for(let i=n;i>=0;i--)g.lineTo(i*e,h+Math.sin(t*9-i*.55)*amp*(i/n));g.closePath();g.stroke()}
/* コース脇の係員 */
function marshals(g,c,rad){const T=R.T;if(R.mar)for(const[k,s,d]of R.mar){const i=((Math.floor(s/T.ds)%T.N)+T.N)%T.N,sd=k=='check'?d>0:d>=0;const p=place(T,i*T.ds,(sd?1:-1)*(T.street?T.lim[sd?1:0][i]+1.8:Math.min(T.lim[sd?1:0][i]+1.6,T.hw+6)));if((p[0]-c.x)**2+(p[1]-c.y)**2>rad*rad)continue;
 g.save();g.translate(p[0],p[1]);g.rotate(c.a+Math.PI/2);const sw=Math.sin(R.t*7)*.28;g.fillStyle='rgba(20,22,26,.3)';g.beginPath();g.ellipse(.6,.8,1.7,1.3,0,0,7);g.fill();g.strokeStyle='#16181c';g.lineWidth=.3;g.fillStyle='#f07a1e';g.beginPath();g.ellipse(0,0,1.6,1.15,0,0,7);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(0,-.2,.85,0,7);g.fill();g.stroke();
 g.save();g.translate(sd?-1:1,-.7);g.scale(sd?-1:1,1);g.rotate(-.15+sw);g.lineWidth=.34;g.strokeStyle='#5a4630';g.beginPath();g.moveTo(0,0);g.lineTo(.6,-7);g.stroke();g.translate(.6,-7);cloth(g,k,6.6,4.4,R.t,.7);g.restore();g.restore()}}
/* 画面の表示 */
let flKey='';
function flagHud(){const e=$('flag'),f=R.fl;if(!f){if(flKey){e.hidden=true;flKey=''}return}const tx=f.a+(f.g>15?` ${Math.round(f.g/10)*10}m`:''),key=f.k+tx;if(key!=flKey){flKey=key;e.hidden=false;e.className=f.k;e.children[1].replaceChildren(h('b',{},FLAG[f.k]),h('span',{},tx))}
 const cv=e.children[0],g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,72,52);g.strokeStyle='#5a4630';g.lineWidth=3;g.beginPath();g.moveTo(5,5);g.lineTo(5,51);g.stroke();g.save();g.translate(6,8);cloth(g,f.k,60,32,calm?0:R.t,4);g.restore()}
/* ===== 歓声 ===== 声の束とざわめきを計算で作る */
function crowdBuf(AC){const sr=22050,n=sr*5,b=AC.createBuffer(1,n,sr),d=b.getChannelData(0),X=n/sr,PI=Math.PI*2;
 for(let v=0;v<26;v++){const f0=(v%3?190:330)*(1+Math.random()*.7),st=Math.random()*X,ln=1.1+Math.random()*1.8,vb=4+Math.random()*2.5,vow=Math.random()<.5?[.5,1,.7,.25]:[1,.8,.3,.12],am=.5+Math.random()*.5;let ph=Math.random()*PI;const m=Math.floor(ln*sr),s0=Math.floor(st*sr);for(let i=0;i<m;i++){const q=i/m,env=Math.sin(Math.PI*q)**.7,f=f0*(1+.16*Math.sin(Math.PI*q)+.018*Math.sin(PI*vb*i/sr));ph+=PI*f/sr;d[(s0+i)%n]+=am*env*(vow[0]*Math.sin(ph)+vow[1]*Math.sin(2*ph)+vow[2]*Math.sin(3*ph)+vow[3]*Math.sin(5*ph))}}
 let a=0,c=0;const N=new Float32Array(n);for(let i=0;i<n+2000;i++){const w=Math.random()*2-1;a+=.26*(w-a);c+=.05*(a-c);N[i%n]=(a-c)*(1+.35*Math.sin(PI*i*3/n)+.2*Math.sin(PI*i*7/n))}
 let r=0,q=0;for(let i=0;i<n;i++){r+=d[i]**2;q+=N[i]**2}r=Math.sqrt(r/n);q=Math.sqrt(q/n);for(let i=0;i<n;i++)d[i]=Math.tanh((d[i]/r*.6+N[i]/q*.8)*.22);return b}
function crowdOn(AC){const s=AC.createBufferSource();s.buffer=crowdBuf(AC);s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=3200;const g=AC.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();return g}
/* 歓声の大きさ 0〜1.4。スタンドのある直線（-150m〜+130m）で最大 */
function cheer(){const m=foc();if(!m||R.o.demo)return 0;const s=wrapD(m.dist),q=clamp(Math.min((s+330)/180,(300-s)/170),0,1);let e=q*q*(3-2*q);if(R.o.mode=='race'){if(R.go<0)e*=.55;else if(R.go<6)e*=1.25;if(m.fin)e=Math.max(e,.9)*1.3;else if(R.ord&&R.ord.indexOf(m)<3)e*=1.12}else e*=.7;return Math.min(1.4,e)}
