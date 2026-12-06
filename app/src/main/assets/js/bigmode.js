/* ── 부모님 모드 = 큰 글씨 + 쉬운 화면 ──
   남기는 메뉴(아래쪽 큰 버튼 6개): 냉장고 · 메뉴추천 · 식단일정 · 위시 · 음식 스티커 · 파티 들어가기
   캐릭터·인스타·미니홈피(홈·게시물·방명록·파도타기·미니룸 꾸미기)는 숨겨요. 설정 ⚙에서 「기본」을 누르면 원래 화면 그대로.
   스타일은 css/ui.css의 html[data-ui=big] (v57) */
const BIG_TABS=[['fridge','냉장고','tFridge'],['recipe','메뉴추천','tRecipe'],['plan','식단일정','cal'],['wish','위시','heart'],['post','스티커','camera'],['set','파티','tParty']];
const BIG_TITLE={plan:'식단 · 일정',wish:'먹고 싶은 음식 (위시)',post:'음식 스티커',set:'파티 들어가기'};
const BIG_SUBS=['plan','wish','post','set'];// 부모님 모드에서 들어갈 수 있는 파티 메뉴 (post = 게시물 중 음식 스티커만 보여요)
document.body.insertAdjacentHTML('beforeend',`<nav class="big-nav" id="bigNav" aria-label="부모님 모드 메뉴">${BIG_TABS.map(([k,n,ic])=>`<button type="button" data-bn="${k}"><span class="pxi" data-px="${ic}"></span><span>${n}</span></button>`).join('')}</nav>`);
pxPaint($('#bigNav'));
$('#pgParty').insertAdjacentHTML('afterbegin','<h2 class="big-h" id="bigH"></h2>');
const bigOnNow=()=>document.documentElement.dataset.ui==='big';
function bigCur(){return TAB==='party'?(BIG_SUBS.includes(pSub)?pSub:'plan'):TAB}
function bigPaint(){if(!bigOnNow())return;const c=bigCur();document.querySelectorAll('#bigNav [data-bn]').forEach(b=>b.setAttribute('aria-current',b.dataset.bn===c?'page':'false'));const h=$('#bigH');if(h)h.textContent=BIG_TITLE[c]||''}
function bigGo(k){if(k==='fridge'||k==='recipe'){go(k)}else{go('party');setSub(k)}window.scrollTo(0,0);bigPaint()}
$('#bigNav').addEventListener('click',e=>{const b=e.target.closest('[data-bn]');if(!b)return;playSfx('tap');fxPop(b);bigGo(b.dataset.bn)});
// 부모님 모드에서는 숨긴 화면으로 가지 않게
const _goBig=go;go=function(t){if(bigOnNow()&&(t==='char'||t==='insta'))t='fridge';const r=_goBig.apply(this,[t,...[].slice.call(arguments,1)]);if(bigOnNow()&&t==='party'&&!BIG_SUBS.includes(pSub))setSub('plan');bigPaint();return r};
const _ssBig=setSub;setSub=function(k){if(bigOnNow()&&!BIG_SUBS.includes(k))k='plan';const r=_ssBig.apply(this,[k]);bigPaint();return r};
function bigRoute(){if(bigOnNow()){if(VISIT&&typeof goRoom==='function')goRoom('');if(TAB==='char'||TAB==='insta'||(TAB==='party'&&!BIG_SUBS.includes(pSub)))bigGo('fridge');else bigPaint()}else{if(TAB==='party')setSub('home')}}
const _setBigB=setBig;setBig=function(on){const open=$('#setOv').classList.contains('on');_setBigB.apply(this,arguments);bigRoute();if(open&&!$('#setOv').classList.contains('on'))setOpen()};// 화면을 옮겨도 설정 창은 열어 둬요
if(bigOnNow())bigRoute();
