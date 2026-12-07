/* ── 앱 사용법: 처음 켤 때 짧게 안내 (6장) ──
   「다음부터 보지 않기」를 체크하고 닫으면 'fridge-chef-guide-off'='1' → 시작할 때 안 보여요. 설정(⚙)의 「앱 사용법 보기」로 언제든 다시 볼 수 있어요.
   초대 링크·공유로 들어온 경우와 자동 테스트(브라우저 자동화) 중에는 시작할 때 띄우지 않아요. */
const GUIDE=[
  ['tParty','홈 = 내 미니홈피','아래 「홈」 탭이에요. 앱을 켜면 처음 보이는 곳으로, 기분과 말풍선을 남기고 미니룸을 꾸며요. 프로필 옆 작은 플레이어로 홈피 음악을 틀어요. 프로필 아래 「★일촌 파도타기」로 일촌 홈피에 놀러 가거나 🎲 랜덤 미니홈피를 구경해요.'],
  ['tFridge','냉장고에 재료 넣기','냉장고 탭에서 재료 이름을 적거나 목록에서 골라 넣어요. 오래 둔 재료는 「방치」 표시로 알려 줘요.'],
  ['tRecipe','지금 재료로 메뉴 추천','메뉴추천 탭에서 내 냉장고 재료로 바로 만들 수 있는 요리를 보여 줘요. 레시피를 열면 눈대중 계량으로 바꿀 수 있고, 「⏱ 5분」을 누르면 타이머가 시작돼요.'],
  ['tSocial','소셜 레시피 모으기','소셜 탭의 칸에 인스타·유튜브·블로그 주소나 게시물 캡션을 붙여 넣고 「가져오기」. 읽어 온 레시피는 메뉴추천과 같은 모양으로 들어가고, 파티 게시물로 공유할 수 있어요.'],
  ['tChar','내 캐릭터 만들기','홈 › 설정 패널의 「내 캐릭터 만들기」에서 프롬프트를 복사해 ChatGPT로 픽셀 캐릭터를 만들어 넣어요. 「모두의 갤러리」에서 다른 사람 캐릭터와 미니룸도 구경해요.'],
  ['gear','설정','아래 탭 맨 오른쪽 「설정」에서 부모님 모드(큰 글씨·쉬운 화면), 테마 색, 레시피 백업을 바꿀 수 있어요. 이 사용법도 여기서 다시 볼 수 있어요.']];
let GUIDE_I=0;
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="guideOv"><div class="modal guide" role="dialog" aria-modal="true" aria-labelledby="guideT" aria-describedby="guideD">
  <div class="guide-top"><span class="t-caption" id="guideN"></span><button type="button" class="btn--text" id="guideSkip">건너뛰기</button></div>
  <div class="guide-ic"><span class="pxi" id="guideIc"></span></div><h2 id="guideT"></h2><p id="guideD"></p>
  <div class="guide-dots" id="guideDots" aria-hidden="true">${GUIDE.map(()=>'<i></i>').join('')}</div>
  <label class="guide-off"><input type="checkbox" id="guideOff"> 다음부터 보지 않기</label>
  <div class="guide-btns"><button type="button" class="btn2" id="guidePrev">이전</button><button type="button" class="btn btn--primary" id="guideNext">다음</button></div></div></div>`);
function guidePaint(){const g=GUIDE[GUIDE_I],last=GUIDE_I===GUIDE.length-1;const ic=$('#guideIc');ic.dataset.px=g[0];ic.innerHTML='';pxPaint($('#guideOv'));
  $('#guideT').textContent=g[1];$('#guideD').textContent=g[2];$('#guideN').textContent=`앱 사용법 ${GUIDE_I+1} / ${GUIDE.length}`;
  document.querySelectorAll('#guideDots i').forEach((d,i)=>d.classList.toggle('on',i===GUIDE_I));$('#guidePrev').disabled=GUIDE_I===0;$('#guideNext').textContent=last?'시작하기':'다음';fxPop($('#guideOv .modal'))}
function guideOpen(fromSettings){GUIDE_I=0;$('#guideOff').checked=ls('fridge-chef-guide-off')==='1';$('#guideOv').classList.add('on');document.body.style.overflow='hidden';guidePaint();if(fromSettings)playSfx('select')}
function guideClose(){ls('fridge-chef-guide-off',$('#guideOff').checked?'1':'0');$('#guideOv').classList.remove('on');if(!document.querySelector('.ov.on'))document.body.style.overflow='';
  if($('#guideOff').checked)toast('다음부터 사용법이 안 보여요. ⚙ 설정에서 다시 볼 수 있어요')}
$('#guideNext').addEventListener('click',()=>{if(GUIDE_I<GUIDE.length-1){GUIDE_I++;playSfx('tap');guidePaint()}else{playSfx('success');guideClose()}});
$('#guidePrev').addEventListener('click',()=>{if(GUIDE_I>0){GUIDE_I--;playSfx('tap');guidePaint()}});
$('#guideSkip').addEventListener('click',()=>{playSfx('tap');guideClose()});
$('#guideOff').addEventListener('change',()=>playSfx('select'));
document.addEventListener('keydown',e=>{if(!$('#guideOv').classList.contains('on'))return;if(e.key==='Escape')guideClose();if(e.key==='ArrowRight')$('#guideNext').click();if(e.key==='ArrowLeft')$('#guidePrev').click()});
// 설정 창에 「앱 사용법」
{const sec=document.createElement('section');sec.className='set-sec';sec.setAttribute('aria-labelledby','setGuT');
  sec.innerHTML='<h3 id="setGuT">앱 사용법</h3><p class="t-caption">처음 켤 때 나오던 간단한 사용법을 다시 볼 수 있어요.</p><div class="set-chips"><button type="button" class="chip" id="setGuide">사용법 보기</button></div>';
  const v=$('#setVer');v?v.before(sec):$('#setOv .set-sheet').appendChild(sec);
  $('#setGuide').addEventListener('click',()=>{setClose();guideOpen(true)})}
// 시작할 때
{const q=new URLSearchParams(location.search);if(ls('fridge-chef-guide-off')!=='1'&&!navigator.webdriver&&!q.get('party')&&!q.get('share_text')&&!q.get('share_url'))setTimeout(()=>guideOpen(false),500)}
