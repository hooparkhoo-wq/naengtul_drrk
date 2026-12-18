/* ── v164 미니홈피: 음식 스티커를 「게시물」과 따로 「스티커」 패널로 ──
   왼쪽 메뉴: 홈 · 식단일정 · 게시물 · 스티커 · 위시 · 방명록 · 설정
   홈의 「음식 스티커 · 모아보기」를 누르면 스티커 패널로 가요. (부모님 모드에서는 스티커를 안 보여요) */
(function(){const rail=$('#pSub'),main=$('#mhMain'),sec=$('#stkSec');if(!rail||!main||!sec||$('#pStk'))return;
  const after=rail.querySelector('[data-sub="post"]');const html=`<button type="button" role="tab" data-sub="stk" aria-selected="false" aria-label="음식 스티커">${typeof pxi==='function'?pxi('camera'):''}<span>스티커</span></button>`;
  after?after.insertAdjacentHTML('afterend',html):rail.insertAdjacentHTML('beforeend',html);
  const pane=document.createElement('div');pane.className='pane stk-pane';pane.id='pStk';pane.hidden=true;
  const post=$('#pPost');post&&post.nextSibling?main.insertBefore(pane,post.nextSibling):main.appendChild(pane);pane.appendChild(sec);
  if(typeof PANES==='object')PANES.stk='#pStk';typeof pxPaint==='function'&&pxPaint(rail)})();
{const _ssS=setSub;setSub=function(k){if(k==='stk'&&document.documentElement.dataset.ui==='big')k='plan';const r=_ssS.apply(this,arguments);try{if(pSub==='stk')renderStk()}catch(e){}return r}}
/* 홈 「모아보기」 → 스티커 패널 (스티커 한 장을 누르면 기존처럼 외식비 말풍선) */
document.addEventListener('click',e=>{const g=e.target.closest('#mhRecent [data-stkgo]');if(!g||g.dataset.stkgo)return;e.stopImmediatePropagation();e.preventDefault();playSfx('select');setSub('stk');
  setTimeout(()=>{const s=$('#pStk');s&&s.scrollIntoView({block:'start'})},60)},true);
/* v164 「지금 업데이트」: 자동 확인이 돌고 있을 때 눌러도 끝나자마자 한 번 더 바로 확인해요 */
{const _ck=igCheck;let again=false;igCheck=async function(why){if(IG_BUSY){if(why==='manual'&&!again){again=true;toast('확인 중이에요. 끝나면 바로 다시 확인할게요')}return 0}
  const r=await _ck.apply(this,arguments);if(again){again=false;setTimeout(()=>igCheck('manual'),30)}return r}}
/* v251: 보기 방식 버튼을 숨겼으니 늘 모아보기로 */
setTimeout(()=>{try{const g=document.querySelector('#stkSec [data-stkv="grid"]');if(g&&g.getAttribute('aria-pressed')!=='true')g.click()}catch(e){}},800);
