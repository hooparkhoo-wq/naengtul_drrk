/* ── 오늘의 냉털 시세 (v138 · 기본 모드 전용) ──
   · 음식 스티커를 붙일 때마다 그 한 끼를 외식·배달로 먹었으면 들었을 돈을 '방어 금액'으로 적어 둬요.
     메뉴 이름으로 기본값을 정해요(분식 1만 · 면 1만1천 · 밥/국 1만2천 · 양식 1만4천 · 고기 1만5천, 모르면 1만2천).
   · 스티커를 지우면 그 스티커로 적힌 금액도 빠져요. 적립은 스티커 id 하나당 한 번뿐이고,
     같은 날 같은 메뉴를 여러 장 붙여도 한 끼로만 세요(레시피 완료 기록 등 다른 기록과는 따로라 겹치지 않아요).
   · 저장: localStorage 'fridge-chef-sise' = {it:{스티커id:{a,d,n,k,ts}}, adj:[{d,a}]}
   · v139: 한 달 기준으로 보여 줘요(이번 달 합계가 큰 글씨, 스티커 보드에서 다른 달을 보면 그 달 합계).
   · 부모님 모드(html[data-ui=big])에서는 CSS로 숨겨요. */
const SISE_K='fridge-chef-sise',SISE_MAX=50000;
const SISE_CAT=[[/김밥|떡볶이|라볶이|라면|순대|어묵|오뎅|토스트|만두|주먹밥|떡꼬치|핫도그/,10000],
  [/국수|냉면|우동|칼국수|쌀국수|짜장|짬뽕|소바|비빔면|막국수|수제비|잔치/,11000],
  [/덮밥|볶음밥|비빔밥|오므라이스|카레|솥밥|리조또|돈부리|규동|부타동|텐동|밥$/,12000],
  [/찌개|국$|국밥|탕$|전골|곰탕|해장/,12000],
  [/파스타|스파게티|피자|그라탕|햄버거|버거|샌드위치|샐러드|리조또/,14000],
  [/고기|삼겹|갈비|불고기|제육|찜닭|닭갈비|치킨|보쌈|족발|구이|찜$|수육|스테이크|회$|초밥|닭강정|탕수육|양념/,15000]];
function siseGuess(n){n=String(n||'').replace(/\s+/g,'');for(const [re,a] of SISE_CAT)if(re.test(n))return a;return 12000}
const siseWon=a=>Math.round(a).toLocaleString('ko-KR')+'원';
function siseLoad(){const o=lsJ(SISE_K,null)||{};return {it:o.it&&typeof o.it==='object'?o.it:{},adj:Array.isArray(o.adj)?o.adj.filter(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.d)&&isFinite(x.a)):[]}}
function siseSave(o){try{localStorage.setItem(SISE_K,JSON.stringify(o))}catch(e){}}
const siseToday=()=>ymd(new Date());
function siseWeekStart(){const t=new Date();t.setHours(0,0,0,0);t.setDate(t.getDate()-((t.getDay()+6)%7));return ymd(t)}
/* 같은 날 같은 메뉴는 한 끼로 (가장 큰 금액 하나만) */
function siseMeals(o){const g=new Map();for(const [id,x] of Object.entries(o.it)){if(!x||!/^\d{4}-\d{2}-\d{2}$/.test(x.d))continue;
  const nm=String(x.n||'').replace(/\s+/g,'');const key=nm?x.d+'|'+nm:'id|'+id;const p=g.get(key);if(!p||(+x.a||0)>(+p.a||0))g.set(key,{...x,id})}return [...g.values()]}
/* 한 달 기준(v139): mon = 'YYYY-MM' (없으면 이번 달) */
function siseTotals(mon){const o=siseLoad(),M=siseMeals(o),t=siseToday(),w=siseWeekStart(),m=mon||t.slice(0,7);
  const S={mon:m,today:0,week:0,month:0,all:0,n:0,meals:0};
  const add=(d,a)=>{S.all+=a;if(d>=w&&d<=t)S.week+=a;if(d===t)S.today+=a;if(d.slice(0,7)===m)S.month+=a};
  M.forEach(x=>{add(x.d,+x.a||0);if(x.d.slice(0,7)===m)S.meals++});o.adj.forEach(x=>add(x.d,+x.a||0));
  S.n=Object.values(o.it).filter(x=>x&&String(x.d).slice(0,7)===m).length;for(const k of ['today','week','month','all'])S[k]=Math.max(0,S[k]);return S}
const siseMonName=m=>m===siseToday().slice(0,7)?'이번 달':`${+m.slice(5,7)}월`;
/* 스티커 보드에서 보고 있는 달을 따라가요 */
const siseViewMon=()=>(typeof stkMon!=='undefined'&&/^\d{4}-\d{2}$/.test(stkMon)?stkMon:siseToday().slice(0,7));
function siseDayTotal(d){const o=siseLoad();let s=0;siseMeals(o).forEach(x=>{if(x.d===d)s+=+x.a||0});o.adj.forEach(x=>{if(x.d===d)s+=+x.a||0});return Math.max(0,s)}

/* ── 스티커 붙이기 · 지우기를 따라가요 ── */
let SISE_BEFORE=null;
document.addEventListener('click',e=>{if(e.target.closest('#stkOk'))SISE_BEFORE={k:stkKey(),ids:new Set(stkList().map(x=>x.id))};
  const d=e.target.closest('#stkVwDel');if(d&&d.dataset.arm&&typeof stkVid!=='undefined'&&stkVid){const id=stkVid;setTimeout(()=>siseDrop(id),0)}},true);
document.addEventListener('click',e=>{if(!e.target.closest('#stkOk')||!SISE_BEFORE)return;const B=SISE_BEFORE;SISE_BEFORE=null;
  setTimeout(()=>{if(stkKey()!==B.k)return;const fresh=stkList().filter(x=>!B.ids.has(x.id));if(!fresh.length)return;const o=siseLoad();
    for(const s of fresh)if(!o.it[s.id])o.it[s.id]={a:siseGuess(s.name),d:s.day||siseToday(),n:String(s.name||'').slice(0,20),k:B.k,ts:Date.now()};
    siseSave(o);sisePaint();if(siseBig())return;const d=fresh[0].day||siseToday(),t=siseToday();
    const m=d.slice(0,7);setTimeout(()=>toast(`외식비 ${siseWon(siseStkWon(m))} 방어!`),900)},0)});
function siseDrop(id){if(stkList().some(x=>x.id===id))return;const o=siseLoad();if(!o.it[id])return;delete o.it[id];siseSave(o);sisePaint()}
/* 파티원이 내 스티커를 지운 경우 등: 지금 방 목록에 없는 내 기록은 빼요 */
function siseReconcile(){if(typeof VISIT!=='undefined'&&VISIT)return;const k=stkKey(),L=stkList(),have=new Set(L.map(x=>x.id)),o=siseLoad();let ch=false;
  for(const [id,x] of Object.entries(o.it)){if(x.k!==k||have.has(id))continue;delete o.it[id];ch=true}
  /* 스티커 이름·날짜를 나중에 고쳤으면 맞춰요 */
  for(const s of L){const x=o.it[s.id];if(x&&(x.d!==s.day||x.n!==String(s.name||'').slice(0,20))){x.d=s.day||x.d;x.n=String(s.name||'').slice(0,20);ch=true}}
  if(ch)siseSave(o)}
const siseBig=()=>document.documentElement.dataset.ui==='big';

/* ── 화면 ── */
let SISE_OPEN=false;
function siseLine(mon){const S=siseTotals(mon);return `${siseMonName(S.mon)} 외식비 약 <b>${siseWon(S.month)}</b> 방어!`}
function siseHTML(){const m=siseViewMon(),S=siseTotals(m),o=siseLoad();
  const rows=siseMeals(o).filter(x=>x.d.slice(0,7)===m).sort((a,b)=>b.d.localeCompare(a.d)||(b.ts||0)-(a.ts||0)).slice(0,31);
  return `<button type="button" class="ss-line" id="ssTog" aria-expanded="${SISE_OPEN}"><span class="ss-tt">오늘의 냉털 시세</span><span class="ss-v">${siseLine(m)}</span><span class="ss-car" aria-hidden="true">▾</span></button>
  <div class="ss-more" ${SISE_OPEN?'':'hidden'}>
    <dl class="ss-sum"><div class="is-main"><dt>${siseMonName(m)}</dt><dd>${siseWon(S.month)}</dd></div><div><dt>오늘</dt><dd>${siseWon(S.today)}</dd></div><div><dt>전체</dt><dd>${siseWon(S.all)}</dd></div></dl>
    <p class="t-caption ss-cap">${+m.slice(5,7)}월 스티커 ${S.n}장 · ${S.meals}끼 기준 · 하루 평균 약 ${siseWon(S.meals?Math.round(S.month/Math.max(1,new Set(siseMeals(o).filter(x=>x.d.slice(0,7)===m).map(x=>x.d)).size)/100)*100:0)}. 같은 날 같은 메뉴는 한 끼로 세요.</p>
    ${rows.length?`<ul class="ss-list">${rows.map(x=>`<li><span class="ss-n">${esc(x.n||'이름 없는 요리')}</span><span class="t-caption">${+x.d.slice(5,7)}.${+x.d.slice(8)}</span>
      <span class="ss-amt"><button type="button" class="ss-pm" data-ssa="${esc(x.id)}" data-ssd="-1000" aria-label="${esc(x.n||'요리')} 금액 1,000원 내리기">−</button><b>${siseWon(+x.a||0)}</b><button type="button" class="ss-pm" data-ssa="${esc(x.id)}" data-ssd="1000" aria-label="${esc(x.n||'요리')} 금액 1,000원 올리기">+</button></span></li>`).join('')}</ul>`:''}
    <div class="ss-fix"><input type="number" inputmode="numeric" id="ssAdj" step="1000" placeholder="오늘 보정 (예: 3000, -2000)" aria-label="오늘 금액 보정"><button type="button" class="chip" id="ssAdjGo">보정</button><button type="button" class="chip" id="ssReset">초기화</button></div>
  </div>`}
/* v141: 스티커 칸 · 홈의 시세 줄은 빼고, 스티커를 눌러 크게 볼 때만 작게 보여 줘요 */
function sisePaint(){document.querySelectorAll('#ssBox,.ss-mini').forEach(e=>e.remove());siseVwPaint()}
function siseVwPaint(){const t=document.querySelector('#stkVw .stk-vw-t');if(!t)return;let l=t.querySelector('.ss-vw');
  const id=typeof stkVid!=='undefined'?stkVid:'',s=id&&stkList().find(x=>x.id===id),show=!!s&&!siseBig()&&!(typeof VISIT!=='undefined'&&VISIT);
  if(!show){if(l)l.remove();return}if(!l){l=document.createElement('span');l.className='ss-vw';t.appendChild(l)}
  l.innerHTML=`외식비 ${siseWon(siseStkWon(String(s.day||siseToday()).slice(0,7)))} 방어!`}
/* v144: 그 달 스티커 개수 × 12,000원 */
function siseStkWon(m){try{return stkList().filter(x=>String(x.day||'').slice(0,7)===m).length*12000}catch(e){return 0}}
{const _ov=stkOpenView;stkOpenView=function(){const x=_ov.apply(this,arguments);try{siseVwPaint()}catch(e){}return x}}
document.addEventListener('click',e=>{const box=e.target.closest('#ssBox');if(!box)return;
  if(e.target.closest('#ssTog')){SISE_OPEN=!SISE_OPEN;playSfx('select');sisePaint();return}
  const pm=e.target.closest('[data-ssa]');if(pm){const o=siseLoad(),x=o.it[pm.dataset.ssa];if(!x)return;x.a=Math.max(0,Math.min(SISE_MAX,(+x.a||0)+(+pm.dataset.ssd)));siseSave(o);playSfx('tap');sisePaint();return}
  if(e.target.closest('#ssAdjGo')){const i=$('#ssAdj'),v=Math.round(+String(i.value).replace(/[^\d.-]/g,''));if(!v||Math.abs(v)>200000){playSfx('error');toast('보정할 금액을 숫자로 넣어 주세요');return}
    const o=siseLoad();o.adj.push({d:siseToday(),a:v});siseSave(o);i.value='';playSfx('success');toast(`오늘 금액을 ${v>0?'+':''}${siseWon(v)} 보정했어요`);sisePaint();return}
  const r=e.target.closest('#ssReset');if(r){if(!r.dataset.arm){r.dataset.arm='1';r.textContent='한 번 더 누르면 초기화';playSfx('tap');setTimeout(()=>{if(r.isConnected){r.dataset.arm='';r.textContent='초기화'}},3000);return}
    siseSave({it:{},adj:[]});playSfx('reject');toast('냉털 시세를 처음부터 다시 셀게요');sisePaint()}});
{const _rs=renderStk;renderStk=function(){const x=_rs.apply(this,arguments);try{siseReconcile();sisePaint()}catch(e){}return x}}
{const _rr=renderRecent;renderRecent=function(){const x=_rr.apply(this,arguments);try{sisePaint()}catch(e){}return x}}
try{sisePaint()}catch(e){}
/* v146: 홈의 음식 스티커 미리보기를 눌러도 크게 보기가 열려서 외식비 문구가 보여요 */
document.addEventListener('click',e=>{const g=e.target.closest('#mhRecent [data-stkgo]');if(!g||!g.dataset.stkgo)return;const id=g.dataset.stkgo;
  setTimeout(()=>{try{if(stkList().some(x=>x.id===id))stkOpenView(id)}catch(x){}},150)});
/* v151: 음식 스티커를 누르면 크게 보기 창 대신 스티커 위에 작은 말풍선 「외식비 N원 방어!」
   · 꾹 누르면 예전처럼 크게 보기 창(고치기 · 지우기)이 열려요 · 부모님 모드는 예전 그대로 */
function siseBubble(tile,id){const s=stkList().find(x=>x.id===id);if(!s)return;document.querySelectorAll('.ss-bub').forEach(b=>b.remove());
  const r=tile.getBoundingClientRect(),b=document.createElement('div');b.className='ss-bub';b.setAttribute('role','status');
  b.innerHTML=`외식비 <b>${siseWon(siseStkWon(String(s.day||siseToday()).slice(0,7)))}</b> 방어!`;document.body.appendChild(b);
  const w=b.offsetWidth,x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2));b.style.left=x+'px';b.style.top=(r.top+scrollY-b.offsetHeight-8)+'px';
  b.style.setProperty('--ax',(r.left+r.width/2-x)+'px');setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),260)},1800)}
const sbTile=e=>{const t=e.target.closest('#stkBoard [data-stk], #mhRecent [data-stkgo]');if(!t)return null;const id=t.dataset.stk||t.dataset.stkgo;return id?{t,id}:null};
/* 스티커판(게시물)은 easter.js가 한 번 누르기(통통) · 5번 연타(블로그 초안) · 꾹 누르기(크게 보기)를 맡아요 → 여기선 말풍선만 더해요.
   window 캡처라 easter.js보다 먼저 돌아요. 홈 미리보기 스티커는 이동하지 않고 말풍선만. */
window.addEventListener('click',e=>{if(siseBig())return;const x=sbTile(e);if(!x)return;
  if(x.t.dataset.stk){if(typeof EG_LP!=='undefined'&&EG_LP.done)return;siseBubble(x.t,x.id);return}
  e.preventDefault();e.stopImmediatePropagation();playSfx('select');siseBubble(x.t,x.id)},true);
document.addEventListener('contextmenu',e=>{if(sbTile(e))e.preventDefault()},true);
