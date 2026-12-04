/* 냉털 셰프 — 하단 5탭 이동 · 화면 배치 · 앱 시작
   탭: shop(상점) · party(식단 일정·파티) · fridge(냉장고) · recipe(레시피 추천) · mission(미션) */
var TAB='fridge';
// 기존 화면 조각을 탭에 맞는 자리로 옮겨요 (요소 자체를 옮기므로 기존 기능은 그대로)
(function place(){
  const res=document.querySelector('.res');
  const tools=document.createElement('div');tools.className='rtools';tools.id='rtools';
  const modes=document.querySelector('header .modes');const filters=document.querySelector('.side .filters');
  if(modes)tools.appendChild(modes);if(filters)tools.appendChild(filters);
  res.insertBefore(tools,res.firstChild);
  const rs=document.querySelector('.rsearch');if(rs)res.insertBefore(rs,res.firstChild);
  $('#pPlan').insertBefore($('#planSec'),$('#dayTalk'));
})();
function go(t,keep){TAB=t;document.body.dataset.tab=location.hash==='#all'?'all':t;
  document.querySelectorAll('#tabbar [data-go]').forEach(b=>b.dataset.go===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  if(t==='shop')renderShop();
  if(t==='party'){if(!partyUI)partyUI='open';renderParty();setSub(pSub)}
  if(t==='mission')renderMis();
  if(t==='recipe'||t==='fridge')render();
  if(keep&&t==='recipe'){const d=$('#detail');if(d)d.scrollIntoView({block:'start'})}else window.scrollTo(0,0)}
$('#tabbar').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});
$('#coinBtn').onclick=()=>go('mission');
$('#partyBtn').onclick=()=>go('party');
$('#pgMis').addEventListener('click',e=>{if(e.target.closest('[data-goclo]')){go('shop');openClo()}});

renderCats();renderFilters();render();coinBoot();
go(new URLSearchParams(location.search).get('party')?'party':'fridge');
