/* 냉털 셰프 — 하단 5탭 이동 · 화면 배치 · 앱 시작
   아래 탭: 홈(party, 파티 미니홈피) · 냉장고 · 메뉴추천 · 인스타 · 설정(⚙ 설정 창을 열어요)
   캐릭터 만들기(char)는 탭에서 빠지고 홈 › 설정 패널 안으로 들어갔어요. go('char')를 부르면 그리로 데려가요. */
var TAB='fridge';
const TABS=['char','party','fridge','recipe','insta'];
// 기존 화면 조각을 탭에 맞는 자리로 옮겨요 (요소 자체를 옮기므로 기존 기능은 그대로)
(function place(){
  const res=document.querySelector('.res');
  const tools=document.createElement('div');tools.className='rtools card';tools.id='rtools';
  const modes=document.querySelector('header .modes');const filters=document.querySelector('.side .filters');
  if(modes)tools.appendChild(modes);if(filters)tools.appendChild(filters);
  res.insertBefore(tools,res.firstChild);
  const rs=document.querySelector('.rsearch');if(rs)res.insertBefore(rs,res.firstChild);
  const h=document.createElement('div');h.className='phead';h.innerHTML='<h2 class="t-display">메뉴추천</h2><p class="t-caption">내 냉장고 재료로 만들 수 있는 메뉴예요.</p>';res.insertBefore(h,res.firstChild);
  $('#pPlan').insertBefore($('#planSec'),$('#dayTalk'));
  const ph=document.createElement('div');ph.className='phead';ph.innerHTML='<h2 class="t-display">파티 미니홈피</h2><p class="t-caption">일촌들과 식단·사진·방명록을 나누는 우리 냉장고 미니홈피예요.</p>';$('#pgParty').insertBefore(ph,$('#pgParty').firstChild);
})();
// 활성 탭 표시(민트 블록)가 미끄러지듯 이동
function moveInd(){const b=document.querySelector('#tabbar [aria-current=page]');const ind=$('#tabInd');if(!b||!ind)return;ind.style.width=b.offsetWidth+'px';ind.style.transform=`translateX(${b.offsetLeft}px)`}
function closeOverlays(){document.querySelectorAll('.ov.on').forEach(o=>o.classList.remove('on'));document.body.style.overflow=''}
function go(t,keep){if(t==='char'){go('party');if(typeof setSub==='function')setSub('set');typeof charOpen==='function'&&charOpen();return}if(!TABS.includes(t))t='fridge';const same=TAB===t;TAB=t;document.body.dataset.tab=location.hash==='#all'?'all':t;closeOverlays();
  document.querySelectorAll('#tabbar [data-go]').forEach(b=>b.dataset.go===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));moveInd();
  if(!same){const cur=document.querySelector('#tabbar [aria-current=page]');if(cur&&typeof fxPop==='function'){fxPop(cur.querySelector('.pxi'));fxPop(cur.querySelector('.tl'))}}
  if(t==='party'){if(!partyUI)partyUI='open';renderParty();setSub(pSub)}
  if(t==='char')renderChar();
  if(t==='recipe'||t==='fridge')render();
  if(t==='insta'&&typeof igRender==='function')igRender();
  if(typeof bgmPlay==='function'){bgmPlay(trackFor(t));bgmUI()}
  if(keep&&t==='recipe'){const d=$('#detail');if(d)d.scrollIntoView({block:'start'})}else if(!same)window.scrollTo(0,0)}
$('#tabbar').addEventListener('click',e=>{const s=e.target.closest('[data-tset]');if(s){playSfx('tap');fxPop(s.querySelector('.pxi'));typeof setOpen==='function'&&setOpen();return}const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});
$('#partyBtn').onclick=()=>go('party');
window.addEventListener('resize',moveInd);

pxPaint();
renderCats();renderFilters();render();
// 앱을 켜면 파티 → 홈(미니룸)부터 보여요
go('party');if(typeof setSub==='function'&&!new URLSearchParams(location.search).get('party'))setSub('home');
requestAnimationFrame(moveInd);
