/* ── 설정: 오른쪽 위 톱니바퀴 → 부모님 모드 · 테마 색 변경 · 레시피 백업 ──
   부모님 모드: 글씨를 Pretendard로 바꾸고 크게(<html data-ui="big">, css/ui.css v44). 저장 'fridge-chef-bigtext'='1'
   테마 색·레시피 백업은 원래 있던 칸(theme.js의 색 견본, 냉장고 화면의 백업 칸)을 이 창으로 옮겨 와서 그대로 써요. */
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="setOv"><div class="modal set-sheet" role="dialog" aria-modal="true" aria-labelledby="setT">
  <div class="set-top"><h2 id="setT">설정</h2><button type="button" class="btn--text" id="setX" aria-label="설정 닫기">닫기</button></div>
  <section class="set-sec" aria-labelledby="setBigT"><h3 id="setBigT">부모님 모드</h3><p class="t-caption">아주 큰 글씨로 바꾸고, 냉장고 · 메뉴추천 · 식단일정 · 위시 · 파티 들어가기만 남긴 쉬운 화면이 돼요.</p>
    <div class="set-chips" role="group" aria-label="부모님 모드"><button type="button" class="chip" data-big="0">기본</button><button type="button" class="chip" data-big="1">부모님 모드 (큰 글씨)</button></div></section>
  <section class="set-sec" id="setTheme" aria-labelledby="setThT"><h3 id="setThT">테마 색 변경</h3></section>
  <section class="set-sec" id="setBackup" aria-labelledby="setBkT"><h3 id="setBkT">레시피 백업</h3></section>
  <p class="t-caption set-ver" id="setVer"></p></div></div>`);
// 원래 칸을 옮겨 와요(이벤트·기능은 그대로)
{const th=document.querySelector('details.theme-pick');if(th){th.open=true;$('#setTheme').appendChild(th)}
 const bk=document.querySelector('details.mine:not(.theme-pick)');if(bk){bk.open=true;$('#setBackup').appendChild(bk)}
 const v=document.querySelector('footer.credit');const m=v&&v.textContent.match(/버전\s*v\d+[^\s]*\s*\([^)]*\)/);if(m)$('#setVer').textContent=m[0]}
const bigOn=()=>document.documentElement.dataset.ui==='big';
function setPaint(){document.querySelectorAll('#setOv [data-big]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.big==='1')===bigOn())))}
function setBig(on){if(on)document.documentElement.dataset.ui='big';else delete document.documentElement.dataset.ui;try{localStorage.setItem('fridge-chef-bigtext',on?'1':'0')}catch(e){}
  setPaint();if(typeof moveInd==='function')requestAnimationFrame(moveInd);playSfx(on?'success':'select');toast(on?'부모님 모드: 글씨를 크게 바꿨어요':'기본 글씨로 돌아왔어요')}
function setOpen(){setPaint();$('#setOv').classList.add('on');document.body.style.overflow='hidden';fxPop($('#setOv .modal'))}
function setClose(){$('#setOv').classList.remove('on');if(!document.querySelector('.ov.on'))document.body.style.overflow='';const b=$('#setBtn');b&&b.focus({preventScroll:true})}
$('#setBtn').addEventListener('click',e=>{e.stopPropagation();playSfx('tap');fxPop(e.currentTarget);if(typeof bgmOpen==='function'&&BGM&&BGM.open)bgmOpen(false);setOpen()});
$('#setX').addEventListener('click',()=>{playSfx('tap');setClose()});
$('#setOv').addEventListener('click',e=>{if(e.target.id==='setOv'){setClose();return}const b=e.target.closest('[data-big]');if(b){const on=b.dataset.big==='1';if(on!==bigOn())setBig(on);fxPop(b)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#setOv').classList.contains('on'))setClose()});
// 예전 부모님 모드 기록(fridge-chef-ui)은 지워요
try{localStorage.removeItem('fridge-chef-ui')}catch(e){}
