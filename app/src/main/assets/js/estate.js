/* ── v406 부동산 탭 ─────────────────────────────────────────────
   · 서울 아파트 · 빌라 · 오피스텔 · 상가의 국토교통부 실거래가(re-data 가지, 하루 한 번 갱신)
   · 지도: 브이월드 3D 지도(rmap.html, 같은 주소의 iframe) 위에 가격 핀
   · 실제 가격 그대로 통째로 사요 · 대출은 최대 90% · 매주 월요일에 월세 들어오고 대출 이자 나가요
   · 오른쪽 세로 탭: 지도 · 매물 · 내 부동산 · 시세
   · 기본/부모님 모드(큰 글씨)에서는 숨겨요
   · NPC 그림은 아직 자리만(나중에 받은 그림으로 갈아 끼워요)
──────────────────────────────────────────────────────────────── */
(function(){
const ES_K='fridge-chef-estate';
const BASE=()=>window.ES_BASE||'https://raw.githubusercontent.com/hooparkhoo-wq/naengtul_drrk/re-data/re/';
const TY={apt:['아파트','#22C55E','esApt'],rh:['빌라','#F59E0B','esVilla'],of:['오피스텔','#8B5CF6','esOffi'],sg:['상가','#14B8A6','esShop']};
const TYK=['apt','rh','of','sg'];
const GU={11110:'종로구',11140:'중구',11170:'용산구',11200:'성동구',11215:'광진구',11230:'동대문구',11260:'중랑구',11290:'성북구',11305:'강북구',11320:'도봉구',11350:'노원구',11380:'은평구',11410:'서대문구',11440:'마포구',11470:'양천구',11500:'강서구',11530:'구로구',11545:'금천구',11560:'영등포구',11590:'동작구',11620:'관악구',11650:'서초구',11680:'강남구',11710:'송파구',11740:'강동구'};
const LTV=0.9,LOAN_RATE=0.045,LOANS=[0,30,50,70,90],TAX={apt:.011,rh:.011,of:.046,sg:.046},FIX_COST=300000;
const big=()=>document.documentElement.dataset.ui==='big';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $1=s=>document.querySelector(s);
/* 색 있는 도트 아이콘: 앱 곳곳의 「.pxi rect 한 색」 규칙에 안 덮이게 */
const pxc=k=>pxi(k).replace(/fill="(#[0-9A-Fa-f]+)"/g,'style="fill:$1!important"');

/* ── 도트 아이콘 (직접 그림) ── */
Object.assign(PXM,{
 esMap:['....KKKK....','...K....K...','..K..KK..K..','..K.K..K.K..','..K.K..K.K..','..K..KK..K..','...K....K...','...K....K...','....K..K....','....K..K....','.....KK.....','............'],
 esHouse:['............','.....KK.....','....KKKK....','...KK..KK...','..KK....KK..','.KK......KK.','..K......K..','..K.KKK..K..','..K.K.K..K..','..K.K.K..K..','..KKKKKKKK..','............'],
 esKey:['............','............','............','..KKK.......','.K...K......','.K.K.KKKKKK.','.K...K..K.K.','..KKK...K.K.','............','............','............','............'],
 esSearch:['............','..KKKK......','.K....K.....','K......K....','K......K....','K......K....','K......K....','.K....K.....','..KKKKKK....','.......KK...','........KK..','.........KK.'],
 esBar:['............','.........KK.','.........KK.','......KK.KK.','......KK.KK.','...KK.KK.KK.','...KK.KK.KK.','...KK.KK.KK.','KK.KK.KK.KK.','KK.KK.KK.KK.','KKKKKKKKKKKK','............'],
 esApt:['................','.....KKKKKK.....','.....KWWWWK.....','.....KBWBWK.....','.....KWWWWK.....','..KKKKBWBWK.....','..KWWKWWWWKKKK..','..KBWKBWBWKWWK..','..KWWKWWWWKBWK..','..KBWKBWBWKWWK..','..KWWKWWWWKBWK..','..KBWKBWBWKWWK..','..KWWKWWKWKBWK..','..KWWKWWKWKWWK..','.KKKKKKKKKKKKKK.','................'],
 esVilla:['................','................','................','....KKKKKKKK....','...KRRRRRRRRK...','..KRRRRRRRRRRK..','..KKKKKKKKKKKK..','..KWWWWWWWWWWK..','..KWBBWWWWBBWK..','..KWBBWWWWBBWK..','..KWWWWWWWWWWK..','..KWBBWKKWBBWK..','..KWBBWKOKBBWK..','..KWWWWKKKWWWK..','.KKKKKKKKKKKKKK.','................'],
 esOffi:['................','......KKKK......','.....KTTTTK.....','.....KTBTBK.....','....KKTTTTKK....','....KTBTBTBK....','....KTTTTTTK....','....KTBTBTBK....','....KTTTTTTK....','....KTBTBTBK....','....KTTTTTTK....','....KTBTBTBK....','....KTTKKTTK....','....KTTKOKTK....','..KKKKKKKKKKKK..','................'],
 esShop:['................','................','................','..KKKKKKKKKKKK..','.KRWRWRWRWRWRWK.','.KRWRWRWRWRWRWK.','..KKKKKKKKKKKK..','..KWWWWWWWWWWK..','..KWBBBBWKKKWK..','..KWBBBBWKOKWK..','..KWBBBBWKKKWK..','..KWWWWWWKKKWK..','..KWWWWWWKKKWK..','.KKKKKKKKKKKKKK.','................','................'],
 esAgent:['............','.KKKKKKKKKK.','.K........K.','.K.KK..KK.K.','.K........K.','.KKKKKKKKKK.','..K......K..','..K.KK.K.K..','..K.KK.K.K..','..K....K.K..','.KKKKKKKKKK.','............'],
 esBank:['.....KK.....','...KKKKKK...','.KKKKKKKKKK.','............','.K.K..K..K..','.K.K..K..K..','.K.K..K..K..','.K.K..K..K..','.K.K..K..K..','............','KKKKKKKKKKKK','............'],
 esKeyBig:['................','................','....KKKK........','...KYYYYK.......','..KYYKKYYK......','..KYK..KYK......','..KYK..KYKKKKKKK','..KYYKKYYYYYYYYK','...KYYYYKKYKKYK.','....KKKK.KYK.KK.','.........KYK....','..........K.....','................','................','................','................'],
 esNpc:['................','.....KKKKKK.....','....KNNNNNNK....','...KNNNNNNNNK...','...KNSSSSSSNK...','...KSSKSSKSSK...','...KSSSSSSSSK...','....KSSPPSSK....','.....KSSSSK.....','....KKKKKKKK....','...KbbbWWbbbK...','..KbbbbWWbbbbK..','..KbbbbWWbbbbK..','..KbbbbbbbbbbK..','..KKKKKKKKKKKK..','................']
});

/* ── 저장 ── */
const pad=n=>String(n).padStart(2,'0');
const dKey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const wKey=(d=new Date())=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-(x.getDay()+6)%7);return dKey(x)};
let E=null,E_T=0;
function es(){if(E)return E;let o=null;try{o=JSON.parse(localStorage.getItem(ES_K)||'null')}catch(e){}
  if(!o||typeof o!=='object')o={};
  E={v:1,own:o.own&&typeof o.own==='object'?o.own:{},fav:Array.isArray(o.fav)?o.fav:[],view:['map','agent','mine','mkt'].includes(o.view)?o.view:'map',sub:o.sub==='bank'?'bank':'broker',br:brNorm(o.br),home:o.home&&o.home.id?o.home:null,cred:o.cred|0,badge:o.badge|0,used:o.used&&typeof o.used==='object'?Object.fromEntries(Object.entries(o.used).filter(([k])=>k.includes(dKeyS()))):{},ctl:Array.isArray(o.ctl)?o.ctl.slice(0,20):[],type:TY[o.type]?o.type:'apt',gu:GU[o.gu]?String(o.gu):'11680',sort:o.sort||'new',per:['6m','1y','3y'].includes(o.per)?o.per:'1y',mg:o.mg||'',settled:o.settled||wKey(),f:fNorm(o.f)};
  return E}
function brNorm(b){b=b&&typeof b==='object'?b:{};return {ten:Array.isArray(b.ten)?b.ten.filter(t=>t&&t.id&&t.exp>Date.now()).slice(0,4):[],day:b.day||'',mc:b.mc|0,income:+b.income||0,next:+b.next||0,agent:b.agent||null,bank:b.bank||null,deals:Array.isArray(b.deals)?b.deals.filter(x=>x&&x.exp>Date.now()).slice(-6):[],dnext:+b.dnext||0}}
/* 지도 · 매물 필터: 거래(매매/전세) · 종류(여러 개) · 가격 · 평형 · 준공 */
const FP={price:[['','전체'],['0-50000','5억 이하'],['50000-100000','5~10억'],['100000-200000','10~20억'],['200000-','20억 이상']],
  area:[['','전체'],['0-20','20평 이하'],['20-30','20평대'],['30-40','30평대'],['40-','40평 이상']],
  age:[['','전체'],['0-5','5년 이내'],['0-10','10년 이내'],['0-20','20년 이내'],['20-','20년 넘음']]};
function fNorm(f){f=f&&typeof f==='object'?f:{};const ty=Array.isArray(f.types)?f.types.filter(t=>TY[t]):[];return {deal:['jeon','wol'].includes(f.deal)?f.deal:'sale',wd:rgN(f.wd,WD),wm:rgN(f.wm,WM),types:ty.length?ty:['apt'],price:FP.price.some(x=>x[0]===f.price)?f.price:'',area:FP.area.some(x=>x[0]===f.area)?f.area:'',age:FP.age.some(x=>x[0]===f.age)?f.age:''}}
/* 월세 가격 필터(보증금 · 월세 양쪽 손잡이) · 단위 만원 */
const WD=[0,500,1000,2000,3000,5000,10000,20000,30000,50000,100000,200000,Infinity],WM=[0,30,50,70,100,150,200,300,400,Infinity];
const rgN=(v,S)=>{const m=String(v||'').match(/^(\d+)-(\d+)$/);let a=m?+m[1]:0,b=m?+m[2]:S.length-1;a=Math.max(0,Math.min(S.length-1,a));b=Math.max(a,Math.min(S.length-1,b));return a+'-'+b};
const rgAB=(v,S)=>rgN(v,S).split('-').map(Number);
const rgFull=(v,S)=>{const [a,b]=rgAB(v,S);return a===0&&b===S.length-1};
const wonM=v=>v===Infinity?'최대':v>=10000?(v%10000?`${Math.floor(v/10000)}억 ${(v%10000).toLocaleString('ko-KR')}만`:`${v/10000}억`):v?`${v.toLocaleString('ko-KR')}만`:'0';
const rgLab=(v,S)=>{const [a,b]=rgAB(v,S);return a===0?`~${wonM(S[b])}`:b===S.length-1?`${wonM(S[a])}~`:`${wonM(S[a])}~${wonM(S[b])}`};
const inR=(v,r)=>{if(!r)return true;const [a,b]=r.split('-');return v>=(+a||0)&&(b===''||b==null||v<(+b))};
/* 월세: 단지 상세 자료(구별)에서 그 평형 월세 평균(보증금 · 월세)을 꺼내요 */
function wolOf(p){if(p._w!==undefined)return p._w;const det=(D.d[p.gu||es().gu]||{})[p.id];if(!det)return null;const r=det.rent||{};let b=null,bd=1e9;for(const [a,x] of Object.entries(r)){const d=Math.abs(+a-p.area);if(x[2]>0&&d<bd){bd=d;b=x}}p._w=b&&bd<8?{dep:b[1],mon:b[2]}:false;return p._w}
function fPass(p){const f=es().f;if(!f.types.includes(p.type))return false;const W=f.deal==='wol';const pr=f.deal==='jeon'?p.jeon:p.price;if(f.deal==='jeon'&&!p.jeon)return false;
  if(W){const w=wolOf(p);if(!w)return false;const [a,b]=rgAB(f.wd,WD),[c,d]=rgAB(f.wm,WM);if(w.dep<WD[a]||w.dep>WD[b]||w.mon<WM[c]||w.mon>WM[d])return false}
  if(!W&&!inR(pr,f.price))return false;if(!inR(py(p.area),f.area))return false;if(f.age){if(!p.by)return false;if(!inR(new Date().getFullYear()-p.by,f.age))return false}return true}
function esSave(){clearTimeout(E_T);E_T=setTimeout(()=>{try{localStorage.setItem(ES_K,JSON.stringify(E))}catch(e){}},400)}
function esSaveNow(){clearTimeout(E_T);try{localStorage.setItem(ES_K,JSON.stringify(E))}catch(e){}}

/* ── 자료 ── */
const D={sum:null,g:{},d:{},fail:{}};
async function jget(p){try{const r=await fetch(BASE()+p,{cache:'no-cache'});if(!r.ok)return null;return await r.json()}catch(e){return null}}
async function loadSum(){if(!D.sum&&!D.fail.sum){D.sum=await jget('sum.json');if(!D.sum)D.fail.sum=1}return D.sum}
async function loadG(gu){if(D.g[gu])return D.g[gu];if(D.fail['g'+gu])return null;const j=await jget(`g/${gu}.json`);if(!j||!Array.isArray(j.p)){D.fail['g'+gu]=1;return null}
  D.g[gu]=j.p.map(a=>({id:a[0],type:a[1],name:a[2],dong:a[3],lng:a[4],lat:a[5],price:a[6],date:a[7],area:a[8],prev:a[9],n:a[10],approx:a[11],jeon:a[12]||0,by:a[13]||0,gu:String(gu)}));return D.g[gu]}
async function loadD(gu){if(D.d[gu])return D.d[gu];if(D.fail['d'+gu])return null;const j=await jget(`d/${gu}.json`);if(!j){D.fail['d'+gu]=1;return null}D.d[gu]=j;return j}
const findP=(gu,id)=>(D.g[gu]||[]).find(p=>p.id===id)||null;

/* ── 오늘 나와 있는 매물(매매 · 전세 · 월세) ──
 *  단지 · 평형마다 날마다 정해져요(같은 날엔 같은 결과) · 거래 많은 단지일수록 자주 나와요 · 나온 매물만 사고 들어갈 수 있어요 */
function dKeyS(){const d=new Date();return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`}
const hh=k=>{let h=2166136261;for(const ch of k){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h};
function listings(gu,id,area){const p=findP(gu,id),det=(D.d[gu]||{})[id];if(!p||!det)return {};const s=es(),day=dKeyS(),pa=py(area);const out={};
  const n=det.tr?det.tr.length:0,boost=Math.min(1.8,.8+n/15);const last=lastOf(det,area);
  const r=det.rent||{};let rb=null,bd=1e9;for(const [a,x] of Object.entries(r)){const d=Math.abs(+a-area);if(d<bd){bd=d;rb=x}}if(bd>=8)rb=null;
  for(const [k,pr] of [['sale',.55],['jeon',.5],['wol',.45]]){const key=`${id}|${pa}|${day}|${k}`;if(s.used[key])continue;const h=hh(key);if((h%1000)/1000>=pr*boost)continue;const f=((h>>10)%1000)/1000;
    if(k==='sale'&&last)out.sale={key,price:Math.round(last[3]*1e4*(.99+f*.07)/1e6)*1e6};
    else if(k==='jeon'){const J=rb&&rb[0]?rb[0]*1e4:p.jeon?p.jeon*1e4:0;if(J)out.jeon={key,dep:Math.round(J*(.97+f*.08)/1e6)*1e6}}
    else if(k==='wol'&&rb&&rb[2])out.wol={key,dep:Math.round(rb[1]*1e4/1e6)*1e6,mon:Math.round(rb[2]*1e4*(.97+f*.08)/1e4)*1e4}}
  return out}
/* ── 숫자 ── */
const eok=m=>{m=Math.round(m);if(Math.abs(m)>=10000){const v=m/10000;return (Math.abs(v)>=100?Math.round(v):Math.round(v*10)/10)+'억'}return m.toLocaleString('ko-KR')+'만'};   // 만원 단위
const won=w=>{w=Math.round(w);const a=Math.abs(w),s=w<0?'−':'';if(a>=1e8){const v=a/1e8;return s+(v>=100?Math.round(v):Math.round(v*10)/10)+'억'}if(a>=1e4)return s+Math.round(a/1e4).toLocaleString('ko-KR')+'만';return s+a.toLocaleString('ko-KR')+'원'};
const py=a=>Math.max(1,Math.round(a/3.3058));
const dt=d=>{const s=String(d);return s.length<8?'':`${s.slice(2,4)}.${s.slice(4,6)}.${s.slice(6,8)}`};
const pct=(a,b)=>b?Math.round((a/b-1)*1000)/10:0;
const chg=v=>v>0?`<em class="up">▲ ${v.toFixed(1)}%</em>`:v<0?`<em class="dn">▼ ${Math.abs(v).toFixed(1)}%</em>`:`<em class="fl">0.0%</em>`;
const ico=t=>`<i class="es-ic es-ic-${t}">${pxc(TY[t][2])}</i>`;
const cash=()=>(typeof CO==='object'&&CO.b)||0;

/* 한 단지 · 한 평형의 최근 거래가(만원) */
function lastOf(det,area){if(!det||!det.tr||!det.tr.length)return null;for(let i=det.tr.length-1;i>=0;i--)if(Math.abs(det.tr[i][1]-area)<3)return det.tr[i];return det.tr[det.tr.length-1]}
/* 월세(원/월): 그 평형의 실제 월세 평균 → 없으면 전세 보증금 × 4.5%/12 → 없으면 시세 × 3%/12 */
function rentOf(det,area,priceMan){const r=det&&det.rent||{};let best=null,bd=1e9;for(const [a,x] of Object.entries(r)){const d=Math.abs(+a-area);if(d<bd){bd=d;best=x}}
  if(best&&bd<8){if(best[2]>0)return best[2]*1e4;if(best[0]>0)return best[0]*1e4*0.045/12}
  return priceMan*1e4*0.03/12}

/* ── 내 부동산 계산 ── */
function ownVal(o){const det=(D.d[o.gu]||{})[o.id];const t=lastOf(det,o.area);if(t){o.v=t[3]*1e4;return o.v}return o.v||o.buy}   /* 상세 자료를 아직 못 불러왔으면 마지막으로 본 시세 */
function ownRentW(o){if(o.mode!=='rent'||o.broken)return 0;if(o.rentM)return o.rentM*12/52;const det=(D.d[o.gu]||{})[o.id];return rentOf(det,o.area,o.buy/1e4)*12/52}
function esSumAll(){const S={val:0,buy:0,loan:0,dep:0,rent:0,n:0};for(const o of Object.values(es().own)){S.val+=ownVal(o);S.buy+=o.buy;S.loan+=o.loan||0;S.dep+=o.dep||0;S.rent+=ownRentW(o);S.n++}return S}
/* 전세 시세(원): 그 평형 전세 평균 → 없으면 지도 핀의 전세가 */
function jeonOf(det,area,p){const r=det&&det.rent||{};let best=null,bd=1e9;for(const [a,x] of Object.entries(r)){const d=Math.abs(+a-area);if(x[0]>0&&d<bd){bd=d;best=x}}if(best&&bd<8)return best[0]*1e4;if(p&&p.jeon&&Math.abs(p.area-area)<8)return p.jeon*1e4;return 0}
const MODE_NM={live:'입주 중',rent:'월세 받는 중',gap:'전세 준 집',vac:'빈 집'};
const modeNm=o=>o.sl?'팔려고 내놓음':o.ls?'세입자 구하는 중':MODE_NM[o.mode]||'';
/* 보유자산에 부동산(평가액 − 대출) 더하기 */
{const _t=window.stTotal;window.stTotal=function(){let v=0;try{v=_t?_t():cash()}catch(e){v=cash()}try{const S=esSumAll();v+=S.val-S.loan-S.dep+((es().home&&es().home.dep)||0)}catch(e){}return v}}

/* ── 주간 정산 (월요일마다) ── */
async function esSettle(){if(typeof VISIT!=='undefined'&&VISIT)return;const s=es(),cur=wKey();if(s.settled>=cur)return;
  const own=Object.values(s.own);await Promise.all([...new Set(own.map(o=>o.gu))].map(loadD));
  const weeks=[];{const d=new Date(s.settled+'T00:00:00');for(let i=0;i<8;i++){d.setDate(d.getDate()+7);const k=dKey(d);if(k>cur)break;weeks.push(k)}}
  s.settled=cur;esSaveNow();if(!weeks.length)return;
  let rent=0,intr=0;for(const o of own){rent+=ownRentW(o);intr+=(o.loan||0)*LOAN_RATE/52}
  const hm=s.home&&s.home.mon?Math.round(s.home.mon*12/52*weeks.length):0;if(hm>0)try{coSpend(Math.min(hm,cash()),`내 집 월세 · ${weeks.length}주`)}catch(e){}
  rent=Math.round(rent*weeks.length);intr=Math.round(intr*weeks.length);
  if(rent>0){try{coEarn('es:'+cur,rent,`부동산 월세 · ${weeks.length}주`)}catch(e){}s.br.income+=rent}
  if(intr>0)try{coSpend(Math.min(intr,cash()),`대출 이자 · ${weeks.length}주`)}catch(e){}
  /* 세입자 사건: 세놓은 집 하나가 가끔 보일러 고장 */
  const rented=own.filter(o=>o.mode==='rent'&&!o.broken);let ev=null;
  if(rented.length&&Math.random()<0.18){const o=rented[Math.floor(Math.random()*rented.length)];o.broken=1;esSaveNow();ev={k:'fix',o}}
  else if(rent>0)ev={k:'rent',amt:rent};
  else if(intr>0)ev={k:'intr',amt:intr};
  if(ev)setTimeout(()=>npcPop(ev),600);esPaint()}

/* ── 사는 집: 캐릭터는 꼭 살 집이 하나 있어야 해요(내 집에 입주 · 아니면 전세/월세) ── */
const liveOwn=()=>Object.values(es().own).find(o=>o.mode==='live')||null;
const hasHome=()=>!!(liveOwn()||es().home);
function homeLeave(){const s=es(),h=s.home;if(!h)return;if(h.dep)try{coEarn(null,h.dep,`보증금 돌려받음 · ${h.name}`)}catch(e){}s.home=null}
/* 남의 집에 세 들어가기 */
function homeQuote(gu,id,area,kind){const p=findP(gu,id),det=(D.d[gu]||{})[id];if(!p||!det)return null;
  const r=det.rent||{};let best=null,bd=1e9;for(const [a,x] of Object.entries(r)){const d=Math.abs(+a-area);if(d<bd&&(kind==='jeon'?x[0]>0:x[2]>0)){bd=d;best=x}}
  let dep,mon=0;if(best&&bd<8){if(kind==='jeon')dep=best[0]*1e4;else{dep=best[1]*1e4;mon=best[2]*1e4}}else if(kind==='jeon'&&p.jeon)dep=p.jeon*1e4;else return null;
  return {p,dep,mon,val:ownVal({gu,id,area,buy:p.price*1e4})}}
function homeRent(gu,id,area,kind,depOv,monOv){const s=es();const p=findP(gu,id),det=(D.d[gu]||{})[id];if(!p||!det)return false;
  const r=det.rent||{};let best=null,bd=1e9;for(const [a,x] of Object.entries(r)){const d=Math.abs(+a-area);if(d<bd&&(kind==='jeon'?x[0]>0:x[2]>0)){bd=d;best=x}}
  let dep,mon=0;if(best&&bd<8){if(kind==='jeon')dep=best[0]*1e4;else{dep=best[1]*1e4;mon=best[2]*1e4}}else if(kind==='jeon'&&p.jeon)dep=p.jeon*1e4;else{toast('이 집은 전월세 시세가 없어요');return false}
  if(depOv)dep=depOv;if(monOv&&kind==='wol')mon=monOv;const back=(s.home&&s.home.dep)||0;if(cash()+back<dep){toast(`보증금 ${won(dep)}이 모자라요`);return false}
  homeLeave();for(const o of Object.values(s.own))if(o.mode==='live')o.mode='vac';
  if(dep>0&&!coSpend(dep,`${kind==='jeon'?'전세':'월세'} 보증금 · ${p.name||TY[p.type][0]}`)){toast('현금이 모자라요');return false}
  s.home={gu,id,area,kind,name:p.name||TY[p.type][0],dong:p.dong,type:p.type,dep,mon,t:Date.now()};esSaveNow();return true}
/* 살 집이 없으면 중개사가 그 구에서 가장 싼 원룸 월세를 구해 줘요 */
const CONV=0.055;   // 전월세 전환율(연) · 보증금이 모자라면 그만큼 월세로 바꿔요
async function homeEnsure(){if(typeof VISIT!=='undefined'&&VISIT)return;if(big())return;const s=es();
  /* 예전에 너무 싸게 잡힌 자동 월세방은 다시 구해요 */
  if(!liveOwn()&&s.home&&s.home.auto&&s.home.mon<3e5){homeLeave();esSaveNow()}
  if(hasHome())return;const gu=s.gu;await Promise.all([loadG(gu),loadD(gu)]);if(hasHome())return;
  const G=D.g[gu]||[],Dd=D.d[gu]||{};const C=[];
  /* 원룸급(전용 45㎡ 이하) 실제 월세 계약 평균 · 월 30만 이상 · 보증금 5천만 이하 · 2건 이상 → 싼 쪽 20% 지점(이상하게 싼 값은 빼요) */
  for(const p of G){if(p.type==='sg')continue;const r=(Dd[p.id]||{}).rent||{};for(const [a,x] of Object.entries(r)){if(+a<=45&&x[2]>=30&&x[1]<=5000&&x[3]>=2)C.push({p,a:+a,m:x[2],dep:x[1],cost:x[2]+x[1]*CONV/12})}}
  if(!C.length)return;C.sort((u,v)=>u.cost-v.cost);const best=C[Math.floor(C.length*.2)];
  const want=best.dep*1e4,dep=Math.min(want,Math.max(0,Math.floor(cash()/1e6)*1e6));
  const mon=Math.round((best.m*1e4+(want-dep)*CONV/12)/1e4)*1e4;
  if(dep>0&&!coSpend(dep,`월세 보증금 · ${best.p.name||TY[best.p.type][0]}`))return;
  s.home={gu,id:best.p.id,area:best.a,kind:'wol',name:best.p.name||TY[best.p.type][0],dong:best.p.dong,type:best.p.type,dep,mon,t:Date.now(),auto:1};esSaveNow();
  ovShow('esNpcOv',`<div class="es-pop es-npcpop">${npcImg('agent','es-npcpop-img')}<p class="es-say">살 집이 없어서 월세방을 구해 드렸어요<br><b>${esc(s.home.name)}</b> · ${esc(s.home.dong)} · ${py(best.a)}평<br><em>보증금 ${won(dep)} · 월 ${won(mon)}</em>${dep<want?`<br><em class="es-say-s">보증금이 모자라서 월세에 더했어요</em>`:''}</p><div class="es-btns"><button type="button" class="es-b es-b-go" data-esclose>확인</button></div></div>`);esPaint()}
function homeLine(){const L=liveOwn(),h=es().home;const mv='<button type="button" class="es-chip sm es-mvbtn" data-esmove>이사하기</button>';
  const box=(cls,t,sub)=>`<div class="es-home${cls}">${pxi('esKey')}<span class="es-home-t"><b>${t}</b><small>${sub}</small></span>${mv}</div>`;
  if(L)return box('',`사는 집 · ${esc(L.name)}`,'내 집');
  if(h)return box('',`사는 집 · ${esc(h.name)}`,h.kind==='jeon'?`전세 ${won(h.dep)}`:`월세 ${won(h.mon)} · 보증금 ${won(h.dep)}`);
  return box(' es-home-no','살 집이 없어요','전세나 월세라도 구해야 해요')}
/* ── 중개사: 오늘의 한마디 · 내 집 시세 브리핑 · 추천 매물 3개 ── */
function trendTalk(){const S=D.sum;if(!S)return '오늘도 좋은 매물 찾아 드릴게요';const t=es().type||'apt',tn=TY[t][0];const chg=ser=>{if(!ser||ser.length<6)return null;const v=ser.slice(-6).map(a=>a[1]);const a=(v[3]+v[4]+v[5])/3,b=(v[0]+v[1]+v[2])/3;return b?(a-b)/b*100:null};
  const G=Object.entries(S.gu);const up=G.map(([k,g])=>[g.n,chg((g.s||{})[t])]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);const uj=G.map(([k,g])=>[g.n,chg((g.j||{})[t])]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);const hot=G.map(([k,g])=>[g.n,(g.ty&&g.ty[t]&&g.ty[t][0])||0]).sort((a,b)=>b[1]-a[1]);
  const L=[];if(up[0])L.push(`요즘 ${up[0][0]} ${tn} 매매가 석 달 새 ${up[0][1]>0?'+':''}${up[0][1].toFixed(1)}% 움직였어요`);if(uj[0])L.push(`${uj[0][0]} ${tn} 전세가 많이 올랐어요 · 석 달 새 ${uj[0][1]>0?'+':''}${uj[0][1].toFixed(1)}%`);
  if(hot[0])L.push(`${hot[0][0]}에 ${tn} 거래가 제일 많아요 · 이번 달 ${hot[0][1].toLocaleString('ko-KR')}건`);if(up.length>1){const dn=up[up.length-1];if(dn[1]<0)L.push(`${dn[0]} ${tn}는 좀 내렸어요 · ${dn[1].toFixed(1)}% · 살 때일지도요`)}
  return L.length?L[hh(dKeyS())%L.length]:'오늘도 좋은 매물 찾아 드릴게요'}
function picks3(){const s=es(),gu=s.gu,G=D.g[gu]||[],c=cash()+((!liveOwn()&&s.home&&s.home.dep)||0);const out=[];
  for(const p of G){if(p.type==='sg')continue;const det=(D.d[gu]||{})[p.id];if(!det)continue;const last=lastOf(det,p.area);if(!last)continue;const L=listings(gu,p.id,last[1]);if(!L.sale)continue;
    const need=Math.round(L.sale.price*(1-LTV)+L.sale.price*TAX[p.type]);if(need>c)continue;out.push({p,area:last[1],price:L.sale.price,need,gap:p.prev?pct(p.price,p.prev):0})}
  out.sort((a,b)=>(a.gap-b.gap)||(b.price-a.price));return out.slice(0,3)}
function agentOpen(){const s=es(),own=Object.values(s.own);const P=picks3();
  const brief=own.map(o=>{const v=ownVal(o),c=o.buy?(v-o.buy)/o.buy*100:0;return `<li class="es-ag-row">${ico(o.type)}<span class="es-nm"><b>${esc(o.name)}</b><em>산 값 ${won(o.buy)} → 지금 ${won(v)}</em></span><span class="es-agv"><b style="color:${c>=0?'#D92D20':'#2563EB'}">${c>=0?'+':''}${c.toFixed(1)}%</b><em>${c>=0?'올랐어요':'내렸어요'}</em></span></li>`}).join('');
  const pk=P.map(x=>`<li class="es-ag-row">${ico(x.p.type)}<span class="es-nm"><b>${esc(x.p.name||TY[x.p.type][0])}</b><em>${esc(x.p.dong)} · ${py(x.area)}평 · 대출 ${Math.round(LTV*100)}% 쓰면 현금 ${won(x.need)}</em></span><span class="es-agv"><b>${won(x.price)}</b></span><button type="button" class="es-chip sm on" data-esid="${esc(x.p.id)}" data-esg="${x.p.gu}">보기</button></li>`).join('');
  ovShow('esAgentOv',`<div class="es-pop es-buypop" role="dialog" aria-label="중개사"><div class="es-dh">${pxi('esAgent')}<div class="es-dn"><b>중개사</b><em>냉털 공인중개사무소</em></div><button type="button" class="es-x" data-esclose aria-label="닫기">✕</button></div>
    <div class="es-say-box">${esc(trendTalk())}</div>
    <div class="es-lh"><b>내 집 시세 브리핑</b></div>${brief?`<ul class="es-ag">${brief}</ul>`:'<p class="es-empty sm">아직 가진 집이 없어요</p>'}
    <div class="es-lh"><b>추천 매물 · ${GU[s.gu]}</b></div>${pk?`<ul class="es-ag">${pk}</ul>`:`<p class="es-empty sm">지금 현금으로 살 수 있는 매매 매물이 없어요 · 대출 ${Math.round(LTV*100)}% 기준</p>`}
    <button type="button" class="es-b es-b-full" data-estenopen>세입자 찾기</button></div>`)}

/* ── 손님 NPC: 오리 모자 · 게시판 앞 남자 · 커플 · 날마다 사연과 조건 ── */
const CUST={duck:['움','monthly','t-um',['보증금 싼 월세 찾아요','혼자 살 원룸 구해요','학교 앞 월세 있나요?']],board:['직장인 세입자','jeonse','t-worker',['회사 근처 전세 찾아요','출퇴근 편한 전세 있나요?','이직해서 집 구해요']],couple:['신혼부부','jeonse','t-couple',['신혼집 전세 찾아요','둘이 살 집 구해요','아기 생겨서 넓은 집 찾아요']]};
function custGet(k){const b=brDay(),day=dKeyS();b.cust=b.cust&&b.cust.day===day?b.cust:{day,m:{}};if(b.cust.m[k])return b.cust.m[k];
  const [nm,dem,img,lines]=CUST[k];const h=hh(day+k);const V=vacs();const tgt=V.length?V[h%V.length]:null;let c={k,name:nm,demand:dem,img,line:lines[h%lines.length]};
  if(dem==='jeonse'){const J=tgt?jW(tgt):0;c.dep=J?Math.round(J*(1+((h>>>4)%15)/100)/1e7)*1e7:Math.round((2+(h>>>4)%5)*1e8/1e7)*1e7;c.area=tgt?Math.max(0,py(tgt.area)-2):(k==='couple'?20:12)}
  else{const M=tgt?rW(tgt):0;c.mon=M?Math.round(M*(1+((h>>>4)%20)/100)/1e4)*1e4:(60+(h>>>4)%40)*1e4;c.dep=Math.round(Math.max(5e6,c.mon*12)/1e6)*1e6;c.area=tgt?Math.max(0,py(tgt.area)-2):8}
  if(k==='couple')c.area=Math.max(c.area,tgt?c.area:20);b.cust.m[k]=c;esSaveNow();return c}
function custOpen(k){const c=custGet(k),b=brDay();const want=c.demand==='jeonse'?`전세 ${won(c.dep)} 이하`:`월 ${won(c.mon)} 이하 · 보증금 ${won(c.dep)}`;
  const t={id:'cu-'+k,name:c.name,demand:c.demand,dep:c.dep,mon:c.mon};const ok=c.done?[]:vacs().filter(o=>py(o.area)>=c.area&&fits(t,o));
  ovShow('esCustOv',`<div class="es-pop es-buypop" role="dialog" aria-label="${esc(c.name)}"><div class="es-dh"><span class="es-cu-av">${npcImg(c.img)}</span><div class="es-dn"><b>${esc(c.name)}</b><em>${c.demand==='jeonse'?'전세':'월세'} 손님</em></div><button type="button" class="es-x" data-esclose aria-label="닫기">✕</button></div>
    <div class="es-say-box">${esc(c.line)}<br><b>${want}${c.area?` · ${c.area}평 이상`:''}</b></div>
    ${c.done?'<p class="es-empty sm">오늘 계약했어요 · 내일 새 손님이 와요</p>':ok.length?`<div class="es-lh"><b>맞는 내 집</b></div><ul class="es-ag">${ok.map(o=>`<li class="es-ag-row">${ico(o.type)}<span class="es-nm"><b>${esc(o.name)}</b><em>${esc(o.dong)} · ${py(o.area)}평 · ${c.demand==='jeonse'?`전세 시세 ${won(jW(o))}`:`월세 시세 ${won(rW(o))}`}</em></span><button type="button" class="es-chip sm on" data-escust="${k}" data-eskey="${esc(o.key)}">계약하기</button></li>`).join('')}</ul>`:`<p class="es-empty sm">${vacs().length?'조건에 맞는 빈 집이 없어요':'빈 집이 없어요 · 집을 사면 세놓을 수 있어요'}</p>`}</div>`)}

/* ── 은행원: 출근 기록 · 신용으로 대출 한도 알려줘요 ── */
const WJOBS=[["주니어 백엔드 개발자", 808000], ["프론트엔드 개발자", 769000], ["게임 개발자", 769000], ["데이터 분석가", 808000], ["AI 엔지니어", 1058000], ["보안 전문가", 865000], ["UX 디자이너", 692000], ["그래픽 디자이너", 615000], ["마케터", 654000], ["서비스 기획자", 731000], ["영업 사원", 731000], ["인사 담당자", 673000], ["셰프", 615000], ["파티시에", 577000], ["바리스타", 529000], ["푸드 스타일리스트", 577000], ["소믈리에", 615000], ["제빵사", 558000], ["회계사", 1154000], ["세무사", 962000], ["변호사", 1538000], ["은행원", 962000], ["증권 애널리스트", 1154000], ["보험 설계사", 673000], ["간호사", 769000], ["약사", 1250000], ["수의사", 962000], ["치위생사", 635000], ["물리치료사", 615000], ["초등학교 선생님", 635000], ["학원 강사", 615000], ["사서", 615000], ["방송 PD", 865000], ["기자", 769000], ["유튜버", 577000], ["웹툰 작가", 673000], ["일러스트레이터", 577000], ["사진작가", 577000], ["플로리스트", 538000], ["조향사", 673000], ["건축가", 731000], ["인테리어 디자이너", 615000], ["파일럿", 1731000], ["승무원", 808000], ["소방관", 712000], ["경찰관", 712000], ["택배 기사", 865000], ["농부", 577000], ["어부", 615000], ["목수", 769000]];   /* 출근 탭 직업표(일급 계산용 사본) */
function workInfo(){let w=null;try{w=JSON.parse(localStorage.getItem('fridge-chef-work')||'null')}catch(e){}if(!w)return null;
  const J=WJOBS[w.job]||WJOBS[0];const lv=Math.max(1,w.level|0);const weekly=Math.round(J[1]*(1+0.08*(lv-1)));
  const keys=Object.keys(w.weeks||{}).sort();const cur=keys.length?(w.weeks[keys[keys.length-1]]|0):0;
  return {job:J[0],lv,years:Math.max(1,w.years|0),weekly,week:cur,total:w.total|0}}
function bankOpen(){const s=es(),S=esSumAll(),W=workInfo();const cr=s.cred||0;
  const rate=W?Math.min(1,W.total/40):0;const annual=W?W.weekly*52:0;
  const credit=Math.max(0,Math.min(2e8,Math.round((annual*(.3+1.2*rate)+cr*1e6)/1e6)*1e6));const crRate=Math.max(4.5,(7.5-rate*2-Math.min(1,cr/100))).toFixed(1);
  const lim=Math.round(S.val*LTV),left=Math.max(0,lim-S.loan);const own=Object.values(s.own);
  ovShow('esBankOv',`<div class="es-pop es-buypop" role="dialog" aria-label="은행원"><div class="es-dh">${pxi('esBank')}<div class="es-dn"><b>은행원 상담</b><em>출근 기록과 신용으로 봐 드릴게요</em></div><button type="button" class="es-x" data-esclose aria-label="닫기">✕</button></div>
    <div class="es-lh"><b>내 기록</b></div>
    <dl class="es-kv2"><div><dt>직업</dt><dd>${W?`${esc(W.job)} · Lv.${W.lv} · ${W.years}년차`:'출근 기록 없음'}</dd></div><div><dt>출근 기록</dt><dd>${W?`누적 ${W.total}일 · 이번 주 ${W.week}일`:'-'}</dd></div><div><dt>주급</dt><dd>${W?won(W.weekly):'-'}</dd></div><div><dt>신용 점수</dt><dd>${cr>0?'+':''}${cr} · 예방 뱃지 ${s.badge||0}개</dd></div></dl>
    <div class="es-lh"><b>신용대출</b></div>
    <dl class="es-kv2"><div><dt>한도</dt><dd><b>${won(credit)}</b></dd></div><div><dt>금리</dt><dd>연 ${crRate}%</dd></div></dl>
    <p class="es-note">출근을 꾸준히 할수록(누적 40일까지) · 신용 점수가 높을수록 한도가 늘고 금리가 내려가요</p>
    <div class="es-lh"><b>주택담보대출 · LTV 90%</b></div>
    <dl class="es-kv2"><div><dt>담보 평가액</dt><dd>${won(S.val)}</dd></div><div><dt>한도</dt><dd>${won(lim)}</dd></div><div><dt>쓰는 중</dt><dd>${won(S.loan)}</dd></div><div><dt>남은 한도</dt><dd><b>${won(left)}</b></dd></div></dl>
    ${own.length?`<ul class="es-ag">${own.map(o=>`<li class="es-ag-row">${ico(o.type)}<span class="es-nm"><b>${esc(o.name)}</b><em>대출 ${won(o.loan||0)} · 더 빌릴 수 있는 돈 ${won(loanMax(o))}</em></span><button type="button" class="es-chip sm" data-esloanop="${esc(o.key)}">대출</button></li>`).join('')}</ul>`:'<p class="es-empty sm">집이 있으면 담보대출을 받을 수 있어요</p>'}</div>`)}

/* ── 이사: 내 집으로 들어가기 · 꿀매물 전세 · 지도에서 다른 집 찾기 ── */
function moveOpen(){const s=es(),L=liveOwn(),h=s.home;const mine=Object.values(s.own).filter(o=>o.mode!=='live'&&!o.sl);const b=brDay();const dj=b.deals.filter(x=>x.kind==='jeon');
  const cur=L?`${esc(L.name)} · 내 집`:h?`${esc(h.name)} · ${h.kind==='jeon'?'전세':'월세'} · 보증금 ${won(h.dep)}`:'없음';
  const row=(ic,nm,sub,btn)=>`<li class="es-ag-row">${ic}<span class="es-nm"><b>${nm}</b><em>${sub}</em></span>${btn}</li>`;
  ovShow('esMoveOv',`<div class="es-pop es-buypop" role="dialog" aria-label="이사하기"><div class="es-dh">${pxi('esKey')}<div class="es-dn"><b>이사하기</b><em>지금 사는 집 · ${cur}</em></div><button type="button" class="es-x" data-esclose aria-label="닫기">✕</button></div>
    ${h&&h.dep?`<p class="es-note">이사 가면 지금 집 보증금 ${won(h.dep)}을 돌려받아요</p>`:''}
    <div class="es-lh"><b>내 집으로 입주</b></div>${mine.length?`<ul class="es-ag">${mine.map(o=>row(ico(o.type),esc(o.name),`${esc(o.dong)} · ${py(o.area)}평 · ${modeNm(o)}${o.mode==='gap'||o.mode==='rent'?' · 세입자 보증금 돌려줘야 해요':''}`,`<button type="button" class="es-chip sm on" data-esmovein="${esc(o.key)}">입주</button>`)).join('')}</ul>`:'<p class="es-empty sm">들어갈 수 있는 내 집이 없어요</p>'}
    <div class="es-lh"><b>꿀매물 전세</b></div>${dj.length?`<ul class="es-ag">${dj.map(x=>{const p=findP(x.gu,x.pid);return row(ico(x.type||(p&&p.type)||'apt'),esc(x.name||(p&&(p.name||TY[p.type][0]))||'매물'),`${GU[x.gu]} · ${py(x.area)}평 · 전세 ${won(x.price)} <i class="es-bd-r">−${x.off}%</i>`,`<button type="button" class="es-chip sm" data-esdeal="${esc(x.id)}">보기</button>`)}).join('')}</ul>`:'<p class="es-empty sm">지금은 없어요 · 공인중개사에 가끔 나와요</p>'}
    <button type="button" class="es-b es-b-go es-b-full" data-esmovemap>지도에서 이사 갈 집 찾기</button><p class="es-note">단지를 눌러 「오늘 나온 매물」에 전세 · 월세가 있으면 「전세로 이사 / 월세로 이사」를 눌러요</p></div>`)}
function moveIn(key){const s=es(),o=s.own[key];if(!o)return;
  /* 세입자가 있으면 보증금을 돌려주고 내보내요 */
  if((o.mode==='gap'||o.mode==='rent')&&o.dep){if(!coSpend(o.dep,`세입자 보증금 반환 · ${o.name}`)){toast(`세입자 보증금 ${won(o.dep)}을 돌려줄 현금이 모자라요`);return false}o.dep=0}
  for(const x of Object.values(s.own))if(x.mode==='live')x.mode='vac';o.mode='live';o.ls=null;o.rentM=0;homeLeave();esSaveNow();return true}

/* ── 계약서 시뮬레이션 & 전세사기 예방 ──────────────────────────
 *  세입자를 들이거나(임대인) · 전월세로 들어가거나(임차인) · 집을 살 때(매수인) 4단계를 직접 거쳐요
 *  1 등기부등본 확인 → 2 계약서 검토(특약) → 3 예방 체크리스트 → 4 도장
 *  임차인 전세 계약은 2.5% 확률로 사기 위험 사건: kkang(깡통전세 · 바지 집주인) / loan(계약 당일 몰래 대출)
 *  전세보증보험(HUG)에 들어 있으면 피해가 나도 보증금 100% 보호 */
const OWNERS=['김중개','이건물','박집주','최부자','정임대','한소유','윤다가'];
const SCAM_P=0.025,LAWSUIT=3e6;
const hugFee=dep=>Math.max(5e4,Math.round(dep*0.0015/1e3)*1e3);
let CT=null;
function ctStart(ctx,done){const nk=String(typeof NICK!=='undefined'&&NICK||'나').slice(0,8);
  const c=Object.assign({step:1,a1:null,a2:null,clause:false,chk:[0,0,0,0],hug:false,warn:''},ctx);c.done=done;c.nick=nk;
  if(c.role==='landlord'){c.owner=nk;c.party=nk}
  else{c.owner=c.owner||OWNERS[Math.floor(Math.random()*OWNERS.length)];c.party=c.owner}
  if(c.role==='tenant'&&c.kind==='jeon'&&!c.noScam&&Math.random()<SCAM_P)c.scam=Math.random()<.5?'kkang':'loan';if(c.role==='tenant'&&c.kind==='jeon'&&window.__ES_SCAM)c.scam=window.__ES_SCAM;
  if(c.scam==='kkang'){c.party='대리인 정바지';c.mort=Math.round(c.val*(.78+Math.random()*.12));c.dep=Math.round(c.dep*1.18/1e6)*1e6}
  else if(c.mort==null)c.mort=Math.round(c.val*(Math.random()<.5?0:Math.random()*.4)/1e6)*1e6;
  CT=c;if(c.scam==='kkang'){scamPop();return}ctPaint()}
function scamPop(){const c=CT;ovShow('esCtOv',`<div class="es-pop es-ct" role="dialog" aria-label="주의"><div class="es-ct-alert"><b>⚠ 수상한 제안</b><p>시세보다 높은 전세 보증금 <b>${won(c.dep)}</b>로 지금 바로 계약하자는 중개인과 집주인이 나타났어요</p></div>
  <button type="button" class="es-b es-b-full es-b-risk" data-esct="rush">① 등기부등본 확인 없이 바로 계약</button><button type="button" class="es-b es-b-go es-b-full" data-esct="check">② 등기부 · 선순위 채권부터 확인</button></div>`)}
const STEPS=['등기부등본','계약서','체크리스트','날인'];
function ctPaint(){const c=CT;if(!c)return;const ratio=c.val?c.mort/c.val:0;const truth1=c.owner===c.party,truth2=ratio>.7;
  const hd=`<div class="es-dh"><div class="es-dn"><b>${c.role==='buyer'?'매매 계약':c.kind==='jeon'?'전세 계약':'월세 계약'}</b><em>${esc(c.addr)}</em></div><button type="button" class="es-x" data-esct="close" aria-label="닫기">✕</button></div>
    <ol class="es-steps">${STEPS.map((n,i)=>`<li class="${c.step===i+1?'on':c.step>i+1?'ok':''}"><i>${c.step>i+1?'✓':i+1}</i>${n}</li>`).join('')}</ol>`;
  let body='',foot='';
  if(c.step===1){const ans=(k,v,lab)=>`<button type="button" class="es-ab${c[k]===v?' on':''}${c[k]===v&&((k==='a1'&&v!==truth1)||(k==='a2'&&v!==truth2))?' bad':''}" data-esct="${k}:${v?1:0}">${lab}</button>`;
    body=`<div class="es-doc"><div class="es-doc-t">등기사항전부증명서 <em>(가상)</em></div>
      <div class="es-doc-s"><b>표제부</b><span>${esc(c.addr)}</span></div>
      <div class="es-doc-s"><b>갑구 · 소유권</b><span>소유자 <u>${esc(c.owner)}</u></span></div>
      <div class="es-doc-s"><b>을구 · 근저당</b><span>${c.mort?`채권최고액 <u>${won(c.mort)}</u> (시세의 ${Math.round(ratio*100)}%)`:'설정된 근저당 없음'}</span></div>
      <div class="es-doc-s"><b>계약하러 온 사람</b><span>${esc(c.party)}</span></div></div>
      <p class="es-q">소유자와 계약하는 사람 이름이 같나요?</p><div class="es-abs">${ans('a1',true,'일치')}${ans('a1',false,'불일치')}</div>
      <p class="es-q">근저당이 시세의 70%를 넘나요? <em>깡통전세 위험</em></p><div class="es-abs">${ans('a2',true,'넘어요')}${ans('a2',false,'안 넘어요')}</div>
      ${(c.a1!=null&&c.a1!==truth1)||(c.a2!=null&&c.a2!==truth2)?'<p class="es-hint">다시 확인해 보세요 · 갑구 소유자와 을구 금액을 봐요</p>':''}`;
    const okAns=c.a1===truth1&&c.a2===truth2;const risky=!truth1||truth2;
    if(okAns&&risky&&c.role!=='landlord')foot=`<div class="es-ct-alert sm"><b>위험한 집이에요</b><p>${!truth1?'집주인이 아닌 사람과 계약하면 보증금을 못 돌려받을 수 있어요':'빚이 많아서 경매로 넘어가면 보증금을 다 못 받아요'}</p></div><button type="button" class="es-b es-b-go es-b-full" data-esct="refuse">계약 안 하기</button><button type="button" class="es-b es-b-full" data-esct="next">그래도 계속</button>`;
    else foot=`<button type="button" class="es-b es-b-go es-b-full" data-esct="next"${okAns?'':' disabled'}>다음</button>`}
  else if(c.step===2){const B=c.role==='buyer';
    body=`<div class="es-doc"><div class="es-doc-t">${B?'부동산 매매 계약서':'주택임대차 표준계약서'} <em>(가상)</em></div>
      <div class="es-doc-s"><b>소재지</b><span>${esc(c.addr)}</span></div>
      <div class="es-doc-s"><b>${B?'매도인':'임대인'}</b><span>${esc(c.party)}</span></div>
      <div class="es-doc-s"><b>${B?'매수인':'임차인'}</b><span>${esc(c.role==='landlord'?c.tname:c.nick)}</span></div>
      ${B?`<div class="es-doc-s"><b>매매대금</b><span>${won(c.price)}</span></div><div class="es-doc-s"><b>계약금 10%</b><span>${won(c.price*.1)}</span></div>`:`<div class="es-doc-s"><b>보증금</b><span>${won(c.dep)}</span></div>${c.mon?`<div class="es-doc-s"><b>월세</b><span>${won(c.mon)}</span></div>`:''}<div class="es-doc-s"><b>기간</b><span>2년</span></div>`}
      <div class="es-doc-s es-doc-tk"><b>특약</b><label class="es-tk"><input type="checkbox" data-esct="clause"${c.clause?' checked':''}><span>${B?'매도인은 잔금일까지 모든 근저당을 말소한다.':'임차인이 전입신고 및 확정일자를 마친 다음 날까지 임대인은 근저당 등 담보권을 설정하지 않는다.'}</span></label></div></div>
      <p class="es-note">특약은 계약서에 직접 적어야 지켜져요</p>`;
    foot=`<button type="button" class="es-b es-b-go es-b-full" data-esct="next">다음</button>`}
  else if(c.step===3){const B=c.role==='buyer';
    const items=B?['등기부 갑구 · 을구 확인 완료','매도인 신분증과 등기 명의 대조 완료','특약에 \'잔금일까지 근저당 말소\' 명시 완료','계약 후 30일 안에 실거래 신고하기']:['을구 근저당 채권최고액 확인 완료','소유자 신분증과 계약자 대조 완료','특약에 \'대항력 전 담보 설정 금지\' 명시 완료',c.kind==='wol'?'전입신고 · 확정일자 받을 날짜 확인(소액 보증금 우선변제)':'전세보증금 반환보증(HUG) 가입 확인'];
    const dis=i=>(i===2&&!c.clause)||(i===0&&c.a2==null)||(i===1&&c.a1==null);
    body=`<p class="es-q">계약 전에 꼭 확인해요</p><ul class="es-chk">${items.map((t,i)=>`<li><label class="es-tk${dis(i)?' dis':''}"><input type="checkbox" data-esct="chk:${i}"${c.chk[i]?' checked':''}${dis(i)?' disabled':''}><span>${t}</span></label></li>`).join('')}</ul>
      ${!B&&c.role==='tenant'&&c.kind==='jeon'?`<label class="es-tk es-hug"><input type="checkbox" data-esct="hug"${c.hug?' checked':''}><span>전세보증보험도 같이 가입 · 수수료 ${won(hugFee(c.dep))} <em>사기를 당해도 보증금 100% 보호</em></span></label>`:''}
      ${c.chk.filter(Boolean).length<4?`<p class="es-hint">안 한 확인 ${4-c.chk.filter(Boolean).length}개 · 그냥 찍으면 위험할 수 있어요</p>`:''}`;
    foot=`<button type="button" class="es-b es-b-go es-b-full" data-esct="next">날인하러 가기</button>`}
  else {body=`<div class="es-stampbox"><div class="es-doc-t">${c.role==='buyer'?'매매 계약서':'임대차 계약서'}</div><p>${esc(c.addr)}</p><p>${c.role==='buyer'?won(c.price):`보증금 ${won(c.dep)}${c.mon?` · 월 ${won(c.mon)}`:''}`}</p><span class="es-stamp${c.stamped?' on':''}">${esc((c.role==='landlord'?c.nick:c.nick).slice(0,3))}</span></div>`;
    foot=`<button type="button" class="es-b es-b-go es-b-full" data-esct="stamp"${c.stamped?' disabled':''}>계약서 날인하기</button>`}
  ovShow('esCtOv',`<div class="es-pop es-ct" role="dialog" aria-label="계약서">${hd}${body}<div class="es-ct-foot">${foot}</div></div>`)}
function ctLog(c,res){const s=es();s.ctl.unshift({id:'c'+Date.now().toString(36),prop:c.addr,tenant:c.role==='landlord'?c.tname:c.nick,dep:c.dep||0,mon:c.mon||0,type:c.role==='buyer'?'sale':c.kind==='jeon'?'jeonse':'monthly',clause:c.clause,deed:c.a1!=null&&c.a2!=null,scam:c.scam||'',res,t:Date.now()});s.ctl=s.ctl.slice(0,20)}
function ctAct(v){const c=CT;if(!c)return;const s=es();
  if(v==='close'){ovHide('esCtOv');CT=null;return}
  if(v==='rush'){/* 확인 없이 계약 → 피해 */c.stepSkip=1;ovHide('esCtOv');const r=c.done({ok:true,hug:false,clause:false});if(r!==false)setTimeout(()=>scamHit(c),700);CT=null;return}
  if(v==='check'){c.step=1;ctPaint();return}
  if(v.startsWith('a1:')||v.startsWith('a2:')){c[v.slice(0,2)]=v.endsWith('1');ctPaint();return}
  if(v==='refuse'){ovHide('esCtOv');if(c.scam){s.badge++;s.cred+=10;esSaveNow();ctLog(c,'refused');ovShow('esNpcOv',`<div class="es-pop es-npcpop">${npcImg('agent','es-npcpop-img')}<p class="es-say"><b>현명한 판단!</b><br>깡통전세 사기를 막았어요<br><em>전세사기 예방 뱃지 +1 · 신용 +10</em></p><div class="es-btns"><button type="button" class="es-b es-b-go" data-esclose>확인</button></div></div>`)}else{ctLog(c,'refused');toast('계약을 그만뒀어요')}CT=null;esPaint();return}
  if(v==='next'){if(c.step<4){c.step++;ctPaint()}return}
  if(v==='stamp'){c.stamped=true;ctPaint();try{playSfx('success')}catch(e){}
    setTimeout(()=>{ovHide('esCtOv');if(c.hug){const f=hugFee(c.dep);if(!coSpend(f,'전세보증보험 수수료'))c.hug=false}
      const r=c.done({ok:true,hug:c.hug,clause:c.clause});ctLog(c,'signed');esSaveNow();
      if(r!==false&&c.role==='tenant'&&c.scam)setTimeout(()=>scamHit(c),800);CT=null},900);return}}
/* 사기 피해 (보증보험 있으면 100% 보호) */
function scamHit(c){const s=es(),h=s.home;const insured=h&&h.hug;let msg;
  if(c.scam==='loan'&&c.clause){msg=`계약 당일 집주인이 몰래 대출을 받으려 했지만<br><b>특약 덕분에 피해를 완벽히 막았어요</b>`;s.badge++;s.cred+=5}
  else if(insured){msg=`${c.scam==='loan'?'집주인이 계약 당일 몰래 대출을 받아 보증금 순위가 밀렸어요':'깡통전세 사기였어요'}<br><b>전세보증보험으로 보증금 100% 보호!</b>`}
  else{const loss=Math.round(c.dep*.5);if(h&&h.id===c.id){h.dep=Math.max(0,h.dep-loss)}try{coSpend(Math.min(LAWSUIT,cash()),'소송비 · 전세 보증금')}catch(e){}s.cred=Math.max(-50,s.cred-10);
    msg=`${c.scam==='loan'?'계약 당일 근저당이 먼저 잡혀 보증금 순위가 밀렸어요':'깡통전세 사기였어요'}<br><b class="dn">보증금 ${won(loss)} 손실 · 소송비 ${won(LAWSUIT)}</b><br><em>등기부 · 특약 · 보증보험을 꼭 확인해요</em>`;
    if(c.scam==='kkang'&&h&&h.id===c.id){homeLeave();setTimeout(homeEnsure,2500)}}
  esSaveNow();ovShow('esNpcOv',`<div class="es-pop es-npcpop">${npcImg('agent','es-npcpop-img')}<p class="es-say">${msg}</p><div class="es-btns"><button type="button" class="es-b es-b-go" data-esclose>확인</button></div></div>`);esPaint()}

/* ── 내놓은 집에 세입자 오기 (내놓고 몇 분 안에) ── */
function lsStart(o,k){o.ls={k,t:Date.now(),due:Date.now()+(2+Math.random()*8)*60e3};o.mode='vac'}
async function lsCheck(){if(typeof VISIT!=='undefined'&&VISIT)return;const s=es();const due=Object.values(s.own).filter(o=>o.ls&&!o.ls.vis&&o.ls.due<=Date.now());if(!due.length)return;
  await Promise.all([...new Set(due.map(o=>o.gu))].map(loadD));
  for(const o of due){o.ls.vis=1;brSpawn(o.ls.k==='jeon'?'jeonse':'monthly',o,true)}esSaveNow();esPaint()}
setInterval(()=>{try{if(Object.values(es().own).some(o=>o.ls))lsCheck()}catch(e){}},20000);

/* ── NPC 말풍선 팝업 (그림은 자리만) ── */
const NPCS=['student','worker','couple','grandma','catlover','boss'];
const npcOf=o=>o.type==='sg'?'boss':NPCS[[...String(o.id)].reduce((s,c)=>s+c.charCodeAt(0),0)%5];
function npcFace(k){return `<span class="es-npc" data-npc="${k}">${pxc('esNpc')}</span>`}
function npcPop(ev){if(big())return;let face='worker',msg='',btn='',alt='';
  if(ev.k==='fix'){face=npcOf(ev.o);msg=`${esc(ev.o.name)}<br>보일러가 고장 났어요`;btn=`<button type="button" class="es-b es-b-go" data-esfix="${esc(ev.o.key)}">수리하기 −${won(FIX_COST)}</button>`;alt='<button type="button" class="es-b" data-esclose>나중에</button>'}
  else if(ev.k==='sold'){face='agent';msg=`${esc(ev.o.name)}<br>${won(ev.ask)}에 팔렸어요<br><b class="${ev.amt<0?'dn':'up'}">${ev.amt<0?'':'+'}${won(ev.amt)}</b>`;btn='<button type="button" class="es-b es-b-go" data-esclose>확인</button>'}
  else if(ev.k==='tenant'){face=npcOf(ev.o);msg=ev.o.mode==='gap'?`${esc(ev.o.name)}<br>전세로 들어올게요<br><b class="up">보증금 +${won(ev.amt)}</b>`:`${esc(ev.o.name)}<br>월세로 들어올게요<br><b class="up">매주 +${won(ev.amt)}</b>${ev.dep?`<br><em>보증금 +${won(ev.dep)}</em>`:''}`;btn='<button type="button" class="es-b es-b-go" data-esclose>계약하기</button>'}
  else if(ev.k==='rent'){msg=`이번 주 월세 들어왔어요<br><b class="up">+${won(ev.amt)}</b>`;btn='<button type="button" class="es-b es-b-go" data-esclose>확인</button>'}
  else {face='agent';msg=`대출 이자가 나갔어요<br><b class="dn">−${won(ev.amt)}</b>`;btn='<button type="button" class="es-b es-b-go" data-esclose>확인</button>'}
  ovShow('esNpcOv',`<div class="es-pop es-npcpop">${npcFace(face)}<p class="es-say">${msg}</p><div class="es-btns">${btn}${alt}</div></div>`)}

/* ── 오버레이 ── */
document.addEventListener('click',e=>{const o=e.target;if(o&&o.classList&&o.classList.contains('es-ov')&&o.id!=='esDet'&&o.classList.contains('on')){o.classList.remove('on')}});   /* 바깥 어두운 곳을 누르면 닫혀요 */
function ovShow(id,html){let o=document.getElementById(id);if(!o){o=document.createElement('div');o.id=id;o.className='ov es-ov';document.body.appendChild(o)}o.innerHTML=html;requestAnimationFrame(()=>o.classList.add('on'))}
function ovHide(id){const o=document.getElementById(id);if(o)o.classList.remove('on')}

/* ── 화면 ── */
const RAIL=[['map','esMap','지도'],['agent','esAgent','중개소'],['mine','esKey','내 부동산'],['mkt','esBar','시세']];
let SEL=null;           // 지도에서 고른 단지 id
let LIST_N=40;
let MAP={ready:false,failed:false,frame:null,pinsSig:'',vis:null,pick:null};   // vis: 지도 화면에 보이는 id · pick: 묶음 핀으로 고른 id
function page(){return document.getElementById('pgEstate')}
function chipsHTML(withAll){return `<div class="es-chips" role="radiogroup">${TYK.map(t=>`<button type="button" role="radio" class="es-chip${es().type===t?' on':''}" aria-checked="${es().type===t}" data-estype="${t}"><i class="es-dot" style="background:${TY[t][1]}"></i>${TY[t][0]}</button>`).join('')}</div>`}
let FOPEN='';
function fBarHTML(){const f=es().f;const W=f.deal==='wol',wOn=W&&!(rgFull(f.wd,WD)&&rgFull(f.wm,WM));const lab=(k)=>{if(k==='price'&&W){if(!wOn)return '가격';const a=rgFull(f.wd,WD)?'':'보증금 '+rgLab(f.wd,WD),b=rgFull(f.wm,WM)?'':'월세 '+rgLab(f.wm,WM);return a&&b?`${a} +1`:a||b}const o=FP[k].find(x=>x[0]===f[k]);return f[k]?o[1]:{price:'가격',area:'평형',age:'준공'}[k]};
  const tyLab=f.types.length===4?'전체 종류':f.types.length===1?TY[f.types[0]][0]:`${TY[f.types[0]][0]} +${f.types.length-1}`;
  const on=k=>(k==='price'&&W?wOn:f[k])?' on':'';const any=f.price||f.area||f.age||f.deal!=='sale'||f.types.length!==1||f.types[0]!=='apt';
  return `<div class="es-fbar"><button type="button" class="es-fc on" data-esfo="deal">${f.deal==='jeon'?'전세':f.deal==='wol'?'월세':'매매'}<i class="es-cv"></i></button><button type="button" class="es-fc on" data-esfo="types">${tyLab}<i class="es-cv"></i></button><button type="button" class="es-fc${on('price')}" data-esfo="price">${lab('price')}<i class="es-cv"></i></button><button type="button" class="es-fc${on('area')}" data-esfo="area">${lab('area')}<i class="es-cv"></i></button><button type="button" class="es-fc${on('age')}" data-esfo="age">${lab('age')}<i class="es-cv"></i></button>${any?'<button type="button" class="es-fc es-freset" data-esfreset>초기화</button>':''}</div>${FOPEN?fPopHTML(FOPEN):''}`}
function fPopHTML(k){const f=es().f;let opts='';
  if(k==='deal')opts=[['sale','매매'],['jeon','전세'],['wol','월세']].map(([v,n])=>`<button type="button" class="es-chip sm${f.deal===v?' on':''}" data-esfset="deal" data-v="${v}">${n}</button>`).join('');
  else if(k==='types')opts=TYK.map(t=>`<button type="button" class="es-chip sm${f.types.includes(t)?' on':''}" data-esfset="types" data-v="${t}"><i class="es-dot" style="background:${TY[t][1]}"></i>${TY[t][0]}</button>`).join('');
  else if(k==='price'&&f.deal==='wol'){const sl=(key,S,nm,marks)=>{const [a,b]=rgAB(f[key],S);return `<div class="es-rg"><div class="es-rg-h"><b>${nm}</b><em data-esrgl="${key}">${rgFull(f[key],S)?'전체':rgLab(f[key],S)}</em><button type="button" class="es-rg-x" data-esrgx="${key}" aria-label="${nm} 처음으로">↺</button></div>
      <div class="es-rg-w" style="--a:${a/(S.length-1)*100}%;--b:${b/(S.length-1)*100}%"><input type="range" min="0" max="${S.length-1}" step="1" value="${a}" data-esrg="${key}" data-end="a" aria-label="${nm} 최소"><input type="range" min="0" max="${S.length-1}" step="1" value="${b}" data-esrg="${key}" data-end="b" aria-label="${nm} 최대"></div>
      <div class="es-rg-m">${marks.map(([i,m])=>`<span style="left:${i/(S.length-1)*100}%">${m}</span>`).join('')}</div></div>`};
    return `<div class="es-fpop es-fpop-rg">${sl('wd',WD,'보증금',[[0,'최소'],[5,'5천'],[6,'1억'],[8,'3억'],[10,'10억'],[12,'최대']])}${sl('wm',WM,'월세',[[0,'최소'],[2,'50만'],[4,'100만'],[6,'200만'],[8,'400만'],[9,'최대']])}</div>`}
  else opts=FP[k].map(([v,n])=>`<button type="button" class="es-chip sm${f[k]===v?' on':''}" data-esfset="${k}" data-v="${v}">${n}</button>`).join('');
  return `<div class="es-fpop">${opts}</div>`}
function guSel(){return `<label class="es-gu">${pxi('esMap')}<select data-esgu aria-label="구">${Object.entries(GU).sort((a,b)=>a[1].localeCompare(b[1])).map(([k,n])=>`<option value="${k}"${es().gu===k?' selected':''}>${n}</option>`).join('')}</select></label>`}
function sortSel(){const o=[['new','최신순'],['hi','비싼순'],['lo','싼순'],['up','오른순']];return `<label class="es-sort"><select data-essort aria-label="정렬">${o.map(([k,n])=>`<option value="${k}"${es().sort===k?' selected':''}>${n}</option>`).join('')}</select></label>`}
function rows(list){const J=es().f.deal==='jeon',W=es().f.deal==='wol';const yr=new Date().getFullYear();return list.map(p=>{const c=p.prev?pct(p.price,p.prev):0;const age=p.by?`${p.by}년(${yr-p.by+1}년차)`:'';
  return `<li><button type="button" class="es-row es-card2${SEL===p.id?' sel':''}" data-esid="${esc(p.id)}" data-esg="${p.gu}"><span class="es-c2-t">${esc(p.dong)} ${esc(TY[p.type][0])}</span><b class="es-c2-nm">${esc(p.name||TY[p.type][0])}</b>
    <span class="es-c2-pr">${W&&wolOf(p)?`월세 ${eok(wolOf(p).dep)} / ${eok(wolOf(p).mon)}`:J?`전세 ${eok(p.jeon)}`:`매매 ${eok(p.price)}`}${!J&&!W&&c?chg(c):''}</span>
    <span class="es-c2-m">${TY[p.type][0]}${age?' | '+age:''}</span><span class="es-c2-m">${py(p.area)}평 (전용 ${Math.round(p.area*10)/10}㎡)${J?` | 매매 ${eok(p.price)}`:p.jeon?` | 전세 ${eok(p.jeon)}`:''}</span>
    <span class="es-c2-b"><i class="es-bd-g">실거래 ${dt(p.date)}</i>${p.n>1?`<i class="es-bd-r">거래 ${p.n}건</i>`:''}</span></button></li>`}).join('')}
function sorted(list){const s=es().sort;const a=[...list];const V=p=>es().f.deal==='jeon'?p.jeon:es().f.deal==='wol'?((wolOf(p)||{}).mon||0):p.price;if(s==='hi')a.sort((x,y)=>V(y)-V(x));else if(s==='lo')a.sort((x,y)=>V(x)-V(y));else if(s==='up')a.sort((x,y)=>(y.prev?pct(y.price,y.prev):-99)-(x.prev?pct(x.price,x.prev):-99));else a.sort((x,y)=>y.date-x.date);return a}
const curList=()=>{const g=es().gu;if(es().f.deal==='wol'&&!D.d[g]){if(!curList._ld){curList._ld=1;loadD(g).then(()=>{curList._ld=0;MAP.pinsSig='';esPaint()},()=>{curList._ld=0})}return []}return (D.g[g]||[]).filter(fPass)};
function emptyHTML(){return D.fail.sum||D.fail['g'+es().gu]?`<p class="es-empty">${pxi('esHouse')}<span>실거래가 준비 중</span></p>`:`<p class="es-empty es-loadtxt">${pxi('esHouse')}<span>불러오는 중</span></p>`}

/* ── 검색 (단지 이름 · 동 · 지번 · 구) ── */
let IDX=null,IDX_T=0,Q='';
async function loadIdx(){if(IDX)return IDX;if(!D.fail.idx){const j=await jget('idx.json');if(Array.isArray(j)){IDX=j.map(a=>({id:a[0],gu:String(a[1]),type:a[2],name:a[3]||'',dong:a[4]||'',j:a[5]||''}));IDX.forEach(x=>x.h=norm(GU[x.gu]+x.dong+x.j+x.name));return IDX}D.fail.idx=1}
  /* 검색 파일이 없으면 불러온 구 목록에서만 */
  return Object.values(D.g).flat().map(p=>({id:p.id,gu:p.gu,type:p.type,name:p.name,dong:p.dong,j:'',h:norm(GU[p.gu]+p.dong+p.name)}))}
const norm=s=>String(s||'').toLowerCase().replace(/\s+/g,'').replace(/특별시|서울시|서울/g,'');
function searchHTML(){return `<div class="es-search no-clr">${pxi('esSearch')}<input type="text" inputmode="search" data-esq placeholder="단지 이름 · 동 · 지번 검색" enterkeyhint="search" autocomplete="off" aria-label="주소 검색"><button type="button" class="es-qx" data-esqx aria-label="지우기" hidden>✕</button></div><ul class="es-sres" hidden></ul>`}
async function runSearch(q){Q=q;const box=page()&&page().querySelector('.es-sres');const x=page()&&page().querySelector('[data-esqx]');if(x)x.hidden=!q;if(!box)return;
  const toks=q.trim().split(/\s+/).map(norm).filter(Boolean);if(!toks.length){box.hidden=true;box.innerHTML='';return}
  const all=await loadIdx();if(Q!==q)return;
  const hit=all.filter(x=>toks.every(t=>x.h.includes(t)));
  hit.sort((a,b)=>(norm(b.name).startsWith(toks[0])-norm(a.name).startsWith(toks[0]))||a.name.localeCompare(b.name));
  const addr=/\d/.test(q)||/[동로길리가]\s*$/.test(q.trim());const geo=addr||!hit.length?`<li><button type="button" class="es-res es-res-geo" data-esgeo="${esc(q.trim())}">${pxi('esMap')}<span class="es-nm"><b>이 주소로 지도 이동</b><em>${esc(q.trim())}</em></span></button></li>`:'';
  box.innerHTML=geo+(hit.length?hit.slice(0,30).map(x=>`<li><button type="button" class="es-res" data-esres="${esc(x.id)}" data-esg="${x.gu}" data-est="${x.type}">${ico(x.type)}<span class="es-nm"><b>${esc(x.name||TY[x.type][0])}</b><em>${GU[x.gu]} ${esc(x.dong)} ${esc(x.j)}</em></span></button></li>`).join(''):'<li class="es-nores">찾는 단지가 없어요</li>');box.hidden=false}
/* ── 주소로 지도 옮기기 (단지가 없어도) ──
 *  ① 브이월드 주소 검색(지번 → 도로명) ② 안 되면 우리 자료에서 같은 동 · 가까운 지번 단지 자리로 */
function vwKey(){if(window.VWORLD_KEY)return window.VWORLD_KEY;try{return MAP.frame&&MAP.frame.contentWindow&&MAP.frame.contentWindow.VWORLD_KEY||''}catch(e){return ''}}
function vwGeo(addr,type){const k=vwKey();if(!k)return Promise.resolve(null);return new Promise(res=>{const cb='__vwg'+Date.now().toString(36)+Math.floor(Math.random()*1e4);let done=false;const sc=document.createElement('script');
  const fin=v=>{if(done)return;done=true;try{delete window[cb]}catch(e){}sc.remove();res(v)};window[cb]=j=>{try{const r=j&&j.response;if(r&&r.status==='OK'&&r.result&&r.result.point){const pt=r.result.point;const L2=(r.refined&&r.refined.structure&&r.refined.structure.level2)||'';fin({lng:+pt.x,lat:+pt.y,gu:L2,text:(r.refined&&r.refined.text)||addr})}else fin(null)}catch(e){fin(null)}};
  sc.src=`https://api.vworld.kr/req/address?service=address&request=getcoord&version=2.0&crs=epsg:4326&refine=true&simple=false&format=json&type=${type}&key=${encodeURIComponent(k)}&address=${encodeURIComponent(/서울/.test(addr)?addr:'서울특별시 '+addr)}&callback=${cb}`;sc.onerror=()=>fin(null);setTimeout(()=>fin(null),5000);document.head.appendChild(sc)})}
async function localGeo(q){const all=await loadIdx();const t0=norm(q);const gm0=Object.entries(GU).find(([k,n])=>t0.includes(norm(n)));const t=gm0?t0.replace(norm(gm0[1]),''):t0;const m=t.match(/([가-힣0-9]+?(?:동|가|리))(\d+)?(?:-(\d+))?/);if(!m)return null;const dong=m[1],main=m[2]?+m[2]:null;
  let C=all.filter(x=>norm(x.dong)===dong);const gm=gm0;if(gm)C=C.filter(x=>x.gu===gm[0]);if(!C.length)return null;
  const gu=C[0].gu;await loadG(gu);const P=(D.g[gu]||[]).filter(p=>norm(p.dong)===dong);if(!P.length)return null;
  let pick=null;if(main!=null){let bd=1e9;for(const x of C.filter(x=>x.gu===gu)){const jm=+(String(x.j).match(/\d+/)||[0])[0];const d=Math.abs(jm-main);if(d<bd){bd=d;pick=x}}}
  const pp=pick&&findP(gu,pick.id);if(pp)return {gu,lng:pp.lng,lat:pp.lat,text:`${GU[gu]} ${pick.dong} ${q.replace(/^.*?(\d)/,'$1')} 근처`,near:1};
  return {gu,lng:P.reduce((a,p)=>a+p.lng,0)/P.length,lat:P.reduce((a,p)=>a+p.lat,0)/P.length,text:`${GU[gu]} ${P[0].dong}`,near:1}}
async function geoGo(q){toast('주소를 찾는 중…');let r=await vwGeo(q,'parcel')||await vwGeo(q,'road');let gu=null;
  if(r){gu=Object.entries(GU).find(([k,n])=>n===r.gu||r.gu.includes(n))?.[0]||null;if(!gu){const loc=await localGeo(q);gu=loc&&loc.gu}}
  if(!r)r=await localGeo(q);if(!r){toast('주소를 찾지 못했어요 · 동 이름과 지번으로 적어 보세요');return}
  gu=gu||r.gu;const s=es();if(gu&&GU[gu]&&s.gu!==gu){s.gu=gu;SEL=null;MAP.pick=null;MAP.vis=null;await loadG(gu)}s.view='map';esSave();esPaint();
  let tries=0;const go=()=>{const api=mapApi();if(api){api.fly(r.lng,r.lat,450,-45);toast(r.near?`${r.text}로 옮겼어요`:`${r.text}`)}else if(++tries<25)setTimeout(go,400)};setTimeout(go,500)}
document.addEventListener('input',e=>{const t=e.target;if(!t.matches||!t.matches('#pgEstate [data-esq]'))return;clearTimeout(IDX_T);const v=t.value;IDX_T=setTimeout(()=>runSearch(v),180)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('#pgEstate [data-esq]')){e.preventDefault();const f=page().querySelector('.es-sres .es-res:not(.es-res-geo)')||page().querySelector('.es-sres .es-res-geo');if(f)f.click();else if(e.target.value.trim())geoGo(e.target.value.trim());else e.target.blur()}});

function railHTML(){return `<nav class="es-rail" role="tablist" aria-label="부동산">${RAIL.map(([k,ic,n])=>`<button type="button" role="tab" data-esview="${k}" aria-selected="${es().view===k}">${pxi(ic)}<span>${n}</span></button>`).join('')}</nav>`}

function mapShell(){return `<div class="ek-card ek-mapcard"><div class="es-chipsh"></div>
    <div class="es-mapbox"><div class="es-mapslot"></div><div class="es-maploading">${pxc('esApt')}<span>지도 불러오는 중</span></div>
      ${guSel()}
      <div class="es-cnt"></div><div class="es-mapbtns"><button type="button" class="es-mb" data-esmap="in" aria-label="확대">+</button><button type="button" class="es-mb" data-esmap="out" aria-label="축소">−</button><button type="button" class="es-mb es-mb-t" data-esmap="tilt" aria-label="기울이기">3D</button><button type="button" class="es-mb" data-esmap="home" aria-label="처음 위치">${pxi('esMap')}</button></div>
      <div class="es-pickh"></div></div></div>
  <div class="ek-card es-listh"></div>`}
function mapList(){const all=curList();if(MAP.pick){const S=new Set(MAP.pick);return all.filter(p=>S.has(p.id))}if(MAP.vis){const S=new Set(MAP.vis);return all.filter(p=>S.has(p.id))}return all}
function mapUpdate(root){const list=sorted(mapList());const p=SEL&&findP(es().gu,SEL);
  root.querySelector('.es-chipsh').innerHTML=fBarHTML();
  const cn=root.querySelector('.es-cnt');if(cn)cn.innerHTML=D.g[es().gu]?`단지 <b>${curList().length.toLocaleString('ko-KR')}</b>`:'';
  const gs=root.querySelector('.es-mapbox [data-esgu]');if(gs&&gs.value!==es().gu)gs.value=es().gu;
  if(MAP.failed){const mb=root.querySelector('.es-mapslot');if(mb&&!root.querySelector('.es-mapfail')){root.querySelector('.es-maploading')?.remove();mb.insertAdjacentHTML('afterend',`<div class="es-mapfail">${pxi('esMap')}<span>지도는 아이폰 홈 화면 앱에서 보여요</span></div>`)}}
  root.querySelector('.es-pickh').innerHTML=p?`<div class="es-pick"><button type="button" class="es-row" data-esid="${esc(p.id)}" data-esg="${p.gu}">${ico(p.type)}<span class="es-nm"><b>${esc(p.name)}</b><em>${esc(p.dong)} · ${py(p.area)}평</em></span><span class="es-pr"><b>${eok(p.price)}</b>${chg(p.prev?pct(p.price,p.prev):0)}</span></button><button type="button" class="es-buy" data-esbuy="${esc(p.id)}" data-esg="${p.gu}">사기</button></div>`:'';
  root.querySelector('.es-mapbox').classList.toggle('has-pick',!!p);
  root.querySelector('.es-listh').innerHTML=`<div class="es-lh"><b>${pxi('esHouse')}${MAP.pick?`고른 곳 ${list.length}`:MAP.vis?`지도에 보이는 곳 ${list.length.toLocaleString('ko-KR')}`:'매물 목록'}</b>${MAP.pick?'<button type="button" class="es-chip sm" data-espickx>✕ 전체</button>':''}${sortSel()}</div>${list.length?`<ul class="es-list">${rows(list.slice(0,LIST_N))}</ul>${list.length>LIST_N?'<button type="button" class="es-more" data-esmore>더 보기</button>':''}`:emptyHTML()}`}

function listHTML(){const list=sorted(curList());
  return `<div class="ek-card">${fBarHTML()}<div class="es-lh">${guSel().replace('es-gu','es-gu es-gu-in')}${sortSel()}</div>${list.length?`<ul class="es-list">${rows(list.slice(0,LIST_N))}</ul>${list.length>LIST_N?'<button type="button" class="es-more" data-esmore>더 보기</button>':''}`:emptyHTML()}</div>`}

function mineHTML(){const own=Object.values(es().own);const S=esSumAll();const pl=S.val-S.buy;
  const top=`<div class="ek-card">${homeLine()}<div class="es-sum"><div><span>총 평가액</span><b>${won(S.val)}</b></div><div><span>평가손익</span><b class="${pl>0?'up':pl<0?'dn':''}">${pl>0?'+':''}${won(pl)}</b></div><div><span>수익률</span><b class="${pl>0?'up':pl<0?'dn':''}">${S.buy?(pl/S.buy*100>0?'+':'')+(pl/S.buy*100).toFixed(1)+'%':'0.0%'}</b></div><div><span>이번 주 월세</span><b>${won(S.rent)}</b></div><div${S.dep?'':' class="es-sum-w"'}><span>대출 잔액</span><b>${won(S.loan)}</b></div>${S.dep?`<div><span>전세 보증금</span><b>${won(S.dep)}</b></div>`:''}</div></div>`;
  if(!own.length)return top+`<div class="ek-card"><p class="es-empty">${pxi('esKey')}<span>아직 산 집이 없어요</span></p></div>`;
  return top+`<div class="ek-card"><div class="es-lh"><b>${pxi('esKey')}보유 부동산</b></div><div class="es-tbl"><div class="es-th"><span>이름</span><span>산 가격 → 지금</span><span>수익률</span><span>상태</span></div>${own.sort((a,b)=>b.t-a.t).map(o=>{const v=ownVal(o),r=pct(v,o.buy);return `<button type="button" class="es-tr" data-esid="${esc(o.id)}" data-esg="${o.gu}" data-esarea="${o.area}"><span class="es-tn">${ico(o.type)}<b>${esc(o.name)}</b><em>${py(o.area)}평</em></span><span>${won(o.buy)}<br>→ ${won(v)}</span><span class="${r>0?'up':r<0?'dn':''}">${r>0?'+':''}${r.toFixed(1)}%</span><span><i class="es-st${o.mode==='live'?' live':''}${o.mode==='gap'?' gap':''}${o.mode==='vac'||o.ls?' vac':''}${o.broken?' broken':''}">${o.broken?'고장':modeNm(o)}</i></span></button>`}).join('')}</div></div>`}

function lineSVG(pts,w,h,opt={}){if(pts.length<1)return '';const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);if(x1===x0){x0-=1;x1+=1}if(y1===y0){y0*=.95;y1*=1.05}const padY=(y1-y0)*.12;y0-=padY;y1+=padY;
  const L=8,R=opt.axis?44:8,T=8,B=opt.labels?18:8;const X=v=>L+(v-x0)/(x1-x0)*(w-L-R),Y=v=>T+(1-(v-y0)/(y1-y0))*(h-T-B);
  const up=pts[pts.length-1][1]>=pts[0][1];const col=opt.col||(up?'#e5484d':'#3b82f6');
  const path=pts.map((p,i)=>`${i?'L':'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
  let g='';for(let i=0;i<=2;i++){const v=y0+(y1-y0)*(1-i/2)*1;const yy=T+(h-T-B)*i/2;g+=`<line x1="${L}" x2="${w-R}" y1="${yy}" y2="${yy}" stroke="#EFEFEF"/>`;if(opt.axis)g+=`<text x="${w-R+4}" y="${yy+3}" font-size="9" fill="#999">${opt.fmt?opt.fmt(v):Math.round(v)}</text>`}
  let lab='';if(opt.labels){const n=Math.min(4,pts.length);for(let i=0;i<n;i++){const p=pts[Math.round(i*(pts.length-1)/Math.max(1,n-1))];lab+=`<text x="${X(p[0])}" y="${h-4}" font-size="9" fill="#999" text-anchor="middle">${opt.labels(p[0])}</text>`}}
  const dots=opt.dots?pts.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="2.6" fill="#fff" stroke="${col}" stroke-width="1.4"/>`).join(''):'';
  return `<svg class="es-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${g}<path d="${path}" fill="none" stroke="${col}" stroke-width="1.6"/>${dots}${lab}</svg>`}
/* ── 동향 차트(매매 초록 · 전세 파랑 · 해마다 옅은 띠 · 누르면 그 달 값) ──
 *  series: [{name,col,pts:[[x,y]]}] · x = 월 번호(ymNum) 또는 날짜(dayNum) */
const C_SALE='#16A34A',C_JEON='#3B82F6';
function trendSVG(series,opt={}){const all=series.flatMap(s=>s.pts);if(!all.length)return '<p class="es-empty sm">이 기간 거래 없음</p>';
  const w=320,h=150,L=42,R=8,T=10,B=20;let x0=Math.min(...all.map(p=>p[0])),x1=Math.max(...all.map(p=>p[0])),y0=Math.min(...all.map(p=>p[1])),y1=Math.max(...all.map(p=>p[1]));
  if(x1===x0){x0-=1;x1+=1}const pad_=(y1-y0)*.15||y1*.05||1;y0=Math.max(0,y0-pad_);y1+=pad_;
  const X=v=>L+(v-x0)/(x1-x0)*(w-L-R),Y=v=>T+(1-(v-y0)/(y1-y0))*(h-T-B);
  const day=opt.kind==='day';const toYM=v=>{if(day){const d=new Date(v*864e5);return [d.getUTCFullYear(),d.getUTCMonth()+1]}return [Math.floor(v/12),v%12+1]};
  /* 해마다 띠 · 연말 눈금 */
  let bg='',xl='';const [ya]=toYM(x0),[yb]=toYM(x1);
  for(let y=ya;y<=yb;y++){const s0=day?Date.UTC(y,0,1)/864e5:y*12,s1=day?Date.UTC(y+1,0,1)/864e5:y*12+12;const a=Math.max(x0,s0),b=Math.min(x1,s1);if(b<=a)continue;
    if(y%2)bg+=`<rect x="${X(a).toFixed(1)}" y="${T}" width="${(X(b)-X(a)).toFixed(1)}" height="${h-T-B}" fill="#F4F5F7"/>`;
    const lx=X((a+b)/2);if(b-a>(x1-x0)/14)xl+=`<text x="${lx.toFixed(1)}" y="${h-6}" font-size="8.5" fill="#9AA0A6" text-anchor="middle">${String(y).slice(2)}년</text>`}
  let g='';for(let i=0;i<=3;i++){const v=y0+(y1-y0)*(1-i/3);const yy=T+(h-T-B)*i/3;g+=`<line x1="${L}" x2="${w-R}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}" stroke="#ECEDEF" stroke-width=".8"/><text x="${L-5}" y="${(yy+3).toFixed(1)}" font-size="8.5" fill="#9AA0A6" text-anchor="end">${opt.fmt?opt.fmt(v):Math.round(v)}</text>`}
  const lines=series.map(s=>s.pts.length?`<path d="${s.pts.map((p,i)=>`${i?'L':'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('')}" fill="none" stroke="${s.col}" stroke-width="1.7" stroke-linejoin="round"/>${opt.dots?s.pts.map(p=>`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="2.2" fill="#fff" stroke="${s.col}" stroke-width="1.2"/>`).join(''):''}`:'').join('');
  /* 누르면 보이는 값: 화면 좌표로 바꿔서 넣어 둬요 */
  const dat=series.map(s=>({n:s.name,c:s.col,p:s.pts.map(p=>[+X(p[0]).toFixed(1),+Y(p[1]).toFixed(1),p[0],p[1]])}));
  return `<div class="es-trend" data-tr='${esc(JSON.stringify({w,h,T,B,day,d:dat}))}'><svg class="es-svg" viewBox="0 0 ${w} ${h}">${bg}${g}${xl}${lines}<g class="es-tr-hl"></g></svg><div class="es-tr-tip" hidden></div></div>`}
function trTip(el,clientX){let o;try{o=JSON.parse(el.dataset.tr)}catch(e){return}const svg=el.querySelector('svg'),r=svg.getBoundingClientRect();const x=(clientX-r.left)/r.width*o.w;
  let best=null;for(const s of o.d)for(const p of s.p){const dx=Math.abs(p[0]-x);if(!best||dx<best.dx)best={dx,p}}if(!best)return;const X0=best.p[0];
  const vals=o.d.map(s=>{let b=null;for(const p of s.p){const dx=Math.abs(p[0]-X0);if(!b||dx<b.dx)b={dx,p}}return b&&b.dx<6?{n:s.n,c:s.c,p:b.p}:null}).filter(Boolean);
  el.querySelector('.es-tr-hl').innerHTML=`<line x1="${X0}" x2="${X0}" y1="${o.T}" y2="${o.h-o.B}" stroke="#555" stroke-width=".7"/>`+vals.map(v=>`<circle cx="${v.p[0]}" cy="${v.p[1]}" r="3.2" fill="#fff" stroke="${v.c}" stroke-width="1.6"/>`).join('');
  const t=el.querySelector('.es-tr-tip');const v0=best.p[2];let lab;if(o.day){const d=new Date(v0*864e5);lab=`${d.getUTCFullYear()}.${pad(d.getUTCMonth()+1)}.${pad(d.getUTCDate())}`}else lab=`${Math.floor(v0/12)}년 ${v0%12+1}월`;
  t.innerHTML=`<b>${lab}</b>${vals.map(v=>`<span><i style="color:${v.c}">${esc(v.n)}</i> ${eok(v.p[3])}</span>`).join('')}`;t.hidden=false;
  const left=X0/o.w*r.width;t.style.left=Math.max(0,Math.min(r.width-t.offsetWidth,left-t.offsetWidth/2))+'px'}
document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('.es-trend');if(!el)return;trTip(el,e.clientX);const mv=ev=>trTip(el,ev.clientX);const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up)};document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up)},true);
const ymNum=ym=>{const y=Math.floor(ym/100),m=ym%100;return y*12+m-1};
const dayNum=d=>{const s=String(d);return Date.UTC(+s.slice(0,4),+s.slice(4,6)-1,+s.slice(6,8))/864e5};

function mktHTML(){const S=D.sum;const t=es().type;
  if(!S)return `<div class="ek-card">${chipsHTML()}${emptyHTML()}</div>`;
  const mg=es().mg&&S.gu[es().mg]?es().mg:'';const G=mg?S.gu[mg]:null;
  const ss=(G?(G.s||{})[t]:(S.ser||{})[t])||[],sj=(G?(G.j||{})[t]:(S.serJ||{})[t])||[];
  const n=es().per==='6m'?6:es().per==='3y'?36:12;
  const ps=ss.slice(-n).map(a=>[ymNum(a[0]),a[1]]),pj=sj.slice(-n).map(a=>[ymNum(a[0]),a[1]]);
  const last=ss.length?ss[ss.length-1][1]:0,base=ss.length>n?ss[ss.length-1-n][1]:(ss[0]||[])[1]||0;
  const rank=Object.entries(S.gu).filter(([k,g])=>g.ty&&g.ty[t]).map(([k,g])=>[k,g.n,g.ty[t][1],g.ty[t][2]||0]).sort((a,b)=>b[2]-a[2]);
  const perNm={'6m':'6개월','1y':'1년','3y':'3년'};
  return `<div class="ek-card es-tcard"><div class="es-tt"><b>${TY[t][0]} 실거래 동향</b></div>
    <div class="es-fch"><label class="es-fc"><select data-esmg aria-label="지역"><option value="">서울 전체</option>${Object.entries(GU).sort((a,b)=>a[1].localeCompare(b[1])).map(([k,nm])=>`<option value="${k}"${mg===k?' selected':''}>${nm}</option>`).join('')}</select></label>${TYK.map(k=>`<button type="button" class="es-fc${t===k?' on':''}" data-estype="${k}">${TY[k][0]}</button>`).join('')}</div>
    <div class="es-tv"><span>평당가</span><div><b>${last?eok(last):'-'}</b><em>${perNm[es().per]||'1년'} 전 대비 ${base?chg(pct(last,base)):'-'}</em></div></div>
    <div class="es-seg">${Object.entries(perNm).map(([k,nm])=>`<button type="button" class="${es().per===k?'on':''}" data-esper="${k}">${nm}</button>`).join('')}</div>
    <div class="es-leg"><span><i style="background:${C_SALE}"></i>매매 평당가</span><span><i style="background:${C_JEON}"></i>전세 평당가</span></div>
    ${trendSVG([{name:'매매',col:C_SALE,pts:ps},{name:'전세',col:C_JEON,pts:pj}],{fmt:v=>eok(v)})}
    <p class="es-src">국토교통부 실거래가 · 전용면적 기준 · 달마다 중간값</p></div>
  <div class="ek-card"><div class="es-lh"><b>${pxi('esBar')}구별 평당가</b></div><ol class="es-rank">${rank.map((r,i)=>`<li><button type="button" class="es-rk" data-esgoto="${r[0]}"><span class="es-rn">${i+1}</span><b>${r[1]}</b><span class="es-rv">${eok(r[2])}</span>${chg(r[3])}</button></li>`).join('')}</ol></div>`}

function esPaint(){const pg=page();if(!pg)return;if(big()){pg.innerHTML='';return}
  const v=es().view;
  /* 지도 칸은 한 번만 만들고 계속 둬요(iframe을 옮기면 지도가 처음부터 다시 떠서) */
  if(!pg.querySelector('.es-wrap')){pg.innerHTML=`<div class="es-wrap"><div class="es-searchh">${searchHTML()}</div><div class="es-vmap">${mapShell()}</div><div class="es-vother"></div></div><div class="es-railh"></div>`}
  pg.querySelector('.es-railh').innerHTML=railHTML();
  const vm=pg.querySelector('.es-vmap'),vo=pg.querySelector('.es-vother');
  vm.hidden=v!=='map';vo.hidden=v==='map';pg.querySelector('.es-searchh').hidden=!(v==='map'||v==='list');
  if(v==='map'){mapUpdate(vm);vo.innerHTML='';if(!MAP.failed)mountMap();pushPins()}
  else vo.innerHTML=v==='list'?listHTML():v==='mine'?mineHTML():v==='agent'?agentHTML():mktHTML()}

/* ── 지도 (rmap.html iframe) ── */
function mountMap(){const slot=page().querySelector('.es-mapslot');if(!slot)return;
  if(!MAP.frame){const f=document.createElement('iframe');f.className='es-frame';f.title='부동산 지도';f.setAttribute('allow','fullscreen');const vv=((document.querySelector('script[src*="estate.js"]')||{}).src||'').split('v=')[1]||'';f.src='rmap.html?embed=1&v='+encodeURIComponent(vv);MAP.frame=f;MAP.t0=Date.now();
    setTimeout(()=>{if(!MAP.ready){MAP.failed=true;try{MAP.frame.remove()}catch(e){}MAP.frame=null;esPaint()}},30000)}
  if(MAP.frame.parentNode!==slot)slot.appendChild(MAP.frame);if(MAP.ready)page().querySelector('.es-maploading')?.remove()}
window.esMapReady=function(ok){if(ok===false){MAP.failed=true;try{MAP.frame&&MAP.frame.remove()}catch(e){}MAP.frame=null;esPaint();return}
  MAP.ready=true;page()?.querySelector('.es-maploading')?.remove();MAP.pinsSig='';pushPins();flyGu()};
window.esMapView=function(ids){MAP.vis=Array.isArray(ids)?ids:null;if(MAP.pick&&MAP.pickT&&Date.now()-MAP.pickT>800)MAP.pick=null;if(es().view==='map'){LIST_N=40;const vm=page()?.querySelector('.es-vmap');if(vm)mapUpdate(vm)}};
window.esMapList=function(ids){MAP.pick=ids;MAP.pickT=Date.now();LIST_N=40;try{playSfx('tap')}catch(e){}const vm=page()?.querySelector('.es-vmap');if(vm){mapUpdate(vm);vm.querySelector('.es-listh')?.scrollIntoView({behavior:'smooth',block:'start'})}};
window.esMapPick=function(id){SEL=id;esPaint();const p=findP(es().gu,id);if(p)mapApi()?.select(id)};
const mapApi=()=>{try{return MAP.ready&&MAP.frame&&MAP.frame.contentWindow&&MAP.frame.contentWindow.esMap||null}catch(e){return null}};
function pushPins(){const api=mapApi();if(!api)return;const list=curList();const sig=es().gu+JSON.stringify(es().f)+list.length+(SEL||'');if(sig===MAP.pinsSig)return;MAP.pinsSig=sig;const J=es().f.deal==='jeon',W=es().f.deal==='wol';
  api.setPins(list.map(p=>{const w=W&&wolOf(p);return {id:p.id,lng:p.lng,lat:p.lat,tag:py(p.area)+'평',l1:W?'월 '+eok(w.mon):J?'전 '+eok(p.jeon):'매 '+eok(p.price),l2:W?'보 '+eok(w.dep):J?'':(p.jeon?'전 '+eok(p.jeon):''),label:W?eok(w.mon):eok(J?p.jeon:p.price),color:TY[p.type][1],sel:p.id===SEL}}))}
function flyGu(){const api=mapApi();if(!api)return;const g=D.sum&&D.sum.gu[es().gu];const list=curList();let c=g&&g.c;if(!c&&list.length)c=[list.reduce((s,p)=>s+p.lng,0)/list.length,list.reduce((s,p)=>s+p.lat,0)/list.length];if(c)api.fly(c[0],c[1],3200,-40)}

/* ── 상세 ── */
let DET=null;   // {gu,id,area,per}
async function detOpen(gu,id,area){await Promise.all([loadG(gu),loadD(gu)]);const p=findP(gu,id);const det=(D.d[gu]||{})[id];if(!p||!det){toast('정보를 불러오지 못했어요');return}
  DET={gu,id,area:area||p.area,per:'1y'};detPaint()}
function detPaint(){if(!DET)return;const {gu,id}=DET;const p=findP(gu,id),det=(D.d[gu]||{})[id];if(!p||!det)return;
  const areas=[...new Set(det.tr.map(t=>py(t[1])))].sort((a,b)=>a-b);const selPy=py(DET.area);
  const tr=det.tr.filter(t=>py(t[1])===selPy);const last=tr[tr.length-1]||det.tr[det.tr.length-1];const prv=tr.length>1?tr[tr.length-2]:null;
  const lastDay=dayNum(last[0]);const span=DET.per==='1y'?366:DET.per==='3y'?1100:1e9;const pts=tr.filter(t=>lastDay-dayNum(t[0])<=span).map(t=>[dayNum(t[0]),t[3]]);
  const rent=det.rent||{};let rb=null,bd=1e9;for(const [a,x] of Object.entries(rent)){const d=Math.abs(+a-last[1]);if(d<bd){bd=d;rb=x}}if(bd>=8)rb=null;
  const LS=listings(gu,id,last[1]);if(DET.deal&&DET.deal.exp>Date.now()&&Math.abs(DET.deal.area-last[1])<3){if(DET.deal.kind==='sale')LS.sale={deal:1,price:DET.deal.price};else LS.jeon={deal:1,dep:DET.deal.price}}
  const fav=es().fav.includes(gu+':'+id);const okey=`${id}|${Math.round(last[1])}`;const mine=es().own[okey];
  ovShow('esDet',`<div class="es-det" role="dialog" aria-label="${esc(p.name)}">
    <div class="es-dh"><button type="button" class="es-x" data-esclose aria-label="닫기">‹</button>${ico(p.type)}<div class="es-dn"><b>${esc(p.name||TY[p.type][0])}</b><em>${GU[gu]} ${esc(p.dong)}${p.approx?'':' '+esc(det.j)}</em></div><button type="button" class="es-fav${fav?' on':''}" data-esfav aria-label="즐겨찾기">★</button></div>
    ${DET.deal?`<div class="es-dealban"><b>꿀매물 · ${DET.deal.kind==='jeon'?'전세':'급매'} ${won(DET.deal.price)}</b><span>${DET.deal.kind==='jeon'?'전세 시세':'실거래가'}보다 ${DET.deal.off}% 싸요 · ${Math.max(1,Math.round((DET.deal.exp-Date.now())/60e3))}분 남음</span></div>`:''}
    <div class="es-dtop"><span class="es-c2-t">${esc(p.dong)} ${TY[p.type][0]}</span>
      <div class="es-dbig"><b>매매 ${eok(last[3])}</b>${chg(prv?pct(last[3],prv[3]):0)}</div>
      <span class="es-dpp">${Math.round(last[3]/Math.max(1,last[1])*3.3058).toLocaleString('ko-KR')}만원/3.3㎡</span>
      <span class="es-c2-m"><b>${TY[p.type][0]}</b>${det.by?` | ${det.by}년(${new Date().getFullYear()-det.by+1}년차)`:''}</span>
      <span class="es-c2-m">${selPy}평 (전용 ${Math.round(last[1]*10)/10}㎡) | ${last[2]?last[2]+'층':'-'}</span>
      <span class="es-c2-b"><i class="es-bd-g">실거래 ${dt(last[0])}</i>${rb&&rb[0]?`<i class="es-bd-b">전세 ${eok(rb[0])}</i>`:''}</span></div>
    <div class="es-areas">${areas.map(a=>`<button type="button" class="es-chip sm${a===selPy?' on':''}" data-esarea="${a}">${a}평</button>`).join('')}</div>
    <div class="es-seg">${[['1y','1년'],['3y','3년'],['all','전체']].map(([k,n])=>`<button type="button" class="${DET.per===k?'on':''}" data-esdper="${k}">${n}</button>`).join('')}</div>
    <div class="es-leg"><span><i style="background:${C_SALE}"></i>매매 실거래가</span></div>
    ${trendSVG([{name:'매매',col:C_SALE,pts}],{kind:'day',dots:true,fmt:v=>eok(v)})}
    <div class="es-lh"><b>${pxi('esBar')}최근 거래</b></div>
    <ul class="es-deals">${tr.slice(-3).reverse().map(t=>`<li><span>${dt(t[0])}</span><span>${t[2]?t[2]+'층':'-'}</span><b>${eok(t[3])}</b></li>`).join('')}</ul>
    <div class="es-lh"><b>${pxi('esApt')}기본 정보</b></div>
    <dl class="es-kv2"><div><dt>매매가</dt><dd>${won(last[3]*1e4)}</dd></div><div><dt>전세가(평균)</dt><dd>${rb&&rb[0]?won(rb[0]*1e4):'-'}</dd></div><div><dt>월세(평균)</dt><dd>${rb&&rb[2]?`${eok(rb[1])} / ${eok(rb[2])}`:'-'}</dd></div><div><dt>전용면적</dt><dd>${Math.round(last[1]*10)/10}㎡ (${selPy}평)</dd></div><div><dt>준공</dt><dd>${det.by?det.by+'년':'-'}</dd></div><div><dt>주소</dt><dd>${GU[gu]} ${esc(p.dong)}${p.approx?'':' '+esc(det.j)}</dd></div><div><dt>거래 건수</dt><dd>${det.tr.length}건</dd></div></dl>
    ${mine?`<div class="es-mine">${pxi('esKey')}<span>${modeNm(mine)}${mine.sl?` · 호가 ${won(mine.sl.ask)}`:''} · 산 가격 ${won(mine.buy)}${mine.dep?` · 보증금 ${won(mine.dep)}`:''}</span>${mine.broken?`<button type="button" class="es-chip sm on" data-esfix="${esc(okey)}">수리 −${won(FIX_COST)}</button>`:mine.ls?`<button type="button" class="es-chip sm" data-eslsx="${esc(okey)}">내리기</button>`:mine.mode==='gap'?`<button type="button" class="es-chip sm" data-esjend="${esc(okey)}">전세 끝내기</button>`:mine.mode==='vac'?`<button type="button" class="es-chip sm" data-esls="wol" data-eslsk="${esc(okey)}">월세로 내놓기</button><button type="button" class="es-chip sm" data-esls="jeon" data-eslsk="${esc(okey)}">전세로 내놓기</button><button type="button" class="es-chip sm" data-esmode="${esc(okey)}">입주하기</button>`:`<button type="button" class="es-chip sm" data-esmode="${esc(okey)}">${mine.mode==='live'?'내놓기':'입주하기'}</button>`}<button type="button" class="es-chip sm" data-esloanop="${esc(okey)}">대출</button></div>`:''}
    <div class="es-lh"><b>${pxi('esHouse')}오늘 나온 매물 · ${selPy}평</b></div>
    <div class="es-lsts">${[['sale','매매',LS.sale?won(LS.sale.price):''],['jeon','전세',LS.jeon?won(LS.jeon.dep):''],['wol','월세',LS.wol?`${won(LS.wol.dep)} / ${won(LS.wol.mon)}`:'']].map(([k,n,v])=>`<div class="${v?'on':''}"><span>${n}</span><b>${v||'없음'}</b></div>`).join('')}</div>
    ${!mine&&!(es().home&&es().home.id===id)?`<div class="es-act es-act2"><button type="button" class="es-b" data-eshome="jeon"${LS.jeon?'':' disabled'}>${LS.jeon?(hasHome()?'전세로 이사':'전세로 살기'):'전세 매물 없음'}</button><button type="button" class="es-b" data-eshome="wol"${LS.wol?'':' disabled'}>${LS.wol?(hasHome()?'월세로 이사':'월세로 살기'):'월세 매물 없음'}</button></div>`:es().home&&es().home.id===id?`<div class="es-mine">${pxi('esKey')}<span>지금 사는 집 · ${es().home.kind==='jeon'?'전세':'월세'}</span></div>`:''}
    <div class="es-act"><button type="button" class="es-b es-b-go" data-esbuy2${LS.sale||mine?'':' disabled'}>${LS.sale||mine?'사기':'매매 매물 없음'}</button>${mine&&mine.sl?`<button type="button" class="es-b" data-esslx="${esc(okey)}">매물 내리기</button>`:`<button type="button" class="es-b" data-essell${mine?'':' disabled'}>팔기</button>`}</div>
  </div>`)}

/* ── 사기 ── */
let BUY=null;
function buyOpen(){const {gu,id}=DET;const dl=DET.deal&&DET.deal.kind==='sale'&&DET.deal.exp>Date.now()?DET.deal:null;const LS0=listings(gu,id,DET.area);if(!dl&&!LS0.sale){toast('지금은 매매 매물이 없어요');return}const p=findP(gu,id),det=(D.d[gu]||{})[id];const t=lastOf(det,DET.area);{const J0=Math.round(jeonOf(det,t[1],p));const pr=dl?dl.price:LS0.sale.price;var dep0=J0,depEst=0;if(!J0){const r=jRatio(gu,p.type);dep0=Math.round(pr*r/1e6)*1e6;depEst=Math.round(r*100)}dep0=Math.min(dep0,Math.round(pr*.9))}
  BUY={gu,id,depEst,deal:dl?dl.id:null,lkey:dl?null:LS0.sale.key,area:dl?dl.area:t[1],price:dl?dl.price:LS0.sale.price,dep0,loan:es().buyLoan!=null?Math.min(90,es().buyLoan):50,mode:Object.values(es().own).some(o=>o.mode==='live')?'rent':'live',type:p.type,name:p.name||TY[p.type][0],dong:p.dong};buyPaint()}
function buyCalc(B){const dep=B.mode==='gap'?B.dep0:0;const loan=Math.max(0,Math.min(Math.round(B.price*B.loan/100),Math.round(B.price*.9-dep)));const tax=Math.round(B.price*TAX[B.type]);return {dep,loan,tax,need:B.price-loan-dep+tax}}
/* 전세 시세가 없는 집: 그 구 · 그 종류의 평균 전세가율(전세 평당가 ÷ 매매 평당가, 최근 3달)로 잡아요 */
function jRatio(gu,type){const g=D.sum&&D.sum.gu[gu];const av=a=>a&&a.length?a.slice(-3).reduce((x,y)=>x+y[1],0)/Math.min(3,a.length):0;
  const r=g?av((g.j||{})[type])/(av((g.s||{})[type])||1):0;return r>.2&&r<.95?r:({apt:.55,rh:.7,of:.75}[type]||.6)}
const backDep=mode=>mode==='live'&&!liveOwn()&&es().home?(es().home.dep||0):0;   /* 입주하면 지금 사는 전월세 보증금을 돌려받아 같이 써요 */
function buyPaint(){const B=BUY;if(B.mode==='gap'&&!B.dep0)B.mode='rent';const {dep,loan,tax,need}=buyCalc(B),c=cash()+backDep(B.mode),cash0=cash();
  /* 한눈에: 대출 비율 × (그냥 사기 · 갭투자) 마다 필요한 현금과 모자라는 돈 */
  const modes=[[B.mode==='gap'?'live':B.mode,'그냥 사기'],...(B.dep0?[['gap','갭투자']]:[])];
  const gcs=`grid-template-columns:44px repeat(${modes.length},1fr)`;const mx=`<div class="es-bmx"><div class="es-bmx-r es-bmx-h" style="${gcs}"><span>대출</span>${modes.map(m=>`<span>${m[1]}</span>`).join('')}</div>${LOANS.map(l=>`<div class="es-bmx-r" style="${gcs}"><span>${l}%</span>${modes.map(([m])=>{const o=buyCalc({...B,loan:l,mode:m});const av=cash0+backDep(m);const sh=o.need-av;const on=B.loan===l&&(B.mode===m||(m!=='gap'&&B.mode!=='gap'));return `<button type="button" class="es-bmx-c${on?' on':''}${sh>0?' no':''}" data-esbpick="${l}|${m}"><b>${won(o.need)}</b><em>${sh>0?`${won(sh)} 모자라요`:'살 수 있어요'}</em></button>`}).join('')}</div>`).join('')}</div>`;
  ovShow('esBuyOv',`<div class="es-pop es-buypop" role="dialog" aria-label="거래하기"><div class="es-dh">${ico(B.type)}<div class="es-dn"><b>${esc(B.name)}</b><em>${esc(B.dong)} · ${py(B.area)}평</em></div><button type="button" class="es-x" data-esclose aria-label="닫기">✕</button></div>
    <div class="es-big"><b>${won(B.price)}</b></div>
    <div class="es-kv"><span>대출 비율</span><div class="es-loans">${LOANS.map(l=>`<button type="button" class="es-chip sm${B.loan===l?' on':''}" data-esloan="${l}">${l}%</button>`).join('')}</div></div>
    <div class="es-kvs"><div><span>대출 금액</span><b>${won(loan)}</b></div><div><span>매주 이자</span><b>${won(loan*LOAN_RATE/52)}</b></div>${dep?`<div><span>전세 보증금</span><b>${won(dep)}</b></div>`:''}<div><span>취득세</span><b>${won(tax)}</b></div><div><span>내 돈으로 낼 금액</span><b>${won(need)}</b></div><div><span>${backDep(B.mode)?'쓸 수 있는 돈 (보증금 포함)':'보유 현금'}</span><b>${won(c)}</b></div>${c<need?`<div class="es-kv-w"><span>모자라는 돈</span><b style="color:#C2410C">${won(need-c)}</b></div>`:`<div class="es-kv-w"><span>사고 남는 돈</span><b style="color:#15803D">${won(c-need)}</b></div>`}</div>
    <div class="es-lh"><b>한눈에 비교 · 필요한 현금</b></div>${mx}
    <div class="es-kv"><span>사고 나서</span><div class="es-loans">${[['live','입주하기'],['rent','월세 내놓기'],['gap','전세 끼고(갭투자)']].map(([k,n])=>`<button type="button" class="es-chip sm${B.mode===k?' on':''}" data-esbmode="${k}"${k==='gap'&&!B.dep0?' disabled':''}>${n}</button>`).join('')}</div></div>
    ${B.mode==='gap'?`<p class="es-note">세입자 전세 보증금 ${won(dep)}만큼 덜 내요 · 팔 때 돌려줘요 · 월세는 없어요${B.depEst?` · 이 집은 전세 거래가 없어서 ${GU[B.gu]} 평균 전세가율 ${B.depEst}%로 잡았어요`:''}</p>`:''}
    <button type="button" class="es-b es-b-go es-b-full" data-esdobuy${c<need?' disabled':''}>${c<need?'현금이 모자라요':'구매'}</button></div>`)}
function doBuy(){const B=BUY;if(!B)return;if(typeof VISIT!=='undefined'&&VISIT){toast('내 홈피에서 살 수 있어요');return}
  const {dep,loan,need}=buyCalc(B);
  if(cash()+backDep(B.mode)<need){toast('현금이 모자라요');return}if(backDep(B.mode))homeLeave();
  if(!coSpend(need,`부동산 구매 · ${B.name}`)){toast('현금이 모자라요');return}
  const s=es();const key=`${B.id}|${Math.round(B.area)}`;if(B.mode==='live'){for(const o of Object.values(s.own))if(o.mode==='live')o.mode='vac';homeLeave()}
  if(B.deal){const b=brDay();const dx=b.deals.find(x=>x.id===B.deal);if(dx&&dx.lkey)s.used[dx.lkey]=1;b.deals=b.deals.filter(x=>x.id!==B.deal)}if(B.lkey)s.used[B.lkey]=1;
  s.own[key]={key,id:B.id,gu:B.gu,type:B.type,name:B.name,dong:B.dong,area:B.area,buy:B.price,loan,dep,mode:B.mode,t:Date.now()};if(B.mode==='rent')lsStart(s.own[key],'wol');s.buyLoan=B.loan;esSaveNow();
  ovHide('esBuyOv');ovHide('esDet');try{playSfx('success')}catch(e){}doneShow('계약 완료');esPaint();try{window.stPaint&&0}catch(e){}}
/* ── 대출 관리 (갚기 · 더 빌리기) ── */
let LOANK=null;
const loanMax=o=>{const v=ownVal(o);return Math.max(0,Math.round(Math.min(v*LTV-(o.loan||0),v*.9-(o.loan||0)-(o.dep||0))))};
function loanPaint(){const o=es().own[LOANK];if(!o){ovHide('esLoanOv');return}const L=o.loan||0,mx=loanMax(o),c=cash();
  const amts=[1e7,1e8];
  ovShow('esLoanOv',`<div class="es-pop es-buypop" role="dialog" aria-label="대출"><div class="es-dh">${ico(o.type)}<div class="es-dn"><b>${esc(o.name)}</b><em>대출 · 연 ${(LOAN_RATE*100).toFixed(1)}%</em></div><button type="button" class="es-x" data-esclose aria-label="닫기">✕</button></div>
    <div class="es-kvs"><div><span>대출 잔액</span><b>${won(L)}</b></div><div><span>매주 이자</span><b>${won(L*LOAN_RATE/52)}</b></div><div><span>더 빌릴 수 있는 돈</span><b>${won(mx)}</b></div><div><span>보유 현금</span><b>${won(c)}</b></div></div>
    <div class="es-kv"><span>갚기</span><div class="es-loans">${amts.map(a=>`<button type="button" class="es-chip sm" data-esloanamt="-${a}"${!L||c<Math.min(a,L)?' disabled':''}>${won(a)}</button>`).join('')}<button type="button" class="es-chip sm" data-esloanamt="-all"${!L||c<L?' disabled':''}>전부</button></div></div>
    <div class="es-kv"><span>더 빌리기</span><div class="es-loans">${amts.map(a=>`<button type="button" class="es-chip sm" data-esloanamt="${a}"${mx<a?' disabled':''}>${won(a)}</button>`).join('')}<button type="button" class="es-chip sm" data-esloanamt="max"${mx<1?' disabled':''}>최대</button></div></div>
    <p class="es-note">시세의 90%(LTV)까지 빌릴 수 있어요 · 이자는 매주 월요일에 나가요</p></div>`)}
function loanDo(v){const s=es(),o=s.own[LOANK];if(!o)return;const L=o.loan||0;
  if(v==='-all'||+v<0){const a=v==='-all'?L:Math.min(L,-+v);if(!a)return;if(!coSpend(a,`대출 상환 · ${o.name}`)){toast('현금이 모자라요');return}o.loan=L-a}
  else{const mx=loanMax(o);const a=v==='max'?mx:Math.min(mx,+v);if(a<1)return;try{coEarn(null,a,`대출 · ${o.name}`)}catch(e){}o.loan=L+a}
  esSaveNow();try{playSfx('success')}catch(e){}loanPaint();if(DET)detPaint();esPaint()}
function doneShow(t){ovShow('esDoneOv',`<div class="es-pop es-done">${pxc('esKeyBig')}<b>${t}</b><button type="button" class="es-b es-b-go es-b-full" data-esclose>확인</button></div>`)}

/* ── 공인중개사무소: 집 내놓기(매매 · 월세 · 전세) ──
 *  매매는 호가를 정해서 내놓고, 같은 단지 · 같은 평형이 그 값 이상으로 실제로 거래돼야(국토부 실거래 새로 올라오면) 팔려요 */
const trKey=t=>`${t[0]}|${t[2]}|${t[3]}`;
const dayAgo=n=>{const d=new Date(Date.now()-n*864e5);return +(d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate()))};
let SLO=null;   // {key,pct}
function slOpen(key){const o=es().own[key];if(!o)return;Promise.all([loadD(o.gu),loadG(o.gu)]).then(()=>{SLO={key,pct:0};slPaint()})}
function slCalc(o,pct){const v=ownVal(o);const ask=Math.round(v*(1+pct/100)/1e5)*1e5;return {v,ask,get:ask-(o.loan||0)-(o.dep||0)}}
function slPaint(){const o=es().own[SLO.key];if(!o){ovHide('esBuyOv');return}const {v,ask,get}=slCalc(o,SLO.pct),c=cash();const bad=get<0&&c<-get;
  ovShow('esBuyOv',`<div class="es-pop es-buypop" role="dialog" aria-label="집 내놓기"><div class="es-dh">${ico(o.type)}<div class="es-dn"><b>${esc(o.name)}</b><em>${esc(o.dong)} · ${py(o.area)}평</em></div><button type="button" class="es-x" data-esclose aria-label="닫기">✕</button></div>
    <div class="es-big"><b>${won(ask)}</b></div>
    <div class="es-kv"><span>호가</span><div class="es-loans">${[-5,0,5,10].map(x=>`<button type="button" class="es-chip sm${SLO.pct===x?' on':''}" data-esslp="${x}">${x?(x>0?'+':'')+x+'%':'시세'}</button>`).join('')}</div></div>
    <div class="es-kvs"><div><span>최근 실거래</span><b>${won(v)}</b></div><div><span>산 가격</span><b>${won(o.buy)}</b></div><div><span>대출 갚기</span><b>${won(o.loan||0)}</b></div>${o.dep?`<div><span>보증금 돌려주기</span><b>${won(o.dep)}</b></div>`:''}<div class="es-kv-w"><span>팔리면 받는 돈</span><b class="${get<0?'dn':''}">${won(get)}</b></div></div>
    <p class="es-note">같은 단지 · 같은 평형이 이 값 이상으로 실제로 거래되면 팔려요 · 실거래는 하루 한 번 새로 들어와요</p>
    <button type="button" class="es-b es-b-go es-b-full" data-esslgo${bad?' disabled':''}>${bad?'대출 갚을 현금이 모자라요':'매물 올리기'}</button></div>`)}
function slGo(){const s=es(),o=s.own[SLO.key];if(!o)return;const det=(D.d[o.gu]||{})[o.id];const {ask}=slCalc(o,SLO.pct);const cut=dayAgo(400);
  const seen=(det&&det.tr||[]).filter(t=>Math.abs(t[1]-o.area)<3&&t[0]>=cut).map(trKey);
  o.sl={ask,t:Date.now(),cut,seen};o.ls=null;esSaveNow();ovHide('esBuyOv');try{playSfx('success')}catch(e){}toast('매물을 올렸어요 · 실제로 그 값에 거래되면 팔려요');if(DET)detPaint();esPaint()}
async function slCheck(){if(typeof VISIT!=='undefined'&&VISIT)return;const s=es();const L=Object.values(s.own).filter(o=>o.sl);if(!L.length)return;
  await Promise.all([...new Set(L.map(o=>o.gu))].map(loadD));let ev=null;
  for(const o of L){const det=(D.d[o.gu]||{})[o.id];if(!det||!det.tr)continue;const seen=new Set(o.sl.seen||[]);
    const hit=det.tr.find(t=>Math.abs(t[1]-o.area)<3&&t[0]>=o.sl.cut&&!seen.has(trKey(t))&&t[3]*1e4>=o.sl.ask);if(!hit)continue;
    const get=Math.round(o.sl.ask-(o.loan||0)-(o.dep||0));
    if(get>=0){try{coEarn(null,get,`부동산 매도 · ${o.name}`)}catch(e){}}else if(!coSpend(-get,`부동산 매도(대출 상환) · ${o.name}`))continue;
    delete s.own[o.key];ev={k:'sold',o,amt:get,ask:o.sl.ask}}
  if(ev)setTimeout(homeEnsure,4000);
  if(ev){esSaveNow();try{playSfx('success')}catch(e){}npcPop(ev);if(DET)ovHide('esDet');esPaint()}}
/* ── 공인중개사무소 & 냉털은행 ──
 *  · 세입자 NPC 가 몇 분마다 사무실에 와서 기다려요(최대 4명 · 40분 있다가 가요)
 *  · 내 빈 집의 전세 · 월세 시세와 세입자 희망 조건이 맞으면 계약 → 보증금 바로 받고, 월세는 매주 월요일에
 *  · 하루 계약은 5건까지 · 은행은 대출 한도 · 이자 조회 창구(고정 화면) */
/* NPC 그림: 사용자가 보낸 그림을 잘라서 씀(img/estate/) */
const TN_POOL=[['움','monthly','보증금 싼 월세 있나요?','t-um'],['학생 세입자','jeonse','학교 근처 전세 계약 하러 왔어요!','t-student'],['직장인 세입자','jeonse','갭투자 전세 세입자로 들어갈게요','t-worker'],['신혼부부','jeonse','둘이 살 전세 찾아요','t-couple'],['학생 세입자','monthly','월세 싼 곳 있나요?','t-student'],['직장인 세입자','monthly','회사 근처 월세 구해요','t-worker']];
const NPC_IMG={'움':'t-um','학생 세입자':'t-student','직장인 세입자':'t-worker','신혼부부':'t-couple'};
const npcImg=(k,cls)=>`<img class="es-npcimg ${cls||''}" src="img/estate/${k}.png?v=1" alt="" draggable="false">`;
const tImg=t=>npcImg(t.img||NPC_IMG[t.name]||'t-um',(t.img||NPC_IMG[t.name])==='t-couple'?'wide':'');
const MC_MAX=5;
const avCfg=()=>{try{return AVATAR.random()}catch(e){return {}}};
const avHTML=(o,cls)=>window.AVATAR?`<canvas class="ava ava-c ${cls||''}" width="${AVATAR.DW}" height="${AVATAR.DH}" data-o='${esc(JSON.stringify(o||{}))}'></canvas>`:'';
const r100=w=>Math.round(w/1e6)*1e6;
function brDay(){const b=es().br,k=dKey();if(b.day!==k){b.day=k;b.mc=0}if(!b.agent)b.agent=avCfg();if(!b.bank)b.bank=avCfg();return b}
const vacs=()=>Object.values(es().own).filter(o=>o.mode==='vac'&&!o.sl);
function jW(o){return Math.round(jeonOf((D.d[o.gu]||{})[o.id],o.area,findP(o.gu,o.id)))}
function rW(o){return Math.round(rentOf((D.d[o.gu]||{})[o.id],o.area,ownVal(o)/1e4))}
function brSpawn(want,home,quiet){const b=brDay();b.ten=b.ten.filter(t=>t.exp>Date.now());if(b.ten.length>=4)b.ten.shift();
  const pool=TN_POOL.filter(x=>!want||x[1]===want);const [name,demand,speech,img]=pool[Math.floor(Math.random()*pool.length)];
  const t={id:'t'+Date.now().toString(36)+Math.floor(Math.random()*99),name,demand,speech,img,status:'waiting',exp:Date.now()+40*60e3};
  const tgt=home||(Math.random()<.6?vacs()[Math.floor(Math.random()*vacs().length)]:null);
  if(demand==='jeonse'){const J=tgt?jW(tgt):0;t.dep=J?r100(J*(.97+Math.random()*.18)):r100((1+Math.random()*5)*1e8)}
  else{const M=tgt?rW(tgt):0;t.mon=M?Math.round(M*(.97+Math.random()*.25)/1e4)*1e4:Math.round((40+Math.random()*110))*1e4;t.dep=r100(Math.max(5e6,t.mon*12*(.8+Math.random()*.6)))}
  if(tgt)t.for=tgt.key;b.ten.push(t);esSaveNow();
  {if(typeof TAB==='undefined'||TAB==='estate')toast('새로운 세입자가 방문했어요 · 상담 대기 1명 추가')}
  if(es().view==='agent')esPaint()}
function fits(t,o){if(!o||o.mode!=='vac'||o.sl)return false;if(t.demand==='jeonse'){const J=jW(o);return J>0&&t.dep>=J*.95}const M=rW(o);return M>0&&t.mon>=M*.95}
function pairs(){const b=brDay(),out=[];for(const t of b.ten)for(const o of vacs())if(fits(t,o))out.push([t,o]);return out}
/* ── 꿀매물: 가끔 중개사무소에 급매(실거래보다 5~12% 싸게) · 싼 전세가 나와요 · 30분 뒤 사라져요 ── */
/* v479 꿀매물: 오늘 실제로 나온 매물(매매 · 전세) 중에서 골라 5~12% 싸게 · 한 번에 2~3개 · 최대 6개 */
async function dealSpawn(n){const s=es(),b=brDay();const gu=s.gu;await Promise.all([loadG(gu),loadD(gu)]);
  const have=new Set(b.deals.map(x=>x.pid+'|'+x.kind));const C=[];
  for(const p of (D.g[gu]||[])){if(p.type==='sg')continue;const det=(D.d[gu]||{})[p.id];if(!det)continue;const last=lastOf(det,p.area);if(!last)continue;const L=listings(gu,p.id,last[1]);
    if(L.sale&&!have.has(p.id+'|sale'))C.push({p,area:last[1],kind:'sale',base:L.sale.price,lkey:L.sale.key});
    if(L.jeon&&!have.has(p.id+'|jeon'))C.push({p,area:last[1],kind:'jeon',base:L.jeon.dep,lkey:L.jeon.key})}
  if(!C.length)return;n=Math.max(1,Math.min(n||(2+Math.floor(Math.random()*2)),6-b.deals.length));const names=[];
  for(let i=0;i<n&&C.length;i++){const k=Math.floor(Math.random()*C.length);const c=C.splice(k,1)[0];const off=.05+Math.random()*.07;
    b.deals.push({id:'d'+Date.now().toString(36)+i,gu,pid:c.p.id,name:c.p.name||TY[c.p.type][0],type:c.p.type,dong:c.p.dong,area:c.area,kind:c.kind,price:Math.round(c.base*(1-off)/1e6)*1e6,base:c.base,lkey:c.lkey,off:Math.round(off*100),exp:Date.now()+(30+Math.random()*30)*60e3});names.push(c.p.name||TY[c.p.type][0])}
  b.deals=b.deals.slice(-6);esSaveNow();
  if(names.length&&(typeof TAB==='undefined'||TAB==='estate'))toast(`공인중개사에 꿀매물 ${names.length}개가 나왔어요 · ${names[0]}${names.length>1?' 외':''}`);if(es().view==='agent')esPaint()}
function brTick(){if(typeof VISIT!=='undefined'&&VISIT)return;const s=es();{const b=brDay();const n0=b.deals.length;b.deals=b.deals.filter(x=>x.exp>Date.now());if(b.deals.length!==n0)esSaveNow();if(Date.now()>=b.dnext){b.dnext=Date.now()+(5+Math.random()*7)*60e3;esSaveNow();if(b.deals.length<6)dealSpawn(b.deals.length?0:3)}}
  if(!Object.keys(s.own).length)return;const b=brDay();const n0=b.ten.length;b.ten=b.ten.filter(t=>t.exp>Date.now());
  if(Date.now()>=b.next){b.next=Date.now()+(3+Math.random()*5)*60e3;if(b.ten.length<4){Promise.all([...new Set(Object.values(s.own).map(o=>o.gu))].map(loadD)).then(()=>brSpawn(null,null))}else esSaveNow()}
  else if(b.ten.length!==n0){esSaveNow();if(es().view==='agent')esPaint()}}
setInterval(()=>{try{brTick()}catch(e){}},20000);
/* 앱을 열면 가진 집 시세를 한 번 불러와 기억해요(보유자산이 왔다갔다 하지 않게) */
setTimeout(()=>{try{if(big())return;const gs=[...new Set(Object.values(es().own).map(o=>o.gu))];if(!gs.length)return;Promise.all(gs.map(loadD)).then(()=>{Object.values(es().own).forEach(ownVal);esSaveNow()})}catch(e){}},4000);
function brStart(tid,key){const b=brDay(),s=es();const t=b.ten.find(x=>x.id===tid),o=s.own[key];if(!t||!o)return;if(b.mc>=MC_MAX){toast(`오늘 계약은 ${MC_MAX}건까지예요`);return}if(!fits(t,o)){toast('조건이 안 맞아요');return}ovHide('esTenOv');
  const jd=t.demand==='jeonse';ctStart({role:'landlord',kind:jd?'jeon':'wol',tname:t.name,addr:`${GU[o.gu]} ${o.dong} ${o.name}`,dep:jd?Math.min(t.dep,jW(o)):t.dep,mon:jd?0:Math.min(t.mon,rW(o)),val:ownVal(o),mort:o.loan||0},()=>brMatch(tid,key))}
function brMatch(tid,key){const s=es(),b=brDay();const t=b.ten.find(x=>x.id===tid),o=s.own[key];if(!t||!o)return;
  if(b.mc>=MC_MAX){toast(`오늘 계약은 ${MC_MAX}건까지예요`);return}if(!fits(t,o)){toast('조건이 안 맞아요');return}
  let dep,amt;if(t.demand==='jeonse'){dep=Math.min(t.dep,jW(o),Math.max(0,Math.round(ownVal(o)*.9-(o.loan||0)-(o.dep||0))));if(dep<=0){toast('대출이 많아서 전세를 놓을 수 없어요');return}o.mode='gap';amt=dep}
  else{dep=t.dep;o.mode='rent';o.rentM=Math.min(t.mon,rW(o));amt=o.rentM*12/52}
  o.dep=(o.dep||0)+dep;o.ls=null;try{coEarn(null,dep,`${t.demand==='jeonse'?'전세':'월세'} 보증금 받음 · ${o.name}`)}catch(e){}
  b.ten=b.ten.filter(x=>x.id!==tid);b.mc++;esSaveNow();ovHide('esTenOv');try{playSfx('success')}catch(e){}
  npcPop({k:'tenant',o,amt:t.demand==='jeonse'?dep:amt,dep});esPaint()}
function tenWant(t){return t.demand==='jeonse'?`전세 ${won(t.dep)}`:`월세 ${won(t.mon)} · 보증금 ${won(t.dep)}`}
function tenOpen(focus){const b=brDay();const V=vacs();
  const tl=b.ten.map(t=>{const ok=V.filter(o=>fits(t,o));return `<li class="es-tn-row${focus===t.id?' on':''}"><span class="es-tn-av">${tImg(t)}</span><span class="es-nm"><b>${esc(t.name)} <i class="es-bdg ${t.demand}">${t.demand==='jeonse'?'전세':'월세'}</i></b><em>${tenWant(t)}</em></span>${ok.length?ok.slice(0,2).map(o=>`<button type="button" class="es-chip sm on" data-esmatch="${esc(t.id)}" data-eskey="${esc(o.key)}">${esc(o.name.slice(0,6))} 계약</button>`).join(''):'<span class="es-tn-no">맞는 집 없음</span>'}</li>`}).join('');
  const vl=V.map(o=>`<li class="es-tn-row">${ico(o.type)}<span class="es-nm"><b>${esc(o.name)}</b><em>전세 ${won(jW(o))} · 월세 ${won(rW(o))}</em></span>${o.ls?'<span class="es-tn-no">내놓는 중</span>':`<button type="button" class="es-chip sm" data-esls="wol" data-eslsk="${esc(o.key)}">월세</button><button type="button" class="es-chip sm" data-esls="jeon" data-eslsk="${esc(o.key)}">전세</button>`}</li>`).join('');
  ovShow('esTenOv',`<div class="es-pop es-buypop es-tenpop" role="dialog" aria-label="매물·세입자 조회"><div class="es-dh">${pxi('esAgent')}<div class="es-dn"><b>매물 · 세입자 조회</b><em>오늘 계약 ${b.mc} / ${MC_MAX}</em></div><button type="button" class="es-x" data-esclose aria-label="닫기">✕</button></div>
    <div class="es-lh"><b>대기 세입자 ${b.ten.length}</b></div><ul class="es-ag">${tl||'<li class="es-tn-no es-tn-empty">지금은 기다리는 세입자가 없어요</li>'}</ul>
    <div class="es-lh"><b>내 빈 집 ${V.length}</b></div><ul class="es-ag">${vl||'<li class="es-tn-no es-tn-empty">빈 집이 없어요</li>'}</ul>
    <button type="button" class="es-b es-b-full" data-esview="map">새 매물 찾기</button></div>`)}
function meHTML(){const img=(typeof MYAVA==='object'&&MYAVA&&MYAVA.img)||'img/default-char.png';const nk=String(typeof NICK!=='undefined'&&NICK||'나').slice(0,8);return `<span class="es-me"><span class="es-tn-nm">${esc(nk)}</span><img class="es-npcimg" src="${esc(img)}" alt="" draggable="false"></span>`}
function subHTML(){const sb=es().sub;return `<div class="es-sub" role="tablist">${[['broker','esAgent','공인중개사'],['bank','esBank','냉털은행']].map(([k,ic,n])=>`<button type="button" role="tab" aria-selected="${sb===k}" class="${sb===k?'on':''}" data-essub="${k}">${pxi(ic)}<span>${n}</span></button>`).join('')}</div>`}
function brokerHTML(){const b=brDay();const own=Object.values(es().own);const V=vacs(),P=pairs();
  const T4=b.ten.slice(-4);const slots=T4.map((t,i)=>`<button type="button" class="es-tn es-tn-${i}" data-esten="${esc(t.id)}" aria-label="${esc(t.name)}">${i===T4.length-1?`<span class="es-tn-say">${esc(t.speech)}</span>`:''}<span class="es-tn-nm">${esc(t.name)}</span>${tImg(t)}</button>`).join('');
  const mp=es().mePos||{x:40,y:86};
  const hot=[['agent',25.8,55,'중개사'],['bank',40.8,50,'은행원'],['c:duck',54,56,''],['c:board',64.6,50,''],['c:couple',67.5,72,'']].map(([k,x,y,n])=>`<button type="button" class="es-hot" data-esnpc="${k}" style="left:${x}%;top:${y}%" aria-label="${n||'손님'}">${n?`<i>${n}</i>`:''}</button>`).join('');
  const me=`<span class="es-me es-me-mv${mp.f?' flip':''}" style="left:${mp.x}%;top:${mp.y}%"><span class="es-tn-nm">${esc(String(typeof NICK!=='undefined'&&NICK||'나').slice(0,8))}</span><img class="es-npcimg" src="${esc((typeof MYAVA==='object'&&MYAVA&&MYAVA.img)||'img/default-char.png')}" alt="" draggable="false"></span>`;
  const room=`<div class="es-room es-room-br" data-esroom aria-label="냉털 공인중개사무소 · 바닥을 누르면 걸어가요">${hot}${slots}${me}</div>`;
  const card=`<div class="es-bcard"><div class="es-bstats"><div><span>대기 세입자</span><b>${b.ten.length}명</b></div><div><span>오늘 계약</span><b>${b.mc} / ${MC_MAX}</b></div><div><span>누적 임대 수입</span><b>${won(b.income)}</b></div><div><span>빈 집</span><b>${V.length}채</b></div></div>
    <div class="wk-btns es-bbtns"><button type="button" class="wk-b1" data-esmatchbest${P.length&&b.mc<MC_MAX?'':' disabled'}>${P.length?`세입자 계약 체결 · ${P.length}`:'세입자 계약 체결'}</button><button type="button" class="wk-b2" data-estenopen>매물 · 세입자 조회</button></div></div>`;
  const sl=own.filter(o=>o.sl),ls=own.filter(o=>o.ls&&!o.sl),rest=own.filter(o=>!o.sl&&!o.ls);
  const row=(o,right)=>`<li class="es-ag-row">${ico(o.type)}<span class="es-nm"><b>${esc(o.name)}</b><em>${esc(o.dong)} · ${py(o.area)}평</em></span>${right}</li>`;
  const sec=(t,html)=>`<div class="es-lh"><b>${t}</b></div><ul class="es-ag">${html}</ul>`;
  let h='';
  if(sl.length)h+=sec('팔려고 내놓은 집',sl.map(o=>row(o,`<span class="es-agv"><b>${won(o.sl.ask)}</b><em>실거래 기다리는 중</em></span><button type="button" class="es-chip sm" data-esslx="${esc(o.key)}">내리기</button>`)).join(''));
  if(ls.length)h+=sec('세입자 구하는 중',ls.map(o=>row(o,`<span class="es-agv"><b>${o.ls.k==='jeon'?'전세':'월세'}</b><em>${o.ls.vis?'세입자 왔어요':'곧 와요'}</em></span><button type="button" class="es-chip sm" data-eslsx="${esc(o.key)}">내리기</button>`)).join(''));
  if(rest.length)h+=sec('내 집',rest.map(o=>row(o,`<span class="es-agv"><b>${won(ownVal(o))}</b><em>${modeNm(o)}</em></span><button type="button" class="es-chip sm" data-essl="${esc(o.key)}">팔기</button>${o.mode==='vac'?`<button type="button" class="es-chip sm" data-esls="wol" data-eslsk="${esc(o.key)}">월세</button><button type="button" class="es-chip sm" data-esls="jeon" data-eslsk="${esc(o.key)}">전세</button>`:''}`)).join(''));
  if(!own.length)h=`<p class="es-empty sm">${pxi('esKey')}<span>집을 사면 여기서 내놓을 수 있어요</span></p>`;
  const need=[...new Set(b.deals.filter(x=>!x.name&&!D.g[x.gu]).map(x=>x.gu))];if(need.length&&!brokerHTML._ld){brokerHTML._ld=1;Promise.all(need.map(loadG)).then(()=>{brokerHTML._ld=0;if(es().view==='agent')esPaint()},()=>{brokerHTML._ld=0})}
  const dl=b.deals.map(x=>{const p=findP(x.gu,x.pid);const ty=x.type||(p&&p.type)||'apt',nm=x.name||(p&&(p.name||TY[p.type][0]))||TY[ty][0],dg=x.dong||(p&&p.dong)||'';return `<li class="es-ag-row">${ico(ty)}<span class="es-nm"><b>${esc(nm)}</b><em>${GU[x.gu]} ${esc(dg)} · ${py(x.area)}평</em></span><span class="es-agv"><b>${x.kind==='jeon'?'전세':'매매'} ${won(x.price)}</b><em><i class="es-bd-r">−${x.off}%</i> ${Math.max(1,Math.round((x.exp-Date.now())/60e3))}분 남음</em></span><button type="button" class="es-chip sm on" data-esdeal="${esc(x.id)}">보기</button></li>`}).join('');
  return room+card+`<div class="es-lh"><b>${pxi('esHouse')}꿀매물</b></div>${dl?`<ul class="es-ag">${dl}</ul>`:'<p class="es-empty sm">오늘 나온 매물 중 급매가 몇 분마다 올라와요</p>'}<div class="es-mylist">${h}</div>`}
const nextMon=()=>{const d=new Date();d.setDate(d.getDate()+((8-d.getDay())%7||7));return `${d.getMonth()+1}.${d.getDate()} (월)`};
function bankHTML(){const b=brDay(),S=esSumAll();const own=Object.values(es().own),hm=es().home;const lim=Math.round(S.val*LTV),left=Math.max(0,lim-S.loan),wi=Math.round(S.loan*LOAN_RATE/52);
  const cr=es().cred||0;const credit=Math.min(5e7+cr*1e6,Math.max(0,Math.round(((typeof stTotal==='function'?stTotal():cash())*.1+cr*1e6)/1e6)*1e6));
  const logs=((typeof CO==='object'&&CO.log)||[]).filter(l=>/대출 이자/.test(l[2]||'')).slice(0,3);
  const room=`<div class="es-room es-room-bank" aria-label="냉털은행">${meHTML()}</div>`;
  return room+`<div class="es-bcard"><div class="es-lh"><b>${pxi('esBank')}주택담보대출 · LTV 90%</b></div>
    <div class="es-bstats"><div><span>담보 평가액</span><b>${won(S.val)}</b></div><div><span>대출 한도</span><b>${won(lim)}</b></div><div><span>쓰는 중</span><b>${won(S.loan)}</b></div><div><span>남은 한도</span><b>${won(left)}</b></div></div>
    ${own.filter(o=>o.loan||loanMax(o)>0).length?`<ul class="es-ag es-bk-loans">${own.map(o=>`<li class="es-ag-row">${ico(o.type)}<span class="es-nm"><b>${esc(o.name)}</b><em>대출 ${won(o.loan||0)} · 더 빌릴 수 있는 돈 ${won(loanMax(o))}</em></span><button type="button" class="es-chip sm" data-esloanop="${esc(o.key)}">${o.loan?'상환 · 대출':'대출 신청'}</button></li>`).join('')}</ul>`:''}
    <div class="es-lh"><b>${pxi('esKey')}전세보증보험 가입 창구</b></div>
    ${hm&&hm.kind==='jeon'?`<div class="es-hugrow"><span>${esc(hm.name)} · 보증금 ${won(hm.dep)}</span>${hm.hug?'<i class="es-bd-g">가입됨 · 100% 보호</i>':`<button type="button" class="es-chip sm on" data-eshug>가입 · ${won(hugFee(hm.dep))}</button>`}</div>`:'<p class="es-empty sm">전세로 살 때 가입할 수 있어요 · 사기를 당해도 보증금을 100% 돌려받아요</p>'}
    <div class="es-lh"><b>${pxi('esKey')}신용대출 한도 조회</b></div><div class="es-bstats es-b2"><div><span>한도</span><b>${won(credit)}</b></div><div><span>금리</span><b>연 ${(LOAN_RATE*100+1.5-Math.min(1,cr/100)).toFixed(1)}%</b></div><div><span>신용 점수</span><b>${cr>0?'+':''}${cr}</b></div><div><span>예방 뱃지</span><b>${es().badge||0}개</b></div></div>
    <div class="es-lh"><b>${pxi('esBar')}이자 납부 현황</b></div><div class="es-bstats es-b2"><div><span>매주 이자 (연 ${(LOAN_RATE*100).toFixed(1)}%)</span><b>${won(wi)}</b></div><div><span>다음 납부일</span><b>${nextMon()}</b></div></div>
    ${logs.length?`<ul class="es-deals">${logs.map(l=>{const d=new Date(l[0]);return `<li><span>${d.getMonth()+1}.${d.getDate()}</span><span>${esc(String(l[2]).replace(/^대출 이자 · /,''))}</span><b class="dn">${won(l[1])}</b></li>`}).join('')}</ul>`:'<p class="es-empty sm">아직 낸 이자가 없어요</p>'}
    <p class="es-note">은행은 이자 납부와 담보대출 한도 조회 창구예요 · 대출은 집 상세의 「대출」에서</p></div>`}
function agentHTML(){brDay();return `<div class="ek-card es-agcard">${brokerHTML()}</div>`}
setInterval(()=>{try{if(Object.values(es().own).some(o=>o.sl))slCheck()}catch(e){}},60000);

/* ── 팔기 ── */
function sellOpen(){const {gu,id}=DET;const det=(D.d[gu]||{})[id];const t=lastOf(det,DET.area);const key=`${id}|${Math.round(t[1])}`;const o=es().own[key];if(!o)return;const v=ownVal(o),get=v-(o.loan||0)-(o.dep||0);
  ovShow('esBuyOv',`<div class="es-pop es-buypop" role="dialog" aria-label="팔기"><div class="es-dh">${ico(o.type)}<div class="es-dn"><b>${esc(o.name)}</b><em>${esc(o.dong)} · ${py(o.area)}평</em></div><button type="button" class="es-x" data-esclose aria-label="닫기">✕</button></div>
    <div class="es-kvs"><div><span>지금 시세</span><b>${won(v)}</b></div><div><span>산 가격</span><b>${won(o.buy)}</b></div><div><span>대출 갚기</span><b>${won(o.loan||0)}</b></div>${o.dep?`<div><span>보증금 돌려주기</span><b>${won(o.dep)}</b></div>`:''}<div><span>받는 돈</span><b class="${get<0?'dn':''}">${won(get)}</b></div></div>
    <button type="button" class="es-b es-b-go es-b-full" data-esdosell="${esc(key)}">팔기</button></div>`)}
function doSell(key){const s=es(),o=s.own[key];if(!o)return;const get=Math.round(ownVal(o)-(o.loan||0)-(o.dep||0));
  if(get>=0){try{coEarn(null,get,`부동산 매도 · ${o.name}`)}catch(e){}}else if(!coSpend(-get,`부동산 매도(대출 상환) · ${o.name}`)){toast('대출을 갚을 현금이 모자라요');return}
  delete s.own[key];esSaveNow();ovHide('esBuyOv');ovHide('esDet');try{playSfx('success')}catch(e){}doneShow('매도 완료');esPaint();setTimeout(homeEnsure,1500)}

/* ── 이벤트 ── */
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-esfo],[data-esfset],[data-esrgx],[data-esfreset],[data-esres],[data-esgeo],[data-esqx],[data-esview],[data-estype],[data-esid],[data-esbuy],[data-esbuy2],[data-essell],[data-esdobuy],[data-esdosell],[data-esloan],[data-esbmode],[data-esarea],[data-esdper],[data-esper],[data-esfav],[data-esclose],[data-esmore],[data-esmap],[data-esgoto],[data-esfix],[data-esmode],[data-espickx],[data-esgap],[data-esloanop],[data-esloanamt],[data-esjend],[data-esls],[data-eslsx],[data-essl],[data-esslp],[data-esslgo],[data-esslx],[data-essub],[data-esten],[data-estenopen],[data-esmatch],[data-esmatchbest],[data-eshome],[data-esct],[data-eshug],[data-esdeal],[data-esmove],[data-esmovein],[data-esmovemap],[data-esbpick],[data-esnpc],[data-esroom],[data-escust]');if(!t)return;
  const d=t.dataset;const tap=()=>{try{playSfx('tap')}catch(x){}};
  if(d.espickx!==undefined){MAP.pick=null;tap();esPaint();return}
  if(d.esfo){FOPEN=FOPEN===d.esfo?'':d.esfo;tap();esPaint();return}
  if(d.esfreset!==undefined){es().f=fNorm({});FOPEN='';SEL=null;LIST_N=40;esSave();tap();esPaint();return}
  if(d.esrgx){const f=es().f;f[d.esrgx]=d.esrgx==='wd'?`0-${WD.length-1}`:`0-${WM.length-1}`;SEL=null;LIST_N=40;esSave();tap();esPaint();return}
  if(d.esfset){const f=es().f,k=d.esfset,v=d.v;
    if(k==='types'){const i=f.types.indexOf(v);if(i>=0){if(f.types.length>1)f.types.splice(i,1)}else f.types.push(v)}else{f[k]=v;FOPEN=''}
    SEL=null;LIST_N=40;esSave();tap();esPaint();return}
  if(d.esqx!==undefined){const i=page().querySelector('[data-esq]');if(i){i.value='';i.focus()}runSearch('');return}
  if(d.esgeo){tap();const i=page().querySelector('[data-esq]');if(i)i.blur();page().querySelector('.es-sres').hidden=true;geoGo(d.esgeo);return}
  if(d.esres){tap();const i=page().querySelector('[data-esq]');if(i)i.blur();page().querySelector('.es-sres').hidden=true;
    const s=es();s.gu=d.esg;s.type=d.est;if(!s.f.types.includes(d.est))s.f.types.push(d.est);if(s.f.deal==='jeon')s.f.deal='sale';s.f.price=s.f.area=s.f.age='';SEL=d.esres;LIST_N=40;if(s.view!=='map')s.view='map';esSave();await loadG(d.esg);esPaint();
    const p=findP(d.esg,d.esres);const api=mapApi();if(p&&api&&s.view==='map'){MAP.pinsSig='';pushPins();api.focus(p.lng,p.lat)}else if(p)detOpen(d.esg,d.esres);return}
  if(d.esclose!==undefined){t.closest('.ov')?.classList.remove('on');if(t.closest('#esDet'))DET=null;return}
  if(d.esview){t.closest('.ov')?.classList.remove('on');es().view=d.esview;LIST_N=40;esSave();tap();esPaint();if(d.esview==='mine'||d.esview==='agent')Promise.all([...new Set(Object.values(es().own).map(o=>o.gu))].map(loadD)).then(()=>{if(d.esview==='agent'){const b=brDay();if(!b.deals.length&&b.dnext>Date.now()+3*60e3)b.dnext=Date.now();if(!b.ten.length&&Object.keys(es().own).length&&b.next<Date.now()+60e3)b.next=0;brTick()}(es().view==='mine'||es().view==='agent')&&esPaint()});if(d.esview==='mkt')loadSum().then(()=>es().view==='mkt'&&esPaint());return}
  if(d.estype){if(es().type!==d.estype){es().type=d.estype;SEL=null;LIST_N=40;esSave();tap();esPaint()}return}
  if(d.esmore!==undefined){LIST_N+=40;esPaint();return}
  if(d.esgoto){es().gu=d.esgoto;es().view='map';SEL=null;esSave();tap();await loadG(d.esgoto);esPaint();flyGu();return}
  if(d.esmap){const api=mapApi();if(!api)return;tap();if(d.esmap==='tilt')api.tilt();else if(d.esmap==='in'||d.esmap==='out')api.zoom(d.esmap==='in'?1:-1);else flyGu();return}
  if(d.esbuy){/* 지도 카드의 「사기」 */tap();await detOpen(d.esg,d.esbuy);if(DET)buyOpen();return}
  if(d.esid&&!t.closest('#esDet')){tap();if(t.closest('#esAgentOv'))ovHide('esAgentOv');if(es().view==='map'&&t.closest('.es-list')){SEL=d.esid;esPaint();const api=mapApi();if(api){const p=findP(d.esg,d.esid);if(p)api.focus(p.lng,p.lat)}}detOpen(d.esg,d.esid,d.esarea?+d.esarea:0);return}
  if(d.esarea&&t.closest('#esDet')){const a=+d.esarea;const det=(D.d[DET.gu]||{})[DET.id];const tr=det&&det.tr.filter(x=>py(x[1])===a);if(tr&&tr.length)DET.area=tr[tr.length-1][1];tap();detPaint();return}
  if(d.esdper){DET.per=d.esdper;tap();detPaint();return}
  if(d.esper){es().per=d.esper;esSave();tap();esPaint();return}
  if(d.esfav!==undefined){const k=DET.gu+':'+DET.id;const f=es().fav;const i=f.indexOf(k);if(i>=0)f.splice(i,1);else f.push(k);esSave();tap();detPaint();return}
  if(d.esbuy2!==undefined){tap();buyOpen();return}
  if(d.essell!==undefined){if(t.disabled)return;tap();const det=(D.d[DET.gu]||{})[DET.id];const lt=lastOf(det,DET.area);slOpen(`${DET.id}|${Math.round(lt[1])}`);return}
  if(d.essl){tap();slOpen(d.essl);return}
  if(d.eshome){if(t.disabled)return;tap();const {gu,id,area}=DET;const q=homeQuote(gu,id,area,d.eshome);if(!q){toast('이 집은 전월세 시세가 없어요');return}const back=(es().home&&es().home.dep)||0;if(cash()+back<q.dep){toast(`보증금 ${won(q.dep)}이 모자라요`);return}
    const kind=d.eshome;const dl=DET.deal&&DET.deal.kind==='jeon'&&kind==='jeon'&&DET.deal.exp>Date.now()?DET.deal:null;const LSx=listings(gu,id,area)[kind];if(!dl&&!LSx){toast(`지금은 ${kind==='jeon'?'전세':'월세'} 매물이 없어요`);return}if(dl)q.dep=dl.price;else{q.dep=LSx.dep;if(kind==='wol')q.mon=LSx.mon}ctStart({role:'tenant',kind,id,addr:`${GU[gu]} ${q.p.dong} ${q.p.name||TY[q.p.type][0]}`,dep:q.dep,mon:q.mon,val:q.val},res=>{if(CT&&CT.dep!==q.dep){/* 사기 제안은 더 비싼 보증금 */}const ok=homeRent(gu,id,area,kind,CT?CT.dep:q.dep,q.mon);if(!ok)return false;if(!dl&&LSx)es().used[LSx.key]=1;if(dl){const b=brDay();if(dl.lkey)es().used[dl.lkey]=1;b.deals=b.deals.filter(x=>x.id!==dl.id)}const h=es().home;if(res.hug)h.hug=1;esSaveNow();doneShow(kind==='jeon'?'전세 계약 완료':'월세 계약 완료');if(DET)detPaint();esPaint()});return}
  if(d.eshug!==undefined){const h=es().home;if(!h||h.kind!=='jeon'||h.hug)return;const f=hugFee(h.dep);if(!coSpend(f,'전세보증보험 가입')){toast('현금이 모자라요');return}h.hug=1;esSaveNow();try{playSfx('success')}catch(x){}toast('전세보증보험에 가입했어요 · 보증금 100% 보호');esPaint();return}
  if(d.esmove!==undefined){tap();Promise.all([...new Set(Object.values(es().own).map(o=>o.gu))].map(loadD)).then(moveOpen);return}
  if(d.esmovein){tap();if(moveIn(d.esmovein)){ovHide('esMoveOv');try{playSfx('success')}catch(x){}doneShow('이사 완료');esPaint()}return}
  if(d.esmovemap!==undefined){tap();ovHide('esMoveOv');es().view='map';esSave();esPaint();toast('단지를 눌러 전세 · 월세 매물을 찾아요');return}
  if(d.esdeal){ovHide('esMoveOv');tap();const x=brDay().deals.find(y=>y.id===d.esdeal);if(!x){toast('이미 나간 매물이에요');esPaint();return}await detOpen(x.gu,x.pid,x.area);if(DET)DET.deal=x;detPaint();return}
  if(d.essub){es().sub=d.essub;esSave();tap();esPaint();return}
  if(d.esten||d.estenopen!==undefined){tap();await Promise.all([...new Set(Object.values(es().own).map(o=>o.gu))].map(loadD));tenOpen(d.esten||'');return}
  if(d.esmatch){tap();brStart(d.esmatch,d.eskey);return}
  if(d.esmatchbest!==undefined){if(t.disabled)return;tap();const P=pairs();if(!P.length){toast('조건이 맞는 세입자가 없어요');return}brStart(P[0][0].id,P[0][1].key);return}
  if(d.esslp){SLO.pct=+d.esslp;tap();slPaint();return}
  if(d.esslgo!==undefined){if(t.disabled)return;slGo();return}
  if(d.esslx){const o=es().own[d.esslx];if(!o)return;o.sl=null;esSaveNow();tap();toast('매물을 내렸어요');if(DET)detPaint();esPaint();return}
  if(d.esloan){BUY.loan=+d.esloan;tap();buyPaint();return}
  if(d.esnpc){tap();await Promise.all([...new Set(Object.values(es().own).map(o=>o.gu)),es().gu].map(loadD));await loadSum();
    if(d.esnpc==='agent'){agentOpen();return}if(d.esnpc.startsWith('c:')){custOpen(d.esnpc.slice(2));return}
    if(d.esnpc==='bank'){ovHide('esLoanOv');bankOpen()}else{await Promise.all([...new Set(Object.values(es().own).map(o=>o.gu))].map(loadD));tenOpen('')}return}
  if(d.esroom!==undefined&&!e.target.closest('.es-tn')){const r=t.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
    /* 바닥 쪽만 걸을 수 있어요 */y=Math.max(58,Math.min(92,y));x=Math.max(4,Math.min(94,x));const s=es();const old=s.mePos||{x:40,y:86};s.mePos={x:+x.toFixed(1),y:+y.toFixed(1),f:x<old.x?1:0};esSave();
    const me=t.querySelector('.es-me-mv');if(me){me.classList.toggle('flip',!!s.mePos.f);me.classList.add('walk');me.style.left=s.mePos.x+'%';me.style.top=s.mePos.y+'%';clearTimeout(me._wt);me._wt=setTimeout(()=>me.classList.remove('walk'),900)}return}
  if(d.escust){tap();const k=d.escust,c=custGet(k),b=brDay();const tid='cu-'+k;b.ten=b.ten.filter(x=>x.id!==tid);b.ten.push({id:tid,name:c.name,demand:c.demand,speech:c.line,img:c.img,dep:c.dep,mon:c.mon,exp:Date.now()+30*60e3});ovHide('esCustOv');
    const o=es().own[d.eskey];ctStart({role:'landlord',kind:c.demand==='jeonse'?'jeon':'wol',tname:c.name,addr:`${GU[o.gu]} ${o.dong} ${o.name}`,dep:c.demand==='jeonse'?Math.min(c.dep,jW(o)):c.dep,mon:c.demand==='jeonse'?0:Math.min(c.mon,rW(o)),val:ownVal(o),mort:o.loan||0},()=>{brMatch(tid,d.eskey);c.done=1;esSaveNow()});return}
  if(d.esbpick){const [l,m]=d.esbpick.split('|');BUY.loan=+l;es().buyLoan=+l;BUY.mode=m;tap();buyPaint();return}
  if(d.esbmode){if(t.disabled)return;BUY.mode=d.esbmode;tap();buyPaint();return}
  if(d.esdobuy!==undefined){if(t.disabled)return;const B=BUY;ovHide('esBuyOv');ctStart({role:'buyer',kind:'sale',addr:`${GU[B.gu]} ${B.dong} ${B.name}`,price:B.price,val:B.price},()=>{doBuy()});return}
  if(d.esct!==undefined&&t.type!=='checkbox'){ctAct(d.esct);return}
  if(d.esdosell){doSell(d.esdosell);return}
  if(d.esls){const o=es().own[d.eslsk];if(!o)return;o.sl=null;lsStart(o,d.esls);esSaveNow();tap();toast(d.esls==='jeon'?'전세로 내놨어요 · 세입자가 곧 연락해요':'월세로 내놨어요 · 세입자가 곧 연락해요');detPaint();esPaint();return}
  if(d.eslsx){const o=es().own[d.eslsx];if(!o)return;o.ls=null;esSaveNow();tap();detPaint();esPaint();return}
  if(d.esloanop){LOANK=d.esloanop;tap();loanPaint();return}
  if(d.esloanamt){if(t.disabled)return;loanDo(d.esloanamt);return}
  if(d.esjend){const o=es().own[d.esjend];if(!o)return;if(!coSpend(o.dep||0,`전세 보증금 반환 · ${o.name}`)){toast('보증금 돌려줄 현금이 모자라요');return}o.dep=0;o.mode='vac';esSaveNow();try{playSfx('success')}catch(x){}toast('보증금을 돌려줬어요 · 빈 집이 됐어요');detPaint();esPaint();return}
  if(d.esfix){const o=es().own[d.esfix];if(!o)return;if(!coSpend(FIX_COST,`보일러 수리 · ${o.name}`)){toast('현금이 모자라요');return}o.broken=0;esSaveNow();t.closest('.ov')?.classList.remove('on');try{playSfx('success')}catch(x){}toast('수리했어요 · 다음 주부터 월세가 다시 들어와요');if(DET)detPaint();esPaint();return}
  if(d.esmode){const s=es(),o=s.own[d.esmode];if(!o)return;if(o.mode!=='live'){for(const x of Object.values(s.own))if(x.mode==='live')x.mode='vac';o.mode='live';o.ls=null;homeLeave()}else{if(!s.home){toast('살 집이 있어야 해요 · 먼저 다른 집에 들어가세요');return}o.mode='vac'}esSaveNow();tap();detPaint();esPaint();return}
},true);
let RG_T=0;
document.addEventListener('input',e=>{const t=e.target;if(!t.matches||!t.matches('[data-esrg]'))return;const f=es().f,key=t.dataset.esrg,S=key==='wd'?WD:WM;const w=t.closest('.es-rg-w');const [ia,ib]=[...w.querySelectorAll('input')];let a=+ia.value,b=+ib.value;if(a>b){if(t.dataset.end==='a'){a=b;ia.value=a}else{b=a;ib.value=b}}
  f[key]=a+'-'+b;w.style.setProperty('--a',a/(S.length-1)*100+'%');w.style.setProperty('--b',b/(S.length-1)*100+'%');const l=w.parentElement.querySelector('[data-esrgl]');if(l)l.textContent=rgFull(f[key],S)?'전체':rgLab(f[key],S);
  clearTimeout(RG_T);RG_T=setTimeout(()=>{SEL=null;LIST_N=40;esSave();const vm=page()?.querySelector('.es-vmap');if(vm)mapUpdate(vm);const fb=page()?.querySelector('[data-esfo=price]');if(fb){const tmp=document.createElement('div');tmp.innerHTML=fBarHTML();const nb=tmp.querySelector('[data-esfo=price]');if(nb){fb.className=nb.className;fb.innerHTML=nb.innerHTML}}},250)});
document.addEventListener('change',async e=>{const t=e.target;if(!t.closest||!(t.closest('#pgEstate')||t.closest('#esCtOv')))return;
  if(t.matches('[data-esgu]')){es().gu=t.value;SEL=null;MAP.pick=null;MAP.vis=null;LIST_N=40;esSave();esPaint();await loadG(t.value);esPaint();flyGu();return}
  if(t.matches('[data-esct]')&&CT){const v=t.dataset.esct;if(v==='clause'){CT.clause=t.checked;if(!t.checked)CT.chk[2]=0}else if(v==='hug')CT.hug=t.checked;else if(v.startsWith('chk:'))CT.chk[+v.slice(4)]=t.checked?1:0;ctPaint();return}
  if(t.matches('[data-esmg]')){es().mg=t.value;esSave();esPaint();return}
  if(t.matches('[data-essort]')){es().sort=t.value;esSave();esPaint()}});

/* ── 탭 열 때 ── */
async function esOpen(){if(big())return;const s=es();esPaint();await Promise.all([loadSum(),loadG(s.gu)]);esPaint();if(MAP.ready)flyGu();esSettle();lsCheck();slCheck();setTimeout(homeEnsure,1200)}
{const _g=go;go=function(t){const r=_g.apply(this,arguments);try{if(t==='estate')esOpen()}catch(e){}return r}}
/* 「곧 개봉」 표시 없애기 */
const fb=document.querySelector('#tabbar [data-go=estate]');if(fb)fb.setAttribute('aria-label','부동산');
setTimeout(()=>{try{if(Object.keys(es().own).length)esSettle()}catch(e){}},4000);
if(typeof TAB!=='undefined'&&TAB==='estate')setTimeout(esOpen,0);
window.esPaint=esPaint;
document.addEventListener('pointerdown',e=>{if(FOPEN&&!(e.target.closest&&e.target.closest('.es-fbar,.es-fpop'))){FOPEN='';setTimeout(esPaint,0)}const b=page()&&page().querySelector('.es-sres');if(b&&!b.hidden&&!(e.target.closest&&e.target.closest('.es-searchh')))b.hidden=true},true);

/* ── 모양 ── */
const st=document.createElement('style');st.textContent=`
#pgEstate .ek-card:not(.es-mapcard){}
html:not([data-ui=big]) body[data-tab=estate] #pgEstate{max-width:760px!important;padding:14px calc(var(--rl-right,12px) + var(--rl-w,42px)) 0 var(--rl-cl,12px)!important}
html[data-ui=big] #pgEstate .es-wrap,html[data-ui=big] #pgEstate .es-rail{display:none!important}
html body #pgEstate,html body #pgEstate *,html body .es-ov,html body .es-ov *{font-family:"Pretendard",-apple-system,"Apple SD Gothic Neo",sans-serif!important;letter-spacing:-.01em}
html body #pgEstate .es-rail,html body #pgEstate .es-rail *{font-family:Galmuri11,Galmuri9,"NEXON Lv1 Gothic",sans-serif!important;letter-spacing:-.04em}
.es-wrap{display:flex;flex-direction:column;gap:10px;min-width:0}
.ek-card{background:#fff;border:1px solid #EDEDED;border-radius:14px;padding:12px;min-width:0}
.es-rail{position:fixed;z-index:30;right:max(12px,calc((100vw - 760px)/2 + 12px));top:calc(80px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:var(--rl-rgap,3px)}
.es-rail button{display:grid;justify-items:center;align-content:center;gap:1px;width:var(--rl-w,42px);min-height:40px;padding:5px 2px;border:0;border-radius:0 4px 4px 0;background:#E7E7E7;color:#585858;box-shadow:none;white-space:nowrap;cursor:pointer}
.es-rail button .pxi{width:var(--rl-iw,14px);height:var(--rl-ih,14px)}.es-rail .pxi rect{fill:currentColor}
.es-rail button span:not(.pxi){font-size:var(--rl-sfs,9px);line-height:var(--rl-slh,10.35px);letter-spacing:-.04em}
.es-rail button[aria-selected=true]{background:var(--accent-point);color:var(--on-accent);font-weight:700}
.es-chips{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px}
#pgEstate .es-chip,.es-ov .es-chip{display:inline-flex;align-items:center;gap:4px;min-height:0!important;height:26px;padding:0 10px!important;border:0!important;border-radius:999px!important;background:#F2F2F2!important;color:#777!important;font-size:11px!important;font-weight:600!important;box-shadow:none!important;cursor:pointer}
#pgEstate .es-chip.sm,.es-ov .es-chip.sm{height:24px;padding:0 9px!important;font-size:10.5px!important}
#pgEstate .es-chip.on,.es-ov .es-chip.on{background:var(--accent-point)!important;color:var(--on-accent)!important}
.es-dot{display:inline-block;width:5px;height:5px;border-radius:50%}
.es-mapcard{padding:10px}
.es-fbar{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin:0 0 8px;padding-bottom:1px}.es-fbar::-webkit-scrollbar{display:none}
html body #pgEstate .es-fc{flex:none;display:inline-flex;align-items:center;gap:3px;height:28px;min-height:0!important;padding:0 9px 0 11px!important;border:1px solid #E6E6E6!important;border-radius:999px!important;background:#fff!important;color:#555!important;font-size:11px!important;font-weight:600!important;box-shadow:none!important;white-space:nowrap}
html body #pgEstate .es-fc.on{background:#222!important;border-color:#222!important;color:#fff!important}
html body #pgEstate .es-freset{border:0!important;background:none!important;color:#999!important;padding:0 6px!important;text-decoration:underline}
.es-cv{display:inline-block;width:5px;height:5px;margin-left:2px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg) translateY(-2px)}
.es-fpop{display:flex;flex-wrap:wrap;gap:5px;margin:-2px 0 8px;padding:8px;border-radius:12px;background:#F7F7F7}
.es-cnt{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:2;height:26px;padding:0 10px;border-radius:999px;background:rgba(255,255,255,.94);box-shadow:0 1px 4px rgba(0,0,0,.12);font-size:11px;line-height:26px;color:#555;white-space:nowrap}.es-cnt:empty{display:none}.es-cnt b{color:#111;font-weight:800}
html body #pgEstate .es-mb{font-size:15px!important;font-weight:600!important;color:#333!important;line-height:1}
html body #pgEstate .es-mb-t{font-size:10px!important;font-weight:800!important}
.es-pr em.fl{color:#999!important;font-weight:600}
.es-mapbox{position:relative;height:min(58vh,420px);border-radius:12px;overflow:hidden;background:#E9EEF1}
.es-mapslot,.es-frame{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}
.es-maploading,.es-mapfail{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#999;font-size:11px;background:#EEF1F3}
.es-maploading .pxi{width:32px;height:32px;animation:esBob 1.2s ease-in-out infinite}.es-mapfail .pxi{width:24px;height:24px;opacity:.5}
@keyframes esBob{50%{transform:translateY(-4px)}}
.es-gu{position:absolute;left:8px;top:8px;z-index:2;display:inline-flex;align-items:center;gap:3px;padding:0 4px 0 8px;height:26px;border-radius:999px;background:rgba(255,255,255,.94);box-shadow:0 1px 4px rgba(0,0,0,.12)}
.es-gu .pxi{width:12px;height:12px}
.es-gu select,.es-sort select{appearance:none;-webkit-appearance:none;border:0!important;outline:0;border-radius:0!important;background:transparent;font-size:11px!important;font-weight:600;color:#333;padding:0 14px 0 2px!important;min-height:0!important;height:24px!important;box-shadow:none;background-image:linear-gradient(45deg,transparent 50%,#555 50%),linear-gradient(135deg,#555 50%,transparent 50%);background-position:calc(100% - 7px) 55%,calc(100% - 3px) 55%;background-size:4px 4px;background-repeat:no-repeat}
.es-gu.es-gu-in{position:static;box-shadow:none;background:#F1F1F1}
.es-mapbtns{position:absolute;right:8px;top:8px;z-index:2;display:flex;flex-direction:column;gap:6px}
.es-mb{width:32px;height:32px;min-height:0;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.94);box-shadow:0 1px 4px rgba(0,0,0,.15);display:grid;place-items:center}
.es-mb .pxi{width:14px;height:14px}
.es-pick{position:absolute;left:8px;right:8px;bottom:36px;z-index:3;display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:12px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.18)}
.es-pick .es-row{flex:1;border:0;padding:2px 0}
.es-buy{flex:none;min-height:0!important;padding:8px 14px!important;border:0!important;border-radius:999px!important;background:var(--accent-point)!important;color:var(--on-accent)!important;font-size:12px!important;font-weight:600!important;box-shadow:none!important}
.es-lh{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:2px 0 8px}
.es-lh>b{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:#222}.es-lh>b .pxi{width:14px;height:14px}
.es-sort{display:inline-flex;align-items:center;height:26px;padding:0 4px 0 8px;border-radius:999px;background:#F2F2F2}
.es-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.es-list li+li{border-top:1px solid #F2F2F2}
.es-row{width:100%;display:flex;align-items:center;gap:8px;min-height:0;padding:8px 2px;border:0;border-radius:0;background:none;box-shadow:none;text-align:left;color:#222;cursor:pointer}
.es-row.sel{background:#FAFCEB}
.es-ic{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#F3F4F6}
.es-ic .pxi{width:22px;height:22px;color:inherit!important}.es-ic .pxi rect{fill:currentColor!important}
.es-ic-apt{background:#E8F7EE;color:#15803D}.es-ic-rh{background:#FEF3E2;color:#B45309}.es-ic-of{background:#F1ECFE;color:#6D28D9}.es-ic-sg{background:#E4F6F4;color:#0F766E}
.es-nm{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.es-nm b{font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.es-nm em{font-style:normal;font-size:10px;color:#999;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.es-pr{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:1px}
.es-pr b{font-size:13px;font-weight:600}.es-pr em{font-style:normal;font-size:10.5px;font-weight:600}
#pgEstate .up,.es-ov .up{color:#e5484d}#pgEstate .dn,.es-ov .dn{color:#3b82f6}#pgEstate .fl,.es-ov .fl{color:#999;font-style:normal}
#pgEstate em.up,#pgEstate em.dn,.es-ov em.up,.es-ov em.dn{font-style:normal}
.es-more{display:block;width:100%;margin-top:6px;min-height:0;padding:8px;border:0;border-radius:10px;background:#F5F5F5;color:#666;font-size:11px;box-shadow:none}
.es-search{position:relative;display:flex;align-items:center;gap:6px;height:36px;padding:0 10px;border-radius:12px;background:#fff;border:1px solid #EDEDED}
.es-search .pxi{width:13px;height:13px;flex:none;color:#888}
html body .es-search input{flex:1;min-width:0;height:34px!important;min-height:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;font-size:12px!important;color:#222;outline:0}
html:not([data-ui=big]) body #pgEstate .es-search input{font-size:12px!important;line-height:1.2!important;letter-spacing:-.01em!important}
html:not([data-ui=big]) body #pgEstate :is(.es-gu,.es-sort) select{font-size:11px!important;font-weight:600!important;line-height:1.2!important;letter-spacing:-.01em!important}
.es-search input::placeholder{color:#AAA}
html body .es-qx{flex:none;width:20px;height:20px;min-height:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:#E5E5E5!important;color:#777!important;font-size:10px!important;line-height:20px;box-shadow:none!important}
.es-searchh{position:relative;z-index:6}
.es-sres{position:absolute;left:0;right:0;top:40px;list-style:none;margin:0;padding:4px 10px;max-height:min(55vh,380px);overflow-y:auto;background:#fff;border:1px solid #EDEDED;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.12)}
.es-sres li+li{border-top:1px solid #F3F3F3}
.es-res{width:100%;display:flex;align-items:center;gap:8px;min-height:0!important;padding:8px 0!important;border:0!important;background:none!important;box-shadow:none!important;text-align:left;color:#222}
.es-res .es-ic{width:28px;height:28px}.es-res .es-ic .pxi{width:17px;height:17px}
.es-nores{padding:14px 0;text-align:center;font-size:11px;color:#AAA}
.es-empty{display:flex;flex-direction:column;align-items:center;gap:6px;padding:26px 0;margin:0;color:#AAA;font-size:11px}.es-empty .pxi{width:26px;height:26px;opacity:.45}
.es-empty.sm{padding:30px 0}
.es-sum{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}
.es-sum div{display:flex;flex-direction:column;gap:2px}.es-sum span{font-size:10px;color:#999}.es-sum b{font-size:14px;font-weight:600;color:#222}
.es-sum .es-sum-w{grid-column:1/-1;flex-direction:row;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid #F2F2F2}
.es-tbl{display:flex;flex-direction:column}
.es-th,.es-tr{display:grid;grid-template-columns:1.5fr 1.25fr .8fr .85fr;gap:4px;align-items:center}
.es-th{padding:6px 2px;border-radius:8px;background:#F7F7F7;font-size:10px;color:#999}.es-th span:not(:first-child){text-align:right}
.es-tr{width:100%;min-height:0;padding:9px 2px;border:0;border-bottom:1px solid #F2F2F2;border-radius:0;background:none;box-shadow:none;text-align:right;font-size:11px;color:#333;cursor:pointer}
.es-tn{display:flex;align-items:center;gap:5px;min-width:0;text-align:left}.es-tn .es-ic{width:24px;height:24px}.es-tn .es-ic .pxi{width:15px;height:15px}
.es-tn b{font-size:11px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.es-tn em{font-style:normal;font-size:9px;color:#AAA;flex:none}
.es-st{display:inline-block;padding:2px 6px;border-radius:999px;background:#F1F1F1;color:#777;font-size:9px;font-style:normal;font-weight:700}
.es-st.live{background:var(--accent-point);color:var(--on-accent)}.es-st.broken{background:#FDE7E7;color:#e5484d}
.es-mh{display:flex;align-items:baseline;gap:6px;margin:2px 0 6px}.es-mh span{font-size:11px;color:#999}.es-mh b{font-size:18px;font-weight:800}.es-mh em{font-size:11px;font-weight:700;font-style:normal}
.es-pers,.es-areas{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0}
.es-chart{margin:4px 0 6px}.es-svg{display:block;width:100%;height:auto}.es-svg text{font-family:"Pretendard",sans-serif}
.es-rank{list-style:none;margin:0;padding:0}.es-rank li+li{border-top:1px solid #F2F2F2}
.es-rk{width:100%;display:grid;grid-template-columns:22px 1fr auto 58px;gap:6px;align-items:center;min-height:0;padding:9px 2px;border:0;background:none;box-shadow:none;text-align:left;color:#222;font-size:12px}
.es-rn{font-size:11px;font-weight:600;color:#AAA}.es-rk b{font-weight:600}.es-rv{font-weight:600}.es-rk em{text-align:right;font-size:11px;font-weight:600}
.es-ov{position:fixed;inset:0;z-index:120;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.35)!important}
.es-ov.on{display:flex}
#esDet.es-ov{align-items:stretch;background:#fff!important;z-index:125}
.es-det{width:100%;max-width:760px;margin:0 auto;padding:calc(12px + env(safe-area-inset-top)) 14px calc(20px + env(safe-area-inset-bottom));overflow-y:auto;-webkit-overflow-scrolling:touch}
.es-dh{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.es-dn{flex:1;min-width:0;display:flex;flex-direction:column}.es-dn b{font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.es-dn em{font-style:normal;font-size:10px;color:#999}
.es-x{flex:none;width:30px;height:30px;min-height:0;padding:0;border:0;border-radius:50%;background:#F3F3F3;color:#333;font-size:18px;line-height:1;box-shadow:none}
.es-fav{flex:none;width:30px;height:30px;min-height:0;padding:0;border:0;background:none;box-shadow:none;color:#D0D0D0;font-size:20px}.es-fav.on{color:#F5B400}
.es-big{display:flex;align-items:baseline;gap:8px;margin:4px 0 4px}.es-big b{font-size:24px;font-weight:800;color:#111}.es-big em{font-size:13px;font-weight:700;font-style:normal}
.es-deals{list-style:none;margin:0 0 6px;padding:0}.es-deals li{display:grid;grid-template-columns:1fr 1fr auto;gap:6px;padding:7px 2px;border-bottom:1px solid #F2F2F2;font-size:12px;color:#555}.es-deals b{color:#222;font-weight:600}
.es-info{display:grid;grid-template-columns:repeat(5,1fr);border:1px solid #EDEDED;border-radius:10px;overflow:hidden;margin-bottom:10px}
.es-info div{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 2px}.es-info div+div{border-left:1px solid #EDEDED}
.es-info span{font-size:10px;color:#999}.es-info b{font-size:12px;font-weight:600;color:#222}
.es-mine{display:flex;align-items:center;gap:6px;margin:0 0 10px;padding:8px 10px;border-radius:10px;background:#FAFCEB;font-size:11px;color:#555}.es-mine .pxi{width:14px;height:14px}.es-mine span{flex:1}
.es-act{display:grid;grid-template-columns:1fr 1fr;gap:8px}
html body .es-b{min-height:0!important;padding:11px!important;border:0!important;border-radius:999px!important;background:#F2F2F2!important;color:#555!important;font-size:13px!important;font-weight:600!important;box-shadow:none!important;cursor:pointer}
html body .es-b-go{background:var(--accent-point)!important;color:var(--on-accent)!important}.es-b:disabled{opacity:.45}
.es-b-full{display:block;width:100%;margin-top:12px}
.es-pop{width:100%;max-width:520px;margin:0 auto;padding:16px 16px calc(16px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0;background:#fff}
.es-kv{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0}.es-kv>span{font-size:11px;color:#888;flex:none}
.es-loans{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}
.es-kvs{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px;padding:10px 0;border-top:1px solid #F2F2F2;border-bottom:1px solid #F2F2F2}
.es-kvs div{display:flex;flex-direction:column;gap:2px}.es-kvs span{font-size:10px;color:#999}.es-kvs b{font-size:13px;font-weight:600;color:#222}
.es-kvs .es-kv-w{grid-column:1/-1;flex-direction:row;justify-content:space-between;align-items:center}
#esDoneOv,#esNpcOv{align-items:center;z-index:130}#esCtOv{z-index:128}#esBuyOv,#esLoanOv,#esTenOv,#esMoveOv,#esBankOv,#esAgentOv,#esCustOv{z-index:127}#esLoanOv{z-index:129}
.es-done{width:min(280px,84vw);border-radius:18px;padding:22px 18px 16px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}
.es-done .pxi{width:56px;height:56px}.es-done b{font-size:15px;font-weight:600}
.es-npcpop{width:min(320px,88vw);border-radius:18px;padding:16px;display:grid;grid-template-columns:60px 1fr;gap:10px;align-items:center}
.es-npc{width:60px;height:60px;border-radius:14px;background:#F3F4F6;display:grid;place-items:center;overflow:hidden}.es-npc .pxi{width:44px;height:44px}
.es-npc img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
.es-say{margin:0;padding:10px 12px;border-radius:14px;background:#F5F5F5;font-size:12px;line-height:1.5;color:#333}.es-say b{font-size:13px}
.es-npcpop .es-btns{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:6px}.es-npcpop .es-btns .es-b:only-child{grid-column:1/-1}
.es-npcpop .es-b{padding:10px;font-size:12px}
.es-note{font-size:11px;color:#6B7280;margin:6px 2px 10px;line-height:1.45}
.es-st.gap{background:#EDE9FE;color:#6D28D9}.es-st.vac{background:#F3F4F6;color:#6B7280}
.es-sub{display:flex;gap:6px;margin:0 0 10px}.es-sub button{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:32px!important;padding:0 8px!important;border:0!important;border-radius:999px!important;box-shadow:none!important;background:#EFEFEF!important;color:#777!important;font-size:12px!important}
.es-sub button.on{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}.es-sub .pxi{width:13px;height:13px}
.es-room{position:relative;border-radius:14px;overflow:hidden;margin:0 0 10px;background:#EEE center/cover no-repeat}
.es-room-br{aspect-ratio:3/2;background-image:url(img/estate/room-broker.jpg?v=4)}
.es-room-bank{aspect-ratio:238/114;background-image:url(img/estate/room-bank.jpg?v=2)}
.es-wait{position:relative;display:flex;align-items:flex-end;gap:6px;min-height:96px;margin:-2px 0 10px;padding:34px 8px 6px;border-radius:12px;background:#F6F1E8;overflow-x:auto;overflow-y:visible}
.es-wait-h{position:absolute;left:10px;top:7px;font-size:10px;font-weight:700;color:#8A7A66}
.es-wait .es-tn{position:relative;flex:0 0 auto;height:62px}
.es-wait .es-tn .es-npcimg{height:46px}
.es-wait .es-tn .es-tn-say{display:none}
.es-wait-h{display:flex;gap:6px;align-items:center;right:10px;white-space:nowrap;overflow:hidden}.es-wait-say{font-weight:400;color:#555;background:#fff;border-radius:8px;padding:1px 7px;overflow:hidden;text-overflow:ellipsis}
.es-wait .es-room-empty{position:static;transform:none;margin:auto;padding-bottom:18px}
.es-room-bg{position:absolute;inset:0;background-size:cover;background-position:center bottom}
.es-room-sign{position:absolute;left:50%;top:6%;transform:translateX(-50%);padding:3px 10px;border-radius:6px;background:#FFF8EA;box-shadow:0 0 0 2px #C9A27A;font-size:10.5px;font-weight:700;white-space:nowrap}
.es-room-bank .es-room-sign{background:#F1F6FB;box-shadow:0 0 0 2px #8AA6C1}
.es-agentnpc{position:absolute;left:50%;bottom:30%;transform:translateX(-50%);height:42%;display:flex;flex-direction:column;align-items:center}
.es-npcimg{flex:1 1 auto;min-height:0;height:100%;width:auto;object-fit:contain;image-rendering:auto;filter:drop-shadow(0 2px 1px rgba(0,0,0,.15));pointer-events:none}
.es-tn-av .es-npcimg{height:34px;width:auto}.es-tn-av{flex:0 0 34px;width:34px;display:flex;justify-content:center}
.es-room canvas.ava-c{width:100%;height:auto;image-rendering:pixelated;filter:drop-shadow(0 2px 1px rgba(0,0,0,.12))}
.es-tn{position:absolute;height:40%;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;min-height:0!important;display:flex;flex-direction:column;align-items:center}
.es-tn-0{left:3%;bottom:5%}.es-tn-1{left:24%;bottom:3%}.es-tn-2{right:22%;bottom:3%}.es-tn-3{right:3%;bottom:5%}
.es-tn-nm{margin-top:1px;padding:0 5px;border-radius:5px;background:rgba(255,255,255,.88);font-size:9px;line-height:1.5;white-space:nowrap}
.es-tn-say{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);margin-bottom:2px;max-width:120px;width:max-content;padding:3px 7px;border-radius:9px;background:#fff;font-size:9px;line-height:1.35;color:#333;box-shadow:0 1px 2px rgba(0,0,0,.12);white-space:normal;text-align:center}
.es-tn-0 .es-tn-say{left:0;transform:none}.es-tn-3 .es-tn-say{left:auto;right:0;transform:none}
.es-bank-say{left:auto;right:4%;bottom:auto;top:20%;transform:none;max-width:33%}
.es-room-empty{position:absolute;left:50%;bottom:8%;transform:translateX(-50%);font-size:10px;color:#9A8F80}
.es-bcard{padding:12px;border-radius:14px;background:#FBFAF6;box-shadow:0 0 0 1px #EEE;margin:0 0 10px}
.es-bstats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 8px}.es-bstats.es-b2{grid-template-columns:1fr 1fr}
.es-bstats>div{display:flex;flex-direction:column;gap:2px;padding:7px 6px;border-radius:9px;background:#fff;box-shadow:0 0 0 1px #F0EEE8}
.es-bstats span{font-size:9.5px;color:#8A9099;white-space:nowrap}.es-bstats b{font-size:12px}
.es-room-bank~.es-bcard .es-bstats:not(.es-b2){grid-template-columns:1fr 1fr}
.es-bbtns{margin-top:2px}
.es-mylist .es-lh{margin-top:6px}
.es-bdg{display:inline-block;font-style:normal;font-size:9px;line-height:1.5;padding:0 5px;border-radius:5px;vertical-align:1px;margin-left:3px;background:#E0F2FE;color:#0369A1}.es-bdg.monthly{background:#FEF3C7;color:#B45309}
.es-tn-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid #F0F1F3}.es-tn-row.on{background:#FAFCEB}
.es-tn-row .es-nm{flex:1;min-width:0}.es-tn-row .es-nm b{display:block;font-size:12px}.es-tn-row .es-nm em{font-style:normal;font-size:10.5px;color:#8A9099}

.es-tn-no{font-size:10px;color:#A0A6AE;white-space:nowrap}.es-tn-empty{padding:10px 0;list-style:none}
.es-tenpop{max-height:calc(100dvh - 120px);overflow:auto}
.es-room .es-tn,.es-room .es-me{position:absolute;height:26%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;min-height:0!important;z-index:2}
.es-room .es-npcimg{height:100%;min-height:0;flex:1 1 auto;width:auto}
.es-room .es-tn-nm{flex:0 0 auto;margin:0 0 2px;padding:1px 6px;border-radius:7px;background:rgba(255,255,255,.92);box-shadow:0 1px 2px rgba(0,0,0,.12);font-size:8.5px;line-height:1.4;white-space:nowrap;color:#333}
.es-room .es-me{left:52%;bottom:2%}
.es-room .es-tn-0{left:3%;bottom:3%}.es-room .es-tn-1{left:13%;bottom:1%}.es-room .es-tn-2{left:72%;bottom:1%}.es-room .es-tn-3{left:86%;bottom:4%}
.es-room-br .es-tn{height:22%}
.es-room-bank .es-me{left:54%;bottom:3%}
.es-room .es-tn-say{position:absolute;bottom:calc(100% + 2px);left:50%;transform:translateX(-50%);width:max-content;max-width:130px;padding:3px 7px;border-radius:8px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.15);font-size:8.5px;line-height:1.35;color:#333;white-space:normal;text-align:center}
.es-room .es-tn-2 .es-tn-say,.es-room .es-tn-3 .es-tn-say{left:auto;right:0;transform:none}.es-room .es-tn-0 .es-tn-say{left:0;transform:none}
/* 카드: 미니룸 정보 줄처럼 촘촘하게 */
html body #pgEstate .es-bcard{padding:10px 12px;border-radius:12px;margin:0 0 8px}
html body #pgEstate .es-bstats{display:grid;grid-template-columns:1fr 1fr;gap:5px 14px;margin:0 0 8px;padding:0 0 0 0}
html body #pgEstate .es-bstats>div{flex-direction:row;justify-content:space-between;align-items:baseline;gap:6px;padding:0;border-radius:0;background:none;box-shadow:none}
html body #pgEstate .es-bstats span{font-size:11px;color:#8A9099}html body #pgEstate .es-bstats b{font-size:11.5px;white-space:nowrap}
html body #pgEstate .es-bcard .es-lh{margin:2px 0 6px}html body #pgEstate .es-bcard .es-lh+.es-bstats{padding-bottom:8px;border-bottom:1px dashed #E6E2D8}
html body #pgEstate .es-bbtns .wk-b1,html body #pgEstate .es-bbtns .wk-b2{min-height:32px!important;font-size:11px!important}
html body #pgEstate .es-bcard .es-deals li{padding:5px 0;font-size:11px}
html body #pgEstate .es-bcard .es-empty.sm{padding:6px 0;font-size:10.5px}
.es-home{display:flex;align-items:center;gap:6px;margin:0 0 8px;padding:6px 9px;border-radius:9px;background:#FAFCEB;font-size:11px;color:#555}.es-home .pxi{width:12px;height:12px}html body .es-home{display:flex;align-items:center;gap:8px;text-align:left}html body .es-home>.pxi{flex:0 0 14px;width:14px;height:14px}
.es-home-t{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px}.es-home-t b{font-size:11.5px;color:#222;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.es-home-t small{font-size:10.5px;color:#666;word-break:keep-all}
html body .es-home .es-mvbtn{flex:0 0 auto;padding:4px 10px}.es-home-no{background:#FFF1F0;color:#B42318}
.es-act2{margin-bottom:6px}.es-act2 .es-b{font-size:11.5px}
.es-npcpop-img{height:64px;width:auto}.es-say-s{font-size:10px;color:#8A9099}
.es-trend{position:relative;margin:2px 0 4px;touch-action:pan-y}.es-trend .es-svg{display:block;width:100%;height:auto}.es-trend svg text{font-family:Pretendard,sans-serif}
.es-tr-tip{position:absolute;top:-6px;padding:5px 8px;border-radius:8px;background:#fff;box-shadow:0 0 0 1px #DDE0E4,0 2px 6px rgba(0,0,0,.08);font-size:10.5px;line-height:1.45;white-space:nowrap;pointer-events:none;z-index:2}
.es-tr-tip b{display:block;font-size:10px;color:#666;font-weight:600}.es-tr-tip span{margin-right:6px}.es-tr-tip i{font-style:normal;font-weight:700}
.es-tt b{font-size:14px;font-weight:700;color:#111}
.es-fch{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0 10px}
html body #pgEstate .es-fc{display:inline-flex;align-items:center;min-height:26px!important;padding:0 10px!important;border-radius:999px!important;border:1px solid #DDE0E4!important;background:#fff!important;box-shadow:none!important;font-size:11px!important;color:#333!important}
html body #pgEstate .es-fc.on{border-color:#16A34A!important;background:#fff!important;color:#15803D!important;font-weight:700}
html body #pgEstate .es-fc select{border:0!important;background:none!important;padding:0 2px!important;font-size:11px!important;min-height:0!important;height:auto!important;color:#15803D;font-weight:700;box-shadow:none!important}
.es-tv{display:flex;justify-content:space-between;align-items:flex-start;margin:0 0 8px}.es-tv>span{font-size:13px;font-weight:700}.es-tv>div{text-align:right}.es-tv b{display:block;font-size:15px}.es-tv em{font-style:normal;font-size:10px;color:#8A9099}.es-tv em em{font-size:10px}
.es-seg{display:flex;margin:0 0 8px;border-radius:8px;background:#F4F5F7;padding:2px}
html body .es-seg button{flex:1;min-height:26px!important;border:0!important;border-radius:7px!important;background:none!important;box-shadow:none!important;font-size:11px!important;color:#777!important}
html body .es-seg button.on{background:#fff!important;color:#111!important;font-weight:700;box-shadow:0 1px 2px rgba(0,0,0,.08)!important}
.es-leg{display:flex;gap:10px;font-size:10px;color:#555;margin:0 0 2px}.es-leg i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:4px;vertical-align:0}
.es-src{margin:4px 0 0;text-align:right;font-size:9.5px;color:#9AA0A6}
/* 매물 카드 */
.es-list .es-card2{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:11px 12px;margin:0 0 8px;border-radius:12px;background:#fff;box-shadow:0 0 0 1px #ECEDEF;text-align:left}
.es-list li:not(:last-child) .es-card2{border-bottom:0}
.es-c2-t{font-size:10.5px;color:#6B7280}.es-c2-nm{font-size:12.5px;font-weight:600;color:#222}
.es-c2-pr{font-size:14.5px;font-weight:800;color:#111;display:flex;align-items:baseline;gap:6px}.es-c2-pr em{font-size:10.5px}
.es-c2-m{font-size:10.5px;color:#555}.es-c2-m b{font-weight:700;color:#222}
.es-c2-b{display:flex;gap:4px;margin-top:3px}.es-c2-b i{font-style:normal;font-size:9px;line-height:1.6;padding:0 5px;border-radius:4px}
.es-bd-g{background:#E8F7EE;color:#15803D}.es-bd-r{background:#FDECEC;color:#C2410C}.es-bd-b{background:#E8F0FE;color:#1D4ED8}
.es-card2.sel{box-shadow:0 0 0 2px var(--accent-point)}
/* 상세 */
.es-dtop{display:flex;flex-direction:column;gap:2px;margin:2px 0 10px;padding:0 0 10px;border-bottom:1px solid #F0F1F3}
.es-dbig{display:flex;align-items:baseline;gap:6px}.es-dbig b{font-size:20px;font-weight:800}.es-dpp{font-size:10.5px;color:#8A9099}
.es-kv2{margin:0 0 12px}.es-kv2 div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #F3F4F6;font-size:11.5px}.es-kv2 dt{color:#6B7280}.es-kv2 dd{margin:0;font-weight:600;text-align:right}
.es-ct{max-height:calc(100dvh - 90px);overflow:auto;font-size:11px}
.es-ct .es-dn b{font-size:13px}.es-ct .es-dn em{font-size:9.5px}
.es-steps{display:flex;gap:4px;list-style:none;margin:4px 0 10px;padding:0}.es-steps li{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px;color:#9AA0A6}
.es-steps i{display:flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:#EEF0F2;font-style:normal;font-size:9.5px;font-weight:700}
.es-steps li.on{color:#111;font-weight:700}.es-steps li.on i{background:var(--accent-point);color:var(--on-accent)}.es-steps li.ok i{background:#E8F7EE;color:#15803D}
.es-doc{padding:10px;border-radius:10px;background:#FFFDF6;box-shadow:0 0 0 1px #EDE6D3;margin:0 0 10px}
.es-doc-t{font-size:12px;font-weight:700;text-align:center;margin:0 0 8px}.es-doc-t em{font-style:normal;font-weight:400;font-size:9px;color:#9AA0A6}
.es-doc-s{display:flex;gap:8px;padding:5px 0;border-top:1px dashed #E8E1CC;font-size:11px}.es-doc-s b{flex:0 0 74px;color:#6B7280;font-weight:600}.es-doc-s span{flex:1;min-width:0}.es-doc-s u{text-decoration:none;font-weight:700;background:linear-gradient(transparent 60%,#FFF1A8 60%)}
.es-q{margin:8px 0 5px;font-size:11px;font-weight:700}.es-q em{font-style:normal;font-weight:400;font-size:9px;color:#C2410C;margin-left:4px}
.es-abs{display:flex;gap:6px}
html body .es-ab{flex:1;min-height:30px!important;border:1px solid #DDE0E4!important;border-radius:8px!important;background:#fff!important;box-shadow:none!important;font-size:11px!important;color:#333!important}
html body .es-ab.on{border-color:#16A34A!important;background:#E8F7EE!important;color:#15803D!important;font-weight:700}html body .es-ab.on.bad{border-color:#E5484D!important;background:#FDECEC!important;color:#C2410C!important}
.es-hint{margin:6px 0 0;font-size:9.5px;color:#C2410C}
.es-tk{display:flex;gap:7px;align-items:flex-start;font-size:11px;line-height:1.45;cursor:pointer}.es-tk input{flex:0 0 auto;width:15px!important;height:15px!important;min-height:0!important;margin:1px 0 0!important;accent-color:#16A34A}
.es-tk.dis{opacity:.45}.es-tk em{display:block;font-style:normal;font-size:9px;color:#15803D}
.es-doc-tk span{flex:1}
.es-chk{list-style:none;margin:0 0 8px;padding:0}.es-chk li{padding:7px 0;border-bottom:1px solid #F3F4F6}
.es-hug{padding:8px;border-radius:9px;background:#EEF6FF}
.es-ct-foot{display:flex;flex-direction:column;gap:6px;margin-top:10px}
.es-ct-alert{padding:12px;border-radius:10px;background:#FFF4E5;margin:0 0 10px}.es-ct-alert b{font-size:12.5px;color:#B45309}.es-ct-alert p{margin:5px 0 0;font-size:11px;line-height:1.5}.es-ct-alert.sm{padding:9px;margin:0}
html body .es-b-risk{background:#FDECEC!important;color:#B42318!important}
.es-ct .es-b-full+.es-b-full{margin-top:6px}
.es-stampbox{position:relative;padding:18px 12px 26px;border-radius:10px;background:#FFFDF6;box-shadow:0 0 0 1px #EDE6D3;text-align:center}.es-stampbox p{margin:4px 0;font-size:11px}
.es-stamp{position:absolute;right:18px;bottom:12px;display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;border:3px solid #D92D20;color:#D92D20;font-size:12px;font-weight:800;opacity:0;transform:scale(2.2) rotate(-18deg)}
.es-stamp.on{animation:esStamp .35s ease-out forwards}@keyframes esStamp{to{opacity:.9;transform:scale(1) rotate(-12deg)}}
.es-hugrow{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;font-size:11px}
.es-bk-loans{margin:0 0 8px}
.es-dealban{display:flex;flex-direction:column;gap:2px;margin:0 0 8px;padding:8px 10px;border-radius:10px;background:#FFF4E5}.es-dealban b{font-size:12.5px;color:#B45309}.es-dealban span{font-size:10.5px;color:#8A6A3A}
.es-agv .es-bd-r{font-style:normal;font-size:9px;padding:0 4px;border-radius:4px}
.es-lsts{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:0 0 10px}.es-lsts div{display:flex;flex-direction:column;gap:1px;padding:6px 7px;border-radius:8px;background:#F4F5F7;color:#A0A6AE}.es-lsts span{font-size:9.5px}.es-lsts b{font-size:11px;font-weight:700}
.es-lsts div.on{background:#E8F7EE;color:#15803D}
.es-fpop-rg{display:block!important;padding:12px 14px!important}
.es-rg{margin:0 0 12px}.es-rg-h{display:flex;align-items:center;gap:6px;margin:0 0 6px}.es-rg-h b{font-size:12px}.es-rg-h em{font-style:normal;font-size:11.5px;font-weight:700;color:#16A34A;flex:1}
html body .es-rg-x{width:24px;height:24px;min-height:0!important;padding:0!important;border-radius:50%!important;border:1px solid #DDE0E4!important;background:#fff!important;box-shadow:none!important;font-size:12px!important;color:#666!important}
.es-rg-w{position:relative;height:22px}.es-rg-w::before{content:"";position:absolute;left:0;right:0;top:10px;height:3px;border-radius:2px;background:#E5E7EB}
.es-rg-w::after{content:"";position:absolute;left:var(--a);right:calc(100% - var(--b));top:10px;height:3px;border-radius:2px;background:#16A34A}
html body .es-rg-w input[type=range]{position:absolute;left:0;top:0;width:100%!important;height:22px!important;min-height:0!important;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;-webkit-appearance:none;appearance:none;pointer-events:none;z-index:1}
.es-rg-w input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;pointer-events:auto;width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid #16A34A;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.es-rg-w input[type=range]::-moz-range-thumb{pointer-events:auto;width:18px;height:18px;border-radius:50%;background:#fff;border:2px solid #16A34A}
.es-rg-w input[type=range]::-webkit-slider-runnable-track{background:none}
.es-rg-m{position:relative;height:13px;margin:3px 10px 0}.es-rg-m span{position:absolute;transform:translateX(-50%);font-size:9.5px;color:#9AA0A6;white-space:nowrap}.es-rg-w{margin:0 0}
.es-res-geo .es-nm b{color:#15803D}
.es-bmx{margin:0 0 10px;border-radius:10px;overflow:hidden;box-shadow:0 0 0 1px #ECEDEF}
.es-bmx-r{display:grid;align-items:stretch;border-top:1px solid #F0F1F3}.es-bmx-r:first-child{border-top:0}
.es-bmx-r>span{display:flex;align-items:center;justify-content:center;font-size:10.5px;color:#6B7280;background:#FAFAFA}
.es-bmx-h>span{padding:5px 0;font-size:10px;font-weight:700;color:#555}
html body .es-bmx-c{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-height:0!important;padding:6px 8px!important;border:0!important;border-left:1px solid #F0F1F3!important;border-radius:0!important;background:#fff!important;box-shadow:none!important;text-align:left}
.es-bmx-c b{font-size:11.5px;color:#111}.es-bmx-c em{font-style:normal;font-size:9.5px;color:#15803D}.es-bmx-c.no em{color:#C2410C}
html body .es-bmx-c.on{background:#F4FBE3!important;box-shadow:inset 0 0 0 2px var(--accent-point)!important}
.es-room-br{cursor:pointer}
.es-room .es-me-mv{position:absolute;bottom:auto!important;height:22%;transform:translate(-50%,-100%);transition:left .85s linear,top .85s linear;z-index:3;pointer-events:none}
.es-room .es-me-mv.flip .es-npcimg{transform:scaleX(-1)}
.es-room .es-me-mv.walk .es-npcimg{animation:esWalk .28s steps(2) infinite}@keyframes esWalk{50%{translate:0 -3%}}
html body .es-hot{position:absolute;width:9%;height:17%;transform:translate(-50%,-50%);padding:0!important;min-height:0!important;border:0!important;border-radius:10px!important;background:transparent!important;box-shadow:none!important;z-index:2}
.es-hot i{position:absolute;left:50%;top:-6px;transform:translateX(-50%);padding:1px 6px;border-radius:7px;background:rgba(255,255,255,.92);box-shadow:0 1px 2px rgba(0,0,0,.15);font-style:normal;font-size:8.5px;color:#333;white-space:nowrap}
.es-hot:active{background:rgba(255,255,255,.25)!important}
/* 팝업이 길면 안에서 스크롤 · 닫기 버튼은 위에 붙어 있게 */
html body .ov>.es-pop{max-height:calc(100dvh - 28px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
html body .ov>.es-pop>.es-dh{position:sticky;top:-16px;z-index:3;background:#fff;margin-top:-16px;padding-top:16px;padding-bottom:6px}
.es-say-box{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#F4F6F8;font-size:11.5px;line-height:1.55;color:#333}.es-say-box b{font-size:12px;color:#111}
.es-cu-av{flex:0 0 40px;height:44px;display:flex;justify-content:center}.es-cu-av .es-npcimg{height:44px;width:auto}
.es-aghead{display:flex;align-items:center;gap:10px;margin:0 0 12px}.es-aghead .es-npc{flex:0 0 auto;width:44px;height:44px}.es-aghead .es-npc svg{width:100%;height:100%}
.es-aghead .es-say{flex:1;background:#F4F6F8;border-radius:12px;padding:10px 12px;font-size:12px;color:#333}
.es-ag{list-style:none;margin:0 0 12px;padding:0}.es-ag-row{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid #F0F1F3}
.es-ag-row .es-nm{flex:1;min-width:0}.es-ag-row .es-nm b{display:block;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.es-ag-row .es-nm em{font-style:normal;font-size:11px;color:#8A9099}
.es-agv{display:flex;flex-direction:column;align-items:flex-end;font-size:12px}.es-agv em{font-style:normal;font-size:10.5px;color:#8A9099}
.es-ag-row .es-chip{flex:0 0 auto;padding:5px 9px}
.es-mine{flex-wrap:wrap}
.es-mine [data-esloanop]{margin-left:4px}
.es-lh [data-espickx]{margin-left:auto;margin-right:6px}
`;document.head.appendChild(st);
})();
