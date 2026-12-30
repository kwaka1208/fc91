/* シフト練習。今どのギアに変えるべきかを出し、変速のたびに良し悪しを判定する */
const rpAt=(m,g)=>m.v/RW/6.2832*60*m.su.ra[g]*m.su.fin;
/* 1=上げる、-1=下げる、0=そのまま。下げる目安はオートマと同じ */
function pracWant(m){const n=m.su.ra.length,s=m.su.sh;if(R.go<0||m.pit||m.fin||m.out||m.rev)return 0;if(m.gear<n-1&&rpAt(m,m.gear)>s-600&&!(m.br>.05))return 1;if(m.gear>0&&rpAt(m,m.gear-1)<s*.93)return -1;return 0}
/* 変速の直後に呼ぶ。g は変える前のギア */
function pracShift(m,g,d){const p=R.prac;let k;if(d>0)k=p.lim>.3?'late':rpAt(m,g)<m.su.sh-1000?'early':'ok';else{const r=rpAt(m,m.gear);k=r>m.su.rev?'early':r<m.su.sh*.68?'late':'ok'}
 p.lim=0;p.n[k]++;p.all++;p.last={k,d,t:R.t};if(k=='ok')beep(1180)}
/* 回転が上限に当たったままの時間 */
function pracStep(m,dt){const p=R.prac;if(m.gear<m.su.ra.length-1&&m.th&&rpAt(m,m.gear)>m.su.rev-40)p.lim+=dt;else if(rpAt(m,m.gear)<m.su.rev-300)p.lim=0}
function pracLap(lt){const p=R.prac;say(`1周 ${fmt(lt)}　ぴったり ${p.n.ok}／${p.all}回`);p.prev=[p.n.ok,p.all];p.n={ok:0,early:0,late:0};p.all=0}
const PJ={ok:{1:'ぴったり！','-1':'ぴったり！'},early:{1:'早い。もっと回してから','-1':'早い。もっと減速してから'},late:{1:'遅い。回転が上限です','-1':'遅い。もっと手前で下げる'}};
const pracKey=u=>NAV.pad&&padGet()?(/054c|sony|dualshock|dualsense|playstation/i.test(padGet().id)?(u?'R1':'L1'):/057e|nintendo|pro controller|joy-con/i.test(padGet().id)?(u?'R':'L'):u?'RB':'LB'):document.body.classList.contains('touch')?(u?'▲':'▼'):u?'E':'Q';
let pgK='';function pracHud(){const e=$('sg'),p=R.prac;if(!p){if(pgK){pgK='';e.hidden=true}return}const m=R.me,w=pracWant(m),j=p.last&&R.t-p.last.t<1.5?p.last:null,key=[w,m.gear,j&&j.k+j.d].join();if(key==pgK)return;pgK=key;e.hidden=false;e.className=w>0?'up':w<0?'dn':'';
 e.replaceChildren(...[h('b',{},w>0?`▲ ${m.gear+2}速へ`:w<0?`▼ ${m.gear}速へ`:`${m.gear+1}速のまま`),w?h('kbd',{},pracKey(w>0)):null,h('span',{cls:j?j.k:''},j?PJ[j.k][j.d]:w>0?'シフトアップ':w<0?'シフトダウン':'このまま回転を上げる')].filter(Boolean))}
