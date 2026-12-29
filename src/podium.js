/* 表彰台（人物は名前から機械的に決めたデフォルメで、誰かに似せたものではない） */
const hsh=s=>{let a=7;for(const c of String(s))a=(a*31+c.codePointAt(0))>>>0;return a};
const INK='#16181c';
// 原点は足元、身長およそ84。pose: cup 優勝 / fizz 泡を飛ばす / wave 手を振る / sad うなだれる
function figure(g,o,pose,t){
 const a=hsh(o.me?'ME'+o.name:o.name),pk=(l,n)=>l[Math.floor(a/n)%l.length],[A,B,C]=o.col,skin=pk(['#f6cfa8','#eab98c','#d79f70'],3),hair=pk(['#2a211d','#6b4226','#c9983f','#a5502a','#4a4d54'],7),st=Math.floor(a/11)%4,sad=pose=='sad';
 const E=(x,y,rx,ry,f)=>{g.beginPath();g.ellipse(x,y,rx,ry||rx,0,0,7);if(f){g.fillStyle=f;g.fill()}g.stroke()},Q=(x,y,w,h,r,f)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill();g.stroke()};
 const arm=(x0,y0,x1,y1)=>{g.lineCap='round';for(const[w,c]of[[12,INK],[8,A]]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}g.lineWidth=2;g.strokeStyle=INK;E(x1,y1,5,5,skin)};
 g.save();g.lineWidth=2;g.strokeStyle=INK;g.lineJoin='round';
 Q(-12,-15,10,13,2,A);Q(2,-15,10,13,2,A);Q(-15,-5,14,6,3,'#2a2c31');Q(1,-5,14,6,3,'#2a2c31');
 if(sad){arm(-12,-31,-17,-15);arm(12,-31,17,-15)}
 Q(-14,-39,28,27,7,A);g.save();g.beginPath();g.roundRect(-13,-38,26,25,6);g.clip();g.fillStyle=B==A?C:B;g.fillRect(-14,-29,28,6);g.fillStyle=INK;g.fillRect(-14,-17,28,3);g.restore();
 // 頭
 g.save();g.translate(0,sad?-55:-58);g.rotate(sad?.12:Math.sin(t*3+a%7)*.05);
 if(st==2)E(0,3,24,21,hair);
 E(-21,2,4,5,skin);E(21,2,4,5,skin);E(0,0,21,20,skin);
 g.fillStyle=hair;g.beginPath();
 if(st==0){g.moveTo(-21,-1);g.quadraticCurveTo(-24,-25,0,-25);g.quadraticCurveTo(24,-25,21,-1);g.quadraticCurveTo(15,-11,4,-11);g.quadraticCurveTo(-12,-10,-21,-1)}
 else if(st==1){g.moveTo(-21,-2);for(const[x,y]of[[-25,-14],[-17,-17],[-15,-27],[-6,-22],[1,-30],[7,-22],[17,-26],[17,-16],[25,-13],[21,-2],[13,-10],[6,-6],[0,-11],[-8,-6],[-14,-10]])g.lineTo(x,y)}
 else if(st==2){g.moveTo(-22,2);g.quadraticCurveTo(-25,-25,0,-25);g.quadraticCurveTo(25,-25,22,2);g.quadraticCurveTo(16,-4,14,-12);g.quadraticCurveTo(-4,-6,-22,2)}
 else{g.moveTo(-20,-6);g.quadraticCurveTo(-20,-23,0,-23);g.quadraticCurveTo(20,-23,20,-6);g.quadraticCurveTo(0,-15,-20,-6)}
 g.closePath();g.fill();g.stroke();
 g.fillStyle=INK;g.lineWidth=2.4;g.lineCap='round';
 const blink=!sad&&(t+a%5)%3.4<.12;
 for(const x of[-8,8]){g.beginPath();if(blink||pose=='cup'){g.arc(x,3,4,Math.PI*1.1,Math.PI*1.9);g.stroke()}else{g.ellipse(x,1,2.7,4,0,0,7);g.fill()}}
 if(sad){g.beginPath();g.moveTo(-12,-7);g.lineTo(-5,-5);g.moveTo(12,-7);g.lineTo(5,-5);g.stroke();g.beginPath();g.arc(0,14,4,Math.PI*1.15,Math.PI*1.85);g.stroke()}
 else{g.fillStyle='#8c2a22';g.lineWidth=1.8;g.beginPath();g.moveTo(-6,8);g.quadraticCurveTo(0,10,6,8);g.quadraticCurveTo(4,16,0,16);g.quadraticCurveTo(-4,16,-6,8);g.fill();g.stroke()}
 g.fillStyle='rgba(224,90,70,.35)';for(const x of[-14,14]){g.beginPath();g.ellipse(x,8,3.6,2.4,0,0,7);g.fill()}
 g.restore();g.lineWidth=2;
 if(pose=='cup'){// 月桂冠と優勝カップ
  for(const[w,c]of[[10,INK],[6.5,'#2f8a3c']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,-36,13,.25,Math.PI-.25);g.stroke()}
  const b=Math.sin(t*7)*2;arm(-13,-32,-27,-58+b);arm(13,-32,29,-60-b);g.save();g.translate(31,-66-b);g.rotate(.12);g.strokeStyle=INK;g.lineWidth=2;
  g.beginPath();g.arc(-9,-15,5,0,7);g.stroke();g.beginPath();g.arc(9,-15,5,0,7);g.stroke();g.fillStyle='#f2c230';g.beginPath();g.moveTo(-10,-24);g.lineTo(10,-24);g.quadraticCurveTo(9,-7,2,-6);g.lineTo(2,-1);g.lineTo(7,2);g.lineTo(-7,2);g.lineTo(-2,-1);g.lineTo(-2,-6);g.quadraticCurveTo(-9,-7,-10,-24);g.closePath();g.fill();g.stroke();g.fillStyle='#fff3b8';g.fillRect(-6,-21,3,8);g.restore()}
 if(pose=='fizz'){const b=Math.sin(t*11)*2;arm(-13,-31,8,-24);arm(13,-32,20,-34+b);g.save();g.translate(16,-34+b);g.rotate(.5);Q(-5,-16,10,22,3,'#1f6b3a');Q(-2.5,-28,5,13,1,'#1f6b3a');g.fillStyle='#f3f1ea';g.fillRect(-4,-9,8,8);g.restore()}
 if(pose=='wave'){arm(-13,-31,-18,-16);arm(13,-32,27,-54+Math.sin(t*6)*3)}
 g.restore();
}
function helmet(g,x,y,o){g.save();g.translate(x,y);g.lineWidth=2;g.strokeStyle=INK;g.fillStyle=o.hel;g.beginPath();g.arc(0,-9,10,Math.PI*.9,Math.PI*2.05);g.lineTo(9,0);g.lineTo(-8,0);g.closePath();g.fill();g.stroke();g.fillStyle='#22252b';g.beginPath();g.roundRect(1,-12,10,6,2);g.fill();g.restore()}
/* top: 上位3人（完走者だけ。足りない段は空ける） */
function podium(cv,top,gp){
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches,t0=performance.now(),flake=Array.from({length:70},(_,i)=>{const r=n=>(Math.sin(i*n)*1e4%1+1)%1;return[r(12.9),r(78.2),r(37.7),r(93.1)]}),FC=['#d8261c','#f8d51c','#2b5fc4','#fff','#2f8a3c'];
 let W=0,H=0,bg;
 const back=()=>{bg=document.createElement('canvas');bg.width=W*2;bg.height=H*2;const g=bg.getContext('2d');g.scale(2,2);g.fillStyle='#8fc8ea';g.fillRect(0,0,W,H);
  const y0=H*.34;g.fillStyle='#4a4d54';g.fillRect(0,y0,W,H);const c=['#f03a22','#ffffff','#f8d51c','#2b5fc4','#35c9c3','#8a8f98'];let n=0;for(let y=y0+9;y<H-8;y+=13)for(let x=(n%2)*6;x<W+8;x+=12){const k=(n++*7919)%97;g.fillStyle=c[k%6];g.fillRect(x-5,y+3,10,8);g.fillStyle=k%3?'#f0c49a':'#c98f62';g.beginPath();g.arc(x,y,4,0,7);g.fill()}
  g.fillStyle='rgba(22,24,28,.38)';g.fillRect(0,y0,W,H);
  g.fillStyle=INK;g.fillRect(0,8,W,34);g.fillStyle='#fff';g.font='18px DotGothic16,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(gp+'　表彰式',W/2,26,W-20);for(let x=0;x<W;x+=24){g.fillStyle=(x/24)%2?'#fff':'#d8261c';g.fillRect(x,0,24,8)}};
 const draw=now=>{if(!cv.isConnected)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w)return requestAnimationFrame(draw);if(w!=W||h!=H){W=w;H=h;cv.width=W*2;cv.height=H*2;back()}
  const t=still?1:Math.max(0,now-t0)/1000,g=cv.getContext('2d');g.setTransform(2,0,0,2,0,0);g.drawImage(bg,0,0,W,H);
  const bw=Math.min(190,(W-16)/3),bh=[.37,.3,.25].map(k=>Math.max(68,H*k)),z=Math.min((H-46-bh[0])/108,bw/84),X=[W/2,W/2-bw,W/2+bw];
  for(const[a,b,c,d]of flake){const y=((b+t*(.1+c*.12))%1)*(H+20)-10,x=a*W+Math.sin(t*2+d*9)*9;g.save();g.translate(x,y);g.rotate(t*(1+c*2)+d*6);g.scale(1,Math.cos(t*4+d*9));g.fillStyle=FC[Math.floor(d*5)];g.fillRect(-4,-2.5,8,5);g.restore()}
  g.textAlign='center';g.textBaseline='middle';
  for(const i of[1,2,0]){const x=X[i],y=H-bh[i],o=top[i];g.fillStyle='#f3f1ea';g.fillRect(x-bw/2,y,bw,bh[i]);g.fillStyle=['#f2c230','#c3c8cf','#cf8a4c'][i];g.fillRect(x-bw/2,y,bw,8);g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(x-bw/2,y,bw,bh[i]+4);
   if(!o)continue;g.fillStyle=INK;g.font='24px DotGothic16,sans-serif';g.fillText(i+1,x,y+23);
   if(o.me){g.fillStyle='#ffe9a8';g.fillRect(x-bw/2+2,y+36,bw-4,17);g.fillStyle=INK}
   g.font='15px DotGothic16,sans-serif';g.fillText(o.name,x,y+45,bw-8);g.font='12px DotGothic16,sans-serif';g.fillStyle='#54575d';g.fillText(by(CHS,o.ch).team,x,y+60,bw-8)}
  const fz=[];
  const man=(o,i)=>{if(!o)return;const x=X[i],y=H-bh[i],hop=still?0:i?Math.abs(Math.sin(t*4+i))*2:Math.abs(Math.sin(t*5))*7;const s=i==1?1:-1;if(bw>=130)helmet(g,x-(i==1?1:-1)*(i?1:-1)*bw*.36,y,o);g.fillStyle='rgba(22,24,28,.25)';g.beginPath();g.ellipse(x,y+3,17*z,3,0,0,7);g.fill();
   g.save();g.translate(x,y-hop*z);g.scale(i?z*s:z,z);figure(g,o,i?'fizz':'cup',t);g.restore();if(i)fz.push([x+s*31*z,y-hop*z-59*z,s])};man(top[1],1);man(top[2],2);
  g.fillStyle='#fff';g.strokeStyle='rgba(22,24,28,.35)';g.lineWidth=1;for(const[x,y,s]of fz)for(let k=0;k<26;k++){const u=(t*1.15+k/26)%1,sp=.75+(k*37%26)/52,q=x+s*u*bw*.62*sp,r=y-(u*70*sp-u*u*88)*z;g.beginPath();g.arc(q,r,(1.2+u*2.6)*z,0,7);g.fill();g.stroke()}
  man(top[0],0);
  if(!still)requestAnimationFrame(draw)};
 const go=()=>requestAnimationFrame(draw);document.fonts?.ready?document.fonts.ready.then(go):go();if(still)addEventListener('resize',()=>{if(cv.isConnected)go()});
}
function avatar(cv,o,pose){const g=cv.getContext('2d');cv.width=176;cv.height=192;g.scale(2,2);g.translate(39,93);g.scale(.94,.94);figure(g,o,pose,1)}
