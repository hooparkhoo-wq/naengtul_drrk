/* ── v413 파밍 → 「로또」 (v414 이름은 그냥 「로또」 · 2026-12-26 토요일이 1회) ──
   · 1~45 중 기본 번호 4개 + 보너스 1개 (한 게임 1,000원 · 한 회차에 최대 5게임 5,000원)
   · 추첨: 매주 토요일 20:45 (한국 시간) · 회차 = 2026-12-26(토) 20:45 를 1회로 한 주마다 +1
   · 당첨 번호는 회차 번호로 정해지는 공식으로 뽑아서 모두에게 같아요(인터넷 없이도 같은 결과)
   · 등수: 1등 4개 일치 · 2등 3개+보너스 · 3등 3개 · 4등 2개 · 5등 1개+보너스
   · v417 당첨금은 실제 로또(동행복권 6/45)와 같게: 4등 5만 원 · 5등 5천 원 고정,
     1~3등은 실제처럼 회차마다 달라요(최근 실제 범위: 1등 12억~26억 · 2등 4,000만~6,100만 · 3등 118만~150만)
   · 추첨이 끝난 회차는 「결과 확인」을 누르면 공이 하나씩 나오고, 당첨금이 보유자산에 들어가요(한 번만)
   · 저장: localStorage 'fridge-chef-lotto' = {purchasedTickets, lottoHistory, currentRound}
   · 기본/부모님 모드(큰 글씨)에서는 숨겨요
──────────────────────────────────────────────────────────────── */
(function(){
const LT_K='fridge-chef-lotto',PRICE=1000,MAX_GAMES=5,LETTERS='ABCDE';
const PRIZE={4:50000,5:5000};
const PR_RANGE={1:[1200000000,2600000000,10000],2:[40000000,61000000,10000],3:[1180000,1500000,10000]};
/* 회차마다 정해진 1~3등 당첨금(모두에게 같아요) */
function prizeOf(r,rank){if(!rank)return 0;if(PRIZE[rank])return PRIZE[rank];const [a,b,u]=PR_RANGE[rank];const x=seedRnd('naengtul-lotto-prize#'+r+'#'+rank)();return Math.round((a+(b-a)*x)/u)*u}
const RANK_TXT={1:'1등 · 4개 일치',2:'2등 · 3개+보너스',3:'3등 · 3개 일치',4:'4등 · 2개 일치',5:'5등 · 1개+보너스',0:'불일치'};
const MAIN_COL=['#EF5350','#F5C242','#4CAF6A','#3F7FE0'],BONUS_COL='#8E5CE6';
const isBig=()=>document.documentElement.dataset.ui==='big';
const pad=n=>String(n).padStart(2,'0');
const won=n=>Math.round(n).toLocaleString('ko-KR');
const krw=n=>{n=Math.round(n);if(n<1e8)return won(n);const e=Math.floor(n/1e8),m=Math.floor(n%1e8/1e4);return `${e}억${m?' '+m.toLocaleString('ko-KR')+'만':''}`};

/* ── 회차 · 시간 (한국 시간 기준) ── */
const BASE=Date.UTC(2026,11,26,11,45);   // 2026-12-26(토) 20:45 KST = 11:45 UTC → 1회
const WEEK=7*864e5;
const drawAt=r=>BASE+(r-1)*WEEK;
/* 지금 살 수 있는 회차 = 아직 추첨 안 한 가장 가까운 회차 */
const curRound=(t=Date.now())=>Math.max(1,Math.floor((t-BASE)/WEEK)+2-(t<BASE?1:0));
const isDrawn=r=>Date.now()>=drawAt(r);
const kst=t=>{const d=new Date(t+9*3600e3);return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),w:'일월화수목금토'[d.getUTCDay()],H:d.getUTCHours(),M:d.getUTCMinutes(),S:d.getUTCSeconds()}};
const fmtT=(t,sec)=>{const k=kst(t);return `${k.y}/${pad(k.m)}/${pad(k.d)} (${k.w}) ${pad(k.H)}:${pad(k.M)}${sec?':'+pad(k.S):''}`};

/* ── 번호 뽑기 ── */
function generateRandomNumbers(count=4,bonus=1,rnd=Math.random,keep){const pool=[];for(let i=1;i<=45;i++)pool.push(i);
  const take=n=>{const i=Math.floor(rnd()*pool.length);return pool.splice(i,1)[0]};
  const main=(keep&&keep.n||[]).slice(0,count);main.forEach(x=>{const i=pool.indexOf(x);if(i>=0)pool.splice(i,1)});
  let b=keep&&keep.b?keep.b:0;if(b){const i=pool.indexOf(b);if(i>=0)pool.splice(i,1)}
  while(main.length<count)main.push(take());if(bonus&&!b)b=take();
  return {n:main.sort((a,c)=>a-c),b}}
/* 회차마다 정해진 당첨 번호 (cyrb53 해시 → mulberry32) */
function seedRnd(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);let a=h1>>>0;
  return ()=>{a=a+0x6D2B79F5|0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const WIN={};
function winOf(r){if(!WIN[r])WIN[r]=generateRandomNumbers(4,1,seedRnd('naengtul-lotto-4+1#'+r));return WIN[r]}
/* 당첨 판정 */
function checkWinning(ticket,winningNumbers,winningBonus,round){const m=ticket.n.filter(x=>winningNumbers.includes(x)).length,bm=ticket.b===winningBonus;
  const rank=m===4?1:m===3&&bm?2:m===3?3:m===2?4:m===1&&bm?5:0;return {rank,match:m,bonus:bm,prize:prizeOf(round||0,rank)}}

/* ── 저장 ── */
let L=null,L_T=0;
function lt(){if(L)return L;let o=null;try{o=JSON.parse(localStorage.getItem(LT_K)||'null')}catch(e){}o=o&&typeof o==='object'?o:{};
  const okT=t=>t&&Number.isInteger(t.round)&&Array.isArray(t.games)&&t.games.every(g=>Array.isArray(g.n)&&g.n.length===4&&g.b);
  if(o.v!==2){const fix=a=>(Array.isArray(a)?a:[]).map(t=>t&&Number.isInteger(t.round)?{...t,round:t.round-103}:t).filter(t=>t&&t.round>=1);o.purchasedTickets=fix(o.purchasedTickets);o.lottoHistory=fix(o.lottoHistory)}
  L={v:2,purchasedTickets:Array.isArray(o.purchasedTickets)?o.purchasedTickets.filter(okT):[],lottoHistory:Array.isArray(o.lottoHistory)?o.lottoHistory.filter(okT).slice(0,30):[],currentRound:curRound()};return L}
function ltSave(now){clearTimeout(L_T);const w=()=>{try{L.currentRound=curRound();localStorage.setItem(LT_K,JSON.stringify(L))}catch(e){}};if(now)w();else L_T=setTimeout(w,400)}
const gamesIn=r=>lt().purchasedTickets.filter(t=>t.round===r).reduce((s,t)=>s+t.games.length,0)+lt().lottoHistory.filter(t=>t.round===r).reduce((s,t)=>s+t.games.length,0);

/* ── 화면 상태 ── */
const UI={mode:'mix',sel:[],qty:1,view:null,reveal:null,revealN:0,lastPick:null};
PXM.tTicket=['............','............','KKKKKKKKKKKK','K...K......K','K...K......K','....K.......','....K.......','K...K......K','K...K......K','KKKKKKKKKKKK','............','............'];
const cash=()=>(typeof CO==='object'&&CO.b)||0;
const ball=(x,col,cls='')=>`<i class="lt-ball${cls?' '+cls:''}" style="${col?`background:${col}`:''}">${pad(x)}</i>`;

function boardHTML(){const auto=UI.mode==='auto';let h='';for(let i=1;i<=45;i++){const k=UI.sel.indexOf(i);const col=k<0?'':k<4?MAIN_COL[k]:BONUS_COL;
    h+=`<button type="button" class="lt-n${k>=0?' on':''}${k===4?' bonus':''}" data-ltn="${i}"${col?` style="background:${col}!important"`:''}${auto?' disabled':''}>${k===4?'<s>+</s>':''}${i}</button>`}
  return `<div class="lt-board${auto?' is-auto':''}">${h}</div>`}
function myNumsHTML(){const H=[...lt().purchasedTickets,...lt().lottoHistory].sort((a,b)=>b.t-a.t).flatMap(t=>t.games.map(g=>({g,r:t.round}))).slice(0,6);
  if(!H.length)return '<p class="lt-empty">아직 산 번호가 없어요</p>';
  return `<div class="lt-mine">${H.map(({g,r},i)=>`<button type="button" class="lt-mrow" data-ltuse="${g.n.join(',')}|${g.b}"><span class="lt-mr">${r}회</span>${g.n.map((x,j)=>ball(x,MAIN_COL[j],'sm')).join('')}<em>+</em>${ball(g.b,BONUS_COL,'sm')}</button>`).join('')}</div>`}
function buyHTML(){const r=curRound(),left=MAX_GAMES-gamesIn(r);const sel=UI.sel;
  const hint=UI.mode==='auto'?'번호 5개를 모두 자동으로 뽑아요':UI.mode==='mine'?'지난 번호를 누르면 번호판에 들어가요':sel.length<5?`${sel.length<4?'기본 '+(4-sel.length)+'개':''}${sel.length<4?' · ':''}보너스 1개 ${sel.length<4?'더':''} 고르면 돼요 · 비운 칸은 자동`:'번호를 다 골랐어요';
  return `<section class="lt-card">
    <h3 class="lt-h">${pxi('tTicket')}<b>로또</b><span>제 ${r}회</span></h3>
    <div class="lt-modes" role="tablist">${[['mix','혼합선택'],['auto','자동번호발급'],['mine','나의로또번호']].map(([k,n])=>`<button type="button" role="tab" class="lt-mode${UI.mode===k?' on':''}" data-ltmode="${k}" aria-selected="${UI.mode===k}">${n}</button>`).join('')}</div>
    ${UI.mode==='mine'?myNumsHTML():''}
    ${boardHTML()}
    <p class="lt-hint">${hint}</p>
    <div class="lt-ctl"><button type="button" class="lt-b" data-ltreset>초기화</button>
      <label class="lt-qty"><select data-ltqty aria-label="적용수량">${[1,2,3,4,5].map(n=>`<option value="${n}"${UI.qty===n?' selected':''}${n>left?' disabled':''}>${n}장</option>`).join('')}</select></label></div>
    <button type="button" class="lt-buy" data-ltbuy${left<=0?' disabled':''}>${left<=0?'이번 회차는 다 샀어요':`구매하기 (${pxi('coin')} ${won(PRICE*Math.min(UI.qty,left))})`}</button>
    <p class="lt-foot">이번 회차 ${MAX_GAMES-left}/${MAX_GAMES}게임 · 보유 ${won(cash())}원</p>
  </section>`}

function cdHTML(r){const ms=Math.max(0,drawAt(r)-Date.now());const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4),s=Math.floor(ms%6e4/1e3);
  return `<div class="lt-cd" data-ltcd="${r}"><span>추첨까지</span><b>${d?`D-${d}`:'D-Day'}</b><b>${pad(h)}</b><i>:</i><b>${pad(m)}</b><i>:</i><b>${pad(s)}</b></div>`}
function receiptHTML(t,opt={}){const r=t.round,drawn=isDrawn(r),W=drawn?winOf(r):null;const show=!!(drawn&&(t.done||opt.reveal));const n=opt.revealN==null?5:opt.revealN;
  let total=0;const rows=t.games.map((g,i)=>{const res=W?checkWinning(g,W.n,W.b,r):null;if(show&&res)total+=res.prize;
    const balls=g.n.map((x,j)=>ball(x,show&&W.n.includes(x)?MAIN_COL[W.n.indexOf(x)]:'',show&&W.n.includes(x)?'':'off')).join('')+`<em>+</em>`+ball(g.b,show&&g.b===W.b?BONUS_COL:'',show&&g.b===W.b?'':'off');
    return `<li class="lt-row"><b class="lt-l">${LETTERS[i]}</b>${show?`<span class="lt-badge${res.rank?' win':''}">${res.rank?'당첨':'낙첨'}</span>`:'<span class="lt-badge wait">대기</span>'}<span class="lt-balls">${balls}</span>${show?`<span class="lt-res">${RANK_TXT[res.rank]}</span><span class="lt-amt">${pxi('coin')} ${krw(res.prize)}</span>`:''}</li>`}).join('');
  const wl=W?W.n.map((x,j)=>j<n?ball(x,MAIN_COL[j],'pop'):'<i class="lt-ball q">?</i>').join('')+'<em>+</em>'+(n>=5?ball(W.b,BONUS_COL,'pop'):'<i class="lt-ball q">?</i>'):'';
  return `<div class="lt-rc${opt.reveal?' is-rev':''}">
    <div class="lt-rh"><b>로또</b><span>제 ${r}회</span></div>
    <p class="lt-meta">발행일: ${fmtT(t.t,true)}<br>추첨일: ${fmtT(drawAt(r))}</p>
    ${drawn?`<p class="lt-win"><span>이번 회차 당첨번호</span>${show||opt.reveal?wl:''}</p>`:cdHTML(r)}
    <ol class="lt-rows">${rows}</ol>
    ${show?`<div class="lt-sum"><span>당첨금액 합계</span><b>${pxi('coin')} ${krw(total)} <small>(${won(total)}원)</small></b></div><p class="lt-note">${t.done?'당첨금 자동 지급 완료':'당첨금이 보유자산에 들어가요'}</p>`:drawn?`<button type="button" class="lt-buy" data-ltcheck="${esc(t.id)}">결과 확인</button>`:'<p class="lt-note">추첨 대기 중</p>'}
  </div>`}
function resultHTML(){const P=lt().purchasedTickets.slice().sort((a,b)=>a.round-b.round||a.t-b.t),H=lt().lottoHistory;
  /* 지금 보여 줄 영수증: 고른 것 → 결과 안 본 지난 회차 → 이번 회차 → 가장 최근 기록 */
  let t=UI.view&&[...P,...H].find(x=>x.id===UI.view);if(!t)t=P.find(x=>isDrawn(x.round))||P.find(x=>!isDrawn(x.round))||H[0];
  const list=[...P,...H].sort((a,b)=>b.t-a.t).slice(0,10);
  return `<section class="lt-card">
    <h3 class="lt-h">${pxi('tTicket')}<b>당첨 결과 확인</b>${t?`<span>제 ${t.round}회</span>`:''}</h3>
    ${t?receiptHTML(t,UI.reveal===t.id?{reveal:true,revealN:UI.revealN}:{}):`<p class="lt-empty">산 로또가 없어요</p>${cdHTML(curRound())}`}
    ${list.length>1?`<div class="lt-hist">${list.map(x=>`<button type="button" class="lt-hb${t&&x.id===t.id?' on':''}" data-ltview="${esc(x.id)}">${x.round}회 · ${x.games.length}게임${x.done?` · ${krw(x.prize||0)}`:isDrawn(x.round)?' · 결과 확인':''}</button>`).join('')}</div>`:''}
  </section>`}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function ltPaint(){const sec=document.getElementById('cfLotto');if(!sec||sec.hidden)return;if(isBig()){sec.innerHTML='';return}
  const y=sec.querySelector('.lt-qty select');sec.innerHTML=buyHTML()+resultHTML()}
/* 1초마다 카운트다운만 바꿔요 */
setInterval(()=>{const sec=document.getElementById('cfLotto');if(!sec||sec.hidden||document.hidden)return;
  let need=false;sec.querySelectorAll('[data-ltcd]').forEach(el=>{const r=+el.dataset.ltcd;if(isDrawn(r))need=true;else el.outerHTML=cdHTML(r)});if(need)ltPaint()},1000);

/* ── 사기 ── */
function buy(){if(typeof VISIT!=='undefined'&&VISIT){toast('내 홈피에서 살 수 있어요');return}
  const r=curRound(),left=MAX_GAMES-gamesIn(r),q=Math.min(UI.qty,left);if(q<=0){toast('이번 회차는 5게임까지 살 수 있어요');return}
  if(cash()<PRICE*q){toast('원이 모자라요');try{playSfx('error')}catch(e){}return}
  const keep=UI.mode==='auto'?null:{n:UI.sel.slice(0,4),b:UI.sel[4]||0};
  const games=[];for(let i=0;i<q;i++){const g=generateRandomNumbers(4,1,Math.random,keep);games.push({n:g.n,b:g.b,auto:!keep||keep.n.length<4||!keep.b})}
  if(!coSpend(PRICE*q,`로또 · 제 ${r}회 ${q}게임`)){toast('원이 모자라요');return}
  const t={id:'L'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),round:r,t:Date.now(),games};lt().purchasedTickets.push(t);ltSave(true);
  UI.sel=[];UI.view=t.id;UI.reveal=null;try{playSfx('success')}catch(e){}toast(`제 ${r}회 ${q}게임을 샀어요 · 토요일 20:45 추첨`);ltPaint()}
/* ── 결과 확인 (공이 하나씩) ── */
function check(id){const P=lt().purchasedTickets,t=P.find(x=>x.id===id);if(!t||!isDrawn(t.round))return;
  UI.view=id;UI.reveal=id;UI.revealN=0;ltPaint();
  const step=()=>{UI.revealN++;try{playSfx('tap')}catch(e){}ltPaint();if(UI.revealN<5)setTimeout(step,450);else setTimeout(finish,500)};setTimeout(step,350);
  function finish(){const W=winOf(t.round);let sum=0;t.games.forEach(g=>{const r=checkWinning(g,W.n,W.b,t.round);g.rank=r.rank;g.prize=r.prize;sum+=r.prize});
    t.done=1;t.prize=sum;t.win=W;lt().purchasedTickets=P.filter(x=>x!==t);lt().lottoHistory.unshift(t);lt().lottoHistory=lt().lottoHistory.slice(0,30);ltSave(true);
    if(sum>0){try{coEarn('lotto:'+t.id,sum,`로또 · 제 ${t.round}회 당첨`)}catch(e){}try{playSfx('success')}catch(e){}toast(`당첨! ${krw(sum)}원이 들어왔어요`);const sec=document.getElementById('cfLotto');sec&&sec.classList.add('lt-fx');setTimeout(()=>sec&&sec.classList.remove('lt-fx'),1600)}
    else{try{playSfx('reject')}catch(e){}toast('아쉽게도 낙첨이에요')}
    UI.reveal=null;ltPaint()}}

/* ── 이벤트 ── */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#cfLotto [data-ltn],#cfLotto [data-ltmode],#cfLotto [data-ltreset],#cfLotto [data-ltauto],#cfLotto [data-ltbuy],#cfLotto [data-ltcheck],#cfLotto [data-ltview],#cfLotto [data-ltuse]');if(!t)return;
  const d=t.dataset;const tap=()=>{try{playSfx('tap')}catch(x){}};
  if(d.ltn){const n=+d.ltn,i=UI.sel.indexOf(n);if(i>=0)UI.sel.splice(i,1);else{if(UI.sel.length>=5){toast('5개까지 고를 수 있어요 · 지우려면 다시 누르세요');return}UI.sel.push(n)}tap();ltPaint();return}
  if(d.ltmode){UI.mode=d.ltmode;if(d.ltmode==='auto')UI.sel=[];tap();ltPaint();return}
  if(d.ltreset!==undefined){UI.sel=[];tap();ltPaint();return}
  if(d.ltauto!==undefined){const keep={n:UI.sel.slice(0,4),b:UI.sel[4]||0};const g=generateRandomNumbers(4,1,Math.random,keep.n.length||keep.b?keep:null);
    /* 고른 순서 유지 + 빈칸만 채우기 */const s=UI.sel.slice(0,4);g.n.forEach(x=>{if(!s.includes(x)&&s.length<4)s.push(x)});UI.sel=[...s,keep.b||g.b];tap();ltPaint();return}
  if(d.ltuse){const [a,b]=d.ltuse.split('|');UI.sel=[...a.split(',').map(Number),+b];UI.mode='mix';tap();ltPaint();return}
  if(d.ltbuy!==undefined){if(t.disabled)return;buy();return}
  if(d.ltcheck){check(d.ltcheck);return}
  if(d.ltview){UI.view=d.ltview;UI.reveal=null;tap();ltPaint();return}},true);
document.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('#cfLotto [data-ltqty]')){UI.qty=Math.max(1,Math.min(5,+e.target.value||1))}});

/* ── 파밍 오른쪽 탭에 「로또」 ── */
(function mount(){const pg=document.getElementById('pgCoin'),tabs=pg&&pg.querySelector('.shop-tabs');if(!tabs)return;
  if(!tabs.querySelector('[data-shopt=lotto]')){const b=document.createElement('button');b.type='button';b.className='chip lt-tab';b.setAttribute('role','tab');b.dataset.shopt='lotto';b.innerHTML=`${pxi('tTicket')}<span class="cf-rl">로또</span>`;const m=tabs.querySelector('[data-shopt=mkt]');m?m.after(b):tabs.appendChild(b)}
  if(!document.getElementById('cfLotto')){const sec=document.createElement('section');sec.id='cfLotto';sec.className='shop-pane';sec.hidden=true;(pg.querySelector('.cf-main')||pg).appendChild(sec)}})();
{const _st=shopTab;shopTab=function(t){const r=_st.apply(this,arguments);try{const sec=document.getElementById('cfLotto');if(sec){sec.hidden=SHOP_T!=='lotto';if(SHOP_T==='lotto'){['#cfShop','#cfMis','#cfMkt','#cfStk','#cfWork'].forEach(q=>{const x=document.querySelector(q);if(x)x.hidden=true});lt().currentRound=curRound();ltSave();ltPaint()}}}catch(e){}return r}}
window.ltPaint=ltPaint;window.generateRandomNumbers=generateRandomNumbers;window.checkWinning=checkWinning;

/* ── 모양 ── */
const st=document.createElement('style');st.textContent=`
#cfLotto{display:flex;flex-direction:column;gap:12px}#cfLotto[hidden]{display:none!important}
html[data-ui=big] #pgCoin [data-shopt=lotto],html[data-ui=big] #cfLotto{display:none!important}
html body #cfLotto,html body #cfLotto *{font-family:"Pretendard",-apple-system,"Apple SD Gothic Neo",sans-serif!important;letter-spacing:-.01em}
.lt-card{background:#fff;border:1px solid #EDEDED;border-radius:16px;padding:14px 12px}
.lt-h{display:flex;align-items:center;gap:6px;margin:0 0 10px;font-size:13px}.lt-h .pxi{width:16px;height:16px;color:#E5484D}.lt-h b{font-weight:800}.lt-h span{margin-left:auto;font-size:11px;font-weight:600;color:#888}
.lt-modes{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:10px}
html body #cfLotto .lt-mode{min-height:0!important;padding:8px 4px!important;border:1px solid #EDEDED!important;border-radius:10px!important;background:#FAFAFA!important;color:#666!important;font-size:11px!important;font-weight:600!important;box-shadow:none!important}
html body #cfLotto .lt-mode.on{background:#EF6B6B!important;border-color:#EF6B6B!important;color:#fff!important}
.lt-board{display:grid;grid-template-columns:repeat(7,28px);justify-content:center;gap:4px 6px}
html body #cfLotto .lt-n{position:relative;width:28px;height:28px;min-height:0!important;padding:0!important;border:1px solid #E6E6E6!important;border-radius:7px!important;background:#fff!important;color:#333!important;font-size:11px!important;font-weight:600!important;box-shadow:0 1px 0 #EDEDED!important;font-variant-numeric:tabular-nums}
html body #cfLotto .lt-n.on{color:#fff!important;border-color:transparent!important;clip-path:polygon(25% 0,75% 0,100% 25%,100% 75%,75% 100%,25% 100%,0 75%,0 25%);border-radius:0!important;box-shadow:none!important}
.lt-n s{position:absolute;top:0;left:0;right:0;text-decoration:none;font-size:7px;line-height:1}
.lt-board.is-auto{opacity:.45}
.lt-hint{margin:8px 0 0;font-size:10.5px;color:#999;text-align:center}
.lt-ctl{display:flex;align-items:center;gap:6px;margin-top:10px}
html body #cfLotto .lt-b{min-height:0!important;height:28px;padding:0 10px!important;border:1px solid #E6E6E6!important;border-radius:8px!important;background:#fff!important;color:#555!important;font-size:11px!important;font-weight:600!important;box-shadow:none!important}
.lt-qty{margin-left:auto;display:flex;align-items:center;gap:5px;font-size:11px;color:#888}
html:not([data-ui=big]) body #cfLotto .lt-qty select{height:28px!important;min-height:0!important;padding:0 20px 0 9px!important;border:1px solid #E6E6E6!important;border-radius:8px!important;background-color:#fff!important;font-size:11px!important;line-height:1.2!important;font-weight:600!important;color:#222}
html body #cfLotto .lt-buy{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;margin-top:8px;min-height:0!important;height:36px;padding:0 12px!important;border:0!important;border-radius:10px!important;background:var(--accent-point)!important;color:var(--on-accent)!important;font-size:12px!important;font-weight:700!important;box-shadow:none!important}
html body #cfLotto .lt-buy:disabled{opacity:.45}
.lt-buy .pxi{width:12px;height:12px}.lt-amt .pxi,.lt-sum .pxi{width:14px;height:14px}
.lt-foot{margin:8px 0 0;font-size:10.5px;color:#999;text-align:center}
.lt-mine{display:flex;flex-direction:column;gap:4px;margin-bottom:10px}
html body #cfLotto .lt-mrow{display:flex;align-items:center;gap:3px;min-height:0!important;padding:6px 8px!important;border:1px solid #EDEDED!important;border-radius:10px!important;background:#FAFAFA!important;box-shadow:none!important}
.lt-mr{font-size:10px;color:#999;margin-right:4px;min-width:30px;text-align:left}
.lt-ball{display:inline-grid;place-items:center;width:24px;height:24px;flex:none;color:#fff;font-style:normal;font-size:11px;font-weight:800;clip-path:polygon(25% 0,75% 0,100% 25%,100% 75%,75% 100%,25% 100%,0 75%,0 25%);background:#888;font-variant-numeric:tabular-nums}
.lt-ball.sm{width:20px;height:20px;font-size:10px}
.lt-ball.off{background:#F1F1F1;color:#999}
.lt-ball.q{background:#E8E8E8;color:#AAA}
.lt-ball.pop{animation:ltPop .35s ease-out}
@keyframes ltPop{0%{transform:scale(.2) rotate(-40deg)}70%{transform:scale(1.2)}100%{transform:none}}
#cfLotto em{font-style:normal;color:#AAA;font-size:11px;margin:0 1px}
.lt-rc{border:1px dashed #DDD;border-radius:12px;padding:12px 10px;background:#FFFEFA}
.lt-rh{display:flex;align-items:baseline;gap:8px;padding-bottom:4px}.lt-rh b{font-size:17px;font-weight:900}.lt-rh span{font-size:15px;font-weight:800;padding-left:8px;border-left:1px solid #DDD}
.lt-meta{margin:0 0 8px;font-size:10px;color:#999;line-height:1.5}
.lt-win{display:flex;align-items:center;flex-wrap:wrap;gap:3px;margin:0 0 8px;padding-bottom:8px;border-bottom:1px dashed #DDD}.lt-win span{width:100%;font-size:11px;font-weight:700;color:#444;margin-bottom:2px}
.lt-rows{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}
.lt-row{display:grid;grid-template-columns:14px 34px 1fr;grid-template-areas:"l b balls" ". . res";align-items:center;column-gap:6px;row-gap:2px}
.lt-l{grid-area:l;font-size:12px;font-weight:800}
.lt-badge{grid-area:b;justify-self:start;padding:2px 6px;border-radius:6px;background:#F1F1F1;color:#999;font-size:10px;font-weight:700}.lt-badge.win{background:var(--accent-point);color:var(--on-accent)}.lt-badge.wait{background:#F5F5F5;color:#BBB}
.lt-balls{grid-area:balls;display:flex;align-items:center;gap:2px}.lt-balls .lt-ball{width:22px;height:22px;font-size:10px}
.lt-res{grid-area:res;font-size:10px;color:#888}.lt-amt{grid-area:res;justify-self:end;display:inline-flex;align-items:center;gap:3px;font-size:12px;font-weight:800}
.lt-sum{display:flex;align-items:center;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:1px dashed #CCC}.lt-sum span{font-size:12px;font-weight:700}.lt-sum b{display:inline-flex;align-items:center;gap:3px;font-size:15px;font-weight:900}.lt-sum small{font-size:11px;font-weight:600;color:#888}
.lt-note{margin:6px 0 0;font-size:10px;color:#AAA;text-align:center}
.lt-cd{display:flex;align-items:center;justify-content:center;gap:4px;margin:4px 0 10px;padding:10px 6px;border-radius:10px;background:#F7F7F7}.lt-cd span{font-size:10.5px;color:#999;margin-right:4px}.lt-cd b{min-width:26px;padding:4px 5px;border-radius:6px;background:#222;color:#fff;font-size:13px;font-weight:800;text-align:center;font-variant-numeric:tabular-nums}.lt-cd i{font-style:normal;color:#999;font-weight:800}
.lt-empty{margin:6px 0 10px;text-align:center;font-size:11px;color:#AAA}
.lt-hist{display:flex;gap:4px;overflow-x:auto;margin-top:10px;scrollbar-width:none}.lt-hist::-webkit-scrollbar{display:none}
html body #cfLotto .lt-hb{flex:none;min-height:0!important;padding:5px 9px!important;border:1px solid #EDEDED!important;border-radius:999px!important;background:#fff!important;color:#777!important;font-size:10.5px!important;font-weight:600!important;box-shadow:none!important}
html body #cfLotto .lt-hb.on{background:#222!important;border-color:#222!important;color:#fff!important}
#cfLotto.lt-fx .lt-rc{animation:ltWin 1.5s ease-out}
@keyframes ltWin{0%{box-shadow:0 0 0 0 rgba(217,242,61,.9)}40%{box-shadow:0 0 0 10px rgba(217,242,61,.35)}100%{box-shadow:0 0 0 0 rgba(217,242,61,0)}}
`;document.head.appendChild(st);
})();
