/* 走行中の車のタイヤ。前輪は曲がる向きに切れ、接地面の模様が回って見える */
function wheelStep(o,dt){if(!(dt>0)||R.paused||R.done)return;const v=o.rev?-3.5:o.v||0,h=o.h,q=o.hp==null?h:o.hp;o.hp=h;const yaw=Math.atan2(Math.sin(h-q),Math.cos(h-q))/dt;
 // 実際の切れ角は数度なので、見てわかるように約2.5倍にしている
 let s=Math.abs(v)>3?clamp(yaw/Math.max(Math.abs(v),6)*4.7*2.5,-.24,.24):0;if(o.pit==2)s=0;if(o.me&&!o.pit&&!o.out)s+=(R.go<0?inp().s:o.st||0)*.1-(o.dr||0)*.5;
 o.sa=(o.sa||0)+(clamp(s,-.32,.32)-(o.sa||0))*Math.min(1,dt*11);
 // コマ送りで逆回転に見えない速さに抑える
 const w=u=>19*u/(Math.abs(u)+12),f=o.lkw||o.spin?0:w(v),r=o.spin?0:w(v*(1+(o.spw||0)*2)+(o.spw?6:0));o.rf=((o.rf||0)+f*dt)%6.2832;o.rr=((o.rr||0)+r*dt)%6.2832}
function tyre(g,x,y,w,hh,a,ph,mk){g.save();g.translate(x,y);if(a)g.rotate(a);g.fillStyle='#141518';g.beginPath();g.roundRect(-w/2,-hh/2,w,hh,.08);g.fill();g.fillStyle='#34363c';g.fillRect(-w*.3,-hh*.42,w*.6,hh*.84);
 for(let i=0;i<6;i++){let t=(ph+i*1.0472)%6.2832;if(t>1.5&&t<4.78)continue;const c=Math.cos(t),X=Math.sin(t)*w/2,b=Math.max(.02,.14*c);g.fillStyle=i==0?mk:'#a3a8b0';g.fillRect(X-b/2,-hh*.42,b,hh*.84)}g.restore()}
function wheels(g,o){const mk=o.ty===4||o.su&&o.su.ty&&o.su.ty.includes(4)?'#5b8cf0':'#f8d51c',a=o.sa||0;for(const s of[-1,1]){tyre(g,1.36,s*.94,.82,.4,a,o.rf||0,mk);tyre(g,-1.42,s*.9,.86,.52,0,o.rr||0,mk)}}
/* 予選とタイムアタックの秒読み */
let cnK='';/* 勾配の表示。5%未満の短い変化でちらつかないよう、少し均す */
let gdV=0;function gradeHud(){const m=foc();if(!m)return;const T=R.T,g=T.g[Math.floor(((m.s%T.L+T.L)%T.L)/T.ds)%T.N]*100;gdV+=(g-gdV)*.35;const n=Math.round(Math.abs(gdV)),e=$('gd'),t=n<2?'\u00a0':(gdV>0?'▲ 上り ':'▼ 下り ')+n+'%';if(e.textContent!=t){e.textContent=t;e.className=gdV>0?'up':'dn'}}
function countHud(){const e=$('cnt'),o=R.o;let t='';if(o.mode=='quali'||o.mode=='ta'){if(R.go<0)t=String(Math.min(3,Math.ceil(-R.go)));else if(R.go<.9)t='GO!'}if(t==cnK)return;cnK=t;e.hidden=!t;if(!t)return;e.className=t=='GO!'?'go':'';e.replaceChildren(h('b',{},t),h('span',{},t=='GO!'?'スタートラインを通ると計測開始':o.mode=='quali'?'予選　1周だけ計測します':'タイムアタック'));if(R.go>-3||t=='3')beep(t=='GO!'?880:440)}
