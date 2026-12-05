/* ── 화면 모드: 기본 모드 ↔ 부모님 모드(큰 글씨 + 완전 미니멀) ──
   저장: localStorage 'fridge-chef-ui' = 'basic' | 'parent'  → <html data-ui="parent"> (index.html 머리에서 먼저 적용해 깜빡임 없음)
   숨기기·키우기는 전부 css/ui.css의 html[data-ui=parent] 규칙이 맡아요. 기본 모드로 돌아오면 원래 화면 그대로예요.
   부모님 모드에서는 냉장고 · 메뉴추천(레시피·계량 토글) · 타이머만 보여요. */
const UI_KEY='fridge-chef-ui';
const uiMode=()=>document.documentElement.dataset.ui==='parent'?'parent':'basic';
(function(){const w=document.createElement('div');w.className='ui-sw';w.id='uiSw';w.setAttribute('role','group');w.setAttribute('aria-label','화면 모드');
  w.innerHTML='<button type="button" class="chip" data-ui="basic">기본 모드</button><button type="button" class="chip" data-ui="parent">부모님 모드</button>';
  document.body.insertBefore(w,document.body.firstChild)})();
function uiPaint(){const m=uiMode();document.querySelectorAll('#uiSw [data-ui]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ui===m)));if(typeof moveInd==='function')requestAnimationFrame(moveInd)}
function uiSet(m,quiet){m=m==='parent'?'parent':'basic';const was=uiMode();
  if(m==='parent')document.documentElement.dataset.ui='parent';else delete document.documentElement.dataset.ui;
  try{localStorage.setItem(UI_KEY,m)}catch(e){}uiPaint();if(quiet||was===m)return;
  // 부모님 모드에서는 캐릭터·파티 화면이 없으니 냉장고로, 배경음악은 멈춰요
  if(m==='parent'){if(TAB==='char'||TAB==='party')go('fridge');if(typeof bgmStop==='function')bgmStop()}
  else go(TAB);
  playSfx(m==='parent'?'success':'select');const b=document.querySelector(`#uiSw [data-ui="${m}"]`);b&&fxPop(b);fxPop(document.querySelector('main.wrap'));
  toast(m==='parent'?'부모님 모드: 큰 글씨로 냉장고·메뉴·타이머만 보여 드려요':'기본 모드로 돌아왔어요');window.scrollTo(0,0)}
$('#uiSw').addEventListener('click',e=>{const b=e.target.closest('[data-ui]');if(b)uiSet(b.dataset.ui)});
// 혹시 부모님 모드에서 숨긴 탭으로 가려 하면 냉장고로
const _goUi=go;go=function(t){if(uiMode()==='parent'&&(t==='char'||t==='party'))t='fridge';return _goUi.apply(this,[t,...[].slice.call(arguments,1)])};
uiPaint();if(uiMode()==='parent'&&(TAB==='char'||TAB==='party'))go('fridge');
// 부모님 모드에서는 배경음악을 틀지 않아요(효과음은 그대로)
if(typeof bgmPlay==='function'){const _bpUi=bgmPlay;bgmPlay=function(){if(uiMode()==='parent')return;return _bpUi.apply(this,arguments)}}
