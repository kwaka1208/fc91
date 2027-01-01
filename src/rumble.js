/* コントローラーの振動。強いほう（低く重い）と弱いほう（細かい）の2つのモーターを、走りの状態から決める。
   アクセルとブレーキのボタンだけを震わせられる機種では、空転とロックをそちらにも伝える */
const RB={on:false,t:0,j:[],sh:0,act:null,run:false,pk:null},RMS=[['0','なし'],['0.55','弱め'],['1','標準'],['1.5','強め']];
// 一度だけの衝撃：低い側、高い側、長さ(ミリ秒)
function jolt(s,w,ms){if(RB.on)RB.j.push({s,w,e:performance.now()+ms})}
addEventListener('keydown',()=>{RB.on=false},true);addEventListener('pointerdown',()=>{RB.on=false},true);
function rumPlay(a,s,w,lt,rt,ms){const q={startDelay:0,duration:ms,strongMagnitude:clamp(s,0,1),weakMagnitude:clamp(w,0,1)},T=a.effects&&[...a.effects].includes('trigger-rumble');try{const p=T?a.playEffect('trigger-rumble',{...q,leftTrigger:clamp(lt,0,1),rightTrigger:clamp(rt,0,1)}):a.playEffect('dual-rumble',q);p&&p.catch&&p.catch(()=>{})}catch(e){}}
function rumStop(){RB.j=[];if(!RB.run)return;RB.run=false;try{const p=RB.act.reset&&RB.act.reset();p&&p.catch&&p.catch(()=>{})}catch(e){}}
/* 走りの状態から、いま伝える強さ [低, 高, ブレーキ側, アクセル側] を出す */
function rumMix(m){let s=0,w=0,l=0,r=0;const v=m.v,V=clamp(v/80,0,1),n=()=>.6+.4*Math.random(),b=R.T.c.bump;
 if(m.pit==2){if(m.svc!=null){const t=m.svT-m.svc;if(m.pj.change)for(const d of[0,.25,.45,.15]){const u=5.3+d*.6,a=t-.55-d;if(a>u*.03&&a<u*.25||a>u*.58&&a<u*.86)w=.3*n()}}return[s,w,l,r]}
 const rv=clamp((m.rpm-m.su.rev*.55)/(m.su.rev*.45),0,1);if(!m.out)w=(m.th||0)*(.03+.07*rv*rv);
 if(v>3){s+=V*V*.1*b*n();
  if(m.sf==1){s+=(.3+.25*V)*n();w+=.35*n()}else if(m.sf==2){s+=(.15+.4*V)*n();w+=.1*n()}else if(m.sf==3){s+=(.45+.4*V)*n();w+=.25*n()}
  if(!m.pit&&!m.out){if(m.lkw){w+=.45*n();l=.7*n()}else if(m.br)l=.06+.12*V;if(m.spw>.12){const q=clamp(m.spw,0,1);w+=(.2+.3*q)*n();r=(.3+.5*q)*n()}if(m.us>.9&&m.sf<2)w+=clamp((m.us-.9)/.15,0,1)*.22*n();if(R.tow)w+=.07*R.tow*n()}
  if(m.spin)s+=.4*n()}
 return[s,w,l,r]}
function rumble(now=performance.now()){const g=padGet();if(g&&(g.buttons.some(b=>b.pressed||b.value>.2)||g.axes.slice(0,2).some(a=>Math.abs(a)>.3)))RB.on=true;
 const k=+(OPT.rum??1),m=R&&R.me,a=g&&g.vibrationActuator;if(a!=RB.act){rumStop();RB.act=a}
 if(!a||!a.playEffect||!k||!RB.on||!m||R.paused||R.done||R.o.demo)return rumStop();
 if(m.sh>0&&!RB.sh)jolt(.3,.15,70);RB.sh=m.sh>0;
 if(m.pit==2&&m.svc!=null&&m.pj.change){const t=m.svT-m.svc,q=t>.4?m.svc<.35?2:1:0;if(q&&q!=RB.pk)jolt(.6,.2,110);RB.pk=q}else RB.pk=null;
 if(now<RB.t)return;RB.t=now+50;let[s,w,l,r]=rumMix(m);RB.j=RB.j.filter(j=>j.e>now);for(const j of RB.j){s=Math.max(s,j.s);w=Math.max(w,j.w)}
 s*=k;w*=k;l*=k;r*=k;if(Math.max(s,w,l,r)<.015)return rumStop();RB.run=true;rumPlay(a,s,w,l,r,130)}
/* 設定欄。替えたらその強さで一度震わせる */
const rumSel=id=>sel(id,'コントローラーの振動',RMS,OPT.rum??1,v=>{OPT.rum=+v;saveSoon();const a=padGet()?.vibrationActuator;if(a&&a.playEffect&&+v)rumPlay(a,.7*v,.4*v,0,0,250)});
