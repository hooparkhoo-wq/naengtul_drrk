/* ── v143 오늘의 냉털 캡슐 (기본 모드 전용 · 메뉴추천 검색창 아래) ──
   · 「재료 뽑기」: 내 냉장고 재료 중 1개 → 그 재료로 만들 수 있는 메뉴 검색으로 바로 이어져요
   · 「레시피 뽑기」: 전체 레시피(내 레시피 · 명예의 전당 · 소셜 포함) 중 1개 → 레시피 상세로 바로 이어져요
   · 자판기가 덜컹덜컹 돌고(효과음) 캡슐이 톡 열리면서 결과가 나와요. 부모님 모드에서는 숨겨요(CSS). */
let CAP_BUSY=false,CAP_LAST=null;
/* v146: 메뉴추천에서 홈(미니홈피 홈 패널, Mini Room 아래)으로 옮겼어요 · 친구 방 구경 중에는 숨겨요 */
(function(){const host=document.querySelector('#townRows');if(!host||$('#capSec'))return;
  const balls=['#FF8A80','#FFD54F','#81D4FA','#A5D6A7','#CE93D8','#FFAB91'].map((c,i)=>`<i style="--capc:${c};--i:${i}"></i>`).join('');
  host.insertAdjacentHTML('afterend',`<section class="cap-sec" id="capSec" aria-label="오늘의 냉털 캡슐"><p class="mh-sh"><b>오늘의 냉털 캡슐</b></p>
    <div class="cap-row"><div class="cap-mc" id="capMc" aria-hidden="true"><div class="cap-dome">${balls}</div><div class="cap-base"><b class="cap-knob"></b><span class="cap-slot"></span></div></div>
      <div class="cap-txt"><b>레시피 캡슐 뽑기</b><span class="t-caption">지금 냉장고 재료로 바로 만들 수 있는 레시피 중 하나를 뽑아요</span>
        <div class="cap-btns"><button type="button" class="chip" data-cap="rc">레시피 뽑기</button></div></div></div>
    <div class="cap-res" id="capRes" aria-live="polite"></div></section>`)})();
function capPct(r){try{const e=ev(r),t=r.req.length;return t?Math.round((t-e.reqMiss.length)/t*100):100}catch(e){return 0}}
function capRes(){const R=$('#capRes');if(!R)return;const c=CAP_LAST;if(!c){R.innerHTML='';return}
  if(c.k==='none'){R.innerHTML=`<p class="t-caption cap-empty">${esc(c.msg)}</p>`;return}
  if(c.k==='ing'){const A=ALL().filter(r=>[...r.req,...r.opt].some(g=>String(g).split('|').includes(c.x)));let ready=0;for(const r of A)try{if(!ev(r).reqMiss.length)ready++}catch(e){}
    R.innerHTML=`<div class="cap-card is-pop"><span class="cap-ball" aria-hidden="true"></span><div class="cap-b"><span class="t-caption">오늘의 재료</span><b class="cap-n">${esc(c.x)}</b>
      <span class="t-caption">이 재료가 들어가는 메뉴 ${A.length}개${ready?` · 지금 바로 ${ready}개`:''}</span>
      <button type="button" class="btn btn--primary cap-go" data-capgo="ing">이 재료로 만들 메뉴 보기</button></div></div>`;return}
  const r=c.r,fb=rpFallback(r),img=/^https:\/\//.test(r.img||'')?r.img:fb,pc=capPct(r);
  R.innerHTML=`<div class="cap-card is-pop"><figure class="rph cap-ph${img===fb?' is-basic':''}" style="--rp-bg:${RP_BG[rpKind(r)]}"><img src="${esc(img)}" alt="${esc(r.name)} 사진" referrerpolicy="no-referrer" data-fb="${esc(fb)}" onerror="this.onerror=null;this.src=this.dataset.fb;this.parentNode.classList.add('is-basic')"></figure>
    <div class="cap-b"><span class="t-caption">오늘의 레시피</span><b class="cap-n">${esc(r.name)}</b><span class="pill mt" style="--p:${pc}%">재료 ${pc}%</span>
      <button type="button" class="btn btn--primary cap-go" data-capgo="rc">레시피 보기</button></div></div>`}
function capSpin(kind){if(CAP_BUSY)return;let c;
  if(kind==='ing'){const L=[...st.ing].filter(x=>x&&!BASIC.includes(x));c=L.length?{k:'ing',x:L[Math.floor(Math.random()*L.length)]}:{k:'none',msg:'냉장고가 비어 있어요. 재료를 먼저 넣어 주세요.'}}
  else{/* v145: 재료 100%(지금 바로 만들 수 있는 것)만 */const L=ALL().filter(r=>{if(!(r&&r.name&&Array.isArray(r.req)&&r.req.length&&Array.isArray(r.steps)&&r.steps.length))return false;try{return !ev(r).reqMiss.length}catch(e){return false}});
    /* 같은 게 연달아 나오지 않게 */let r=null;for(let i=0;i<4&&L.length;i++){r=L[Math.floor(Math.random()*L.length)];if(!CAP_LAST||!CAP_LAST.r||CAP_LAST.r.id!==r.id)break}
    c=r?{k:'rc',r}:{k:'none',msg:'지금 재료로 바로 만들 수 있는 레시피가 없어요. 냉장고에 재료를 더 넣어 주세요.'}}
  CAP_BUSY=true;const mc=$('#capMc'),R=$('#capRes');if(R)R.innerHTML='';if(mc){mc.classList.remove('is-spin');void mc.offsetWidth;mc.classList.add('is-spin')}
  let t=0;const tick=()=>{if(!CAP_BUSY)return;playSfx('tap');if(++t<7)setTimeout(tick,110+t*18)};tick();
  setTimeout(()=>{CAP_BUSY=false;mc&&mc.classList.remove('is-spin');CAP_LAST=c;capRes();playSfx(c.k==='none'?'reject':'success')},1150)}
document.addEventListener('click',e=>{const b=e.target.closest('#capSec [data-cap]');if(b){capSpin(b.dataset.cap);return}
  const g=e.target.closest('#capSec [data-capgo]');if(!g||!CAP_LAST)return;playSfx('select');
  if(g.dataset.capgo==='rc'&&CAP_LAST.r){typeof igOpenRecipe==='function'?igOpenRecipe(CAP_LAST.r.id):(st.sel=CAP_LAST.r.id,render());return}
  if(g.dataset.capgo==='ing'&&CAP_LAST.x){const q=$('#rq');if(q){q.value=CAP_LAST.x;try{renderSearch()}catch(x){}q.dispatchEvent(new Event('input',{bubbles:true}))}
    setTimeout(()=>{const s=$('#srch');s&&!s.hidden&&s.scrollIntoView({block:'start',behavior:'smooth'})},80)}});
{const _rt=renderTown;renderTown=function(){const x=_rt.apply(this,arguments);try{const c=$('#capSec');if(c)c.hidden=typeof VISIT!=='undefined'&&!!VISIT}catch(e){}return x}}
