/* 観戦。自分は走らず、R.focus の車をカメラが追う */
const foc=()=>R&&(R.me||(R.o.watch?R.focus:null));
/* 追う車を替える。近い車へはカメラがすべるように移る */
function follow(c,auto){const o=R.focus;if(!c||c===o||c.gone)return;const k=R.cam,dx=o.x-c.x,dy=o.y-c.y,nr=dx*dx+dy*dy<62500;k.ox=nr?(k.ox||0)+dx:0;k.oy=nr?(k.oy||0)+dy:0;if(!nr)k.a=Math.atan2(R.T.ty[Math.floor(c.s/R.T.ds)%R.T.N],R.T.tx[Math.floor(c.s/R.T.ds)%R.T.N]);k.pv=c.v;R.focus=c;R.fl=null;R.fT=0;R.we=0;c.rv=null;c.warned=c.warned||{};if(!auto)D.last.wd=c.id;hudT=0;wtT=0;$('psv').hidden=true}
/* 順位で前（-1）か後ろ（1）の車へ。端まで行くと反対側へ回る */
function followBy(d){const L=(R.ord||R.cars).filter(o=>!o.gone&&!(o.out&&R.t-o.outT>8)||o===R.focus),i=L.indexOf(R.focus);follow(L[(i+d+L.length)%L.length])}
/* 追っている車が止まったら次の車へ。ゴールしたら少し見せて結果へ */
function watchStep(dt){const f=R.focus;if(R.done||R.end)return;
 if(f.out&&(f.gone||R.t-(f.outT??R.t)>8)){const L=(R.ord||R.cars).filter(o=>!o.out);if(!L.length){R.end=R.t;return}const n=L.reduce((a,b)=>Math.abs(b.dist-f.dist)<Math.abs(a.dist-f.dist)?b:a);follow(n,1);say(`${f.name}はリタイア。${n.name}を追います`);return}
 const run=R.cars.some(o=>!o.out&&!o.fin);R.we=f.fin?(R.we||0)+dt:0;if(R.flag&&(!run||R.we>8))R.end=R.t+(run?0:2)}
/* 追っている車の状態。タイヤと故障は走りに効いている値、ほかは走った距離からの計算 */
const BADP={'エンジン':'eng','オイル漏れ':'eng','電気系':'eng','ギアボックス':'gbx','サスペンション':'sus'};
function condOf(c){const T=R.T,q=c.q,km=Math.max(0,c.dist)/1000*R.wm,p=q.c,z=v=>clamp(v,.02,1),lf=T.k.reduce((a,b)=>a+(b>0?1:-1)*Math.min(Math.abs(b),.02),0)>0;
 const f0=q.r.fuel*R.o.laps*R.wm*1.06,o={ty:[0,1,2,3].map(i=>clamp(c.w*((i%2==1)==lf?1.06:.9)*(i>1?1.03:.97),0,1)),fuel0:f0,fuel:Math.max(1,f0-q.r.fuel*R.wm*Math.max(0,c.dist)/T.L),eng:z(1-km/900/p.e.rel),gbx:z(1-km*.0009/p.g.rel),brk:z(1-km*.0005),sus:z(1-km*.0004*(.5+T.c.bump)),wing:1};
 let n=0;for(const e of R.cars)if(e!==c&&!e.out){const g=wrapD(e.dist-c.dist);if(g>3&&g<28)n=1}c.hot=lerp(c.hot??0,n,.02);o.temp=(R.go<0?72:lerp(72,96+(T.c.amb-20)*.4,clamp(c.dist/3000,0,1)))+c.hot*7;
 if(c.die){const k=BADP[c.why],s=Math.min(c.die*.3,T.L*2.5),f=clamp((c.dist-c.die+s)/s,0,1);if(k)o[k]=lerp(o[k],.04,f**1.4);if(c.why=='オイル漏れ')o.temp+=f*24}
 if(c.out=='クラッシュ'){o.wing=.05;o.sus=.12}return o}
const PN={eng:'エンジン',gbx:'ミッション',sus:'サスペンション'};
/* ===== 表示 ===== */
let wtT=0,wtR=[];
function watchUI(){ui().replaceChildren();ov();R.hud=1;$('hud').hidden=false;$('tc').hidden=true;$('h2').hidden=false;$('sign').hidden=true;document.body.classList.add('watch');
 const L=$('wl');wtR=R.cars.map((_,i)=>{const b=h('button',{type:'button',on:{click:()=>{const c=(R.ord||R.cars)[i];if(c.gone||c.out&&R.t-c.outT>8)say(c.name+'はリタイアしました');else follow(c);b.blur()}}},h('i'),h('span'),h('u'));return b});L.replaceChildren(...wtR);L.hidden=innerWidth<=620||innerHeight<=520;
 const hold=(t,d,l)=>btn(t,e=>{followBy(d);e.currentTarget.blur()},{'aria-label':l});
 $('wb').replaceChildren(hold('◀ 前の車',-1,'前を走る車を追う'),h('b',{}),hold('後ろの車 ▶',1,'後ろを走る車を追う'));$('wb').hidden=false;
 $('hb').replaceChildren(btn('一時停止',pause),btn('視点',e=>{flipView();e.currentTarget.blur()},{'aria-label':'ドライバー視点に切り替える'}),btn('順位表',e=>{L.hidden=!L.hidden;wtT=0;e.currentTarget.blur()}));follow1();document.activeElement?.blur?.()}
const follow1=()=>{const c=R.focus;c.warned=c.warned||{};wtT=hudT=0};
function watchOff(){document.body.classList.remove('watch');$('wl').hidden=$('wb').hidden=true}
const inPit=c=>c.pit==2||c.pit&&R.go>0;
function watchHud(dt){const m=R.focus,T=R.T,o=R.o;if(R.paused)return;
 const v=Math.min(VMAX,m.v|0),up=(R.cam.ac||0)>-3&&!m.out&&R.go>0;m.th=up&&m.pit!=2?1:0;const tr=m.pit==2||R.go<0||m.v<2?4500+(R.go<0&&R.go>-2.6?5500:0):m.q.c.RP[v];m.rv=m.rpm=m.rv==null?tr:lerp(m.rv,m.out?0:tr,Math.min(1,dt*14));const su=m.q.su,rm=su.rev;
 $('sp').textContent=Math.round(m.v*3.6);$('ge').textContent=m.v<2?'N':m.q.c.GR[v]+1;$('rn').textContent=(Math.round(m.rpm/100)*100).toLocaleString('en-US');$('rk').style.left=clamp((su.sh-4000)/(rm-3800)*100,0,100)+'%';const rb=$('rb').style;rb.width=clamp((m.rpm-4000)/(rm-3800)*100,0,100)+'%';rb.background=m.rpm>su.sh-250?'#f03a22':m.rpm>m.q.c.e.pk*.86?'#f8d51c':'#7be08a';
 flagHud();pitHud(dt);if((hudT-=dt)>0)return;hudT=.1;const ord=R.ord||R.cars,p=ord.indexOf(m)+1,x=(a,b)=>h('div',{},h('span',{},a),h('span',{},b)),gp=q=>{const d=Math.abs(q.dist-m.dist);return d>T.L?Math.floor(d/T.L)+'周':(d/Math.max(m.v,q.v,30)).toFixed(1)+'秒'};
 const a=ord[p-2],b=ord[p],c=condOf(m);
 $('h1').replaceChildren(h('div',{cls:'wn'},m.name),h('p',{},by(CHS,m.ch).team),h('div',{cls:'p'},m.out?'リタイア':`${p}位`,h('span',{css:'font-size:16px;align-self:end'},m.out?'':`/${R.cars.length}`)),x('周',`${clamp(m.lap+1,1,o.laps)}/${o.laps}`),x('前の周',fmt(m.last)),x('ベスト',fmt(m.best)),x('タイヤ',`${TYR[su.mk].c[m.ty][0]}　交換${m.pits}回`),...(a&&!m.fin&&!m.out?[x('前 '+a.name,gp(a))]:[]),...(b&&!m.fin&&!m.out&&!b.out?[x('後 '+b.name,gp(b))]:[]));
 $('h2').replaceChildren(...condBars(c,c.fuel0));
 for(const k in PN)if(c[k]<.34&&!m.warned[k]&&m.die&&!m.out){m.warned[k]=1;say(`${m.name}、${PN[k]}に不調`)}if(c.ty[0]>.72&&!m.warned.w&&!m.want&&!m.pit)m.warned.w=1;
 $('wb').children[1].textContent=m.name;
 if((wtT-=.1)<=0&&!$('wl').hidden){wtT=.3;const ld=ord[0];ord.forEach((c,i)=>{const e=wtR[i],[n,s,g]=e.children,d=ld.dist-c.dist;e.className=(c===m?'on':'')+(c.out?' out':'');n.style.background=c.col[0];s.textContent=`${i+1} ${c.name}`;g.textContent=c.out?'OUT':c.pit?'PIT':c.fin?'ゴール':i==0||R.go<0?'':d>T.L?`+${Math.floor(d/T.L)}周`:'+'+(d/Math.max(ld.v,c.v,40)).toFixed(1)});
  const e=wtR[p-1],L=$('wl');if(R.wf!==m||R.wp!==p){R.wf=m;R.wp=p;L.scrollTop=e.offsetTop-L.clientHeight/2+e.offsetHeight/2}}
 hudTail()}
/* 出走する26台。選んだドライバーが予選落ちなら最後尾に入れる */
function watchGo(){const L=D.last,c=by(CIR,L.trk),n=nLaps(L.laps,c);audioOn();save();const seed=Date.now()&0xffffff,wet=wetOf(L.wet,c),q=qualTimes(track(c.id),lineup(c.rd),1,wet=='wet',seed),G=q.slice(0,26);const w=q.find(e=>e.d==L.wd)||q[0];if(!G.includes(w))G[25]=w;ctx={mode:'watch',id:c.id,rd:c.rd};
 startRace({mode:'race',watch:1,id:c.id,laps:n,wet,diff:1,fail:!!L.damage,grid:G,wm:L.wmul?c.laps/n:1,seed});const f=R.cars.find(o=>o.id==w.d);R.focus=f;R.cam.x=f.x;R.cam.y=f.y;R.cam.a=f.h;watchUI()}
function watchPause(){R.paused=true;const fs=()=>(R.ord||R.cars).filter(o=>!o.out).map((o,i)=>[o.id,`${i+1}位 ${o.name}`]);ov(h('h2',{css:'margin-bottom:12px'},'一時停止'),h('div',{cls:'opt'},sel('wdr','追うドライバー',fs(),R.focus.id,v=>{follow(R.cars.find(o=>o.id==v))}),sel('cam','画面の向き',[['up','進む方向が上'],['north','北が上（固定）']],OPT.cam,v=>{OPT.cam=v;saveSoon()}),sel('vw','視点',VW,OPT.view,v=>{OPT.view=v;saveSoon()}),sel('snd','音',[['0','鳴らす'],['1','消す']],OPT.mute?1:0,v=>{OPT.mute=v=='1';if(!OPT.mute)audioOn();saveSoon()})),h('div',{cls:'row',css:'margin-top:16px'},btn('観戦に戻る',resume,{cls:'go'}),btn('最初からやり直す',watchGo),btn('終わる',()=>{ov();quit()})))}
