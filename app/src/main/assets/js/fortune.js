/* 냉털 셰프 — 오늘의 운세
   뽑기 버튼 → 0.9초 굴러가는(Rolling) 연출 → 두 문장 운세.
   첫 문장: 오늘의 기운 / 둘째 문장: 행운의 메뉴(레시피)와 행운의 재료(내 냉장고). 하루 동안 같은 운세를 기억해요. */
const LUCK_A=['작은 정리가 큰 여유를 불러오는 날이에요.','미뤄 둔 일을 하나 끝내면 기분까지 가벼워져요.','가까운 사람과 나눈 한 끼가 행운을 키워요.','뜻밖의 칭찬이 찾아오는 따뜻한 하루예요.',
 '서두르지 않을수록 일이 술술 풀려요.','새로운 걸 한 번 시도해 보기 좋은 날이에요.','오늘은 아끼는 것보다 잘 쓰는 게 이득이에요.','몸이 보내는 신호에 귀 기울이면 컨디션이 올라가요.',
 '생각지도 못한 곳에서 좋은 소식이 들려와요.','계획한 대로 차근차근 해내는 하루가 될 거예요.','웃음이 많은 자리에서 운이 따라와요.','오래 고민한 일의 답이 문득 떠올라요.'];
const LUCK_B=['행운의 메뉴는 {m}, 냉장고 속 {i:이가} 힘을 보태요.','{i:을를} 먼저 꺼내 {m} 만들어 보면 운이 두 배예요.','오늘은 {m}! 행운의 재료는 {i:이에요예요}.','{m} 한 그릇이면 저녁 운까지 든든해요. 열쇠는 {i:이에요예요}.'];
// 받침에 맞는 조사 (이/가, 을/를, 이에요/예요)
const josa=(w,a,b)=>{const c=String(w).charCodeAt(String(w).length-1);const has=c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28>0;return w+(has?a:b)};
const fillB=(t,m,i)=>t.replace('{m}',m).replace('{i:이가}',josa(i,'이','가')).replace('{i:을를}',josa(i,'을','를')).replace('{i:이에요예요}',josa(i,'이에요','예요'));
const LUCK_STAR=['★★★★★','★★★★☆','★★★☆☆'];
function luckToday(){try{const v=JSON.parse(localStorage.getItem('fridge-chef-luck')||'null');if(v&&v.d===ymd(today()))return v}catch(e){}return null}
function luckMake(){const rs=ALL().map(ev).filter(e=>!e.reqMiss.length).map(e=>e.r);const pool=rs.length?rs:ALL();const m=pool[Math.floor(Math.random()*pool.length)];
  const ings=[...st.ing].filter(okIng);const urg=ings.filter(x=>{const n=dleft(x);return n!==null&&n<=3});const i=(urg.length?urg:ings.length?ings:['계란'])[Math.floor(Math.random()*(urg.length||ings.length||1))];
  const a=LUCK_A[Math.floor(Math.random()*LUCK_A.length)],b=fillB(LUCK_B[Math.floor(Math.random()*LUCK_B.length)],m?m.name:'계란말이',i);
  return {d:ymd(today()),a,b,s:LUCK_STAR[Math.floor(Math.random()*LUCK_STAR.length)],rid:m?m.id:''}}
function luckShow(v){$('#luckOut').innerHTML=`<p class="luck-star" aria-label="오늘의 운 ${v.s.split('★').length-1}점">${v.s}</p><p class="t-title luck-a">${esc(v.a)}</p><p class="t-body luck-b">${esc(v.b)}</p>${v.rid?`<button type="button" class="btn btn--text" data-luckopen="${esc(v.rid)}">행운의 메뉴 레시피 보기 →</button>`:''}`;fxPop($('#luckCard'))}
let luckBusy=false;
function luckDraw(){if(luckBusy)return;luckBusy=true;playSfx('fortune');const b=$('#luckBtn');btnLoading(b,true);$('#luckCard').classList.add('is-rolling');
  const out=$('#luckOut');let n=0;const roll=setInterval(()=>{out.innerHTML=`<p class="t-title luck-roll">${esc(LUCK_A[n++%LUCK_A.length])}</p>`},90);
  setTimeout(()=>{clearInterval(roll);const v=luckMake();try{localStorage.setItem('fridge-chef-luck',JSON.stringify(v))}catch(e){}$('#luckCard').classList.remove('is-rolling');luckShow(v);btnLoading(b,false);b.textContent='다시 뽑기';luckBusy=false},reduceMotion()?150:900)}
function renderLuck(){const d=today();$('#luckDate').textContent=`${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()} ${WD[d.getDay()]}요일 · ${NICK?esc(NICK)+'님':'오늘'}의 한 줄`;
  const v=luckToday();if(v){luckShow(v);$('#luckBtn').textContent='다시 뽑기'}else luckDraw()}
$('#luckBtn').onclick=luckDraw;
$('#luckOut').addEventListener('click',e=>{const b=e.target.closest('[data-luckopen]');if(!b)return;st.sel=b.dataset.luckopen;go('recipe',true);render();setTimeout(()=>{const d=$('#detail');d&&d.scrollIntoView({block:'start'})},50)});
