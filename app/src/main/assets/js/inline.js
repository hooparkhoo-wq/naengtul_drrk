/* ── 레시피 카드를 누르면 그 자리(카드 바로 아래)에서 상세가 펼쳐져요 (v101) ──
   · 메뉴추천(바로 만들 수 있는 요리 · 업그레이드 · 검색 결과)과 소셜 탭의 레시피 카드에 적용해요.
   · 상세(#detail)는 하나라서, 화면을 다시 그리기 전에는 원래 자리(추천 목록 맨 아래)로 잠깐 돌려 두고
     다 그린 뒤 고른 카드 바로 아래로 옮겨요 → 다시 그려도 상세가 사라지지 않아요.
   · 펼칠 때 누른 카드는 화면의 같은 높이에 그대로 있어요(위에 펼쳐져 있던 상세가 접혀도 화면이 튀지 않게 맞춰요).
   · 같은 카드를 다시 누르거나 「접기 ▲」를 누르면 접혀요. 식단표·위시리스트처럼 다른 곳에서 레시피를 여는 건 예전처럼 아래에서 열려요. */
const DL={id:'',host:'',closed:''};
const dlHome=()=>document.querySelector('section.res');
function dlCardIn(host,id){const box=host==='insta'?$('#igFeed'):document.getElementById(host);return box?box.querySelector(`.card[data-id="${CSS.escape(id)}"]`):null}
function dlPark(){const d=$('#detail'),h=dlHome();if(d&&h&&d.parentElement!==h)h.appendChild(d)}
function dlPlace(){const d=$('#detail');if(!d)return;let c=null;if(DL.id&&st.sel===DL.id)c=dlCardIn(DL.host,DL.id);
  document.querySelectorAll('.card.dl-open').forEach(x=>{if(x!==c)x.classList.remove('dl-open')});
  if(c){if(d.previousElementSibling!==c)c.after(d);d.classList.add('dl-inline');d.hidden=false;c.classList.add('dl-open');
    if(!d.querySelector('.dl-close'))d.insertAdjacentHTML('afterbegin','<button type="button" class="dl-close" aria-label="레시피 접기">접기 ▲</button>')}
  else{dlPark();d.classList.remove('dl-inline');d.querySelectorAll('.dl-close').forEach(x=>x.remove());if(DL.id&&st.sel!==DL.id)DL.id='';d.hidden=!!(DL.closed&&st.sel===DL.closed)}}
{const _r=render;render=function(){dlPark();const o=_r.apply(this,arguments);dlPlace();return o}}
{const _ig=igRender;igRender=function(){dlPark();const o=_ig.apply(this,arguments);dlPlace();return o}}
function dlKeep(host,id,top0){const c=dlCardIn(host,id);if(c&&top0!=null){const dy=c.getBoundingClientRect().top-top0;if(Math.abs(dy)>1)window.scrollBy(0,dy)}}
function dlClose(){const id=DL.id,host=DL.host,c=dlCardIn(host,id),top0=c?c.getBoundingClientRect().top:null;DL.id='';DL.closed=id;playSfx('tap');render();dlKeep(host,id,top0)}
document.addEventListener('click',e=>{
  if(e.target.closest('#detail .dl-close')){e.stopPropagation();dlClose();return}
  const c=e.target.closest('.card[data-id]');if(!c||e.target.closest('.rtools,button:not(.card),input,select,label,a,[data-fav],.rph-edit,.dl-close'))return;
  const host=c.closest('#pgInsta')?'insta':(c.closest('#ready,#up,#srg')||{}).id;if(!host)return;
  e.stopPropagation();e.preventDefault();const id=c.dataset.id,top0=c.getBoundingClientRect().top,d=$('#detail');
  if(DL.id===id&&st.sel===id&&d&&!d.hidden&&d.classList.contains('dl-inline')){dlClose();return}
  DL.id=id;DL.host=host;DL.closed='';st.sel=id;try{planPick=false;cookPick=false}catch(x){}
  playSfx('select');render();dlKeep(host,id,top0);
  /* 상세 윗부분이 화면 아래로 벗어나 있으면 살짝만 올려서 보이게 */
  const dd=$('#detail');if(dd&&dd.classList.contains('dl-inline')){const r=dd.getBoundingClientRect();if(r.top>innerHeight-100)window.scrollBy({top:r.top-innerHeight+220,behavior:"smooth"})}},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest&&e.target.closest('.card[data-id]');if(!c||e.target!==c)return;if(!c.closest('#pgInsta,#ready,#up,#srg'))return;e.preventDefault();e.stopPropagation();c.click()},true);
