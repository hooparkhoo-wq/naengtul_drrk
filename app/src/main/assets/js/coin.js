/* ── v239 코인 경제 · 구매 해금 · 클릭형 접기 ──
   원장 localStorage 'fridge-chef-coin' (인메모리 CO + 디바운스 저장)
     b: 잔액 · log: [[시각, 증감, 내용]] 최근 30개 · got: {보상 키: 1} 중복 지급 방지
     own: {cat: {품종: 1}, gal: {갤러리 id: 1}} 구매한 것 · cc: {파티 id: 확정 품종} · pass: 고양이 변경권 개수
     q: {d: 날짜, ing, cook, plan} 오늘의 의뢰 · wk: {w: 주차, n: 이번 주 내가 턴 재료 수} · dn: {d: 날짜, n: 임박 재료 보너스 횟수}
   벌기: 오늘의 의뢰 3종(각 10, 모두 +15) · 임박(D-0~3) 재료 소진 5(하루 5번) · 주간 파티 냉털 10/30/60 → 20/40/80 · 스티커·레시피 수집 구간 · 첫 시작 30
   쓰기: 고양이 품종 40 · 변경권 60(파티에서 확정한 고양이를 한 번 더 바꾸기) · 갤러리 캐릭터 30 · 갤러리 미니룸 50 (산 것 · 내가 올린 것은 무료, 환불 없음)
   잠금: 놀러 간 방(VISIT)에서는 받기 · 구매 · 적용 · 고양이 변경 모두 막아요 · 부모님 모드에는 코인 화면이 없어요
   그림: 7×7 정수 격자 도트(캔버스) · 얇은 선 · 그림자/광택 없음 */
const CO_K='fridge-chef-coin',CO_PRICE={cat:40,pass:60,char:30,room:50,rc:20};
let CO=(()=>{try{const o=JSON.parse(localStorage.getItem(CO_K)||'{}');return {b:Math.max(0,+o.b||0),log:Array.isArray(o.log)?o.log.slice(0,30):[],got:o.got&&typeof o.got==='object'?o.got:{},own:{cat:(o.own&&o.own.cat)||{},gal:(o.own&&o.own.gal)||{}},cc:o.cc&&typeof o.cc==='object'?o.cc:{},pass:Math.max(0,+o.pass||0),q:o.q||{},wk:o.wk||{w:'',n:0},dn:o.dn||{d:'',n:0}}}catch(e){return {b:0,log:[],got:{},own:{cat:{},gal:{}},cc:{},pass:0,q:{},wk:{w:'',n:0},dn:{d:'',n:0}}}})();
let CO_TM=0;
function coSave(){if(typeof lsDefer==='function'){try{lsDefer(CO_K,CO);return}catch(e){}}clearTimeout(CO_TM);CO_TM=setTimeout(()=>{try{localStorage.setItem(CO_K,JSON.stringify(CO))}catch(e){}},400)}
const coBig=()=>document.documentElement.dataset.ui==='big';
const coVisit=()=>typeof VISIT!=='undefined'&&!!VISIT;
const coDay=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const coWeek=()=>{const d=new Date();const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()+'-W'+String(Math.ceil(((t-y)/864e5+1)/7)).padStart(2,'0')};
/* 지급(같은 키는 한 번만) · 차감 */
function coEarn(key,amt,label){if(coVisit()||!amt)return false;if(key){if(CO.got[key])return false;CO.got[key]=1}CO.b+=amt;CO.log.unshift([Date.now(),amt,label]);CO.log=CO.log.slice(0,30);coSave();coPaint();
  if(!coBig()){try{toast(`${coIconText()} +${amt}코인 · ${label}`)}catch(e){}}return true}
function coSpend(amt,label){if(CO.b<amt)return false;CO.b-=amt;CO.log.unshift([Date.now(),-amt,label]);CO.log=CO.log.slice(0,30);coSave();coPaint();return true}
const coIconText=()=>'🪙';
/* 도트 코인 아이콘 */
/* v240: 사용자가 준 도트 코인(20×23, 배경만 투명하게) */
const coImg=()=>`<img class="co-ic" src="img/coin.png" width="14" height="16" alt="" aria-hidden="true">`;
const coBadge=n=>`<span class="co-badge">${coImg()}${n}</span>`;
/* ── 오늘의 의뢰 ── */
const CO_Q=[['ing','냉장고에 재료 넣기'],['cook','바로 되는 레시피 열어 보기'],['plan','식단에 한 끼 넣기']];
function coQ(){const d=coDay();if(CO.q.d!==d)CO.q={d,ing:0,cook:0,plan:0};return CO.q}
function coQuest(k){if(coVisit())return;const q=coQ();if(q[k])return;q[k]=1;coSave();const n=CO_Q.find(x=>x[0]===k);coEarn('q:'+q.d+':'+k,10,`오늘의 의뢰 · ${n?n[1]:k}`);
  if(CO_Q.every(x=>q[x[0]]))coEarn('q:'+q.d+':all',15,'오늘의 의뢰 모두 완료')}
{const _ai=addIngs;addIngs=function(list){const before=st.ing.size;const r=_ai.apply(this,arguments);try{if(st.ing.size>before&&!coVisit())coQuest('ing')}catch(e){}return r}}
{const _ap=addPlan;addPlan=function(){const r=_ap.apply(this,arguments);try{if(r!=='dup'&&r!=='full'&&!coVisit())coQuest('plan')}catch(e){}return r}}
{const _rdC=renderDetail;renderDetail=function(e){_rdC.apply(this,arguments);try{if(e&&e.r&&!e.reqMiss.length&&e.used.length&&!coVisit())coQuest('cook')}catch(x){}}}
/* ── 임박 재료 소진 · 주간 냉털 ── */
{const _ri=removeIng;removeIng=function(x){let left=null;try{left=typeof dleft==='function'?dleft(x):null}catch(e){}const had=st.ing.has(x);const r=_ri.apply(this,arguments);
  try{if(had&&!coVisit()&&!(left!==null&&left<0)){const w=coWeek();if(CO.wk.w!==w)CO.wk={w,n:0};CO.wk.n++;coSave();coWeekPub();
      if(left!==null&&left>=0&&left<=3){const d=coDay();if(CO.dn.d!==d)CO.dn={d,n:0};if(CO.dn.n<5){CO.dn.n++;coEarn('dn:'+d+':'+x,5,`임박 재료 다 썼어요 · ${String(x).slice(0,8)}`)}}
      coWeekCheck()}}catch(e){}return r}}
let CO_PUBT=0;
async function coWeekPub(){try{if(!PARTY.id||coVisit())return;if(Date.now()-CO_PUBT<60000){setTimeout(coWeekPub,61000-(Date.now()-CO_PUBT));return}CO_PUBT=Date.now();const be=await backend();await be.setFields(PARTY.id,[[['ntc',be.uid],{w:CO.wk.w,n:CO.wk.n}]])}catch(e){}}
function coWeekTotal(){const w=coWeek();let n=CO.wk.w===w?CO.wk.n:0;try{if(PARTY.id&&PARTY.__ntc){const me=me_();for(const [u,v] of Object.entries(PARTY.__ntc))if(u!==me&&v&&v.w===w)n+=+v.n||0}}catch(e){}return n}
function coWeekCheck(){if(coVisit())return;const w=coWeek(),n=coWeekTotal(),who=PARTY.id?'파티':'나';[[10,20],[30,40],[60,80]].forEach(([g,a])=>{if(n>=g)coEarn(`wk:${w}:${g}:${PARTY.id||'solo'}`,a,`이번 주 ${who} 냉털 ${g}개 달성`)})}
{const _arC=applyRemote;applyRemote=function(d){try{if(d&&typeof d==='object')PARTY.__ntc=d.ntc&&typeof d.ntc==='object'?d.ntc:{}}catch(e){}const r=_arC.apply(this,arguments);try{coWeekCheck()}catch(e){}return r}}
/* ── 수집률 구간 ── */
function coStkN(){try{const S=new Set();for(const k of Object.keys(localStorage)){if(!/^fridge-chef-stk:/.test(k)||/:room:/.test(k))continue;for(const x of (JSON.parse(localStorage.getItem(k)||'[]')||[]))if(x&&x.id)S.add(x.id)}return S.size}catch(e){return 0}}
function coCollect(){if(coVisit())return;const s=coStkN();[[5,20],[15,40],[30,80],[60,150]].forEach(([g,a])=>{if(s>=g)coEarn('col:stk:'+g,a,`음식 스티커 ${g}장 모으기`)});
  let m=0;try{m=MY.length}catch(e){}[[10,20],[30,40],[60,80]].forEach(([g,a])=>{if(m>=g)coEarn('col:my:'+g,a,`레시피 ${g}개 모으기`)})}
/* ── 미니홈피 프로필: 「● N」 하나만, 누르면 팝오버 ── */
function coPaint(){try{document.querySelectorAll('.co-chip b').forEach(b=>b.textContent=String(CO.b));const p=document.getElementById('coPop');if(p&&p.dataset.k==='main')coPopMain(p)}catch(e){}}
{const _rpC=renderProfile;renderProfile=function(){_rpC.apply(this,arguments);try{const box=$('#mhProf');if(!box)return;box.querySelectorAll('.co-chip').forEach(x=>x.remove());if(coBig()||coVisit())return;const nm=box.querySelector('.mh-name');
    nm&&nm.insertAdjacentHTML('beforeend',` <button type="button" class="co-chip" aria-label="내 코인 ${CO.b}개 · 자세히 보기">${coImg()}<b>${CO.b}</b></button>`)}catch(e){}}}
function coPopClose(){const p=document.getElementById('coPop');p&&p.remove()}
function coPopAt(anchor,k,html){coPopClose();const p=document.createElement('div');p.id='coPop';p.className='co-pop';p.dataset.k=k;p.setAttribute('role','dialog');p.innerHTML=html;document.body.appendChild(p);
  const r=anchor.getBoundingClientRect(),w=Math.min(300,innerWidth-24);p.style.width=w+'px';p.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2))+'px';p.style.top=(r.bottom+scrollY+6)+'px';return p}
function coPopMain(p){const q=coQ(),w=coWeekTotal(),s=coStkN();const nextW=[10,30,60].find(g=>w<g),nextS=[5,15,30,60].find(g=>s<g);
  p.innerHTML=`<p class="co-h">${coImg()}<b>${CO.b}</b> 코인${CO.pass?` · 고양이 변경권 ${CO.pass}`:''}</p>
  <details open><summary>오늘의 의뢰 ${CO_Q.filter(x=>q[x[0]]).length}/3</summary><ul>${CO_Q.map(([k,n])=>`<li>${q[k]?'■':'□'} ${n} <span class="co-m">+10</span></li>`).join('')}<li class="co-m">셋 다 하면 +15</li></ul></details>
  <details><summary>이번 주 ${PARTY.id?'파티':'나'} 냉털 ${w}개</summary><p class="co-m">${nextW?`${nextW}개가 되면 코인을 받아요 (10 · 30 · 60개)`:'이번 주 보상을 다 받았어요'} · 임박 재료(D-3 이내)를 다 쓰면 한 개에 +5 (하루 5번)</p></details>
  <details><summary>수집 보상</summary><p class="co-m">음식 스티커 ${s}장${nextS?` · 다음 ${nextS}장`:''} · 레시피 모으기 10 · 30 · 60개</p></details>
  <details><summary>최근 내역</summary><ul>${CO.log.slice(0,6).map(([t,a,l])=>`<li><span class="co-m">${a>0?'+':''}${a}</span> ${esc(l)}</li>`).join('')||'<li class="co-m">아직 없어요</li>'}</ul></details>
  <details><summary>어디에 쓰나요</summary><p class="co-m">고양이 품종 ${CO_PRICE.cat} · 변경권 ${CO_PRICE.pass} · 다른 사람 캐릭터 ${CO_PRICE.char} · 미니룸 배경 ${CO_PRICE.room} · 친구 소셜 레시피 ${CO_PRICE.rc}<br>산 것은 다시 무료로 쓸 수 있고, 환불은 안 돼요.</p></details>`}
document.addEventListener('click',e=>{const t=e.target;const chip=t.closest&&t.closest('.co-chip');if(chip){e.preventDefault();e.stopPropagation();if(document.getElementById('coPop')&&document.getElementById('coPop').dataset.k==='main'){coPopClose();return}const p=coPopAt(chip,'main','');coPopMain(p);try{playSfx('tap')}catch(x){}return}
  const pop=document.getElementById('coPop');if(pop&&!pop.contains(t))coPopClose()},true);
/* 구매 확인 팝오버(확정할 때만 차감) */
function coAsk(anchor,title,price,ok){const p=coPopAt(anchor,'buy',`<p class="co-h">${esc(title)}</p><p class="co-m">${coImg()} ${price}코인 · 지금 ${CO.b}코인${CO.b<price?` · ${price-CO.b}코인 모자라요`:''}</p>
  <div class="co-acts"><button type="button" class="btn" data-coyes ${CO.b<price?'disabled':''}>구매</button><button type="button" class="btn--text" data-cono>닫기</button></div><p class="co-m">산 것은 환불이 안 돼요.</p>`);
  p.querySelector('[data-cono]').onclick=ev=>{ev.stopPropagation();coPopClose()};p.querySelector('[data-coyes]').onclick=ev=>{ev.stopPropagation();if(!coSpend(price,title)){toast('코인이 모자라요');return}coPopClose();try{playSfx('success')}catch(x){}ok()};try{playSfx('tap')}catch(x){}}
/* ── 고양이: 품종 구매 · 파티 확정 잠금 · 변경권 ── */
let CO_CATBY=false;
function coCatOwn(k){if(k==='persian')return true;return !!CO.own.cat[k]}
function coCatState(k){const c=catCfg();if(k===c.breed)return 'now';const pid=PARTY.id||'';const lock=pid&&CO.cc[pid]&&CO.cc[pid]!==k&&!CO.pass;if(!coCatOwn(k))return 'buy';if(lock)return 'lock';return 'ok'}
document.addEventListener('click',e=>{if(CO_CATBY)return;const b=e.target.closest&&e.target.closest('#catSet [data-cat]');const up=e.target.closest&&e.target.closest('#catUp');if(!b&&!up)return;
  if(coVisit()){e.stopImmediatePropagation();e.preventDefault();toast('친구 방에서는 고양이를 바꿀 수 없어요');return}if(coBig())return;
  const k=b?b.dataset.cat:'custom',c=catCfg();if(b&&k===c.breed)return;const s=coCatState(k),pid=PARTY.id||'';
  const go=()=>{CO_CATBY=true;try{(b||up).click()}finally{CO_CATBY=false}if(pid){const was=CO.cc[pid];setTimeout(()=>{const now=catCfg().breed;if(now===k||k==='custom'){if(was&&was!==now&&CO.pass>0)CO.pass--;CO.cc[pid]=now;coSave();coCatPaint()}},50)}};
  if(s==='buy'){e.stopImmediatePropagation();e.preventDefault();coAsk(b||up,`${k==='custom'?'내 고양이 칸':CAT_NAME[k]} 데려오기`,CO_PRICE.cat,()=>{CO.own.cat[k]=1;coSave();if(pid&&CO.cc[pid]&&CO.cc[pid]!==k&&!CO.pass){coCatPaint();toast('품종을 샀어요 · 이 파티는 고양이를 이미 정해서 변경권이 있어야 바꿀 수 있어요');return}go()});return}
  if(s==='lock'){e.stopImmediatePropagation();e.preventDefault();coAsk(b||up,'이 파티는 고양이를 이미 정했어요 · 변경권으로 한 번 바꾸기',CO_PRICE.pass,()=>{CO.pass++;coSave();go()});return}
  if(pid&&s==="ok"){e.stopImmediatePropagation();e.preventDefault();setTimeout(go,0)}},true);
function coCatPaint(){try{const box=$('#catSet');if(!box)return;box.querySelectorAll('.co-badge,.co-lock').forEach(x=>x.remove());if(coBig()||coVisit())return;
  box.querySelectorAll('[data-cat]').forEach(b=>{const s=coCatState(b.dataset.cat);if(s==='buy')b.insertAdjacentHTML('beforeend',coBadge(CO_PRICE.cat));else if(s==='lock')b.insertAdjacentHTML('beforeend','<span class="co-lock">잠김</span>')});
  let n=box.querySelector('.co-catnote');const pid=PARTY.id||'';const txt=pid?(CO.cc[pid]?`이 파티 고양이: ${CO.cc[pid]==='custom'?'내 고양이':CAT_NAME[CO.cc[pid]]||''} · 바꾸려면 변경권(${CO_PRICE.pass}코인)${CO.pass?` · 보유 ${CO.pass}`:''}`:'파티에서 처음 고르는 고양이가 이 파티 고양이로 정해져요'):'';
  if(!n){box.querySelector('.cat-grid')&&box.querySelector('.cat-grid').insertAdjacentHTML('afterend','<p class="t-caption co-catnote"></p>');n=box.querySelector('.co-catnote')}if(n){n.textContent=txt;n.hidden=!txt}}catch(e){}}
{const _csp=catSetPaint;catSetPaint=function(){const r=_csp.apply(this,arguments);coCatPaint();return r}}
/* ── 모두의 갤러리: 다른 사람 캐릭터 30 · 미니룸 50 ── */
{const _ga=galApply;galApply=function(t){try{const g=(typeof GAL!=='undefined'?GAL:[]).find(x=>x.id===t.dataset.gal);
    if(g&&!coBig()&&g.uid!==GAL_UID&&!CO.own.gal[g.id]){coAsk(t,`${String(g.nick||'익명').slice(0,10)}님의 캐릭터 가져오기`,CO_PRICE.char,()=>{CO.own.gal[g.id]=1;coSave();_ga.call(this,t)});return}}catch(e){}return _ga.apply(this,arguments)}}
function coGalRoomBtn(){try{const g=GAL.find(x=>x.id===GAL_VID);const row=$('#galVisit')&&$('#galVisit').parentElement;if(!row)return;let b=document.getElementById('coRoomUse');
    const show=g&&g.kind==='room'&&!coBig();if(!show){b&&(b.hidden=true);return}const mine=g.uid===GAL_UID,own=mine||CO.own.gal[g.id];
    if(!b){row.insertAdjacentHTML('afterbegin','<button type="button" class="btn" id="coRoomUse"></button>');b=document.getElementById('coRoomUse')}b.hidden=false;b.innerHTML=own?'이 배경 쓰기':`이 배경 쓰기 ${coBadge(CO_PRICE.room)}`}catch(e){}}
{const _gpv=galPaintView;galPaintView=function(){const r=_gpv.apply(this,arguments);coGalRoomBtn();return r}}
async function coUseRoom(g){if(coVisit()){toast('배경을 샀어요 · 내 파티룸으로 돌아가서 「이 배경 쓰기」를 누르면 바뀌어요');return}if(!okRoom(g.img)){toast('이 그림은 배경으로 쓸 수 없어요');return}try{if(PARTY.id){PARTY.room=g.img;await partySet([[['room'],g.img]],'파티룸 배경을 바꿨어요. 모두에게 같이 보여요')}else{ls('fridge-chef-room',g.img);toast('미니룸 배경을 바꿨어요')}try{playSfx('success')}catch(e){}renderTown()}catch(e){toast('배경을 바꾸지 못했어요')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#coRoomUse');if(!b)return;e.preventDefault();e.stopPropagation();
  const g=GAL.find(x=>x.id===GAL_VID);if(!g)return;if(g.uid===GAL_UID||CO.own.gal[g.id]){coUseRoom(g);return}
  coAsk(b,`${String(g.nick||'익명').slice(0,10)}님의 미니룸 배경 쓰기`,CO_PRICE.room,()=>{CO.own.gal[g.id]=1;coSave();coGalRoomBtn();coUseRoom(g)})},true);
/* ── 클릭형 접기: 레시피 카드는 사진 · 제목 · 칩 2개만, 「재료 ▾」로 재료 · 대체 팁 · 한 줄 설명 ── */
const CO_OPEN=new Set();
{const _cdC=card;card=function(e){let h=_cdC.apply(this,arguments);try{const r=e&&e.r;if(!r||coBig())return h;const id=esc(r.id),open=CO_OPEN.has(r.id);
    h=h.replace(/^(\s*<div class="card)/,`$1 co-fold${open?' is-open':''}`).replace(/(<\/h3>)/,`$1<button type="button" class="co-more" data-cmore="${id}" aria-expanded="${open}">${open?'접기 ▴':'재료 ▾'}</button>`)}catch(x){}return h}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cmore]');if(!b)return;e.preventDefault();e.stopPropagation();const id=b.dataset.cmore,c=b.closest('.card');const open=!CO_OPEN.has(id);open?CO_OPEN.add(id):CO_OPEN.delete(id);
  if(c){c.classList.toggle('is-open',open)}b.setAttribute('aria-expanded',String(open));b.textContent=open?'접기 ▴':'재료 ▾';try{playSfx('tap')}catch(x){}},true);
/* 페어링 이유는 「이유 보기」를 눌러야 */
{const _psC=prSection;prSection=function(r){let h=_psC.apply(this,arguments);try{if(h&&!coBig())h=h.replace('<section class="pair-sec','<section class="pair-sec co-why').replace(/(<h3 class="t-title">함께 먹으면 좋은 레시피<\/h3>)/,'<div class="co-ph">$1<button type="button" class="btn--text co-whyb" aria-expanded="false">이유 보기</button></div>')}catch(e){}return h}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.co-whyb');if(!b)return;e.preventDefault();e.stopPropagation();const s=b.closest('.pair-sec');const on=!s.classList.contains('is-why');s.classList.toggle('is-why',on);b.textContent=on?'이유 접기':'이유 보기';b.setAttribute('aria-expanded',String(on))},true);
/* ── 시작 ── */
setTimeout(()=>{try{if(!coVisit()){coEarn('start',30,'냉털셰프 코인 시작 선물');/* v420 초기자금 100만 원(처음 시작하는 사람 · 이미 쓰던 사람 모두 한 번) */coEarn('start1m',1000000-30,'초기자금 100만 원');try{const b=catCfg().breed;if(b&&b!=='persian')CO.own.cat[b]=1;coSave()}catch(e){}coCollect();coWeekCheck()}coCatPaint()}catch(e){}},3500);
setInterval(()=>{try{coCollect()}catch(e){}},60000);
(function(){const st=document.createElement('style');st.textContent=`
.co-ic{image-rendering:pixelated;image-rendering:crisp-edges;vertical-align:-2px;flex:none}
.co-chip{appearance:none;background:none;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:999px;padding:0 8px;margin-left:6px;font:inherit;font-size:.72em;display:inline-flex;align-items:center;gap:4px;vertical-align:middle;cursor:pointer;color:inherit;line-height:1.7}
.co-badge{display:inline-flex!important;align-items:center;gap:3px;font-size:11px!important;font-weight:700;line-height:1!important;margin:3px auto 0;padding:2px 7px 2px 3px;border:1.5px solid #D9D9D9;border-radius:999px;background:#fff;color:#111;width:auto!important;height:auto!important;white-space:nowrap}
.co-badge .co-ic,#catSet .co-badge img,.co-pop .co-ic,.co-chip .co-ic{width:11px!important;height:13px!important;min-width:0!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;background:none!important;object-fit:contain!important;flex:none}
.co-chip{border:1.5px solid #D9D9D9!important;background:#fff;color:#111;padding:1px 8px 1px 4px!important;gap:4px!important;font-weight:700}
.co-lock{display:block;font-size:.72em;opacity:.7}
.co-pop{position:absolute;z-index:9999;background:var(--surface,#fff);color:var(--ink,#222);border:1px solid color-mix(in srgb,currentColor 18%,transparent);border-radius:10px;padding:10px 12px;font-size:.9em;line-height:1.55}
.co-pop .co-h{margin:0 0 6px;display:flex;align-items:center;gap:6px}
.co-pop details{border-top:1px dashed color-mix(in srgb,currentColor 14%,transparent);padding:4px 0}.co-pop summary{cursor:pointer;font-weight:700}
.co-pop ul{list-style:none;margin:4px 0;padding:0}.co-pop li{margin:2px 0}.co-m{opacity:.7;font-size:.92em;margin:2px 0}
.co-acts{display:flex;gap:8px;align-items:center;margin:6px 0 2px}
html:not([data-ui=big]) .card.co-fold:not(.is-open) .cmore,html:not([data-ui=big]) .card.co-fold:not(.is-open) .pt{display:none!important}
html:not([data-ui=big]) .card.co-fold:not(.is-open) .meta .pill:nth-child(n+3){display:none!important}
.co-more{appearance:none;background:none;border:0;padding:2px 0;margin:2px 0 0;font:inherit;font-size:.82em;opacity:.65;cursor:pointer;color:inherit;text-decoration:underline;text-underline-offset:3px}
.co-ph{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
html:not([data-ui=big]) .pair-sec.co-why:not(.is-why) .pair-why{display:none!important}`;document.head.appendChild(st)})();

/* ── v240 친구 미니홈피: 소셜 레시피는 제목만, 코인으로 가져오기 (날아다니는 「약탈」 · 몰래 맛보기는 뺐어요) ── */
try{const tb=document.querySelector('#pSub [data-sub="draw"]');if(tb){tb.setAttribute('aria-label','친구 레시피');const sp=tb.querySelector('span:not(.pxi)');sp&&(sp.textContent='레시피')}}catch(e){}
try{rcStart=function(){};}catch(e){}
function coRcList(){try{return rdPool()}catch(e){return []}}
rdRender=function(){const P=$('#pDraw');if(!P||P.hidden)return;const L=coRcList(),who=String((VROOM&&(VROOM.nick||'친구'))||'친구').slice(0,10);
  P.innerHTML=`<section class="co-rc"><p class="mh-sh"><b>${esc(who)}님의 소셜 레시피</b></p><p class="t-caption">주인이 판매로 올린 레시피예요 · 코인을 내면 내 레시피로 가져와요</p>
    ${L.length?`<ul class="co-rcl">${L.map((x,i)=>{const have=rdHave(x.r);return `<li><button type="button" class="co-rci" data-corc="${i}">${esc(x.r.name)}<span class="co-rcp">${have?'가져옴':coBadge(typeof coRcPrice==='function'?coRcPrice(x):CO_PRICE.rc)}</span></button></li>`}).join('')}</ul>`:'<p class="t-caption">아직 판매 중인 레시피가 없어요.</p>'}</section>`};
function coRcTake(x){const r=x.r;MY.unshift({...r,id:r.id||('my-sh-'+igHash(x.rc))});saveMy();ALLING=null;try{renderCats();render()}catch(e){}try{playSfx('success')}catch(e){}toast(`'${r.name}'을(를) 내 레시피에 저장했어요`);rdRender()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#pDraw [data-corc]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const x=coRcList()[+b.dataset.corc];if(!x)return;
  const have=rdHave(x.r);if(have){try{playSfx('select')}catch(z){}if(typeof igOpenRecipe==='function')igOpenRecipe(have.id);return}
  const key='rc:'+igHash(x.rc);if(CO.own.gal[key]){coRcTake(x);return}
  const pr=typeof coRcPrice==='function'?coRcPrice(x):CO_PRICE.rc;coAsk(b,`'${String(x.r.name).slice(0,20)}' 가져오기`,pr,()=>{CO.own.gal[key]=1;coSave();coRcTake(x);try{typeof coRcSold==='function'&&coRcSold(x,pr)}catch(z){}})},true);
/* ── v240 다른 사람 캐릭터: 미니룸에서 친구 · 파티원 캐릭터를 누르면 30코인으로 내 캐릭터로 ── */
document.addEventListener('click',e=>{const sl=e.target.closest&&e.target.closest('#townRows .mroom .slot');if(!sl||coBig())return;const u=sl.dataset.pview;const me=coVisit()?'':(typeof myKey==='function'?myKey():'me');if(!u||u===me)return;
  let p=null;try{p=people_().find(x=>x.u===u)}catch(x){}if(!p||!p.a||!p.a.img)return;const img=p.a.img;let key='';try{key='av:'+igHash(img)}catch(x){key='av:'+img.length}
  setTimeout(()=>{coAsk(sl,`${String(p.n||'친구').slice(0,10)}님의 캐릭터 가져오기`,CO.own.gal[key]?0:CO_PRICE.char,()=>{CO.own.gal[key]=1;coSave();const c=AVATAR.clean({img});if(!c||!c.img){toast('이 그림은 캐릭터로 쓸 수 없어요');return}
    try{localStorage.setItem('fridge-chef-avatar-prev',JSON.stringify(MYAVA))}catch(x){}MYAVA=c;saveAva();try{typeof renderChar==='function'&&renderChar();renderParty()}catch(x){}toast(`${String(p.n||'친구').slice(0,10)}님의 캐릭터를 내 캐릭터로 바꿨어요`)})},0)},true);
(function(){const st=document.createElement('style');st.textContent=`
.co-ic{image-rendering:auto}
.co-rcl{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:2px}
.co-rci{appearance:none;width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;background:none;border:0;border-bottom:1px dashed color-mix(in srgb,currentColor 14%,transparent);padding:10px 2px;font:inherit;color:inherit;text-align:left;cursor:pointer}
.co-rcp{flex:none;font-size:.85em;opacity:.85}`;document.head.appendChild(st)})();

/* ── v325 홈피 꾸미기: 고양이 사기 없애기 — 아직 없는 품종은 목록에서 숨기고, 변경권 사기 안내도 빼요 (파티 고양이 1회 확정 잠금은 그대로) ── */
{const _ccpX=coCatPaint;coCatPaint=function(){const r=_ccpX.apply(this,arguments);try{const box=$('#catSet');if(!box)return r;
  box.querySelectorAll('[data-cat]').forEach(b=>{const buy=coCatState(b.dataset.cat)==='buy';b.hidden=buy;b.querySelectorAll('.co-badge').forEach(x=>x.remove())});
  const n=box.querySelector('.co-catnote');if(n)n.textContent=n.textContent.replace(/ · 바꾸려면 변경권\([^)]*\)( · 보유 \d+)?/,'')}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#catSet [data-cat]');if(b&&typeof coCatState==='function'&&coCatState(b.dataset.cat)==='buy'){e.preventDefault();e.stopImmediatePropagation()}},true);
(function(){const st=document.createElement('style');st.textContent='#catSet [data-cat][hidden]{display:none!important}';document.head.appendChild(st)})();
try{coCatPaint()}catch(e){}
