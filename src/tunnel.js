/* モンテカルロのトンネル。外からは屋根（ホテル）だけが見え、入ると屋根が開いて暗い路面と照明が見える */
const TUNNEL={monaco:[1540,1900]};// スタートからの距離m
let GLOW=null;
function mkTunnel(T,S){
 const t=TUNNEL[T.id];if(!t)return;const a=Math.round(t[0]/T.ds),b=Math.round(t[1]/T.ds),N=T.N,at=(i,d)=>{i=(i%N+N)%N;return[T.X[i]-T.ty[i]*d,T.Y[i]+T.tx[i]*d]};
 const band=(i0,i1,l,r)=>{const p=new Path2D();for(let i=i0;i<=i1;i++)p.lineTo(...at(i,-l(i)));for(let i=i1;i>=i0;i--)p.lineTo(...at(i,r(i)));p.closePath();return p};
 const L=i=>T.lim[0][i]+.6,Rr=i=>T.lim[1][i]+.6,o=T.hw+9;
 const U={a,b,at,roof:band(a,b,()=>o,()=>o),road:band(a,b,L,Rr),view:band(a-22,b+48,L,Rr),slab:new Path2D(),tile:new Path2D(),lamp:[],box:null};
 for(let i=a+2;i<b-1;i+=3){const p=at(i,-o),q=at(i,o);U.slab.moveTo(...p);U.slab.lineTo(...q)}
 for(let i=a+5,k=0;i<b-4;i+=5,k++)for(const d of[-9,0,9]){const p=at(i,d+(k%2?4.5:0)-2.2);for(let e=0;e<6;e++){const x=p[0]+Math.cos(e*Math.PI/3)*3.1,y=p[1]+Math.sin(e*Math.PI/3)*3.1;U.tile[e?'lineTo':'moveTo'](x,y)}U.tile.closePath()}
 for(let i=a+1;i<b;i+=3)for(const sd of[-1,1]){const l=(sd<0?T.lim[0]:T.lim[1])[i]-.3;U.lamp.push([...at(i,sd*l),Math.atan2(T.ty[i],T.tx[i])])}
 const pts=[];for(let i=a;i<=b;i+=2)pts.push(at(i,0));S.ob=S.ob.filter(q=>q.t=='poly'||q.t=='twr'||!pts.some(p=>(p[0]-q.x)**2+(p[1]-q.y)**2<(o+Math.hypot(q.w||0,q.h||0)/2+1)**2)||q.t=='brd'&&!pts.some(p=>(p[0]-q.x)**2+(p[1]-q.y)**2<144));
 S.tun=U;
 GLOW=GLOW||(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,186,84,.62)');r.addColorStop(.4,'rgba(255,150,50,.24)');r.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c})();
}
const inTun=(o,m=0,n=0)=>{const U=R.T.scn.tun;if(!U)return false;const i=o.s/R.T.ds;return i>=U.a-m&&i<=U.b+n&&!o.pit};
// open:屋根の開き具合 dark:目の前の暗さ flash:出口のまぶしさ
function tunStep(f,dt){const t=R.tn||(R.tn={open:0,dark:0,flash:0,dim:0,was:false});if(!R.T.scn.tun)return t;const now=inTun(f),k=Math.min(1,dt*7);t.open+=((inTun(f,7)?1:0)-t.open)*k;t.dark+=((now?1:0)-t.dark)*k;if(t.was&&!now)t.flash=1;if(!t.was&&now)t.dim=1;t.was=now;t.flash=Math.max(0,t.flash-dt*1.1);t.dim=Math.max(0,t.dim-dt*1.5);return t}
function tunFloor(g,c,rad){const U=R.T.scn.tun;g.fillStyle='rgba(14,12,26,.52)';g.fill(U.road);
 g.save();g.globalCompositeOperation='lighter';for(const l of U.lamp)if((l[0]-c.x)**2+(l[1]-c.y)**2<rad*rad)g.drawImage(GLOW,l[0]-8.5,l[1]-8.5,17,17);g.restore();
 g.fillStyle='#ffe2a0';for(const l of U.lamp)if((l[0]-c.x)**2+(l[1]-c.y)**2<rad*rad){g.save();g.translate(l[0],l[1]);g.rotate(l[2]);g.fillRect(-1.9,-.32,3.8,.64);g.restore()}}
function tunRoof(g,c,rad,t){const T=R.T,U=T.scn.tun;
 if(t.dark>.01){// 中にいる間は、トンネルの外を暗く沈める
  const p=new Path2D();p.rect(c.x-rad*1.6,c.y-rad*1.6,rad*3.2,rad*3.2);p.addPath(U.view);g.fillStyle=`rgba(12,11,20,${.86*t.dark})`;g.fill(p,'evenodd')}
 const roof=1-t.open;if(roof>.01){g.save();g.globalAlpha=roof;g.save();g.translate(2.8,3.6);g.fillStyle='rgba(30,24,20,.35)';g.fill(U.roof);g.restore();
  g.fillStyle='#ece2cd';g.fill(U.roof);g.strokeStyle='rgba(120,100,75,.28)';g.lineWidth=.5;g.stroke(U.slab);g.fillStyle='#d08a63';g.fill(U.tile);g.strokeStyle='#a8623f';g.lineWidth=.45;g.stroke(U.tile);g.strokeStyle='#fff';g.lineWidth=1.6;g.stroke(U.roof);g.strokeStyle='#8f7d62';g.lineWidth=.5;g.stroke(U.roof);g.restore()}
 // 出入口の梁
 for(const i of[U.a,U.b]){const p=U.at(i,-T.lim[0][i]-2),q=U.at(i,T.lim[1][i]+2);if((p[0]-c.x)**2+(p[1]-c.y)**2>(rad+30)**2)continue;g.lineWidth=3;g.strokeStyle='#3a3c42';g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();g.lineWidth=1.5;g.strokeStyle='#f8d51c';g.setLineDash([2.2,2.2]);g.stroke();g.setLineDash([])}
 // 中から見た出口の光
 if(t.dark>.01){const i=U.b+5,p=U.at(i,0);g.save();g.globalCompositeOperation='lighter';const r=g.createRadialGradient(p[0],p[1],0,p[0],p[1],34);r.addColorStop(0,`rgba(255,250,232,${.62*t.dark})`);r.addColorStop(1,'rgba(255,250,232,0)');g.fillStyle=r;g.fillRect(p[0]-34,p[1]-34,68,68);g.restore()}}
function tunEye(g,t,calm){if(calm)return;const v=t.dim>0?`rgba(8,8,14,${.5*t.dim})`:t.flash>0?`rgba(255,252,240,${.62*t.flash**1.5})`:0;if(v){g.fillStyle=v;g.fillRect(0,0,cv.width,cv.height)}}
