/* 画面の操作をキーボードとゲームコントローラーで行う。
   ボタンは矢印で近いものへ移る。選択欄と色は「決定」で変更に入り、左右で選んで「決定」。つまみは左右で動かす */
const NAV={on:false,pad:false,edit:null,mem:{},native:null,rep:0,hint:'',lock:0,dn:'',was:false};
const navBox=()=>$('ov')||($('hud').hidden?ui().firstElementChild:null);
const navScr=()=>{const o=$('ov');return o?'ov:'+(o.querySelector('h2')?.textContent||''):(ui().firstElementChild?.id||'')+':'+(ui().querySelector('h1')?.textContent||'')};
const navEls=b=>[...b.querySelectorAll('button,select,input,textarea')].filter(e=>!e.disabled&&e.offsetParent!==null&&!(e.tagName=='BUTTON'&&e.closest('.sl')));
const navKey=e=>e.id||e.getAttribute('aria-label')||e.textContent.replace(/[✓\s]|\d+%?/g,'');
const NAVBACK=['戻る','やめる','これで決定','走行に戻る','観戦に戻る','ホームへ'];
function navDef(b){const q=s=>b.querySelector(s),B=[...b.querySelectorAll('button')],no=B.find(e=>e.textContent=='やめる');if($('ov')&&no)return no;if(b.id=='teams')return q('[aria-pressed=true]');return q('button.go')||B.find(e=>!NAVBACK.includes(e.textContent))||B[0]||navEls(b)[0]}
function navFocus(e){if(!e)return;e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest'});const s=e.closest('.scr')||$('ov');if(s&&s.scrollBy){const r=e.getBoundingClientRect(),h=innerHeight;if(r.bottom>h-70)s.scrollBy(0,r.bottom-h+70);else if(r.top<24)s.scrollBy(0,r.top-24)}}
function navKeep(){// 画面が作り直されても、同じ場所に戻す
 const b=navBox();if(!NAV.on||!b)return null;const a=document.activeElement;if(b.contains(a)&&a!=b&&a.matches('button,select,input,textarea'))return a;NAV.edit=null;const m=NAV.mem[navScr()],E=navEls(b);let e=null;if(m){const same=E.filter(x=>navKey(x)==m.k);e=same[Math.min(m.n,same.length-1)]||b.querySelector('[role=tab][aria-selected=true]')}e=e||navDef(b);navFocus(e);return e}
document.addEventListener('focusin',ev=>{const b=navBox(),e=ev.target;if(b&&b.contains(e)&&e.matches('button,select,input,textarea')){const k=navKey(e);NAV.mem[navScr()]={k,n:navEls(b).filter(x=>navKey(x)==k).indexOf(e)}}if(NAV.edit&&NAV.edit.e!=e)navEnd(0)});
function navMove(d){const b=navBox(),a=navKeep();if(!b||!a)return;const r=a.getBoundingClientRect(),v=d=='up'||d=='down',s=d=='down'||d=='right'?1:-1;let best=null,bs=1e9;for(const e of navEls(b)){if(e==a)continue;const q=e.getBoundingClientRect();const g=v?(s>0?q.top-r.bottom:r.top-q.bottom):(s>0?q.left-r.right:r.left-q.right);if(g<-6)continue;const lo=v?Math.max(q.left-r.right,r.left-q.right,0):Math.max(q.top-r.bottom,r.top-q.bottom,0);if(!v&&lo>0)continue;const c=v?Math.abs(q.left+q.width/2-r.left-r.width/2):Math.abs(q.top+q.height/2-r.top-r.height/2),sc=Math.max(0,g)+lo*2+Math.min(c,400)*.25;if(sc<bs){bs=sc;best=e;best.g=g}}
 const sb=b.classList.contains('scr')?b:b;if(v&&(!best||best.g>innerHeight*.75)){const t=sb.scrollTop;sb.scrollBy(0,s*140);if(sb.scrollTop!=t)return}if(best)navFocus(best)}
const PALET=['#ffffff','#d3141c','#f03a22','#f07a1e','#f8d51c','#12a05a','#0d8a50','#35c9c3','#2b5fc4','#1c3fa8','#1b2f78','#7a3fa8','#e86a9a','#8a8f98','#16181c'];
function navEnd(ok){const t=NAV.edit;if(!t)return;NAV.edit=null;const e=t.e;e.classList.remove('edit');if(e.tagName=='SELECT'){if(ok&&e.value!=t.v)e.dispatchEvent(new Event('change',{bubbles:true}));else if(!ok)e.value=t.v}else if(!ok&&e.value!=t.v){e.value=t.v;e.dispatchEvent(new Event('input',{bubbles:true}))}}
function navSide(s,n){const a=document.activeElement;if(NAV.edit){const e=NAV.edit.e;if(e.tagName=='SELECT')e.selectedIndex=clamp(e.selectedIndex+s,0,e.options.length-1);else{let i=PALET.indexOf(e.value);i=i<0?0:(i+s+PALET.length)%PALET.length;e.value=PALET[i];e.dispatchEvent(new Event('input',{bubbles:true}))}return}
 if(a&&a.type=='range'){const st=+a.step||1,span=(a.max-a.min)/st,k=n>14&&span>60?5:1;const o=a.value;a.value=+a.value+s*st*k;if(a.value!=o)a.dispatchEvent(new Event('input',{bubbles:true}));return}navMove(s>0?'right':'left')}
function navVert(s){if(NAV.edit&&NAV.edit.e.tagName=='SELECT')return navSide(s,0);if(NAV.edit)navEnd(1);navMove(s>0?'down':'up')}
function navOk(){if(performance.now()<NAV.lock)return;const had=NAV.fresh,a=navKeep();if(!a||had)return;if(NAV.edit)return navEnd(1);if(a.tagName=='SELECT'||a.type=='color'){NAV.edit={e:a,v:a.value};a.classList.add('edit');return}if(a.type=='text'){if(NAV.pad)softKey(a);return}if(a.tagName=='BUTTON'){if(a.closest('.crs')){a.click();delete NAV.mem[navScr()];navFocus(navDef(navBox()));return}a.click()}}
/* Esc と ○（B）。走行中は一時停止、それ以外はひとつ前へ */
function navBack(){if(NAV.edit)return navEnd(0);if(performance.now()<NAV.lock&&!$('ov'))return;const b=navBox();if(!b)return;const B=[...b.querySelectorAll('button')];for(const t of NAVBACK){const e=B.find(x=>x.textContent==t);if(e)return e.click()}}
function navTab(s){const b=navBox();if(!b||NAV.edit)return;const t=[...b.querySelectorAll('[role=tab]')];if(!t.length)return;const i=t.findIndex(e=>e.getAttribute('aria-selected')=='true');t[(i+s+t.length)%t.length].click();navFocus(b.querySelector('[role=tab][aria-selected=true]'))}
function navUse(pad){NAV.fresh=!NAV.on||!navBox()?.contains(document.activeElement);NAV.pad=pad;if(!NAV.on){NAV.on=true;document.body.classList.add('nav')}if(NAV.fresh)navKeep()}
const navOff=()=>{if(NAV.on){navEnd(1);NAV.on=false;document.body.classList.remove('nav')}};
addEventListener('pointerdown',e=>{NAV.native=e.target.tagName=='SELECT'?e.target:null;navOff()},true);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;const b=navBox();if(!b)return;const a=document.activeElement,tx=a&&(a.type=='text'||a.tagName=='TEXTAREA');
 if(NAV.native&&NAV.native==a){if(e.code=='Enter'||e.code=='Escape'||e.code=='Tab')NAV.native=null;return}
 if(e.repeat&&NAV.dn!=e.code){if(/^Arrow|^Space$|^Enter$/.test(e.code)&&!tx)e.preventDefault();return}NAV.dn=e.code;const c=e.code,ar={ArrowUp:-1,ArrowDown:1,ArrowLeft:-2,ArrowRight:2}[c];let done=1;
 if(ar){if(tx&&(Math.abs(ar)==2||a.tagName=='TEXTAREA'&&a.value&&!(ar<0?a.selectionStart==0:a.selectionStart==a.value.length)))return;navUse(false);NAV.rep=e.repeat?NAV.rep+1:0;if(!NAV.fresh)Math.abs(ar)==2?navSide(ar/2,NAV.rep):navVert(ar)}
 else if(c=='Enter'||c=='NumpadEnter'||c=='Space'&&!tx){if(a&&a.tagName=='TEXTAREA'||e.repeat)return;navUse(false);navOk()}
 else if(c=='Escape'||c=='Backspace'&&!tx){if(e.repeat)return;navUse(false);NAV.fresh=0;navBack()}
 else if((c=='KeyQ'||c=='KeyE')&&!tx&&b.querySelector('[role=tab]')){navUse(false);navTab(c=='KeyE'?1:-1)}
 else done=0;
 if(done){e.preventDefault();e.stopPropagation()}},true);
/* ゲームコントローラー */
let padI=-1;function padGet(){const L=navigator.getGamepads?[...navigator.getGamepads()].filter(g=>g&&g.connected!==false):[];if(!L.length)return null;const hot=L.find(g=>g.buttons.some(b=>b.pressed)||Math.abs(g.axes[0]||0)>.5);if(hot)padI=hot.index;return L.find(g=>g.index==padI)||L[0]}
const PADS={p:{},t:{}};
function padNav(now){const g=padGet();if(!g)return;const B=i=>!!g.buttons[i]?.pressed,x=g.axes[0]||0,y=g.axes[1]||0,hit=(k,v)=>{const o=PADS.p[k];PADS.p[k]=v;return v&&!o},race=!$('hud').hidden&&!$('ov');
 const st=hit('st',B(9)),vw=hit('vw',B(8)),ok=hit('ok',B(0)),bk=hit('bk',B(1)),r3=hit('r3',B(11)),l=hit('l',B(4)),r=hit('r',B(5));
 const dir={up:B(12)||y<-.6,down:B(13)||y>.6,left:B(14)||x<-.6,right:B(15)||x>.6},go=[];for(const k in dir){const v=dir[k];if(v&&!PADS.p[k]){PADS.t[k]=now+360;PADS['n'+k]=0;go.push(k)}else if(v&&now>PADS.t[k]){PADS.t[k]=now+85;PADS['n'+k]++;go.push(k)}PADS.p[k]=v}
 if(ok||bk||st)AC&&AC.state=='suspended'&&AC.resume();
 if(race){for(const k in dir)PADS.t[k]=1e15;if(st||bk)pause();if(r3)flipView();if(R.o.watch){if(l||go.includes('up')||go.includes('left'))followBy(-1);if(r||go.includes('down')||go.includes('right'))followBy(1)}if(vw){OPT.cam=OPT.cam=='up'?'north':'up';saveSoon()}return}
 if(!navBox())return;
 if(st){navUse(true);if($('ov')&&!$('hud').hidden){if(R.o.watch||R.me.pit!=2)return resume()}const e=navBox().querySelector('button.go');if(e&&!$('ov'))e.click();return}
 if(go.length||ok||bk||l||r){navUse(true);if(NAV.fresh&&!bk)return;for(const k of go)k=='left'||k=='right'?navSide(k=='right'?1:-1,PADS['n'+k]):navVert(k=='down'?1:-1);if(ok)navOk();if(bk)navBack();if(l)navTab(-1);if(r)navTab(1)}
 const ry=g.axes[3]||0;if(Math.abs(ry)>.2)navBox()?.scrollBy(0,ry*16)}
/* コントローラー用の文字入力 */
function softKey(inp){const max=inp.maxLength>0?inp.maxLength:12,K=['あいうえおかきくけこ','さしすせそたちつてと','なにぬねのはひふへほ','まみむめもやゆよわん','らりるれろっゃゅょー'];let kt=0,v=inp.value;const out=h('p',{css:'font-size:24px;border:2px solid;padding:4px 10px;min-height:44px;margin-bottom:8px'}),grid=h('div',{cls:'keys'});
 const kata=s=>s.replace(/[ぁ-ん]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)),AL=['ABCDEFGHIJ','KLMNOPQRST','UVWXYZ.-!&','0123456789'],DK={か:'が',き:'ぎ',く:'ぐ',け:'げ',こ:'ご',さ:'ざ',し:'じ',す:'ず',せ:'ぜ',そ:'ぞ',た:'だ',ち:'ぢ',つ:'づ',て:'で',と:'ど',は:'ば',ひ:'び',ふ:'ぶ',へ:'べ',ほ:'ぼ',ば:'ぱ',び:'ぴ',ぶ:'ぷ',べ:'ぺ',ぼ:'ぽ',ぱ:'は',ぴ:'ひ',ぷ:'ふ',ぺ:'へ',ぽ:'ほ'};
 const hira=c=>c.replace(/[ァ-ン]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));const put=()=>{out.textContent=v||'　'};const add=c=>{if(v.length<max)v+=c;put()};
 const dk=()=>{const c=v.slice(-1),k=c!=hira(c),b=hira(c),r=DK[b]||Object.keys(DK).find(x=>DK[x]==b&&!DK[b]);if(r)v=v.slice(0,-1)+(k?kata(r):r);put()};
 const dr=()=>grid.replaceChildren(...(kt==2?AL:K).flatMap(l=>[...(kt==1?kata(l):l)]).map(c=>btn(c,()=>add(c))));dr();put();
 ov(h('h2',{css:'margin-bottom:8px'},'文字を入れる'),out,grid,h('div',{cls:'row',css:'margin-top:10px'},btn('ひらがな／カタカナ／英数',()=>{kt=(kt+1)%3;dr()}),btn('゛゜',dk),btn('1文字消す',()=>{v=v.slice(0,-1);put()}),btn('決める',()=>{inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));ov()},{cls:'go'}),btn('やめる',()=>ov())));navFocus(grid.firstChild)}
/* 下に出す操作の案内 */
function navHint(){const e=$('nhint'),b=NAV.on&&navBox();if(!b){if(NAV.hint){NAV.hint='';e.hidden=true}return}const id=NAV.pad?(padGet()?.id||''):'',ps=/054c|sony|dualshock|dualsense|playstation/i.test(id),nin=/057e|nintendo|pro controller|joy-con/i.test(id),ok=NAV.pad?(ps?'×':nin?'B':'A'):'Enter',bk=NAV.pad?(ps?'○':nin?'A':'B'):'Esc',a=document.activeElement,mv=NAV.pad?'十字キー':'矢印キー';
 const pit=$('ov')&&!$('hud').hidden&&R&&R.me&&R.me.pit==2,t=NAV.edit?`左右 選ぶ　${ok} 決定　${bk} 取り消し`:`${mv} 移動　`+(a?.type=='range'?'左右 調整':a?.tagName=='SELECT'||a?.type=='color'?ok+' 変更':ok+' 決定')+(pit||![...b.querySelectorAll('button')].some(x=>NAVBACK.includes(x.textContent))?'':`　${bk} 戻る`)+(b.querySelector('[role=tab]')?`　${NAV.pad?(ps?'L1／R1':nin?'L／R':'LB／RB'):'Q／E'} 項目`:'');
 if(t!=NAV.hint){NAV.hint=t;e.textContent=t;e.hidden=false}}
(function navLoop(t){requestAnimationFrame(navLoop);if(!t||!cur)return;/* 走行中に押していたボタンで、次の画面を誤って決定しない */const rc=!navBox();if(NAV.was&&!rc){NAV.lock=performance.now()+800;NAV.dn=''}NAV.was=rc;padNav(t);if(NAV.on)navKeep();navHint()})();
