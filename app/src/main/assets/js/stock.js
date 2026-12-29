/* ── v316 주식 투자 (모의투자) 탭 ──
   상점 탭: [공식 상점 | 자유시장 | 주식 투자 | 미션]

   컴포넌트
   #cfStk
     .st-sum    내 투자 현황 (보유 자산 = 예수금 + 평가 금액 · 평가 손익 · 예수금 = 내 코인)
     .st-q      종목 검색
     .st-list   종목 줄 [표시 칸 | 이름 · 코드 | 현재가 · 등락률 | 미니 차트 | 보기]
     .st-note   「실제 현금이 아닌 코인 모의투자」 · 시세 업데이트 시각
     .st-mine   [보유 종목 | 거래 내역]
   #stOv       종목 상세 (현재가 · 거래량/고가/저가 · 1일/1주/1달/1년 · 캔들/선 차트 · 시세 정보 · 거래하기 · 내 보유)

   차트: stSvg(series, 'candle'|'line') → SVG 문자열 (가격 칸 + 아래 거래량 막대 · 오른쪽 가격 눈금 · 아래 시각)

   시세 연동
   · GitHub Actions가 15분마다 야후 파이낸스에서 받아 stock-data 가지의 stocks.json 으로 올려 둬요
   · 앱은 raw.githubusercontent.com 주소를 5분마다 읽고, 마지막 값을 localStorage에 남겨 둬요 (장이 끝나면 마지막 종가 그대로)
   · 시세를 한 번도 못 받았으면 탭이 보이지 않아요

   환산: 1코인 = 1원 (주가 그대로) · 미국 주식은 원/달러 환율로 원화로 바꾼 뒤 환산 · 0.01주 단위까지
   매수 = 금액을 올림해서 코인 차감 · 매도 = 금액을 내림해서 코인 받기 · 수수료 0
   하루 거래 20번까지 · 남의 홈피 구경 중엔 거래 막기 · 부모님 모드에서는 탭 숨김

   stockPortfolio (localStorage 'fridge-chef-stock', 0.5초 디바운스)
   = { v:1, hold:{ [sym]:{qty, avg} }, hist:[{id, t, sym, side:'buy'|'sell', qty, px, won, coins}], day:{d, n}, fav:[sym] } */
(function(){
let ST_URL='https://raw.githubusercontent.com/hooparkhoo-wq/naengtul_drrk/stock-data/stocks.json';
let ST_BASE='https://raw.githubusercontent.com/hooparkhoo-wq/naengtul_drrk/stock-data/';let DIR=null,QQ=null,QQ_AT=0,DIR_BUSY=null,QQ_BUSY=null;const EXT={},CHK={};
const SD_K='fridge-chef-stockdata',SP_K='fridge-chef-stock',ST_WON=1,ST_DAY_MAX=20;/* v324: 1코인 = 1원 (주가 그대로) */
let SD=null,SP=null,SP_T=0,ST_SEL='',ST_PER='m1',ST_TYPE='candle',ST_QTY=1,ST_Q='',ST_TAB='hold',ST_BUSY=false,ST_POLL=0;
const vis=()=>typeof VISIT!=='undefined'&&!!VISIT;
const big=()=>typeof coBig==='function'&&coBig();
try{Object.assign(PXM,{chartUp:['............','.........KKK','..........KK','.........K.K','....K...K...','...K.K.K....','..K...K.....','.K..........','K...........','............','KKKKKKKKKKKK','............'],
  star:['.....KK.....','.....KK.....','....KKKK....','KKKKKKKKKKKK','.KKKKKKKKKK.','..KKKKKKKK..','...KKKKKK...','..KKKKKKKK..','..KKK..KKK..','.KK......KK.','.K........K.','............']})}catch(e){}
/* 데이터 */
/* v426 시세 묶음은 폰에 저장하지 않아요(저장 공간) */
async function sdLoad(force){try{const r=await fetch(ST_URL+'?t='+Math.floor(Date.now()/(force?1000:300000)),{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();
    if(j&&Array.isArray(j.list)&&j.list.length){SD=j;try{crInject()}catch(e){}stTabShow();if(typeof SHOP_T!=='undefined'&&SHOP_T==='stk')stPaint();if($('#stOv')&&$('#stOv').classList.contains('on'))stDetailPaint()}}catch(e){}}
function sp(){if(SP)return SP;try{const o=JSON.parse(localStorage.getItem(SP_K)||'null');SP=o&&typeof o==='object'?o:null}catch(e){}if(!SP)SP={v:2,hold:{},hist:[],day:{d:'',n:0},fav:[]};SP.hold=SP.hold||{};SP.hist=SP.hist||[];SP.day=SP.day||{d:'',n:0};SP.fav=SP.fav||[];return SP}
/* v324 단위 변경 정산: 예전(1코인=1,000원)에 산 주식은 그때 기준 가치로 코인을 돌려주고 비워요 */
function spMigrate(){const P=sp();if(P.v>=2)return;if(!SD){return}let back=0;for(const [k,h] of Object.entries(P.hold)){if(!h||!h.qty)continue;const x=SD.list.find(y=>y.sym===k);const won=x?(x.mkt==='US'?x.price*fx():x.price):h.avg*1000;back+=won/1000*h.qty}
  back=Math.floor(back);P.hold={};P.v=2;P.hist.unshift({id:'mig',t:Date.now(),sym:'-',side:'sell',qty:0,px:0,won:0,coins:back});if(back>0){try{coEarn(null,back,'모의투자 단위 변경 정산')}catch(e){}}spSave()}
function spSave(){clearTimeout(SP_T);SP_T=setTimeout(()=>{try{localStorage.setItem(SP_K,JSON.stringify(SP))}catch(e){}},500)}
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const DIR_IDX={},TL={};
async function tLoad(sym){if(TL[sym]&&Date.now()-TL[sym].at<3e5)return;try{const r=await fetch(ST_BASE+'t/'+encodeURIComponent(sym)+'.json?t='+Math.floor(Date.now()/3e5));if(r.ok){TL[sym]={d:await r.json(),at:Date.now()}}}catch(e){}}
async function dirLoad(){if(DIR)return DIR;if(DIR_BUSY)return DIR_BUSY;DIR_BUSY=(async()=>{try{const r=await fetch(ST_BASE+'dir.json?t='+Math.floor(Date.now()/36e5));if(r.ok){const j=await r.json();if(j&&Array.isArray(j.list)){DIR=j.list;DIR.forEach(e=>DIR_IDX[e[0]]=e)}}}catch(e){}DIR_BUSY=null;return DIR})();return DIR_BUSY}
async function qLoad(force){if(QQ&&!force&&Date.now()-QQ_AT<3e5)return QQ;if(QQ_BUSY)return QQ_BUSY;QQ_BUSY=(async()=>{try{const r=await fetch(ST_BASE+'q.json?t='+Math.floor(Date.now()/3e5));if(r.ok){const j=await r.json();if(j&&j.q){QQ=j;QQ_AT=Date.now();for(const k in EXT)delete EXT[k]}}}catch(e){}QQ_BUSY=null;return QQ})();return QQ_BUSY}
function mkX(e){const qq=QQ&&QQ.q[e[0]];if(!qq||qq[0]==null)return null;const [p,pc,hi,lo,vv]=qq;const x={sym:e[0],name:e[1],code:e[2],mkt:e[3],alias:'',ch:e[4],price:p,prev:pc,chg:pc?p-pc:0,chgPct:pc?(p-pc)/pc*100:0,vol:vv==null?null:vv,high:hi,low:lo,h52:null,l52:null,mt:QQ.ts,s:{},lite:true};
  const c=CHK[e[4]];if(c){const I=c.i&&c.i[e[0]],H=c.h&&c.h[e[0]];const ln=o=>o&&o.c&&o.c.length?{t:o.t,o:o.c,h:o.c,l:o.c,c:o.c,v:o.c.map(()=>0)}:null;
    x.s.d=ln(I);if(H){x.s.D=ln(H.D||H.m);x.s.W=ln(H.W||H.y);x.s.M=ln(H.M);const w=H.W||H.y;if(w&&w.c.length){const c=w.c.slice(-52);x.h52=Math.max(...c);x.l52=Math.min(...c)}}}
  return x}
const find=s=>{const t=SD&&SD.list.find(x=>x.sym===s);if(t)return t;if(EXT[s])return EXT[s];const e=DIR_IDX[s];if(!e||!QQ)return null;const x=mkX(e);if(x)EXT[s]=x;return x};
async function chkLoad(n){if(CHK[n]&&Date.now()-CHK[n].at<3e5)return;const g=async f=>{try{const r=await fetch(ST_BASE+f+'?t='+Math.floor(Date.now()/3e5));return r.ok?await r.json():null}catch(e){return null}};
  const [i,h]=await Promise.all([g(`i/${n}.json`),g(`h/${n}.json`)]);CHK[n]={i:i||{},h:h||{},at:Date.now()};for(const k in EXT)if(EXT[k].ch===n)delete EXT[k]}
const fx=()=>SD&&+SD.fx||1400;
/* v435 코인(원화 코인 시세 · 실시간) */
const isCR=x=>!!x&&x.mkt==='CR';
const crF=v=>{v=+v||0;const a=Math.abs(v);return a>=100?Math.round(v).toLocaleString('ko-KR'):v.toLocaleString('ko-KR',{maximumFractionDigits:a>=1?2:a>=0.01?4:a>=0.0001?6:8})};
const qF=(x,q)=>isCR(x)?`${(+q||0).toLocaleString('ko-KR',{maximumFractionDigits:8})}개`:`${fmtC(q)}주`;
const pF=(x,v)=>x&&x.mkt==='US'?(+v).toFixed(2):isCR(x)?crF(v):fmtV(v);
const crTick=p=>p>=2e6?1000:p>=1e6?500:p>=5e5?100:p>=1e5?50:p>=1e4?10:p>=1e3?1:p>=100?0.1:p>=10?0.01:p>=1?0.001:p>=0.1?0.0001:p>=0.01?0.00001:p>=0.001?0.000001:0.0000001;
const crRound=p=>{const t=crTick(p);return Math.max(t,Math.round(Math.round(p/t)*t*1e8)/1e8)};
const r8=v=>Math.floor((+v||0)*1e8+1e-6)/1e8;
const CR_FB=1.0005,CR_FS=0.9995,CR_MIN=5000;/* 수수료 0.05%(거래소처럼) · 최소 주문 5,000원 */
const coinPx=x=>x?(isCR(x)?(+x.price||0):Math.round((x.mkt==='US'?x.price*fx():x.price)/ST_WON)):0;
const wonOf=x=>x?(x.mkt==='US'?x.price*fx():x.price):0;
const fmtP=x=>isCR(x)?`${crF(x.price)}원`:x.mkt==='US'?`${(+x.price).toFixed(+x.price<10?4:2)}$`:`${Math.round(x.price).toLocaleString('ko-KR')}원`;
const fmtV=n=>n==null?'-':Math.round(+n||0).toLocaleString('ko-KR');
const fmtC=n=>{const v=Math.round(n*100)/100;return Math.abs(v)>=100?Math.round(v).toLocaleString('ko-KR'):v.toLocaleString('ko-KR',{maximumFractionDigits:2})};
const upCls=v=>v>0?'up':v<0?'dn':'';
const arrow=v=>v>0?'▲':v<0?'▼':'';
const TILE=['#e9eefc','#fdebf1','#e6f4ea','#fff3dc','#ece9fb','#e3f3f6','#fde9e1','#eef2dc','#f0e9fb'];
function tile(x){const i=[...x.sym].reduce((a,c)=>a+c.charCodeAt(0),0)%TILE.length;const t=isCR(x)?String(x.code).slice(0,4):x.mkt==='KR'?x.name.slice(0,1):x.sym.slice(0,4);return `<span class="st-tile${x.mkt!=='KR'?' is-us':''}" style="background:${TILE[i]}">${esc(t)}</span>`}
function spark(x){const S=x.s&&(x.s.d&&x.s.d.c.length>5?x.s.d:x.s.w);if(!S||S.c.length<2)return '';const c=S.c,mn=Math.min(...c),mx=Math.max(...c),W=64,H=22,k=mx-mn||1;
  const pts=c.map((v,i)=>`${(i/(c.length-1)*W).toFixed(1)},${(H-2-(v-mn)/k*(H-4)).toFixed(1)}`).join(' ');const col=x.chgPct>=0?'#e5484d':'#3b82f6';
  return `<svg class="st-spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="1.4" stroke-linejoin="round"/></svg>`}
/* 차트 */
const MA_SET=[[5,'#f59e0b'],[20,'#8b5cf6'],[60,'#10b981']];
function sma(c,n){const o=new Array(c.length).fill(null);let sum=0;for(let i=0;i<c.length;i++){sum+=c[i];if(i>=n)sum-=c[i-n];if(i>=n-1)o[i]=sum/n}return o}
function rsi(c,n=14){const o=new Array(c.length).fill(null);if(c.length<=n)return o;let g=0,l=0;for(let i=1;i<=n;i++){const d=c[i]-c[i-1];if(d>=0)g+=d;else l-=d}g/=n;l/=n;o[n]=l===0?100:100-100/(1+g/l);
  for(let i=n+1;i<c.length;i++){const d=c[i]-c[i-1];g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n;o[i]=l===0?100:100-100/(1+g/l)}return o}
function stInd(){const P=sp();P.ind=P.ind||{ma:true,vol:true,rsi:true};return P.ind}
function stSvg(S,type,x){if(!S||!S.c||S.c.length<2)return '<p class="st-nochart">차트 정보가 아직 없어요</p>';const ind=stInd();
  const n=S.c.length,hasV=S.v&&S.v.some(v=>v>0),showV=ind.vol&&hasV,showR=ind.rsi&&n>15;
  const W=340,PR=44,PT=14,PH=150,VH=showV?34:0,RH=showR?48:0,GAP=6,XB=14,H=PT+PH+(showV?GAP+VH:0)+(showR?GAP+RH:0)+XB,pw=W-PR;
  const mas=ind.ma?MA_SET.map(([k,c])=>[k,c,sma(S.c,k)]):[];
  let lo=Math.min(...S.l),hi=Math.max(...S.h);mas.forEach(([,,a])=>a.forEach(v=>{if(v!=null){lo=Math.min(lo,v);hi=Math.max(hi,v)}}));
  const pad=(hi-lo)*.06||hi*.01||1,mn=lo-pad,mx=hi+pad,X=i=>(i+.5)*pw/n,Y=v=>PT+(mx-v)/(mx-mn)*PH;
  const lab=v=>x&&x.mkt==='US'?v.toFixed(2):isCR(x)&&Math.abs(v)<1e4?crF(v):v>=1e4?(v/1e4).toFixed(v>=1e5?1:2)+'만':Math.round(v).toLocaleString('ko-KR');
  let g='';for(let i=0;i<=3;i++){const v=mn+(mx-mn)*(1-i/3),y=Y(v);g+=`<line x1="0" x2="${pw}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" class="g"/><text x="${pw+4}" y="${(y+3).toFixed(1)}" class="ly">${lab(v)}</text>`}
  const cw=Math.max(1,pw/n*.62);let body='';
  if(type==='candle'){for(let i=0;i<n;i++){const o=S.o[i],c=S.c[i],up=c>=o,col=up?'#e5484d':'#3b82f6',x0=X(i),y1=Y(Math.max(o,c)),y2=Y(Math.min(o,c));
      body+=`<line x1="${x0.toFixed(1)}" x2="${x0.toFixed(1)}" y1="${Y(S.h[i]).toFixed(1)}" y2="${Y(S.l[i]).toFixed(1)}" stroke="${col}" stroke-width="1"/><rect x="${(x0-cw/2).toFixed(1)}" y="${y1.toFixed(1)}" width="${cw.toFixed(1)}" height="${Math.max(1,y2-y1).toFixed(1)}" fill="${col}"/>`}}
  else{const pts=S.c.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`);const col=S.c[n-1]>=S.c[0]?'#e5484d':'#3b82f6';
    body+=`<polygon points="${X(0).toFixed(1)},${(PT+PH).toFixed(1)} ${pts.join(' ')} ${X(n-1).toFixed(1)},${(PT+PH).toFixed(1)}" fill="${col}" opacity=".08"/><polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linejoin="round"/>`}
  let leg='';mas.forEach(([k,c,a],j)=>{const pts=[];a.forEach((v,i)=>{if(v!=null)pts.push(`${X(i).toFixed(1)},${Y(v).toFixed(1)}`)});if(pts.length>1)body+=`<polyline points="${pts.join(' ')}" fill="none" stroke="${c}" stroke-width="1.1" opacity=".95"/>`;
    const last=a[a.length-1];leg+=`<text x="${2+j*72}" y="9" class="lg" fill="${c}">MA${k} ${last!=null?lab(last):'-'}</text>`});
  let y0=PT+PH,vp='',rp='';
  if(showV){y0+=GAP;const vmax=Math.max(...S.v,1);for(let i=0;i<n;i++){const up=S.c[i]>=S.o[i],vh=S.v[i]/vmax*(VH-2);vp+=`<rect x="${(X(i)-cw/2).toFixed(1)}" y="${(y0+VH-vh).toFixed(1)}" width="${cw.toFixed(1)}" height="${vh.toFixed(1)}" fill="${up?'#e5484d':'#3b82f6'}" opacity=".45"/>`}
    const vm=sma(S.v,20);const vpts=[];vm.forEach((v,i)=>{if(v!=null)vpts.push(`${X(i).toFixed(1)},${(y0+VH-v/vmax*(VH-2)).toFixed(1)}`)});if(vpts.length>1)vp+=`<polyline points="${vpts.join(' ')}" fill="none" stroke="#888" stroke-width="1"/>`;
    vp+=`<line x1="0" x2="${pw}" y1="${y0}" y2="${y0}" class="g"/><text x="${pw+4}" y="${y0+9}" class="ly">거래량</text>`;y0+=VH}
  if(showR){y0+=GAP;const r=rsi(S.c,14),RY=v=>y0+(100-v)/100*RH;const pts=[];r.forEach((v,i)=>{if(v!=null)pts.push(`${X(i).toFixed(1)},${RY(v).toFixed(1)}`)});const last=r[r.length-1];
    rp+=`<rect x="0" y="${RY(70).toFixed(1)}" width="${pw}" height="${(RY(30)-RY(70)).toFixed(1)}" fill="#8b5cf6" opacity=".06"/><line x1="0" x2="${pw}" y1="${RY(70).toFixed(1)}" y2="${RY(70).toFixed(1)}" class="gd"/><line x1="0" x2="${pw}" y1="${RY(30).toFixed(1)}" y2="${RY(30).toFixed(1)}" class="gd"/>`
      +(pts.length>1?`<polyline points="${pts.join(' ')}" fill="none" stroke="#8b5cf6" stroke-width="1.3"/>`:'')
      +`<text x="${pw+4}" y="${(RY(70)+3).toFixed(1)}" class="ly">70</text><text x="${pw+4}" y="${(RY(30)+3).toFixed(1)}" class="ly">30</text><text x="2" y="${y0+9}" class="lg" fill="#8b5cf6">RSI(14) ${last!=null?last.toFixed(0):'-'}</text>`;y0+=RH}
  const tl=t=>{const d=new Date(t*1000);return (ST_PER==='d'||ST_PER==='m1')?`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`:ST_PER==='M'||ST_PER==='W'?`${String(d.getFullYear()).slice(2)}.${d.getMonth()+1}`:`${d.getMonth()+1}.${d.getDate()}`};
  let xl='';[0,Math.floor(n/3),Math.floor(n*2/3),n-1].forEach((i,j)=>{xl+=`<text x="${X(i).toFixed(1)}" y="${H-3}" class="lx" text-anchor="${j===0?'start':j===3?'end':'middle'}">${tl(S.t[i])}</text>`});
  return `<svg class="st-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(x?x.name:'')} 차트">${leg}${g}${body}${vp}${rp}${xl}</svg>`}
/* 투자 현황 */
/* v468 보유자산이 왔다갔다 하지 않게: 시세를 아직 못 불러온 종목은 마지막으로 본 값(없으면 평균 단가)으로 세요 */
let ST_LP=(()=>{try{return JSON.parse(localStorage.getItem('fridge-chef-lp')||'{}')||{}}catch(e){return {}}})(),ST_LPT=0;
function stLp(s,h){const x=find(s);let px=x?coinPx(x):0;if(px>0&&isFinite(px)){if(ST_LP[s]!==px){ST_LP[s]=px;clearTimeout(ST_LPT);ST_LPT=setTimeout(()=>{try{localStorage.setItem('fridge-chef-lp',JSON.stringify(ST_LP))}catch(e){}},3000)}return px}return ST_LP[s]||h.avg||0}
function stSum(){const P=sp();let ev=0,cost=0;for(const [s,h] of Object.entries(P.hold)){if(!h.qty)continue;ev+=stLp(s,h)*h.qty;cost+=h.avg*h.qty}const cash=(typeof CO==='object'&&CO.b)||0;return {ev,cost,pl:ev-cost,pct:cost?(ev-cost)/cost*100:0,cash,total:cash+ev}}
function updTxt(){if(!SD||!SD.ts)return '';const d=new Date(SD.ts*1000);const h=d.getHours();return `${d.getMonth()+1}/${d.getDate()} ${h<12?'오전':'오후'} ${h%12||12}:${String(d.getMinutes()).padStart(2,'0')}`}
function stPaint(){const P0=$('#cfStk');if(!P0||P0.hidden)return;if(!SD){P0.innerHTML='<p class="st-nochart">시세를 불러오는 중이에요</p>';sdLoad(true);return}try{spMigrate()}catch(e){}
  const S=stSum(),q=ST_Q.trim().toLowerCase(),L0=SD.list.filter(x=>!q||(x.name+' '+x.code+' '+x.sym+' '+(x.alias||'')).toLowerCase().replace(/\s+/g,'').includes(q.replace(/\s+/g,'')));const P=sp();
  let L=L0,loading=false;if(q){if(!DIR||!QQ){loading=true;Promise.all([dirLoad(),qLoad()]).then(()=>{if(DIR&&QQ)stPaint()})}else{const qq=q.replace(/\s+/g,''),top=new Set(SD.list.map(x=>x.sym));const more=[];
      for(const e of DIR){if(top.has(e[0]))continue;const hay=(e[1]+' '+e[2]+' '+e[0]).toLowerCase().replace(/\s+/g,'');if(hay.includes(qq)){const x=find(e[0]);if(x)more.push(x);if(more.length>=40)break}}
      more.sort((a,b)=>{const A=(a.name+a.code).toLowerCase().startsWith(qq)?0:1,B=(b.name+b.code).toLowerCase().startsWith(qq)?0:1;return A-B});L=[...L0,...more]}}
  const heldX=Object.keys(P.hold).filter(k=>P.hold[k].qty>0&&!(SD.list.some(x=>x.sym===k)));if(heldX.length&&(!DIR||!QQ))Promise.all([dirLoad(),qLoad()]).then(()=>{if(DIR&&QQ)stPaint()});
  const favs=new Set(P.fav);L.sort((a,b)=>(favs.has(b.sym)?1:0)-(favs.has(a.sym)?1:0));
  P0.innerHTML=`<section class="st-sum" data-stmine role="button" tabindex="0" aria-label="내 투자 보기"><span class="st-sum-ic">${pxi('chartUp')}</span><div class="st-sum-g">
      <div><span>보유 자산</span><b>${coImg()}${fmtC(S.total)}</b></div>
      <div><span>평가 손익</span><b class="${upCls(S.pl)}">${arrow(S.pl)}${fmtC(Math.abs(S.pl))}</b><em class="${upCls(S.pl)}">${S.cost?`${S.pct>=0?'+':''}${S.pct.toFixed(1)}%`:'-'}</em></div>
      <div><span>예수금</span><b>${coImg()}${fmtC(S.cash)}</b></div></div><span class="st-sum-go">›</span></section>
    <label class="st-q">${pxi('search')}<input id="stQ" type="search" value="${esc(ST_Q)}" placeholder="종목명 또는 코드 검색..." aria-label="종목 검색"></label>
    <ul class="st-list">${L.map(x=>`<li><button type="button" class="st-row" data-stsym="${esc(x.sym)}">${tile(x)}<span class="st-nm"><b>${esc(x.name)}${favs.has(x.sym)?' <i class="st-fav">★</i>':''}</b><em>${esc(x.code)}</em></span>
      <span class="st-pr"><b>${fmtP(x)}</b><em class="${upCls(x.chgPct)}">${arrow(x.chgPct)}${x.chgPct>0?'+':''}${(+x.chgPct||0).toFixed(isCR(x)?2:1)}%</em></span>${spark(x)}<span class="st-go">보기 ›</span></button></li>`).join('')||(loading?'<li class="st-none">전체 종목에서 찾는 중이에요…</li>':`<li class="st-none">찾는 종목이 없어요<br><span>한국 · 미국 상장 주식만 있어요 · 상장 안 된 회사는 시세가 없어요</span><br><button type="button" class="st-all" data-stall>전체 종목 보기</button></li>`)}</ul>
    <div class="st-tabs" role="tablist"><button type="button" role="tab" data-sttab="hold" aria-selected="${ST_TAB==='hold'}">보유 종목</button><button type="button" role="tab" data-sttab="hist" aria-selected="${ST_TAB==='hist'}">거래 내역</button></div>
    <ul class="st-mine">${ST_TAB==='hold'?(Object.entries(P.hold).filter(([,h])=>h.qty>0).map(([s,h])=>{const x=find(s);if(!x)return '';const now=coinPx(x),pct=h.avg?(now-h.avg)/h.avg*100:0;
        return `<li><button type="button" class="st-row" data-stsym="${esc(s)}">${tile(x)}<span class="st-nm"><b>${esc(x.name)}</b><em>${qF(x,h.qty)} · 평단 ${coImg()}${fmtC(h.avg)}</em></span><span class="st-pr"><b>${coImg()}${fmtC(now)}</b><em class="${upCls(pct)}">${arrow(pct)}${pct>0?'+':''}${pct.toFixed(1)}%</em></span></button></li>`}).join('')||'<li class="st-none">아직 가진 주식이 없어요</li>')
      :(P.hist.slice(0,30).filter(h=>h.id!=='mig').map(h=>{const x=find(h.sym);const d=new Date(h.t);return `<li class="st-hi"><span class="st-side ${h.side}">${h.side==='buy'?'매수':'매도'}</span><span class="st-nm"><b>${esc(x?x.name:h.sym)}</b><em>${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} · ${fmtC(h.qty)}주 · ${fmtC(h.px)}원</em></span><b class="st-hc ${h.side==='buy'?'dn':'up'}">${h.side==='buy'?'-':'+'}${fmtC(h.coins)}원</b></li>`}).join('')||'<li class="st-none">거래 내역이 없어요</li>')}</ul>
    <p class="st-note">${pxi('chartUp')} 실제 현금이 아닌 냉털셰프 코인으로 하는 모의투자예요 · 1코인 = 1원 (주가 그대로)<br><span>시세 ${updTxt()} 기준 · 미국은 프리 · 애프터마켓 포함 1분 안팎, 국내는 약 20분 늦어요</span></p>`}
/* 상세 */
function stOpen(sym){const x=find(sym);if(!x)return;ST_SEL=sym;ST_QTY=1;$('#stOv').classList.add('on');try{playSfx('select')}catch(e){}stDetailPaint();if(x.lite)chkLoad(x.ch).then(()=>{delete EXT[sym];if(ST_SEL===sym)stDetailPaint()});else tLoad(sym).then(()=>{if(ST_SEL===sym)stDetailPaint()})}
function stMaxQty(x){const p=coinPx(x);if(!p)return 0;return Math.floor(((typeof CO==='object'&&CO.b)||0)/p*100)/100}
function stDetailPaint(){const x=find(ST_SEL),B=$('#stOv .st-body');if(!x||!B)return;const P=sp(),h=P.hold[x.sym]||{qty:0,avg:0},fav=P.fav.includes(x.sym);
  const S=ST_PER==='m1'?simCandles(x):(x.s&&x.s[ST_PER])||(TL[x.sym]&&TL[x.sym].d[ST_PER])||(x.s&&({D:x.s.m,W:x.s.y,M:null,d:null})[ST_PER]);const px=coinPx(x),cost=Math.ceil(px*ST_QTY),gain=Math.floor(px*ST_QTY);const left=isCR(x)?999:ST_DAY_MAX-(P.day.d===today()?P.day.n:0);
  const stale=!isCR(x)&&SD&&SD.ts&&Date.now()/1000-(x.mt||SD.ts)>1800;
  B.innerHTML=`<div class="st-dh"><button type="button" class="st-back" data-stclose aria-label="닫기">‹</button><div class="st-dt"><b>${esc(x.name)}</b><em>${esc(x.code)}${stale?' · 장 마감 · 마지막 가격':''}</em></div><button type="button" class="st-star${fav?' on':''}" data-stfav aria-pressed="${fav}" aria-label="관심 종목">${pxi('star')}</button></div>
    <section class="st-pc">${tile(x)}<div class="st-pm"><b>${fmtP(x)}</b><em class="${upCls(x.chg)}">${arrow(x.chg)} ${x.chgPct>0?'+':''}${(+x.chgPct||0).toFixed(1)}% (${x.chg>0?'+':''}${pF(x,x.chg)})</em><span class="st-coin">${coImg()}${isCR(x)?crF(px):fmtC(px)} / 1${isCR(x)?'개':'주'}</span></div>
      <dl class="st-hl"><div><dt>거래량</dt><dd>${fmtV(x.vol)}</dd></div><div><dt>고가</dt><dd>${x.high==null?'-':pF(x,x.high)}</dd></div><div><dt>저가</dt><dd>${x.low==null?'-':pF(x,x.low)}</dd></div></dl></section>
    <div class="st-per"><div class="st-seg" role="tablist">${[['m1','1분봉'],['d','5분봉'],['D','일봉'],['W','주봉'],['M','월봉']].map(([k,l])=>`<button type="button" role="tab" data-stper="${k}" aria-selected="${ST_PER===k}">${l}</button>`).join('')}</div>${x.lite?'':`<button type="button" class="st-type" data-sttype>${ST_TYPE==='candle'?'캔들':'선'} ▾</button>`}</div>
    <div class="st-inds">${(()=>{const I=stInd();return [['ma','이평선'],['bb','볼린저'],['vol','거래량'],['rsi','RSI'],['macd','MACD']].map(([k,l])=>`<button type="button" data-stind="${k}" aria-pressed="${!!I[k]}"${k==='vol'&&x.lite?' disabled':''}>${l}</button>`).join('')})()}</div><div class="st-cbox">${stSvg(S,x.lite&&ST_PER!=='m1'?'line':ST_TYPE,x)}</div>
    <section class="st-info"><b>시세 정보</b><dl><div><dt>전일대비</dt><dd class="${upCls(x.chgPct)}">${arrow(x.chgPct)}${x.chgPct>0?'+':''}${(+x.chgPct||0).toFixed(1)}%</dd></div><div><dt>거래량</dt><dd>${fmtV(x.vol)}</dd></div><div><dt>52주 최고</dt><dd>${x.h52==null?'-':x.mkt==='US'?(+x.h52).toFixed(2):fmtV(x.h52)}</dd></div><div><dt>52주 최저</dt><dd>${x.l52==null?'-':x.mkt==='US'?(+x.l52).toFixed(2):fmtV(x.l52)}</dd></div></dl></section>
    <section class="st-trade"><b class="st-th">${pxi('bag')} 거래하기</b>
      <div class="st-tr"><div class="st-qs">${[1,5,10].map(n=>`<button type="button" data-stqty="${n}" aria-pressed="${ST_QTY===n}">${n}주</button>`).join('')}<button type="button" data-stqty="max">최대</button>
        <label class="st-qi"><input id="stQty" type="number" inputmode="decimal" min="0.01" step="0.01" value="${ST_QTY}" aria-label="수량">주</label></div>
        <div class="st-est"><span>체결 예상 금액</span><b>${coImg()}${fmtV(cost)}</b><em>매도하면 ${coImg()}${fmtV(gain)}</em></div></div>
      <div class="st-bs"><button type="button" class="st-buy" data-stbuy${vis()||left<=0?' disabled':''}>${pxi('chartUp')} 매수하기</button><button type="button" class="st-sell" data-stsell${vis()||left<=0||h.qty<=0?' disabled':''}>매도하기</button></div>
      <p class="st-lim">${left<=5?`오늘 남은 거래 ${Math.max(0,left)}번 · `:''}수수료 없음 · 실제 현금이 아닌 코인 모의투자예요</p></section>
    ${h.qty>0?`<section class="st-hold">${tile(x)}<span class="st-nm"><b>내 보유</b><em>${qF(x,h.qty)} · 평단 ${coImg()}${isCR(x)?crF(h.avg):fmtC(h.avg)}</em></span><span class="st-pr"><b>${coImg()}${fmtC(px*h.qty)}</b><em class="${upCls(px-h.avg)}">${arrow(px-h.avg)}${h.avg?((px-h.avg)/h.avg*100).toFixed(1):'0.0'}%</em></span></section>`:''}`}
function stTrade(side){if(ST_BUSY)return;if(vis()){toast('내 홈피로 돌아와서 거래해 주세요');return}const x=find(ST_SEL);if(!x)return;const P=sp();const d=today();if(P.day.d!==d)P.day={d,n:0};
  if(P.day.n>=ST_DAY_MAX){toast(`오늘은 ${ST_DAY_MAX}번까지 거래할 수 있어요`);return}
  const qty=Math.round(ST_QTY*100)/100;if(!(qty>0)){toast('수량을 확인해 주세요');return}const px=coinPx(x);if(!px){toast('지금은 가격을 알 수 없어요');return}
  ST_BUSY=true;const id='t'+Date.now().toString(36);try{
  if(side==='buy'){const cost=Math.ceil(px*qty);if(cost<1){toast('조금 더 많이 사 주세요');return}if(!coSpend(cost,`주식 매수 · ${x.name} ${qty}주`)){toast(`코인이 모자라요 · ${cost}코인 필요`);try{playSfx('error')}catch(e){}return}
    const h=P.hold[x.sym]||{qty:0,avg:0};const nq=Math.round((h.qty+qty)*100)/100;h.avg=Math.round((h.avg*h.qty+cost)/nq*100)/100;h.qty=nq;P.hold[x.sym]=h;
    P.hist.unshift({id,t:Date.now(),sym:x.sym,side,qty,px,won:Math.round(wonOf(x)),coins:cost});toast(`${x.name} ${qty}주를 샀어요 · ${cost}코인`)}
  else{const h=P.hold[x.sym];if(!h||h.qty<qty-1e-9){toast('가진 주식보다 많이 팔 수 없어요');return}const gain=Math.floor(px*qty);if(gain>0)coEarn(null,gain,`주식 매도 · ${x.name} ${qty}주`);
    h.qty=Math.round((h.qty-qty)*100)/100;if(h.qty<=0)delete P.hold[x.sym];P.hist.unshift({id,t:Date.now(),sym:x.sym,side,qty,px,won:Math.round(wonOf(x)),coins:gain});toast(`${x.name} ${qty}주를 팔았어요 · ${gain}코인`)}
  P.hist=P.hist.slice(0,100);P.day.n++;spSave();try{playSfx('success')}catch(e){}stDetailPaint();stPaint()}finally{ST_BUSY=false}}
/* 내 투자 (투자 현황 카드를 누르면) */
function stMineOpen(){const B=$('#stOv .st-body');if(!B)return;const S=stSum(),P=sp();ST_SEL='';
  const H=Object.entries(P.hold).filter(([,h])=>h.qty>0).map(([s,h])=>{const x=find(s);const now=x?coinPx(x):h.avg;return {s,x,h,now,val:now*h.qty,pl:(now-h.avg)*h.qty,pct:h.avg?(now-h.avg)/h.avg*100:0}}).sort((a,b)=>b.val-a.val);
  B.innerHTML=`<div class="st-dh"><button type="button" class="st-back" data-stclose aria-label="닫기">‹</button><div class="st-dt"><b>내 투자</b><em>시세 ${updTxt()} 기준</em></div></div>
    <section class="st-tot"><span>총 자산</span><b>${coImg()}${fmtC(S.total)}</b>${ST_WON!==1?`<em>${(S.total*ST_WON).toLocaleString('ko-KR',{maximumFractionDigits:0})}원</em>`:''}</section>
    <dl class="st-totg"><div><dt>예수금</dt><dd>${coImg()}${fmtC(S.cash)}</dd></div><div><dt>평가 금액</dt><dd>${coImg()}${fmtC(S.ev)}</dd></div><div><dt>평가 손익</dt><dd class="${upCls(S.pl)}">${arrow(S.pl)}${fmtC(Math.abs(S.pl))}${S.cost?` (${S.pct>=0?'+':''}${S.pct.toFixed(1)}%)`:''}</dd></div></dl>
    <p class="st-msec">보유 종목 ${H.length}개</p>
    <ul class="st-mine st-mine2">${H.map(o=>`<li><button type="button" class="st-row" data-stsym="${esc(o.s)}">${o.x?tile(o.x):''}<span class="st-nm"><b>${esc(o.x?o.x.name:o.s)}</b><em>${qF(o.x,o.h.qty)} · 평단 ${coImg()}${fmtC(o.h.avg)} · 지금 ${coImg()}${fmtC(o.now)}</em></span><span class="st-pr"><b>${coImg()}${fmtC(o.val)}</b><em class="${upCls(o.pl)}">${arrow(o.pl)}${fmtC(Math.abs(o.pl))} (${o.pct>0?'+':''}${o.pct.toFixed(1)}%)</em></span></button></li>`).join('')||'<li class="st-none">아직 가진 주식이 없어요</li>'}</ul>`;
  $('#stOv').classList.add('on');try{playSfx('select')}catch(e){}
  const need=H.some(o=>!o.x);if(need)Promise.all([dirLoad(),qLoad()]).then(()=>{if($('#stOv').classList.contains('on')&&!ST_SEL)stMineOpen()})}
/* 붙이기 */
function stTabShow(){const b=document.querySelector('#pgCoin .shop-tabs [data-shopt=stk]');if(b)b.hidden=!SD||big()}
function stMount(){const pg=$('#pgCoin');if(!pg||$('#cfStk'))return;const tabs=pg.querySelector('.shop-tabs');
  if(tabs&&!tabs.querySelector('[data-shopt=stk]')){const m=tabs.querySelector('[data-shopt=mis]');(m||tabs.lastChild).insertAdjacentHTML('beforebegin',`<button type="button" class="chip" role="tab" data-shopt="stk">주식 투자 ${pxi('chartUp')}</button>`)}
  const sec=document.createElement('section');sec.id='cfStk';sec.className='shop-pane';sec.hidden=true;const mis=$('#cfMis');(mis||pg.lastChild).insertAdjacentElement(mis?'beforebegin':'afterend',sec);
  document.body.insertAdjacentHTML('beforeend','<div class="ov" id="stOv"><div class="modal st-modal" role="dialog" aria-modal="true" aria-label="종목 상세"><div class="st-body"></div></div></div>');stTabShow()}
stMount();
{const _stS=shopTab;shopTab=function(t){if((t==='stk'||SHOP_T==='stk')&&(big()||!SD)){if(t==='stk')t='shop';SHOP_T='shop'}const r=_stS.call(this,t);try{const s=$('#cfStk');if(s){s.hidden=SHOP_T!=='stk';
  if(SHOP_T==='stk'){['#cfShop','#cfMis','#cfMkt'].forEach(q=>{const e=$(q);if(e)e.hidden=true});if(t==='stk')ST_Q='';stPaint();sdLoad();clearInterval(ST_POLL);ST_POLL=setInterval(()=>{if(typeof TAB!=='undefined'&&(TAB==='coin'||TAB==='invest')&&SHOP_T==='stk')sdLoad()},300000)}else clearInterval(ST_POLL)}}catch(e){}return r}}
{const _cpS=coPaint;coPaint=function(){const r=_cpS.apply(this,arguments);try{if(typeof SHOP_T!=='undefined'&&SHOP_T==='stk'&&!$('#cfStk').hidden&&!document.activeElement?.closest?.('#cfStk'))stPaint()}catch(e){}return r}}
new MutationObserver(()=>stTabShow()).observe(document.documentElement,{attributes:true,attributeFilter:['data-ui']});
document.addEventListener('search',e=>{if(e.target.id==='stQ'){ST_Q=e.target.value;stPaint()}},true);
document.addEventListener('input',e=>{if(e.target.id==='stQ'){ST_Q=e.target.value;if(e.isComposing||ST_COMP)return;const pos=e.target.selectionStart;stPaint();const n=$('#stQ');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}}
  if(e.target.id==='stQty'){const v=Math.round(parseFloat(e.target.value)*100)/100;if(v>0){ST_QTY=v;const x=find(ST_SEL);const est=$('#stOv .st-est');if(x&&est){const px=coinPx(x);est.querySelector('b').innerHTML=`${coImg()}${fmtV(Math.ceil(px*v))}`;est.querySelector('em').innerHTML=`매도하면 ${coImg()}${fmtV(Math.floor(px*v))}`}
    document.querySelectorAll('#stOv [data-stqty]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stqty===v)))}}});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-stind],[data-stmine],[data-stall],[data-stsym],[data-sttab],[data-stclose],[data-stfav],[data-stper],[data-sttype],[data-stqty],[data-stbuy],[data-stsell]');
  if(!t){if(e.target.id==='stOv')$('#stOv').classList.remove('on');return}e.preventDefault();const D=t.dataset;
  if(D.stind){const I=stInd();I[D.stind]=!I[D.stind];spSave();try{playSfx('tap')}catch(x){}stDetailPaint();return}
  if(D.stmine!==undefined){stMineOpen();return}
  if(D.stall!==undefined){ST_Q='';stPaint();return}
  if(D.stsym){stOpen(D.stsym);return}
  if(D.sttab){ST_TAB=D.sttab;try{playSfx('tap')}catch(x){}stPaint();return}
  if(D.stclose!==undefined){$('#stOv').classList.remove('on');return}
  if(D.stfav!==undefined){const P=sp();const i=P.fav.indexOf(ST_SEL);if(i>=0)P.fav.splice(i,1);else P.fav.push(ST_SEL);spSave();try{playSfx('tap')}catch(x){}stDetailPaint();stPaint();return}
  if(D.stper){ST_PER=D.stper;try{playSfx('tap')}catch(x){}stDetailPaint();return}
  if(D.sttype!==undefined){ST_TYPE=ST_TYPE==='candle'?'line':'candle';stDetailPaint();return}
  if(D.stqty){const x=find(ST_SEL);ST_QTY=D.stqty==='max'?(x?Math.max(0.01,stMaxQty(x)):1):+D.stqty;try{playSfx('tap')}catch(y){}stDetailPaint();return}
  if(D.stbuy!==undefined){stTrade('buy');return}if(D.stsell!==undefined){stTrade('sell');return}},true);
const st=document.createElement('style');st.textContent=`
#pgCoin .shop-tabs{grid-template-columns:repeat(auto-fit,minmax(0,1fr))!important}
#pgCoin .shop-tabs .chip{font-size:10.5px!important;white-space:nowrap;padding-left:2px!important;padding-right:2px!important}
#pgCoin .shop-tabs .chip[hidden]{display:none!important}
#cfStk .up{color:#e5484d}#cfStk .dn{color:#3b82f6}#stOv .up{color:#e5484d}#stOv .dn{color:#3b82f6}
.st-sum{display:flex;align-items:center;gap:10px;padding:12px;margin:0 0 10px;border:1px solid color-mix(in srgb,var(--accent-point) 45%,#fff);border-radius:16px;background:color-mix(in srgb,var(--accent-point) 14%,#fff)}
.st-sum-ic{flex:none;width:40px;height:40px;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center}.st-sum-ic .pxi{width:22px;height:22px}
.st-sum-g{flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
.st-sum-g>div{display:flex;flex-direction:column;align-items:center;gap:1px;padding:0 2px;border-left:1px solid rgba(0,0,0,.08)}.st-sum-g>div:first-child{border-left:0}
.st-sum-g span{font-size:10px;color:#666}.st-sum-g b{display:inline-flex;align-items:center;gap:2px;font-size:13px}.st-sum-g b img{width:11px;height:13px}.st-sum-g em{font-style:normal;font-size:9.5px}
.st-q{display:flex;align-items:center;gap:6px;padding:6px 10px;margin:0 0 10px;border:1px solid #E6E6E6;border-radius:999px;background:#fff}.st-q .pxi{width:13px;height:13px;flex:none}
.st-q input{flex:1;min-width:0;min-height:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:16px!important;transform:scale(.75);transform-origin:left center;width:133%!important;margin-right:-33%}
.st-list,.st-mine{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.st-row{width:100%;display:flex;align-items:center;gap:8px;min-height:0!important;padding:8px 10px!important;border:1px solid #EDEDED!important;border-radius:14px!important;background:#fff!important;box-shadow:none!important;text-align:left;color:#222}
.st-tile{flex:none;width:34px;height:34px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#333}.st-tile.is-us{font-size:9px;letter-spacing:-.02em}
.st-nm{flex:1;min-width:0;display:flex;flex-direction:column}.st-nm b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.st-nm em{font-style:normal;font-size:10px;color:#999;display:inline-flex;align-items:center;gap:2px;flex-wrap:wrap}.st-nm em img{width:9px;height:11px}
.st-fav{font-style:normal;color:#d9a400;font-size:10px}
.st-pr{flex:none;display:flex;flex-direction:column;align-items:flex-end}.st-pr b{display:inline-flex;align-items:center;gap:2px;font-size:12px}.st-pr b img{width:10px;height:12px}.st-pr em{font-style:normal;font-size:10.5px;font-weight:700}
.st-spark{flex:none}
.st-go{flex:none;padding:4px 8px;border-radius:999px;background:var(--accent-point);color:var(--on-accent);font-size:10px;font-weight:700}
.st-none{text-align:center;font-size:11px;color:#999;padding:14px 0;line-height:1.6}.st-none span{font-size:10px;color:#aaa}.st-all{margin-top:8px;min-height:0!important;padding:6px 14px!important;border:0!important;border-radius:999px!important;background:var(--accent-point)!important;color:var(--on-accent)!important;box-shadow:none!important;font-size:11px!important;font-weight:700}
.st-tabs{display:flex;gap:2px;padding:3px;margin:14px 0 8px;border:1px solid #EAEAEA;border-radius:999px;background:#fff}
.st-tabs button{flex:1;min-height:0!important;padding:5px 0!important;border:0!important;border-radius:999px!important;background:none!important;box-shadow:none!important;font-size:11px!important;color:#666!important}
.st-tabs button[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
.st-hi{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #F0F0F0}
.st-side{flex:none;padding:2px 6px;border-radius:6px;font-size:10px;font-weight:700}.st-side.buy{background:#fde8e8;color:#e5484d}.st-side.sell{background:#e6effd;color:#3b82f6}
.st-hc{flex:none;font-size:12px}
.st-note{display:flex;flex-direction:column;gap:2px;margin:14px 0 0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--accent-point) 12%,#fff);font-size:10.5px;line-height:1.5;color:#555}.st-note .pxi{display:none}.st-note span{color:#888;font-size:10px}
.st-nochart{text-align:center;font-size:11px;color:#999;padding:30px 0}
#stOv{z-index:60!important;padding-top:calc(env(safe-area-inset-top) + 20px)!important;align-items:flex-start}
.st-modal{max-width:440px;max-height:calc(100vh - 40px);overflow:auto}
.st-dh{display:flex;align-items:center;gap:8px;margin:0 0 8px}
.st-back{flex:none;min-height:0!important;width:28px;height:28px;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:22px!important;line-height:1}
.st-dt{flex:1;display:flex;flex-direction:column}.st-dt b{font-size:15px}.st-dt em{font-style:normal;font-size:10.5px;color:#999}
.st-star{flex:none;min-height:0!important;width:30px;height:30px;padding:0!important;border:0!important;border-radius:9px!important;background:#f3f3f3!important;box-shadow:none!important;display:flex;align-items:center;justify-content:center;color:#aaa}
.st-star .pxi{width:15px;height:15px}.st-star.on{background:#fff3c4!important;color:#c99a00}
.st-pc{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid #EDEDED;border-radius:14px}
.st-pc .st-tile{width:42px;height:42px;font-size:17px}
.st-pm{flex:1;min-width:0;display:flex;flex-direction:column}.st-pm b{font-size:19px}.st-pm em{font-style:normal;font-size:11px;font-weight:700}
.st-coin{display:inline-flex;align-items:center;gap:2px;font-size:10.5px;color:#777}.st-coin img{width:10px;height:12px}
.st-hl{flex:none;margin:0;display:grid;gap:2px;padding-left:10px;border-left:1px solid #EEE}.st-hl div{display:flex;justify-content:space-between;gap:8px;font-size:10px}.st-hl dt{color:#999}.st-hl dd{margin:0}
.st-per{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0 6px}
.st-seg{display:flex;gap:2px;padding:3px;border:1px solid #EAEAEA;border-radius:999px}
.st-seg button{min-height:0!important;padding:4px 11px!important;border:0!important;border-radius:999px!important;background:none!important;box-shadow:none!important;font-size:10.5px!important;color:#666!important}
.st-seg button[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
.st-type{min-height:0!important;padding:4px 10px!important;border:1px solid #E3E3E3!important;border-radius:999px!important;background:#fff!important;box-shadow:none!important;font-size:10.5px!important}
.st-cbox{border:1px solid #EDEDED;border-radius:12px;padding:6px 4px 2px 8px}
.st-chart{display:block;width:100%;height:auto}.st-chart .g{stroke:#EEE;stroke-width:1}.st-chart text{font-size:8.5px;fill:#888;font-family:inherit}
.st-info{margin:10px 0 0;padding:10px;border:1px solid #EDEDED;border-radius:14px}.st-info>b{font-size:12px}
.st-info dl{margin:6px 0 0;display:grid;grid-template-columns:repeat(4,1fr)}.st-info dl div{display:flex;flex-direction:column;align-items:center;gap:2px;border-left:1px solid #F0F0F0}.st-info dl div:first-child{border-left:0}
.st-info dt{font-size:9.5px;color:#999}.st-info dd{margin:0;font-size:11px;font-weight:700}
.st-trade{margin:10px 0 0;padding:10px;border:1px solid #EDEDED;border-radius:14px}
.st-th{display:inline-flex;align-items:center;gap:5px;font-size:12.5px}.st-th .pxi{width:14px;height:14px}
.st-tr{display:flex;gap:8px;align-items:stretch;margin:8px 0}
.st-qs{flex:1;display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.st-qs button{min-height:0!important;padding:5px 9px!important;border:0!important;border-radius:999px!important;background:#f1f1f1!important;box-shadow:none!important;font-size:10.5px!important;color:#333!important}
.st-qs button[aria-pressed=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
.st-qi{display:inline-flex;align-items:center;gap:2px;padding:1px 6px;border:1px solid #E3E3E3;border-radius:8px;font-size:10px}
.st-qi input{width:52px!important;height:22px!important;min-height:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:16px!important;transform:scale(.7);transform-origin:left center;margin:0 -15px 0 0!important}
.st-est{flex:none;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;padding-left:8px;border-left:1px solid #EEE}.st-est span{font-size:10px;color:#777}.st-est b{display:inline-flex;align-items:center;gap:2px;font-size:16px}.st-est b img{width:13px;height:15px}.st-est em{font-style:normal;font-size:9.5px;color:#999;display:inline-flex;align-items:center;gap:2px}.st-est em img{width:8px;height:10px}
.st-bs{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.st-buy,.st-sell{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:0!important;padding:9px 0!important;border:0!important;border-radius:12px!important;box-shadow:none!important;font-size:12px!important;font-weight:700}
.st-buy{background:var(--accent-point)!important;color:var(--on-accent)!important}.st-buy .pxi{width:14px;height:14px}
.st-sell{background:#fff!important;border:1px solid #E3E3E3!important;color:#333!important}
.st-buy:disabled,.st-sell:disabled{opacity:.45}
.st-lim{margin:6px 0 0;font-size:9.5px;color:#999;text-align:center}
.st-hold{display:flex;align-items:center;gap:8px;margin:10px 0 0;padding:10px;border:1px solid #EDEDED;border-radius:14px}`;document.head.appendChild(st);
{const st2=document.createElement('style');st2.textContent=`
.st-inds{display:flex;gap:4px;margin:0 0 6px}
.st-inds button{min-height:0!important;padding:3px 9px!important;border:1px solid #E6E6E6!important;border-radius:999px!important;background:#fff!important;box-shadow:none!important;font-size:10px!important;color:#777!important}
.st-inds button[aria-pressed=true]{background:color-mix(in srgb,var(--accent-point) 40%,#fff)!important;border-color:transparent!important;color:#222!important;font-weight:700}
.st-inds button:disabled{opacity:.4}
.st-chart .lg{font-size:8.5px;font-weight:700;font-family:inherit}.st-chart .gd{stroke:#ccc;stroke-width:.8;stroke-dasharray:3 3}
/* v322 투자 현황 카드 → 내 투자 · 종목 줄 작게 */
.st-sum{cursor:pointer;position:relative}.st-sum-go{position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:14px;color:#999}
.st-sum-g{padding-right:10px}
.st-tot{display:flex;flex-direction:column;align-items:center;gap:2px;padding:14px;border-radius:16px;background:color-mix(in srgb,var(--accent-point) 16%,#fff)}
.st-tot span{font-size:11px;color:#666}.st-tot b{display:inline-flex;align-items:center;gap:3px;font-size:22px}.st-tot b img{width:16px;height:19px}.st-tot em{font-style:normal;font-size:10.5px;color:#888}
.st-totg{margin:8px 0 0;display:grid;grid-template-columns:repeat(3,1fr);padding:8px 0;border:1px solid #EDEDED;border-radius:14px}
.st-totg div{display:flex;flex-direction:column;align-items:center;gap:2px;border-left:1px solid #F0F0F0}.st-totg div:first-child{border-left:0}
.st-totg dt{font-size:9.5px;color:#999}.st-totg dd{margin:0;display:inline-flex;align-items:center;gap:2px;font-size:11.5px;font-weight:700}.st-totg dd img{width:10px;height:12px}
.st-msec{margin:12px 2px 6px;font-size:11.5px;font-weight:700}
#cfStk .st-list,#cfStk .st-mine,.st-mine2{gap:4px!important}
#cfStk .st-row,.st-mine2 .st-row{gap:7px!important;padding:6px 8px!important;border-radius:12px!important}
#cfStk .st-tile,.st-mine2 .st-tile{width:28px!important;height:28px!important;border-radius:8px!important;font-size:12px!important}
#cfStk .st-tile.is-us{font-size:8px!important}
#cfStk .st-nm b,.st-mine2 .st-nm b{font-size:11px!important}
#cfStk .st-nm em,.st-mine2 .st-nm em{font-size:9.5px!important}
#cfStk .st-pr b,.st-mine2 .st-pr b{font-size:11px!important}
#cfStk .st-pr em,.st-mine2 .st-pr em{font-size:9.5px!important}
#cfStk .st-spark{width:46px;height:16px}
#cfStk .st-go{padding:3px 7px!important;font-size:9px!important}`;document.head.appendChild(st2)}
/* ── v343 주식 투자를 「주문」(검색 · 종목 목록)과 「보유 종목」(내 자산 · 보유 · 거래 내역) 두 탭으로 ── */
let ST_VIEW='order';
(function(){const tabs=document.querySelector('#pgCoin .shop-tabs'),a=tabs&&tabs.querySelector('[data-shopt=stk]');if(a&&!tabs.querySelector('[data-shopt=stkh]'))a.insertAdjacentHTML('afterend','<button type="button" class="chip" role="tab" data-shopt="stkh">보유 종목</button>')})();
function stViewSync(){const s=$('#cfStk');if(s){s.classList.toggle('v-hold',ST_VIEW==='hold');s.classList.toggle('v-order',ST_VIEW!=='hold')}
  const a=document.querySelector('#pgCoin [data-shopt=stk]'),b=document.querySelector('#pgCoin [data-shopt=stkh]'),on=typeof SHOP_T!=='undefined'&&SHOP_T==='stk';
  const VK={order:'stk',hold:'stkh',rank:'stkr',fav:'stkf',theme:'stkt',king:'stkk'};document.querySelectorAll('#pgCoin .cf-rail [data-shopt^=stk]').forEach(x=>{x.setAttribute('aria-selected',String(on&&VK[ST_VIEW]===x.dataset.shopt));if(x!==a&&a)x.hidden=a.hidden});if(s)s.classList.toggle('v-x',['rank','fav','theme','king'].includes(ST_VIEW))}
{const _sv=shopTab;shopTab=function(t){const VM={stkh:'hold',stkr:'rank',stkf:'fav',stkt:'theme',stkk:'king'};if(VM[t]){ST_VIEW=VM[t];t='stk'}else if(t==='stk')ST_VIEW='order';const r=_sv.call(this,t);try{stViewSync()}catch(e){}return r}}
{const _tsh=stTabShow;stTabShow=function(){const r=_tsh.apply(this,arguments);try{stViewSync()}catch(e){}return r}}
{const _sp3=stPaint;stPaint=function(){const r=_sp3.apply(this,arguments);try{stViewSync()}catch(e){}return r}}
stViewSync();
{const st=document.createElement('style');st.textContent=`#pgCoin#pgCoin #cfStk.v-order .st-tabs,#pgCoin#pgCoin #cfStk.v-order .st-tabs~*:not(.stx){display:none!important}
#pgCoin#pgCoin #cfStk.v-hold .st-q,#pgCoin#pgCoin #cfStk.v-hold .st-list{display:none!important}
#pgCoin#pgCoin #cfStk.v-order .st-sum{display:none!important}
#cfStk.v-hold .st-tabs{margin-top:10px}`;document.head.appendChild(st)}
/* ── v343 보유 종목 화면: 증권 앱처럼 (국내/해외 · 매입/평가금액 · 평가손익/수익률 · 종목마다 잔고/매입가/손익) ── */
let ST_MKT='';
const shMkt=x=>x.mkt==='US'?'US':/\.KQ$/.test(x.sym)?'KOSDAQ':'KOSPI';
const shChg=x=>x.mkt==='US'?Math.abs(+x.chg||0).toFixed(2):Math.round(Math.abs(+x.chg||0)).toLocaleString('ko-KR');
const shPx=x=>x.mkt==='US'?(+x.price).toFixed(2):Math.round(x.price).toLocaleString('ko-KR');
const shSign=v=>v>0?'+':v<0?'-':'';
function shPaint(){const P0=$('#cfStk');if(!P0||ST_VIEW!=='hold'||!SD)return;const P=sp();
  const H=Object.entries(P.hold).filter(([,h])=>h.qty>0).map(([s,h])=>({s,h,x:find(s)})).filter(o=>o.x);
  const has={KR:H.some(o=>o.x.mkt!=='US'),US:H.some(o=>o.x.mkt==='US')};if(!ST_MKT)ST_MKT=has.KR||!has.US?'KR':'US';
  const L=H.filter(o=>(o.x.mkt==='US')===(ST_MKT==='US'));let cost=0,ev=0;L.forEach(o=>{cost+=o.h.avg*o.h.qty;ev+=coinPx(o.x)*o.h.qty});const pl=ev-cost,pct=cost?pl/cost*100:0;const S=stSum();
  /* v470 「전체」 수익률은 주식왕과 같은 식: (평가손익 + 판 것 손익) ÷ (매입금액 + 판 것의 산 값) */const ALLV=ST_MKT==='ALL',Rl=spRl(),tb=S.cost+Rl.c,tp=tb>0?(S.pl+Rl.pl)/tb*100:0;
  const sum=P0.querySelector('.st-sum');if(sum){const d=document.createElement('div');d.className='sh-head';
    d.innerHTML=`<div class="sh-top"><span class="sh-cash">예수금 ${fmtC(S.cash)}원 · 총 자산 ${fmtC(S.total)}원</span><div class="sh-seg" role="tablist">${[['KR','국내'],['US','해외']].map(([k,l])=>`<button type="button" role="tab" data-stmkt="${k}" aria-selected="${ST_MKT===k}">${l}</button>`).join('')}</div></div>
      <div class="sh-sum"><dl><div><dt>매입금액</dt><dd>${fmtC(cost)}원</dd></div><div><dt>평가금액</dt><dd>${fmtC(ev)}원</dd></div></dl><i aria-hidden="true"></i><dl><div><dt>평가손익</dt><dd class="${upCls(pl)}">${shSign(pl)}${fmtC(Math.abs(pl))}원</dd></div><div><dt>수익률</dt><dd class="${upCls(pl)}">${shSign(pct)}${Math.abs(pct).toFixed(2)}%</dd></div></dl></div>`;sum.replaceWith(d)}
  const ul=P0.querySelector('.st-mine');if(!ul||ST_TAB!=='hold')return;ul.className='sh-list';
  ul.innerHTML=L.map(({s,h,x})=>{const now=coinPx(x),e=now*h.qty,p=(now-h.avg)*h.qty,pp=h.avg?(now-h.avg)/h.avg*100:0,c=upCls(x.chgPct);
    return `<li><button type="button" class="sh-row" data-stsym="${esc(s)}"><span class="sh-r1"><span class="sh-nm"><b>${esc(x.name)}</b><em><span>${shMkt(x)}</span><span>${esc(x.code)}</span></em></span>
      <span class="sh-px"><b class="${c}">${shPx(x)}</b><i class="${c}">${arrow(x.chgPct)}</i><b class="${c}">${shChg(x)}</b><span>${fmtC(e)}</span><span></span><span class="${c}">${Math.abs(+x.chgPct||0).toFixed(2)}%</span></span></span>
      <span class="sh-r2"><dl><dt>잔고</dt><dd>${fmtC(h.qty)}주</dd><dt>매입가</dt><dd>${fmtC(h.avg)}</dd></dl><dl><dt>평가손익</dt><dd class="${upCls(p)}">${shSign(p)}${fmtC(Math.abs(p))}</dd><dt>수익률</dt><dd class="${upCls(p)}">${shSign(pp)}${Math.abs(pp).toFixed(2)}%</dd></dl></span></button></li>`}).join('')
    ||`<li class="st-none">${ST_MKT==='US'?'해외':'국내'} 주식이 아직 없어요<br><span>「주문」에서 종목을 골라 사 보세요</span></li>`}
{const _sp4=stPaint;stPaint=function(){const r=_sp4.apply(this,arguments);try{shPaint()}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#cfStk [data-stmkt]');if(!b)return;e.preventDefault();ST_MKT=b.dataset.stmkt;try{playSfx('tap')}catch(x){}stPaint()},true);
{const st=document.createElement('style');st.textContent=`
#cfStk .sh-head{margin:0 0 12px;padding:0 0 12px;border-bottom:1px solid #EFEFEF}
#cfStk .sh-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}
#cfStk .sh-cash{font-size:10px;color:#999;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cfStk .sh-cash img{width:9px;height:11px;vertical-align:-1px}
#cfStk .sh-seg{flex:none;display:flex;padding:3px;border-radius:10px;background:#F1F1F1}
#cfStk .sh-seg button{min-height:0!important;padding:5px 12px!important;border:0!important;border-radius:8px!important;background:none!important;box-shadow:none!important;font-size:11px!important;color:#999!important}
#cfStk .sh-seg button[aria-selected=true]{background:#fff!important;color:#222!important}
#cfStk .sh-sum{display:grid;grid-template-columns:1fr 1px 1fr;gap:10px;align-items:center}
#cfStk .sh-sum>i{align-self:stretch;background:#E8E8E8}
#cfStk .sh-sum dl{margin:0;display:grid;gap:4px}#cfStk .sh-sum dl>div{display:flex;justify-content:space-between;gap:4px}
#cfStk .sh-sum dt{font-size:11px;color:#888}#cfStk .sh-sum dd{margin:0;font-size:11.5px;white-space:nowrap}
#cfStk .up{color:#e5484d!important}#cfStk .dn{color:#3b82f6!important}
#cfStk .sh-list{list-style:none;margin:0;padding:0}
#cfStk .sh-list>li{border-bottom:1px solid #EFEFEF}
#cfStk .sh-row{display:block;width:100%;min-height:0!important;padding:12px 0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;text-align:left;color:inherit!important}
#cfStk .sh-r1{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:start}
#cfStk .sh-nm{display:flex;flex-direction:column;gap:3px;min-width:0}#cfStk .sh-nm b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#cfStk .sh-nm em{display:flex;justify-content:space-between;gap:8px;font-style:normal;font-size:10px;color:#999;max-width:150px}
#cfStk .sh-px{display:grid;grid-template-columns:auto 14px auto;column-gap:6px;row-gap:2px;align-items:center;justify-items:end;text-align:right}
#cfStk .sh-px b{font-size:13px}#cfStk .sh-px i{font-style:normal;font-size:10px}#cfStk .sh-px span{font-size:10.5px}
#cfStk .sh-r2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
#cfStk .sh-r2 dl{margin:0;display:grid;grid-template-columns:auto 1fr;column-gap:10px;row-gap:4px;align-items:center}
#cfStk .sh-r2 dt{font-size:10.5px;color:#999}#cfStk .sh-r2 dd{margin:0;font-size:11px}
#cfStk.v-hold .st-tabs{margin:0 0 4px!important}`;document.head.appendChild(st)}
window.stTotal=()=>{try{return stSum().total}catch(e){return (typeof CO==='object'&&CO.b)||0}};

/* ── v360 투자 탭: 순위(거래량 · 상승률 · 하락률) · 관심종목 · 테마 ── */
(function(){const tabs=document.querySelector('#pgCoin .shop-tabs'),h=tabs&&tabs.querySelector('[data-shopt=stkh]');if(h&&!tabs.querySelector('[data-shopt=stkr]'))h.insertAdjacentHTML('afterend','<button type="button" class="chip" role="tab" data-shopt="stkr">순위</button><button type="button" class="chip" role="tab" data-shopt="stkf">관심종목</button><button type="button" class="chip" role="tab" data-shopt="stkt">테마</button>')})();
let SX={rk:'vol',mk:'KR',th:0,busy:false};
/* 테마: 앱이 고른 종목 묶음 (시세가 있는 종목만 보여요) */
const ST_THEMES=[['반도체',['005930.KS','000660.KS','NVDA','AMD','AVGO','TSM','INTC','QCOM','MU','ASML','ARM']],['AI · 빅테크',['NVDA','MSFT','GOOGL','META','AMZN','AAPL','PLTR','ORCL','035420.KS','035720.KS']],
  ['2차전지 · 전기차',['373220.KS','006400.KS','051910.KS','TSLA','RIVN','LCID','ALB']],['자동차',['005380.KS','000270.KS','TSLA','TM','F','GM','HMC']],['바이오 · 헬스케어',['207940.KS','068270.KS','LLY','JNJ','PFE','MRNA','ABBV','UNH','NVO']],
  ['게임 · 엔터',['259960.KS','352820.KS','NFLX','DIS','RBLX','EA','TTWO','SPOT']],['금융',['105560.KS','055550.KS','JPM','BAC','V','MA','GS','PYPL']],['소비재 · 식품',['KO','PEP','MCD','SBUX','NKE','COST','WMT','PG']],['우주 · 방산',['012450.KS','LMT','RTX','NOC','BA','RKLB']]];
function sxAll(){const out=new Map();(SD&&SD.list||[]).forEach(x=>out.set(x.sym,x));if(DIR&&QQ)for(const e of DIR){if(out.has(e[0]))continue;const x=find(e[0]);if(x)out.set(e[0],x)}return [...out.values()]}
function sxRow(x,i,extra){const P=sp(),fav=P.fav.includes(x.sym);return `<li><button type="button" class="st-row sx-row" data-stsym="${esc(x.sym)}">${i!=null?`<span class="sx-no">${i+1}</span>`:''}<span class="st-nm"><b>${esc(x.name)}${fav?' <i class="st-fav">★</i>':''}</b><em>${esc(x.code)}${extra?` · ${extra}`:''}</em></span>
  <span class="st-pr"><b>${fmtP(x)}</b><em class="${upCls(x.chgPct)}">${arrow(x.chgPct)}${x.chgPct>0?'+':''}${(+x.chgPct||0).toFixed(2)}%</em></span></button></li>`}
async function sxNeed(){if(SX.busy)return;if(DIR&&QQ)return;SX.busy=true;try{await Promise.all([dirLoad(),qLoad()])}catch(e){}SX.busy=false;sxPaint()}
function sxPaint(){const P0=$('#cfStk');if(!P0||!['rank','fav','theme'].includes(ST_VIEW))return;let box=P0.querySelector(':scope>.stx');if(!box){box=document.createElement('div');box.className='stx';P0.appendChild(box)}
  if(!SD){box.innerHTML='<p class="st-none">시세를 불러오는 중이에요…</p>';return}
  const seg=(k,opts,cur)=>`<div class="sh-seg sx-seg" role="tablist">${opts.map(([v,l])=>`<button type="button" role="tab" data-sx${k}="${v}" aria-selected="${cur===v}">${l}</button>`).join('')}</div>`;
  let html='';
  if(ST_VIEW==='rank'){sxNeed();let L=sxAll().filter(x=>x.mkt===SX.mk);
    if(SX.rk==='vol'){L=L.filter(x=>x.vol!=null&&x.vol>0).sort((a,b)=>b.vol-a.vol)}else if(SX.rk==='up'){L=L.filter(x=>x.chgPct>0).sort((a,b)=>b.chgPct-a.chgPct)}else{L=L.filter(x=>x.chgPct<0).sort((a,b)=>a.chgPct-b.chgPct)}L=L.slice(0,50);
    html=`<div class="sx-top">${seg('rk',[['vol','거래량'],['up','상승률'],['dn','하락률']],SX.rk)}${seg('mk',[['KR','국내'],['US','해외'],['CR','코인']],SX.mk)}</div>
      <ul class="st-list sx-list">${L.map((x,i)=>sxRow(x,i,SX.rk==='vol'?`거래량 ${fmtV(x.vol)}`:'')).join('')||`<li class="st-none">${SX.rk==='vol'?'거래량 정보를 모으는 중이에요 · 조금 뒤에 다시 봐 주세요':'해당 종목이 없어요'}</li>`}</ul>
      <p class="sx-note">${SX.mk==='KR'?'국내는 지금 시세를 받는 종목 안에서 순위를 매겨요 · ':''}실제 시세 1시간마다 · 그 사이엔 모의로 움직여요</p>`}
  else if(ST_VIEW==='fav'){const L=sp().fav.map(s=>find(s)).filter(Boolean);
    html=`<ul class="st-list sx-list">${L.map(x=>sxRow(x,null)).join('')||'<li class="st-none">관심종목이 없어요<br><span>종목을 열고 ☆를 누르면 여기에 모여요</span></li>'}</ul>`;if(sp().fav.length&&L.length<sp().fav.length)sxNeed()}
  else{sxNeed();const T=ST_THEMES[SX.th]||ST_THEMES[0];const L=T[1].map(s=>find(s)).filter(Boolean);const avg=L.length?L.reduce((a,x)=>a+(+x.chgPct||0),0)/L.length:0;
    html=`<div class="sx-themes">${ST_THEMES.map((t,i)=>`<button type="button" class="sx-th" data-sxth="${i}" aria-pressed="${SX.th===i}">${esc(t[0])}</button>`).join('')}</div>
      <p class="sx-avg">${esc(T[0])} 평균 <b class="${upCls(avg)}">${arrow(avg)}${avg>0?'+':''}${avg.toFixed(2)}%</b></p>
      <ul class="st-list sx-list">${L.map(x=>sxRow(x,null)).join('')||'<li class="st-none">시세를 불러오는 중이에요…</li>'}</ul><p class="sx-note">테마 종목은 앱이 골라 묶었어요 · 시세가 있는 종목만 보여요</p>`}
  if(box.dataset.h!==html){box.dataset.h=html;box.innerHTML=html}}
{const _sp5=stPaint;stPaint=function(){const r=_sp5.apply(this,arguments);try{sxPaint()}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#cfStk [data-sxrk],#cfStk [data-sxmk],#cfStk [data-sxth]');if(!b)return;e.preventDefault();const D=b.dataset;
  if(D.sxrk)SX.rk=D.sxrk;if(D.sxmk)SX.mk=D.sxmk;if(D.sxth!=null)SX.th=+D.sxth;try{playSfx('tap')}catch(x){}sxPaint()},true);
{const st=document.createElement('style');st.textContent=`
#pgCoin#pgCoin #cfStk.v-x>:not(.stx){display:none!important}#cfStk:not(.v-x)>.stx{display:none}
#cfStk .sx-top{display:flex;justify-content:space-between;gap:6px;margin:0 0 8px}
#cfStk .sx-seg button{padding:5px 9px!important}
#cfStk .sx-list .sx-row{display:flex!important;align-items:center;gap:8px}
#cfStk .sx-no{flex:none;width:18px;font-size:11px;font-weight:700;color:#888;text-align:center}
#cfStk .sx-row .st-nm{flex:1;min-width:0}#cfStk .sx-row .st-pr{flex:none;text-align:right}
#cfStk .sx-note{margin:8px 2px 0;font-size:10px;color:#aaa}
#cfStk .sx-themes{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin:0 0 8px;padding-bottom:2px}#cfStk .sx-themes::-webkit-scrollbar{display:none}
#cfStk .sx-th{flex:none;min-height:0!important;padding:5px 10px!important;border:0!important;border-radius:8px!important;background:#F1F1F1!important;box-shadow:none!important;font-size:11px!important;color:#555!important;white-space:nowrap}
#cfStk .sx-th[aria-pressed=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
#cfStk .sx-avg{margin:0 2px 6px;font-size:11px;color:#777}`;document.head.appendChild(st)}

/* ── v370 주식주문: [국내 | 해외] 나눠 보기 (검색할 때는 모두 보여요) ── */
let ST_OMK=(()=>{try{return localStorage.getItem('fridge-chef-stomk')||'KR'}catch(e){return 'KR'}})();
function omPaint(){const P0=$('#cfStk');if(!P0||ST_VIEW!=='order')return;const q=P0.querySelector('.st-q');if(!q)return;let seg=P0.querySelector('.om-seg');
  if(!seg){seg=document.createElement('div');seg.className='sh-seg om-seg';seg.setAttribute('role','tablist');q.after(seg)}
  const h=[['KR','국내'],['US','해외'],['CR','코인']].map(([k,l])=>`<button type="button" role="tab" data-stomk="${k}" aria-selected="${ST_OMK===k}">${l}</button>`).join('');if(seg.dataset.h!==h){seg.dataset.h=h;seg.innerHTML=h}
  const searching=!!(typeof ST_Q==='string'&&ST_Q.trim());seg.hidden=searching;
  P0.querySelectorAll('.st-list>li').forEach(li=>{const b=li.querySelector('[data-stsym]');if(!b){li.hidden=false;return}const x=find(b.dataset.stsym);li.hidden=!searching&&!!x&&(x.mkt!==ST_OMK)})}
{const _sp6=stPaint;stPaint=function(){const r=_sp6.apply(this,arguments);try{omPaint()}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#cfStk [data-stomk]');if(!b)return;e.preventDefault();ST_OMK=b.dataset.stomk;try{localStorage.setItem('fridge-chef-stomk',ST_OMK)}catch(x){}try{playSfx('tap')}catch(x){}omPaint()},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='stQ')setTimeout(()=>{try{omPaint()}catch(x){}},0)});
{const st=document.createElement('style');st.textContent=`#cfStk .om-seg{display:inline-flex;margin:0 0 8px}#cfStk .om-seg[hidden]{display:none!important}#cfStk .om-seg button{padding:5px 12px!important}#cfStk .st-list>li[hidden]{display:none!important}`;document.head.appendChild(st)}
/* v380 관심종목: 파티원이 즐겨찾기 해 둔 종목 구경하기
   · 내 관심종목은 파티 문서 stkfav[내 uid] 에 올려요(바뀔 때만 · 최대 60개) · 파티원 것은 보기만 해요 */
let SXW='me',SXF_LAST=null;
const sxfMe=()=>{try{return (typeof BE==='object'&&BE&&BE.uid)||''}catch(e){return ''}};
function sxfFriends(){try{if(!PARTY.id)return [];const F=PARTY.__stkfav||{},me=sxfMe(),N=PARTY.names||{};return Object.keys(N).filter(u=>u!==me&&Array.isArray(F[u])&&F[u].length).map(u=>({u,n:String(N[u]||'파티원').slice(0,8),L:F[u].filter(x=>typeof x==='string').slice(0,60)}))}catch(e){return []}}
async function sxfPush(){try{if(!PARTY.id||vis())return;const me=sxfMe();if(!me)return;const L=sp().fav.slice(0,60),k=JSON.stringify(L);const cur=JSON.stringify(((PARTY.__stkfav||{})[me])||[]);if(k===SXF_LAST&&k===cur)return;
  if(k===cur){SXF_LAST=k;return}SXF_LAST=k;const be=await backend();if(!be||!be.setFields)return;await be.setFields(PARTY.id,[[['stkfav',me],L.length?L:undefined]])}catch(e){SXF_LAST=null}}
setInterval(()=>{if(!document.hidden)sxfPush()},5000);
{const _arF=applyRemote;applyRemote=function(d){try{if(d&&typeof d==='object')PARTY.__stkfav=d.stkfav&&typeof d.stkfav==='object'?d.stkfav:{}}catch(e){}const r=_arF.apply(this,arguments);try{if(ST_VIEW==='fav'&&typeof SHOP_T!=='undefined'&&SHOP_T==='stk')sxPaint();setTimeout(sxfPush,800)}catch(e){}return r}}
{const _sxp=sxPaint;sxPaint=function(){const r=_sxp.apply(this,arguments);try{if(ST_VIEW!=='fav'||!SD)return r;const box=$('#cfStk>.stx');if(!box)return r;const F=sxfFriends();
  box.querySelectorAll(':scope>.sxf-who').forEach(x=>x.remove());if(SXW!=='me'&&!F.some(f=>f.u===SXW))SXW='me';
  if(F.length){const av=u=>{const a=(PARTY.avatars||{})[u];return a&&a.img?`<img src="${esc(a.img)}" alt="">`:''};
    box.insertAdjacentHTML('afterbegin',`<div class="sxf-who" role="tablist" aria-label="누구의 관심종목"><button type="button" role="tab" data-sxw="me" aria-selected="${SXW==='me'}">나</button>${F.map(f=>`<button type="button" role="tab" data-sxw="${esc(f.u)}" aria-selected="${SXW===f.u}">${av(f.u)}<span>${esc(f.n)}</span></button>`).join('')}</div>`);
    const ul0=box.querySelector('.sx-list');if(SXW==='me'&&ul0){const L=sp().fav.map(s=>find(s)).filter(Boolean);ul0.innerHTML=L.map(x=>sxRow(x,null)).join('')||'<li class="st-none">관심종목이 없어요<br><span>종목을 열고 ☆를 누르면 여기에 모여요</span></li>'}
    if(SXW!=='me'){const f=F.find(x=>x.u===SXW);const L=f.L.map(s=>find(s)).filter(Boolean);if(L.length<f.L.length)sxNeed();const ul=box.querySelector('.sx-list');if(ul)ul.innerHTML=L.map(x=>sxRow(x,null)).join('')||'<li class="st-none">시세를 불러오는 중이에요…</li>'}}}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#cfStk [data-sxw]');if(!b)return;e.preventDefault();e.stopPropagation();SXW=b.dataset.sxw;try{playSfx('select')}catch(x){}sxPaint()},true);
{const st=document.createElement('style');st.textContent=`
.sxf-who{display:flex;gap:6px;overflow-x:auto;margin:0 0 10px;padding:2px 0;scrollbar-width:none}.sxf-who::-webkit-scrollbar{display:none}
.sxf-who button{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;min-height:0!important;padding:5px 11px!important;border-radius:999px!important;border:1px solid #E6E6E6!important;background:#fff!important;font-size:11.5px!important;box-shadow:none!important;color:#555}
.sxf-who button[aria-selected=true]{background:var(--accent-point)!important;border-color:var(--accent-point)!important;color:var(--on-accent);font-weight:700}
.sxf-who img{width:18px;height:18px;object-fit:contain;image-rendering:pixelated}`;document.head.appendChild(st)}
/* v388 실시간: 서버(GitHub)가 장 중에는 1~2분마다 시세를 새로 올려요.
   raw 주소는 5분 동안 같은 내용을 돌려줘서, 「가장 최근 올린 판(커밋 번호)」을 1분마다 물어보고(바뀌지 않았으면 횟수에 안 세져요)
   바뀌었으면 그 판 주소로 바로 받아요 → 앱에는 올린 지 1~2분 안의 시세가 보여요 */
let ST_SHA='',ST_ETAG='',ST_SHA_BUSY=false,ST_SHA_OFF=0;
async function stShaPoll(){if(ST_SHA_BUSY||Date.now()<ST_SHA_OFF||document.hidden)return;ST_SHA_BUSY=true;
  try{const h={'Accept':'application/vnd.github+json'};if(ST_ETAG)h['If-None-Match']=ST_ETAG;
    const r=await fetch('https://api.github.com/repos/hooparkhoo-wq/naengtul_drrk/git/ref/heads/stock-data',{headers:h,cache:'no-store'});
    if(r.status===304)return;if(!r.ok){if(r.status===403||r.status===429)ST_SHA_OFF=Date.now()+15*60e3;return}
    ST_ETAG=r.headers.get('ETag')||'';const j=await r.json();const sha=j&&j.object&&j.object.sha;if(!sha||!/^[0-9a-f]{40}$/.test(sha)||sha===ST_SHA)return;
    const first=!ST_SHA;ST_SHA=sha;ST_BASE=`https://raw.githubusercontent.com/hooparkhoo-wq/naengtul_drrk/${sha}/`;ST_URL=ST_BASE+'stocks.json';
    for(const k in CHK)delete CHK[k];for(const k in TL)delete TL[k];QQ_AT=0;
    await sdLoad(true);await qLoad(true);try{stPaint()}catch(e){}try{if(typeof sxPaint==='function'&&ST_VIEW!=='order')sxPaint()}catch(e){}
  }catch(e){}finally{ST_SHA_BUSY=false}}
setInterval(()=>{try{if(typeof TAB!=='undefined'&&(TAB==='coin'||TAB==='invest')&&typeof SHOP_T!=='undefined'&&SHOP_T==='stk')stShaPoll()}catch(e){}},30e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)try{if((TAB==='coin'||TAB==='invest')&&SHOP_T==='stk')stShaPoll()}catch(e){}});
{const _stx=shopTab;shopTab=function(t){const r=_stx.apply(this,arguments);try{if(SHOP_T==='stk')setTimeout(stShaPoll,300)}catch(e){}return r}}
/* v392 가상 움직임: 실제 시세는 서버가 1시간마다 받아 와요. 그 사이에는 그 실제 값을 기준으로 2초마다 작게(±0.6% 안) 움직여요.
   · 장이 열린 시간(국내 평일 9:00~15:30 · 미국 뉴욕 평일 9:30~16:00)에만 움직이고, 닫히면 실제 마지막 값 그대로
   · 시간과 종목으로만 정해지는 움직임이라 누가 봐도 같은 값 · 사고팔 때도 이 값을 써요 · 새 실제 시세가 오면 거기서 다시 시작
   · 국내는 호가 단위로 끊어요 · 종목 상세에 「모의 시세」라고 적어 둬요 */
const SIM_ON=true,SIM_ALL=true;/* v394 장이 닫혀 있어도 늘 움직여요(사용자 요청) */
const sHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967296};
const sNoise=(k,n)=>{const x=Math.sin(k*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)};
const mktOpen=(m,now=new Date())=>{if(m==='CR')return true;try{const tz=m==='KR'?'Asia/Seoul':'America/New_York';const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(now);
  const g=t=>(f.find(p=>p.type===t)||{}).value;const wd=g('weekday'),hm=(+g('hour')%24)*60+(+g('minute'));if(wd==='Sat'||wd==='Sun')return false;return m==='KR'?hm>=540&&hm<930:hm>=570&&hm<960}catch(e){return false}};
const krTick=p=>p<2000?1:p<5000?5:p<20000?10:p<50000?50:p<200000?100:p<500000?500:1000;
function vNoise(k,x){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return (sNoise(k,i)*(1-u)+sNoise(k,i+1)*u)-.5}
function simD(k,T){return .4*vNoise(k,T/1500)+.27*vNoise(k+7,T/420)+.17*vNoise(k+13,T/110)+.1*vNoise(k+19,T/26)+.06*vNoise(k+23,T/8)}
function simPct(sym,t,t0){const k=sHash(sym)*1000;/* v403 실제 값을 받은 순간(t0)에 정확히 그 값이 되도록 차이만 써요 → 지난 1분봉도 자연스러운 흐름 */
  const A=.011+sHash(sym+'a')*.008;const d=A*2*(simD(k,t/1000)-simD(k,t0/1000));return Math.max(-.006,Math.min(.006,d))}/* v451 실제 시세에서 0.6% 넘게 벗어나지 않게 */
/* 한 시점의 모의 가격 (2초 단위로 같은 값) */
function simAt(x,t){const KR=x.mkt!=='US',tk=KR?krTick(x._a):0;
  /* v420 국내는 호가 칸(예: 2만~5만 원대는 50원)이 커서 움직임이 몇 칸뿐이면 1분봉이 바코드처럼 보였어요
     → 한 시간에 최소 10칸쯤은 오르내리게 폭을 키우고, 2초 흔들림은 느리고 작게(가끔 1칸) */
  const mul=KR?Math.max(1,10*tk/(x._a*.012)):1;let p=x._a*(1+simPct(x.sym,t,x._t0)*mul);
  if(KR){const nz=vNoise(sHash(x.sym)*977,t/30000)-vNoise(sHash(x.sym)*977,x._t0/30000);p=p+Math.round(nz*.8)*tk}
  else{const nz=vNoise(sHash(x.sym)*977,t/6000)-vNoise(sHash(x.sym)*977,x._t0/6000);p=p*(1+nz*.002)}
  const lim=KR?Math.max(.006,4*tk/x._a):.006;p=Math.max(x._a*(1-lim),Math.min(x._a*(1+lim),p));return x.mkt==='US'?Math.round(p*10000)/10000:Math.max(1,Math.round(p/krTick(p))*krTick(p))}
/* v397 1분봉: 최근 60분을 모의 가격으로 만든 캔들 · 마지막 봉은 2초마다 자라요 (실제와 다를 수 있어요) */
function simCandles(x){if(isCR(x)){crCandNeed(x,'m1');return x.s&&x.s.m1||null}if(!x||!isFinite(+x.price))return null;if(x._a==null){x._a=+x.price;x._c=+x.chg||0;x._cp=+x.chgPct||0;x._h=+x.high||x._a;x._l=+x.low||x._a;x._t0=((x.mt||(QQ&&QQ.ts)||0)*1000)||Date.now()}const now=Date.now(),m0=Math.floor(now/60000)*60000,N=60,WU=60,o={t:[],o:[],h:[],l:[],c:[],v:[],w:WU};const k=sHash(x.sym)*1000;
  /* v456 앞에 1시간을 더 만들어 두고(그리진 않아요) 이평선 · 볼린저가 처음부터 자연스럽게 이어지게 */
  for(let i=N+WU-1;i>=0;i--){const ms=m0-i*60000,end=i===0?now:ms+59999;let op=null,hi=-Infinity,lo=Infinity,cl=null;
    for(let t=ms;t<=end;t+=(i>=N?10000:2000)){const p=simAt(x,t);if(op==null)op=p;if(p>hi)hi=p;if(p<lo)lo=p;cl=p}
    if(op==null)continue;o.t.push(Math.floor(ms/1000));o.o.push(op);o.h.push(hi);o.l.push(lo);o.c.push(cl);o.v.push(Math.round((200+sNoise(k,ms/60000)*1800)*(1+Math.abs(cl-op)/(x._a*.001))))}
  return o}
function simTick(){if(!SIM_ON)return;const t=Date.now();const L=[];if(SD&&SD.list)L.push(...SD.list);for(const k in EXT){const x=EXT[k];if(x&&x.lite&&QQ&&x.mt!==QQ.ts){delete EXT[k];continue}L.push(x)}
  for(const x of L){if(!x||!isFinite(+x.price))continue;if(x.mkt==='CR'){x._sim=1;continue}if(x._a==null){x._a=+x.price;x._c=+x.chg||0;x._cp=+x.chgPct||0;x._h=+x.high||x._a;x._l=+x.low||x._a;x._t0=((x.mt||(QQ&&QQ.ts)||0)*1000)||t}
    if(!SIM_ALL&&!mktOpen(x.mkt)){if(x._sim){x.price=x._a;x.chg=x._c;x.chgPct=x._cp;x.high=x._h;x.low=x._l;x._sim=0}continue}
    const p=simAt(x,t);
    x.price=p;const pc=+x.prev||x._a;x.chg=p-pc;x.chgPct=pc?(p-pc)/pc*100:0;x.high=Math.max(x._h,p);x.low=Math.min(x._l,p);x._sim=1}
  /* 화면 숫자만 바꿔요(다시 그리지 않아서 입력 · 스크롤 그대로) → 숫자가 굴러가며 반짝 */
  if(typeof TAB!=='undefined'&&(TAB==='coin'||TAB==='invest')&&typeof SHOP_T!=='undefined'&&SHOP_T==='stk'&&!document.hidden){
    if(ST_VIEW==='hold'){try{stPaint()}catch(e){}}/* v399 보유 종목: 평가금액 · 손익까지 다시 계산해 그려요 */
    const H=(sp().hold)||{};
    document.querySelectorAll('#cfStk .st-row[data-stsym]').forEach(r=>{const x=find(r.dataset.stsym);if(!x||!x._sim)return;const b=r.querySelector('.st-pr b'),em=r.querySelector('.st-pr em');if(!b||!em||b._tk)return;
      const dec=((em.textContent.match(/\.(\d+)%/)||[,'0'])[1]).length||1;
      if(r.closest('.st-mine')){/* 보유 종목: 1주 값(원) · 평단 대비 */const h=H[r.dataset.stsym];if(!h)return;const now=coinPx(x),pct=h.avg?(now-h.avg)/h.avg*100:0;
        const bt=(isCR(x)?crF(now):fmtC(now))+'원';if(b.textContent!==bt)b.textContent=bt;const et=`${arrow(pct)}${pct>0?'+':''}${pct.toFixed(dec)}%`;if(em.textContent!==et){em.textContent=et;em.className=upCls(pct)}return}
      const bt=fmtP(x);if(b.textContent!==bt)b.textContent=bt;const et=`${arrow(x.chgPct)}${x.chgPct>0?'+':''}${(+x.chgPct||0).toFixed(dec)}%`;if(em.textContent!==et){em.textContent=et;em.className=upCls(x.chgPct)}});
    const ov=document.querySelector('#stOv.on .st-pm');if(ov&&ST_SEL){const x=find(ST_SEL);if(x&&x._sim){const b=ov.querySelector('b'),em=ov.querySelector('em');if(b&&!b._tk){const bt=fmtP(x);if(b.textContent!==bt)b.textContent=bt}
      if(em){const et=`${arrow(x.chg)} ${x.chgPct>0?'+':''}${(+x.chgPct||0).toFixed(1)}% (${x.chg>0?'+':''}${pF(x,x.chg)})`;if(em.textContent!==et){em.textContent=et;em.className=upCls(x.chg)}}
      if(ST_PER==='m1'){const cb=document.querySelector('#stOv.on .st-cbox');if(cb){try{cb.innerHTML=stSvg(simCandles(x),ST_TYPE,x)}catch(e){}}}
      const dt=document.querySelector('#stOv.on .st-dt em');if(dt&&!isCR(x)&&(SIM_ALL||mktOpen(x.mkt))&&!/모의 시세/.test(dt.textContent))dt.textContent=dt.textContent.replace(/ · 장 마감 · 마지막 가격/,'')+' · 모의 시세'}}}}
setInterval(()=>{try{simTick()}catch(e){}},2000);
/* ── v399 차트를 증권사 차트처럼: 흰 바탕 · 칸 줄 · 오른쪽 가격 축 · 지금 가격 꼬리표 · 이평선(5·20·60·120) · 볼린저 밴드 · 최고/최저 표시
   · 아래 칸: RSI(14)+Signal(9) · 거래량 · MACD(12,26)+Signal(9) · 날짜 · 빨강=오름 · 파랑=내림 ── */
const C2={up:'#E0261B',dn:'#1A5FD0',g:'#E9E9E9',ax:'#555',tag:'#1E7A4A'};
const MA2=[[5,'#2E7D32'],[20,'#E53935'],[60,'#C026D3'],[120,'#F59E0B']];
function ema(c,n){const o=new Array(c.length).fill(null);const k=2/(n+1);let e=null;for(let i=0;i<c.length;i++){const v=c[i];if(v==null)continue;e=e==null?v:v*k+e*(1-k);if(i>=n-1)o[i]=e}return o}
/* v456 차트 앞부분(워밍업)은 계산에만 쓰고 안 그려요: S.w 개만큼 앞을 잘라서 그리되, 이평선 · 볼린저 · RSI · MACD는 전체로 계산 */
let ST_CROP=null;const stCropWrap=f=>function(a,...r){if(ST_CROP&&a===ST_CROP.c2){const full=f.call(this,ST_CROP.c,...r);const cut=v=>Array.isArray(v)?v.slice(ST_CROP.w):v;return Array.isArray(full)?cut(full):full&&typeof full==='object'?Object.fromEntries(Object.entries(full).map(([kk,v])=>[kk,cut(v)])):full}return f.call(this,a,...r)};
function bband(c,n=20,m=2){const mid=sma(c,n),u=[],l=[];for(let i=0;i<c.length;i++){if(mid[i]==null){u.push(null);l.push(null);continue}let s2=0;for(let j=i-n+1;j<=i;j++)s2+=(c[j]-mid[i])**2;const sd=Math.sqrt(s2/n);u.push(mid[i]+m*sd);l.push(mid[i]-m*sd)}return {u,mid,l}}
const stInd0=stInd;stInd=function(){const I=stInd0();if(I.bb==null)I.bb=true;if(I.macd==null)I.macd=true;return I};
stSvg=function(S,type,x){if(!S||!S.c||S.c.length<2)return '<p class="st-nochart">차트 정보가 아직 없어요</p>';const ind=stInd();
  const n=S.c.length,hasV=S.v&&S.v.some(v=>v>0),showV=ind.vol&&hasV,showR=ind.rsi&&n>15,showM=ind.macd&&n>27;
  const W=360,AX=50,pw=W-AX,LT=22,PH=190,SUB=54,XB=16;const H=LT+PH+(showR?SUB:0)+(showV?SUB:0)+(showM?SUB:0)+XB;
  const US=x&&x.mkt==='US',CRx=isCR(x),fp=v=>US?(+v).toFixed(2):CRx?crF(v):Math.round(v).toLocaleString('ko-KR'),fa=v=>US?(+v).toFixed(2):CRx&&Math.abs(v)<1e6?crF(v):v>=1e6?(v/1e4).toFixed(0)+'만':Math.round(v).toLocaleString('ko-KR');
  const mas=ind.ma?MA2.map(([k,c])=>[k,c,sma(S.c,k)]).filter(([k])=>n>k-1||k<=20):[];const bb=ind.bb?bband(S.c):null;
  let lo=Math.min(...S.l),hi=Math.max(...S.h);const ext=a=>a&&a.forEach(v=>{if(v!=null){lo=Math.min(lo,v);hi=Math.max(hi,v)}});mas.forEach(m=>ext(m[2]));if(bb){ext(bb.u);ext(bb.l)}
  const pad=(hi-lo)*.08||hi*.01||1,mn=lo-pad,mx=hi+pad,X=i=>(i+.5)*pw/n,Y=v=>LT+(mx-v)/(mx-mn)*PH;const cw=Math.max(1,pw/n*.64);
  let o='';/* 세로 칸 줄 */const vx=[Math.floor(n/3),Math.floor(n*2/3)];
  /* 가격 칸 */
  o+=`<rect x="0" y="${LT}" width="${pw}" height="${PH}" class="c2-box"/>`;
  const steps=5;for(let i=1;i<steps;i++){const v=mn+(mx-mn)*(1-i/steps),y=Y(v);o+=`<line x1="0" x2="${pw}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" class="c2-g"/><text x="${W-3}" y="${(y+3).toFixed(1)}" class="c2-ax" text-anchor="end">${fa(v)}</text>`}
  const line=(a,col,w=1)=>{const p=[];a.forEach((v,i)=>{if(v!=null)p.push(`${X(i).toFixed(1)},${Y(v).toFixed(1)}`)});return p.length>1?`<polyline points="${p.join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>`:''};
  if(bb)o+=line(bb.u,'#E53935',.9)+line(bb.mid,'#2E7D32',.9)+line(bb.l,'#C026D3',.9);
  mas.forEach(([k,c,a])=>{o+=line(a,c,1)});
  if(type==='candle'){for(let i=0;i<n;i++){const op=S.o[i],c=S.c[i],up=c>=op,col=up?C2.up:C2.dn,x0=X(i),y1=Y(Math.max(op,c)),y2=Y(Math.min(op,c));
      o+=`<line x1="${x0.toFixed(1)}" x2="${x0.toFixed(1)}" y1="${Y(S.h[i]).toFixed(1)}" y2="${Y(S.l[i]).toFixed(1)}" stroke="${col}" stroke-width="1"/><rect x="${(x0-cw/2).toFixed(1)}" y="${y1.toFixed(1)}" width="${cw.toFixed(1)}" height="${Math.max(1.2,y2-y1).toFixed(1)}" fill="${col}"/>`}}
  else{const col=S.c[n-1]>=S.c[0]?C2.up:C2.dn;o+=line(S.c,col,1.6)}
  /* 최고 · 최저 */const last=S.c[n-1];let hiI=0,loI=0;for(let i=1;i<n;i++){if(S.h[i]>S.h[hiI])hiI=i;if(S.l[i]<S.l[loI])loI=i}
  const tl=t=>{const d=new Date(t*1000);return (ST_PER==='d'||ST_PER==='m1')?`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`:ST_PER==='M'||ST_PER==='W'?`${String(d.getFullYear()).slice(2)}/${String(d.getMonth()+1).padStart(2,'0')}`:`${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`};
  const note=(i,v,top)=>{const pct=last?((last-v)/v*100):0;const xx=X(i),left=xx>pw*.55;const tx=`${fp(v)}(${pct>0?'+':''}${pct.toFixed(2)}%, ${tl(S.t[i])})`;const yy=top?Y(v)-3:Y(v)+9;
    return `<text x="${(left?xx-4:xx+4).toFixed(1)}" y="${yy.toFixed(1)}" class="c2-note" fill="${top?C2.up:C2.dn}" text-anchor="${left?'end':'start'}">${left?'':(top?'← ':'← ')}${tx}${left?' →':''}</text>`};
  o+=note(hiI,S.h[hiI],true)+note(loI,S.l[loI],false);
  /* 지금 가격 꼬리표 */const ly=Y(last),chg=S.c[0]?(last-(S.c[n-2]??last))/(S.c[n-2]||last)*100:0;
  o+=`<line x1="0" x2="${pw}" y1="${ly.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="${C2.tag}" stroke-width=".6" stroke-dasharray="2 2"/><path d="M${pw} ${ly.toFixed(1)} l5 -9 h${AX-5} v18 h-${AX-5} z" fill="${C2.tag}"/><text x="${pw+7}" y="${(ly+3.2).toFixed(1)}" class="c2-tag">${fp(last)}</text>`;
  /* 범례 */let lg='',lx=2;const item=(t,c)=>{const w=[...t].reduce((a,ch)=>a+(/[가-힣]/.test(ch)?8.6:4.9),0)+13;const s=`<rect x="${lx}" y="5" width="6" height="6" fill="${c}"/><text x="${lx+8}" y="11" class="c2-lg" fill="${c}">${t}</text>`;lx+=w;return s};
  mas.forEach(([k,c])=>{lg+=item(String(k),c)});if(bb){lg+=item('BB 상한(20,2)','#E53935');lg+=item('중간','#2E7D32');lg+=item('하한','#C026D3')}
  let y0=LT+PH;
  const panel=(title,draw)=>{const top=y0,h=SUB;let s=`<rect x="0" y="${top}" width="${pw}" height="${h}" class="c2-box"/>`;s+=draw(top,h);s+=title(top);y0+=h;return s};
  if(showR){const r=rsi(S.c,14),sg=sma(r.map(v=>v==null?0:v),9).map((v,i)=>r[i]==null?null:v);o+=panel(t=>`<rect x="3" y="${t+4}" width="6" height="6" fill="#2E7D32"/><text x="11" y="${t+10}" class="c2-lg" fill="#2E7D32">RSI(14)</text><rect x="48" y="${t+4}" width="6" height="6" fill="#C026D3"/><text x="56" y="${t+10}" class="c2-lg" fill="#C026D3">Signal(9)</text>`,(t,h)=>{const RY=v=>t+4+(100-v)/100*(h-8);const pl=(a,c)=>{const p=[];a.forEach((v,i)=>{if(v!=null)p.push(`${X(i).toFixed(1)},${RY(v).toFixed(1)}`)});return p.length>1?`<polyline points="${p.join(' ')}" fill="none" stroke="${c}" stroke-width="1"/>`:''};
      const lv=r[n-1];return `<line x1="0" x2="${pw}" y1="${RY(70).toFixed(1)}" y2="${RY(70).toFixed(1)}" stroke="#E53935" stroke-width=".5"/><line x1="0" x2="${pw}" y1="${RY(30).toFixed(1)}" y2="${RY(30).toFixed(1)}" stroke="#E53935" stroke-width=".5"/>`+pl(sg,'#C026D3')+pl(r,'#2E7D32')+(lv!=null?`<path d="M${pw} ${RY(lv).toFixed(1)} l5 -8 h${AX-5} v16 h-${AX-5} z" fill="${C2.tag}"/><text x="${pw+7}" y="${(RY(lv)+3).toFixed(1)}" class="c2-tag">${lv.toFixed(2)}</text>`:'')})}
  if(showV){const vmax=Math.max(...S.v,1);o+=panel(t=>`<rect x="3" y="${t+4}" width="6" height="6" fill="#E53935"/><text x="11" y="${t+10}" class="c2-lg" fill="#E53935">거래량</text>`,(t,h)=>{let s='';for(let i=0;i<n;i++){const up=S.c[i]>=S.o[i],vh=S.v[i]/vmax*(h-14);s+=`<rect x="${(X(i)-cw/2).toFixed(1)}" y="${(t+h-vh).toFixed(1)}" width="${cw.toFixed(1)}" height="${vh.toFixed(1)}" fill="${up?C2.up:C2.dn}"/>`}
      const lv=S.v[n-1];s+=`<text x="${W-3}" y="${t+14}" class="c2-ax" text-anchor="end">${fa(vmax)}</text><path d="M${pw} ${(t+h-lv/vmax*(h-14)).toFixed(1)} l5 -8 h${AX-5} v16 h-${AX-5} z" fill="${C2.tag}"/><text x="${pw+7}" y="${(t+h-lv/vmax*(h-14)+3).toFixed(1)}" class="c2-tag">${fa(lv)}</text>`;return s})}
  if(showM){const e12=ema(S.c,12),e26=ema(S.c,26),m=S.c.map((_,i)=>e12[i]!=null&&e26[i]!=null?e12[i]-e26[i]:null);const sg=ema(m.map(v=>v==null?null:v),9);
    let a=0;m.forEach(v=>{if(v!=null)a=Math.max(a,Math.abs(v))});sg.forEach(v=>{if(v!=null)a=Math.max(a,Math.abs(v))});a=a||1;
    o+=panel(t=>`<rect x="3" y="${t+4}" width="6" height="6" fill="#E53935"/><text x="11" y="${t+10}" class="c2-lg" fill="#E53935">MACD(12,26)</text><rect x="66" y="${t+4}" width="6" height="6" fill="#2E7D32"/><text x="74" y="${t+10}" class="c2-lg" fill="#2E7D32">Signal(9)</text>`,(t,h)=>{const MY=v=>t+h/2+8-v/a*(h/2-10);const pl=(arr,c)=>{const p=[];arr.forEach((v,i)=>{if(v!=null)p.push(`${X(i).toFixed(1)},${MY(v).toFixed(1)}`)});return p.length>1?`<polyline points="${p.join(' ')}" fill="none" stroke="${c}" stroke-width="1"/>`:''};
      const lv=m[n-1];return `<line x1="0" x2="${pw}" y1="${MY(0).toFixed(1)}" y2="${MY(0).toFixed(1)}" stroke="#E53935" stroke-width=".5"/><text x="${W-3}" y="${(MY(0)+3).toFixed(1)}" class="c2-ax" text-anchor="end">0.00</text>`+pl(sg,'#2E7D32')+pl(m,'#E53935')+(lv!=null?`<path d="M${pw} ${MY(lv).toFixed(1)} l5 -8 h${AX-5} v16 h-${AX-5} z" fill="#E53935"/><text x="${pw+7}" y="${(MY(lv)+3).toFixed(1)}" class="c2-tag">${US?lv.toFixed(2):lv.toFixed(lv>=100||lv<=-100?0:2)}</text>`:'')})}
  let vg='';vx.forEach(i=>{vg+=`<line x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${LT}" y2="${y0}" class="c2-g"/>`});
  let xl='';[0,vx[0],vx[1],n-1].forEach((i,j)=>{xl+=`<text x="${j===3?W-3:X(i).toFixed(1)}" y="${H-4}" class="c2-x" text-anchor="${j===0?'start':j===3?'end':'middle'}">${tl(S.t[i])}</text>`});
  return `<svg class="st-chart c2" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(x?x.name:'')} 차트">${lg}${vg}${o}${xl}</svg>`};
{const st=document.createElement('style');st.textContent=`
#stOv .st-cbox{background:#fff!important;border:1px solid #DDD!important;border-radius:6px!important;padding:2px!important}
.st-chart.c2 .c2-box{fill:none;stroke:#D6D6D6;stroke-width:.7}.st-chart.c2 .c2-g{stroke:${C2.g};stroke-width:.6}
.st-chart.c2 text{font-family:"Pretendard",-apple-system,sans-serif}
.st-chart.c2 .c2-ax{font-size:8.5px;fill:${C2.ax}}.st-chart.c2 .c2-x{font-size:8.5px;fill:${C2.ax}}
.st-chart.c2 .c2-lg{font-size:8.5px;font-weight:500}.st-chart.c2 .c2-note{font-size:8px;font-weight:500}
.st-chart.c2 .c2-tag{font-size:8.5px;fill:#fff;font-weight:600}`;document.head.appendChild(st)}
/* ── v400 매수 · 매도가 되면 「체결되었습니다」 창 ── */
{const _stT=stTrade;stTrade=function(side){const P=sp(),n0=(P.hist||[]).length,top0=(P.hist||[])[0];const r=_stT.apply(this,arguments);try{const h=(sp().hist||[])[0];if(h&&h!==top0&&(sp().hist||[]).length>=n0)stDone(h)}catch(e){}return r}}
function stDone(h){const x=find(h.sym)||{name:h.sym,code:h.sym};const buy=h.side==='buy';let ov=document.getElementById('stDoneOv');
  if(!ov){ov=document.createElement('div');ov.id='stDoneOv';ov.className='std-ov';document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('[data-stdone]')){ov.classList.remove('on')}})}
  const amt=h.coins!=null?h.coins:Math.round(h.px*h.qty);
  ov.innerHTML=`<div class="std-card" role="alertdialog" aria-modal="true" aria-labelledby="stdT"><p class="std-ic ${buy?'up':'dn'}">${buy?'매수':'매도'}</p><h3 id="stdT">체결되었습니다</h3>
    <dl><div><dt>종목</dt><dd>${esc(x.name)} <em>${esc(x.code||'')}</em></dd></div><div><dt>구분</dt><dd class="${buy?'up':'dn'}">${buy?'매수':'매도'}</dd></div><div><dt>체결 수량</dt><dd>${qF(x,h.qty)}</dd></div><div><dt>체결 가격</dt><dd>${isCR(x)?crF(h.px):fmtC(h.px)}원</dd></div><div><dt>체결 금액</dt><dd><b>${fmtC(amt)}원</b></dd></div><div><dt>체결 시각</dt><dd>${new Date(h.t).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}</dd></div></dl>
    <button type="button" class="std-ok" data-stdone>확인</button></div>`;
  requestAnimationFrame(()=>ov.classList.add('on'));try{playSfx('success')}catch(e){}setTimeout(()=>{const b=ov.querySelector('.std-ok');b&&b.focus()},50)}
{const st=document.createElement('style');st.textContent=`
.std-ov{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;background:rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .18s}
.std-ov.on{opacity:1;pointer-events:auto}
.std-card{width:min(300px,86vw);padding:22px 20px 16px;border-radius:18px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.18);text-align:center;transform:translateY(8px) scale(.97);transition:transform .18s;font-family:"Pretendard",-apple-system,sans-serif}
.std-ov.on .std-card{transform:none}
.std-ic{display:inline-block;margin:0 0 6px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;color:#fff}.std-ic.up{background:#E0261B}.std-ic.dn{background:#1A5FD0}
.std-card h3{margin:0 0 14px;font-size:18px;font-weight:800;font-family:inherit}
.std-card dl{margin:0 0 16px;padding:10px 12px;border-radius:12px;background:#F7F7F7;text-align:left}
.std-card dl div{display:flex;justify-content:space-between;gap:10px;padding:4px 0;font-size:13px}.std-card dt{color:#888}.std-card dd{margin:0;font-weight:600;text-align:right}
.std-card dd em{font-style:normal;color:#999;font-weight:400;font-size:11px}.std-card dd.up{color:#E0261B}.std-card dd.dn{color:#1A5FD0}.std-card dd b{font-size:15px}
.std-ok{width:100%;min-height:0!important;padding:12px!important;border:0!important;border-radius:12px!important;background:var(--accent-point)!important;color:var(--on-accent)!important;font-size:15px!important;font-weight:800;box-shadow:none!important;font-family:inherit}`;document.head.appendChild(st)}
/* ── v400 보유 종목: 증권사 「주식 잔고」처럼 · 요약(매입/평가금액 · 총자산 · 평가손익 · 수익률) + 표(종목명·티커·구분 | 평가손익·수익률(원) | (외) | 잔고·매도가능수량) ── */
shPaint=function(){const P0=$('#cfStk');if(!P0||ST_VIEW!=='hold'||!SD)return;const P=sp();
  /* 인기 종목이 아닌 보유 종목도 보이게(전체 목록 · 시세를 먼저 받아요) */if((!DIR||!QQ)&&Object.values(P.hold||{}).some(h=>h&&h.qty>0)&&!shPaint._ld){shPaint._ld=1;Promise.all([dirLoad(),qLoad()]).then(()=>{shPaint._ld=0;try{stPaint()}catch(e){}},()=>{shPaint._ld=0})}
  const H=Object.entries(P.hold).filter(([,h])=>h.qty>0).map(([s,h])=>({s,h,x:find(s)})).filter(o=>o.x);if(!['ALL','KR','US','CR'].includes(ST_MKT))ST_MKT='ALL';
  const L=H.filter(o=>ST_MKT==='ALL'||o.x.mkt===ST_MKT);let cost=0,ev=0;L.forEach(o=>{cost+=o.h.avg*o.h.qty;ev+=coinPx(o.x)*o.h.qty});const pl=ev-cost,pct=cost?pl/cost*100:0;const S=stSum();
  const sgn=v=>v>0?'':v<0?'-':'';const sum=P0.querySelector('.st-sum,.sh-head');
  if(sum){const d=document.createElement('div');d.className='sh-head sh2';
    d.innerHTML=`<div class="sh2-seg" role="tablist">${[['ALL','전체'],['KR','국내'],['US','해외'],['CR','코인']].map(([k,l])=>`<button type="button" role="tab" data-stmkt="${k}" aria-selected="${ST_MKT===k}">${l}</button>`).join('')}</div>
      <div class="sh2-sum"><dl><dt>매입금액</dt><dd>${fmtC(cost)}</dd><dt>평가금액</dt><dd>${fmtC(ev)}</dd><dt>총자산</dt><dd>${fmtC(S.total)}</dd><dt>예수금</dt><dd>${fmtC(S.cash)}</dd></dl>
      <dl><dt>평가손익</dt><dd class="${upCls(pl)}">${sgn(pl)}${fmtC(Math.abs(pl))}</dd>${ALLV?`<dt>실현손익</dt><dd class="${upCls(Rl.pl)}">${sgn(Rl.pl)}${fmtC(Math.abs(Math.round(Rl.pl)))}</dd><dt>수익률 <i class="sh2-tip">판 것 포함 · 주식왕과 같아요</i></dt><dd class="${upCls(tp)}">${sgn(tp)}${Math.abs(tp).toFixed(2)}%</dd>`:`<dt>수익률</dt><dd class="${upCls(pl)}">${sgn(pct)}${Math.abs(pct).toFixed(2)}%</dd>`}</dl></div>`;sum.replaceWith(d)}
  const ul=P0.querySelector('.st-mine,.sh-list');if(!ul||ST_TAB!=='hold')return;ul.className='sh-list sh2-list';
  const head=`<li class="sh2-h" aria-hidden="true"><span><i>종목명</i><i>티커 · 구분</i></span><span><i>평가손익(원)</i><i>수익률(원)</i></span><span><i>평가손익(외)</i><i>수익률(외)</i></span><span><i>잔고수량</i><i>매도가능</i></span></li>`;
  ul.innerHTML=L.length?head+L.map(({s,h,x})=>{const now=coinPx(x),p=(now-h.avg)*h.qty,pp=h.avg?(now-h.avg)/h.avg*100:0;const us=x.mkt==='US';
    let fp='-',fpp='-',fc='';if(us){const avgU=h.avg*ST_WON/fx(),pu=(+x.price-avgU)*h.qty,ppu=avgU?(+x.price-avgU)/avgU*100:0;fp=`${sgn(pu)}${Math.abs(pu).toFixed(2)}`;fpp=`${sgn(ppu)}${Math.abs(ppu).toFixed(2)}%`;fc=upCls(pu)}
    const tk=us?x.sym:x.code,nm=String(x.name),qq=v=>isCR(x)?(+v).toLocaleString('ko-KR',{maximumFractionDigits:8}):fmtC(v);
    return `<li><button type="button" class="sh-row sh2-row" data-stsym="${esc(s)}"><span class="sh2-c1"><b class="${nm.length>7?'sm':''}">${esc(nm)}</b><em><span>${esc(tk)}</span><span class="sh2-cash">현금</span></em></span>
      <span class="sh2-c sh-px"><b class="${upCls(p)}">${sgn(p)}${fmtC(Math.abs(p))}</b><b class="${upCls(p)}">${sgn(pp)}${Math.abs(pp).toFixed(2)}%</b></span>
      <span class="sh2-c"><b class="${fc}">${fp}</b><b class="${fc}">${fpp}</b></span>
      <span class="sh2-c"><b>${qq(h.qty)}</b><b>${qq(Math.max(0,r8(h.qty-lockedQty(s))))}</b></span></button></li>`}).join('')
    :`<li class="st-none">${ST_MKT==='CR'?'코인이':(ST_MKT==='US'?'해외 ':ST_MKT==='KR'?'국내 ':'')+'주식이'} 아직 없어요<br><span>「주문」에서 종목을 골라 사 보세요</span></li>`};
{const st=document.createElement('style');st.textContent=`
#cfStk .sh2{margin:0 0 10px;padding:0 0 12px;border-bottom:1px solid #E5E5E5}
#cfStk .sh2-seg{display:inline-flex;margin:0 0 12px;border:1px solid #DDD;border-radius:8px;overflow:hidden}
#cfStk .sh2-seg button{min-height:0!important;padding:6px 14px!important;border:0!important;border-radius:0!important;background:#fff!important;box-shadow:none!important;font-size:12.5px!important;color:#999!important}
#cfStk .sh2-seg button+button{border-left:1px solid #DDD!important}
#cfStk .sh2-seg button[aria-selected=true]{background:#666!important;color:#fff!important;font-weight:600}
#cfStk .sh2-sum{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px}
#cfStk .sh2-sum dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:7px 8px;align-items:baseline}
#cfStk .sh2-sum dt{font-size:12.5px;color:#777}#cfStk .sh2-sum dd{margin:0;text-align:right;font-size:14px;font-variant-numeric:tabular-nums;color:#222}
#cfStk .sh2-list{list-style:none;margin:0;padding:0}
#cfStk .sh2-h,#cfStk .sh2-row{display:grid!important;grid-template-columns:1.25fr 1fr 1fr .85fr;width:100%}
#cfStk .sh2-h{background:#F3F3F3;border-top:1px solid #DDD;border-bottom:1px solid #DDD}
#cfStk .sh2-h span{display:flex;flex-direction:column;align-items:center;gap:6px;padding:7px 4px;border-left:1px solid #E2E2E2}#cfStk .sh2-h span:first-child{border-left:0}
#cfStk .sh2-h i{font-style:normal;font-size:10.5px;color:#777;white-space:nowrap}
#cfStk .sh2-row{min-height:0!important;padding:0!important;border:0!important;border-bottom:1px solid #E5E5E5!important;border-radius:0!important;background:#fff!important;box-shadow:none!important;text-align:left}
#cfStk .sh2-row>span{display:flex;flex-direction:column;justify-content:space-between;gap:8px;padding:9px 6px;border-left:1px solid #EEE}#cfStk .sh2-row>span:first-child{border-left:0;background:#FAFAFA}
#cfStk .sh2-c1 b{font-size:14.5px;font-weight:700;color:#111;line-height:1.2;word-break:keep-all}#cfStk .sh2-c1 b.sm{font-size:11.5px;font-weight:600}
#cfStk .sh2-c1 em{display:flex;justify-content:space-between;font-style:normal;font-size:11px;color:#777}#cfStk .sh2-cash{color:#3FA34D;font-weight:600}
#cfStk .sh2-c{align-items:flex-end}#cfStk .sh2-c b{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;color:#222;white-space:nowrap}
#cfStk .sh2-row .up{color:#E0261B!important}#cfStk .sh2-row .dn{color:#1A5FD0!important}
.std-card,.std-card *{font-family:"Pretendard",-apple-system,"Apple SD Gothic Neo",sans-serif!important}.std-ok:focus,.std-ok:focus-visible{outline:none!important;box-shadow:none!important}`;document.head.appendChild(st)}
/* ── v402 진짜 주문처럼: 매수 · 매도를 걸면 바로 체결되지 않고 「지정가 주문」으로 접수돼요
   · 주문 화면: 왼쪽 호가(매도 잔량 파랑 · 매수 잔량 빨강 · 지금 가격 빨간 테두리, 누르면 그 가격으로) · 오른쪽 보통가(지정가) · 수량(− + · 10/25/50%/최대 · 숫자 누르면 수량 계산기) · 가능수량 · 예상금액
   · 매수/매도 → 「주문 확인」 → 접수 → 모의 시세가 지정가에 닿으면 체결(매수: 시세 ≤ 지정가 · 매도: 시세 ≥ 지정가) → 「체결되었습니다」
   · 매수는 접수할 때 금액을 잡아 두고(체결가가 더 싸면 차액 돌려줘요) · 매도는 그 수량을 묶어 둬요 · 미체결은 「정정/취소」에서 취소 ── */
const ORD={side:'buy',px:null,qty:1,tab:'buy',sym:'',keypad:false,kbuf:''};
const oNative=x=>isCR(x)?+x.price:x.mkt==='US'?Math.round((+x.price)*100)/100:+x.price;
const oTick=(x,p)=>isCR(x)?crTick(p):x.mkt==='US'?.01:krTick(p);
const oRound=(x,p)=>isCR(x)?crRound(p):x.mkt==='US'?Math.round(p*100)/100:Math.max(1,Math.round(p/krTick(p))*krTick(p));
const oCoins=(x,p)=>isCR(x)?p:Math.round((x.mkt==='US'?p*fx():p)/ST_WON);
const oFmt=(x,p)=>isCR(x)?crF(p):x.mkt==='US'?(+p).toFixed(2):Math.round(p).toLocaleString('ko-KR');
const oCur=x=>x.mkt==='US'?'USD':'원';
function ords(){const P=sp();P.ord=Array.isArray(P.ord)?P.ord:[];return P.ord}
function lockedQty(sym){return ords().filter(o=>o.sym===sym&&o.side==='sell').reduce((a,o)=>a+o.qty,0)}
function canQty(x,side,px){const P=sp();if(isCR(x)){if(side==='sell'){const h=P.hold[x.sym];return Math.max(0,r8(((h&&h.qty)||0)-lockedQty(x.sym)))}const cash=(typeof CO==='object'&&CO.b)||0;return px>0?r8(cash/(px*CR_FB)):0}if(side==='sell'){const h=P.hold[x.sym];return Math.max(0,Math.floor(((h&&h.qty)||0)-lockedQty(x.sym)))}const c=oCoins(x,px);return c>0?Math.floor(((typeof CO==='object'&&CO.b)||0)/c):0}
function bookRows(x){const p0=oNative(x),t=oTick(x,p0),k=sHash(x.sym)*1000,m=Math.floor(Date.now()/4000),rows=[];
  for(let i=5;i>=-5;i--){if(i===0){rows.push({p:p0,cur:true,q:Math.round(3000+sNoise(k,m)*40000)});continue}const p=oRound(x,p0+i*t);rows.push({p,ask:i>0,bid:i<0,q:Math.round(2000+sNoise(k+i*3.1,m+i)*48000)})}
  const prev=+x.prev||p0;rows.forEach(r=>{r.pct=prev?(r.p-prev)/prev*100:0});return rows}
function ordOpen(side){const x=find(ST_SEL);if(!x)return;if(vis()){toast('내 홈피로 돌아와서 거래해 주세요');return}ORD.sym=x.sym;ORD.side=side;ORD.tab=side;ORD.px=oNative(x);ORD.qty=1;ORD.keypad=false;if(isCR(x)){ORD.mk=true;crDefault(x)}
  let ov=document.getElementById('stOrd');if(!ov){ov=document.createElement('div');ov.id='stOrd';ov.className='so-ov';document.body.appendChild(ov)}ov.classList.add('on');ordPaint()}
function ordPaint(){const ov=document.getElementById('stOrd');if(!ov||!ov.classList.contains('on'))return;const x=find(ORD.sym);if(!x)return;
  if(ORD.px==null)ORD.px=oNative(x);const CR=isCR(x);if(CR)ORD.qty=crQty(x);const buy=ORD.tab==='buy',sell=ORD.tab==='sell',P=sp(),cur=oNative(x),chg=+x.chg||0,pct=+x.chgPct||0,cls=upCls(chg);
  const can=canQty(x,ORD.tab,CR?crPx(x):ORD.px);const est=ORD.px*ORD.qty,estW=CR?crEst(x):oCoins(x,ORD.px)*ORD.qty;const pend=ords();
  const tabs=[['buy','매수'],['sell','매도'],['pend',`정정/취소${pend.length?` ${pend.length}`:''}`]];
  const book=bookRows(x);const qmax=Math.max(...book.map(r=>r.q));
  ov.classList.toggle('is-cr',CR);ov.innerHTML=`<div class="so-sheet" role="dialog" aria-modal="true" aria-label="${esc(x.name)} 주문">
  <div class="so-hd"><button type="button" class="so-x" data-socl aria-label="닫기">‹</button><b>${esc(x.name)}</b></div>
  <div class="so-meta"><span class="so-tag">정규</span><span>${esc(x.mkt==='US'?x.sym:x.code)} | ${CR?`코인 · ${crSrcNm()} 실시간`:x.mkt==='US'?'미국':'국내'}</span></div>
  <div class="so-pr"><div><b class="${cls}">${oFmt(x,cur)}</b>${x.mkt==='US'?`<em class="${cls}">₩${fmtC(oCoins(x,cur))}</em>`:''}</div><div class="so-ch ${cls}"><span>${arrow(chg)} ${x.mkt==='US'?Math.abs(chg).toFixed(2):CR?crF(Math.abs(chg)):fmtC(Math.abs(chg))}</span><span>${Math.abs(pct).toFixed(2)}%</span></div><div class="so-vol"><span>${CR?fmtV(Math.round((x.vol||0)/1e8))+'억':fmtV(x.vol)}</span><span>${CR?'24시간 거래대금':'모의시간'}</span></div></div>
  <div class="so-tabs" role="tablist">${tabs.map(([k,l])=>`<button type="button" role="tab" data-sotab="${k}" aria-selected="${ORD.tab===k}">${l}</button>`).join('')}</div>
  ${ORD.tab==='pend'?`<ul class="so-pend">${pend.length?pend.map(o=>{const y=find(o.sym)||{name:o.sym,mkt:o.mkt||'KR'};return `<li><div><b>${esc(y.name)}</b><em class="${o.side==='buy'?'up':'dn'}">${o.side==='buy'?'매수':'매도'}</em></div><div><span>${oFmt(y,o.px)} ${oCur(y)} · ${qF(y,o.qty)}</span><span class="so-wait">미체결</span></div><button type="button" class="so-cxl" data-socxl="${esc(o.id)}">취소</button></li>`}).join(''):'<li class="so-none">미체결 주문이 없어요</li>'}</ul>`:`
  <div class="so-body"><div class="so-book"><div class="so-bh"><span>호가</span><span>잔량</span></div>${book.map(r=>`<button type="button" class="so-row${r.ask?' ask':''}${r.bid?' bid':''}${r.cur?' cur':''}" data-sopx="${r.p}"><span class="so-p ${upCls(r.p-(+x.prev||r.p))}"><b>${oFmt(x,r.p)}</b><i>${r.pct.toFixed(2)}%</i></span><span class="so-q"><i style="width:${Math.round(r.q/qmax*100)}%"></i><b>${CR?(r.q*1e4/r.p).toLocaleString('ko-KR',{maximumFractionDigits:3}):r.q.toLocaleString('ko-KR')}</b></span></button>`).join('')}</div>
  ${CR?crFormHTML(x,can):`<div class="so-form"><div class="so-cash"><span class="on">현금</span><span>대출</span></div>
    <div class="so-box"><p class="so-lb">보통가(지정가)</p><div class="so-in"><b>${oFmt(x,ORD.px)}</b><small>${oCur(x)}</small><button type="button" data-sopm="-1" aria-label="가격 내리기">−</button><button type="button" data-sopm="1" aria-label="가격 올리기">+</button></div></div>
    <div class="so-box"><p class="so-lb"><b>수량</b></p><div class="so-in"><button type="button" class="so-qv" data-sokp><b>${fmtC(ORD.qty)}</b><small>주</small></button><button type="button" data-soqm="-1" aria-label="수량 줄이기">−</button><button type="button" data-soqm="1" aria-label="수량 늘리기">+</button></div>
      <div class="so-pc">${[['.1','10%'],['.25','25%'],['.5','50%'],['1','최대']].map(([v,l])=>`<button type="button" data-sopc="${v}">${l}</button>`).join('')}</div></div>
    <p class="so-can"><span>가능수량</span><u>${fmtC(can)}주</u></p>
    <div class="so-est"><span>예상금액</span><b>${x.mkt==='US'?est.toFixed(2)+'USD':fmtC(estW)+'원'}</b>${x.mkt==='US'?`<em>${fmtC(estW)}원</em>`:''}</div>
    <button type="button" class="so-go ${buy?'buy':'sell'}" data-sogo ${(!(ORD.qty>0)||ORD.qty>can)?'disabled':''}>${buy?'매수':'매도'}</button>`}</div></div>`}
  </div>${ORD.confirm?ordConfirmHTML(x):''}${ORD.keypad?ordKeypadHTML(x):''}`}
function ordConfirmHTML(x){if(isCR(x))return crConfirmHTML(x);const buy=ORD.tab==='buy',est=ORD.px*ORD.qty,estW=oCoins(x,ORD.px)*ORD.qty;return `<div class="so-cf"><div class="so-cfc"><h3>${buy?'매수':'매도'} 주문 확인</h3><div class="so-cfn"><i>${esc(String(x.name).slice(0,1))}</i><b>${esc(x.name)}</b><em>${esc(x.mkt==='US'?x.sym:x.code)}</em></div>
  <dl><div><dt>${buy?'매수':'매도'}단가</dt><dd>${oFmt(x,ORD.px)}${oCur(x)}</dd></div><div><dt>${buy?'매수':'매도'}수량</dt><dd>${fmtC(ORD.qty)}주</dd></div><div><dt>국가/시장</dt><dd>${x.mkt==='US'?'미국':'한국/'+(/\.KQ$/.test(x.sym)?'코스닥':'코스피')}</dd></div><div><dt>매매유형</dt><dd>보통가(지정가)</dd></div></dl>
  <div class="so-cft"><span>총 예상 ${buy?'매수':'매도'}금액</span><b>${x.mkt==='US'?est.toFixed(2)+' USD':fmtC(estW)+'원'}</b>${x.mkt==='US'?`<em>${fmtC(estW)}원</em>`:''}</div>
  <div class="so-cfb"><button type="button" data-socfno>취소</button><button type="button" class="${buy?'buy':'sell'}" data-socfok>${buy?'매수':'매도'} 진행하기</button></div></div></div>`}
function ordKeypadHTML(x){if(isCR(x))return crKeypadHTML(x);const keys=['1','2','3','C','4','5','6','가능','7','8','9','1/2','00','0','⌫','1/3'];return `<div class="so-cf"><div class="so-kp"><h3>수량 계산기</h3>
  <div class="so-kr"><span>수량</span><div class="so-kv on"><b>${ORD.kbuf||'0'}</b><small>주</small></div></div><div class="so-kr"><span>단가</span><div class="so-kv"><b>${oFmt(x,ORD.px)}</b><small>${oCur(x)}</small></div></div><div class="so-kr"><span>금액</span><div class="so-kv"><b>${x.mkt==='US'?((+ORD.kbuf||0)*ORD.px).toFixed(2):fmtC((+ORD.kbuf||0)*oCoins(x,ORD.px))}</b><small>${oCur(x)}</small></div></div>
  <div class="so-keys">${keys.map(k=>`<button type="button" data-sok="${k}">${k}</button>`).join('')}</div><div class="so-cfb"><button type="button" data-sokno>취소</button><button type="button" class="ok" data-sokok>확인</button></div></div></div>`}
function ordPlace(){const x=find(ORD.sym);if(!x)return;if(isCR(x))return crPlace(x);const P=sp(),d=today();if(P.day.d!==d)P.day={d,n:0};if(P.day.n>=ST_DAY_MAX){toast(`오늘은 ${ST_DAY_MAX}번까지 주문할 수 있어요`);return false}
  const side=ORD.tab,qty=ORD.qty,px=ORD.px;if(!(qty>0))return false;
  /* v430 실제 거래소처럼 가격 제한폭(현재가 ±30%) 밖의 주문은 받지 않아요 */
  {const cur=oNative(x);if(!(cur>0)){toast('시세를 불러오는 중이에요 · 잠시 뒤에 주문해 주세요');return false}if(!(px>0)||px<cur*.7||px>cur*1.3){toast('주문 가격은 현재가의 ±30% 안에서만 낼 수 있어요');try{playSfx('error')}catch(e){}return false}}if(qty>canQty(x,side,px)){toast(side==='buy'?'원이 모자라요':'팔 수 있는 수량보다 많아요');return false}
  const o={id:'o'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),sym:x.sym,mkt:x.mkt,side,px,qty,t:Date.now(),res:0,ref:oNative(x)};
  if(side==='buy'){const res=oCoins(x,px)*qty;if(!coSpend(res,`주식 매수 주문 · ${x.name} ${qty}주`)){toast('원이 모자라요');return false}o.res=res}
  ords().push(o);P.day.n++;spSave();try{playSfx('tap')}catch(e){}toast(`${side==='buy'?'매수':'매도'} 주문이 접수됐어요 · 체결되면 알려 드려요`);return true}
/* v452 판 것 수익(실현손익): 팔 때마다 「판 금액 − 산 값(평단×수량)」을 쌓아 둬요 · 처음 한 번은 거래 내역으로 계산해요 */
function spRl(){const P=sp();if(P.rl&&P.rl.v===1)return P.rl;const A={},rl={v:1,pl:0,c:0};
  for(const r of (P.hist||[]).slice().reverse()){if(!r||!r.sym||!(r.qty>0))continue;const a=A[r.sym]||(A[r.sym]={q:0,c:0});
    if(r.side==='buy'){a.q+=r.qty;a.c+=+r.coins||0}else if(r.side==='sell'&&a.q>0){const q=Math.min(r.qty,a.q),cst=a.c*q/a.q;rl.pl+=(+r.coins||0)*(q/r.qty)-cst;rl.c+=cst;a.c-=cst;a.q-=q}}
  P.rl=rl;try{spSave()}catch(e){}return rl}
function spRlAdd(h,qty,coins){try{const rl=spRl(),cst=(+h.avg||0)*qty;rl.pl+=coins-cst;rl.c+=cst}catch(e){}}
function ordFill(o,x){if(isCR(x))return crFill(o,x);const P=sp(),qty=o.qty,now=oNative(x),coins=oCoins(x,now)*qty,id='t'+Date.now().toString(36);
  if(o.side==='buy'){const refund=Math.max(0,o.res-coins);if(refund>0)coEarn(null,refund,`주식 매수 차액 · ${x.name}`);const h=P.hold[x.sym]||{qty:0,avg:0};const nq=Math.round((h.qty+qty)*100)/100;h.avg=Math.round((h.avg*h.qty+coins)/nq*100)/100;h.qty=nq;P.hold[x.sym]=h}
  else{const h=P.hold[x.sym];if(!h||h.qty<qty-1e-9)return;spRlAdd(h,qty,coins);if(coins>0)coEarn(null,coins,`주식 매도 · ${x.name} ${qty}주`);h.qty=Math.round((h.qty-qty)*100)/100;if(h.qty<=0)delete P.hold[x.sym]}
  const rec={id,t:Date.now(),sym:x.sym,side:o.side,qty,px:oCoins(x,now),won:Math.round(wonOf(x)*1)||0,coins};P.hist.unshift(rec);P.hist=P.hist.slice(0,100);spSave();stDone(rec);try{stPaint();stDetailPaint()}catch(e){}}
function ordTick(){const L=ords();if(!L.length)return;const now=Date.now();let ch=false;
  for(const o of L.slice()){if(now-o.t<3000)continue;const x=find(o.sym);if(!x||!isFinite(+x.price))continue;const p=oNative(x);
    /* v430 시세가 아직 안 왔거나(0원) 이상한 값이면 체결하지 않아요(예전엔 0원으로 잡혀 아무리 낮은 매수가도 바로 체결됐어요) */
    if(!(p>0)||(o.ref>0&&(p<o.ref*.5||p>o.ref*2)))continue;
    if((o.side==='buy'&&p<=o.px+1e-9)||(o.side==='sell'&&p>=o.px-1e-9)){sp().ord=ords().filter(v=>v!==o);ch=true;ordFill(o,x)}}
  if(ch)spSave();ordPaint()}
setInterval(()=>{try{ordTick()}catch(e){}},2000);
stTrade=function(side){ordOpen(side)};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#stOrd [data-socl],#stOrd [data-sotab],#stOrd [data-sopx],#stOrd [data-sopm],#stOrd [data-soqm],#stOrd [data-sopc],#stOrd [data-sogo],#stOrd [data-socfok],#stOrd [data-socfno],#stOrd [data-socxl],#stOrd [data-sokp],#stOrd [data-sok],#stOrd [data-sokok],#stOrd [data-sokno],#stOrd [data-somk]');
  const ov=document.getElementById('stOrd');if(!t){if(ov&&e.target===ov){ov.classList.remove('on')}return}e.preventDefault();e.stopPropagation();const D=t.dataset,x=find(ORD.sym);if(!x)return;
  if(D.socl!==undefined){ov.classList.remove('on');return}
  if(isCR(x)&&crClick(D,x)){try{playSfx('tap')}catch(z){}ordPaint();return}
  if(D.sotab){ORD.tab=D.sotab;if(D.sotab!=='pend')ORD.side=D.sotab;ORD.qty=Math.max(1,Math.min(ORD.qty,canQty(x,ORD.tab,ORD.px)||1))}
  else if(D.sopx){ORD.px=+D.sopx}
  else if(D.sopm){ORD.px=oRound(x,ORD.px+(+D.sopm)*oTick(x,ORD.px))}
  else if(D.soqm){ORD.qty=Math.max(1,ORD.qty+(+D.soqm))}
  else if(D.sopc){ORD.qty=Math.max(1,Math.floor(canQty(x,ORD.tab,ORD.px)*(+D.sopc)))}
  else if(D.sogo!==undefined){ORD.confirm=true}
  else if(D.socfno!==undefined){ORD.confirm=false}
  else if(D.socfok!==undefined){ORD.confirm=false;const pr=ordPlace();if(pr===true){ORD.tab='pend'}}
  else if(D.socxl){const o=ords().find(v=>v.id===D.socxl);if(o){sp().ord=ords().filter(v=>v!==o);if(o.side==='buy'&&o.res>0)coEarn(null,o.res,'주식 주문 취소 · 돌려받음');spSave();toast('주문을 취소했어요')}}
  else if(D.sokp!==undefined){ORD.keypad=true;ORD.kbuf=String(ORD.qty)}
  else if(D.sokno!==undefined){ORD.keypad=false}
  else if(D.sokok!==undefined){const v=Math.floor(+ORD.kbuf||0);if(v>0)ORD.qty=v;ORD.keypad=false}
  else if(D.sok){const k=D.sok,can=canQty(x,ORD.tab,ORD.px);let b=ORD.kbuf==='0'?'':ORD.kbuf;if(/^\d+$/.test(k))b=(b+k).replace(/^0+/,'').slice(0,7);else if(k==='C')b='';else if(k==='⌫')b=b.slice(0,-1);else if(k==='가능')b=String(can);else if(k==='1/2')b=String(Math.floor(can/2));else if(k==='1/3')b=String(Math.floor(can/3));ORD.kbuf=b||'0'}
  try{playSfx('tap')}catch(z){}ordPaint()},true);
{const st=document.createElement('style');st.textContent=`
.so-ov{position:fixed;inset:0;z-index:9990;display:none;background:rgba(0,0,0,.35)}.so-ov.on{display:block}
html body #stOrd#stOrd,html body #stOrd#stOrd *,html body #stDoneOv#stDoneOv *{font-family:"Pretendard",-apple-system,"Apple SD Gothic Neo",sans-serif!important}
html body #stOrd .up{color:#E0261B!important}html body #stOrd .dn{color:#1A5FD0!important}html body #stOrd .so-tabs button[aria-selected=true]{background:none!important}html body #stOrd .so-pr b{color:inherit}html body #stOrd .so-pr div:first-child b.up{color:#E0261B!important}html body #stOrd .so-pr div:first-child b.dn{color:#1A5FD0!important}
.so-sheet{position:absolute;inset:0;max-width:520px;margin:0 auto;background:#fff;overflow-y:auto;padding:10px 0 24px}
.so-hd{display:flex;align-items:center;gap:8px;padding:4px 14px}.so-hd b{font-size:19px;font-weight:800}
.so-x{min-height:0!important;padding:0 6px!important;border:0!important;background:none!important;box-shadow:none!important;font-size:28px!important;line-height:1}
.so-meta{display:flex;gap:8px;align-items:center;padding:6px 16px 2px;font-size:13px;color:#777}.so-tag{padding:1px 8px;border:1px solid #CCC;border-radius:999px;font-size:11px}
.so-pr{display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:end;padding:4px 16px 12px;border-bottom:1px solid #EEE}
.so-pr b{display:block;font-size:30px;font-weight:800;letter-spacing:-.5px}.so-pr em{font-style:normal;font-size:13px}
.so-ch,.so-vol{display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-size:13.5px;font-weight:600}.so-vol{color:#555;font-weight:400}
.so-tabs{display:flex;border-bottom:1px solid #DDD}.so-tabs button{flex:1;min-height:0!important;padding:12px 0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;font-size:15px!important;color:#999!important}
.so-tabs button[aria-selected=true]{color:#111!important;font-weight:800;box-shadow:inset 0 -3px 0 #111!important}
.so-body{display:grid;grid-template-columns:44% 1fr;gap:0}
.so-book{border-right:1px solid #EEE}.so-bh{display:grid;grid-template-columns:1fr 1fr;font-size:11px;color:#999;text-align:center;padding:6px 0;border-bottom:1px solid #EEE}
.so-row{display:grid!important;grid-template-columns:1fr 1fr;width:100%;min-height:0!important;padding:0!important;border:0!important;border-bottom:1px solid #fff!important;border-radius:0!important;box-shadow:none!important;background:#fff!important}
.so-row.ask{background:#EEF4FC!important}.so-row.bid,.so-row.cur{background:#FCEEEE!important}.so-row.cur{outline:2px solid #E0261B;outline-offset:-2px}
.so-p{display:flex;flex-direction:column;align-items:flex-end;padding:5px 6px}.so-p b{font-size:14px;font-weight:700}.so-p i{font-style:normal;font-size:10px;color:#666}
.so-q{position:relative;display:flex;justify-content:flex-end;align-items:flex-start;padding:5px 6px}.so-q i{position:absolute;left:0;top:0;bottom:0;background:rgba(26,95,208,.15)}.so-row.bid .so-q i,.so-row.cur .so-q i{background:rgba(224,38,27,.14)}
.so-q b{position:relative;font-size:12.5px;font-weight:600;color:#1A5FD0}.so-row.bid .so-q b,.so-row.cur .so-q b{color:#E0261B}
.so-form{display:flex;flex-direction:column;gap:10px;padding:10px 12px}
.so-cash{display:grid;grid-template-columns:1fr 1fr;padding:3px;border-radius:10px;background:#F1F1F1;font-size:13px;text-align:center}.so-cash span{padding:6px 0;color:#999}.so-cash .on{background:#fff;border-radius:8px;color:#111;font-weight:700}
.so-box{border:1px solid #DDD;border-radius:12px;padding:10px 12px}.so-lb{margin:0 0 6px;font-size:13px}
.so-in{display:flex;align-items:center;gap:6px}.so-in>b,.so-qv b{font-size:20px;font-weight:800}.so-in small,.so-qv small{font-size:12px;margin-right:auto}
.so-qv{display:flex;align-items:baseline;gap:4px;flex:1;min-height:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;text-align:left}
.so-in>button:not(.so-qv){width:30px;height:30px;min-height:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:22px!important;color:#666}
.so-pc{display:grid;grid-template-columns:repeat(4,1fr);margin-top:8px}.so-pc button{min-height:0!important;padding:4px 0!important;border:0!important;border-left:1px solid #EEE!important;border-radius:0!important;background:none!important;box-shadow:none!important;font-size:12px!important;color:#888}.so-pc button:first-child{border-left:0!important}
.so-can{display:flex;justify-content:space-between;margin:0;font-size:13px;color:#888}.so-can u{color:#555}
.so-est{display:grid;grid-template-columns:1fr auto;gap:2px 8px;align-items:baseline;font-size:13px}.so-est b{font-size:19px;font-weight:800}.so-est em{grid-column:2;font-style:normal;color:#888;text-align:right}
.so-go{min-height:0!important;padding:14px 0!important;border:0!important;border-radius:12px!important;box-shadow:none!important;font-size:18px!important;font-weight:800;color:#fff!important}.so-go.buy{background:#E0261B!important}.so-go.sell{background:#2775E8!important}.so-go:disabled{opacity:.45}
.so-pend{list-style:none;margin:0;padding:6px 14px}.so-pend li{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;padding:10px 0;border-bottom:1px solid #EEE}
.so-pend li>div{display:flex;gap:8px;align-items:baseline;font-size:13px}.so-pend li>div b{font-size:14.5px}.so-pend em{font-style:normal;font-weight:700}.so-wait{color:#E08A00;font-weight:600}
.so-cxl{grid-row:1/3;grid-column:2;min-height:0!important;padding:7px 14px!important;border:1px solid #DDD!important;border-radius:8px!important;background:#fff!important;box-shadow:none!important;font-size:13px!important}
.so-none{color:#999;font-size:13px;text-align:center;justify-content:center;display:block!important}
.so-cf{position:absolute;inset:0;background:rgba(0,0,0,.4);display:flex;align-items:flex-end;justify-content:center}
.so-cfc,.so-kp{width:100%;max-width:520px;background:#fff;border-radius:22px 22px 0 0;padding:22px 18px 0;overflow:hidden}
.so-cfc h3,.so-kp h3{margin:0 0 16px;text-align:center;font-size:20px;font-weight:700}.so-kp h3{text-align:left}
.so-cfn{display:flex;align-items:center;gap:10px;padding:14px;border-radius:14px;background:#F7F7F7;margin-bottom:14px}.so-cfn i{width:30px;height:30px;border-radius:50%;background:#333;color:#fff;display:grid;place-items:center;font-style:normal;font-size:13px}.so-cfn b{flex:1;font-size:15px;font-weight:600}.so-cfn em{font-style:normal;color:#999}
.so-cfc dl{margin:0;padding:0 2px 12px;border-bottom:1px solid #EEE}.so-cfc dl div{display:flex;justify-content:space-between;padding:7px 0;font-size:14.5px}.so-cfc dt{color:#888}.so-cfc dd{margin:0}
.so-cft{display:grid;grid-template-columns:1fr auto;align-items:baseline;padding:14px 2px 18px;font-size:14px;color:#888}.so-cft b{font-size:24px;font-weight:800;color:#111}.so-cft em{grid-column:2;text-align:right;font-style:normal}
.so-cfb{display:grid;grid-template-columns:1fr 2fr;margin:0 -18px}.so-cfb button{min-height:0!important;padding:18px 0!important;border:0!important;border-radius:0!important;box-shadow:none!important;font-size:18px!important;background:#E5E5E5!important;color:#333!important}
.so-cfb .buy{background:#E0261B!important;color:#fff!important}.so-cfb .sell{background:#2775E8!important;color:#fff!important}.so-cfb .ok{background:#86C440!important;color:#fff!important}
.so-kr{display:grid;grid-template-columns:48px 1fr;align-items:center;gap:8px;margin-bottom:10px;font-size:14px;color:#777}
.so-kv{display:flex;align-items:baseline;justify-content:flex-end;gap:6px;padding:10px 14px;border:1px solid #DDD;border-radius:12px}.so-kv.on{border-color:#86C440}.so-kv b{font-size:18px;color:#111}.so-kv small{color:#999}
.so-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:6px 0 14px}.so-keys button{min-height:0!important;padding:14px 0!important;border:0!important;border-radius:10px!important;background:#F0F0F0!important;box-shadow:none!important;font-size:18px!important;color:#222}
#stOv .st-buy{background:#E0261B!important;color:#fff!important}#stOv .st-sell{background:#2775E8!important;color:#fff!important;border:0!important}
html body #pgCoin #cfStk button,html body #pgCoin #cfStk input,html body #stOv#stOv button,html body #stOv#stOv input,.std-ov *{font-family:"Pretendard",-apple-system,"Apple SD Gothic Neo",sans-serif!important}`;document.head.appendChild(st)}
/* ── v418 컴퓨터에서 한글이 「ㄷㅏㅇㅜ」처럼 풀어져 써지던 문제
   글자를 조합하는 동안(입력기 조합 중) 화면을 다시 그리면 입력칸이 새로 만들어져 조합이 끊겼어요
   → 조합 중에는 다시 그리지 않고, 조합이 끝나면 그때 검색해요(시세 갱신으로 다시 그릴 때도 기다려요) ── */
let ST_COMP=false,ST_COMP_P=false;
document.addEventListener('compositionstart',e=>{if(e.target&&e.target.id==='stQ')ST_COMP=true},true);
document.addEventListener('compositionend',e=>{if(!(e.target&&e.target.id==='stQ'))return;ST_COMP=false;ST_COMP_P=false;ST_Q=e.target.value;const pos=e.target.selectionStart;stPaint();const n=$('#stQ');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}},true);
{const _spC=stPaint;stPaint=function(){if(ST_COMP&&document.activeElement&&document.activeElement.id==='stQ'){ST_COMP_P=true;return}return _spC.apply(this,arguments)}}
/* ── v419 매주 주식왕 랭킹 ──────────────────────────────────────
   · 한 주 = 월요일 0시 ~ 일요일 24시(한국 시간)
   · v422 수익률 = 보유 종목 화면과 같은 (평가금액 − 매입금액) ÷ 매입금액 · 매입금액이 1만 원 이상이어야 순위에 올라가요
   · 서버(stkrank)에 5분마다 올리고, 모두의 순위는 「주식왕」 탭에서 봐요 ── */
try{Object.assign(PXM,{crown:['............','............','K....KK....K','KK..K..K..KK','K.KK....KK.K','K..........K','K..........K','K..........K','KKKKKKKKKKKK','K..........K','KKKKKKKKKKKK','............']})}catch(e){}
(function(){const tabs=document.querySelector('#pgCoin .shop-tabs'),t=tabs&&tabs.querySelector('[data-shopt=stkt]');if(t&&!tabs.querySelector('[data-shopt=stkk]'))t.insertAdjacentHTML('afterend','<button type="button" class="chip" role="tab" data-shopt="stkk">주식왕</button>')})();
const KG_MIN=1;   /* v423 주식을 가진 사람은 모두 순위에 */
const kgWk=(off=0)=>{const d=new Date(Date.now()+9*3600e3-off*7*864e5);const w=(d.getUTCDay()+6)%7;const m=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-w));return m.toISOString().slice(0,10)};
const kgStart=wk=>Date.parse(wk+'T00:00:00+09:00');
function kgMine(){const P=sp(),wk=kgWk();if(!SD)return null;
  /* v421 인기 목록 밖 종목은 시세를 따로 받아야 해서, 받기 전엔 평가액이 0으로 잡혀 「−100%」가 됐어요 → 보유 종목 시세가 다 있을 때만 계산 */
  for(const [sy,h] of Object.entries(P.hold||{})){if(!h||!(h.qty>0))continue;const x=find(sy);if(!x||!(coinPx(x)>0)){try{Promise.all([dirLoad(),qLoad()]).then(()=>{if(ST_VIEW==='king')kgPaint()})}catch(e){}return null}}
  /* v422 순위는 「보유 종목」 화면의 수익률과 똑같이: (평가금액 − 매입금액) ÷ 매입금액 */
  /* v452 지금 가진 것 + 판 것 수익까지: (평가손익 + 실현손익) ÷ (지금 매입금액 + 판 것의 산 값) */
  const S=stSum(),Rl=spRl(),base=S.cost+Rl.c,pl=S.pl+Rl.pl;return {wk,base,pl,pct:base>0?pl/base*100:0}}
let KG={wk:'',L:null,prev:null,t:0,sent:'',busy:false};
async function kgPush(force){try{if(typeof VISIT!=='undefined'&&VISIT)return;if(!SD){try{await sdLoad()}catch(e){}}
  if(Object.entries(sp().hold||{}).some(([sy,h])=>h&&h.qty>0&&!find(sy))){try{await Promise.all([dirLoad(),qLoad()])}catch(e){}}
  const m=kgMine();if(!m||m.base<KG_MIN)return;const hold=Object.entries(sp().hold||{}).filter(([,h])=>h&&h.qty>0).slice(0,30).map(([s,h])=>({s,q:h.qty,a:h.avg}));const sig=m.wk+'|'+m.pct.toFixed(2)+'|'+Math.round(m.pl)+'|'+(typeof NICK!=='undefined'?NICK:'')+'|'+hold.map(h=>h.s+h.q).join(',');if(!force&&sig===KG.sent)return;
  const be=await backend();if(!be||typeof be.stkRankPut!=='function')return;await be.stkRankPut({wk:m.wk,nick:String(typeof NICK!=='undefined'&&NICK||'익명'),pct:m.pct,pl:m.pl,base:m.base,hold});KG.sent=sig}catch(e){}}
async function kgLoad(){if(KG.busy)return;KG.busy=true;try{const be=await backend();if(!be||typeof be.stkRankList!=='function'){KG.L=KG.L||[];return}
  const wk=kgWk(),pw=kgWk(1);const [a,b]=await Promise.all([be.stkRankList(wk).catch(()=>null),KG.prev&&KG.prevWk===pw?Promise.resolve(KG.prev):be.stkRankList(pw).catch(()=>null)]);
  KG.L=(a||[]).filter(x=>x.base>=KG_MIN).sort((x,y)=>y.pct-x.pct);KG.prev=(b||[]).filter(x=>x.base>=KG_MIN).sort((x,y)=>y.pct-x.pct);KG.prevWk=pw;KG.wk=wk;KG.t=Date.now();KG.me=be.uid||''}catch(e){KG.L=KG.L||[]}finally{KG.busy=false;kgPaint()}}
const kgPct=v=>`<b class="${v>0?'kg-up':v<0?'kg-dn':''}">${v>0?'+':''}${v.toFixed(2)}%</b>`;
const kgWon=v=>{const a=Math.abs(Math.round(v)),s=v>0?'+':v<0?'−':'';return s+(a>=1e8?(Math.round(a/1e7)/10)+'억':a>=1e4?Math.round(a/1e4).toLocaleString('ko-KR')+'만':a.toLocaleString('ko-KR'))+'원'};
function kgPaint(){const P0=$('#cfStk');if(!P0||ST_VIEW!=='king')return;let box=P0.querySelector(':scope>.stx');if(!box){box=document.createElement('div');box.className='stx';P0.appendChild(box)}
  const wk=kgWk(),t0=kgStart(wk),d0=new Date(t0+9*3600e3),d1=new Date(t0+6*864e5+9*3600e3);const md=d=>`${d.getUTCMonth()+1}/${d.getUTCDate()}`;
  const m=kgMine();const me=KG.me;let L=KG.L;
  /* 내 줄은 서버 값 대신 지금 값으로(보유 종목 화면과 같은 숫자) */
  if(L&&me&&m&&m.base>=KG_MIN){L=L.filter(x=>x.uid!==me).concat([{uid:me,nick:String(typeof NICK!=='undefined'&&NICK||'익명'),pct:m.pct,pl:m.pl,base:m.base,hold:Object.entries(sp().hold||{}).filter(([,h])=>h&&h.qty>0).map(([s,h])=>({s,q:h.qty,a:h.avg}))}]).sort((x,y)=>y.pct-x.pct)}
  const myIdx=L&&me?L.findIndex(x=>x.uid===me):-1;
  const medal=i=>i<3?`<i class="kg-md kg-md${i+1}">${pxi('crown')}</i>`:`<span class="kg-rn">${i+1}</span>`;
  const prevTop=(KG.prev||[]).slice(0,3);
  box.innerHTML=`<div class="kg">
    <div class="kg-h"><b>${pxi('crown')}이번 주 주식왕</b><span>${md(d0)}(월) ~ ${md(d1)}(일)</span></div>
    ${prevTop.length?`<div class="kg-prev"><span>지난주</span>${prevTop.map((x,i)=>`<em class="kg-pv${i===0?' first':''}">${i+1}위 ${esc(x.nick)} ${x.pct>0?'+':''}${x.pct.toFixed(1)}%</em>`).join('')}</div>`:''}
    <div class="kg-me">${m?(m.base<KG_MIN?`<p>주식을 사면 순위에 올라가요</p>`:`<div><span>내 순위</span><b>${myIdx>=0?myIdx+1+'위':'집계 중'}</b></div><div><span>수익률</span>${kgPct(m.pct)}</div><div><span>손익</span><b>${kgWon(m.pl)}</b></div>`):'<p>시세를 불러오는 중이에요…</p>'}</div>
    ${L==null?'<p class="st-none">순위를 불러오는 중이에요…</p>':L.length?`<ol class="kg-list">${L.slice(0,50).map((x,i)=>`<li class="kg-row${x.uid===me?' me':''}" data-kgu="${esc(x.uid)}" role="button" tabindex="0">${medal(i)}<span class="kg-nm">${esc(x.nick)}${x.uid===me?' <em>나</em>':''}</span><span class="kg-v">${kgPct(x.pct)}<em>${kgWon(x.pl)}</em></span></li>`).join('')}</ol>`:'<p class="st-none">아직 이번 주 순위가 없어요</p>'}
    <p class="kg-note">가진 종목 + 판 종목 수익까지 합친 수익률(보유 종목 「전체」 수익률과 같아요) · 순위표는 월요일 0시에 새로 · 5분마다 갱신</p></div>`}
/* v428 순위에서 이름을 누르면 그 사람 보유 종목(포트폴리오) 구경 */
let KG_PF='';
function kgPfPaint(){const uid=KG_PF;let ov=document.getElementById('kgPfOv');if(!uid){if(ov)ov.classList.remove('on');return}
  const me=KG.me;let x=(KG.L||[]).find(y=>y.uid===uid);if(uid===me){const m=kgMine();x={uid,nick:String(typeof NICK!=='undefined'&&NICK||'나'),pct:m?m.pct:0,pl:m?m.pl:0,base:m?m.base:0,hold:Object.entries(sp().hold||{}).filter(([,h])=>h&&h.qty>0).map(([s,h])=>({s,q:h.qty,a:h.avg}))}}
  if(!x)return;if(!ov){ov=document.createElement('div');ov.id='kgPfOv';ov.className='ov kg-ov';document.body.appendChild(ov)}
  const H=Array.isArray(x.hold)?x.hold:null;let need=false;
  const rows=(H||[]).map(h=>{const y=find(h.s);if(!y){need=true;return {h,nm:h.s,px:0}}return {h,nm:y.name||h.s,px:coinPx(y)||0,mkt:y.mkt}}).map(o=>{const ev=o.px*o.h.q,cost=o.h.a*o.h.q,r=cost&&o.px?(ev-cost)/cost*100:0;return {...o,ev,cost,r}}).sort((a,b)=>b.ev-a.ev);
  if(need)Promise.all([dirLoad(),qLoad()]).then(()=>{if(KG_PF===uid)kgPfPaint()}).catch(()=>{});
  const W=v=>Math.round(v).toLocaleString('ko-KR');
  ov.innerHTML=`<div class="kg-pf" role="dialog" aria-label="${esc(x.nick)}님의 보유 종목"><div class="kg-pfh"><b>${pxi('crown')}${esc(x.nick)}${uid===me?' <em>나</em>':''}</b><button type="button" class="kg-x" data-kgpfx aria-label="닫기">✕</button></div>
    <div class="kg-pfs"><div><span>수익률</span>${kgPct(x.pct)}</div><div><span>손익(판 것 포함)</span><b>${kgWon(x.pl)}</b></div><div><span>투자금액</span><b>${kgWon(x.base).replace('+','')}</b></div></div>
    ${H==null?'<p class="st-none">이 사람이 새 버전으로 앱을 열면 보유 종목이 보여요</p>':H.length?`<div class="kg-pft"><div class="kg-pfr kg-pfhd"><span>종목</span><span>수량 · 평균가</span><span>현재가</span><span>수익률</span></div>${rows.map(o=>`<div class="kg-pfr"><span class="kg-pfn">${esc(o.nm)}</span><span>${o.h.q}주<em>${W(o.h.a)}</em></span><span>${o.px?W(o.px):'…'}</span><span>${o.px?kgPct(o.r):'…'}</span></div>`).join('')}</div>`:'<p class="st-none">지금 가진 종목이 없어요</p>'}
  </div>`;requestAnimationFrame(()=>ov.classList.add('on'))}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#cfStk [data-kgu],[data-kgpfx],#kgPfOv');if(!t)return;
  if(t.matches('[data-kgu]')){KG_PF=t.dataset.kgu;try{playSfx('tap')}catch(x){}kgPfPaint();return}
  if(t.matches('[data-kgpfx]')||e.target===t&&t.id==='kgPfOv'){KG_PF='';kgPfPaint()}},true);
{const st=document.createElement('style');st.textContent=`
.kg-ov{position:fixed;inset:0;z-index:130;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.35)!important}.kg-ov.on{display:flex}
html body .kg-ov,html body .kg-ov *{font-family:"Pretendard",-apple-system,"Apple SD Gothic Neo",sans-serif!important}
.kg-pf{width:100%;max-width:520px;max-height:80vh;overflow-y:auto;padding:16px 14px calc(18px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0;background:#fff}
.kg-pfh{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.kg-pfh b{display:inline-flex;align-items:center;gap:6px;font-size:15px;font-weight:800}.kg-pfh .pxi{width:16px;height:16px;color:#E0A100}.kg-pfh em{font-style:normal;font-size:10px;padding:1px 6px;border-radius:999px;background:var(--accent-point);color:var(--on-accent)}
html body .kg-x{width:30px;height:30px;min-height:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:#F2F2F2!important;color:#555!important;font-size:13px!important;box-shadow:none!important}
.kg-pfs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px;border-radius:12px;background:#F7F7F7;margin-bottom:10px}.kg-pfs div{display:flex;flex-direction:column;gap:2px}.kg-pfs span{font-size:10px;color:#999}.kg-pfs b{font-size:14px;font-weight:800}
.kg-pft{display:flex;flex-direction:column}.kg-pfr{display:grid;grid-template-columns:1.5fr 1.1fr 1fr .9fr;gap:4px;align-items:center;padding:9px 2px;border-bottom:1px solid #F2F2F2;font-size:11.5px;text-align:right}.kg-pfr>span:first-child{text-align:left}
.kg-pfhd{padding:6px 2px;border-radius:8px;background:#F7F7F7;border:0;font-size:10px;color:#999}
.kg-pfn{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kg-pfr em{display:block;font-style:normal;font-size:9.5px;color:#AAA}.kg-pfr b{font-size:11.5px}
.kg-up{color:#e5484d}.kg-dn{color:#3b82f6}
#cfStk .kg-row{cursor:pointer}`;document.head.appendChild(st)}
{const _spK=stPaint;stPaint=function(){const r=_spK.apply(this,arguments);try{if(ST_VIEW==='king'){kgPaint();if(!KG.t||Date.now()-KG.t>60000)kgPush(true).then(kgLoad)}}catch(e){}return r}}
setTimeout(()=>kgPush(),8000);
setInterval(()=>{try{if(ST_VIEW==='king'&&typeof SHOP_T!=='undefined'&&SHOP_T==='stk'&&!document.hidden)kgPaint()}catch(e){}},2000);setInterval(()=>{if(!document.hidden)kgPush()},300000);
setInterval(()=>{try{if(ST_VIEW==='king'&&typeof SHOP_T!=='undefined'&&SHOP_T==='stk'&&!document.hidden){kgPush(true).then(kgLoad)}}catch(e){}},60000);
{const st=document.createElement('style');st.textContent=`
#cfStk .kg{display:flex;flex-direction:column;gap:10px}
#cfStk .kg-h{display:flex;align-items:center;justify-content:space-between}#cfStk .kg-h b{display:inline-flex;align-items:center;gap:5px;font-size:14px;font-weight:800}#cfStk .kg-h b .pxi{width:16px;height:16px;color:#E0A100}#cfStk .kg-h span{font-size:10.5px;color:#999}
#cfStk .kg-prev{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:8px 10px;border-radius:10px;background:#FFF8E1;font-size:10.5px}#cfStk .kg-prev>span{color:#B88600;font-weight:700;margin-right:2px}#cfStk .kg-pv{font-style:normal;color:#7A6A3A}#cfStk .kg-pv.first{font-weight:800;color:#5A4500}
#cfStk .kg-me{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px;border-radius:12px;background:#F7F7F7}#cfStk .kg-me div{display:flex;flex-direction:column;gap:2px}#cfStk .kg-me span{font-size:10px;color:#999}#cfStk .kg-me b{font-size:14px;font-weight:800}#cfStk .kg-me p{grid-column:1/-1;margin:0;font-size:11px;color:#888;text-align:center}
#cfStk .kg-list{list-style:none;margin:0;padding:0}#cfStk .kg-row{display:flex;align-items:center;gap:8px;padding:9px 4px;border-bottom:1px solid #F2F2F2}#cfStk .kg-row.me{background:#FAFCEB;border-radius:8px}
#cfStk .kg-md{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;flex:none}#cfStk .kg-md .pxi{width:14px;height:14px}#cfStk .kg-md1{background:#FFE58A;color:#9A6B00}#cfStk .kg-md2{background:#E5E7EB;color:#6B7280}#cfStk .kg-md3{background:#F6D3B5;color:#9A5A2A}
#cfStk .kg-rn{width:24px;text-align:center;font-size:12px;font-weight:800;color:#AAA;flex:none}
#cfStk .kg-nm{flex:1;min-width:0;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cfStk .kg-nm em{font-style:normal;font-size:9.5px;padding:1px 5px;border-radius:999px;background:var(--accent-point);color:var(--on-accent);margin-left:3px}
#cfStk .kg-v{display:flex;flex-direction:column;align-items:flex-end;gap:1px}#cfStk .kg-v b{font-size:13px;font-weight:800}#cfStk .kg-v em{font-style:normal;font-size:10px;color:#999}
#cfStk .kg-up{color:#e5484d}#cfStk .kg-dn{color:#3b82f6}
#cfStk .kg-note{margin:0;font-size:10px;color:#AAA;text-align:center}`;document.head.appendChild(st)}
sdLoad();
{sma=stCropWrap(sma);ema=stCropWrap(ema);rsi=stCropWrap(rsi);bband=stCropWrap(bband);const _sv=stSvg;stSvg=function(S,type,x){if(!S||!Array.isArray(S.c))return _sv.call(this,S,type,x);let w=S.w|0;if(!w&&isCR(x)&&S.c.length>110)w=S.c.length-90;if(!w||S.c.length<=w+2)return _sv.call(this,S,type,x);
  const S2={};for(const k of ['t','o','h','l','c','v'])if(Array.isArray(S[k]))S2[k]=S[k].slice(w);ST_CROP={c:S.c,c2:S2.c,w};try{return _sv.call(this,S2,type,x)}finally{ST_CROP=null}}}
/* ── v435 코인: 원화 코인 시세를 앱에서 바로 받아요(실제 가격 그대로 · 모의로 움직이지 않아요) ──
   v436 업비트는 앱(웹)에서 부르면 10초에 한 번만 받아 줘서(나머지는 막힘) → 빗썸 원화 시세로 바꿨어요
        · 화면을 보고 있을 땐 실시간 연결(웹소켓)로 체결될 때마다 바로 · 연결이 안 되면 1초마다 받아요
   · 인기 코인 20개 · 주문은 「금액」으로(0.0001개처럼 쪼개 사요) · 시장가(바로 체결) / 지정가 · 수수료 0.05% · 최소 5,000원
   · 1분봉 · 5분봉은 거래소 캔들을 받아 두고 시세가 올 때마다 마지막 봉이 자라요 · 일 · 주 · 월봉도 거래소 캔들
   · 거래소가 잠시 막으면(요청이 많을 때) 몇 초 쉬었다가 다시 받아요 */
const CR_LIST=['BTC','ETH','XRP','SOL','DOGE','ADA','TRX','SUI','AVAX','LINK','BCH','XLM','HBAR','DOT','ETC','NEAR','APT','SHIB','PEPE','USDT'];
const CR_NM={BTC:'비트코인',ETH:'이더리움',XRP:'엑스알피(리플)',SOL:'솔라나',DOGE:'도지코인',ADA:'에이다',TRX:'트론',SUI:'수이',AVAX:'아발란체',LINK:'체인링크',BCH:'비트코인캐시',XLM:'스텔라루멘',HBAR:'헤데라',DOT:'폴카닷',ETC:'이더리움클래식',NEAR:'니어프로토콜',APT:'앱토스',SHIB:'시바이누',PEPE:'페페',USDT:'테더'};
const CR_API='https://api.bithumb.com/v1/',CR_MK_K='fridge-chef-crmk2';
const CRX={};let CR_OK=null,CR_BACK=0,CR_BUSY=false,CR_N=0,CR_LAST=0;
function crObj(code,name){const sym='KRW-'+code;return CRX[sym]||(CRX[sym]={sym,name:name||CR_NM[code]||code,code,mkt:'CR',alias:code.toLowerCase()+' 코인 암호화폐 '+(CR_NM[code]||''),cur:'KRW',s:{},price:null,prev:null,chg:0,chgPct:0,vol:null,high:null,low:null,h52:null,l52:null,mt:0})}
async function crGet(path){if(Date.now()<CR_BACK)return null;try{const r=await fetch(CR_API+path,{cache:'no-store'});if(r.status===429){CR_BACK=Date.now()+3000;return null}if(!r.ok)return null;return await r.json()}catch(e){CR_BACK=Date.now()+5000;return null}}
/* 거래소에 지금 있는 원화 마켓만(없어진 코인이 섞이면 시세 요청 전체가 실패해요) · 하루 한 번 */
async function crMarkets(){if(CR_OK)return CR_OK;let c=null;try{c=JSON.parse(localStorage.getItem(CR_MK_K)||'null')}catch(e){}
  if(c&&Array.isArray(c.L)&&Date.now()-c.t<864e5){CR_OK=c.L}else{const j=await crGet('market/all');if(Array.isArray(j)){const have=new Map(j.filter(m=>/^KRW-/.test(m.market)).map(m=>[m.market.slice(4),m.korean_name]));CR_OK=CR_LIST.filter(k=>have.has(k)).map(k=>[k,CR_NM[k]||have.get(k)]);try{localStorage.setItem(CR_MK_K,JSON.stringify({t:Date.now(),L:CR_OK}))}catch(e){}}else return null}
  CR_OK.forEach(([k,n])=>crObj(k,n));return CR_OK}
function crInject(){if(!SD||!Array.isArray(SD.list))return;const L=Object.values(CRX).filter(x=>x.price>0);const base=SD.list.filter(x=>x.mkt!=='CR');if(base.length+L.length===SD.list.length&&L.every(x=>SD.list.includes(x)))return;SD.list=base.concat(L)}
const CR_SZ={m1:60,d:300};
function crLive(x,p,dv){for(const per of ['m1','d']){const S=x.s&&x.s[per];if(!S||!S.t.length)continue;const sz=CR_SZ[per],t=Math.floor(Date.now()/1000/sz)*sz,n=S.t.length-1;
  if(t>S.t[n]){S.t.push(t);S.o.push(p);S.h.push(p);S.l.push(p);S.c.push(p);S.v.push(dv||0);if(S.t.length>160)for(const k of ['t','o','h','l','c','v'])S[k].shift()}
  else{S.c[n]=p;if(p>S.h[n])S.h[n]=p;if(p<S.l[n])S.l[n]=p;S.v[n]+=dv||0}}}
function crApply(t){const x=CRX[t&&t.market];if(!x)return;const p=+t.trade_price;if(!(p>0))return;const old=x.price;CR_LAST=Date.now();
  const av=+t.acc_trade_volume_24h||x._av||0,dv=x._av!=null&&av>=x._av&&av-x._av<av*.02?av-x._av:0;x._av=av;
  x.price=p;if(+t.prev_closing_price>0)x.prev=+t.prev_closing_price;else if(!x.prev)x.prev=p;if(+t.high_price>0)x.high=+t.high_price;if(+t.low_price>0)x.low=+t.low_price;if(+t.acc_trade_price_24h>0)x.vol=Math.round(+t.acc_trade_price_24h);
  if(+t.highest_52_week_price>0)x.h52=+t.highest_52_week_price;if(+t.lowest_52_week_price>0)x.l52=+t.lowest_52_week_price;x.mt=Math.floor(Date.now()/1000);
  x.chg=p-x.prev;x.chgPct=x.prev?(p-x.prev)/x.prev*100:0;x._dir=old&&p!==old?(p>old?1:-1):0;crLive(x,p,dv)}
/* 실시간 연결(빗썸 웹소켓 · 체결될 때마다 시세가 와요) */
let CR_WS=null,CR_WSOK=0,CR_UIT=0,CR_WSNEXT=0;
/* v453 시세는 업비트 실시간(가장 많이 보는 거래소)을 먼저 써요 · 업비트 연결이 두 번 안 되면 빗썸으로(6시간 동안) */
let CR_SRC=(()=>{try{const v=JSON.parse(localStorage.getItem('fridge-chef-crsrc')||'null');if(v&&v.s==='bithumb'&&Date.now()-v.t<216e5)return 'bithumb'}catch(e){}return 'upbit'})(),CR_UPF=0;
const CR_WSU={upbit:'wss://api.upbit.com/websocket/v1',bithumb:'wss://ws-api.bithumb.com/websocket/v1'};
const crSrcNm=()=>CR_WS&&CR_WS._src==='upbit'&&Date.now()-CR_WSOK<8000?'업비트':'빗썸';
function crWsOpen(){if(CR_WS||Date.now()<CR_WSNEXT||!CR_OK||!CR_OK.length||typeof WebSocket==='undefined')return;try{const src=CR_SRC,w=new WebSocket(CR_WSU[src]);w.binaryType='arraybuffer';CR_WS=w;w._src=src;w._got=0;
  w.onopen=()=>{try{w.send(JSON.stringify([{ticket:'nt'+Date.now().toString(36)},{type:'ticker',codes:CR_OK.map(([k])=>'KRW-'+k)},{format:'SIMPLE'}]))}catch(e){}};
  w.onmessage=e=>{let t=null;try{t=JSON.parse(typeof e.data==='string'?e.data:new TextDecoder().decode(e.data))}catch(x){return}if(!t||!t.cd)return;CR_WSOK=Date.now();w._got++;const had=!!(CRX[t.cd]&&CRX[t.cd].price>0);
    crApply({market:t.cd,trade_price:t.tp,prev_closing_price:t.pcp,high_price:t.hp,low_price:t.lp,acc_trade_price_24h:t.atp24h,acc_trade_volume_24h:t.atv24h,highest_52_week_price:t.h52wp,lowest_52_week_price:t.l52wp});
    if(!had)crInject();if(!CR_UIT)CR_UIT=setTimeout(()=>{CR_UIT=0;crUi()},400)};
  w.onclose=w.onerror=()=>{if(CR_WS===w){CR_WS=null;if(w._src==='upbit'&&!w._got){CR_UPF++;if(CR_UPF>=2){CR_SRC='bithumb';try{localStorage.setItem('fridge-chef-crsrc',JSON.stringify({s:'bithumb',t:Date.now()}))}catch(e){}}}CR_WSNEXT=Date.now()+(w._got?2000:CR_SRC!==w._src?0:5000)}}}catch(e){CR_WS=null}}
function crWsClose(){if(CR_WS){const w=CR_WS;CR_WS=null;try{w.close()}catch(e){}}}
async function crPoll(){if(CR_BUSY)return;CR_BUSY=true;try{const M=await crMarkets();if(!M||!M.length)return;const j=await crGet('ticker?markets='+M.map(([k])=>'KRW-'+k).join(','));if(!Array.isArray(j))return;
    const first=!Object.values(CRX).some(x=>x.price>0);CR_LAST=Date.now();
    for(const t of j)crApply(t);
    crInject();if(first){try{if(typeof SHOP_T!=='undefined'&&SHOP_T==='stk')stPaint()}catch(e){}}crUi()}finally{CR_BUSY=false}}
/* 캔들 받기 */
const CR_CP={m1:['candles/minutes/1',150,25e3],d:['candles/minutes/5',150,6e4],D:['candles/days',150,3e5],W:['candles/weeks',104,6e5],M:['candles/months',60,6e5]};
async function crCandNeed(x,per){const c=CR_CP[per];if(!c||!isCR(x))return;x._ca=x._ca||{};if(x._ca[per]&&(x._ca[per]==='busy'||Date.now()-x._ca[per]<c[2]))return;x._ca[per]='busy';
  let j=null;if(CR_SRC==='upbit'){try{const r=await fetch(`https://api.upbit.com/v1/${c[0]}?market=${x.sym}&count=${c[1]}`,{cache:'no-store'});if(r.ok)j=await r.json()}catch(e){}}
  if(!Array.isArray(j)||!j.length)j=await crGet(`${c[0]}?market=${x.sym}&count=${c[1]}`);if(!Array.isArray(j)||!j.length){x._ca[per]=Date.now()-c[2]+4000;return}
  const S={t:[],o:[],h:[],l:[],c:[],v:[]};j.slice().reverse().forEach(k=>{S.t.push(Math.floor(Date.parse(k.candle_date_time_utc+'Z')/1000));S.o.push(+k.opening_price);S.h.push(+k.high_price);S.l.push(+k.low_price);S.c.push(+k.trade_price);S.v.push(+k.candle_acc_trade_volume||0)});
  x.s[per]=S;x._ca[per]=Date.now();if(x.price>0)crLive(x,x.price,0);crUi(true)}
/* 화면: 차트 · 가격(1초마다) */
function crUi(){if(document.hidden)return;const ov=document.querySelector('#stOv.on');if(ov&&ST_SEL){const x=find(ST_SEL);if(isCR(x)){
    const cb=ov.querySelector('.st-cbox'),S=x.s&&x.s[ST_PER];if(cb&&S&&S.c.length>1){try{cb.innerHTML=stSvg(S,ST_TYPE,x)}catch(e){}}
    const pm=ov.querySelector('.st-pm');if(pm){const b=pm.querySelector('b'),em=pm.querySelector('em');if(b){const bt=fmtP(x);if(b.textContent!==bt){b.textContent=bt;if(x._dir){b.classList.remove('cr-up','cr-dn');void b.offsetWidth;b.classList.add(x._dir>0?'cr-up':'cr-dn')}}}
      if(em){const et=`${arrow(x.chg)} ${x.chgPct>0?'+':''}${(+x.chgPct||0).toFixed(2)}% (${x.chg>0?'+':''}${pF(x,x.chg)})`;if(em.textContent!==et){em.textContent=et;em.className=upCls(x.chg)}}}}}
  document.querySelectorAll('#cfStk .st-row[data-stsym^="KRW-"]').forEach(r=>{if(r.closest('.st-mine'))return;const x=CRX[r.dataset.stsym];if(!x||!(x.price>0))return;const b=r.querySelector('.st-pr b'),em=r.querySelector('.st-pr em');if(!b||!em)return;
    const bt=fmtP(x);if(b.textContent!==bt){b.textContent=bt;if(x._dir){b.classList.remove('cr-up','cr-dn');void b.offsetWidth;b.classList.add(x._dir>0?'cr-up':'cr-dn')}}
    const et=`${arrow(x.chgPct)}${x.chgPct>0?'+':''}${(+x.chgPct||0).toFixed(2)}%`;if(em.textContent!==et){em.textContent=et;em.className=upCls(x.chgPct)}});
  const so=document.getElementById('stOrd');if(so&&so.classList.contains('on')&&isCR(find(ORD.sym))){try{ordPaint()}catch(e){}}}
setInterval(()=>{CR_N++;let fast=false,mid=false;try{const so=document.getElementById('stOrd');fast=!document.hidden&&((typeof TAB!=='undefined'&&(TAB==='coin'||TAB==='invest')&&typeof SHOP_T!=='undefined'&&SHOP_T==='stk')||(so&&so.classList.contains('on')));
    const P=sp();mid=Object.keys(P.hold||{}).some(k=>/^KRW-/.test(k))||ords().some(o=>o.mkt==='CR')}catch(e){}
  if(fast){crWsOpen();const live=CR_WS&&Date.now()-CR_WSOK<8000;if(!live&&(CR_SRC==='bithumb'||CR_N%3===0)||!CR_LAST)crPoll()}
  else{crWsClose();if((mid&&CR_N%10===0)||CR_N%60===0||!CR_LAST)crPoll()}},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)crWsClose()});
/* 주문 화면(코인) */
const crCash=()=>(typeof CO==='object'&&CO.b)||0;
const crPx=x=>ORD.mk?oNative(x):ORD.px;
function crCanAmt(x){return ORD.tab==='sell'?Math.floor(canQty(x,'sell',oNative(x))*oNative(x)):Math.floor(crCash())}
function crDefault(x){if(ORD.tab==='sell'){ORD.all=true;ORD.amt=crCanAmt(x)}else{ORD.all=false;const c=Math.floor(crCash());ORD.amt=c<CR_MIN?c:Math.min(10000,c)}}
function crQty(x){const sell=ORD.tab==='sell',px=crPx(x);if(!(px>0))return 0;if(ORD.all)return canQty(x,sell?'sell':'buy',px);return r8(sell?ORD.amt/px:ORD.amt/(px*CR_FB))}
function crEst(x){return Math.round(crPx(x)*(ORD.qty||0)*(ORD.tab==='sell'?CR_FS:CR_FB))}
function crFormHTML(x,can){const buy=ORD.tab==='buy',est=crEst(x),amt=ORD.all?est:ORD.amt;const bad=!(ORD.qty>0)||ORD.qty>can+1e-9||(est<CR_MIN&&!(!buy&&ORD.all));
  return `<div class="so-form"><div class="so-cash cr-ty"><button type="button" data-somk="1" class="${ORD.mk?'on':''}">시장가</button><button type="button" data-somk="0" class="${ORD.mk?'':'on'}">지정가</button></div>
    ${ORD.mk?`<div class="so-box"><p class="so-lb">시장가 · 지금 가격으로 바로 체결</p><div class="so-in"><b>${crF(oNative(x))}</b><small>원</small></div></div>`
      :`<div class="so-box"><p class="so-lb">지정가</p><div class="so-in"><b>${crF(ORD.px)}</b><small>원</small><button type="button" data-sopm="-1" aria-label="가격 내리기">−</button><button type="button" data-sopm="1" aria-label="가격 올리기">+</button></div></div>`}
    <div class="so-box"><p class="so-lb"><b>주문 금액</b></p><div class="so-in"><button type="button" class="so-qv" data-sokp><b>${fmtC(amt)}</b><small>원</small></button><button type="button" data-soqm="-1" aria-label="금액 줄이기">−</button><button type="button" data-soqm="1" aria-label="금액 늘리기">+</button></div>
      <div class="so-pc">${[['.1','10%'],['.25','25%'],['.5','50%'],['1','최대']].map(([v,l])=>`<button type="button" data-sopc="${v}">${l}</button>`).join('')}</div></div>
    <p class="so-can"><span>수량</span><u>${qF(x,ORD.qty)}</u></p><p class="so-can"><span>${buy?'주문 가능':'매도 가능'}</span><u>${fmtC(crCanAmt(x))}원</u></p>
    <div class="so-est"><span>예상금액</span><b>${fmtC(est)}원</b><em>수수료 0.05% 포함</em></div>
    <button type="button" class="so-go ${buy?'buy':'sell'}" data-sogo ${bad?'disabled':''}>${buy?'매수':'매도'}</button>`}
function crConfirmHTML(x){const buy=ORD.tab==='buy',est=crEst(x);return `<div class="so-cf"><div class="so-cfc"><h3>${buy?'매수':'매도'} 주문 확인</h3><div class="so-cfn"><i>${esc(String(x.code).slice(0,1))}</i><b>${esc(x.name)}</b><em>${esc(x.code)}</em></div>
  <dl><div><dt>주문 유형</dt><dd>${ORD.mk?'시장가':'지정가'}</dd></div><div><dt>가격</dt><dd>${crF(crPx(x))}원</dd></div><div><dt>수량</dt><dd>${qF(x,ORD.qty)}</dd></div><div><dt>수수료</dt><dd>0.05%</dd></div></dl>
  <div class="so-cft"><span>총 ${buy?'매수':'매도'} 금액</span><b>${fmtC(est)}원</b></div>
  <div class="so-cfb"><button type="button" data-socfno>취소</button><button type="button" class="${buy?'buy':'sell'}" data-socfok>${buy?'매수':'매도'} 진행하기</button></div></div></div>`}
function crKeypadHTML(x){const keys=['1','2','3','C','4','5','6','가능','7','8','9','1/2','00','0','⌫','1/3'];const v=+ORD.kbuf||0,px=crPx(x),q=px>0?r8(ORD.tab==='sell'?v/px:v/(px*CR_FB)):0;
  return `<div class="so-cf"><div class="so-kp"><h3>주문 금액</h3><div class="so-kr"><span>금액</span><div class="so-kv on"><b>${fmtC(v)}</b><small>원</small></div></div><div class="so-kr"><span>수량</span><div class="so-kv"><b>${q.toLocaleString('ko-KR',{maximumFractionDigits:8})}</b><small>개</small></div></div>
  <div class="so-keys">${keys.map(k=>`<button type="button" data-sok="${k}">${k}</button>`).join('')}</div><div class="so-cfb"><button type="button" data-sokno>취소</button><button type="button" class="ok" data-sokok>확인</button></div></div></div>`}
function crClick(D,x){
  if(D.somk!=null){ORD.mk=D.somk==='1';if(!ORD.mk)ORD.px=oNative(x);return true}
  if(D.sotab){ORD.tab=D.sotab;if(D.sotab!=='pend'){ORD.side=D.sotab;crDefault(x)}return true}
  if(D.sopx){ORD.px=+D.sopx;ORD.mk=false;return true}
  if(D.sopm){ORD.px=oRound(x,(ORD.mk?oNative(x):ORD.px)+(+D.sopm)*oTick(x,ORD.px));ORD.mk=false;return true}
  if(D.soqm){const a=ORD.all?crEst(x):ORD.amt,stp=a<1e5?5000:a<1e6?50000:500000;ORD.amt=Math.max(0,Math.round(a+(+D.soqm)*stp));ORD.all=false;return true}
  if(D.sopc){const pc=+D.sopc,c=crCanAmt(x);if(pc>=1){ORD.all=true;ORD.amt=c}else{ORD.all=false;ORD.amt=Math.floor(c*pc)}return true}
  if(D.sokp!==undefined){ORD.keypad=true;ORD.kbuf=String(Math.round(ORD.all?crEst(x):ORD.amt));return true}
  if(D.sokok!==undefined){ORD.amt=Math.floor(+ORD.kbuf||0);ORD.all=false;ORD.keypad=false;return true}
  if(D.sok){const k=D.sok,c=crCanAmt(x);let b=ORD.kbuf==='0'?'':String(ORD.kbuf||'');if(/^\d+$/.test(k))b=(b+k).replace(/^0+/,'').slice(0,11);else if(k==='C')b='';else if(k==='⌫')b=b.slice(0,-1);else if(k==='가능')b=String(c);else if(k==='1/2')b=String(Math.floor(c/2));else if(k==='1/3')b=String(Math.floor(c/3));ORD.kbuf=b||'0';return true}
  return false}
function crPlace(x){const P=sp(),d=today();if(!P.cday||P.cday.d!==d)P.cday={d,n:0};if(P.cday.n>=500){toast('오늘은 코인 주문을 500번까지 할 수 있어요');return false}
  const side=ORD.tab;if(side!=='buy'&&side!=='sell')return false;const cur=oNative(x);if(!(cur>0)||Date.now()-CR_LAST>60000){toast('코인 시세를 불러오는 중이에요 · 잠시 뒤에 주문해 주세요');crPoll();return false}
  const px=ORD.mk?cur:ORD.px;if(!ORD.mk&&(!(px>0)||px<cur*.7||px>cur*1.3)){toast('주문 가격은 현재가의 ±30% 안에서만 낼 수 있어요');try{playSfx('error')}catch(e){}return false}
  ORD.qty=crQty(x);const qty=ORD.qty;if(!(qty>0)){toast('주문 금액을 확인해 주세요');return false}
  if(qty>canQty(x,side,px)+1e-9){toast(side==='buy'?'원이 모자라요':'팔 수 있는 수량보다 많아요');return false}
  const est=Math.round(px*qty*(side==='buy'?CR_FB:CR_FS));if(est<CR_MIN&&!(side==='sell'&&ORD.all)){toast(`최소 주문 금액은 ${fmtC(CR_MIN)}원이에요`);return false}
  const o={id:'o'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),sym:x.sym,mkt:'CR',side,px,qty,t:Date.now(),res:0,ref:cur,mk:!!ORD.mk};
  if(side==='buy'){const res=Math.ceil(px*qty*CR_FB);if(!coSpend(res,`코인 매수 주문 · ${x.name}`)){toast('원이 모자라요');return false}o.res=res}
  P.cday.n++;if(o.mk){crFill(o,x);spSave();crDefault(x);return 'filled'}
  ords().push(o);spSave();try{playSfx('tap')}catch(e){}toast(`지정가 ${side==='buy'?'매수':'매도'} 주문이 접수됐어요 · 그 가격에 닿으면 체결돼요`);return true}
function crFill(o,x){const P=sp(),q=o.qty,now=o.mk?o.px:oNative(x),id='t'+Date.now().toString(36)+Math.random().toString(36).slice(2,4);let coins=0;
  if(o.side==='buy'){coins=Math.min(o.res,Math.ceil(now*q*CR_FB));const refund=o.res-coins;if(refund>0)coEarn(null,refund,`코인 매수 차액 · ${x.name}`);
    const h=P.hold[x.sym]||{qty:0,avg:0};const nq=r8(h.qty+q);h.avg=(h.avg*h.qty+coins)/nq;h.qty=nq;P.hold[x.sym]=h}
  else{const h=P.hold[x.sym];if(!h||h.qty<q-1e-9)return;coins=Math.floor(now*q*CR_FS);spRlAdd(h,q,coins);if(coins>0)coEarn(null,coins,`코인 매도 · ${x.name}`);h.qty=r8(h.qty-q);if(h.qty<=0)delete P.hold[x.sym]}
  const rec={id,t:Date.now(),sym:x.sym,side:o.side,qty:q,px:now,won:now,coins};P.hist.unshift(rec);P.hist=P.hist.slice(0,100);spSave();stDone(rec);try{stPaint();stDetailPaint()}catch(e){}}
/* 코인 상세: 캔들 받기 · 「빗썸 실시간」 · 쪼개 사는 안내 */
{const _dpC=stDetailPaint;stDetailPaint=function(){const r=_dpC.apply(this,arguments);try{const x=find(ST_SEL),B=$('#stOv .st-body');if(B)B.classList.toggle('is-cr',isCR(x));if(isCR(x)){crCandNeed(x,ST_PER);
      const em=document.querySelector('#stOv .st-dt em');if(em)em.textContent=`${x.code} · ${crSrcNm()} 실시간`;const ek=v=>v==null?'-':v>=1e8?Math.round(v/1e8).toLocaleString('ko-KR')+'억':fmtV(v);
      B.querySelectorAll('.st-hl>div,.st-info dl>div').forEach(d=>{const dt=d.querySelector('dt'),dd=d.querySelector('dd');if(!dt||!dd)return;const k=dt.textContent;
        if(k==='거래량'){dt.textContent='거래대금';dd.textContent=ek(x.vol)}else if(k==='고가')dd.textContent=x.high==null?'-':crF(x.high);else if(k==='저가')dd.textContent=x.low==null?'-':crF(x.low);
        else if(k==='52주 최고')dd.textContent=x.h52==null?'-':crF(x.h52);else if(k==='52주 최저')dd.textContent=x.l52==null?'-':crF(x.l52)});const lim=document.querySelector('#stOv .st-lim');if(lim)lim.textContent='금액으로 쪼개 사요(0.0001개도 OK) · 수수료 0.05% · 실제 돈이 아닌 모의투자예요'}}catch(e){}return r}}
setTimeout(()=>{try{crPoll()}catch(e){}},800);
let CR_SPB=false;async function crSpark(){if(CR_SPB||document.hidden)return;const L=document.querySelectorAll('#cfStk .st-row[data-stsym^="KRW-"]');if(!L.length)return;CR_SPB=true;let n=0;
  try{for(const r of L){const x=CRX[r.dataset.stsym];if(!x)continue;if(x.s.d&&x._spT&&Date.now()-x._spT<3e5)continue;const j=await crGet(`candles/minutes/5?market=${x.sym}&count=72`);if(!Array.isArray(j)||!j.length)continue;
      if(!(x._ca&&x._ca.d&&x._ca.d!=='busy'&&Date.now()-x._ca.d<6e4)){const S={t:[],o:[],h:[],l:[],c:[],v:[]};j.slice().reverse().forEach(k=>{S.t.push(Math.floor(Date.parse(k.candle_date_time_utc+'Z')/1000));S.o.push(+k.opening_price);S.h.push(+k.high_price);S.l.push(+k.low_price);S.c.push(+k.trade_price);S.v.push(+k.candle_acc_trade_volume||0)});x.s.d=S;if(x.price>0)crLive(x,x.price,0)}
      x._spT=Date.now();n++;const sp0=r.querySelector('.st-spark,svg.st-sp,.st-sp');const h=spark(x);if(h){if(sp0)sp0.outerHTML=h;else{const go=r.querySelector('.st-go');go&&go.insertAdjacentHTML("beforebegin",h)}}await new Promise(z=>setTimeout(z,120))}}catch(e){}finally{CR_SPB=false}}
setInterval(()=>{try{if(typeof SHOP_T!=='undefined'&&SHOP_T==='stk')crSpark()}catch(e){}},4000);
{const st=document.createElement('style');st.textContent=`
#stOv .st-body.is-cr .st-tr{display:none!important}
/* v454 코인 목록도 주식과 같은 모양(▲+0.66% · 작은 차트 · 보기) */
#cfStk .st-row[data-stsym^="KRW-"] .st-nm{min-width:0!important}html body .sh2-tip{display:block;font-style:normal;font-size:9px;color:#9AA0A6;font-weight:400}
html body #pgCoin #cfStk .st-row[data-stsym^="KRW-"] .st-pr b{letter-spacing:-.03em;white-space:nowrap;font-size:13px!important}html body #cfStk .st-row[data-stsym^="KRW-"] .st-nm b{white-space:nowrap}#cfStk .st-row[data-stsym^="KRW-"] .st-spark{width:48px}
#cfStk .st-row[data-stsym^="KRW-"] .st-pr b{font-variant-numeric:tabular-nums;border-radius:4px;padding:0 2px}
#cfStk .st-row .st-pr b.cr-up{animation:crUp .6s ease-out}#cfStk .st-row .st-pr b.cr-dn{animation:crDn .6s ease-out}
#stOv .st-body.is-cr .st-coin{display:none!important}#stOv .st-body.is-cr .st-pm>em{font-size:14px!important;margin-top:2px}#stOrd.is-cr .so-p b{font-size:12px!important;letter-spacing:-.3px}#stOrd.is-cr .so-p{padding:5px 4px}
#stOv .st-body.is-cr .st-pm>b{font-size:19px!important;white-space:nowrap;padding:0 2px}#stOv .st-body.is-cr .st-hl dt{white-space:nowrap}
#stOrd .cr-ty{display:grid;grid-template-columns:1fr 1fr}
#stOrd .cr-ty button{min-height:0!important;padding:6px 0!important;border:0!important;border-radius:8px!important;background:none!important;box-shadow:none!important;font-size:13px!important;color:#999!important}
#stOrd .cr-ty button.on{background:#fff!important;color:#111!important;font-weight:700}
#stOrd .so-est em{display:block;font-style:normal;font-size:10.5px;color:#999;text-align:right}
@keyframes crUp{0%{background:rgba(224,38,27,.22)}100%{background:transparent}}@keyframes crDn{0%{background:rgba(26,95,208,.22)}100%{background:transparent}}
#stOv .st-pm b.cr-up{animation:crUp .6s ease-out;border-radius:6px}#stOv .st-pm b.cr-dn{animation:crDn .6s ease-out;border-radius:6px}`;document.head.appendChild(st)}

window.stSvg=stSvg;window.stPaint=stPaint;
})();

/* ── v317 상점 정리: 「공식 상점」 탭 없애기 → [자유시장 | 주식 투자 | 미션] (처음엔 자유시장)
   · 브금은 미니홈피 설정의 BGM 칸 아래 「BGM 상점」에서 사요 (접혀 있다가 누르면 펼쳐져요) · 전부 10코인 ── */
(function(){
  const sb=document.querySelector('#pgCoin .shop-tabs [data-shopt=shop]');if(sb){sb.hidden=true;sb.remove()}
  {const _stO=shopTab;shopTab=function(t){if(t==='shop'||(!t&&SHOP_T==='shop')){t='mkt'}return _stO.call(this,t)}}
  if(SHOP_T==='shop'){SHOP_T='mkt'}
  /* BGM 상점을 미니홈피 BGM 칸으로 */
  function bgStoreMount(){const pl=$('#bgmPlayer'),bs=$('#bgShop');if(!pl||!bs)return;
    if(!$('#bgStoreTg')){pl.insertAdjacentHTML('beforeend',`<button type="button" id="bgStoreTg" class="bg-store-tg" aria-expanded="false">${pxi('noteOn')} BGM 상점 <span>▾</span></button>`)}
    if(bs.parentElement!==pl){pl.appendChild(bs)}bs.classList.add('in-bgm');const tg=$('#bgStoreTg');const open=tg&&tg.getAttribute('aria-expanded')==='true';
    const vis=typeof VISIT!=='undefined'&&!!VISIT;if(tg)tg.hidden=vis;bs.hidden=vis||!open}
  {const _bsp=bgShopPaint;bgShopPaint=function(){const r=_bsp.apply(this,arguments);try{bgStoreMount()}catch(e){}return r}}
  document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#bgStoreTg');if(!t)return;e.preventDefault();const on=t.getAttribute('aria-expanded')!=='true';t.setAttribute('aria-expanded',String(on));t.querySelector('span').textContent=on?'▴':'▾';try{playSfx('tap')}catch(x){}try{SHOP_CAT='bgm'}catch(x){}bgShopPaint();bgStoreMount()},true);
  {const _buS2=bgmUI;bgmUI=function(){const r=_buS2.apply(this,arguments);try{bgStoreMount()}catch(e){}return r}}
  try{SHOP_CAT='bgm';bgShopPaint();bgStoreMount()}catch(e){}
  const st=document.createElement('style');st.textContent=`
#bgStoreTg{order:7;display:flex;align-items:center;justify-content:center;gap:5px;margin:10px auto 2px;min-height:0!important;padding:5px 14px!important;border:1px solid #E3E3E3!important;border-radius:999px!important;background:#fff!important;box-shadow:none!important;font-size:11px!important;color:#333!important}
#bgStoreTg .pxi{width:12px;height:12px}#bgStoreTg span{font-size:9px;color:#999}
#bgShop.in-bgm{order:8;margin:8px 0 0!important}
#bgShop.in-bgm .bgs-t{visibility:hidden}`;document.head.appendChild(st);
})();
/* ── v341 파밍 패널도 미니홈피처럼: 오른쪽 세로 탭(자유시장 · 주식 투자 · 미션) + 왼쪽 흰 카드 ── */
(function(){const pg=$('#pgCoin');if(!pg||pg.querySelector('.cf-body'))return;const tabs=pg.querySelector('.shop-tabs');if(!tabs)return;
  const body=document.createElement('div');body.className='cf-body';const main=document.createElement('div');main.className='cf-main';body.appendChild(main);
  tabs.after(body);body.appendChild(tabs);tabs.classList.add('cf-rail');tabs.setAttribute('aria-orientation','vertical');
  const head=pg.querySelector('.shop-head');
  const pull=()=>{[...pg.children].forEach(c=>{if(c!==body&&c!==head&&c.tagName!=='STYLE'&&c.tagName!=='SCRIPT')main.appendChild(c)})};pull();
  new MutationObserver(pull).observe(pg,{childList:true});
  const IC={mkt:['tent','자유시장'],stk:['chartUp','주식주문'],stkh:['coin','보유 종목'],stkr:['trophy','순위'],stkf:['star','관심종목'],stkt:['spark','테마'],stkk:['crown','주식왕'],mis:['trophy','미션'],shop:['tShop','상점']};
  const paint=()=>{tabs.querySelectorAll('[data-shopt]').forEach(b=>{const x=IC[b.dataset.shopt];if(!x||b.querySelector('.cf-rl'))return;b.innerHTML=`${pxi(x[0])}<span class="cf-rl">${x[1]}</span>`})};paint();
  new MutationObserver(paint).observe(tabs,{childList:true,subtree:true,characterData:true});
  const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #pgCoin .cf-body{display:grid;grid-template-columns:minmax(0,1fr) 42px;gap:0;align-items:start;margin-top:4px}
html:not([data-ui=big]) #pgCoin .cf-main{min-width:0;background:#fff;border-radius:12px 0 12px 12px;box-shadow:0 0 0 1px #E4E4E4;padding:16px 12px}
html:not([data-ui=big]) #pgCoin .shop-tabs.cf-rail{position:sticky;top:calc(56px + env(safe-area-inset-top));display:flex!important;flex-direction:column;gap:3px!important;margin:0!important;padding:24px 0 0!important;border:0!important;border-radius:0!important;background:none!important;grid-template-columns:none!important}
html:not([data-ui=big]) #pgCoin .shop-tabs.cf-rail .chip{display:grid!important;justify-items:center;align-content:center;gap:1px!important;width:42px;min-height:40px!important;padding:5px 2px!important;border:0!important;border-radius:0 4px 4px 0!important;background:#E7E7E7!important;color:#585858!important;font-size:9px!important;font-weight:400!important;box-shadow:none!important;white-space:nowrap}
html:not([data-ui=big]) #pgCoin .shop-tabs.cf-rail .chip[hidden]{display:none!important}
html:not([data-ui=big]) #pgCoin .shop-tabs.cf-rail .chip .pxi{width:16px!important;height:16px!important}
html:not([data-ui=big]) #pgCoin .shop-tabs.cf-rail .chip[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700!important}
html:not([data-ui=big]) #pgCoin .cf-rl{font-size:9px;line-height:1.1;letter-spacing:-.02em}
html[data-ui=big] #pgCoin .cf-rl{margin-left:3px}
html:not([data-ui=big]) #pgCoin .cf-main #cfMkt .mk-top{margin-top:0}`;document.head.appendChild(st)})();
/* v342 파밍 오른쪽 탭 = 미니홈피 탭(#pSub)과 같은 크기 · 글꼴 · 아이콘 (실제 화면에서 잰 값) */
{const st=document.createElement('style');st.textContent=`html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip{display:grid!important;justify-items:center;align-content:normal;gap:1px!important;width:42px;height:40px;min-height:40px!important;padding:5px 2px!important;font-family:Galmuri11,Pretendard,"NEXON Lv1 Gothic","Apple SD Gothic Neo","Malgun Gothic",sans-serif!important;font-size:9px!important;font-weight:400!important;line-height:12.6px!important;letter-spacing:normal!important;color:#585858!important;background:color-mix(in srgb,var(--surface-sub) 10%,var(--bg-main))!important;border-radius:0 var(--r1) var(--r1) 0!important}
html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip .pxi{width:14px!important;height:14px!important;color:#585858}
html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip .cf-rl{font-size:9px!important;line-height:10.35px!important;letter-spacing:normal!important;font-weight:inherit}
html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700!important}
html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip[aria-selected=true] .pxi{color:var(--on-accent)!important}
html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail{gap:3px!important;padding-top:var(--s5)!important}
html:not([data-ui=big]) #pgCoin#pgCoin .cf-main{background:var(--paper,#fff)!important;box-shadow:0 0 0 1px var(--paper-line,#E4E4E4)!important;border-radius:var(--r3,12px) 0 var(--r3,12px) var(--r3,12px)!important}`;document.head.appendChild(st)}
/* v342 시장 광장은 카드 양옆 끝까지 → 가판대가 원래 크기 그대로 */
{const st=document.createElement('style');st.textContent=`html:not([data-ui=big]) #pgCoin .cf-main #mkPlaza{margin-left:-12px!important;margin-right:-12px!important;border-radius:0!important}
html:not([data-ui=big]) #pgCoin .cf-main #mkPlaza .mk-row{grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr)!important}
html:not([data-ui=big]) #pgCoin .cf-main #mkPlaza .mk-mid{overflow:visible;z-index:2}`;document.head.appendChild(st)}
/* ── v347 아래 탭 5개: 홈 · 냉장고 · 메뉴추천 · 투자 · 파밍
   · 메뉴추천 탭 = 오른쪽 세로 탭 [메뉴추천 | 소셜] (미니홈피처럼)
   · 투자 탭 = 오른쪽 세로 탭 [주식주문 | 보유 종목] · 파밍 탭 = [자유시장 | 미션] ── */
(function(){
  try{if(!TABS.includes('invest'))TABS.push('invest')}catch(e){}
  const tb=$('#tabbar');const ib=tb&&tb.querySelector('[data-go=insta]');const NB=$('#igTabNew');
  if(ib){ib.dataset.go='invest';ib.setAttribute('aria-label','투자 (주식 모의투자)');ib.innerHTML=`${pxi('chartUp')}<span class="tl">투자</span>`}
  /* 메뉴추천 · 소셜 오른쪽 탭 */
  const rail=document.createElement('div');rail.id='rcRail';rail.className='rc-rail';rail.setAttribute('role','tablist');rail.setAttribute('aria-orientation','vertical');
  rail.innerHTML=`<button type="button" role="tab" data-rcgo="recipe">${pxi('tRecipe')}<span>메뉴추천</span></button><button type="button" role="tab" data-rcgo="insta">${pxi('tSocial')}<span>소셜</span></button>`;document.body.appendChild(rail);if(NB)rail.querySelector('[data-rcgo=insta]').appendChild(NB);
  rail.addEventListener('click',e=>{const b=e.target.closest('[data-rcgo]');if(!b)return;try{playSfx('select')}catch(x){}go(b.dataset.rcgo)});
  /* 투자 · 파밍: 같은 화면(#pgCoin)을 쓰고, 오른쪽 탭만 나눠요 */
  const sync=()=>{const t=typeof TAB!=='undefined'?TAB:'';
    rail.querySelectorAll('[data-rcgo]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.rcgo===t)));
    if(t==='insta'){const r=tb.querySelector('[data-go=recipe]');tb.querySelectorAll('[data-go]').forEach(b=>b.removeAttribute('aria-current'));r&&r.setAttribute('aria-current','page');try{moveInd()}catch(x){}}
    const inv=t==='invest';document.querySelectorAll('#pgCoin .cf-rail [data-shopt]').forEach(b=>{const stk=/^stk/.test(b.dataset.shopt);b.classList.toggle('rail-off',inv?!stk:stk)})};
  {const _go=go;go=function(t){if(t==='invest'){const r=_go.apply(this,arguments);document.body.dataset.tab='invest';const want=()=>{try{if(TAB==='invest'&&SHOP_T!=='stk'){shopTab('stk');if(SHOP_T!=='stk'){['#cfMkt','#cfMis','#cfShop'].forEach(q=>{const e=$(q);if(e)e.hidden=true});const k=$('#cfStk');if(k){k.hidden=false;try{window.stPaint()}catch(z){}}}}}catch(x){}};want();let n=0;const iv=setInterval(()=>{n++;if(TAB!=='invest'||SHOP_T==='stk'||n>20){clearInterval(iv);return}want()},300);sync();return r}
    const r=_go.apply(this,arguments);if(t==='coin'){try{if(SHOP_T==='stk')shopTab('mkt')}catch(x){}}sync();return r}}
  {const _st=shopTab;shopTab=function(){const r=_st.apply(this,arguments);try{sync()}catch(x){}return r}}
  sync();
  const st=document.createElement('style');st.textContent=`
body[data-tab=invest] #pgCoin{display:block}body[data-tab=invest] main.wrap{display:none}
html #pgCoin#pgCoin#pgCoin .shop-tabs.cf-rail .chip.rail-off{display:none!important}
.rc-rail{display:none}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .rc-rail{position:fixed;z-index:30;right:max(12px,calc((100vw - 760px)/2 + 12px));top:calc(80px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:3px}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) main.wrap,html:not([data-ui=big]) body[data-tab=insta] #pgInsta{padding-right:calc(var(--s4,16px) + 46px)!important}
.rc-rail button{position:relative;display:grid!important;justify-items:center;gap:1px;width:42px;height:40px;min-height:40px!important;padding:5px 2px!important;border:0!important;border-radius:0 var(--r1,4px) var(--r1,4px) 0!important;background:color-mix(in srgb,var(--surface-sub) 10%,var(--bg-main))!important;box-shadow:none!important;color:#585858!important;font-family:Galmuri11,Pretendard,"NEXON Lv1 Gothic","Apple SD Gothic Neo","Malgun Gothic",sans-serif!important;font-size:9px!important;font-weight:400;line-height:12.6px}
.rc-rail button .pxi{width:14px!important;height:14px!important}
.rc-rail button span{font-size:9px;line-height:10.35px;white-space:nowrap}
.rc-rail button[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
.rc-rail .newb{position:absolute!important;top:1px!important;right:1px!important;left:auto!important;bottom:auto!important;transform:none!important;min-width:0!important;width:auto!important;height:auto!important;padding:0 3px!important;border-radius:6px!important;font-size:7px!important;line-height:1.4!important;box-shadow:none!important}`;document.head.appendChild(st);
})();
/* ── v347 파밍 위 잔액 칩 없애고, 맨 위 쪽지 아이콘 옆에 「보유자산 ○원」 작은 글자 ── */
(function(){const el=document.createElement('span');el.id='topBal';el.setAttribute('aria-live','polite');document.body.appendChild(el);
  const place=()=>{const b=$('#msgBtn');if(!b||getComputedStyle(b).display==='none'){el.hidden=true;return}const r=b.getBoundingClientRect();if(!r.width){el.hidden=true;return}
    el.hidden=false;el.style.right=Math.round(window.innerWidth-r.left+6)+'px';el.style.top=Math.round(r.bottom)+'px';
    const v=typeof stTotal==='function'?stTotal():((typeof CO==='object'&&CO.b)||0);el.textContent=`보유자산 ${Math.round(v).toLocaleString('ko-KR')}원`};
  place();window.addEventListener('resize',place);window.addEventListener('scroll',place,{passive:true});setInterval(place,2000);
  if(typeof coPaint==='function'){const _cp=coPaint;coPaint=function(){const r=_cp.apply(this,arguments);try{place()}catch(e){}return r}}
  const st=document.createElement('style');st.textContent=`#topBal{position:fixed;z-index:41;transform:translateY(-100%);font-size:10px;line-height:1;color:#777;white-space:nowrap;pointer-events:none}
#topBal[hidden],html[data-ui=big] #topBal{display:none!important}
#pgCoin .shop-head{display:none!important}`;document.head.appendChild(st)})();
/* ── v348 메뉴추천 · 소셜: 위 칩 줄에는 「필터」만 · 나머지(전체 · 반찬 · 밀프랩 · 술안주 · 즐겨찾기 · 재료 100%만 · 내가 가져온 글)는 필터 안 「보기」 칸으로 ── */
(function(){
  function setup(modes){if(!modes||modes.dataset.fx)return;const tog=modes.querySelector('.rf-tog');const fold=modes.nextElementSibling&&modes.nextElementSibling.matches('details.rfold')?modes.nextElementSibling:null;const box=fold&&fold.querySelector('.filters');if(!tog||!box)return;modes.dataset.fx='1';
    let orig=[];const grab=()=>{orig=[...modes.querySelectorAll('button')].filter(b=>b!==tog&&b.id!=='addBtn'&&!b.dataset.keep&&b.id!=='igCfgBtn');orig.forEach(b=>{if(!b.classList.contains('fx-moved'))b.classList.add('fx-moved')})};grab();
    const g=document.createElement('div');g.className='fx-view';g.innerHTML='<div class="fx-h">보기</div><div class="row fx-chips"></div>';box.prepend(g);const row=g.querySelector('.fx-chips');
    const paint=()=>{grab();row.innerHTML='';orig.forEach((b,i)=>{if(b.hidden||b.dataset.mode==='fav')return;const c=document.createElement('button');c.type='button';c.className='chip fx-chip';c.dataset.fx=i;c.textContent=b.textContent.trim();const on=b.getAttribute('aria-pressed')==='true'||b.classList.contains('on');c.setAttribute('aria-pressed',String(on));row.appendChild(c)});
      const act=orig.some((b,i)=>i>0&&(b.getAttribute('aria-pressed')==='true'||b.classList.contains('on')));tog.classList.toggle('fx-has',act)};
    row.addEventListener('click',e=>{const c=e.target.closest('[data-fx]');if(!c)return;e.preventDefault();const b=orig[+c.dataset.fx];b&&b.click();setTimeout(paint,0)});
    paint();new MutationObserver(paint).observe(modes,{attributes:true,subtree:true,childList:true,characterData:true,attributeFilter:['aria-pressed','class','hidden']});
    /* 필터를 누르면 접힌 칸이 열려요 (원래 동작) · 열려 있지 않으면 열기 */}
  const run=()=>{document.querySelectorAll('#rtools>.modes, #pgInsta .modes').forEach(setup)};run();setTimeout(run,800);setTimeout(run,2500);
  if(typeof igRender==='function'){const _ir=igRender;igRender=function(){const r=_ir.apply(this,arguments);try{run()}catch(e){}return r}}
  const st=document.createElement('style');st.textContent=`
html body .modes button.fx-moved.fx-moved:not(#addBtn):not(#igCfgBtn),html body #rtools .modes button.fx-moved,html body #pgInsta .modes button.fx-moved{display:none!important}
.fx-view{margin:0 0 10px}.fx-h{font-weight:600;font-size:14px;margin-bottom:6px}
.fx-chips{display:flex;flex-wrap:wrap;gap:6px}
.fx-chip{min-height:0!important;padding:6px 10px!important;border:0!important;border-radius:8px!important;background:#F1F1F1!important;box-shadow:none!important;font-size:12px!important;color:#444!important}
.fx-chip[aria-pressed=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
.rf-tog.fx-has{position:relative}.rf-tog.fx-has::after{content:"";position:absolute;top:4px;right:4px;width:6px;height:6px;border-radius:2px;background:var(--accent-point)}
/* 소셜 카드 제목이 별 아이콘 밖으로 넘치지 않게 */
#pgInsta .ig-card h3,main.wrap .res .grid .card h3{font-size:14px!important;line-height:1.3!important;padding-right:30px!important;word-break:keep-all;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}`;document.head.appendChild(st)})();
/* v349 필터 버튼: 오른쪽 정렬 · 간격 정리 · 누르면 확실히 열리고 닫혀요 (다른 처리와 겹쳐도 한 번만) */
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.modes .rf-tog');if(!b)return;const m=b.closest('.modes');if(m&&m.dataset.fxp)return;const d=m&&m.nextElementSibling&&m.nextElementSibling.matches('details.rfold')?m.nextElementSibling:null;if(!d)return;
  e.preventDefault();e.stopImmediatePropagation();d.open=!d.open;b.setAttribute('aria-expanded',String(d.open));b.setAttribute('aria-pressed',String(d.open));b.textContent=d.open?'필터 ▴':'필터';try{playSfx('tap')}catch(x){}
  if(d.open)setTimeout(()=>{try{const r=d.getBoundingClientRect();if(r.top>window.innerHeight-120)d.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}},50)},true);
{const st=document.createElement('style');st.textContent=`html body #rtools>.modes,html body #pgInsta .modes{display:flex!important;justify-content:flex-end!important;flex-wrap:nowrap!important;overflow:visible!important;margin:8px 0 6px!important;padding:0!important;gap:0!important;min-height:0!important}
html body #rtools>.modes .rf-tog,html body #pgInsta .modes .rf-tog{margin:0 0 0 auto!important}
html body .rfold[open]{margin:4px 0 10px!important}
html body #rtools{padding-top:0!important;padding-bottom:0!important}
html body #rtools{margin-top:-2px!important;margin-bottom:-28px!important}
html body #pgInsta .modes{margin-top:8px!important}`;document.head.appendChild(st)}
/* ── v349 오른쪽 탭(메뉴추천 · 투자 · 파밍)을 홈피 탭과 똑같이: 이 기기에서 홈피 탭을 실제로 재서 같은 크기 · 글자 · 위치로 맞춰요 ── */
(function(){const K='fridge-chef-railcss2';
  function apply(v){if(!v)return;const R=document.documentElement.style;const px=n=>Math.round(n*10)/10+'px';
    R.setProperty('--rl-w',px(v.w));R.setProperty('--rl-h',px(v.h));R.setProperty('--rl-pad',v.pad);R.setProperty('--rl-fs',v.fs);R.setProperty('--rl-lh',v.lh);R.setProperty('--rl-gap',v.gap);R.setProperty('--rl-rad',v.rad);
    R.setProperty('--rl-bg',v.bg);R.setProperty('--rl-col',v.col);R.setProperty('--rl-iw',v.iw);R.setProperty('--rl-ih',v.ih);R.setProperty('--rl-sfs',v.sfs);R.setProperty('--rl-slh',v.slh);R.setProperty('--rl-rgap',v.rgap);R.setProperty('--rl-ff',v.ff);R.setProperty('--rl-right',px(v.right));R.setProperty('--rl-cl',px(v.cl==null?12:v.cl));R.setProperty('--rl-jc',v.ac||'normal');RAIL=v;place()}
  let RAIL=null;try{RAIL=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
  function measure(){const r=$('#pSub');if(!r||!r.offsetParent)return;const b=[...r.querySelectorAll('button[data-sub]')].find(x=>x.offsetParent&&x.getAttribute('aria-selected')!=='true');if(!b)return;const br=b.getBoundingClientRect();const b0=[...r.querySelectorAll('button[data-sub]')].find(x=>x.offsetParent)||b;if(!br.width)return;
    const bs=getComputedStyle(b),rs=getComputedStyle(r),ic=b.querySelector('.pxi'),is=ic&&getComputedStyle(ic),sp=b.querySelector('span:not(.pxi)'),ss=sp&&getComputedStyle(sp);
    const v={w:br.width,h:br.height,pad:bs.padding,fs:bs.fontSize,lh:bs.lineHeight,gap:bs.rowGap,rad:bs.borderRadius,bg:bs.backgroundColor,col:bs.color,iw:is?is.width:'14px',ih:is?is.height:'14px',sfs:ss?ss.fontSize:bs.fontSize,slh:ss?ss.lineHeight:'normal',rgap:rs.rowGap,ff:bs.fontFamily,ac:bs.alignContent,
      cl:(()=>{const m=document.querySelector('#mhMain'),P=document.getElementById('pgParty');const pl=P?P.getBoundingClientRect().left:0;return m?m.getBoundingClientRect().left-pl:12})(),right:(()=>{const P=document.getElementById('pgParty');const pr=P?P.getBoundingClientRect().right:window.innerWidth;return pr-br.right})(),stick:(parseFloat(rs.top)||56)+(parseFloat(rs.paddingTop)||0),top0:b0.getBoundingClientRect().top+window.scrollY};
    try{localStorage.setItem(K,JSON.stringify(v))}catch(e){}apply(v)}
  /* 메뉴추천 오른쪽 탭: 홈피 탭처럼 처음엔 카드 옆 자리, 스크롤하면 위에 붙어요 */
  function place(){const el=$('#rcRail');if(!el)return;const v=RAIL;const card=(typeof TAB!=='undefined'&&TAB==='insta')?$('#pgInsta'):(typeof TAB!=='undefined'&&TAB==='fridge')?document.querySelector('main.wrap>.side'):document.querySelector('main.wrap>.res');const cr=card&&card.offsetParent?card.getBoundingClientRect().top+window.scrollY:null;const t0=cr!=null?cr+24:(v?v.top0:180),st=v?v.stick:80;el.style.top=Math.max(st,t0-window.scrollY)+'px';if(card&&card.offsetParent){el.style.right=Math.round(window.innerWidth-card.getBoundingClientRect().right-el.offsetWidth)+'px'}else if(v)el.style.right=Math.round(v.right)+'px'}
  window.addEventListener('scroll',place,{passive:true});window.addEventListener('resize',()=>{measure();place()});
  {const _g=go;go=function(t){const r=_g.apply(this,arguments);if(t==='party')setTimeout(measure,350);setTimeout(place,0);return r}}
  if(typeof setSub==='function'){const _ss=setSub;setSub=function(){const r=_ss.apply(this,arguments);setTimeout(measure,200);return r}}
  setTimeout(measure,1200);apply(RAIL);
  const sel=`html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip,html:not([data-ui=big]) body .rc-rail button`;
  const st=document.createElement('style');st.textContent=`
${sel}{width:var(--rl-w,42px)!important;height:var(--rl-h,40px)!important;min-height:var(--rl-h,40px)!important;padding:var(--rl-pad,5px 2px)!important;font-size:var(--rl-fs,9px)!important;line-height:var(--rl-lh,12.6px)!important;gap:var(--rl-gap,1px)!important;border-radius:var(--rl-rad,0 4px 4px 0)!important;background:var(--rl-bg,#E7E7E7)!important;color:var(--rl-col,#585858)!important;font-family:var(--rl-ff,Galmuri11,sans-serif)!important;align-content:var(--rl-jc,normal)!important;display:grid!important;justify-items:center}
html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip .pxi,html:not([data-ui=big]) body .rc-rail button .pxi{width:var(--rl-iw,14px)!important;height:var(--rl-ih,14px)!important}
html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip .cf-rl,html:not([data-ui=big]) body .rc-rail button>span:not(.pxi){font-size:var(--rl-sfs,9px)!important;line-height:var(--rl-slh,10.35px)!important}
html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail,html:not([data-ui=big]) body .rc-rail{gap:var(--rl-rgap,3px)!important}
html:not([data-ui=big]) #pgCoin#pgCoin .cf-body{grid-template-columns:minmax(0,1fr) var(--rl-w,42px)!important}
html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip[aria-selected=true],html:not([data-ui=big]) body .rc-rail button[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) main.wrap,html:not([data-ui=big]) body[data-tab=insta] #pgInsta{padding-right:calc(var(--rl-right,12px) + var(--rl-w,42px) + 4px)!important}`;document.head.appendChild(st)})();
/* v350 오른쪽 탭 통일: 아이콘 색(진하던 것) · 파밍/투자 화면 양옆 여백을 홈피와 같게 · 새 글 숫자 표시 */
{const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) body .rc-rail button:not([aria-selected=true]) .pxi,html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip:not([aria-selected=true]) .pxi{color:var(--rl-col,#585858)!important}
html:not([data-ui=big]) body .rc-rail button[aria-selected=true] .pxi,html:not([data-ui=big]) #pgCoin#pgCoin .shop-tabs.cf-rail .chip[aria-selected=true] .pxi{color:var(--on-accent)!important}
html:not([data-ui=big]) body .rc-rail .pxi rect,html:not([data-ui=big]) #pgCoin .cf-rail .pxi rect{fill:currentColor!important}
html:not([data-ui=big]) body:is([data-tab=coin],[data-tab=invest]) #pgCoin{padding-left:var(--rl-cl,12px)!important;padding-right:var(--rl-right,12px)!important}
html:not([data-ui=big]) body .rc-rail .newb{background:var(--accent-point)!important;color:var(--on-accent)!important}`;document.head.appendChild(st)}
/* v352 메뉴추천 · 소셜도 홈피처럼 흰 카드(바깥선) 안에 · 카드 오른쪽 끝에 오른쪽 탭이 붙어요 */
{const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) body[data-tab=recipe] main.wrap{padding-left:var(--rl-cl,12px)!important;padding-right:calc(var(--rl-right,12px) + var(--rl-w,42px))!important}
html:not([data-ui=big]) body[data-tab=recipe] main.wrap>.res{background:var(--paper,#fff);box-shadow:0 0 0 1px var(--paper-line,#E4E4E4);border-radius:var(--r3,12px) 0 var(--r3,12px) var(--r3,12px);padding:16px 12px!important;min-width:0}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta{margin-top:22px!important;margin-left:var(--rl-cl,12px)!important;margin-right:calc(var(--rl-right,12px) + var(--rl-w,42px))!important;padding:16px 12px!important;background:var(--paper,#fff);box-shadow:0 0 0 1px var(--paper-line,#E4E4E4);border-radius:var(--r3,12px) 0 var(--r3,12px) var(--r3,12px);max-width:none!important;box-sizing:border-box}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta>#igSec{margin-top:0!important}`;document.head.appendChild(st)}
/* v353 메뉴추천 · 소셜 정리: 위쪽 여백 줄이고 「+ 내 레시피」는 필터 옆으로 · 글자 크기 통일 (제목 13 · 본문 11 · 작은 글 10) */
(function(){const mv=()=>{const a=$('#addBtn'),m=document.querySelector('#rtools>.modes'),t=m&&m.querySelector('.rf-tog');if(a&&t&&a.nextElementSibling!==t){t.before(a)}};mv();setTimeout(mv,1500);
  const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) body[data-tab=recipe] main.wrap{padding-top:14px!important}
html:not([data-ui=big]) body[data-tab=recipe] .res>.phead{display:none!important}
html:not([data-ui=big]) body[data-tab=recipe] #rtools>.modes{gap:6px!important}
html:not([data-ui=big]) body[data-tab=recipe] #rtools>.modes #addBtn{margin:0 0 0 auto!important;min-height:0!important;padding:6px 10px!important;border-radius:8px!important;font-size:11px!important;line-height:1.2!important}
html:not([data-ui=big]) body[data-tab=recipe] #rtools>.modes #addBtn+.rf-tog{margin-left:0!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .rf-tog{min-height:0!important;padding:6px 10px!important;border-radius:8px!important;font-size:11px!important;line-height:1.2!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .rsearch{margin:0!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .rsearch input{height:38px!important;min-height:0!important;font-size:16px!important;padding:0 2px!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .rsearch input::placeholder{font-size:12px!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .filters{font-size:11px!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .filters>div>div:first-child,html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .fx-h,html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .filters label.f{font-size:12px!important;font-weight:700!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .filters .tool,html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .fx-chip{font-size:11px!important}
html:not([data-ui=big]) body[data-tab=recipe] .res .sec>h2,html:not([data-ui=big]) body[data-tab=insta] #pgInsta h2,html:not([data-ui=big]) body[data-tab=insta] #pgInsta .sec>h3{font-size:13px!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .card .meta{font-size:10px!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .card .ing{font-size:11px!important;line-height:1.45!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .shuf{font-size:11px!important;padding:5px 10px!important;min-height:0!important}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta .ig-head{gap:6px!important;margin:0 0 8px!important}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta .ig-head :is(.chip,.newb,select){font-size:11px!important;min-height:0!important;padding:5px 10px!important;border-radius:8px!important;height:auto!important;line-height:1.3!important}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta .ig-head select{padding-right:22px!important}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta>#igSec{padding-top:0!important}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta .ig-feed{margin-top:4px!important}html:not([data-ui=big]) body[data-tab=insta] #pgInsta .modes{margin-bottom:0!important}`;document.head.appendChild(st)})();
/* v354 소셜 위쪽도 메뉴추천처럼: [검색] 다음 줄 오른쪽에 [계정·설정][필터] · 새로고침 · 팔로우 고르기는 필터 안으로 · 새 글 수는 오른쪽 탭에 */
(function(){const mv=()=>{const P=$('#pgInsta');if(!P)return;const m=P.querySelector('.modes'),t=m&&m.querySelector('.rf-tog');const fold=m&&m.nextElementSibling;const box=fold&&fold.querySelector('.filters');
    const cfg=$('#igCfgBtn');if(cfg&&t&&cfg.nextElementSibling!==t){cfg.dataset.keep='1';t.before(cfg)}
    if(box&&!box.querySelector('.fx-acct')){const g=document.createElement('div');g.className='fx-acct';g.innerHTML='<div class="fx-h">계정</div><div class="row fx-acrow"></div>';const fv=box.querySelector('.fx-view');(fv?fv.after(g):box.prepend(g))}
    const row=box&&box.querySelector('.fx-acrow');const wl=P.querySelector('.ig-head .wv-l'),now=$('#igNow');if(row){if(wl&&wl.parentElement!==row)row.appendChild(wl);if(now&&now.parentElement!==row)row.appendChild(now)}};
  mv();setTimeout(mv,800);setTimeout(mv,2500);if(typeof igRender==='function'){const _r=igRender;igRender=function(){const x=_r.apply(this,arguments);try{mv()}catch(e){}return x}}
  const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) body[data-tab=insta] #pgInsta .ig-head{display:none!important}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta .modes{gap:6px!important}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta .modes #igCfgBtn{display:inline-flex!important;margin:0 0 0 auto!important;min-height:0!important;padding:6px 10px!important;border-radius:8px!important;font-size:11px!important;line-height:1.2!important;background:#E9E9E9!important;border:0!important}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta .modes #igCfgBtn+.rf-tog{margin-left:0!important}
html:not([data-ui=big]) body[data-tab=recipe] #rtools>.modes #addBtn{background:#E9E9E9!important;border:0!important}
.fx-acct{margin:0 0 10px}.fx-acrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.fx-acrow .chip,.fx-acrow select{font-size:11px!important;min-height:0!important;padding:6px 10px!important;border-radius:8px!important;height:auto!important}
.fx-acrow .wv-l{margin:0!important}.fx-acrow select{max-width:100%!important;padding-right:22px!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) main.wrap>.res,html:not([data-ui=big]) body[data-tab=insta] #pgInsta{padding-top:14px!important}
html:not([data-ui=big]) body[data-tab=insta] #pgInsta{margin-top:14px!important}`;document.head.appendChild(st)})();
/* v355 필터 칸: <details> 대신 보통 칸으로 (아이폰에서 안 열리던 문제) · 더 작고 촘촘하게 */
(function(){
  function conv(modes){if(!modes||modes.dataset.fxp)return;const d=modes.nextElementSibling;if(!d||!d.matches('details.rfold'))return;const f=d.querySelector('.filters');if(!f)return;modes.dataset.fxp='1';
    const p=document.createElement('div');p.className='fx-panel';p.hidden=true;p.appendChild(f);d.after(p);d.classList.add('fx-gone')}
  const run=()=>document.querySelectorAll('#rtools>.modes, #pgInsta .modes').forEach(conv);run();setTimeout(run,800);setTimeout(run,2500);
  window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.modes .rf-tog');if(!b)return;const m=b.closest('.modes');run();let p=m.nextElementSibling;while(p&&!p.classList.contains('fx-panel'))p=p.nextElementSibling;if(!p)return;
    e.preventDefault();e.stopImmediatePropagation();p.hidden=!p.hidden;const on=!p.hidden;b.setAttribute('aria-expanded',String(on));b.setAttribute('aria-pressed',String(on));b.textContent=on?'필터 ▴':'필터';try{playSfx('tap')}catch(x){}},true);
  const st=document.createElement('style');st.textContent=`
details.rfold.fx-gone{display:none!important}
.fx-panel{margin:6px 0 4px;padding:10px;border-radius:12px;background:#FAFAFA}
.fx-panel[hidden]{display:none!important}
.fx-panel .filters{display:flex!important;flex-direction:column;gap:8px!important;margin:0!important;padding:0!important;font-size:10.5px!important;border:0!important;background:none!important;box-shadow:none!important}
.fx-panel .filters>*{margin:0!important}
.fx-panel .fx-h,.fx-panel .filters>div>div:first-child,.fx-panel .filters label.f{font-size:11px!important;font-weight:700!important;margin:0 0 4px!important}
.fx-panel .filters label.f .small{font-size:10px!important;font-weight:400;color:#999;margin-left:4px}
.fx-panel .filters input[type=range]{width:100%;height:16px!important;margin:2px 0 0!important}
.fx-panel .row,.fx-panel .fx-chips,.fx-panel .fx-acrow{display:flex!important;flex-wrap:wrap;gap:4px!important;margin:0!important}
.fx-panel .tool,.fx-panel .fx-chip,.fx-panel .fx-acrow .chip,.fx-panel .fx-acrow select{min-height:0!important;padding:4px 8px!important;border-radius:7px!important;font-size:10.5px!important;line-height:1.3!important}
.fx-panel .tool input{width:11px;height:11px;margin:0 3px 0 0!important}
.fx-panel .fx-view,.fx-panel .fx-acct{margin:0!important}`;document.head.appendChild(st)})();
/* ── v356 메뉴추천 탭 오른쪽: [레시피 | 소셜레시피 | 즐겨찾기] · 두 화면 필터 칸 순서 · 이름 통일 ── */
(function(){const rail=$('#rcRail');if(!rail)return;
  const r=rail.querySelector('[data-rcgo=recipe]'),i=rail.querySelector('[data-rcgo=insta]');
  if(r){const sp=r.querySelector('span:not(.pxi)');if(sp)sp.textContent='레시피'}
  if(i){const sp=i.querySelector('span:not(.pxi)');if(sp){sp.textContent='소셜레시피';sp.classList.add('rl-long')}}
  if(!rail.querySelector('[data-rcgo=fav]'))rail.insertAdjacentHTML('beforeend',`<button type="button" role="tab" data-rcgo="fav">${pxi('star')}<span>즐겨찾기</span></button>`);
  const modeBtn=m=>document.querySelector(`#rtools .modes [data-mode="${m}"]`);
  const favOn=()=>{const b=modeBtn('fav');return !!(b&&b.getAttribute('aria-pressed')==='true')};
  const mark=()=>{const t=typeof TAB!=='undefined'?TAB:'';const cur=t==='insta'?'insta':t==='fridge'?'fridge':t==='recipe'?(favOn()?'fav':'recipe'):'';rail.querySelectorAll('[data-rcgo]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.rcgo===cur)));document.body.classList.toggle('rc-fav',cur==='fav')};
  rail.addEventListener('click',e=>{const b=e.target.closest('[data-rcgo]');if(!b)return;const k=b.dataset.rcgo;if(k==='insta'||k==='fridge')return;/* 소셜 · 냉장고는 원래대로 */
    e.preventDefault();e.stopImmediatePropagation();try{playSfx('select')}catch(x){}if(TAB!=='recipe')go('recipe');
    const want=k==='fav'?'fav':'all';const mb=modeBtn(want);if(mb&&mb.getAttribute('aria-pressed')!=='true')mb.click();setTimeout(mark,0);window.scrollTo(0,0)},true);
  {const _g=go;go=function(){const x=_g.apply(this,arguments);setTimeout(mark,0);return x}}
  const mm=document.querySelector('#rtools .modes');if(mm)new MutationObserver(mark).observe(mm,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});mark();
  /* 필터 칸 순서 통일: 보기 → 최대 조리시간 → (조리도구) → 난이도 → 종류 → 계정 · 「전체 메뉴」 → 「전체」 */
  const tidy=()=>{const p=document.querySelector('#pgInsta .fx-panel .filters');if(p){const a=p.querySelector('.fx-acct');if(a&&a!==p.lastElementChild)p.appendChild(a)}
    document.querySelectorAll('#rtools .fx-chip').forEach(c=>{if(c.textContent.trim()==='전체 메뉴')c.textContent='전체'})};
  tidy();setTimeout(tidy,900);setTimeout(tidy,2600);new MutationObserver(tidy).observe(document.body,{childList:true,subtree:false});
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.rf-tog,.fx-chip'))setTimeout(tidy,0)},true);
  const st=document.createElement('style');st.textContent=`.rc-rail .rl-long{letter-spacing:-.06em;font-size:8px!important}`;document.head.appendChild(st)})();
/* ── v359 아래 탭: 홈 · 메뉴추천 · 투자 · 부동산(곧 개봉) · 파밍
   · 냉장고는 메뉴추천 탭 오른쪽 맨 위 패널로 [냉장고 | 레시피 | 소셜레시피 | 즐겨찾기] ── */
(function(){
  PXM.tEstate=['............','......KKKKK.','......K...K.','.KKKK.K.K.K.','.K..K.K...K.','.K.KK.K.K.K.','.K..K.K...K.','.K.KK.K.K.K.','.K..K.K...K.','KKKKKKKKKKKK','............','............'];
  try{if(!TABS.includes('estate'))TABS.push('estate')}catch(e){}
  const tb=$('#tabbar');const fb=tb&&tb.querySelector('[data-go=fridge]');
  if(fb){fb.dataset.go='estate';fb.setAttribute('aria-label','부동산 (곧 개봉)');fb.innerHTML=`${pxi('tEstate')}<span class="tl">부동산</span>`;const inv=tb.querySelector('[data-go=invest]');if(inv)inv.after(fb)}
  /* 부동산 화면 */
  if(!$('#pgEstate')){const pg=document.createElement('section');pg.id='pgEstate';pg.className='page';pg.innerHTML=`<div class="es-card">${pxi('tEstate')}<b>부동산</b><span class="es-soon">곧 개봉</span></div>`;const ref=$('#pgCoin')||document.querySelector('main.wrap');ref.after(pg)}
  /* 냉장고 = 메뉴추천 탭 오른쪽 맨 위 */
  const rail=$('#rcRail');if(rail&&!rail.querySelector('[data-rcgo=fridge]'))rail.insertAdjacentHTML('afterbegin',`<button type="button" role="tab" data-rcgo="fridge">${pxi('tFridge')}<span>냉장고</span></button>`);
  const cur=()=>{const t=typeof TAB!=='undefined'?TAB:'';if(t==='fridge'||t==='insta'){const r=tb.querySelector('[data-go=recipe]');tb.querySelectorAll('[data-go]').forEach(b=>b.removeAttribute('aria-current'));r&&r.setAttribute('aria-current','page');try{moveInd()}catch(x){}}
    if(rail)rail.querySelectorAll('[data-rcgo=fridge]').forEach(b=>b.setAttribute('aria-selected',String(t==='fridge')))};
  {const _g=go;go=function(){const x=_g.apply(this,arguments);setTimeout(cur,0);return x}}cur();setTimeout(()=>{try{moveInd()}catch(e){}},300);
  const st=document.createElement('style');st.textContent=`
#pgEstate{display:none}body[data-tab=estate] #pgEstate{display:block}body[data-tab=estate] main.wrap{display:none}
#pgEstate .es-card{margin:22px var(--rl-right,12px) 0 var(--rl-cl,12px);padding:56px 16px;border-radius:var(--r3,12px);background:var(--paper,#fff);box-shadow:0 0 0 1px var(--paper-line,#E4E4E4);display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
#pgEstate .es-card .pxi{width:44px;height:44px;color:#585858}
#pgEstate .es-card b{font-size:14px}
#pgEstate .es-soon{display:inline-block;padding:4px 10px;border-radius:8px;background:var(--accent-point);color:var(--on-accent);font-size:11px;font-weight:700}
html:not([data-ui=big]) body[data-tab=fridge] .rc-rail{position:fixed;z-index:30;right:12px;display:flex;flex-direction:column;gap:var(--rl-rgap,3px)}
html:not([data-ui=big]) body[data-tab=fridge] main.wrap{padding-top:14px!important;padding-left:var(--rl-cl,12px)!important;padding-right:calc(var(--rl-right,12px) + var(--rl-w,42px))!important}
html:not([data-ui=big]) body[data-tab=fridge] main.wrap>.side{background:var(--paper,#fff);box-shadow:0 0 0 1px var(--paper-line,#E4E4E4);border-radius:var(--r3,12px) 0 var(--r3,12px) var(--r3,12px);padding:16px 12px!important;min-width:0}`;document.head.appendChild(st)})();
/* v360 레시피 화면: 섹션 제목 · 설명 글자 없애기 (「다른 메뉴 추천」 버튼은 그대로) */
{const st=document.createElement('style');st.textContent=`body[data-tab=recipe] main.wrap .res .sec>h2,body[data-tab=recipe] main.wrap .res .sec>h3,body[data-tab=recipe] #h2s{display:none!important}
body[data-tab=recipe] main.wrap .res .sec>#shuf,body[data-tab=recipe] main.wrap .res .sec>.shuf{margin-top:0!important}`;document.head.appendChild(st)}
/* v362 즐겨찾기 화면: 「+ 내 레시피」 · 「다른 메뉴 추천」 없애기 */
{const st=document.createElement('style');st.textContent=`body.rc-fav[data-tab=recipe] #addBtn,body.rc-fav[data-tab=recipe] main.wrap .res .shuf,body.rc-fav[data-tab=recipe] #shuf{display:none!important}`;document.head.appendChild(st)}
/* v363 「+ 내 레시피」 · 「필터」 · 「계정·설정」 버튼 더 작게 · 위아래 여백 줄이기 */
{const st=document.createElement('style');st.textContent=`
html body #rtools>.modes,html body #pgInsta .modes{margin:4px 0 2px!important;gap:4px!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) :is(#rtools>.modes,#pgInsta .modes) :is(#addBtn,#igCfgBtn,.rf-tog){min-height:0!important;height:auto!important;padding:3px 8px!important;border-radius:6px!important;font-size:10px!important;line-height:1.3!important}
html:not([data-ui=big]) body:is([data-tab=recipe],[data-tab=insta]) .rsearch input{height:34px!important}
html body #rtools{margin-bottom:-36px!important}
.rf-tog.fx-has::after{top:2px!important;right:2px!important;width:5px!important;height:5px!important}
html:not([data-ui=big]) body[data-tab=recipe] main.wrap .res .shuf{padding:3px 8px!important;border-radius:6px!important;font-size:10px!important;min-height:0!important;line-height:1.3!important}`;document.head.appendChild(st)}

/* ── v374 메뉴추천 · 즐겨찾기: 목록 맨 아래에 저절로 떠 있던 레시피 상세는 숨겨요
   · 카드를 누르면 그 카드 바로 아래에서 펼쳐지는 건 그대로
   · 식단표 · 위시 · 레시피 저장처럼 일부러 연 상세(아래로 스크롤해서 보여 주는 것)는 그대로 보여요 ── */
(function(){const d=document.getElementById('detail');if(!d)return;let EXPL=null;
  const _siv=d.scrollIntoView.bind(d);d.scrollIntoView=function(){try{EXPL=st.sel;d.hidden=false}catch(e){}return _siv.apply(null,arguments)};
  const hide=()=>{try{if(!d.classList.contains('dl-inline')&&(st.sel==null||st.sel!==EXPL))d.hidden=true}catch(e){}};
  {const _r=render;render=function(){const o=_r.apply(this,arguments);hide();return o}}
  try{hide()}catch(e){}})();

/* ── v387 투자 안의 내용(주문 · 보유 · 순위 · 관심 · 테마 · 종목 상세)은 모두 프리텐다드 · 글씨 크기 · 오른쪽 탭(아이콘 · 글씨)은 그대로 ── */
{const st=document.createElement('style');st.textContent=`html body #pgCoin #cfStk,html body #pgCoin #cfStk *:not(svg):not(path),html body #pgCoin #cfStk svg text,html body #stOv#stOv,html body #stOv#stOv *:not(svg):not(path),html body #stOv#stOv svg text{font-family:"Pretendard",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif!important}`;document.head.appendChild(st)}

/* ── v388 목록 글씨: 증권사 관심종목 화면처럼 이름 · 현재가는 크고 굵게, 현재가도 오르면 빨강 · 내리면 파랑 ── */
{const st=document.createElement('style');st.textContent=`
html body #pgCoin #cfStk .st-row .st-nm b{font-size:14.5px!important;font-weight:700!important;letter-spacing:-.2px;color:#111}
html body #pgCoin #cfStk .st-row .st-nm em{font-size:11px!important;font-weight:400!important;color:#999}
html body #pgCoin #cfStk .st-row .st-pr b{font-size:15.5px!important;font-weight:700!important;letter-spacing:-.3px;font-variant-numeric:tabular-nums}
html body #pgCoin #cfStk .st-row .st-pr em{font-size:12.5px!important;font-weight:600!important;font-variant-numeric:tabular-nums}
html body #pgCoin #cfStk .st-row .st-pr:has(em.up) b{color:#e5484d}html body #pgCoin #cfStk .st-row .st-pr:has(em.dn) b{color:#3b82f6}`;document.head.appendChild(st)}

/* ── v391 숫자가 움직이는 게 보이게: 새 시세가 들어오면 바뀐 가격이 예전 값에서 새 값으로 굴러가고(0.7초), 오르면 빨강 · 내리면 파랑으로 잠깐 반짝여요
   · 주식주문 · 보유 · 순위 · 관심 · 테마 목록과 종목 상세 창 모두 · 진짜 시세가 바뀔 때만(꾸며 낸 움직임은 없어요) ── */
(function(){const LAST={};
  const num=t=>{const m=String(t).replace(/,/g,'').match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):NaN};
  function roll(b,from,to,txt){const dec=(txt.replace(/,/g,'').match(/\.(\d+)/)||[,''])[1].length,pre=txt.match(/^[^\d-]*/)[0],suf=txt.replace(/^[^\d-]*-?[\d,]*(?:\.\d+)?/,'');
    const t0=performance.now(),D=700;b._tk=1;const fmt=v=>pre+v.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;
    const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);b.textContent=fmt(from+(to-from)*e);if(k<1)requestAnimationFrame(step);else{b.textContent=txt;b._tk=0}};requestAnimationFrame(step)}
  function flash(el,up){el.classList.remove('tk-up','tk-dn');void el.offsetWidth;el.classList.add(up?'tk-up':'tk-dn');clearTimeout(el._tkt);el._tkt=setTimeout(()=>el.classList.remove('tk-up','tk-dn'),1200)}
  function check(key,b,box){if(!b||b._tk)return;const txt=b.textContent.trim(),v=num(txt);if(!isFinite(v))return;key+='|'+txt.replace(/[\d.,\s-]/g,'');const o=LAST[key];LAST[key]=v;if(o===undefined||o===v)return;roll(b,o,v,txt);flash(box||b,v>o)}
  function scan(){document.querySelectorAll('#cfStk .st-row[data-stsym]').forEach(r=>check(r.dataset.stsym,r.querySelector('.st-pr b'),r.querySelector('.st-pr')));
    document.querySelectorAll('#cfStk .sh-row[data-stsym]').forEach(r=>check('h:'+r.dataset.stsym,r.querySelector('.sh-px b'),null));
    const ov=document.querySelector('#stOv.on .st-body');if(ov){const k='ov:'+((ov.querySelector('.st-dt b')||{}).textContent||'');check(k,ov.querySelector('.st-pm b'),ov.querySelector('.st-pm'))}}
  let T=0;const mo=new MutationObserver(()=>{cancelAnimationFrame(T);T=requestAnimationFrame(scan)});
  const hook=()=>{for(const id of ['cfStk','stOv']){const e=document.getElementById(id);if(e&&!e._tkmo){e._tkmo=1;mo.observe(e,{childList:true,subtree:true})}}};hook();setInterval(hook,3000);
  const st=document.createElement('style');st.textContent=`
#cfStk .st-pr,#stOv .st-pm{border-radius:8px;transition:background-color .6s}
#cfStk .st-pr.tk-up,#stOv .st-pm.tk-up{background-color:rgba(229,72,77,.14)}
#cfStk .st-pr.tk-dn,#stOv .st-pm.tk-dn{background-color:rgba(59,130,246,.14)}`;document.head.appendChild(st)})();

/* ── v395 주가가 바뀔 때 배경 반짝임은 빼요(숫자 굴러가는 것만) ── */
{const st=document.createElement('style');st.textContent=`#cfStk .st-pr.tk-up,#cfStk .st-pr.tk-dn,#stOv .st-pm.tk-up,#stOv .st-pm.tk-dn{background-color:transparent!important}#cfStk .st-pr,#stOv .st-pm{transition:none!important}`;document.head.appendChild(st)}
