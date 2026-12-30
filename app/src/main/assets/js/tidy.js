/* ── v255 정리 ──
   위시: 작게 한 줄씩 · 「먹었어요 / 삭제」는 ⋯ 를 눌렀을 때만
   음식 스티커: 상태 글자 · 「○개의 요리」 · 「이 달 컬렉션 이미지로 저장」 숨김, 「다시 맞추기」는 찍기 · 불러오기 옆 버튼으로
   방명록: 이름 칸을 없앤 뒤 어긋난 줄 바로잡기
   파티원: 「👥 2명 ▾」를 눌렀을 때만 목록 · 연결됨 줄은 문제가 있을 때만 */
/* 위시 ⋯ */
{const _rw=renderWish;renderWish=function(){const r=_rw.apply(this,arguments);try{document.querySelectorAll('#wishList .wi').forEach(li=>{const b=li.querySelector('.wi-b');if(!b||li.querySelector('.wi-more'))return;
    li.insertAdjacentHTML('beforeend','<button type="button" class="wi-more" aria-label="더 보기" aria-expanded="false">⋯</button>')})}catch(e){}return r}}
document.addEventListener('click',e=>{const m=e.target.closest&&e.target.closest('.wi-more');if(!m)return;e.preventDefault();e.stopPropagation();const li=m.closest('.wi');const on=!li.classList.contains('wi-open');
  document.querySelectorAll('#wishList .wi.wi-open').forEach(x=>{x.classList.remove('wi-open');const b=x.querySelector('.wi-more');b&&b.setAttribute('aria-expanded','false')});
  if(on){li.classList.add('wi-open');m.setAttribute('aria-expanded','true')}try{playSfx('tap')}catch(x){}},true);
try{renderWish()}catch(e){}
/* 스티커 「다시 맞추기」 버튼 */
function tdStkRe(){try{const a=$('#stkSec .stk-acts');if(!a)return;let b=$('#stkReBtn');const ok=!!PARTY.id&&!VISIT;
  if(!b){a.insertAdjacentHTML('afterbegin','<button type="button" class="chip" id="stkReBtn">다시 맞추기</button>');b=$('#stkReBtn')}b.hidden=!ok}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#stkReBtn');if(!b)return;e.preventDefault();e.stopPropagation();
  try{typeof spNote2==='function'&&spNote2()}catch(x){}const r=$('#stkResync');if(r)setTimeout(()=>r.click(),0);else toast('파티에 들어가 있을 때만 맞출 수 있어요')},true);
{const _rsT=renderStk;renderStk=function(){const r=_rsT.apply(this,arguments);tdStkRe();return r}}
tdStkRe();
/* 파티원 목록 접기 */
let PK_OPEN=false;
{const _rpT=renderParty;renderParty=function(){const r=_rpT.apply(this,arguments);try{const b=$('#party');if(!b||!PARTY.id)return r;
    const m=b.querySelector('.pk-mem');if(m){const ul=m.querySelector('ul'),p=m.querySelector(':scope>p');const n=ul?ul.querySelectorAll('li').length:0;
      if(p)p.outerHTML=`<button type="button" class="pk-tog" aria-expanded="${PK_OPEN}">👥 ${n}명 ${PK_OPEN?'▴':'▾'}</button>`;if(ul)ul.hidden=!PK_OPEN}
    const s=b.querySelector('.pk-stat');if(s&&/🟢/.test(s.textContent))s.remove()}catch(e){}return r}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.pk-tog');if(!t)return;e.preventDefault();e.stopPropagation();PK_OPEN=!PK_OPEN;try{playSfx('tap')}catch(x){}renderParty()},true);
try{renderParty()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#wishTop .wish-top{gap:0!important}
#wishTop .wish-top li{display:flex!important;align-items:center;justify-content:space-between;gap:8px;padding:7px 0!important;background:none!important;border-radius:0!important;border-bottom:1px dashed color-mix(in srgb,var(--surface-sub) 12%,transparent)}
#wishTop .wish-top li .t-caption{display:none!important}
#wishTop .wish-top li .wi-link b{font-weight:400}
#wishList .wish-groups,#wishList{gap:var(--s4)!important}
#wishList .wish-h .ava{height:22px!important}
#wishList .wi{grid-template-columns:1fr auto auto!important;padding:6px 0!important;gap:2px 8px!important}
#wishList .wi .wi-b{display:none!important;grid-column:1/-1}
#wishList .wi.wi-open .wi-b{display:flex!important}
#wishList .wi:not(:has(.wi-b)) .wi-more{display:none}
.wi-more{min-height:0!important;padding:0 4px!important;border:0!important;background:none!important;color:var(--c-text-muted,#999)!important;font-size:16px;line-height:1;box-shadow:none!important}
#wishList .wi .pill,#wishTop .pill{font-size:11px!important;padding:2px 8px!important;min-height:0!important}
#stkSync,#stkPeers,#stkCnt,#stkSaveMon{display:none!important}
#gbForm{grid-template-columns:minmax(0,1fr) auto!important;align-items:end}
#gbForm .chat-send,#gbForm button[type=submit]{width:auto!important;padding:0 14px!important;min-height:36px!important}
#party .pk-tog{min-height:0!important;padding:4px 10px!important;border:0!important;border-radius:999px!important;background:var(--surface-sub-soft,#f2f2f2)!important;color:var(--c-text)!important;font:inherit;font-size:13px;box-shadow:none!important;margin:2px 0 4px}
#party .pk-mem ul[hidden]{display:none!important}`;document.head.appendChild(st)})();
/* ── v256 모두의 갤러리 ──
   버튼 한 줄: [캐릭터][미니룸][내 것] ……… [＋ 올리기] (지금 고른 종류로 올려요 · 두 번 눌러 확인)
   캐릭터는 냉장고처럼 인벤토리 칸 안에 · 작은 ✕는 없애요(지우기는 크게 본 화면의 「지우기」로) */
(function(){const s=$('#galSec');if(!s)return;const tabs=s.querySelector('.gal-tabs'),up=s.querySelector('.gal-up');if(!tabs)return;
  const mine=tabs.querySelector('[data-galk=mine]');if(mine)mine.textContent='내 것';
  tabs.insertAdjacentHTML('beforeend','<button type="button" class="chip gal-up1" id="galUp1">＋ 올리기</button>');if(up)up.hidden=true})();
/* v277: 「＋ 올리기」 → 가격 적는 칸(🪙 0~999) → 「올리기」 (이 가격으로 팔려요 · 팔리면 내 코인) */
let GAL_UP_PRICE;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#galUp1');if(!b)return;e.preventDefault();e.stopPropagation();
  const kind=GAL_K==='room'?'room':'char';let f=$('#galUpF');if(f){f.remove();return}
  b.closest('.gal-tabs').insertAdjacentHTML('afterend',`<form id="galUpF" class="gal-upf"><span>${kind==='room'?'미니룸':'캐릭터'} 가격</span><label class="gal-upp">${coImg()}<input type="number" inputmode="numeric" min="0" step="1" value="${kind==='room'?CO_PRICE.room:CO_PRICE.char}" aria-label="판매 가격 코인"></label><button type="submit" class="chip gal-upgo">올리기</button><button type="button" class="btn--text" id="galUpX">취소</button></form>`);
  try{playSfx('tap')}catch(x){}const i=$('#galUpF input');i&&i.select()},true);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#galUpX')){e.preventDefault();$('#galUpF')&&$('#galUpF').remove()}},true);
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('#galUpF');if(!f)return;e.preventDefault();const kind=GAL_K==='room'?'room':'char';
  let v=parseInt(f.querySelector('input').value,10);if(!Number.isFinite(v))v=kind==='room'?CO_PRICE.room:CO_PRICE.char;GAL_UP_PRICE=Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,v));f.remove();
  const t=$(kind==='room'?'#galUpRoom':'#galUpChar');if(!t)return;t.dataset.arm='1';t.dataset.t=t.textContent;galUp(kind,t)},true);
{const _grI=galRender;galRender=function(){const r=_grI.apply(this,arguments);try{const G=$('#galGrid');if(!G)return r;G.querySelectorAll('.gal-del').forEach(x=>x.remove());
    G.querySelectorAll('.gal-inv-empty').forEach(x=>x.remove());if(G.classList.contains('k-char')){const n=G.querySelectorAll('.gal-t').length;const cs=getComputedStyle(G).gridTemplateColumns;const cols=Math.max(1,cs&&cs!=='none'?cs.split(' ').filter(Boolean).length:5);
      const need=Math.max(cols*2,Math.ceil(n/cols)*cols)-n;if(need>0)G.insertAdjacentHTML('beforeend','<span class="gal-inv-empty" aria-hidden="true"></span>'.repeat(need))}}catch(e){}return r}}
addEventListener('resize',()=>{try{const G=$('#galGrid');G&&G.classList.contains('k-char')&&galRender()}catch(e){}});
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='dcGal'&&e.target.open)setTimeout(()=>{try{galRender()}catch(x){}},60)},true);
(function(){const st=document.createElement('style');st.textContent=`
#galSec>p.t-caption:not(.gal-tip),#galCnt,#galSec .gal-up{display:none!important}
#galSec .gal-tabs{display:flex!important;flex-wrap:nowrap!important;gap:4px!important;align-items:center;overflow-x:auto;scrollbar-width:none}
#galSec .gal-tabs::-webkit-scrollbar{display:none}
#galSec .gal-tabs .chip{flex:0 0 auto;white-space:nowrap;padding:4px 10px!important;min-height:0!important;font-size:12.5px!important}
#galSec .gal-tabs .gal-up1{margin-left:auto}
#galGrid .gal-del{display:none!important}
#galGrid.k-char{grid-template-columns:repeat(auto-fill,56px)!important;gap:4px!important;justify-content:start}
#galGrid .gal-t.is-char,#galGrid .gal-inv-empty{position:relative;box-sizing:border-box;width:56px;height:56px;padding:3px;border-radius:6px;background:#EEEEEE!important;box-shadow:inset 0 0 0 1px #E1E1E1!important;display:grid;place-items:center;overflow:hidden}
#galGrid .gal-t.is-char .gal-im{width:100%;height:100%;aspect-ratio:auto!important;background:none!important;border-radius:0}
#galGrid .gal-t.is-char .gal-cap{display:none!important}
#galGrid .gal-t.is-char .co-badge{transform:scale(.8);transform-origin:top right}
#galGrid.k-mix .gal-t.is-char{justify-self:start}
#charPrompt,#charNote,#wishTop{display:none!important}`;document.head.appendChild(st)})();
/* ── v258 갤러리 ──
   「내 것」: 캐릭터(인벤토리 칸) / 미니룸 두 칸으로 나눠요.
   「캐릭터」: 다른 사람 캐릭터에 코인 가격 표시 · 누르면 코인으로 사기(산 건 누르면 내 캐릭터로) */
const galOwned=g=>!!g&&(g.uid===GAL_UID||(typeof CO==='object'&&CO.own&&CO.own.gal&&CO.own.gal[g.id]));
{const _grM=galRender;galRender=function(){const r=_grM.apply(this,arguments);try{const G=$('#galGrid');if(!G)return r;
    if(G.classList.contains('k-mix')){const ch=[...G.querySelectorAll('.gal-t.is-char')],rm=[...G.querySelectorAll('.gal-t.is-room')];G.innerHTML='';G.classList.remove('k-mix');G.classList.add('k-split');
      if(ch.length){G.insertAdjacentHTML('beforeend','<p class="gal-sub">캐릭터</p><div class="gal-inv"></div>');const iv=G.querySelector('.gal-inv');ch.forEach(t=>iv.appendChild(t))}
      if(rm.length){G.insertAdjacentHTML('beforeend','<p class="gal-sub">미니룸</p><div class="gal-rooms"></div>');const rr=G.querySelector('.gal-rooms');rm.forEach(t=>rr.appendChild(t))}
      const iv=G.querySelector('.gal-inv');if(iv){const cs=getComputedStyle(iv).gridTemplateColumns;const cols=Math.max(1,cs&&cs!=='none'?cs.split(' ').filter(Boolean).length:5);const need=Math.ceil(ch.length/cols)*cols-ch.length;if(need>0)iv.insertAdjacentHTML('beforeend','<span class="gal-inv-empty" aria-hidden="true"></span>'.repeat(need))}}
    if(G.classList.contains('k-char')&&typeof coBadge==='function'&&!(typeof coBig==='function'&&coBig())&&!VISIT){
      G.querySelectorAll('.gal-t.is-char').forEach(t=>{const g=GAL.find(x=>x.id===t.dataset.gal);t.querySelector('.co-badge')&&t.querySelector('.co-badge').remove();if(g&&!galOwned(g))t.insertAdjacentHTML('beforeend',coBadge(CO_PRICE.char))})}}catch(e){}return r}}
let GAL_DT=0;
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#galSec .gal-t.is-char'))GAL_DT=Date.now()},true);
document.addEventListener('click',e=>{const t=typeof galCharTile==='function'&&galCharTile(e);if(!t)return;if(GAL_DT&&Date.now()-GAL_DT>550)return;
  try{galApply(t)}catch(x){}setTimeout(()=>{try{galRender()}catch(x){}},400)},true);
{const _cs=typeof coSave==='function'?coSave:null;if(_cs){coSave=function(){const r=_cs.apply(this,arguments);try{GAL_K==='char'&&galRender()}catch(e){}return r}}}
try{const tip=$('#galSec .gal-tip');if(tip)tip.textContent='눌러서 코인으로 가져오기'}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#galGrid.k-split{display:block!important}
#galGrid .gal-sub{margin:10px 0 6px!important;font-size:12px;color:var(--c-text-muted,#888)}
#galGrid .gal-sub:first-child{margin-top:0!important}
#galGrid .gal-inv{display:grid;grid-template-columns:repeat(auto-fill,56px);gap:4px;justify-content:start}
#galGrid .gal-rooms{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
#galGrid .gal-rooms .gal-cap{display:none!important}
#galGrid .gal-t.is-char .co-badge{position:absolute;left:50%;bottom:2px;margin:0!important;transform:translateX(-50%) scale(.82);transform-origin:bottom center;padding:1px 5px 1px 2px;font-size:10px!important}
#galGrid .gal-t .co-badge img,#galGrid .gal-t .co-badge .co-ic{width:11px!important;height:13px!important;max-width:none!important;object-fit:contain!important;position:static!important}`;document.head.appendChild(st)})();
/* ── v258 미니홈피 게시물 보기 방식 3가지 (오른쪽 위 버튼) ──
   ▦ 바둑판: 사진만 3칸씩 (사진 없는 글은 글자 칸) · ☰ 목록: 왼쪽 글 · 오른쪽 작은 사진 · ▬ 크게: 지금처럼 하나씩 크게
   바둑판 · 목록에서 하나를 누르면 「크게」로 바뀌고 그 글로 가요. 고른 방식은 이 폰에 기억해요. */
const PV_K='fridge-chef-postview';let PV=(()=>{try{const v=localStorage.getItem(PV_K);return /^(grid|list|card)$/.test(v)?v:'card'}catch(e){return 'card'}})();
function pvPaint(){const fd=$('#mhFeed');if(!fd)return;fd.classList.remove('pv-grid','pv-list','pv-card');fd.classList.add('pv-'+PV);
  const note=fd.querySelector('.cy-note');if(note&&!note.querySelector('.pv-bar'))note.insertAdjacentHTML('beforeend',`<span class="pv-bar" role="group" aria-label="보기 방식">${[['grid','바둑판'],['list','목록'],['card','크게']].map(([k,t])=>`<button type="button" class="pv-b pv-${k}" data-pv="${k}" aria-label="${t}로 보기"><i></i><i></i><i></i><i></i></button>`).join('')}</span>`);
  fd.querySelectorAll('[data-pv]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pv===PV)));
  const arts=[...fd.querySelectorAll('article.cy-post')];let wrap=fd.querySelector('.pv-wrap');
  if(arts.length&&!wrap){arts[0].insertAdjacentHTML('beforebegin','<div class="pv-wrap"></div>');wrap=fd.querySelector('.pv-wrap');arts.forEach(a=>wrap.appendChild(a))}
  arts.forEach((a,i)=>{a.dataset.pvi=i;if(a.querySelector('.pv-mini'))return;const im=a.querySelector('img');const src=im&&im.getAttribute('src');
    const body=a.querySelector('.cy-body'),rb=a.querySelector('.sh-rc b,.sh-rc strong,[class*=sh-] b,b');const t=((body&&body.textContent)||(rb&&rb.textContent)||'').replace(/\s+/g,' ').trim();
    const when=(a.querySelector('.cy-when')||{}).textContent||'';const n=(a.querySelector('.cy-cmt summary b')||{}).textContent||'';
    a.insertAdjacentHTML('afterbegin',`<div class="pv-mini${src?' has-img':''}"><span class="pv-tx"><b>${esc(t.slice(0,60)||'사진')}</b><small>${esc(when)}${n?` · 💬 ${esc(n)}`:''}</small></span>${src?`<span class="pv-th"><img src="${esc(src)}" alt="" loading="lazy"></span>`:''}</div>`)})}
{const _rpV=renderPosts;renderPosts=function(){const r=_rpV.apply(this,arguments);try{pvPaint()}catch(e){}return r}}
{const _hpV=hpPaint;hpPaint=function(){const r=_hpV.apply(this,arguments);try{document.querySelectorAll('#mhFeed article.cy-post').forEach(a=>{const m=a.querySelector('.pv-mini small');const n=(a.querySelector('.cy-cmt summary b')||{}).textContent||'';if(m){const base=((a.querySelector('.cy-when')||{}).textContent||'');m.textContent=base+(n?` · 💬 ${n}`:'')}})}catch(e){}return r}}
document.addEventListener('click',e=>{const fd=$('#mhFeed');if(!fd||!fd.contains(e.target))return;const b=e.target.closest('[data-pv]');
  if(b){e.preventDefault();e.stopPropagation();PV=b.dataset.pv;try{localStorage.setItem(PV_K,PV)}catch(x){}try{playSfx('select')}catch(x){}pvPaint();return}
  if(PV==='card')return;const c=e.target.closest('.pv-close');if(c){e.preventDefault();e.stopPropagation();const a=c.closest('article');a&&a.classList.remove('pv-open');try{playSfx('tap')}catch(x){}return}
  const m=e.target.closest('.pv-mini');if(!m)return;e.preventDefault();e.stopPropagation();const a=m.closest('article');
  /* v260: 고른 보기 방식은 그대로 두고, 누른 글만 그 자리에서 펼쳐요 (「접기」로 닫기) */
  fd.querySelectorAll('article.pv-open').forEach(x=>{if(x!==a)x.classList.remove('pv-open')});a.classList.add('pv-open');if(!a.querySelector('.pv-close'))a.insertAdjacentHTML('beforeend','<button type="button" class="btn--text pv-close">접기 ▴</button>');
  try{playSfx('tap')}catch(x){}setTimeout(()=>{try{a.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}},30)},true);
try{pvPaint()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#mhFeed .cy-note{display:flex!important;align-items:center;gap:6px;flex-wrap:nowrap}
#mhFeed .pv-bar{margin-left:auto;display:inline-flex;gap:6px;flex:none}
#mhFeed .pv-b{width:24px;height:24px;min-height:0!important;padding:3px!important;border:0!important;border-radius:4px!important;background:none!important;box-shadow:none!important;display:grid;gap:2px;cursor:pointer}
#mhFeed .pv-b i{display:block;border-radius:1.5px;background:#D6D6D6}
#mhFeed .pv-b[aria-pressed=true] i{background:#333}
#mhFeed .pv-grid.pv-b,#mhFeed .pv-b.pv-grid{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
#mhFeed .pv-b.pv-list{grid-template-columns:1fr 5px;grid-template-rows:repeat(2,1fr)}
#mhFeed .pv-b.pv-list i:nth-child(odd){width:100%}#mhFeed .pv-b.pv-list i:nth-child(even){width:5px}
#mhFeed .pv-b.pv-card{grid-template-rows:1fr 1fr}#mhFeed .pv-b.pv-card i:nth-child(n+3){display:none}
#mhFeed .pv-mini{display:none}
#mhFeed.pv-grid .pv-wrap{display:grid;grid-template-columns:repeat(3,1fr);gap:3px}
#mhFeed.pv-grid article.cy-post,#mhFeed.pv-list article.cy-post{padding:0!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important}
#mhFeed.pv-grid article.cy-post:not(.pv-open)>:not(.pv-mini),#mhFeed.pv-list article.cy-post:not(.pv-open)>:not(.pv-mini),#mhFeed article.cy-post .pv-close{display:none!important}
#mhFeed.pv-grid article.pv-open{grid-column:1/-1;padding:8px 0!important}#mhFeed.pv-grid article.pv-open>.pv-mini,#mhFeed.pv-list article.pv-open>.pv-mini .pv-th{display:none!important}
#mhFeed:is(.pv-grid,.pv-list) article.pv-open .pv-close{display:block!important;margin:4px 0 8px auto}
#mhFeed.pv-grid .pv-mini{display:block;aspect-ratio:1;border-radius:6px;overflow:hidden;background:#F2F2F2;cursor:pointer}
#mhFeed.pv-grid .pv-mini .pv-tx{display:none}
#mhFeed.pv-grid .pv-mini:not(.has-img) .pv-tx{display:block;padding:8px;font-size:12px;line-height:1.4;overflow:hidden;height:100%;box-sizing:border-box}
#mhFeed.pv-grid .pv-mini:not(.has-img) .pv-tx small{display:none}
#mhFeed .pv-th{display:block;width:100%;height:100%}#mhFeed .pv-th img{width:100%;height:100%;object-fit:cover;display:block;margin:0!important;border-radius:0!important}
#mhFeed.pv-list .pv-wrap{display:grid}
#mhFeed.pv-list article.cy-post+article.cy-post{border-top:1px dashed color-mix(in srgb,var(--surface-sub) 12%,transparent)!important}
#mhFeed.pv-list .pv-mini{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:10px 0;cursor:pointer}
#mhFeed.pv-list .pv-tx{display:grid;gap:3px;min-width:0}
#mhFeed.pv-list .pv-tx b{font-weight:700;font-size:13.5px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#mhFeed.pv-list .pv-tx small{font-size:11px;color:var(--c-text-muted,#999)}
#mhFeed.pv-list .pv-th{width:64px;height:64px;border-radius:6px;overflow:hidden}`;document.head.appendChild(st)})();
/* ── v259 ①「내 홈피 BGM」 플레이어를 원래 오른쪽 위 창 크기(260px)로 ②레시피 카드: 재료를 접지 않고 사진 옆에 바로 —
   글씨 · 간격을 줄이고, 글자가 사진보다 아래로 내려가지 않게(넘치면 잘라요) ── */
(function(){const st=document.createElement('style');st.textContent=`
#bgmPlayer.cyp-in{width:min(260px,100%)!important}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold{grid-template-columns:100px 1fr!important;grid-template-rows:auto 1fr auto!important;grid-template-areas:"ph hd" "ph ." "ph mo"!important;align-items:stretch!important;min-height:104px}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .rph-card{grid-area:ph!important;grid-row:1/4!important;align-self:stretch!important;height:100%!important;min-height:104px!important;aspect-ratio:auto!important;margin:0!important}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .rph-card img{width:100%!important;height:100%!important;object-fit:cover!important}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .cbody{grid-area:hd!important;align-self:start!important;padding:6px 10px 2px!important}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .cbody h3{margin:2px 0 0!important;line-height:1.25!important}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .cbody .meta{margin:0!important}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .co-more,html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .pt,html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .subt{display:none!important}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .cmore,html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold:not(.is-open) .cmore{display:block!important;grid-area:mo!important;align-self:end!important;padding:2px 10px 6px!important;border:0!important;box-sizing:border-box}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .cmore .ing{display:block!important;margin:0 0 1px!important;line-height:1.3!important;font-size:10px!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .cmore .lab{display:inline!important;margin:0 3px 0 0!important;padding:0!important;font-size:9.5px!important;opacity:.6;background:none!important;border:0!important}
html:not([data-ui=big]) :is(.res,#igFeed) .card.co-fold .cmore .i{display:inline!important;margin:0 4px 0 0!important;padding:0!important;font-size:10px!important;line-height:1.3!important;background:none!important;border:0!important;box-shadow:none!important;min-height:0!important}`;document.head.appendChild(st)})();
/* v260: 「바로 만들 수 있는 요리」 설명 숨김 · 필터는 「필터 ▾」 한 단어로 접었다 펴요 */
(function(){const st=document.createElement('style');st.textContent=`
#h1s{display:none!important}
.rfold>summary .rf-sum{display:none!important}
.rfold>summary{display:flex!important;justify-content:flex-end!important;padding:2px 0!important;min-height:0!important;list-style:none}
.rfold>summary::-webkit-details-marker{display:none}
.rfold>summary .rf-arr{font-size:12px!important;opacity:.75;font-weight:400!important}`;document.head.appendChild(st)})();
document.querySelectorAll('.rfold .rf-arr').forEach(a=>{const d=a.closest('details');const f=()=>{a.textContent=d.open?'필터 ▴':'필터 ▾'};f();d.addEventListener('toggle',f)});
/* v261: 소셜 상태 글자 · 「메뉴추천」 제목 숨김 · 필터는 칩 줄 끝 「필터」 버튼으로 */
(function(){const st=document.createElement('style');st.textContent=`
#sshNote,#clqNote,#igtNote,.res>.phead .phead-row>h2{display:none!important}
.res>.phead .phead-row{justify-content:flex-end!important}
.rfold>summary{display:none!important}
.rfold:not([open]){margin:0!important;padding:0!important;border:0!important;height:0;overflow:hidden}
.modes .rf-tog{flex:0 0 auto}`;document.head.appendChild(st)})();
document.querySelectorAll('details.rfold').forEach(d=>{const row=d.parentElement&&d.parentElement.querySelector('.modes');if(!row||row.querySelector('.rf-tog'))return;
  row.insertAdjacentHTML('beforeend','<button type="button" class="chip rf-tog" aria-expanded="false">필터</button>');const b=row.querySelector('.rf-tog');
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();d.open=!d.open});d.addEventListener('toggle',()=>{b.setAttribute('aria-expanded',String(d.open));b.setAttribute('aria-pressed',String(d.open));b.textContent=d.open?'필터 ▴':'필터'})});
/* v263: 카드에서 「있으면 더 좋음」 줄은 빼요 (보유 재료 · 추가 필요만) — 상세 화면에는 그대로 */
{const _cdV=card;card=function(e){let h=_cdV.apply(this,arguments);try{if(!(typeof coBig==='function'&&coBig()))h=String(h).replace(/<div class="ing"><span class="lab">있으면 더 좋음<\/span>[\s\S]*?<\/div>/g,'')}catch(x){}return h}}
try{render()}catch(e){}
/* v264: 설정의 「썸네일 이름 상태」 · 「지운 레시피」 숨김 / 모두의 갤러리 인벤토리 칸(회색 칸 · 빈칸) 없앰 */
(function(){const st=document.createElement('style');st.textContent=`
#setIgt,#setRhide{display:none!important}
#galGrid .gal-inv-empty{display:none!important}
#galGrid .gal-t.is-char{background:none!important;box-shadow:none!important;border-radius:0!important;padding:0!important}`;document.head.appendChild(st)})();
/* ── v265 설정 레이아웃 정리 (보내 준 그림의 배치만 따라요 · 도트 감성은 그대로) ──
   「♪ 내 홈피 BGM ───」 제목 줄 → 둥근 플레이어 카드(위: BGM · 곡 이름 / 아래: 재생 · 정지 · 이전/다음 · 볼륨 · LIST / 곡 수)
   → 구분선 → 파티 이름 · 「👥 2명 ▾」 · 초대 코드 상자 + 코드 복사 · 설명 → 구분선 → 「파티 나가기」 */
(function(){const h=$('#rbT');if(h&&!h.querySelector('.pxi')){h.classList.add('rb-h');h.insertAdjacentHTML('afterbegin',pxi('noteOn'))}})();
{const _rpL=renderParty;renderParty=function(){const r=_rpL.apply(this,arguments);try{const b=$('#party');if(!b||!PARTY.id)return r;b.classList.add('pl-set');
    b.querySelectorAll(':scope>p.small').forEach(p=>{if(/참여했어요|다시 연결했어요|들어왔어요/.test(p.textContent))p.classList.add('pl-gone')});
    const pc=b.querySelector('.pc-row');if(pc){const code=pc.querySelector('b');if(code)code.classList.add('pl-code');const lab=pc.querySelector('.small');if(lab)lab.classList.add('pl-lab');const cp=pc.querySelector('[data-pccopy]');if(cp&&!cp.querySelector('.pl-ic'))cp.insertAdjacentHTML('beforeend','<span class="pl-ic" aria-hidden="true"> ⧉</span>')}
    const lv=b.querySelector('[data-pleave]');if(lv){const row=lv.closest('.row');row&&row.classList.add('pl-leave')}}catch(e){}return r}}
try{renderParty()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#pSet .rb-set{padding-bottom:18px!important;border-bottom:1px solid #ECECEC!important;margin-bottom:6px}
#rbT.rb-h{display:flex!important;align-items:center;gap:6px}
#rbT.rb-h .pxi{width:18px;height:18px;flex:none}
#rbT.rb-h::after{content:"";flex:1;height:1px;margin-left:8px;background:color-mix(in srgb,var(--accent-point) 70%,#fff)}
#bgmPlayer.cyp-in{width:auto!important;max-width:360px!important;padding:12px 14px!important;border-radius:14px!important;border:1px solid #E6E6E6!important;background:#fff!important;box-shadow:0 2px 8px rgba(0,0,0,.05)!important}
#bgmPlayer.cyp-in .cyp-top{display:flex!important;align-items:center;gap:10px;padding-bottom:10px!important;border-bottom:1px solid #EFEFEF;margin-bottom:10px}
#bgmPlayer.cyp-in .cyp-lbl{padding:3px 8px!important;border-radius:6px!important;font-size:12px!important}
#bgmPlayer.cyp-in .cyp-title{flex:1;min-width:0;border:0!important;background:none!important;padding:0!important;box-shadow:none!important;text-align:left!important;font-size:13px}
#bgmPlayer.cyp-in .cyp-ctl{display:flex!important;align-items:center;gap:8px;background:none!important;padding:0!important}
#bgmPlayer.cyp-in .cyp-ctl>button{min-height:0!important;background:none!important;border:0!important;box-shadow:none!important;padding:4px!important;font-size:12px}
#bgmPlayer.cyp-in #cypPlay{width:34px;height:30px;border-radius:8px!important;background:var(--accent-point)!important;display:grid;place-items:center}
#bgmPlayer.cyp-in #cypVol{flex:1;min-width:60px}
#bgmPlayer.cyp-in .cyp-ctl>.cyp-listbtn{border:1px solid #E1E1E1!important;border-radius:8px!important;padding:4px 10px!important}
#bgmPlayer.cyp-in .cyp-foot{margin:10px 0 0!important;border:0!important;padding:0!important}
#party.pl-set>h3{font-size:17px!important;margin:4px 0 10px!important}
#party.pl-set .pl-gone{display:none!important}
#party.pl-set .pk-tog{padding:6px 14px!important;font-size:14px}
#party.pl-set .pc-row{gap:10px!important;margin:12px 0 8px;flex-wrap:nowrap!important}
#party.pl-set .pl-lab{flex:none;font-size:13px}
#party.pl-set .pl-code{flex:1;min-width:0;text-align:center;font-size:17px!important;letter-spacing:1px!important;padding:6px 10px;border:1px solid #E6E6E6;border-radius:10px;background:#fff;white-space:nowrap}
#party.pl-set [data-pccopy]{flex:none;border:1px solid #E1E1E1!important;border-radius:10px!important;background:#fff!important;padding:6px 12px!important;min-height:0!important;box-shadow:none!important;white-space:nowrap}
#party.pl-set .pl-leave{margin-top:12px;padding-top:16px;border-top:1px solid #ECECEC}
#party.pl-set .pl-leave [data-pleave]{border:1px solid #E1E1E1!important;border-radius:999px!important;background:#fff!important;padding:8px 18px!important;color:var(--c-text)!important;text-decoration:none!important;box-shadow:none!important;min-height:0!important}`;document.head.appendChild(st)})();
/* ── v266 꾸미기 목록 레이아웃 (보내 준 그림의 배치만) — 둥근 테두리 카드 · 왼쪽 연한 아이콘 칸 · 제목 + 짧은 한 줄 · 오른쪽 › ── */
(function(){const C={dcChar:'나를 닮은 캐릭터',dcCat:'같이 사는 고양이',dcRoom:'방 배경 꾸미기',dcGal:'다른 사람 꾸미기 구경'};
  for(const [id,t] of Object.entries(C)){const c=document.querySelector(`#${id}>summary .t-caption`);if(c)c.textContent=t}
  const st=document.createElement('style');st.textContent=`
#pDeco.mh-deco-pane{gap:8px!important;row-gap:8px!important}
#pDeco .dc-sec.mh-char{border:1px solid #E8E8E8!important;border-radius:14px!important;background:#fff!important;overflow:hidden}
#pDeco .dc-sec>summary{gap:12px!important;padding:10px 12px!important;border-radius:0!important}
#pDeco .dc-sec .dc-ico{width:44px!important;height:44px!important;flex:none;border-radius:10px!important;background:#F5F5F5!important;display:grid!important;place-items:center;overflow:hidden;padding:4px;box-sizing:border-box}
#pDeco .dc-sec .dc-ico img{max-width:100%!important;max-height:100%!important;width:auto!important;height:auto!important;object-fit:contain}
#pDeco .dc-sec .mh-char-t{display:grid!important;gap:2px!important}
#pDeco .dc-sec .mh-char-t .t-title{font-size:14px!important}
#pDeco .dc-sec .mh-char-t .t-caption{display:block!important;font-size:11px!important;opacity:.6}
#pDeco .dc-sec .mh-char-arr{opacity:.35;font-size:16px}
#pDeco .dc-sec[open]>summary{border-bottom:1px solid #F0F0F0}
#pDeco .dc-sec>.dc-body{padding:10px 12px 12px!important}`;document.head.appendChild(st)})();
/* ── v267 모두의 갤러리 캐릭터를 고양이 고르기와 같은 모양으로 — 4칸 · 연한 연두 둥근 칸 · 그림 · 이름 · 🪙가격
   (내가 지금 쓰는 캐릭터는 진한 연두 · 내 것 / 이미 산 것은 가격 없이) ── */
{const _grS=galRender;galRender=function(){const r=_grS.apply(this,arguments);try{const cur=MYAVA&&MYAVA.img;document.querySelectorAll('#galGrid .gal-t.is-char').forEach(t=>{const g=GAL.find(x=>x.id===t.dataset.gal);t.classList.toggle('gal-cur',!!(g&&cur&&g.img===cur));const c=t.querySelector('.gal-cap');if(c&&g)c.textContent=String(g.nick||'익명').slice(0,10)})}catch(e){}return r}}
try{galRender()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#galSec #galGrid.k-char,#galSec #galGrid .gal-inv{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:6px!important;justify-content:stretch!important}
#galSec #galGrid .gal-t.is-char{width:auto!important;height:auto!important;aspect-ratio:auto!important;display:grid!important;justify-items:center;align-content:start;gap:2px;padding:6px 2px 7px!important;border:0!important;border-radius:12px!important;background:color-mix(in srgb,var(--accent-point) 10%,#fff)!important;box-shadow:none!important;color:#333!important;overflow:visible!important}
#galSec #galGrid .gal-t.is-char.gal-cur{background:var(--accent-point)!important;color:var(--on-accent)!important}
#galSec #galGrid .gal-t.is-char .gal-im{width:auto!important;height:46px!important;aspect-ratio:auto!important;background:none!important;display:grid;place-items:center}
#galSec #galGrid .gal-t.is-char .gal-im img{height:46px!important;width:auto!important;max-width:100%;object-fit:contain}
#galSec #galGrid .gal-t.is-char .gal-cap{display:block!important;position:static!important;background:none!important;padding:0!important;font-size:10px!important;line-height:1.2;color:inherit!important;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}
#galSec #galGrid .gal-t.is-char .co-badge{position:static!important;transform:none!important;margin:3px auto 0!important;padding:2px 7px 2px 3px!important;font-size:11px!important}
#galSec #galGrid .gal-inv-empty{display:none!important}`;document.head.appendChild(st)})();
/* v268: 친구 미니홈피 「레시피」 사기 목록에 사진도 — 왼쪽 작은 사진(없으면 기본 그림) · 제목 · 🪙가격 */
{const _rdP=rdRender;rdRender=function(){const r=_rdP.apply(this,arguments);try{const L=coRcList();document.querySelectorAll('#pDraw .co-rci').forEach(b=>{if(b.querySelector('.co-rth'))return;const x=L[+b.dataset.corc];if(!x)return;
    let src='',fb='';try{src=rpSrc(x.r).src||'';fb=rpFallback(x.r)||''}catch(e){}if(!src)src=fb;
    b.insertAdjacentHTML('afterbegin',`<span class="co-rth"><img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-fb="${esc(fb)}" onerror="if(this.dataset.fb&&this.src!==this.dataset.fb){this.src=this.dataset.fb}else{this.remove()}"></span>`)})}catch(e){}return r}}
(function(){const st=document.createElement('style');st.textContent=`
#pDraw .co-rci{display:flex!important;align-items:center;gap:10px}
#pDraw .co-rth{flex:none;width:48px;height:48px;border-radius:8px;overflow:hidden;background:#F2F2F2;display:block}
#pDraw .co-rth img{width:100%;height:100%;object-fit:cover;display:block}
#pDraw .co-rcp{margin-left:auto}`;document.head.appendChild(st)})();
/* ── v269 ① 모두의 갤러리 미니룸도 캐릭터처럼: 연두 칸 · 방 그림 · 이름 · 🪙50 · 누르면 코인으로 사고 바로 내 방 배경으로
   ② 누가 내 캐릭터 · 미니룸을 사면 그 코인이 나에게 들어와요 — 산 사람이 그 그림에 「샀어요」 표시(buys)를 남기고,
      내가 갤러리를 열 때 새로 팔린 만큼 받아요(이 폰에서 한 번씩만) ── */
const GB_SENT='fridge-chef-galbuy-sent',GB_SOLD='fridge-chef-galsold';
const gbJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}};
async function gbReport(){try{if(typeof CO!=='object'||!CO.own||!CO.own.gal)return;const sent=gbJ(GB_SENT,{});const ids=Object.keys(CO.own.gal).filter(id=>!sent[id]);if(!ids.length)return;
  const be=await backend();if(!be||!be.galBuy)return;for(const id of ids){try{await be.galBuy(id);sent[id]=1}catch(e){if(/not-found/i.test(String(e&&e.code||e)))sent[id]=1}}localStorage.setItem(GB_SENT,JSON.stringify(sent))}catch(e){}}
function gbCredit(list){try{const L=list||(typeof GAL!=='undefined'?GAL:[]);const me=GAL_UID||(typeof BE==='object'&&BE&&BE.uid);if(!me||typeof coEarn!=='function'||VISIT)return;const sold=gbJ(GB_SOLD,{});let got=0,n=0;
  L.forEach(g=>{if(g.uid!==me)return;const c=(g.buys||[]).filter(u=>u&&u!==me).length;const was=sold[g.id]||0;if(c>was){const k=c-was;got+=k*(Number.isInteger(g.price)?g.price:(g.kind==='room'?CO_PRICE.room:CO_PRICE.char));n+=k}sold[g.id]=Math.max(c,was)});
  localStorage.setItem(GB_SOLD,JSON.stringify(sold));if(n>0){if(got>0)coEarn(null,got,`갤러리 판매 ${n}개`);toast(got?`내 그림이 ${n}번 팔렸어요 · +${got}코인`:`내 그림을 ${n}명이 가져갔어요`);try{playSfx('success')}catch(e){}}}catch(e){}}
/* v277: 갤러리를 안 열어도 내 그림 판매를 확인해요 (앱 켤 때 · 10분마다) */
async function gbPoll(){try{if(document.hidden||VISIT)return;const be=await backend();if(!be||!be.galMine)return;const L=await be.galMine();gbCredit(L)}catch(e){}}
setTimeout(gbPoll,7000);setInterval(gbPoll,10*60000);
{const _csB=coSave;coSave=function(){const r=_csB.apply(this,arguments);setTimeout(gbReport,300);return r}}
setTimeout(gbReport,4000);
{const _grR=galRender;galRender=function(){const r=_grR.apply(this,arguments);try{gbCredit();const big=typeof coBig==='function'&&coBig();
    document.querySelectorAll('#galGrid .gal-t.is-room').forEach(t=>{const g=GAL.find(x=>x.id===t.dataset.gal);const c=t.querySelector('.gal-cap');if(c&&g)c.textContent=String(g.nick||'익명').slice(0,10);
      t.querySelector('.co-badge')&&t.querySelector('.co-badge').remove();if(g&&!big&&!VISIT&&!galOwned(g))t.insertAdjacentHTML('beforeend',coBadge(CO_PRICE.room))})}catch(e){}return r}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#galGrid .gal-t.is-room');if(!t)return;const g=GAL.find(x=>x.id===t.dataset.gal);if(!g||g.uid===GAL_UID||(typeof coBig==='function'&&coBig()))return;
  e.preventDefault();e.stopPropagation();if(CO.own.gal[g.id]){coUseRoom(g);return}
  coAsk(t,`${String(g.nick||'익명').slice(0,10)}님의 미니룸 배경 쓰기`,CO_PRICE.room,()=>{CO.own.gal[g.id]=1;coSave();coUseRoom(g);setTimeout(()=>{try{galRender()}catch(x){}},300)})},true);
try{galRender()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#galSec #galGrid.k-room,#galSec #galGrid .gal-rooms{display:grid!important;grid-template-columns:repeat(2,1fr)!important;gap:6px!important}
#galSec #galGrid .gal-t.is-room{display:grid!important;justify-items:center;align-content:start;gap:3px;padding:6px 6px 8px!important;border:0!important;border-radius:12px!important;background:color-mix(in srgb,var(--accent-point) 10%,#fff)!important;box-shadow:none!important;color:#333!important;overflow:visible!important;height:auto!important}
#galSec #galGrid .gal-t.is-room .gal-im{width:100%!important;aspect-ratio:2/1!important;border-radius:8px;overflow:hidden;background:#fff!important}
#galSec #galGrid .gal-t.is-room .gal-im img{width:100%!important;height:100%!important;object-fit:cover}
#galSec #galGrid .gal-t.is-room .gal-cap{display:block!important;position:static!important;background:none!important;padding:0!important;font-size:10px!important;line-height:1.2;color:inherit!important;text-align:center}
#galSec #galGrid .gal-t.is-room .co-badge{position:static!important;transform:none!important;margin:2px auto 0!important;padding:2px 7px 2px 3px!important;font-size:11px!important}
#galSec #galGrid .gal-t.is-room .co-badge img{width:11px!important;height:13px!important;object-fit:contain!important}`;document.head.appendChild(st)})();
/* ── v270 ① 놀러 간 방의 「초대 코드 · 파티 들어가기」 줄 숨김
   ② 음식 스티커: 「2026년 12월」 옆에 작게 「외식비 ○만원 방어」 (그 달 스티커 1개 = 집밥 1끼 = 외식 1만원 아낀 셈)
   ③ 스티커를 누르면 음식 이름 · 올린 사람(나)만 「이름 고치기」 → 파티원 화면에도 바뀐 이름으로 ── */
const STK_SAVE_PER=12000;/* v310: 스티커 1장 = 12,000원 */
const wonTxt=n=>Math.round(n).toLocaleString('ko-KR')+'원';
{const _rsS=renderStk;renderStk=function(){const r=_rsS.apply(this,arguments);try{const mon=$('#stkMon');if(!mon)return r;const n=stkList().filter(s=>String(s.day||'').slice(0,7)===stkMon).length;
    let el=$('#stkSave');if(!el){mon.insertAdjacentHTML('afterend','<span id="stkSave" class="stk-save"></span>');el=$('#stkSave')}const won=n*STK_SAVE_PER;/* 스티커마다 매긴 외식 시세 합(없으면 1끼 1만원) */
    el.textContent=n&&won?`외식비 ${wonTxt(won)} 방어`:'';el.hidden=!(n&&won)}catch(e){}return r}}
function stkMineId(id){try{if(VISIT)return false;const me=typeof me_==='function'?me_():null;const u=typeof SP_UID==='object'?SP_UID[id]:'';return !u||!me||u===me}catch(e){return true}}
{const _sov=stkOpenView;stkOpenView=function(id){const r=_sov.apply(this,arguments);try{const t=document.querySelector('#stkVw .stk-vw-t');if(!t)return r;t.querySelector('.stk-ren')&&t.querySelector('.stk-ren').remove();
    t.querySelector('.stk-nm')&&t.querySelector('.stk-nm').remove();const nm=$('#stkVwName');nm.hidden=false;
    /* v271: 내 스티커는 이름 칸을 바로 눌러 고쳐요(엔터 · 다른 곳 누르면 저장) */
    if(stkMineId(id)){const s=stkList().find(x=>x.id===id);nm.hidden=true;nm.insertAdjacentHTML('afterend',`<input type="text" class="stk-nm" maxlength="20" value="${esc(s&&s.name||'')}" placeholder="음식 이름 적기 ✎" aria-label="음식 이름">`)}}catch(e){}return r}}
function stkNameSave(v){v=String(v||'').trim().slice(0,20);const L=stkList(),s=L.find(x=>x.id===stkVid);if(!s||s.name===v)return;s.name=v;if(!stkStore(L))return;
  try{const bid=typeof STK_OWN==='object'&&STK_OWN.bid;if(bid&&BE&&BE.stkPut&&PARTY.id)BE.stkPut(bid,stkNorm(s)).catch(()=>toast('파티원 화면에는 아직 안 바뀌었어요 · 잠시 뒤 다시 해 주세요'))}catch(x){}
  $('#stkVwName').textContent=v||'이름 없는 요리';$('#stkVwImg').alt=v||'음식 스티커';try{playSfx('success')}catch(x){}toast(v?`'${v}'(으)로 바꿨어요`:'이름을 지웠어요');renderStk();try{renderRecent()}catch(x){}}
document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('#stkVw .stk-nm');if(i)stkNameSave(i.value)},true);
document.addEventListener('keydown',e=>{const i=e.target.closest&&e.target.closest('#stkVw .stk-nm');if(i&&e.key==='Enter'){e.preventDefault();i.blur()}},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#stkRenBtn');if(!b)return;e.preventDefault();e.stopPropagation();const s=stkList().find(x=>x.id===stkVid);if(!s)return;
  b.parentElement.innerHTML=`<form id="stkRenF" class="stk-renf"><input type="text" maxlength="20" value="${esc(s.name||'')}" placeholder="음식 이름" aria-label="음식 이름"><button type="submit" class="chip">저장</button></form>`;const i=$('#stkRenF input');i&&i.focus()},true);
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('#stkRenF');if(!f)return;e.preventDefault();const v=f.querySelector('input').value.trim().slice(0,20);
  const L=stkList(),s=L.find(x=>x.id===stkVid);if(!s)return;s.name=v;if(!stkStore(L))return;
  try{const bid=typeof STK_OWN==='object'&&STK_OWN.bid;if(bid&&BE&&BE.stkPut&&PARTY.id)BE.stkPut(bid,stkNorm(s)).catch(()=>toast('파티원 화면에는 아직 안 바뀌었어요 · 잠시 뒤 다시 해 주세요'))}catch(x){}
  $('#stkVwName').textContent=v||'이름 없는 요리';$('#stkVwImg').alt=v||'음식 스티커';f.parentElement.innerHTML='<button type="button" class="btn--text" id="stkRenBtn">이름 고치기</button>';try{playSfx('success')}catch(x){}toast('이름을 바꿨어요');renderStk();try{renderRecent()}catch(x){}},true);
(function(){const st=document.createElement('style');st.textContent=`
#mhVisit .mv-pnote{display:none!important}
.stk-month .stk-save{align-self:center;margin-left:4px;padding:0;background:none;font-size:10px;font-weight:400;opacity:.55;white-space:nowrap}
#stkVw .ss-vw{display:none!important}
#stkVw .stk-nm{width:100%;max-width:240px;text-align:center;font:inherit;font-weight:700;font-size:15px;border:0!important;border-bottom:1px dashed #CFCFCF!important;background:none!important;padding:4px 0!important;box-shadow:none!important;outline:none}
#stkVw .stk-nm:focus{border-bottom-color:#333!important}
#stkVw .stk-vw-t{flex-wrap:wrap}
#stkVw .stk-ren{flex-basis:100%;display:flex;justify-content:center;margin-top:4px}
#stkVw .stk-renf{display:flex;gap:6px;width:100%;max-width:260px}
#stkVw .stk-renf input{flex:1;min-width:0}`;document.head.appendChild(st)})();
/* v272: 소셜 「소셜 레시피」 제목 숨김 · 「새글 · 지금 업데이트 · 계정 설정 · 팔로우 ▾」를 한 줄로 */
function igOneRow(){try{const h=document.querySelector('#igSec .ig-head'),l=document.querySelector('#igWave .wv-l');if(h&&l&&l.parentElement!==h)h.appendChild(l)}catch(e){}}
{const _wvR=waveRender;waveRender=function(){const r=_wvR.apply(this,arguments);igOneRow();return r}}
igOneRow();
(function(){const st=document.createElement('style');st.textContent=`
#pgInsta>.phead{display:none!important}
#igSec .ig-head{display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:6px!important;overflow-x:auto;scrollbar-width:none}
#igSec .ig-head::-webkit-scrollbar{display:none}
#igSec .ig-head>*{flex:0 0 auto;white-space:nowrap;margin:0!important}
#igSec .ig-head .wv-l{margin-left:auto!important}
#igSec .ig-head .wv-l select{-webkit-appearance:none;appearance:none;max-width:112px;height:auto!important;min-height:0!important;font-size:12px!important;padding:5px 22px 5px 10px!important;border:0!important;border-radius:999px!important;background:#F2F2F2 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='5'%3E%3Cpath d='M0 0h8L4 5z' fill='%23333'/%3E%3C/svg%3E") no-repeat right 9px center!important;box-shadow:none!important;color:#333!important;text-overflow:ellipsis}
#igWave:not(:has(.wv-bar:not(:empty))){display:none!important}`;document.head.appendChild(st)})();
/* v273: 미니홈피 위쪽 여백 줄이기 (위 칸이 다 숨겨져 있어도 남던 여백 48px → 8px) */
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #pgParty{padding-top:4px!important}
html:not([data-ui=big]) #pgParty>.mh-body{margin-top:4px!important}`;document.head.appendChild(st)})();
/* ── v274 모두의 갤러리 = 캐시샵 배치 (보내 준 그림의 레이아웃만 · 색은 앱 그대로)
   2칸씩 상품 카드: 왼쪽 그림 칸(HOT · NEW 딱지) / 오른쪽 이름 · 🪙가격 · [사기][찜 ♥] · 아래 쪽 번호(10개씩)
   그림을 누르면 크게 보기 · 「사기」 = 코인으로 사고 바로 쓰기(산 건 「쓰기」) · 「찜」 = 좋아요 ── */
const GS_N=10;let GS_PG={};
const galPrice=g=>Number.isInteger(g&&g.price)?g.price:(g&&g.kind==='room'?CO_PRICE.room:CO_PRICE.char);
function gsCard(g){const mine=g.uid===GAL_UID,own=galOwned(g),room=g.kind==='room',price=galPrice(g);
  const now=Date.now(),isNew=now-(+g.ts||0)<3*864e5,hot=(g.likes||[]).length>=3||(g.buys||[]).length>=2,liked=(g.likes||[]).includes(GAL_UID);
  return `<div class="gs-card${room?' is-room':' is-char'}" data-gsid="${esc(g.id)}">
    <button type="button" class="gs-im" data-gal="${esc(g.id)}" aria-label="${esc(g.nick||'익명')}님의 ${room?'미니룸':'캐릭터'} 크게 보기"><img src="${g.img}" alt="" loading="lazy">${hot?'<i class="gs-tag hot">HOT</i>':isNew?'<i class="gs-tag new">NEW</i>':''}</button>
    <div class="gs-info"><b class="gs-nm">${esc(String(g.nick||'익명').slice(0,10))}</b>
      <span class="gs-pr">${own&&!mine?'보유':price?`${coImg()} ${price}`:'무료'}</span>
      <span class="gs-bt"><button type="button" class="gs-b gs-buy" data-gsbuy="${esc(g.id)}">${mine||own?'쓰기':(g.buys||[]).some(u=>u&&u!==g.uid)?'판매 완료':'사기'}</button><button type="button" class="gs-b gs-gift" data-gsgift="${esc(g.id)}">선물</button><button type="button" class="gs-b gs-like${liked?' on':''}" data-gslike="${esc(g.id)}" aria-pressed="${liked}">찜${(g.likes||[]).length?' '+(g.likes||[]).length:''}</button></span></div></div>`}
{const _grG=galRender;galRender=function(){const r=_grG.apply(this,arguments);try{const G=$('#galGrid');if(!G||(typeof coBig==='function'&&coBig())||G.classList.contains('is-empty'))return r;
    const ids=[...G.querySelectorAll('.gal-t[data-gal]')].map(t=>t.dataset.gal);const L=ids.map(id=>GAL.find(x=>x.id===id)).filter(Boolean);if(!L.length)return r;
    const k=GAL_K,pages=Math.ceil(L.length/GS_N);let p=Math.min(GS_PG[k]||0,pages-1);GS_PG[k]=p;
    G.className='gal-grid gs-shop';G.innerHTML=`<div class="gs-list">${L.slice(p*GS_N,p*GS_N+GS_N).map(gsCard).join('')}</div>${pages>1?`<nav class="gs-pages" aria-label="쪽">${Array.from({length:pages},(_,i)=>`<button type="button" class="gs-pg${i===p?' on':''}" data-gspg="${i}" aria-current="${i===p?'page':'false'}">${i+1}</button>`).join('')}</nav>`:''}`}catch(e){}return r}}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('#galGrid [data-gspg],#galGrid [data-gsbuy],#galGrid [data-gslike],#galGrid [data-gsgift]');if(!t)return;e.preventDefault();e.stopPropagation();
  if(t.dataset.gspg!=null){GS_PG[GAL_K]=+t.dataset.gspg;try{playSfx('tap')}catch(x){}galRender();$('#galSec').scrollIntoView({block:'nearest'});return}
  const id=t.dataset.gsbuy||t.dataset.gslike||t.dataset.gsgift,g=GAL.find(x=>x.id===id);if(!g)return;
  if(t.dataset.gsgift){if(typeof ibGiftOpen==='function')ibGiftOpen(g);return}
  if(t.dataset.gslike){const on=!(g.likes||[]).includes(GAL_UID);try{const be=await backend();await be.galLike(g.id,on);g.likes=on?[...new Set([...(g.likes||[]),GAL_UID])]:(g.likes||[]).filter(u=>u!==GAL_UID);playSfx(on?'success':'tap');galRender()}catch(x){toast('찜하지 못했어요')}return}
  /* v277: 올린 사람이 정한 가격으로 사요 */
  const price=galPrice(g),have=g.uid===GAL_UID||CO.own.gal[g.id];
  const use=()=>{if(g.kind==='room'){coUseRoom(g)}else if(g.kind==='pet'){typeof petTake==='function'&&petTake(g)}else if(['furn','wall','floor'].includes(g.kind)){if(window.RPX&&RPX.take)RPX.take(g)}else{t.dataset.gal=g.id;try{galApply(t)}finally{delete t.dataset.gal}}setTimeout(()=>{try{galRender()}catch(x){}},400)};
  if(have){use();return}
  /* v440 한 사람만 살 수 있어요 · 서버에 「샀어요」를 먼저 남기고(먼저 산 사람이 있으면 막혀요) · 판 사람에게 바로 원이 가요 */
  if((g.buys||[]).some(u=>u&&u!==g.uid)){try{playSfx('error')}catch(x){}toast('이미 팔린 물건이에요');return}
  const KN={room:'미니룸',pet:'펫',furn:'가구',wall:'벽지',floor:'바닥'}[g.kind]||'캐릭터';
  coAsk(t,`${String(g.nick||'익명').slice(0,10)}님의 ${KN}`,price,async()=>{try{const be=await backend();if(be&&be.galBuy)await be.galBuy(g.id)}
    catch(err){try{coEarn(null,price,'구매 취소 · 돌려받음')}catch(x){}try{playSfx('error')}catch(x){}toast('방금 다른 사람이 먼저 샀어요 · 원은 돌려드렸어요');try{g.buys=[...(g.buys||[]),'?'];galRender();typeof mkPaint==='function'&&mkPaint()}catch(x){}return}
    g.buys=[...(g.buys||[]),GAL_UID];CO.own.gal[g.id]=1;try{const sent=gbJ(GB_SENT,{});sent[g.id]=1;localStorage.setItem(GB_SENT,JSON.stringify(sent))}catch(x){}coSave();
    if(price>0&&g.uid&&typeof ibSend==='function'){try{ibSend(g.uid,{kind:'sale',gk:g.kind,gid:String(g.id).slice(0,40),amt:price,code:''}).catch(()=>{})}catch(x){}}
    use();try{typeof mkPaint==='function'&&mkPaint()}catch(x){}});},true);
try{galRender()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#galSec #galGrid.gs-shop{display:block!important}
#galGrid .gs-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#galGrid .gs-card{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;align-items:center;padding:7px;border-radius:10px;background:color-mix(in srgb,var(--accent-point) 10%,#fff)}
#galGrid .gs-im{position:relative;width:52px;height:52px;padding:3px!important;border:0!important;border-radius:8px!important;background:#fff!important;box-shadow:none!important;min-height:0!important;display:grid;place-items:center;overflow:hidden}
#galGrid .gs-card.is-char .gs-im img{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain}
#galGrid .gs-card.is-room .gs-im{padding:0!important}#galGrid .gs-card.is-room .gs-im img{width:100%;height:100%;object-fit:cover}
#galGrid .gs-tag{position:absolute;left:0;top:0;padding:1px 4px;font-style:normal;font-size:8px;font-weight:700;line-height:1.2;border-radius:0 0 5px 0;letter-spacing:.5px}
#galGrid .gs-tag.hot{background:var(--accent-point);color:var(--on-accent)}#galGrid .gs-tag.new{background:#333;color:#fff}
#galGrid .gs-info{display:grid;gap:3px;min-width:0}
#galGrid .gs-nm{font-size:11px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#galGrid .gs-pr{display:flex;align-items:center;gap:3px;font-size:10.5px;color:#555}
#galGrid .gs-pr img,#galGrid .gs-pr .co-ic{width:10px!important;height:12px!important;object-fit:contain}
#galGrid .gs-bt{display:flex;gap:3px}
#galGrid .gs-b{flex:1;min-height:0!important;padding:3px 0!important;border:1px solid #DDD!important;border-radius:5px!important;background:#fff!important;font-size:10.5px!important;line-height:1.2;box-shadow:none!important;color:#333!important;white-space:nowrap}
#galGrid .gs-buy{background:var(--accent-point)!important;border-color:transparent!important;color:var(--on-accent)!important}
#galGrid .gs-like.on{border-color:#333!important}
#galGrid .gs-pages{display:flex;justify-content:center;gap:2px;margin-top:8px}
#galGrid .gs-pg{min-height:0!important;min-width:24px;padding:2px 6px!important;border:0!important;background:none!important;box-shadow:none!important;font-size:11px!important;color:#999!important}
#galGrid .gs-pg.on{color:#111!important;font-weight:700;text-decoration:underline}`;document.head.appendChild(st)})();
/* v275: 상점 카드 더 작게 · 캐릭터는 전신이 보이게 세로 칸 · [사기][선물][찜] */
(function(){const st=document.createElement('style');st.textContent=`
#galGrid .gs-list{gap:4px!important}
#galGrid .gs-card{grid-template-columns:40px minmax(0,1fr)!important;gap:6px!important;padding:5px!important;border-radius:8px!important}
#galGrid .gs-card.is-char .gs-im{width:40px!important;height:56px!important;padding:2px!important}
#galGrid .gs-card.is-room .gs-im{width:40px!important;height:40px!important}
#galGrid .gs-card.is-char .gs-im img{width:100%!important;height:100%!important;object-fit:contain!important;object-position:center bottom}
#galGrid .gs-nm{font-size:10px!important}
#galGrid .gs-pr{font-size:9.5px!important}
#galGrid .gs-info{gap:2px!important}
#galGrid .gs-bt{gap:2px!important}
#galGrid .gs-b{padding:2px 0!important;font-size:9.5px!important;border-radius:4px!important}
#galGrid .gs-tag{font-size:7px!important;padding:0 3px!important}`;document.head.appendChild(st)})();
/* v277: 캐릭터 그림을 칸 안에 꽉 맞춰 머리부터 발끝까지 (잘리지 않게) */
(function(){const st=document.createElement('style');st.textContent=`
#galGrid .gs-card .gs-im{display:block!important;position:relative!important}
#galGrid .gs-card .gs-im img{position:absolute!important;inset:2px!important;width:calc(100% - 4px)!important;height:calc(100% - 4px)!important;max-width:none!important;max-height:none!important;object-fit:contain!important;object-position:center bottom!important}
#galGrid .gs-card.is-room .gs-im img{inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important}
.gal-upf{display:flex;align-items:center;gap:6px;margin:6px 0 2px;font-size:12px}
.gal-upf .gal-upp{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border:1px solid #DDD;border-radius:8px;background:#fff}
.gal-upf .gal-upp img{width:11px;height:13px}
.gal-upf input{width:56px!important;min-height:0!important;padding:3px 0!important;border:0!important;background:none!important;font-size:13px!important;box-shadow:none!important}
.gal-upf .gal-upgo{background:var(--accent-point)!important;color:var(--on-accent)!important;padding:4px 12px!important;min-height:0!important}`;document.head.appendChild(st)})();
/* v491 게시물 사진이 안 나오던 문제: 인스타 사진 주소는 며칠 지나면 만료돼요.
   못 불러오면 차례로 → 저장해 둔 작은 사진 · 중계 주소 · 같은 글(소셜)의 새 사진 · 같은 레시피 사진 · 기본 그림 으로 바꿔 보여줘요 */
function pvCands(im){const L=[];const add=u=>{if(u&&typeof u==='string'&&!L.includes(u))L.push(u)};
  const orig=im.dataset.orig||im.getAttribute('src')||'';im.dataset.orig=orig;
  try{if(typeof igImgSrcs==='function')igImgSrcs(orig).forEach(add)}catch(e){}
  const art=im.closest('article');const a=art&&art.querySelector('.sh-src');const src=a&&a.getAttribute('href');
  if(src){try{const P=igPosts();const p=P.find(x=>x.url===src||x.id===src||(x.url&&src&&x.url.replace(/\/$/,'')===src.replace(/\/$/,'')));if(p){try{if(typeof imfWant==='function')imfWant(p)}catch(e){}[p.img,...(p.imgs||[])].forEach(u=>{try{(typeof igImgSrcs==='function'?igImgSrcs(u):[u]).forEach(add)}catch(e){add(u)}})}}catch(e){}
    try{const r=MY.find(x=>x.src===src&&x.img);if(r)(typeof igImgSrcs==='function'?igImgSrcs(r.img):[r.img]).forEach(add)}catch(e){}}
  const fb=art&&art.querySelector('img[data-fb]');if(fb)add(fb.dataset.fb);
  return L.filter(u=>u!==orig)}
document.addEventListener('error',e=>{const im=e.target;if(!im||im.tagName!=='IMG'||!im.closest||!im.closest('#mhFeed'))return;
  if(!im._pvc)im._pvc=pvCands(im);const nx=im._pvc.shift();
  if(nx){e.stopPropagation();im.src=nx;if(im.closest('.sh-ph')&&/^data:image\/svg/.test(nx))im.parentNode.classList.add('is-basic');return}
  const th=im.closest('.pv-th');if(th){const m=th.closest('.pv-mini');th.remove();if(m)m.classList.remove('has-img');return}
  if(im.classList.contains('post-img'))im.style.display='none'},true);
