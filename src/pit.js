/* ピット。w はスタートラインからの距離(m、手前がマイナス)、横位置はコース中心からの距離 */
const PITX={spa:{w0:-128},magnycours:{a:-222,w0:-134}};
function pitGeom(T){const P=T.pit,x=PITX[T.id]||{};P.a=x.a||-240;P.b=190;P.w0=x.w0||-150;P.w1=82;P.wall=T.hw+2.2;P.fast=T.hw+6.3;P.work=T.hw+14;P.gar=T.hw+19.4;P.z=P.sd?1:-1}
const sm01=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const pitW=(T,s)=>{s=(s%T.L+T.L)%T.L;return s>T.L/2?s-T.L:s};
const pitProf=(P,w)=>P.fast*Math.min(sm01((w-P.a)/75),sm01((P.b-w)/65));
// box を渡すと、その前後だけ作業レーンへ寄る
function pitD(T,s,box){const P=T.pit,w=pitW(T,s);if(w<P.a||w>P.b)return null;let d=pitProf(P,w);if(box!=null)d+=(P.work-P.fast)*Math.min(sm01((w-box+13)/11),sm01((box+14-w)/11));return P.z*d}
function pitSlots(T){const P=T.pit,t=[...new Set(lineup(T.c.rd).map(a=>a.ch))];/* 自分は所属チームのピットを使う */const my=R.me&&R.me.ch;if(my&&!t.includes(my))t.push(my);const st=(P.w1-P.w0)/(t.length-1),at={};t.forEach((c,i)=>at[c]=P.w0+i*st);if(my)at.ME=at[my];return{t,at,st}}
const boxOf=c=>c.me?R.pits.at.ME:R.pits.at[c.ch]??R.pits.at.ME;
// 同じチームの2台が同時に入らないようにする
// 同じピットを先に使っている車があれば、手前で待つ
const boxWait=c=>R.cars.some(o=>o!==c&&boxOf(o)==boxOf(c)&&(o.pit==2||o.pit==1&&(g=>g>0||g==0&&o.me)(wrapD(o.dist-c.dist))));
const crewCol=o=>by(CHS,o.ch).col;
const boxBusy=c=>R.cars.some(o=>o!==c&&o.pit&&boxOf(o)==boxOf(c));
// 前の車が近いときの上限速度
function pitGap(c){let v=99;for(const o of R.cars){if(o===c||!o.pit||o.pit==2)continue;const g=wrapD(o.dist-c.dist);if(g>0&&g<34&&Math.abs(o.d-c.d)<3.2)v=Math.min(v,Math.max(0,o.v+(g-13)*1.6))}return v}
const pitClear=c=>!R.cars.some(o=>{if(o===c||!o.pit||o.pit==2||o.wait)return false;const g=wrapD(c.dist-o.dist);return g>-9&&g<26&&Math.abs(o.d)<R.T.pit.fast+2.2});
/* 作業の段取り。[始まり,終わり] 秒 */
function pitPlan(p){let t=2;if(p.change)t=7;if(p.fuel)t=Math.max(t,3+p.fuel/12);const o={tyre:p.change?[0,7]:null,fuel:p.fuel?[.4,2.6+p.fuel/12]:null};for(const[k,d]of[['wing',8],['rep',14],['aero',3]])if(p[k]){o[k]=[t,t+d];t+=d}o.T=t;return o}
/* バイザーを拭く人の近づき具合 0〜1（1で拭いている） */
const wipeAt=(t,T)=>T<4?0:Math.min(sm01((t-.9)/.6),sm01((Math.min(T-1.5,6.2)-t)/.5));
/* ===== 描画 ===== */
function mkPit(T,S){const P=T.pit,N=T.N,at=(w,d)=>place(T,(w%T.L+T.L)%T.L,P.z*d);P.at=at;
 const band=(w0,w1,f,h)=>{const p=new Path2D(),n=Math.ceil((w1-w0)/4),W=i=>w0+(w1-w0)*i/n;for(let i=0;i<=n;i++)p.lineTo(...at(W(i),f(W(i))).slice(0,2));for(let i=n;i>=0;i--)p.lineTo(...at(W(i),h(W(i))).slice(0,2));p.closePath();return p},line=(w0,w1,f)=>{const p=new Path2D(),n=Math.ceil((w1-w0)/4);for(let i=0;i<=n;i++){const w=w0+(w1-w0)*i/n;p.lineTo(...at(w,f(w)).slice(0,2))}return p};
 const out=w=>Math.max(T.hw,pitProf(P,w)+2.8*Math.min(1,sm01((w-P.a)/30),sm01((P.b-w)/30)));
 S.pit={lane:band(P.a,P.b,()=>T.hw-.2,out),apron:band(P.w0-14,P.w1+14,()=>P.fast+2.4,()=>P.gar+1),edge:line(P.a+4,P.b-4,out),mid:line(P.w0-14,P.w1+14,()=>P.fast+2.5),blend1:line(P.a,P.a+76,()=>T.hw+.1),blend2:line(P.b-66,P.b,()=>T.hw+.1),wall:band(P.a+76,P.b-66,()=>P.wall,()=>P.wall+1.3)};
 const pts=[];for(let w=P.a+30;w<P.b-10;w+=5)pts.push(at(w,T.hw+Math.min(18,pitProf(P,w)+6)));S.ob=S.ob.filter(q=>q.t=='brd'||!pts.some(p=>(p[0]-q.x)**2+(p[1]-q.y)**2<(13+Math.max(q.w||0,q.h||0)*.6)**2))}
// 壁を切り欠く範囲（ピットの入口と出口）
const pitMouth=(T,i)=>{const w=pitW(T,i*T.ds),P=T.pit;return w>P.a-2&&w<P.a+76||w>P.b-66&&w<P.b+2};
function man(g,x,y,a,col,hat,arm){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(20,22,26,.28)';g.beginPath();g.ellipse(-.25,.3,.72,1,0,0,7);g.fill();g.strokeStyle='#16181c';g.lineCap='round';if(arm)for(const[w,c]of[[.62,'#16181c'],[.4,col]]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(.1,-.7);g.lineTo(arm,-.28);g.moveTo(.1,.7);g.lineTo(arm,.28);g.stroke()}g.strokeStyle='#16181c';g.lineWidth=.16;g.fillStyle=col;g.beginPath();g.ellipse(0,0,.6,.98,0,0,7);g.fill();g.stroke();g.fillStyle=hat;g.beginPath();g.arc(.08,0,.5,0,7);g.fill();g.stroke();g.restore()}
function wheel(g,x,y,front,rot){const w=front?1.12:1.22,h=front?.52:.73;g.save();g.translate(x,y);g.rotate(rot||0);g.fillStyle='#17181b';g.beginPath();g.roundRect(-w/2,-h/2,w,h,.14);g.fill();g.fillStyle='#4a4d54';g.fillRect(-w*.36,-h*.16,w*.72,h*.32);g.restore()}
function pitGround(g,c,rad){const T=R.T,P=T.pit,S=T.scn.pit;g.fillStyle='#777b81';g.fill(S.lane);g.fillStyle='#a3a6a8';g.fill(S.apron);
 g.strokeStyle='#f4f4f0';g.lineWidth=.35;g.stroke(S.edge);g.setLineDash([3,2]);g.stroke(S.mid);g.setLineDash([]);g.strokeStyle='#fff';g.lineWidth=.5;g.stroke(S.blend1);g.stroke(S.blend2);
 const near=(w,d,r=14)=>{const p=P.at(w,d);return(p[0]-c.x)**2+(p[1]-c.y)**2<(rad+r)**2?p:null};
 for(const[w,t]of[[P.a+58,'PIT'],[P.a+90,'PIT'],[P.b-78,'EXIT']]){const p=near(w,pitProf(P,w));if(!p)continue;g.save();g.translate(p[0],p[1]);g.rotate(p[2]+Math.PI/2);g.fillStyle='rgba(255,255,255,.85)';g.font='2.6px DotGothic16,sans-serif';g.textAlign='center';g.scale(1,1.9);g.fillText(t,0,0,5);g.restore()}
 for(const k of R.pits.t){const w=R.pits.at[k],p=near(w,P.work);if(!p)continue;const me=R.me&&k==R.me.ch,L=R.pits.st;g.save();g.translate(p[0],p[1]);g.rotate(p[2]);g.strokeStyle=me?'#f8d51c':'rgba(255,255,255,.7)';g.lineWidth=me?.4:.24;g.strokeRect(-4.6,-2.5,9.2,5);g.beginPath();g.moveTo(3,-2.5);g.lineTo(3,2.5);g.stroke();g.restore()}}
function pitWalls(g,c,rad){const T=R.T,P=T.pit,S=T.scn.pit,me=R.me,hs=i=>(i*7919%97)/97;
 g.fillStyle='rgba(20,22,26,.3)';g.save();g.translate(.5,.7);g.fill(S.wall);g.restore();g.fillStyle='#e4e6e8';g.fill(S.wall);g.strokeStyle='#8d9299';g.lineWidth=.2;g.stroke(S.wall);
 R.pits.t.forEach((k,n)=>{const w=R.pits.at[k],p=P.at(w,P.gar),q=p&&(p[0]-c.x)**2+(p[1]-c.y)**2<(rad+24)**2;if(!q)return;const own=me&&k==me.ch,tm=by(CHS,k),col=tm.col,z=P.z,L=R.pits.st-.5;
  const busy=R.cars.some(o=>o.pit&&boxOf(o)==w&&(o.pit==2||Math.abs(pitW(T,o.s)-w)<60));
  g.save();g.translate(p[0],p[1]);g.rotate(p[2]);
  g.fillStyle='rgba(20,30,20,.3)';g.fillRect(-L/2+.8,z>0?1:-13.6,L,13.4);g.fillStyle='#26282d';g.fillRect(-L/2,z>0?0:-2.6,L,2.6);
  // 工具箱と予備タイヤ
  g.fillStyle='#c8202a';g.fillRect(-L/2+.7,z*1.15-.5,1.9,1);g.fillStyle='#e9ecef';g.fillRect(-L/2+.7,z*1.15-.12,1.9,.24);for(let i=0;i<4;i++){g.fillStyle='#0e0f11';g.beginPath();g.arc(L/2-1-i*1.25,z*1.1,.6,0,7);g.fill();g.fillStyle='#5b5e64';g.beginPath();g.arc(L/2-1-i*1.25,z*1.1,.24,0,7);g.fill()}
  // 屋根とチームカラーの看板
  g.fillStyle='#eceae4';g.fillRect(-L/2,z>0?2.4:-13,L,10.6);g.fillStyle=col[0];g.fillRect(-L/2,z>0?2.4:-4.6,L,2.2);g.fillStyle=col[1]==col[0]?col[2]:col[1];g.fillRect(-L/2,z>0?4.6:-5.1,L,.5);g.strokeStyle='#16181c';g.lineWidth=.22;g.strokeRect(-L/2,z>0?2.4:-13,L,10.6);
  if(tm){g.save();g.translate(0,z*8.7);g.rotate(Math.PI/2);g.fillStyle='#3a3c42';g.font='1.5px DotGothic16,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(tm.team,0,0,7);g.restore()}
  if(own){g.fillStyle='#f8d51c';g.fillRect(-L/2,z>0?12.2:-13,L,.8)}
  // 待機中のクルー。自分の車が来るときは配置につく
  const hat=col[1]==col[0]?'#fff':col[1];if(!busy)for(let i=0;i<3;i++)man(g,-2.6+i*2.4+hs(n*5+i),-z*(.7+hs(n+i)*.7),-z*Math.PI/2+(hs(n*3+i)-.5),col[0],hat,0);
  g.restore();
  // ピットウォールの机と担当者
  const s=P.at(w,P.wall+2.1);g.save();g.translate(s[0],s[1]);g.rotate(s[2]);g.fillStyle='#4a4d54';g.fillRect(-1.8,-.45,3.6,.9);g.fillStyle='#8fc8ea';g.fillRect(-1.5,-.25,1.1,.5);g.fillRect(.1,-.25,1.1,.5);man(g,-1,z*1,-z*Math.PI/2,col[0],hat,.7);man(g,.9,z*1.05,-z*Math.PI/2,col[0],'#fff',0);
  if(own&&me&&(me.want||me.pit==1)){g.fillStyle='#16181c';g.fillRect(-1.9,-z*2.6-.8,3.8,1.6);g.save();g.translate(0,-z*2.6);g.rotate(Math.PI/2);g.fillStyle='#f8d51c';g.font='1.3px DotGothic16,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('IN',0,0);g.restore()}
  g.restore()})}
/* 停車中の車とクルー */
function service(g,o){const T=R.T,z=T.pit.z,run=o.svc!=null,p=o.pj||{change:true},pl=pitPlan(p),t=run?o.svT-o.svc:-1,cc=crewCol(o),col=cc[0],hat=cc[1]==col?(cc[2]==col?'#fff':cc[2]):cc[1],left=run?o.svc:99,up=run&&t>.45&&left>.35&&(p.change||p.rep);
 const k=(a,b)=>clamp((t-a)/(b-a),0,1),bz=Math.sin(R.t*31)*.05;g.save();g.translate(o.x,o.y);g.rotate(o.h);
 // ジャッキアップで影が離れる
 if(up){g.fillStyle='rgba(20,22,26,.25)';g.fillRect(-3.3,-1.1,6.8,3)}
 const done=[];
 if(p.change)[[2.31,1.56],[2.31,-1.56],[-2.41,1.5],[-2.41,-1.5]].forEach(([x,y],i)=>{const f=x>0,s=Math.sign(y),dl=[.0,.25,.45,.15][i],u=run?clamp((t-.55-dl)/(5.3+dl*.6),0,1):0,on=u<.27||u>.55,ww=f?1.12:1.22,hh=f?.52:.73;
  if(!on){g.fillStyle='#8f9294';g.fillRect(x-ww/2-.05,y-hh/2-.08,ww+.1,hh+.16);g.fillStyle='#2a2c31';g.beginPath();g.arc(x,y-s*.1,.2,0,7);g.fill()}
  const a=clamp((u-.27)/.17,0,1),b=clamp((u-.38)/.17,0,1);
  if(u>=.27)wheel(g,x+(f?1.5:-1.5)*a,y+s*3.1*a,f,a*1.2);if(u<.55)wheel(g,x-(f?1.5:-1.5)*(1-b),y+s*3.1*(1-b),f,(1-b)*.5);
  const gun=run&&(u>.02&&u<.25||u>.58&&u<.86),ok=u>=.88;if(ok)done.push(i);
  // 工具係・外す係・付ける係
  man(g,x,y+s*(ok?2.2:1.62)+(gun?bz:0),-s*Math.PI/2,col,hat,ok?0:.95);if(ok){g.strokeStyle='#16181c';g.lineWidth=.5;g.lineCap='round';g.beginPath();g.moveTo(x+.5,y+s*2.2);g.lineTo(x+1.1,y+s*1.3);g.stroke();g.fillStyle='#f2b48c';g.beginPath();g.arc(x+1.1,y+s*1.3,.24,0,7);g.fill()}
  else{g.fillStyle='#d8261c';g.fillRect(x-.15,y+s*.75-.25,.3,.5)}
  if(gun){g.strokeStyle='#ffd76a';g.lineWidth=.09;g.beginPath();for(let q=0;q<5;q++){const e=Math.random()*6.28,r=.4+Math.random()*.7;g.moveTo(x,y+s*.3);g.lineTo(x+Math.cos(e)*r,y+s*.3+Math.sin(e)*r)}g.stroke()}
  man(g,x+(f?1.35:-1.35)+(f?.5:-.5)*a,y+s*(1.7+2.1*a),-s*Math.PI/2,col,hat,a<1?.95:0);man(g,x-(f?1.35:-1.35),y+s*(3.9-2.1*b),-s*Math.PI/2,col,hat,u<.6?.95:0)});
 // 前後のジャッキ
 if(p.change||p.rep)for(const s of[1,-1]){const x=s*(up?4.5:5.3);g.strokeStyle='#c8202a';g.lineWidth=.3;g.beginPath();g.moveTo(s*3.5,0);g.lineTo(x+s*.6,0);g.stroke();man(g,x+s*.9,0,s>0?Math.PI:0,col,hat,.9)}
 // 給油（ホースはガレージから）
 if(p.fuel){const on=run&&t>pl.fuel[0]&&t<pl.fuel[1],x=-.7,y=z*(on?1.75:3.2);g.strokeStyle='#16181c';g.lineWidth=.42;g.beginPath();g.moveTo(x-1.6,z*5);g.quadraticCurveTo(x-2.2,z*3.4,x,y+z*.5);g.stroke();g.strokeStyle='#f07a1e';g.lineWidth=.2;g.stroke();man(g,x,y,-z*Math.PI/2,'#e9ecef','#d8261c',1);man(g,x+1.5,z*3.7,-z*Math.PI/2,'#e9ecef','#d8261c',0);g.fillStyle='#d8261c';g.fillRect(x+2.1,z*3.3-.25,1,.5)}
 // ウイング交換：古いものを前へ運び、新しいものを付ける
 if(p.wing){const w=pl.wing,q=run?clamp((t-w[0])/(w[1]-w[0]),0,1):0;if(q>.18&&q<.72){g.fillStyle='#a3a6a8';g.fillRect(2.95,-1.4,.9,2.8)}const wg=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);g.fillStyle=o.col[0];g.fillRect(-.3,-1.25,.75,2.5);g.fillStyle=o.col[2];g.fillRect(-.4,-1.35,.95,.16);g.fillRect(-.4,1.19,.95,.16);g.strokeStyle='#16181c';g.lineWidth=.08;g.strokeRect(-.3,-1.25,.75,2.5);g.restore()};
  const a=clamp((q-.18)/.25,0,1),b=clamp((q-.42)/.3,0,1);if(q>.18)wg(3.3+3.2*a,-z*3.6*a,a*.9);if(q<.72)wg(3.3+2.6*(1-b),z*3.4*(1-b),-(1-b)*.9);const act=run&&t>w[0]&&t<w[1];for(const s of[1,-1])man(g,act?4.6:6,s*(act?1.5:2.6),act?Math.PI-s*.5:Math.PI,col,hat,act?.95:0)}
 // 修理：カウルを外して両側から
 if(p.rep){const r=pl.rep,act=run&&t>r[0]&&t<r[1];if(act){g.fillStyle='#4a4d54';g.beginPath();g.roundRect(-2.7,-.45,2.1,.9,.2);g.fill();g.strokeStyle='#c9ccd0';g.lineWidth=.14;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-2.5+i*.5,-.35);g.lineTo(-2.5+i*.5,.35);g.stroke()}g.save();g.translate(-1.4,z*4.2);g.rotate(.3);g.fillStyle=col;g.beginPath();g.roundRect(-1.2,-.45,2.4,.9,.35);g.fill();g.strokeStyle='#16181c';g.lineWidth=.1;g.stroke();g.restore()}for(const s of[1,-1])man(g,-1.2,s*(act?1.55:3.4)+(act?bz:0),-s*Math.PI/2,'#2a4f8f','#fff',act?.95:0)}
 if(p.aero){const r=pl.aero,act=run&&t>r[0]&&t<r[1];man(g,act?4.3:5.4,-1.1,Math.PI,col,'#fff',act?.8:0);man(g,act?-4.3:-5.4,1.1,0,col,'#fff',act?.8:0)}
 // ヘルメットのバイザーを拭く
 {const a=run?wipeAt(t,o.svT):0,y=z*lerp(3.3,1.55,a);man(g,.75,y,-z*Math.PI/2,col,hat,a>.9?1.35:.5);if(a>.9){const q=Math.sin(t*9)*.28;g.fillStyle='#fff';g.strokeStyle='#16181c';g.lineWidth=.08;g.fillRect(.28,q-.22,.3,.44);g.strokeRect(.28,q-.22,.3,.44)}}
 // 合図の棒（赤：停止、緑：発進）
 {const go=run&&left<.45,x=5.9,y=-z*2.7;man(g,x,y,Math.PI-z*.6,'#f07a1e','#fff',.9);g.save();g.translate(x-.6,y+z*.4);g.rotate(go?-z*1.3:0);g.strokeStyle='#2a2c31';g.lineWidth=.22;g.beginPath();g.moveTo(0,0);g.lineTo(-.7,z*2);g.stroke();g.fillStyle=go?'#23a34a':'#d8261c';g.strokeStyle='#fff';g.lineWidth=.2;g.beginPath();g.arc(-.8,z*2.5,.85,0,7);g.fill();g.stroke();g.restore()}
 g.restore()}
// 自分の車が来るのを待つクルーの位置
const pitPose=()=>{const p=R.T.pit.at(R.pits.at.ME,R.T.pit.work);return{x:p[0],y:p[1],h:p[2]}};
/* 画面の進み具合 */
let pvT=0;function pitHud(dt){const e=$('psv'),m=foc();if(m.pit!=2||m.svc==null){e.hidden=true;return}pvT-=dt;if(pvT>0&&!e.hidden)return;pvT=.05;e.hidden=false;const p=m.pj,pl=pitPlan(p),t=m.svT-m.svc;const row=(n,k)=>pl[k]&&h('span',{cls:t>=pl[k][1]-(k=='tyre'?.7:0)?'ok':t>=pl[k][0]?'now':''},(t>=pl[k][1]-(k=='tyre'?.7:0)?'✓ ':'')+n);e.replaceChildren(h('b',{},t.toFixed(1)+'秒'),h('div',{},[row('タイヤ交換','tyre'),row('給油','fuel'),row('ウイング交換','wing'),row('修理','rep'),row('ウイング調整','aero')]))}
/* インパクトレンチとジャッキの音 */
function pitSnd(){const m=foc();if(!AU||!m||m.pit!=2||m.svc==null||R.paused||OPT.mute)return;const t=m.svT-m.svc,ev=[];if(m.pj.change){ev.push([.4,'j'],[m.svT-.35,'j']);[0,.25,.45,.15].forEach(d=>{const u=5.3+d*.6,s=.55+d;ev.push([s+.05*u,'g'],[s+.6*u,'g'])})}m.sn=m.sn||{};ev.forEach(([a,k],i)=>{if(t>=a&&t<a+.3&&!m.sn[i]){m.sn[i]=1;const c=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;o.type='sawtooth';if(k=='g'){f.frequency.value=2100;o.frequency.setValueAtTime(170,c);o.frequency.exponentialRampToValueAtTime(560,c+.18);o.frequency.setValueAtTime(560,c+.75);o.frequency.exponentialRampToValueAtTime(150,c+1);g.gain.setValueAtTime(0,c);g.gain.linearRampToValueAtTime(.1,c+.05);g.gain.setValueAtTime(.1,c+.75);g.gain.linearRampToValueAtTime(0,c+1)}else{f.frequency.value=300;o.frequency.setValueAtTime(130,c);o.frequency.exponentialRampToValueAtTime(45,c+.16);g.gain.setValueAtTime(.25,c);g.gain.linearRampToValueAtTime(0,c+.2)}o.connect(f);f.connect(g);g.connect(AC.destination);o.start();o.stop(c+1.05)}})}
