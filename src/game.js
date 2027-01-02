/* ===== レース本体 ===== */
const $=i=>document.getElementById(i);
const fmt=t=>{if(t==null||!isFinite(t))return'--:--.---';const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<9.9995?'0':'')+s.toFixed(3)};
const CS=1.7;// 車を見やすくする拡大率
let R=null;const key={},touch={l:0,r:0,a:0,b:0};
const GRADE={beginner:{n:'ビギナー',st:.95,br:1,tc:1,ln:1},standard:{n:'スタンダード',st:.3,br:0,tc:1,ln:1},expert:{n:'エキスパート',st:0,br:0,tc:0,ln:0}};
function place(T,s,d){s=(s%T.L+T.L)%T.L;const f=s/T.ds,i=Math.floor(f)%T.N,j=(i+1)%T.N,t=f-Math.floor(f);const tx=lerp(T.tx[i],T.tx[j],t),ty=lerp(T.ty[i],T.ty[j],t),m=Math.hypot(tx,ty);return[lerp(T.X[i],T.X[j],t)-ty/m*d,lerp(T.Y[i],T.Y[j],t)+tx/m*d,Math.atan2(ty,tx),i]}
function surf(T,i,d){const a=Math.abs(d),sd=d>0?1:0;if(a<T.hw)return 0;if(a<T.hw+1.4)return 1;if(T.street)return 0;return T.gr[sd][i]&&a>T.hw+6?3:2}
function mkGravel(T){if(T.gr)return;T.gr=[new Uint8Array(T.N),new Uint8Array(T.N)];if(T.street)return;for(const c of T.cor){const sd=c.s>0?0:1;for(let q=c.i-4;q<=c.j+9;q++){const i=(q+T.N)%T.N;if(T.lim[sd][i]>T.hw+9)T.gr[sd][i]=1}}}
function aiPace(su,T,wet){return sim(compile(su,T,{...freshCond(),fuel:su.fuel},wet),T)}
/* AI車のセッティング（チームごとに計算し再利用） */
const aiCache={};
function aiCar(ch,T,ty,fuel,wet){const k=[ch,T.id,ty,fuel>50?1:0,wet?1:0].join();if(aiCache[k])return aiCache[k];const b=[ch,T.id].join();let base=aiCache[b];if(!base){const s=stockSetup(ch);s.ty=[2,2,2,2];s.fuel=30;base=aiCache[b]=autoSetup(s,T)}
 const s={...base,ty:[ty,ty,ty,ty],fuel};const c=compile(s,T,{...freshCond(),fuel},wet?1:0);return aiCache[k]={su:s,c,r:sim(c,T)}}
function qualTimes(T,L,diff,wet,seed){const g=rng(seed);return L.map(e=>{const q=aiCar(e.ch,T,wet?4:3,15,wet);return{...e,t:q.r.t/(DRV[e.d][2]*diff)*(1+(g()-.5)*.007)}}).sort((a,b)=>a.t-b.t)}

function newCar(e,T){const h=by(CHS,e.ch);return{name:e.me?e.name:DRV[e.d][0],id:e.me?'ME':e.d,no:e.no,me:!!e.me,ch:e.ch,col:e.col||h.col,pat:e.pat||h.pat,hel:e.me?'#f03a22':DRV[e.d][3],skill:e.me?1:DRV[e.d][2],s:0,dist:0,v:0,d:0,x:0,y:0,h:0,lap:0,t0:0,best:null,last:null,w:0,out:null,fin:null,pits:0,pit:0,spr:null}}
/* o: mode free|ta|quali|race, id, laps, su, wet, diff, grade, grid[], wm, refuel, contact, manual */
const RUNUP=650;// 予選とタイムアタックの助走(m)
function startRace(o){
 const T=track(o.id);if(!T.pit.z)pitGeom(T);mkGravel(T);scenery(T);const g=rng(o.seed||Date.now()&0xffffff);
 R={o,T,g,t:0,go:-1,wet:o.wet=='wet'?1:0,wetT:o.wet=='wet'?1:0,cars:[],me:null,msg:[],done:0,paused:false,skid:[],smoke:[],spk:[],cam:{x:0,y:0,a:0,z:5},hist:[],G:GRADE[o.grade]||GRADE.beginner,wm:o.wm||1,fast:null,lead:0,evt:0};
 if(o.wet=='var'){const n=o.laps;R.plan=[[Math.max(.6,n*(.15+g()*.3)),1],[Math.max(1.5,n*(.6+g()*.25)),g()<.5?0:1]]}
 for(const e of o.grid){const c=newCar(e,T);R.cars.push(c);if(c.me)R.me=c}
 R.cars.forEach((c,i)=>{const p=o.mode=='race'?-(10+i*8):o.mode=='free'?-30:-RUNUP;c.gp=i+1;c.dist=p;c.s=p+T.L;c.d=o.mode=='race'?(i%2?1:-1)*T.hw*.38:T.o[Math.floor(c.s/T.ds)%T.N];
  if(!c.me){const wetS=R.wet>.4;const q=aiCar(c.ch,T,wetS?4:1+(g()<.4?1:0),60,wetS);c.q=q;c.ty=q.su.ty[0];c.str=g()*.12;c.form=1+(g()-.5)*.006;const rel=q.c.h.rel*(.5+.5*q.c.e.rel);if(o.mode=='race'&&o.fail&&g()<(1-rel)*.95){c.die=o.laps*(.1+g()*.85)*T.L;c.lim0=g()<.5?c.die-500-g()*700:0;c.why=DEAD[Math.floor(g()*DEAD.length)]}}
  [c.x,c.y,c.h]=place(T,c.s,c.d)});
 const m=R.me;if(m){m.su=JSON.parse(JSON.stringify(o.su));if(R.wet&&!m.su.ty.includes(4)){m.su.ty=[4,4,4,4];R.rainT=1}m.co=freshCond();m.co.fuel=o.fuel!=null?o.fuel:m.su.fuel;m.co.temp=70;m.dr=0;m.st=0;m.gear=0;m.i=Math.floor(m.s/T.ds);m.rpm=6000;m.sh=0;m.spin=0;m.fuel0=m.co.fuel;recomp();}
 if(o.mode=='race'){R.go=-4.2;R.lights=0}else R.go=o.mode=='free'?0:-3.6;
 R.pits=pitSlots(T);const f=m||R.cars[0];R.cam.x=f.x;R.cam.y=f.y;R.cam.a=f.h;R.focus=f;
 say(R.rainT?'雨用タイヤを装着しました':o.mode=='race'?T.c.n+' '+o.laps+'周':o.prac?'シフト練習':o.mode=='free'?'フリー走行':'');
}
function recomp(){const m=R.me;m.c=compile(m.su,R.T,m.co,R.wet);R.prof=sim(m.c,R.T).V;R.rt=0}
function say(t){if(t){R.msg=[{t,e:R.t+3.2}];}}
const inp=()=>{let s=(key.ArrowRight||key.KeyD||touch.r?1:0)-(key.ArrowLeft||key.KeyA||touch.l?1:0),a=key.ArrowUp||key.KeyW||key.KeyX||touch.a?1:0,b=key.ArrowDown||key.KeyS||key.KeyZ||key.Space||touch.b?1:0,an=0;
 if(typeof OPT!='undefined'&&(OPT.autoacc||R&&R.o.aa)&&!b)a=1;
 const gp=padGet();if(gp){const x=gp.axes[0]||0;if(Math.abs(x)>.08){s=clamp((x-Math.sign(x)*.08)/.92,-1,1);an=1}if(gp.buttons[14]?.pressed)s=-1;if(gp.buttons[15]?.pressed)s=1;a=Math.max(a,gp.buttons[7]?.value||0,gp.buttons[0]?.pressed?1:0);b=Math.max(b,gp.buttons[6]?.value||0,gp.buttons[2]?.pressed?1:0);for(const[n,f]of[[5,()=>shift(1)],[4,()=>shift(-1)],[3,pitReq]]){const p=gp.buttons[n]?.pressed;if(p&&!gpP[n])f();gpP[n]=p}}
 return{s,a,b,an}};const gpP={};
function shift(d){const m=R&&R.me;if(!m||!R.o.manual||m.sh>0)return;const n=clamp(m.gear+d,0,m.su.ra.length-1);if(n!=m.gear){const g0=m.gear;m.gear=n;m.sh=m.c.sh;if(R.prac)pracShift(m,g0,d);if(d<0){const r=m.v/RW/6.2832*60*m.su.ra[n]*m.su.fin,o=r-m.su.rev;if(o>300){m.co.eng-=o/14000*R.dm;if(!R.prac)say('オーバーレブ！')}}}}
function pitReq(){const m=R&&R.me;if(!m||m.out||m.fin||R.o.mode=='ta'||R.o.mode=='quali')return;if(m.pit)return;m.want=!m.want;say(m.want?'次にピットへ入ります':'ピットインを取り消しました')}

function stepMe(dt){
 const m=R.me,T=R.T,c=m.c,co=m.co,su=m.su;if(m.out){m.v=Math.max(0,m.v-9*dt);m.x+=Math.cos(m.h)*m.v*dt;m.y+=Math.sin(m.h)*m.v*dt;return}
 let u=R.bot?R.bot(m):inp();const go=R.go>=0;if(!go)u={...u,s:0};
 const ws=m.s>T.L/2?m.s-T.L:m.s;
 // ピットレーン自動走行
 if(m.want&&!m.pit&&ws>T.pit.a-90&&ws<T.pit.a+5){m.pit=1;m.pd=m.d;m.want=0}
 if(m.pit||m.fin){const bx=R.pits.at.ME,tgtv=m.pit==2?0:m.pit?Math.min(pitGap(m),ws<T.pit.a?42:33,m.pit==1?(m.wait=boxWait(m)&&ws<bx-1)?Math.sqrt(22*Math.max(0,bx-11.5-ws)):Math.max(2.5,Math.sqrt(22*Math.max(0,bx-ws))):99):Math.min(R.prof[m.i]*.6,50);
  const pd=m.pit?pitD(T,m.s,bx):T.o[m.i];const a=m.v<tgtv?Math.min(12,(tgtv-m.v)*3):-Math.min(34,(m.v-tgtv)*8);m.v=Math.max(0,m.v+a*dt);const od=m.d;m.d+=clamp((pd==null?m.pd*(m.pit==1?1:0):pd)-m.d,-18*dt,18*dt);
  m.dist+=m.v*dt;m.s=(m.dist%T.L+T.L)%T.L;const p=place(T,m.s,m.d);m.x=p[0];m.y=p[1];m.h=p[2]+Math.atan2(m.d-od,Math.max(.05,m.v*dt))*.8;m.i=p[3];m.dr=0;m.st=0;m.gear=c.GR[m.v|0];m.rpm=lerp(m.rpm,m.pit==2?4500:c.RP[m.v|0],.1);
  if(m.wait&&m.v<1&&!m.wsay){m.wsay=1;say('チームメイトの作業が終わるのを待っています')}if(!m.pit)m.wsay=0;if(m.pit==1&&!m.wait&&ws>bx-.5&&ws<bx+20){m.v=0;m.pit=2;if(typeof openPit=='function'&&!R.bot)openPit();else{doPit({ty:su.ty.slice(),fuel:80,rep:1});}}
  if(m.pit==2&&m.svc!=null){m.svc-=dt;if(m.svc<=0){m.svc=null;m.pit=3;say('ピットアウト　静止'+m.svT.toFixed(1)+'秒');recomp()}}
  if(m.pit==3&&ws>T.pit.b){m.pit=0;m.pits++}
  co.temp+=(82-co.temp)*dt*.05;return}
 const v=m.v,i=m.i,G=R.G,sf=surf(T,i,m.d),mus=[1,.96,.52,.42][sf]*(sf>1&&R.wet>.4?.8:1);
 // 操舵
 const tr=u.an?12:u.s==0||Math.sign(u.s)!=Math.sign(m.st)?7:3.2;m.st+=clamp(u.s-m.st,-tr*dt,tr*dt);
 const[cap0,fA,rA]=c.lat(v,m.st+m.lk0||1);let cap=cap0*mus*(sf>1?.8:1);
 const hi=clamp((v-20)/45,0,1),gain=lerp(.8+su.sL*.05,.82+su.sH*.05,hi);
 const kM=Math.min(.115*(.8+su.sL*.04),cap/Math.max(v*v,1)*1.0*gain*1.05);
 let kA=0;if(G.st&&v>4){const Ld=9+v*.42,p=place(T,m.s+Ld,clamp(m.d,-T.hw+2.2,T.hw-2.2)*.96);const a=Math.atan2(p[1]-m.y,p[0]-m.x)-m.h;kA=2*Math.sin(a)/Ld*G.st*(1-.55*Math.abs(m.st))}
 let k=clamp(kA+m.st*kM,-kM*1.05,kM*1.05);m.lk0=k*1e3;
 const lat=v*v*Math.abs(k),us=cap>0?lat/cap:0,left=Math.sqrt(Math.max(.03,1-Math.min(1,us)**2));
 // ブレーキ補助
 let th=u.a,br=u.b;if(G.br){let need=0;for(let q=1;q<46;q++){const j=(i+q)%T.N,vp=R.prof[j]*.985;if(vp<v){const a=(v*v-vp*vp)/(2*q*T.ds);if(a>need)need=a}}const lim=c.brk(v)*.80+G0*T.g[i];if(need>lim*.9&&v>12){br=Math.max(br,clamp(need/lim,0,1));th=0}else if(v>R.prof[i]*1.01&&v>12)th=0}
 if(!go){th=u.a;br=1}else if(!G.tc){m.tha=clamp((m.tha||0)+clamp(th-(m.tha||0),-9*dt,(us>.55?1.6:4)*dt),0,1);th=m.tha}
 // 変速
 const n=su.ra.length,rat=g=>su.ra[g]*su.fin,rp=g=>v/RW/6.2832*60*rat(g);
 if(!R.o.manual){if(m.sh<=0){if(m.gear<n-1&&rp(m.gear)>su.sh){m.gear++;m.sh=c.sh;m.gv=v;co.gbx-=1.1e-4*R.wm*R.dm/c.g.rel}else if(m.gear>0&&rp(m.gear-1)<su.sh*.93){m.gear--;m.sh=c.sh*.6;co.gbx-=.5e-4*R.wm*R.dm/c.g.rel}}}
 if(m.sh>0)m.sh-=dt;
 if(R.prac)pracStep(m,dt);
 let rpm=rp(m.gear);const slip=rpm<7000;m.rpm=lerp(m.rpm,!go?(th?10500+Math.sin(R.t*20)*600:4500):slip&&th?Math.max(rpm,7200):Math.min(Math.max(rpm,3500),su.rev+400),Math.min(1,dt*25));
 let F=0;if(th&&m.sh<=0&&co.fuel>0){F=power(su,slip?7200:rpm)*(.55+.45*co.eng)*.92/((slip?7200:rpm)/60*6.2832*RW/rat(m.gear))/c.m*th;if(slip)F=Math.min(F,20)}
 const tr0=c.trac(v)*mus*(sf>1?.55:1)*left;let ax=F,sp=0;if(F>tr0){if(G.tc)ax=tr0*.985;else{sp=Math.min(1.5,F/tr0-1);ax=tr0*.88}}
 let bk=0,lock=0;if(br){const bd=su.bf*1.75*br;bk=c.brk(v)*br*mus*left;const lim=((c.mF[0]+c.mF[1])/2)*(G0+.6*v*v*(c.clF+c.clR)/c.m)*mus*left;if(!G.tc&&su.bf*1.75*(c.su.disc=='c'?1:.86)*br>lim*1.02){lock=1;bk=lim*.9;k*=.8}}
 const eb=(!th&&go)?su.eb*.22*Math.min(1,rpm/12000):0;
 let dg=c.drag(v);if(R.tow)dg*=1-.24*R.tow;const soft=sf==2?.8+1.6*clamp(v/12,0,1)+v*.02:sf==3?1+12*clamp((v-4)/8,0,1)+v*.06:sf==1?.25:0;
 let scrub=us>.97?(us-.97)*14:0;
 const co0=Math.cos(m.dr);let a=ax*co0-bk-eb-dg-(v>.3?soft:0)-scrub;/* 坂。砂や芝の低速では動けなくならないよう弱める。止まっているときは転がらない */if(go&&(v>.5||th))a-=G0*T.g[i]*(sf>1&&v<9?.25:1);m.v=Math.max(0,v+a*dt);if(!go)m.v=0;
 // 後退
 if(u.b&&m.v<.6&&go){m.rev=1}else if(u.a)m.rev=0;if(m.rev)m.v=0;
 // スライド・スピン
 const over=Math.max(0,fA/rA-1.02);let src=0;if(!m.spin){src+=Math.sign(k||m.st)*(Math.min(.7,sp)*1.25*Math.min(1,us)/Math.max(.5,left)+over*Math.max(0,us-.75)*10+(sf==2&&v>22?Math.abs(m.st)*(1.2+th*1.6):0)+(su.eb>7&&!th?us*(su.eb-7)*.25:0));m.dr+=(src-m.dr*(4.2+(m.st*m.dr<0?5:0)))*dt;if(Math.abs(m.dr)>.62&&v>12){m.spin=1.15;m.sd=Math.sign(m.dr);say('スピン！')}}
 else{m.spin-=dt;m.dr+=m.sd*5.4*dt;m.v=Math.max(3,m.v-15*dt);k=0;if(m.spin<=0){m.h=m.h-0;m.dr=0;m.spin=0;const p=place(T,m.s,m.d);m.h=p[2];m.v=Math.min(m.v,6)}}
 m.h+=k*m.v*dt;const dir=m.h;const vv=m.rev?-3.5:m.v;const ox=m.x,oy=m.y;m.x+=Math.cos(dir)*vv*dt;m.y+=Math.sin(dir)*vv*dt;
 // コース上の位置
 let bi=i,bd=1e9;for(let q=-6;q<=10;q++){const j=(i+q+T.N)%T.N,e=(T.X[j]-m.x)**2+(T.Y[j]-m.y)**2;if(e<bd){bd=e;bi=j}}
 const rx=m.x-T.X[bi],ry=m.y-T.Y[bi],al=rx*T.tx[bi]+ry*T.ty[bi];m.d=-rx*T.ty[bi]+ry*T.tx[bi];let s=(bi*T.ds+clamp(al/clamp(1-m.d*T.k[bi],.4,2.5),-T.ds*.75,T.ds*.75)+T.L)%T.L,ds=s-m.s;if(ds>T.L/2)ds-=T.L;if(ds<-T.L/2)ds+=T.L;m.s=s;m.dist+=ds;m.i=bi;
 // 壁
 const sd=m.d>0?1:0,lim=T.lim[sd][bi]-1.2;if(Math.abs(m.d)>lim){const ta=Math.atan2(T.ty[bi],T.tx[bi]);let e=Math.atan2(Math.sin(dir-ta),Math.cos(dir-ta));const out=(sd?1:-1);const hit=Math.max(0,m.v*Math.sin(e)*out);const p=place(T,s,out*lim);m.x=p[0];m.y=p[1];m.d=out*lim;
  if(hit>.4){jolt(Math.min(1,.2+hit/12),Math.min(1,hit/14),hit>3?180+Math.min(320,hit*22):80);m.v*=Math.max(.15,Math.cos(e)-hit*.012);if(m.v>1.5)m.h=ta-out*.03;else{m.h=ta-out*.12}m.st*=.3;if(hit>3){const D=hit*hit/900*R.dm;co.wing-=D*1.6;co.sus-=D*.9;say(hit>14?'激しくクラッシュ！':'ガードレールに接触');R.shake=Math.min(1,hit/14);for(let q=0;q<8;q++)puff(m,'#d8d8d0')}}else if(m.v<2)m.h+=clamp(-out*.25-e,-1,1)*dt*3}
 // 消耗
 const km=m.v*dt/1000*R.wm,C=TYR[su.mk].c,DM=R.dm;const outer=k>0?0:1;const base=(.42+1.0*Math.min(1.2,us*us+(bk/40)**2*.6+(ax/25)**2*.3))*T.c.abr*(1+(T.c.amb-22)*(su.mk=='P'?.018:.010))*(sf==0?1:.7);
 for(let q=0;q<4;q++){const f=q<2,side=q%2,l=C[su.ty[q]];let w=base*(side==outer?1.25:.75);if(f)w*=1+lock*9+Math.max(0,us-.9)*3;else w*=1+sp*6+Math.abs(m.dr)*5+.08*Math.max(0,ax/12);if(su.ty[q]==4&&R.wet<.35)w*=4;if(su.ty[q]!=4&&R.wet>.5)w*=.5;co.ty[q]=Math.min(1.05,co.ty[q]+km/l[2]*w*DM)}
 co.fuel=Math.max(0,co.fuel-(th&&m.sh<=0?th*Math.min(1,F>0?ax/F:1):.06)*dt*c.e.hp*.7457*FC*c.e.th*(1+.025*su.mix)*Math.min(1,rpm/c.e.pk+.15)*R.wm*(R.dm?1:0));
 const te=T.c.amb+30+58*c.e.heat*(th?1:.45)*(1+Math.max(0,su.tune)*.01+su.mix*-.012)*(1+(1-co.rad)*.8)/(.62+su.rad*.052+Math.min(v,60)*.0025)*(R.tow?1+.12*R.tow:1);co.temp+=(te-co.temp)*dt*.045;
 const ov=Math.max(0,(rpm-c.e.pk-380)/330);co.eng-=km/900*(1+ov*ov+(th?0:-.4)+Math.max(0,su.tune)*.08+Math.max(0,co.temp-114)*.7)/c.e.rel*DM;
 co.brk-=km*(bk>5?(su.disc=='c'?.0042:.0022)*(su.bf/24)**2*(1+be0(su)):0)*DM;co.sus-=km*(.0005+(sf==1?.012*(su.su/11):0)+(sf>1?.03:0)+(v>55?c.bot*.0012:0)+Math.max(0,su.su-14)*.0002)/c.h.rel*DM;
 if(sf==3&&m.v>10)puff(m,'#cdb78a');if(sf==2&&m.v>15&&R.g()<.5)puff(m,'#7da05a');
 if(lock||sp>.25||Math.abs(m.dr)>.16||m.spin){R.skid.push([ox,oy,m.x,m.y,m.h-m.dr,m.s]);if(R.skid.length>500)R.skid.shift();if(R.g()<.5)puff(m,'#e4e4e4')}
 R.sq=Math.max(lock?1:0,sp>.25?.7:0,us>.96&&v>12&&sf==0?.35:0,m.spin?1:0);m.us=us;m.th=th;m.br=br;m.bk=bk;m.sf=sf;m.lkw=lock;m.spw=sp;
 for(const q of['wing','sus','eng','gbx','brk'])co[q]=Math.max(0,co[q]);
 if(co.eng<=0)retire(m,'エンジンブロー');else if(co.sus<=0)retire(m,'サスペンション破損');else if(co.gbx<=0)retire(m,'ギアボックス故障');else if(co.fuel<=0&&m.v<1.5&&go)retire(m,'ガス欠');
 for(const[q,t]of[['eng','エンジンが弱っています'],['sus','サスペンションが傷んでいます'],['gbx','ギアボックスが弱っています'],['wing','ウイングが壊れています'],['brk','ブレーキが減っています']])if(co[q]<.35&&!m['w'+q]){m['w'+q]=1;say(t)}
 if(co.temp>116&&!m.wt){m.wt=1;say('オーバーヒート！')}else if(co.temp<108)m.wt=0;
 if(Math.max(...co.ty)>.75&&!m.wty){m.wty=1;say('タイヤが限界です')}if(co.fuel<8&&!m.wfu){m.wfu=1;say('燃料が残りわずか')}
}
const be0=su=>Math.abs(su.bb-58)*.05;
function puff(m,c){if(R.smoke.length<70)R.smoke.push({x:m.x-Math.cos(m.h)*3+(R.g()-.5)*3,y:m.y-Math.sin(m.h)*3+(R.g()-.5)*3,r:.7+R.g(),a:.7,c,z:zAt(R.T,m.s)})}
function retire(c,why){if(c.out)return;c.out=why;c.outAt=c.dist;if(c.me){jolt(.9,.6,why=='自らリタイア'?0:500);say('リタイア：'+why);R.end=R.t+3;for(let q=0;q<14;q++)puff(c,why=='エンジンブロー'?'#555':'#ddd')}else if(!R.o.demo)say(c.name+' リタイア（'+why+'）')}
/* 給油はL、修理は選んだ分だけ時間がかかる */
const pitTime=p=>pitPlan(p).T;
function doPit(p){const m=R.me;m.svc=pitTime(p,m.su);m.svT=m.svc;m.sn=null;m.pj=p;if(p.change||p.ty){m.su.ty=p.ty.slice();m.co.ty=[0,0,0,0]}if(p.fuel)m.co.fuel=Math.min(230,m.co.fuel+p.fuel);if(p.wing)m.co.wing=1;if(p.rep){m.co.sus=Math.min(1,m.co.sus+.5);m.co.brk=1;m.co.eng=Math.min(1,m.co.eng+.15);m.co.gbx=Math.min(1,m.co.gbx+.3)}if(p.aero){m.su.wf=p.wf;m.su.wr=p.wr}for(const k of['wwing','wsus','wty','wfu','wbrk'])m[k]=0}
const DEAD=['エンジン','ギアボックス','電気系','サスペンション','オイル漏れ','クラッシュ'];
function stepAI(c,dt,ord,oi){
 const T=R.T,q=c.q,N=T.N;if(c.out){c.v=Math.max(0,c.v-14*dt);c.dist+=c.v*dt;c.s=(c.dist%T.L+T.L)%T.L;const i=Math.floor(c.s/T.ds)%N;const sd=c.outS;c.d+=clamp((sd?1:-1)*(T.lim[sd][i]-1.8)-c.d,-5*dt,5*dt)*(c.v>2?1:0);[c.x,c.y,c.h]=place(T,c.s,c.d);return}
 if(R.go<c.str)return;const i=Math.floor(c.s/T.ds)%N;const wetNow=R.wet>.4,wr=c.ty==4;
 let pace=c.skill*c.form*(R.o.diff||.95);pace*=1-.03*c.w-(c.w>.8?(c.w-.8)*.25:0);if(wr!=wetNow)pace*=wr?.94:lerp(1,.74,R.wet);if(c.fin)pace*=.6;if(c.lim0>0&&c.dist>c.lim0&&!c.pit)pace*=.45;pace*=.982+.018*clamp(c.dist/T.L/R.o.laps,0,1);
 let tv=q.r.V[i]*pace,to=T.o[i];
 const life=TYR[q.su.mk].c[c.ty][2];c.w+=c.v*dt/1000*R.wm*T.c.abr/life*.85;
 const left=R.o.laps-c.dist/T.L;if(!c.want&&!c.pit&&R.o.mode=='race'&&!c.fin&&((c.w>.74&&left>1.2&&left*T.L/1000*R.wm/life>.18)||(wr!=wetNow&&left>1.3&&Math.abs(R.wet-.4)>.12)))c.want=1;
 const ws=c.s>T.L/2?c.s-T.L:c.s;if(c.want&&ws>T.pit.a-90&&ws<T.pit.a&&left>.5&&!boxBusy(c)){c.pit=1;c.want=0}
 if(c.pit){const box=boxOf(c),pd=pitD(T,c.s,box);if(pd!=null)to=pd;if(c.pit==1){tv=Math.min(pitGap(c),ws<T.pit.a?42:33,(c.wait=boxWait(c)&&ws<box-1)?Math.sqrt(22*Math.max(0,box-11.5-ws)):Math.max(2.5,Math.sqrt(22*Math.max(0,box-ws))));if(!c.wait&&ws>box-.5&&ws<box+30){c.pit=2;c.pj={change:true};c.svT=c.svc=7+R.g()*2;c.sn=null;c.ty=wetNow?4:1+(R.g()<.4?1:0);c.q=aiCar(c.ch,T,c.ty,40,wetNow);c.w=0}}if(c.pit==2){tv=0;c.v=0;if(c.svc>.4||pitClear(c))c.svc-=dt;if(c.svc<=0){c.svc=null;c.pit=3}}if(c.pit==3){tv=Math.min(33,pitGap(c));if(ws>T.pit.b){c.pit=0;c.pits++}}}
 else for(let z=oi-1,n=0;z>=0&&n<5;z--,n++){const o=ord[z];if(o.pit||o.gone||(o.out&&Math.abs(o.d)>T.hw))continue;let g=o.dist-c.dist;const lp=Math.round(g/T.L);g-=lp*T.L;if(g<=0||g>10+c.v*.5)continue;const od=o.d-c.d;if(Math.abs(od)<4.2){const m=T.hw-1.9;const L=o.d-4.4,Rr=o.d+4.4;to=L<-m?Rr:Rr>m?L:Math.abs(L-T.o[(i+8)%N])<Math.abs(Rr-T.o[(i+8)%N])?L:Rr;to=clamp(to,-m,m);if(g<8.5&&Math.abs(od)<3.2)tv=Math.min(tv,o.v*.985);else if(g<16&&Math.abs(od)<3)tv=Math.min(tv,o.v+4)}else if(g<12)to=clamp(c.d,-T.hw+2,T.hw-2);break}
 // 横に並んだプレイヤーには1台ぶんの幅を残す
 const me=R.me;if(me&&!c.pit&&!me.pit){let g=me.dist-c.dist;g-=Math.round(g/T.L)*T.L;const od=c.d-me.d;if(g>-13&&g<9&&Math.abs(od)>2.6){const e=T.hw-1.9;to=od>0?Math.max(to,Math.min(e,me.d+4.6)):Math.min(to,Math.max(-e,me.d-4.6))}}
 if(c.v<tv){let a=Math.min(q.c.force(c.v)/q.c.m,q.c.trac(c.v))*(R.go<9?.93:1)-q.c.drag(c.v)-G0*T.g[i];c.v=Math.min(tv,c.v+a*dt)}else c.v=Math.max(tv,c.v-(q.c.brk(c.v)*1.1+G0*T.g[i])*dt);
 const od=c.d,mx=(c.pit?18:clamp(c.v*.10,.6,6.5))*dt;c.d+=clamp((to-c.d)*(c.pit?1:Math.min(1,dt*3.2)),-mx,mx);
 c.dist+=c.v*dt*clamp(T.ds/T.ll[i],.8,1.25);c.s=(c.dist%T.L+T.L)%T.L;const p=place(T,c.s,c.d);c.x=p[0];c.y=p[1];c.h=p[2]+clamp(Math.atan2(c.d-od,Math.max(.05,c.v*dt)),-(c.pit?.8:.4),c.pit?.8:.4);
 if(c.die&&c.dist>c.die&&!c.fin&&!c.pit){c.outS=R.g()<.5?0:1;retire(c,c.why)}
}
function step(dt){
 const T=R.T;R.t+=dt;const pre=R.go;R.go+=dt;R.dm=R.o.damage===false?0:1;
 if(R.o.mode=='race'&&pre<0){const l=pre<-3.2?0:pre<0?1:2;if(l!=R.lights){R.lights=l;beep(l==1?440:880)}if(R.go>=0){R.lights=2;beep(880);R.lt=R.t}}
 const ld=Math.max(0,...R.cars.map(c=>c.dist))/T.L;if(R.plan)for(const p of R.plan)if(!p[2]&&ld>p[0]){p[2]=1;R.wetT=p[1];if(p[1]!=(R.wet>.5?1:0))say(p[1]?'雨が降ってきました':'雨が上がりました')}
 R.wet+=clamp(R.wetT-R.wet,-dt/40,dt/28);
 const ord=R.cars.slice().sort((a,b)=>(b.fin?1e7-b.fin:b.dist)-(a.fin?1e7-a.fin:a.dist));R.ord=ord;
 for(let q=0;q<ord.length;q++){const c=ord[q];const od=c.dist;const tt=R.go;if(c.me)stepMe(dt);else stepAI(c,dt,ord,q);
  const l0=Math.floor(od/T.L),l1=Math.floor(c.dist/T.L);if(l1>l0&&l1>=c.lap){const cr=tt+dt-(c.dist-l1*T.L)/Math.max(c.v,1);if(l1>0||R.o.mode!='race'){if(c.lap>0||l0>=0){const lt=cr-c.t0;if(l1>0){c.last=lt;if(c.best==null||lt<c.best)c.best=lt;if(R.fast==null||lt<R.fast.t)R.fast={t:lt,c};if(c.me)onLap(c,lt,l1)}}}
   if(l1==0||l1>0)c.t0=l1==0&&R.o.mode=='race'?0:cr;if(l1==0&&c.me&&(R.o.mode=='quali'||R.o.mode=='ta')){say('計測開始');beep(880)}c.lap=l1+0;
   if(R.o.mode=='race'&&!c.fin&&l1>0&&(l1>=R.o.laps||R.flag)){c.fin=cr;c.flp=l1;if(!R.flag){R.flag=1}if(c.me){say('チェッカー！');R.end=R.t+5;m0(c)}}}}
 const m=R.me;
 if(m&&!m.pit){// スリップストリームと接触
  let tow=0;for(const o of R.cars){if(o.me||o.pit||o.gone)continue;let g=o.dist-m.dist;g-=Math.round(g/T.L)*T.L;const dd=o.d-m.d;if(g>5&&g<45&&Math.abs(dd)<2.6&&m.v>35)tow=Math.max(tow,1-g/45);if(R.o.contact&&Math.abs(g)<6.6&&Math.abs(dd)<3.3&&!m.fin){const push=(3.3-Math.abs(dd))*Math.sign(dd||1);const nx=-T.ty[m.i],ny=T.tx[m.i];m.x-=nx*push*.5;m.y-=ny*push*.5;o.d+=push*.5;const rv=Math.abs(m.v-o.v);if(!m.ct)jolt(Math.min(1,.35+rv/16),.35,rv>4?220:110);if(Math.abs(g)>4.2){if(g>0&&m.v>o.v){m.v=Math.max(2,o.v*.96)}else if(g<0&&o.v>m.v)o.v=m.v*.95;}if(rv>4&&!m.ct){m.co.wing-=rv*.012*R.dm;say(o.name+'と接触！')}m.ct=.6}}
  if(m.ct>0)m.ct-=dt;R.tow=tow}
 flagStep(dt);if(R.o.watch)watchStep(dt);
 if(m){R.rt+=dt;if(R.rt>1.2)recomp();R.hc=(R.hc||0)+dt;if(R.hc>.1){R.hc=0;if(m.lap>=0&&R.o.mode!='race')R.hist.push([Math.round(m.x*4),Math.round(m.y*4),Math.round((m.h-m.dr)*50)])}}
 for(const p of R.spk){p.x+=p.u*dt;p.y+=p.w*dt;p.t-=dt}if(R.spk.length)R.spk=R.spk.filter(p=>p.t>0);
 // 底を擦る火花（荒れた路面と高速域で出やすい）
 if(R.wet<.4)for(const o of R.cars)if(!o.out&&!o.pit&&o.v>62&&Math.abs(o.dist-(foc()||o).dist)<260){if(o.sp>0){o.sp-=dt;if(Math.random()<dt*55)sparks(o,2)}else if(Math.random()<dt*(.25+T.c.bump*.6))o.sp=.12+Math.random()*.3}
 for(const p of R.smoke){p.r+=dt*2.2;p.a-=dt*1.1}R.smoke=R.smoke.filter(p=>p.a>0);if(R.shake>0)R.shake-=dt*2;
 if(R.end&&R.t>R.end&&!R.done&&!R.o.demo){R.done=1;finishRace()}
}
const m0=c=>{c.dr=0};
function onLap(c,lt,l){R.lapT=[lt,R.t];if(R.o.mode=='race')return;const h=R.hist;R.hist=[];if(R.prac)return pracLap(lt);if(R.o.mode=='quali'){R.q=lt;R.end=R.t+2.5;c.fin=R.go;say('予選タイム '+fmt(lt));return}
 if(!R.o.nosave&&R.o.damage!==false&&typeof record=='function'&&record(R.o.id,lt,R.me.su,h,R.wet))say('コースレコード更新！ '+fmt(lt));else say(fmt(lt))}
/* ===== 描画 ===== */
let cv,cx,DPR=1,W=0,H=0;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR}
function sprite(o){const S=26,c=document.createElement('canvas');c.width=5*S;c.height=2.8*S;const g=c.getContext('2d');g.scale(S,S);g.translate(2.5,1.4);paintCar(g,o,1);return c}
function paintCar(g,o,bare){// 前が+x、単位m（1991年型：細いノーズ、幅広スリック、サイドポンツーン）
 const[A,B,C]=o.col,p=(f,pts)=>{g.fillStyle=f;g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()},r=(f,x,y,w,h,d)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,d||0);g.fill()};
 const pat=o.pat,rear=pat=='nose'||pat=='rear'?B:A,wing=pat=='plain'?A:B;
 g.strokeStyle='#26282c';g.lineWidth=.06;for(const y of[-1,1]){g.beginPath();g.moveTo(1.05,y*.2);g.lineTo(1.36,y*.8);g.moveTo(1.6,y*.17);g.lineTo(1.36,y*.8);g.moveTo(-1,y*.25);g.lineTo(-1.42,y*.75);g.moveTo(-1.7,y*.25);g.lineTo(-1.42,y*.75);g.stroke()}
 if(!bare)for(const y of[-1,1]){r('#17181b',1.03,y<0?-1.07:.77,.66,.3,.09);r('#3a3c42',1.1,y<0?-1:.86,.5,.06,.03);r('#17181b',-1.78,y<0?-1.1:.67,.72,.43,.1);r('#3a3c42',-1.7,y<0?-1.02:.8,.55,.07,.03)}
 r(A,1.72,-.72,.36,1.44,.03);r(wing,1.94,-.72,.12,1.44,.02);r(C,1.68,-.76,.5,.07,.02);r(C,1.68,.69,.5,.07,.02);
 p(rear,[[-1.75,-.2],[-1.1,-.42],[-.2,-.66],[.42,-.64],[.5,-.3],[.5,.3],[.42,.64],[-.2,.66],[-1.1,.42],[-1.75,.2]]);
 if(pat=='side'){p(B,[[-1.2,-.4],[-.2,-.66],[.42,-.64],[.44,-.44],[-.2,-.42],[-1.2,-.2]]);p(B,[[-1.2,.4],[-.2,.66],[.42,.64],[.44,.44],[-.2,.42],[-1.2,.2]])}
 if(pat=='nose')p(A,[[-.35,-.66],[.42,-.64],[.5,-.3],[.5,.3],[.42,.64],[-.35,.66],[-.75,.3],[-.75,-.3]]);
 if(pat=='rear')p(A,[[.05,-.65],[.42,-.64],[.5,-.3],[.5,.3],[.42,.64],[.05,.65],[-.35,.2],[-.35,-.2]]);
 r('#17181b',.32,-.58,.12,.24);r('#17181b',.32,.34,.12,.24);
 p(A,[[2.12,-.07],[2.12,.07],[1.2,.2],[.4,.32],[-.2,.34],[-.2,-.34],[.4,-.32],[1.2,-.2]]);
 if(pat=='stripe'){p(B,[[2.12,-.035],[2.12,.035],[.4,.12],[-1.75,.1],[-1.75,-.1],[.4,-.12]])}
 if(pat=='side')p(B,[[2.12,-.07],[2.12,.07],[1.45,.16],[1.45,-.16]]);
 p('rgba(0,0,0,.16)',[[2.12,0],[2.12,.07],[1.2,.2],[.4,.32],[.4,.64],[-.2,.66],[-1.1,.42],[-1.75,.2],[-1.75,.1],[.3,.12]]);
 r('#17181b',-.1,-.2,.62,.4,.16);g.fillStyle=o.hel;g.beginPath();g.arc(.08,0,.16,0,7);g.fill();r('#22252b',.13,-.1,.09,.2,.03);
 p(rear,[[-.1,-.15],[-.1,.15],[-1.4,.07],[-1.4,-.07]]);r('#17181b',-.17,-.1,.08,.2,.02);
 r(wing,-2.12,-.52,.42,1.04,.03);r(C,-2.14,-.55,.5,.07,.02);r(C,-2.14,.48,.5,.07,.02);r('rgba(0,0,0,.25)',-1.95,-.5,.04,1);
}
const TH={park:['#58a83c','#4f9b36'],forest:['#418a38','#397d32'],city:['#c2b8a4','#b8ad98'],sea:['#d9cbb0','#cfc0a4']};
/* 距離の標識は、車が通れる所を避けて壁の外側に立てる。ピットの出入り口や別の区間と重なる側は使わず、壁が近い側を選ぶ */
function brdAt(T,S,i,z0){const N=T.N;i=(i%N+N)%N;const P=T.pit,w=pitW(T,i*T.ds);let best=null;
 for(const z of[z0,-z0]){const sd=z>0?1:0;if(P.sd==sd&&w>P.a-20&&w<P.b+20)continue;let L=0;for(let e=-3;e<=3;e++)L=Math.max(L,T.lim[sd][(i+e+N)%N]);const k=T.street?.85:L>T.hw+9?1.9:1.3,d=L+.5+1.85*k,x=T.X[i]-T.ty[i]*z*d,y=T.Y[i]+T.tx[i]*z*d;let ok=true;
  for(let j=0;j<N&&ok;j++){const e=Math.hypot(T.X[j]-x,T.Y[j]-y);if(e<T.hw+2+1.9*k)ok=false;else if(e<60){const u=(x-T.X[j])*-T.ty[j]+(y-T.Y[j])*T.tx[j],v=Math.abs((x-T.X[j])*T.tx[j]+(y-T.Y[j])*T.ty[j]),pw=pitW(T,j*T.ds),s=u>0?1:0;if(v<5&&(Math.abs(u)<T.lim[s][j]+.2+(Math.min(Math.abs(j-i),N-Math.abs(j-i))<4?0:1.8*k)||P.sd==s&&pw>P.a&&pw<P.b&&Math.abs(u)<P.gar+14))ok=false}}
  if(!ok||S.ob.some(o=>(o.t=='stand'&&(o.x-x)**2+(o.y-y)**2<110)||o.t=='poly'&&(o.x-x)**2+(o.y-y)**2<(o.rd+2)**2&&inPoly(o.P,x,y)))continue;const s=L+(z==z0?0:9);if(!best||s<best[3])best=[i,z*d,k,s]}return best}
function scenery(T){
 if(T.scn)return;const g=rng(T.N*7),S={ob:[],kerb:new Path2D(),wall:new Path2D(),grav:new Path2D(),mid:new Path2D(),line:new Path2D(),sea:null,tyre:new Path2D()};const N=T.N,off=(i,d)=>{i=(i%N+N)%N;return[T.X[i]-T.ty[i]*d,T.Y[i]+T.tx[i]*d]};
 for(let i=0;i<N;i++){S.mid[i?'lineTo':'moveTo'](T.X[i],T.Y[i]);S.line[i?'lineTo':'moveTo'](T.lx[i],T.ly[i])}S.mid.closePath();S.line.closePath();
 for(const c of T.cor)for(const sg of[-1,1]){const a=c.i-(sg==c.s?1:4),b=c.j+(sg==c.s?2:7);for(let i=a;i<=b;i++){const p=off(i,sg*(T.hw+.55));S.kerb[i==a?'moveTo':'lineTo'](p[0],p[1])}}
 for(let sd=0;sd<2;sd++){const z=sd?1:-1;let on=0;for(let i=0;i<=N;i++){const j=i%N,p=off(j,z*(T.lim[sd][j]+.3));if(T.pit.sd==sd&&pitMouth(T,j)){on=0;continue}S.wall[on?'lineTo':'moveTo'](p[0],p[1]);on=1}
  for(let i=0;i<N;i++)if(T.gr[sd][i]){const j=(i+1)%N,a=T.hw+6,b=Math.max(a+.5,T.lim[sd][i]-.6),e=Math.max(a+.5,T.lim[sd][j]-.6);const q=[off(i-.0,z*a),off(j,z*a),off(j,z*e),off(i,z*b)];S.grav.moveTo(...q[0]);S.grav.lineTo(...q[1]);S.grav.lineTo(...q[2]);S.grav.lineTo(...q[3]);S.grav.closePath()}}
 const free=(x,y,r)=>{if(r<20&&S.inSea&&S.inSea(x,y))return false;for(let j=0;j<N;j+=2)if((T.X[j]-x)**2+(T.Y[j]-y)**2<r*r)return false;return true};
 const P=T.pit,ps=P.sd?1:-1,put=(t,i,d,w,h,x)=>{const p=off(i,d),a=Math.atan2(T.ty[(i+N)%N],T.tx[(i+N)%N]);S.ob.push({t,x:p[0],y:p[1],a,w,h,...x})};
 const PL=townIn(T,S);if(!PL&&T.c.kind=='sea'){const q=new Path2D(),sh=new Path2D(),pc=document.createElement('canvas').getContext('2d'),a=Math.round(N*.45),b=Math.round(N*.88);const near=(x,y)=>{for(let j=0;j<N;j+=2)if((T.X[j]-x)**2+(T.Y[j]-y)**2<225)return true},dep=i=>{let d=T.lim[0][i]+12;while(d<330&&!near(...off(i,-(d+10))))d+=10;return d};for(let i=a;i<b;i+=2){let c=[off(i,-(T.lim[0][i]+7)),off(i+2,-(T.lim[0][i+2]+7)),off(i+2,-dep(i+2)),off(i,-dep(i))];if((c[1][0]-c[0][0])*(c[2][0]-c[3][0])+(c[1][1]-c[0][1])*(c[2][1]-c[3][1])<0){const e=-(T.lim[0][i]+16);c[2]=off(i+2,e);c[3]=off(i,e)}let A=0;c.forEach((p,k)=>{const n=c[(k+1)%4];A+=p[0]*n[1]-n[0]*p[1]});(S.seaQ=S.seaQ||[]).push(c.slice());sh[i==a?'moveTo':'lineTo'](c[0][0],c[0][1]);if(A<0)c.reverse();c.forEach((p,k)=>q[k?'lineTo':'moveTo'](p[0],p[1]));q.closePath()}{/* 港のシケインの折れ目にできるすき間を埋める */const i0=Math.round(2010/T.ds),i1=Math.round(2200/T.ds),c=[];for(let i=i0;i<=i1;i+=2)c.push(off(i,-(T.lim[0][i]+7)));c.push(off(i1,-60),off(i0,-60));{const h=c.slice();h.far=off((i0+i1)>>1,-60);S.seaQ.push(h)}let A=0;c.forEach((p,k)=>{const n=c[(k+1)%c.length];A+=p[0]*n[1]-n[0]*p[1]});if(A<0)c.reverse();c.forEach((p,k)=>q[k?'lineTo':'moveTo'](p[0],p[1]));q.closePath()}S.sea=q;S.shore=sh;S.inSea=(x,y)=>pc.isPointInPath(q,x,y)||[[9,9],[-9,9],[9,-9],[-9,-9]].some(e=>pc.isPointInPath(q,x+e[0],y+e[1]));for(let k=0;k<70;k++){const i=Math.round(lerp(a+10,b-10,g())),p=off(i,-(26+g()*150));if([[0,0],[9,9],[-9,9],[9,-9],[-9,-9]].every(e=>pc.isPointInPath(q,p[0]+e[0],p[1]+e[1]))&&free(p[0],p[1],26))put('boat',i,-1,7+g()*9,0,{e:g(),x:p[0],y:p[1]})}}
 for(let k=-9;k<8;k++){const i=Math.round(k*15/T.ds),d=-ps*(T.lim[1-P.sd][(i+N)%N]+9),p=off(i,d);if(free(p[0],p[1],T.hw+9)&&!(PL&&townHit(S,p,11)))put('stand',i,d,14,11,{f:-ps,sd:k+20})}
 for(const c of T.cor){if(c.a<.7)continue;const i=Math.round((c.i+c.j)/2),z=-c.s,sd=z>0?1:0,d=z*(T.lim[sd][i%N]+10),p=off(i,d);if(free(p[0],p[1],T.hw+11)&&g()<.75&&!(PL&&townHit(S,p,12)))put('stand',i,d,16,11,{f:z,sd:i})}
 const col=T.street?['#e8d9bd','#c9785a','#d9d2c4','#b9a88c','#a9b4bb','#e0b27c']:0;
 if(!PL)for(let i=0;i<N;i+=T.street?4:2)for(let sd=0;sd<2;sd++){const z=sd?1:-1;for(let r=0;r<(T.c.kind=='forest'?4:3);r++){const dd=T.lim[sd][i]+(T.street?11:6)+r*(T.street?24:11)+g()*10,p=off(i,z*dd);
   if(T.street){const w=12+g()*9,h=11+g()*7;if(!(S.inSea&&S.inSea(p[0],p[1]))&&free(p[0],p[1],T.hw+Math.hypot(w,h)/2+3)&&!S.ob.some(o=>o.t!='tree'&&(o.x-p[0])**2+(o.y-p[1])**2<((o.w+w)*.56)**2)){if(g()<.78)put('bld',i,z*dd,w,h,{c:col[Math.floor(g()*6)],e:g()});else put('tree',i,z*dd,3+g()*2,0,{e:g()})}}
   else if(g()<(T.c.kind=='forest'?.62:.26)&&free(p[0],p[1],T.hw+11)&&!S.ob.some(o=>o.t!='tree'&&(o.x-p[0])**2+(o.y-p[1])**2<196))put('tree',i,z*dd,3+g()*2.8,0,{e:g()})}}
 for(const c of T.cor){const i0=c.i;for(const m of[100,50]){const q=brdAt(T,S,i0-Math.round(m/T.ds),-c.s);if(q)put('brd',q[0],q[1],q[2],1,{n:m})}}
 S.sL=new Path2D();S.sR=new Path2D();S.tuft=[];for(let i=0;i<=N;i++){const a=off(i,-T.hw*.45),b=off(i,T.hw*.5);S.sL[i?'lineTo':'moveTo'](a[0],a[1]);S.sR[i?'lineTo':'moveTo'](b[0],b[1]);if(i<N)for(let sd=0;sd<2;sd++)for(let q=0;q<(T.street?1:3);q++){const L=T.lim[sd][i],d=T.street?L+1.6+g()*3:T.hw+2.4+g()*(L-T.hw+4);if(T.gr[sd][i]&&d>T.hw+5&&d<L)continue;if(T.pit.sd==sd&&(i*T.ds<T.pit.b+20||i*T.ds>T.L+T.pit.a-20))continue;const p=off(i,(sd?1:-1)*d);if(S.inSea&&S.inSea(p[0],p[1]))continue;S.tuft.push([p[0],p[1],.35+g()*.6])}}
 mkPit(T,S);mkTunnel(T,S);T.scn=S;T.box=[Math.min(...T.X),Math.min(...T.Y),Math.max(...T.X),Math.max(...T.Y)];
}
function drawOb(g,o,z){const T=R.T;if(o.t=='poly'||o.t=='twr')return poly2(g,o);g.save();g.translate(o.x,o.y);
 if(o.t=='tree'){const f=T.c.kind=='forest';g.fillStyle='rgba(20,40,20,.28)';g.beginPath();g.arc(1.4,1.8,o.w,0,7);g.fill();g.fillStyle=o.e<.5?(f?'#24602f':'#2f7a34'):(f?'#2d6d33':'#3b8a3a');g.beginPath();g.arc(0,0,o.w,0,7);g.fill();g.fillStyle=o.e<.5?(f?'#357a3a':'#469a43'):(f?'#40873f':'#58a94b');g.beginPath();g.arc(-o.w*.25,-o.w*.28,o.w*.6,0,7);g.fill();g.restore();return}
 g.rotate(o.a);const w=o.w,h=o.h;
 if(o.t=='bld'){g.fillStyle='rgba(40,30,20,.3)';g.save();g.rotate(-o.a);g.translate(2.6,3.2);g.rotate(o.a);g.fillRect(-w/2,-h/2,w,h);g.restore();g.fillStyle=o.c;g.fillRect(-w/2,-h/2,w,h);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(-w/2,-h/2,w,h*.5);g.strokeStyle='rgba(60,45,30,.35)';g.lineWidth=.5;g.strokeRect(-w/2+.5,-h/2+.5,w-1,h-1);g.fillStyle='rgba(60,50,45,.45)';g.fillRect(-w*.3+o.e*4,-h*.2,2.6,2);g.fillRect(w*.12,h*.1,1.8,1.8)}
 else if(o.t=='stand'){const f=o.f;g.fillStyle='rgba(20,30,20,.3)';g.fillRect(-w/2+1,-h/2+2,w,h);g.fillStyle='#8d9299';g.fillRect(-w/2,-h/2,w,h);const c=['#f03a22','#ffffff','#f8d51c','#2b5fc4','#f2b48c','#35c9c3'];const r=rng(o.sd*99);for(let y=0;y<5;y++)for(let x=0;x<w-1;x+=1){g.fillStyle=c[Math.floor(r()*6)];g.fillRect(-w/2+.5+x,-h/2+(f>0?1:3)+y*1.5-(R.chr>.05&&!CALM.matches?Math.max(0,Math.sin(R.t*9+x*1.9+y*2.3))*.6*R.chr:0),.7,.8)}g.fillStyle='#e9ecef';g.fillRect(-w/2,f>0?h/2-2.2:-h/2,w,2.2)}
 else if(o.t=='palm'){g.strokeStyle='#2f6e35';g.lineWidth=.8;g.beginPath();for(let i=0;i<8;i++){const t=i*.785+o.e*6;g.moveTo(0,0);g.lineTo(Math.cos(t)*w,Math.sin(t)*w)}g.stroke();g.strokeStyle='#58a94b';g.lineWidth=.35;g.stroke()}
 else if(o.t=='boat'){g.fillStyle='rgba(0,40,70,.25)';g.beginPath();g.ellipse(1,1.4,w/2,w*.17,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(w/2,0);g.quadraticCurveTo(w*.1,w*.2,-w/2,w*.15);g.lineTo(-w/2,-w*.15);g.quadraticCurveTo(w*.1,-w*.2,w/2,0);g.fill();g.fillStyle=o.e<.5?'#c9a26a':'#9fb6c4';g.fillRect(-w*.35,-w*.08,w*.45,w*.16)}
 else if(o.t=='brd'){g.scale(w,w);g.fillStyle='#fff';g.fillRect(-.5,-2.3,1.6,4.6);g.save();g.rotate(Math.PI/2);g.fillStyle='#16181c';g.font='bold 2px sans-serif';g.textAlign='center';g.fillText(o.n,0,.2);g.restore()}
 g.restore()}
function render(dt){
 if(isDrv()&&render3(dt))return;off3();
 const T=R.T,S=T.scn,g=cx,f=R.me||R.focus,c=R.cam;let fx=f.x,fy=f.y;
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hs=clamp((f.v-45)/45,0,1);R.chr=cheer();{const bx=(f.me||R.o.watch)&&f.pit&&(f.pit==2||f.pit==1&&pitW(T,f.s)>boxOf(f)-50);c.pz=(c.pz||0)+((bx?1:0)-(c.pz||0))*Math.min(1,dt*2.2)}const vw=VIEW[OPT.view]||VIEW.near;const z0=Math.max(H,420)/(R.o.demo?150:lerp(vw[0]+f.v*vw[1],42,c.pz||0))*(W<560?.92:1);c.z+=(z0-c.z)*Math.min(1,dt*1.6);
 // 加速で車が前へ、減速で後ろへずれる
 if(dt>0){const ac=clamp((f.v-(c.pv??f.v))/dt,-45,25);c.pv=f.v;c.ac=(c.ac||0)+(ac-(c.ac||0))*Math.min(1,dt*3.5)}if(R.o.watch){const q=Math.exp(-dt*4);c.ox=(c.ox||0)*q;c.oy=(c.oy||0)*q;fx+=c.ox;fy+=c.oy}c.x=fx;c.y=fy;
 let hd=f.me?f.h:Math.atan2(T.ty[Math.floor(f.s/T.ds)%T.N],T.tx[Math.floor(f.s/T.ds)%T.N]);const north=OPT.cam=='north';const ta=north?-Math.PI/2:hd;let da=Math.atan2(Math.sin(ta-c.a),Math.cos(ta-c.a));c.a+=da*Math.min(1,dt*(north?20:5));
 const z=c.z*DPR,cyp=north?.5:R.o.demo||R.o.watch?lerp(.62,.52,c.pz||0):lerp(document.body.classList.contains('touch')?.76:.80,.56,c.pz||0);g.setTransform(1,0,0,1,0,0);const th=TH[T.c.kind];g.fillStyle=th[0];g.fillRect(0,0,cv.width,cv.height);
 let sx=0,sy=0;if(!calm&&!R.paused&&!R.done&&!R.o.demo){const q=Math.max(0,R.shake||0)*14+hs*hs*2.2+(f.sf==1?3:f.sf>1&&f.v>5?5:0);sx=(Math.random()-.5)*q*DPR;sy=(Math.random()-.5)*q*DPR}if(!north&&!calm)sy-=clamp((c.ac||0)*.24,-8,5)*z
 g.translate(cv.width/2+sx,cv.height*cyp+sy);g.scale(z,z);g.rotate(-c.a-Math.PI/2);let ax=0,ay=0;if(north){ax=Math.cos(hd)*f.v*.7;ay=Math.sin(hd)*f.v*.7;c.lx=(c.lx||0)+(ax-(c.lx||0))*Math.min(1,dt*2);c.ly=(c.ly||0)+(ay-(c.ly||0))*Math.min(1,dt*2);g.translate(-c.lx,-c.ly)}g.translate(-c.x,-c.y);
 const rad=Math.hypot(W,H)/c.z*(north?.8:.85);
 // 地面の縞
 g.fillStyle=th[1];const st=T.street?14:11,x0=Math.floor((c.x-rad)/st/2)*st*2;for(let x=x0;x<c.x+rad;x+=st*2)g.fillRect(x,c.y-rad,st,rad*2);
 if(S.sea){if(S.pool){g.fillStyle='#4cc3e0';g.fill(S.pool);g.strokeStyle='#f4f1e6';g.lineWidth=1.4;g.stroke(S.pool)}g.fillStyle='#2f8fc4';g.fill(S.sea);g.strokeStyle='#e9e2d2';g.lineWidth=2;g.stroke(S.shore)}
 g.lineJoin='round';g.lineCap='butt';
 g.fillStyle='#d9c496';g.fill(S.grav);
 // ピットレーン
 pitGround(g,c,rad);
 if(T.street){g.strokeStyle='#8a8c8e';g.lineWidth=T.hw*2+5;g.stroke(S.mid)}
 g.strokeStyle='#f6f6f2';g.lineWidth=1.3;g.stroke(S.kerb);g.strokeStyle='#d8261c';g.setLineDash([2.6,2.6]);g.stroke(S.kerb);g.setLineDash([]);
 road(g,S.mid);g.lineWidth=T.hw*2-.6;g.strokeStyle='rgba(20,22,28,.17)';g.setLineDash([.5,13.5]);g.stroke(S.mid);g.strokeStyle='rgba(255,255,255,.055)';g.setLineDash([7,21]);g.stroke(S.mid);g.lineWidth=.55;g.strokeStyle='rgba(18,20,24,.34)';g.setLineDash([3.2,8,1.4,15]);g.stroke(S.sL);g.setLineDash([2.2,17,4,9]);g.stroke(S.sR);g.setLineDash([]);g.strokeStyle='rgba(30,30,34,.20)';g.lineWidth=3.4;g.stroke(S.line);
 if(R.wet>.05){g.strokeStyle=`rgba(120,150,190,${R.wet*.22})`;g.lineWidth=T.hw*2;g.stroke(S.mid)}
 // スタートライン
 g.save();g.translate(T.X[0],T.Y[0]);g.rotate(Math.atan2(T.ty[0],T.tx[0]));for(let y=0;y<10;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)%2?'#16181c':'#fff';g.fillRect(x*1.1,-T.hw+y*T.hw/5,1.1,T.hw/5)}g.restore();
 g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.3;for(let i=0;i<26;i++){const p=place(T,-(10+i*8)+3.9,(i%2?1:-1)*T.hw*.38);if((p[0]-c.x)**2+(p[1]-c.y)**2>rad*rad)continue;g.save();g.translate(p[0],p[1]);g.rotate(p[2]);g.beginPath();g.moveTo(-1.5,-2);g.lineTo(0,-2);g.lineTo(0,2);g.lineTo(-1.5,2);g.stroke();g.restore()}
 g.strokeStyle='rgba(20,20,22,.45)';g.lineWidth=.55;g.beginPath();for(const s of R.skid)for(const o of[-1.4,1.4]){const u=-Math.sin(s[4])*o,v=Math.cos(s[4])*o;g.moveTo(s[0]+u,s[1]+v);g.lineTo(s[2]+u,s[3]+v)}g.stroke();
 if(R.me&&R.G.ln&&OPT.line!==false&&!R.me.pit&&!R.me.fin)guide(g);
 // 壁
 g.strokeStyle='rgba(30,30,30,.25)';g.lineWidth=1.5;g.save();g.translate(.5,.7);g.stroke(S.wall);g.restore();g.strokeStyle='#dfe3e6';g.lineWidth=.9;g.stroke(S.wall);g.lineWidth=1.5;g.setLineDash([9,27]);['#d8261c','#f8d51c','#2b5fc4'].forEach((k,q)=>{g.strokeStyle=k;g.lineDashOffset=-q*12;g.stroke(S.wall)});g.setLineDash([]);g.lineDashOffset=0;g.fillStyle=T.street?'#8f8672':'#2f6e2c';g.beginPath();for(const t of S.tuft)if((t[0]-c.x)**2+(t[1]-c.y)**2<rad*rad)g.rect(t[0],t[1],t[2],t[2]);g.fill();g.fillStyle=T.street?'#eee3cb':'#86c25c';g.beginPath();for(const t of S.tuft)if((t[0]-c.x)**2+(t[1]-c.y)**2<rad*rad)g.rect(t[0]+t[2],t[1]-t[2]*.4,t[2]*.7,t[2]*.7);g.fill();
 for(const o of S.ob)if((o.x-c.x)**2+(o.y-c.y)**2<(rad+(o.rd||14))**2)drawOb(g,o,z);
 const tn=tunStep(f,dt),U=S.tun;if(U){tunFloor(g,c,rad);if(tn.open>.05&&R.me&&R.G.ln&&OPT.line!==false&&!R.me.pit&&!R.me.fin)guide(g)}
 pitWalls(g,c,rad);marshals(g,c,rad);
 // 車
 const vis=R.cars.filter(o=>!o.gone&&(o.x-c.x)**2+(o.y-c.y)**2<rad*rad),up=o=>!T.cross||Math.abs(Math.floor(o.s/T.ds)-T.cross[0])>24;/* 立体交差で下を通る区間の車は false。橋より先に描く */
 for(const o of vis)wheelStep(o,dt);
 const fx1=(P,f)=>{const q=T.cross&&[T.X[T.cross[0]],T.Y[T.cross[0]]],lo=q&&foc()&&!up(foc());return P.filter(p=>(lo&&(p.x-q[0])**2+(p.y-q[1])**2<3600)==f)};
 const spk=P=>{g.lineWidth=.28;for(const p of P){g.strokeStyle=p.t>.25?'#fff6c8':'#ffb02e';g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.u*.035,p.y-p.w*.035);g.stroke()}},smk=P=>{for(const p of P){g.globalAlpha=Math.max(0,p.a*.6);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r*1.5,0,7);g.fill()}g.globalAlpha=1};
 let gst=null;
 if(R.ghost&&R.me&&R.me.lap>=0&&R.o.mode=='ta'){const t=(R.go-R.me.t0)*10,i=Math.floor(t),a=R.ghost[i],b=R.ghost[i+1];if(a&&b&&R.go-R.me.t0<200&&R.me.dist>0){const q=t-i;const o={x:lerp(a[0],b[0],q)/4,y:lerp(a[1],b[1],q)/4,h:a[2]/50,dr:0,spr:R.me.spr||(R.me.spr=sprite(R.me))};let hi=true;if(T.cross){const k=T.cross[0];hi=(o.x-T.X[k])**2+(o.y-T.Y[k])**2>4900||Math.abs(Math.cos(o.h)*T.tx[k]+Math.sin(o.h)*T.ty[k])<.7}gst=()=>{g.globalAlpha=.4;car(g,o);g.globalAlpha=1};gst.hi=hi}}
 if(gst&&!gst.hi)gst();for(const o of vis)if(!up(o)&&!o.me)car(g,o);if(R.me&&!up(R.me))car(g,R.me);spk(fx1(R.spk,true));smk(fx1(R.smoke,true));
 if(T.cross){const q=T.cross[1],p=new Path2D();for(let i=q-12;i<=q+12;i++){const j=(i+T.N)%T.N;p.lineTo(T.X[j],T.Y[j])}g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=T.hw*2+6;g.stroke(p);g.strokeStyle='#dfe3e6';g.lineWidth=T.hw*2+3.4;g.stroke(p);road(g,p);if(R.me&&up(R.me)&&R.G.ln&&OPT.line!==false&&!R.me.pit&&!R.me.fin){const L=T.hw+1,c0=new Path2D(),J=[];for(let i=q-12;i<=q+12;i++)J.push((i+T.N)%T.N);for(const j of J)c0.lineTo(T.X[j]-T.ty[j]*L,T.Y[j]+T.tx[j]*L);for(const j of J.reverse())c0.lineTo(T.X[j]+T.ty[j]*L,T.Y[j]-T.tx[j]*L);g.save();g.clip(c0);guide(g,T.cross[0]);g.restore()}}
 if(gst&&gst.hi)gst();
 for(const o of vis)if(up(o)&&!o.me)car(g,o);if(R.me&&up(R.me))car(g,R.me);
 spk(fx1(R.spk,false));smk(fx1(R.smoke,false));
 for(const o of vis)if(o.pit==2)service(g,o);if(R.me&&R.me.pit==1)service(g,{...R.me,...pitPose(),svc:null,pj:{change:true}});
 if(U)tunRoof(g,c,rad,tn);
 // 名札
 if(OPT.tags!==false){g.font=`${13*DPR/z}px DotGothic16,sans-serif`;g.textAlign='center';for(const o of vis){if(o.me||o.pit==2||(T.cross&&!up(o)&&(o.x-T.X[T.cross[0]])**2+(o.y-T.Y[T.cross[0]])**2<(T.hw+8)**2)||(U&&tn.open<.5&&inTun(o)))continue;const near=R.me?Math.abs(o.dist-R.me.dist)%T.L<90:1,fo=R.o.watch&&o===f;if(!near)continue;g.save();g.translate(o.x,o.y);g.rotate(c.a+Math.PI/2);const y=-(24*DPR)/z;g.lineWidth=3*DPR/z;g.strokeStyle='rgba(20,22,26,.8)';g.strokeText((fo?'▼ ':'')+o.name,0,y);g.fillStyle=fo?'#f8d51c':'#fff';g.fillText((fo?'▼ ':'')+o.name,0,y);g.restore()}}
 g.setTransform(1,0,0,1,0,0);
 if(!calm&&!R.paused&&!R.done&&!R.o.demo&&!north&&hs>.05)streaks(g,f,hs,dt);
 if(U)tunEye(g,tn,calm);
 if(R.wet>.06&&!(U&&tn.dark>.5)){g.fillStyle=`rgba(40,60,90,${R.wet*.2})`;g.fillRect(0,0,cv.width,cv.height);g.strokeStyle=`rgba(225,238,255,${.4*R.wet})`;g.lineWidth=DPR*1.3;g.beginPath();const n=Math.round(120*R.wet),L=(18+f.v*.25)*DPR;for(let i=0;i<n;i++){const x=Math.random()*cv.width,y=Math.random()*cv.height;g.moveTo(x,y);g.lineTo(x-3*DPR,y+L)}g.stroke()}
}
const CALM=matchMedia('(prefers-reduced-motion:reduce)');
const VIEW={near:[78,.34],mid:[100,.85],far:[112,1.3]};
let STK=[];
/* 高速時に画面の両端を流れる風の線 */
function streaks(g,f,hs,dt){const n=26;while(STK.length<n)STK.push({x:Math.random(),y:Math.random()*1.4-.2,l:.5+Math.random()});const w=cv.width,hh=cv.height,sp=f.v*R.cam.z*DPR*1.5;g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=1.6*DPR;const tow=1+(R.tow||0);for(const s of STK){s.y+=sp*dt/hh;if(s.y>1.2){s.y=-.2-Math.random()*.3;s.x=Math.random()}const e=(s.x*2-1),x=w/2+Math.sign(e)*w*(.20+.30*Math.abs(e)),L=sp*.06*s.l;g.globalAlpha=Math.min(.6,hs*.6*(.35+Math.abs(e))*tow);g.beginPath();g.moveTo(x,s.y*hh);g.lineTo(x+Math.sign(e)*L*.10,s.y*hh+L);g.stroke()}g.globalAlpha=1;g.lineCap='butt'}
function sparks(c,n){for(let q=0;q<n&&R.spk.length<90;q++){const a=c.h+Math.PI+(Math.random()-.5)*.5,v=c.v*.45+Math.random()*12;R.spk.push({x:c.x-Math.cos(c.h)*3.2,y:c.y-Math.sin(c.h)*3.2,u:Math.cos(a)*v*.4+Math.cos(c.h)*c.v*.55,w:Math.sin(a)*v*.4+Math.sin(c.h)*c.v*.55,t:.22+Math.random()*.3,z:zAt(R.T,c.s)})}}
function road(g,p){const T=R.T;g.strokeStyle='#f4f4f0';g.lineWidth=T.hw*2+.5;g.stroke(p);g.strokeStyle=R.wet>.4?'#565b66':'#6c6f76';g.lineWidth=T.hw*2-.5;g.stroke(p)}
function car(g,o){if(!o.spr)o.spr=sprite(o);g.save();g.translate(o.x,o.y);const a=o.h-(o.dr||0);g.rotate(a);g.scale(CS,CS);g.save();g.rotate(-a);g.translate(.35,.45);g.rotate(a);g.fillStyle='rgba(10,12,16,.3)';g.fillRect(-2.1,-.85,4.1,1.7);g.restore();wheels(g,o);g.drawImage(o.spr,-2.5,-1.4,5,2.8);g.restore()}
function guide(g,skip){const T=R.T;g.lineCap='round';guideEach((i,j,cl,al)=>{g.strokeStyle=cl;g.globalAlpha=al;g.lineWidth=.75;g.beginPath();g.moveTo(T.lx[i],T.ly[i]);g.lineTo(T.lx[j],T.ly[j]);g.stroke()},skip);g.globalAlpha=1;g.lineCap='butt'}
function guideEach(fn,skip){const T=R.T,m=R.me,b=m.c.brk(m.v);let run=m.v;const n=Math.min(70,Math.round((60+m.v*3)/T.ds));for(let q=3;q<n;q+=2){const i=(m.i+q)%T.N,j=(i+1)%T.N,vp=R.prof[i];if(skip!=null&&Math.abs(i-skip)<=24)continue;const need=(m.v*m.v-vp*vp)/(2*q*T.ds);let red=0;for(let e=0;e<14;e++){const w=R.prof[(i+e)%T.N];if(w<vp-1&&w<R.prof[(i+e+T.N-1)%T.N])red++}const cl=need>b*.72||(red>9&&need>b*.3)?'#f03a22':need>b*.35?'#f8d51c':'#7be08a';fn(i,j,cl,.75*(1-q/n*.6))}}
/* ミニマップ */
function minimap(){const c=$('map'),g=c.getContext('2d'),T=R.T,b=T.box,s=Math.min((c.width-16)/(b[2]-b[0]),(c.height-16)/(b[3]-b[1])),ox=(c.width-(b[2]-b[0])*s)/2,oy=(c.height-(b[3]-b[1])*s)/2,X=x=>ox+(x-b[0])*s,Y=y=>oy+(y-b[1])*s;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(s,0,0,s,ox-b[0]*s,oy-b[1]*s);g.strokeStyle='#16181c';g.lineJoin='round';g.lineWidth=8/s;g.stroke(T.scn.mid);g.strokeStyle='#fff';g.lineWidth=4/s;g.stroke(T.scn.mid);if(T.scn.tun){const U=T.scn.tun,p=new Path2D();for(let i=U.a;i<=U.b;i++)p.lineTo(T.X[i],T.Y[i]);g.strokeStyle='#6c6f76';g.stroke(p)}g.setTransform(1,0,0,1,0,0);for(const o of R.ord||R.cars){if(o.me||o.gone)continue;g.fillStyle='#16181c';g.beginPath();g.arc(X(o.x),Y(o.y),4.4,0,7);g.fill();g.fillStyle=o.out?'#888':o.col[0];g.beginPath();g.arc(X(o.x),Y(o.y),3,0,7);g.fill()}const m=foc();if(m){g.fillStyle='#fff';g.beginPath();g.arc(X(m.x),Y(m.y),8,0,7);g.fill();g.fillStyle='#f03a22';g.beginPath();g.arc(X(m.x),Y(m.y),5.6,0,7);g.fill()}}
/* ===== 音 ===== */
let AC=null,AU=null;
function audioOn(){if(AC||OPT.mute)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();const m=AC.createGain();m.gain.value=.0;m.connect(AC.destination);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1800;f.Q.value=2;f.connect(m);const o=[['sawtooth',.5],['square',.22],['sawtooth',.3]].map(([t,v])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=t;g.gain.value=v;o.connect(g);g.connect(f);o.start();return o});
 const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=AC.createBufferSource();n.buffer=b;n.loop=true;const nf=AC.createBiquadFilter();nf.type='bandpass';nf.frequency.value=1900;nf.Q.value=5;const ng=AC.createGain();ng.gain.value=0;n.connect(nf);nf.connect(ng);ng.connect(AC.destination);n.start();const wf=AC.createBiquadFilter();wf.type='lowpass';wf.frequency.value=600;const wg=AC.createGain();wg.gain.value=0;n.connect(wf);wf.connect(wg);wg.connect(AC.destination);const ec=AC.createGain(),dl=AC.createDelay(.5),fb=AC.createGain();ec.gain.value=0;dl.delayTime.value=.085;fb.gain.value=.52;m.connect(ec);ec.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(AC.destination);AU={m,f,o,ng,wf,wg,ec,cg:null};const ac=AC;setTimeout(()=>{if(AU&&AC==ac)AU.cg=crowdOn(ac)},30)}catch(e){AC=null}}
function sound(){if(!AU)return;pitSnd();const t=AC.currentTime,m=foc(),on=m&&!R.paused&&!OPT.mute&&!R.done&&!R.o.demo&&document.visibilityState=='visible';AU.m.gain.setTargetAtTime(on&&!m.out?(m.th?.055:.03):0,t,.05);AU.ng.gain.setTargetAtTime(on?(R.sq||0)*.06:0,t,.04);AU.wg.gain.setTargetAtTime(on&&!m.out?Math.min(.075,(m.v/85)**2*.06*(1+(R.tow||0)*.5)):0,t,.08);AU.wf.frequency.setTargetAtTime(300+(m?m.v:0)*16,t,.1);if(AU.cg)AU.cg.gain.setTargetAtTime(on?R.chr*.15:0,t,on?.25:OPT.mute||!R||!R.done?.05:1.6);AU.ec.gain.setTargetAtTime(on&&R.tn?R.tn.dark*.95:0,t,.06);if(!on)return;const cy=+by(ENG,(m.su||m.q.su).en).cyl.slice(1),f=Math.max(m.rpm,2500)/60*cy/2;AU.o[0].frequency.setTargetAtTime(f/2,t,.02);AU.o[1].frequency.setTargetAtTime(f/4,t,.02);AU.o[2].frequency.setTargetAtTime(f*.752/(cy==8?1.5:1),t,.02);AU.f.frequency.setTargetAtTime(m.th?700+f*1.6:500+f*.6,t,.04)}
function beep(f){if(!AC||OPT.mute||R.o.demo)return;const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;o.type='square';g.gain.value=.05;g.gain.setTargetAtTime(0,AC.currentTime+.25,.05);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.6)}
