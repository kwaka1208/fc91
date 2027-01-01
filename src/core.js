/* ===== データ ===== */
const ENG=[
 // id 名前 気筒 馬力 ピーク回転 幅(大=ピーキー) 重量 燃費 熱 信頼性
 ['e01','ポンダ RB12','V12',735,13600,2.1,150,1.08,1.05,.95],
 ['e02','ルノワ R3','V10',715,13400,1.75,140,1.0,.98,.92],
 ['e03','フェラーラ F12','V12',712,13500,2.2,142,1.09,1.05,.84],
 ['e04','ポンダ RB10','V10',690,13000,1.75,143,1.0,1.0,.95],
 ['e05','フォート H8','V8',660,12700,1.25,130,.90,.92,.92],
 ['e06','イルモー L10','V10',665,12700,1.6,126,.97,.96,.85],
 ['e07','ジャット G10','V10',660,12900,1.65,132,.98,1.0,.85],
 ['e08','ヤマバ Y12','V12',665,12900,2.15,143,1.07,1.05,.78],
 ['e09','ランポルギ L12','V12',680,12800,2.05,150,1.10,1.10,.74],
 ['e10','ポルジェ P12','V12',670,12500,1.9,190,1.12,1.12,.66],
 ['e11','フォート D8','V8',620,11600,1.15,135,.90,.90,.88],
 ['e12','ジャット E8','V8',615,11500,1.2,125,.91,.94,.82]
].map(a=>({id:a[0],n:a[1],cyl:a[2],hp:a[3],pk:a[4],nar:a[5],kg:a[6],th:a[7],heat:a[8],rel:a[9]}));
const CHS=[
 // id チーム 車体 空力 抵抗 機械グリップ 信頼性 純正エンジン 変速機 タイヤ 色[地,2色目,差し色] 柄
 ['t01','マクラーメン','M-6',1.02,1.00,1.010,.95,'e01','man','G',['#ffffff','#f03a22','#f03a22'],'nose'],
 ['t02','ウィリアムテル','W-14',1.07,.985,1.012,.86,'e02','semi','G',['#1c3fa8','#f7d21e','#ffffff'],'side'],
 ['t03','フェラーラ','F-42',1.02,1.00,1.002,.82,'e03','semi7','G',['#d3141c','#d3141c','#111111'],'plain'],
 ['t04','ベネトゥーン','B-91',1.02,1.00,1.002,.88,'e05','man','P',['#f8d51c','#12a05a','#2b5fc4'],'side'],
 ['t05','ジョーダヌ','J-1',1.02,.98,1.0,.86,'e05','man','G',['#0d8a50','#1767b8','#ffffff'],'rear'],
 ['t06','ティラル','T-20',.99,1.00,.998,.84,'e04','man','P',['#f4f4f4','#16181c','#d3141c'],'rear'],
 ['t07','ミナルデ','N-91',.965,1.01,.994,.80,'e03','man','G',['#16181c','#f8d51c','#ffffff'],'stripe'],
 ['t08','ダラーロ','D-91',.975,1.01,.994,.82,'e07','man','P',['#d3141c','#ffffff','#d3141c'],'stripe'],
 ['t09','ロータン','L-102',.95,1.02,.992,.82,'e12','man','G',['#f4f4f4','#0f6b43','#f8d51c'],'side'],
 ['t10','ブラハム','H-60',.965,1.01,.994,.78,'e08','man','P',['#f4f4f4','#1b2f78','#1b2f78'],'rear'],
 ['t11','レイトウハウス','R-11',1.0,.99,.993,.78,'e06','man','G',['#35c9c3','#35c9c3','#1b2f78'],'plain'],
 ['t12','ローリ','O-91',.95,1.01,.992,.80,'e11','man','G',['#f4f4f4','#1f6fc0','#d3141c'],'side'],
 ['t13','リジュ','G-35',.93,1.02,.988,.82,'e09','man','G',['#2464c8','#ffffff','#2464c8'],'stripe'],
 ['t14','フットワーカー','K-12',.92,1.03,.986,.76,'e11','man','G',['#f4f4f4','#d3141c','#1b2f78'],'stripe'],
 ['t15','ランポ','P-29',.90,1.03,.985,.76,'e09','man','G',['#14286e','#ffffff','#d3141c'],'stripe'],
 ['t16','フォンデメタル','Q-1',.935,1.02,.988,.76,'e11','man','G',['#c8202a','#16181c','#f4f4f4'],'rear'],
 ['t17','AGZ','Z-25',.88,1.04,.982,.74,'e11','man','G',['#1f58b0','#ffffff','#d3141c'],'nose'],
 ['t18','コロニー','C-4',.85,1.05,.978,.72,'e11','man','G',['#f8d51c','#ffffff','#16181c'],'nose']
].map(a=>({id:a[0],team:a[1],n:a[2],cl:a[3],cd:a[4],mech:a[5],rel:a[6],en:a[7],gb:a[8],mk:a[9],col:a[10],pat:a[11]}));
const GBX=[{id:'man',n:'6速マニュアル',g:6,t:.20,kg:0,rel:1,d:'変速は遅いが丈夫'},
 {id:'semi',n:'6速セミオートマ',g:6,t:.07,kg:6,rel:.86,d:'変速が速い。やや壊れやすい'},
 {id:'semi7',n:'7速セミオートマ',g:7,t:.07,kg:10,rel:.8,d:'ギアが1枚多く、つながりが良い。重くて壊れやすい'}];
// グリップ, 寿命km, 名前, 色
const TYR={G:{n:'グッドイーヤ',c:[['A',.965,430,'硬い・長持ち'],['B',.982,290,'やや硬い'],['C',1.0,180,'やや軟らかい'],['D',1.016,105,'軟らかい'],['雨',.88,60,'雨用']]},
 P:{n:'ピレロ',c:[['H',.960,400,'硬い・長持ち'],['M',.985,230,'中間'],['S',1.008,120,'軟らかい'],['Q',1.045,22,'予選用。数周だけ速い'],['雨',.89,60,'雨用']]}};
const DRV={SEN:['A.セノ',1,1,'#f8d51c'],BER:['G.ベルゲー',2,.993,'#1b2f78'],NAK:['中鳥サトロ',3,.978,'#ffffff'],MOD:['S.モデラ',4,.986,'#f03a22'],MAN:['N.マンゼル',5,.998,'#1b2f78'],PAT:['R.パトローゼ',6,.994,'#2b5fc4'],BRU:['M.ブランコル',7,.984,'#d3141c'],BLU:['M.ブランデー',8,.98,'#1f6fc0'],ALB:['M.アルボレロ',9,.982,'#f8d51c'],CAF:['A.カフェ',10,.979,'#d3141c'],JOH:['S.ヨハンセル',10,.978,'#2b5fc4'],HAK:['M.ハッキリネン',11,.987,'#2b5fc4'],BAI:['J.ベイビー',12,.974,'#0f6b43'],HER:['J.ハーバード',12,.985,'#12a05a'],BAR:['M.バーテルマン',12,.970,'#ffffff'],GRO:['O.グルメール',14,.975,'#1f6fc0'],GUG:['M.グーゲルミン',15,.981,'#f8d51c'],CAP:['I.カペラ',16,.984,'#35c9c3'],WEN:['K.ヴェンドラー',16,.982,'#d3141c'],TAR:['G.タルキーノ',17,.978,'#ffffff'],BAZ:['F.バルバロッサ',18,.968,'#f03a22'],MOR:['R.モロノ',19,.985,'#12a05a'],PIQ:['N.ピッケ',20,.991,'#d3141c'],MSC:['M.シューマッケ',19,.995,'#2b5fc4'],PIR:['E.ピーロ',21,.978,'#ffffff'],LEH:['JJ.レット',22,.983,'#2b5fc4'],MAR:['P.マルチーニ',23,.985,'#2b5fc4'],MOB:['G.モルビデオ',24,.982,'#d3141c'],BOU:['T.ブーチェン',25,.984,'#1b2f78'],COM:['E.コマース',26,.977,'#2b5fc4'],PRO:['A.ブロスト',27,.996,'#2b5fc4'],ALE:['J.アレンジ',28,.992,'#ffffff'],BRN:['E.ベルナルド',29,.979,'#1f6fc0'],SUZ:['鈴本アグロ',30,.981,'#d3141c'],CHA:['P.シャベル',31,.962,'#d3141c'],HAT:['羽鳥ナオ',31,.962,'#ffffff'],GAC:['B.ガチョー',32,.984,'#1b2f78'],CES:['A.デ・チェザーレ',33,.985,'#d3141c'],ZAN:['A.ザナルド',32,.984,'#d3141c'],LAR:['N.ラリーノ',34,.978,'#f03a22'],POE:['E.ヴァン・デ・ポーロ',35,.974,'#f8d51c']};
/* 第r戦の参加ドライバー（1991年の交代を反映） */
function lineup(r){
 const L=[['SEN','t01',1],['BER','t01',2],['NAK','t06',3],['MOD','t06',4],['MAN','t02',5],['PAT','t02',6],['BRU','t10',7],['BLU','t10',8],['ALB','t14',9],[r>=5&&r<=8?'JOH':'CAF','t14',10],['HAK','t09',11],[r<=4?'BAI':[5,6,7,8,11,13,15,16].includes(r)?'HER':'BAR','t09',12],[r<=13?'GRO':'TAR','t16',14],['GUG','t11',15],[r<=14?'CAP':'WEN','t11',16],[r<=11?'MOR':'MSC','t04',19],['PIQ','t04',20],['PIR','t08',21],['LEH','t08',22],['MAR','t07',23],[r<=15?'MOB':'MOR','t07',24],['BOU','t13',25],['COM','t13',26],[r<=15?'PRO':'MOB','t03',27],['ALE','t03',28],[r<=15?'BRN':'GAC','t12',29],['SUZ','t12',30],[r<=10?'GAC':r==11?'MSC':r<=13?'MOR':'ZAN','t05',32],['CES','t05',33],['LAR','t15',34],['POE','t15',35]];
 if(r<=14)L.push([r<=13?'TAR':'GRO','t17',17],[r<=2?'JOH':'BAZ','t17',18]);
 if(r<=13)L.push(['CHA','t18',31]);else if(r>=15)L.push(['HAT','t18',31]);
 return L.map(a=>({d:a[0],ch:a[1],no:a[2]}));
}
const CIR=[
 // id 名前 GP 距離 周回 PP PP保持者 荒れ 気温 路面攻撃性 種類 G(校正値) 1991ウェット
 ['phoenix','フェニックス','アメリカGP',3721,81,81.434,'A.セノ',.8,24,.9,'city'],
 ['interlagos','インテルラゴス','ブラジルGP',4325,71,76.392,'A.セノ',.8,27,1.1,'park',0,1],
 ['imola','イモラ','サンマリノGP',5040,61,81.877,'A.セノ',.35,15,1.0,'park',0,1],
 ['monaco','モンテカルロ','モナコGP',3328,78,80.344,'A.セノ',.7,20,.7,'sea'],
 ['montreal','モントリオール','カナダGP',4430,69,79.837,'R.パトローゼ',.5,24,.9,'park'],
 ['mexico','メキシコシティ','メキシコGP',4421,67,76.696,'R.パトローゼ',.95,23,1.1,'park'],
 ['magnycours','マニクール','フランスGP',4271,72,74.559,'R.パトローゼ',.15,24,1.0,'park'],
 ['silverstone','シルバーストン','イギリスGP',5226,59,80.939,'N.マンゼル',.3,20,1.15,'park'],
 ['hockenheim','ホッケンハイム','ドイツGP',6802,45,97.087,'N.マンゼル',.3,27,.95,'forest'],
 ['hungaroring','ハンガロリンク','ハンガリーGP',3968,77,76.147,'A.セノ',.45,28,1.05,'park'],
 ['spa','スパ・フランコルシャン','ベルギーGP',6940,44,107.811,'A.セノ',.35,22,1.05,'forest'],
 ['monza','モンツァ','イタリアGP',5800,53,81.114,'A.セノ',.35,26,.9,'forest'],
 ['estoril','エストリル','ポルトガルGP',4350,71,73.001,'R.パトローゼ',.6,25,1.1,'park'],
 ['catalunya','カタロニア','スペインGP',4747,65,78.751,'G.ベルゲー',.2,20,1.2,'park'],
 ['suzuka','鈴鹿','日本GP',5864,53,94.700,'G.ベルゲー',.3,21,1.1,'park'],
 ['adelaide','アデレード','オーストラリアGP',3780,81,74.041,'A.セノ',.55,20,.9,'city',0,1]
].map((a,i)=>({id:a[0],n:a[1],gp:a[2],len:a[3],laps:a[4],pole:a[5],by:a[6],bump:a[7],amb:a[8],abr:a[9],kind:a[10],wet91:a[12]||0,rd:i+1}));
/* 実際の平均道幅(m)。TUMFTM racetrack-database の衛星写真による測定値と、サーキットの公表値から。
   imola・monaco・phoenix・adelaide は公表値が見つからず推定、magnycours は公表の最小10.4〜最大18mからの推定 */
const WID={phoenix:11,interlagos:11.9,imola:11,monaco:9,montreal:9.7,mexico:12.2,magnycours:12,silverstone:13.8,hockenheim:12.6,hungaroring:10,spa:9.8,monza:9.4,estoril:12.8,catalunya:11.2,suzuka:9.8,adelaide:11};
/* 車は見やすいように実寸(全幅2.15m)より大きく、幅3.88mで描く。道幅も同じ倍率にして、車と道の比率を実際に合わせる */
const CARK=1.8;
const CALG={phoenix: 0.925, interlagos: 0.955, imola: 0.909, monaco: 0.755, montreal: 0.842, mexico: 0.847, magnycours: 1.003, silverstone: 0.938, hockenheim: 0.816, hungaroring: 0.953, spa: 0.999, monza: 1.03, estoril: 1.041, catalunya: 1.003, suzuka: 1.036, adelaide: 0.863};
const by=(A,id)=>A.find(a=>a.id===id)||A[0];
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,G0=9.81,RW=.33;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* 初期版で保存されたデータの番号を今の番号に読み替える */
const OLDID={19956:'e01',59623:'e02',50548:'e03',19894:'e04',10049:'e05',23625:'e06',10038:'e07',60442:'e08',57484:'e09',16871:'e10',45829:'e11',9976:'e12',59582:'t01',60027:'t02',35122:'t03',8775:'t04',33724:'t05',10483:'t06',50844:'t07',51722:'t08',7551:'t09',46760:'t10',57707:'t11',46912:'t12',59668:'t13',16449:'t14',41804:'t15',55097:'t16',42978:'t17',21671:'t18'};
const nid=s=>{if(typeof s!='string'||/^[et]\d\d$/.test(s))return s;let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%65521;return OLDID[h]||s};
/* ===== コース ===== */
const TC={};
function track(id){
 if(TC[id])return TC[id];
 const c=by(CIR,id),d=PATHS[id].split(' ').map(Number);let x=0,y=0,P=[];
 for(let i=0;i<d.length;i+=2){x+=d[i];y+=d[i+1];P.push([x/2,y/2])}
 const res=(P,N)=>{let L=0;const cu=[0],n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];cu.push(L+=Math.hypot(a[0]-b[0],a[1]-b[1]))}const q=[];let j=0;for(let i=0;i<N;i++){const t=L*i/N;while(cu[j+1]<t)j++;const a=P[j],b=P[(j+1)%n],f=(t-cu[j])/(cu[j+1]-cu[j]||1);q.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}return[q,L]};
 const N=Math.round(c.len/4);let[Q]=res(P,N);
 for(let k=0;k<7;k++)Q=Q.map((p,i)=>{const a=Q[(i+N-1)%N],b=Q[(i+1)%N],e=Q[(i+N-2)%N],f=Q[(i+2)%N];return[(e[0]+f[0]+4*(a[0]+b[0])+6*p[0])/16,(e[1]+f[1]+4*(a[1]+b[1])+6*p[1])/16]});
 let L;[Q,L]=res(Q,N);const s=c.len/L;Q=Q.map(p=>[p[0]*s,p[1]*s]);[Q,L]=res(Q,N);
 // 道幅の半分。急カーブと、隣り合う区間は、道が重ならないように中心線をゆるめる
 const hw=WID[id]/2*CARK;
 const near=[];if(c.kind=='sea')for(let i=0;i<N;i++)for(let j=i+15;j<N;j++)if(Math.min(j-i,N-j+i)>=15&&Math.hypot(Q[i][0]-Q[j][0],Q[i][1]-Q[j][1])<hw*2+16)near.push([i,j]);
 for(let q=0;q<400;q++){let ch=0;const M=new Float32Array(N);for(let i=0;i<N;i++){const a=Q[(i+N-1)%N],p=Q[i],b=Q[(i+1)%N],u=p[0]-a[0],v=p[1]-a[1],w=b[0]-p[0],z=b[1]-p[1],l=Math.hypot(u,v)*Math.hypot(w,z);if(Math.abs(u*z-v*w)/l/(L/N)>1/(hw+1.5)){ch=1;for(let g=-4;g<=4;g++)M[(i+g+N)%N]=1}}
  if(c.kind=='sea'){const D=hw*2+4,F=Q.map(()=>[0,0]);for(const[i,j]of near){const u=Q[i][0]-Q[j][0],v=Q[i][1]-Q[j][1],d=Math.hypot(u,v);if(d<D){ch=1;const f=(D-d)*.06/d;F[i][0]+=u*f;F[i][1]+=v*f;F[j][0]-=u*f;F[j][1]-=v*f;for(let g=-5;g<=5;g++)M[(i+g+N)%N]=M[(j+g+N)%N]=1}}Q=Q.map((p,i)=>[p[0]+clamp(F[i][0],-.4,.4),p[1]+clamp(F[i][1],-.4,.4)])}
  if(!ch)break;Q=Q.map((p,i)=>{if(!M[i])return p;const a=Q[(i+N-1)%N],b=Q[(i+1)%N];return[p[0]*.6+(a[0]+b[0])*.2,p[1]*.6+(a[1]+b[1])*.2]})}
 [Q,L]=res(Q,N);{const s=c.len/L;Q=Q.map(p=>[p[0]*s,p[1]*s]);L=c.len}
 const T={id,c,N,L,ds:L/N,X:new Float32Array(N),Y:new Float32Array(N),tx:new Float32Array(N),ty:new Float32Array(N),k:new Float32Array(N),hw};
 for(let i=0;i<N;i++){T.X[i]=Q[i][0];T.Y[i]=Q[i][1]}
 for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N;let u=T.X[b]-T.X[a],v=T.Y[b]-T.Y[a];const m=Math.hypot(u,v);T.tx[i]=u/m;T.ty[i]=v/m}
 for(let i=0;i<N;i++){const a=(i+N-1)%N,b=(i+1)%N;T.k[i]=Math.asin(clamp(T.tx[a]*T.ty[b]-T.ty[a]*T.tx[b],-1,1))/(2*T.ds)}
 // 高さ T.z(m) と勾配 T.g（上りが正）
 {let q=0;const v=HGT[id].split(' ').map(x=>(q+=+x)/10),M=v.length;T.z=new Float32Array(N);T.g=new Float32Array(N);for(let i=0;i<N;i++){const f=i/N*M,j=Math.floor(f),t=f-j,a=v[(j+M-1)%M],b=v[j%M],c=v[(j+1)%M],d=v[(j+2)%M];T.z[i]=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))}for(let k=0;k<3;k++){const b=T.z.slice();for(let i=0;i<N;i++)T.z[i]=(b[(i+N-1)%N]+2*b[i]+b[(i+1)%N])/4}for(let i=0;i<N;i++)T.g[i]=(T.z[(i+2)%N]-T.z[(i+N-2)%N])/(4*T.ds)}
 // 左右の余白（壁の位置）。0:左 1:右
 const street=c.kind=='sea'||c.kind=='city',run=street?2.6:26;T.street=street;T.lim=[new Float32Array(N),new Float32Array(N)];T.clr=[new Float32Array(N),new Float32Array(N)];
 for(let i=0;i<N;i++)for(let sd=0;sd<2;sd++){const nx=-T.ty[i]*(sd?1:-1),ny=T.tx[i]*(sd?1:-1);let m=90;
  for(let j=0;j<N;j+=2){let g=Math.abs(i-j);g=Math.min(g,N-g);if(g*T.ds<60)continue;const u=T.X[j]-T.X[i],v=T.Y[j]-T.Y[i],al=u*nx+v*ny;if(al<=0||al>m)continue;const la=Math.abs(u*ny-v*nx);if(la<8)m=al}
  T.clr[sd][i]=m;T.lim[sd][i]=Math.max(T.hw+1.6,Math.min(T.hw+run,m/2-1))}
 // 立体交差（鈴鹿）
 T.cross=null;for(let i=0;i<N&&!T.cross;i++)for(let j=i+60;j<N-20;j++)if(Math.hypot(T.X[i]-T.X[j],T.Y[i]-T.Y[j])<3){T.cross=[i,j];break}
 if(T.cross)for(const q of T.cross)for(let g=-9;g<=9;g++)for(let sd=0;sd<2;sd++)T.lim[sd][(q+g+N)%N]=T.hw+1.8;
 for(let sd=0;sd<2;sd++){let a=T.lim[sd];for(let k=0;k<4;k++){const b=a.slice();for(let i=0;i<N;i++)b[i]=Math.min(a[i],(a[(i+N-1)%N]+a[(i+1)%N]+a[i])/3);a=b}T.lim[sd]=a}
 // ピットレーン
 const r0=-Math.round(240/T.ds),r1=Math.round(190/T.ds);let mc=[90,90];for(let sd=0;sd<2;sd++)for(let i=r0;i<=r1;i++)mc[sd]=Math.min(mc[sd],T.clr[sd][(i+N)%N]);
 T.pit={sd:mc[1]>=mc[0]?1:0,a:-240,b:190,clr:Math.max(...mc)};
 for(let i=r0;i<=r1;i++)T.lim[T.pit.sd][(i+N)%N]=T.hw+2.2;
 raceLine(T);corners(T);
 T.G=CALG[id]||1;return TC[id]=T;
}
const zAt=(T,s)=>{const f=((s%T.L+T.L)%T.L)/T.ds,i=Math.floor(f)%T.N;return lerp(T.z[i],T.z[(i+1)%T.N],f-Math.floor(f))};
function raceLine(T){// K1999法による走行ライン
 const N=T.N,m=T.hw*.58,/* 端まで使わず、両側に抜く余地を残す */o=new Float32Array(N),px=new Float32Array(N),py=new Float32Array(N);
 const up=i=>{px[i]=T.X[i]-T.ty[i]*o[i];py[i]=T.Y[i]+T.tx[i]*o[i]};for(let i=0;i<N;i++)up(i);
 const cv=(a,x,y,b)=>{const x1=px[b]-x,y1=py[b]-y,x2=px[a]-x,y2=py[a]-y,x3=px[b]-px[a],y3=py[b]-py[a];return 2*(x1*y2-x2*y1)/(Math.sqrt((x1*x1+y1*y1)*(x2*x2+y2*y2)*(x3*x3+y3*y3))||1e-6)};
 const adj=(a,i,b,t)=>{const old=o[i],nx=-T.ty[i],ny=T.tx[i],dx=px[b]-px[a],dy=py[b]-py[a],den=dy*nx-dx*ny;if(Math.abs(den)<1e-6)return;
  o[i]=clamp((-dy*(T.X[i]-px[a])+dx*(T.Y[i]-py[a]))/den,-m*1.2,m*1.2);up(i);const e=.01,r=cv(a,px[i]+nx*e,py[i]+ny*e,b);if(Math.abs(r)>1e-9){let v=o[i]+e/r*t;o[i]=clamp(v,-m,m)}else o[i]=old;up(i)};
 for(let st=64;st>=1;st>>=1){for(let it=Math.round(60*Math.sqrt(st));it--;){let n=Math.floor(N/st)*st;let pp=n-2*st,p=n-st;for(let i=0;i<n;i+=st){const nx=(i+st)%n,nn=(i+2*st)%n;const r0=cv(pp,px[p],py[p],i),r1=cv(i,px[nx],py[nx],nn);const l0=Math.hypot(px[i]-px[p],py[i]-py[p]),l1=Math.hypot(px[i]-px[nx],py[i]-py[nx]);adj(p,i,nx,(l1*r0+l0*r1)/(l0+l1));pp=p;p=i}}
  if(st>1){for(let i=0;i<N;i+=st){const b=i+st<N?i+st:0,e=i+st<N?st:N-i;for(let j=1;j<e;j++){o[i+j]=lerp(o[i],o[b],j/e);up(i+j)}}}}
 for(let q=0;q<6;q++){const b=o.slice();for(let i=0;i<N;i++)o[i]=(b[(i+N-1)%N]+2*b[i]+b[(i+1)%N])/4}for(let i=0;i<N;i++)up(i);
 const k=new Float32Array(N),l=new Float32Array(N);for(let i=0;i<N;i++){const a=(i+N-2)%N,b=(i+2)%N;k[i]=-cv(a,px[i],py[i],b);l[i]=Math.hypot(px[(i+1)%N]-px[i],py[(i+1)%N]-py[i])}
 for(let q=0;q<3;q++){const b=k.slice();for(let i=0;i<N;i++)k[i]=(b[(i+N-1)%N]+2*b[i]+b[(i+1)%N])/4}
 T.o=o;T.lk=k;T.ll=l;T.lx=px;T.ly=py;
}
function corners(T){const C=[];let i=0;const N=T.N;while(i<N){if(Math.abs(T.k[i])>.006){const s=Math.sign(T.k[i]);let j=i,a=0,mk=0;while(j<N&&T.k[j]*s>.004){a+=T.k[j]*T.ds;mk=Math.max(mk,T.k[j]*s);j++}if(Math.abs(a)>.3)C.push({i,j,s,a:Math.abs(a),k:mk});i=j+1}else i++}T.cor=C}
/* ===== マシン ===== */
const VMAX=115,FC=1.02e-4;/* 燃料消費の係数 */
function stockSetup(chid){const h=by(CHS,chid);return{v:2,name:h.team,ch:chid,en:h.en,gb:h.gb,tune:0,rev:by(ENG,h.en).pk+300,mix:0,rad:5,ra:[],fin:4,sh:by(ENG,h.en).pk+200,bf:24,bb:58,disc:'c',eb:5,sH:5,sL:5,wf:10,wr:10,su:11,ri:28,mk:h.mk,ty:[2,2,2,2],fuel:60,col:h.col.slice(),pat:h.pat}}
function spread(su,v1,vt){const n=by(GBX,su.gb).g;su.fin=4;su.ra=[];for(let i=0;i<n;i++){const f=Math.pow(i/(n-1),.86),v=v1+(vt-v1)*f;su.ra.push(+clamp(su.sh/60*2*Math.PI*RW/(v/3.6*su.fin),.7,4.5).toFixed(2))}}
const gearV=(su,i,rpm)=>rpm/60*2*Math.PI*RW/(su.ra[i]*su.fin);
function power(su,rpm){const e=by(ENG,su.en),pk=e.pk*(1+.012*su.tune),x=rpm/pk,n=e.nar*(1+.11*su.tune);let f=x<=1?1-n*Math.pow(1-x,1.7):1-9*(x-1)*(x-1);f=Math.max(f,.42*Math.min(x,1));if(rpm>su.rev)f=0;return e.hp*745.7*(1+.007*su.tune)*(1+.006*su.mix-(su.mix<0?.003*su.mix*su.mix:0))*f}
const freshCond=()=>({ty:[0,0,0,0],wing:1,sus:1,eng:1,gbx:1,brk:1,rad:1,temp:85,fuel:60});
function compile(su,T,co,wet){
 co=co||{...freshCond(),fuel:su.fuel};wet=wet||0;const e=by(ENG,su.en),h=by(CHS,su.ch),g=by(GBX,su.gb),b=T.c.bump,C=TYR[su.mk].c;
 const m=580+Math.max(0,e.kg-140)+g.kg+co.fuel*.74;
 const minR=14+13*b+(20-su.su)*.35,bot=Math.max(0,minR-su.ri),idl=15-9*b,mech=h.mech*(1-.00045*(su.su-idl)**2-.006*Math.min(bot,10))*(.7+.3*co.sus)*T.G;
 const aero=h.cl*(1+.004*(su.su-10))*(1+(30-su.ri)*.005)*(1-.012*Math.min(bot,8)),wg=.35+.65*co.wing;
 const dw=w=>w*(1-.018*w),clF=(.92+dw(su.wf)*.048*wg)*aero,clR=(1.28+dw(su.wr)*.066)*aero;
 const cd=(.79+su.wr*.036+su.wf*.011+su.rad*.010)*h.cd+(1-co.wing)*.05;
 const mu=su.ty.map((t,i)=>{const w=co.ty[i],rain=t==4,base=C[t][1];let f=base*(rain?lerp(1,.90,wet):1-.37*Math.pow(wet,.75));f*=1-.09*w-(w>.7?(w-.7)*.55:0);if(w>=1)f*=.62;return 1.62*f*mech});
 const dirt=(a,b)=>[a*.3+b*.7,a*.7+b*.3];// [左旋回時, 右旋回時]：外側が7割
 const mF=dirt(mu[0],mu[1]),mR=dirt(mu[2],mu[3]);
 const pf=(.55+.45*co.eng);const F=new Float32Array(VMAX+2),GR=new Uint8Array(VMAX+2),RP=new Float32Array(VMAX+2);const n=su.ra.length;
 for(let v=0;v<=VMAX+1;v++){let i=0,r;for(;;i++){r=v/RW/2/Math.PI*60*su.ra[i]*su.fin;if(r<=su.sh||i==n-1)break}const rr=Math.max(r,6200);RP[v]=rr;GR[v]=i;F[v]=power(su,rr)*pf*.92/(rr/60*2*Math.PI*RW/(su.ra[i]*su.fin))}
 const bm=(su.disc=='c'?1:.86)*(.55+.45*co.brk)*su.bf*1.75,be=1-Math.abs(su.bb-58)*.013;
 return{su,m,clF,clR,cd,mF,mR,F,GR,RP,bm,be,sh:g.t,bot,minR,e,h,g,
  lat(v,sg){const q=.6*v*v,i=sg>0?1:0,a=this.mF[i]*(.42*m*G0+q*clF)/(.42*m),b=this.mR[i]*(.58*m*G0+q*clR)/(.58*m);return[Math.min(a,b)*.72+Math.max(Math.min(a,b),Math.min(Math.max(a,b),Math.min(a,b)*1.25))*.28,a,b]},
  trac(v){return(this.mR[0]+this.mR[1])/2*(.62*m*G0+.6*v*v*clR)/m*.95},
  brk(v){return Math.min(bm*(su.bf>26?1:1),((this.mF[0]+this.mF[1]+this.mR[0]+this.mR[1])/4)*(m*G0+.6*v*v*(clF+clR))/m*be*.95)},
  drag(v){return(.6*v*v*cd+.012*m*G0)/m},
  force(v){const i=clamp(v|0,0,VMAX),f=v-i;return F[i]+(F[i+1]-F[i])*Math.min(f,1)}}
}
/* 1周シミュレーション */
function sim(c,T,full){
 const N=T.N,V=new Float32Array(N);let top=0;const mr=c.su.ra.length;
 const vl=c.su.rev/60*2*Math.PI*RW/(c.su.ra[mr-1]*c.su.fin);
 for(let i=0;i<N;i++){const k=Math.abs(T.lk[i]);if(k<.0008){V[i]=VMAX;continue}let v=60;for(let q=0;q<7;q++)v=Math.min(VMAX,(v+Math.sqrt(c.lat(v,T.lk[i])[0]/k))/2);V[i]=v}
 const el=(v,i)=>{const u=v*v*Math.abs(T.lk[i])/c.lat(v,T.lk[i])[0];return Math.sqrt(Math.max(.02,1-Math.min(1,u*u)))};
 for(let p=0;p<2;p++)for(let i=N-1;i>=0;i--){const j=(i+1)%N,v=V[j],a=c.brk(v)*el(v,j)+c.drag(v)+G0*T.g[i],w=Math.sqrt(v*v+2*a*T.ll[i]);if(w<V[i])V[i]=w}
 let ft=0,fu=0,t=0,g=-1,gv=0,sl=0;
 for(let p=0;p<2;p++){t=0;ft=0;fu=0;top=0;for(let i=0;i<N;i++){const j=(i+1)%N,v=V[i],dt=T.ll[i]/Math.max(v,3);const gg=c.GR[Math.min(VMAX,v|0)];if(gg>g){if(g>=0&&v>gv+.5)sl=c.sh;g=gg;gv=v}else if(gg<g&&v<gv-5){g=gg;gv=v}let F=c.force(v)/c.m,tr=c.trac(v)*el(v,i);let a=Math.min(F,tr);if(sl>0){a*=Math.max(0,1-sl/dt);sl-=dt}let w=Math.sqrt(Math.max(9,v*v+2*(a-c.drag(v)-G0*T.g[i])*T.ll[i]));if(v>=vl)w=Math.min(w,vl);if(w<V[j]){V[j]=w;ft+=dt;fu+=F>0?Math.min(1,a/F)*dt:0}else if(F>0){const n=(V[j]*V[j]-v*v)/(2*T.ll[i])+c.drag(v)+G0*T.g[i];if(n>0)fu+=Math.min(1,n/F)*dt}t+=T.ll[i]/((V[j]+v)/2);if(v>top)top=v}}
 const fuel=fu*c.e.hp*.7457*FC*c.e.th*(1+.025*c.su.mix);
 return{t,top,V,fuel,ft:ft/t}
}
const gearTop=(su,T,w)=>{let vt=325,s={...su,wf:w,wr:w};for(let k=0;k<3;k++){spread(s,T.street?98:108,vt);const r=sim(compile(s,T,{...freshCond(),fuel:su.fuel}),T);vt=lerp(vt,Math.min(352,r.top*3.6+4),.9)}spread(s,T.street?98:108,vt);return s};
function autoSetup(su,T,o){o=o||{};let s={...su,ty:su.ty.slice()};const e=by(ENG,s.en),b=T.c.bump;
 if(!o.gearOnly){s.su=Math.round(15-9*b);s.ri=Math.ceil(14+13*b+(20-s.su)*.35);s.tune=0;s.mix=0;s.rev=e.pk+300;s.sh=e.pk+200;s.rad=clamp(Math.round(4+(T.c.amb-20)*.2+(e.heat-1)*20),2,9);s.bf=24;s.bb=58;
  let a=0,b2=20,best=null;const f=w=>{const q=gearTop(s,T,w);q.t=sim(compile(q,T,{...freshCond(),fuel:s.fuel}),T).t;if(!best||q.t<best.t)best=q;return q.t};for(const w of[2,8,14,20])f(w);const c=best.wr;for(const w of[c-3,c-1.5,c+1.5,c+3])if(w>=0&&w<=20)f(Math.round(w));s=best;
  for(const d of[-2,-1,1,2]){const q={...s,wf:clamp(s.wf+d,0,20)};q.t=sim(compile(q,T,{...freshCond(),fuel:s.fuel}),T).t;if(q.t<s.t)s=q}delete s.t;return s}
 const q=gearTop(s,T,s.wr);s.ra=q.ra;s.fin=q.fin;return s}
if(typeof module!='undefined')module.exports={ENG,CHS,CIR,GBX,TYR,DRV,CALG,track,sim,compile,stockSetup,autoSetup,lineup,freshCond,by,TC,gearV};
