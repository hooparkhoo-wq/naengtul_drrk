/* ── v143 미니룸 고양이 툭 건드리기 (기본 모드) ──
   · 누르면: 점프 + 하트 + 야옹 효과음 + 한 줄 멘트 (원래 동작 그대로, 멘트를 늘리고 하트를 항상 띄워요)
   · 친구 방에서 누르면 손님용 멘트 · 시간대 멘트 · 2초 안에 4번 넘게 툭툭 누르면 삐친 멘트 + 흔들기
   · 부모님 모드에서는 원래 반응 그대로 */
const POKE_LINES={
  any:['툭! 왜 건드리냥','쓰담쓰담 좋다냥','간식 줄 거냥?','냉장고 열어보라냥','오늘 뭐 해 먹냥?','꼬리 만지지 말라냥','골골골…','냥? 불렀냥?'],
  visit:['처음 보는 손님이다냥!','우리 집 레시피 구경 왔냥?','몰래 맛보기는 쉿이다냥','놀러 와서 반갑다냥'],
  morning:['아침밥 먹었냥?','졸리다냥…'],night:['야식은 조금만 먹으라냥','이 시간에 배고프냥?'],
  mad:['그만 툭툭하라냥!','삐졌다냥 흥','냥냥펀치 날린다냥!']};
let POKE_T=[],POKE_MUTE=0;
const _catTap0=catTap;
catTap=function(){if(document.documentElement.dataset.ui==='big')return _catTap0.apply(this,arguments);
  const now=Date.now();if(now<POKE_MUTE)return;POKE_T=POKE_T.filter(t=>now-t<2000);POKE_T.push(now);
  const mad=POKE_T.length>4,h=new Date().getHours();
  let L=[...POKE_LINES.any];if(typeof VISIT!=='undefined'&&VISIT)L=L.concat(POKE_LINES.visit,POKE_LINES.visit);if(h>=5&&h<10)L=L.concat(POKE_LINES.morning);if(h>=22||h<4)L=L.concat(POKE_LINES.night);
  try{const k=CAT_STAGES[catNow().st].k;if(CAT_LINES[k])L=L.concat(CAT_LINES[k])}catch(e){}
  const line=mad?POKE_LINES.mad[Math.floor(Math.random()*POKE_LINES.mad.length)]:L[Math.floor(Math.random()*L.length)];
  playSfx(mad?'reject':'meow');CAT.hp=now+1300;CAT.bt=now+2300;catDraw();
  const e=catEl();if(e){e.classList.remove('cat-jump','cat-mad');void e.offsetWidth;e.classList.add(mad?'cat-mad':'cat-jump');setTimeout(()=>{const x=catEl();x&&x.classList.remove('cat-jump','cat-mad')},700)}
  catSay(line,mad?['💢','!']:['♥','♡']);if(mad){POKE_T=[];POKE_MUTE=now+1500}setTimeout(catDraw,1350)};
