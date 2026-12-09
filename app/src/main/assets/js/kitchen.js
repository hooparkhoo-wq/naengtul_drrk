/* 냉털 셰프 — 부엌 도구
   ① 눈대중 계량: 레시피 상세의 [정량 계량]/[눈대중 계량] 토글. 큰술·작은술·ml·컵·약간·꼬집을 자취방 감각으로 바꿔 보여줘요.
   ② 동시 조리 멀티 타이머: 오른쪽 아래 '타이머' 버튼으로 접고 펼쳐요. 여러 개를 동시에 돌리고, 00:00이 되면 알림음 + 포인트 색 강조. */

/* ───────── ① 눈대중 계량 ───────── */
let MEASURE='exact';try{MEASURE=localStorage.getItem('fridge-chef-measure')==='eye'?'eye':'exact'}catch(e){}
const numOf=s=>{s=String(s).trim();if(s.includes('/')){const [a,b]=s.split('/').map(Number);return b?a/b:NaN}return Number(s)};
function halfTxt(v,unit){ // 1.5 → '1번 반', 0.5 → '반 번', 2 → '2번'
  const r=Math.round(v*2)/2;if(r<=0)return '살짝';const w=Math.floor(r),h=r-w>0;
  if(!w)return unit==='번'?'반':`반 ${unit}`;return `${w}${unit}${h?' 반':''}`}
function mlTxt(ml){
  if(ml<=20)return '밥숟가락 '+halfTxt(ml/15,'번');
  if(ml<=60)return '소주잔 1잔';
  if(ml<300)return '종이컵 '+halfTxt(ml/180,'컵').replace(/^반 컵$/,'반 컵');
  return '머그컵 '+halfTxt(ml/200,'컵')}
const EYE_RULES=[
  [/(\d+(?:\.\d+)?|\d+\/\d+)\s*~\s*(\d+(?:\.\d+)?)\s*(?:ml|mL|㎖)/g,(m,a,b)=>mlTxt((numOf(a)+numOf(b))/2)],
  [/(\d+(?:\.\d+)?|\d+\/\d+)\s*(?:ml|mL|㎖)/g,(m,a)=>mlTxt(numOf(a))],
  [/(\d+(?:\.\d+)?|\d+\/\d+)\s*(?:큰술|큰 술|T\b)/g,(m,a)=>'밥숟가락 '+halfTxt(numOf(a),'번')],
  [/(\d+(?:\.\d+)?|\d+\/\d+)\s*(?:작은술|작은 술|t\b)/g,(m,a)=>'티스푼 '+halfTxt(numOf(a),'번')],
  [/(\d+(?:\.\d+)?|\d+\/\d+)\s*컵/g,(m,a)=>'종이컵 '+halfTxt(numOf(a)*200/180,'컵')],
  [/(?:한\s*)?꼬집/g,()=>'손가락으로 한 꼬집'],
  [/약간/g,()=>'손가락으로 한 꼬집']];
function eyeify(text){const keep=[];let s=String(text);
  // 규칙을 차례로 적용하되, 이미 바꾼 부분은 자리표시(\u0001글자\u0002)로 감춰서 두 번 바뀌지 않게 해요
  for(const [re,fn] of EYE_RULES)s=s.replace(re,(...m)=>{keep.push([m[0],fn(...m)]);return '\u0001'+String.fromCharCode(65+keep.length-1)+'\u0002'});
  return esc(s).replace(/\u0001([A-Z])\u0002/g,(_,c)=>{const [o,n]=keep[c.charCodeAt(0)-65];return `<span class="eye" title="${esc(o)}">${esc(n)}</span>`})}
function applyEye(root){if(!root)return;const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
  for(const n of nodes){if(n.parentElement&&n.parentElement.closest('.measure-tg,.eye,button,a'))continue;const html=eyeify(n.nodeValue);if(html===esc(n.nodeValue))continue;const sp=document.createElement('span');sp.innerHTML=html;n.replaceWith(sp)}}
const _rdK=renderDetail;renderDetail=function(e){_rdK.apply(this,arguments);const d=$('#detail');const db=d&&d.querySelector('.db>div');if(!e||!db)return;
  const tg=document.createElement('div');tg.className='measure-tg';tg.setAttribute('role','group');tg.setAttribute('aria-label','계량 표시 방식');
  tg.innerHTML=`<button type="button" class="chip" data-measure="exact" aria-pressed="${MEASURE==='exact'}">정량 계량</button><button type="button" class="chip" data-measure="eye" aria-pressed="${MEASURE==='eye'}">눈대중 계량</button>`;
  db.insertBefore(tg,db.firstChild);
  if(MEASURE==='eye')d.querySelectorAll('.steps,.tipbox,.box').forEach(applyEye)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-measure]');if(b){MEASURE=b.dataset.measure;try{localStorage.setItem('fridge-chef-measure',MEASURE)}catch(x){}render();return}
  if(e.target.closest('[data-timeropen]'))timerOpen(true)});

/* ───────── ② 동시 조리 멀티 타이머 ───────── */
const TPRESET=[['찌개 끓이기',420],['에어프라이어',720],['계란 삶기',360],['라면',240],['밥 뜸 들이기',600]];
let TIMERS=[];try{TIMERS=JSON.parse(localStorage.getItem('fridge-chef-timers')||'[]').filter(t=>t&&t.id).slice(0,8)}catch(e){TIMERS=[]}
const tSave=()=>{try{localStorage.setItem('fridge-chef-timers',JSON.stringify(TIMERS))}catch(e){}};
const tLeft=t=>t.run?Math.max(0,Math.ceil((t.end-Date.now())/1000)):t.left;
const mmss=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
(function(){const fab=document.createElement('button');fab.type='button';fab.id='timerFab';fab.className='timer-fab';fab.setAttribute('aria-expanded','false');fab.setAttribute('aria-controls','timerPanel');
  const pn=document.createElement('section');pn.id='timerPanel';pn.className='timer-panel';pn.hidden=true;pn.setAttribute('aria-label','동시 조리 타이머');
  pn.innerHTML=`<div class="tp-h"><b class="t-title">동시 조리 타이머</b><button type="button" class="btn--text" data-tclose="1">접기</button></div>
    <div class="tp-pre">${TPRESET.map(([n,s])=>`<button type="button" class="chip" data-tadd="${s}" data-tname="${n}">${n} ${mmss(s)}</button>`).join('')}</div>
    <form class="tp-new"><input type="text" id="tName" maxlength="12" placeholder="이름 (예: 파스타 삶기)" aria-label="타이머 이름"><input type="number" id="tMin" min="0" max="180" inputmode="numeric" placeholder="분" aria-label="분"><input type="number" id="tSec" min="0" max="59" inputmode="numeric" placeholder="초" aria-label="초"><button type="submit" class="btn">추가</button></form>
    <ol class="tp-list" id="tList"></ol>`;
  document.body.appendChild(pn);document.body.appendChild(fab)})();
function timerOpen(on){const pn=$('#timerPanel'),fab=$('#timerFab');pn.hidden=!on;fab.setAttribute('aria-expanded',on);if(on){fxPop(pn);playSfx('select')}renderTimers()}
function tAdd(name,sec){if(!(sec>0))return fxShake($('.tp-new'));if(TIMERS.length>=8){toast('타이머는 8개까지 돌릴 수 있어요');return}
  TIMERS.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:String(name||'타이머').slice(0,12),dur:sec,left:sec,run:true,end:Date.now()+sec*1000,done:false});tSave();playSfx('success');renderTimers()}
function renderTimers(){const L=$('#tList'),fab=$('#timerFab');if(!L)return;
  L.innerHTML=TIMERS.length?TIMERS.map(t=>{const s=tLeft(t);return `<li class="tm${t.done?' is-done':''}${t.run?' is-run':''}" data-tid="${t.id}"><span class="tm-n">${esc(t.name)}</span><b class="tm-t">${mmss(s)}</b>
    <span class="tm-b"><button type="button" class="chip" data-tact="toggle">${t.done?'확인':t.run?'일시정지':'시작'}</button><button type="button" class="chip" data-tact="reset">리셋</button><button type="button" class="chip" data-tact="del" aria-label="${esc(t.name)} 삭제">✕</button></span></li>`}).join(''):'<li class="tm-empty t-caption">위 칩을 누르거나 시간을 넣어 타이머를 추가하세요. 여러 개 동시에 돌아가요.</li>';
  const run=TIMERS.filter(t=>t.run),done=TIMERS.some(t=>t.done);const soon=run.length?Math.min(...run.map(tLeft)):null;
  fab.innerHTML=`<span class="pxi tf-i" aria-hidden="true">⏱</span><span class="tf-t">${done?'다 됐어요!':soon!==null?mmss(soon):'타이머'}</span>${run.length>1?`<em class="tf-n">${run.length}</em>`:''}`;
  fab.classList.toggle('is-done',done);fab.classList.toggle('has',TIMERS.length>0);document.body.classList.toggle('has-timer',TIMERS.length>0)}
document.addEventListener('click',e=>{const fab=e.target.closest('#timerFab');if(fab){timerOpen($('#timerPanel').hidden);return}
  if(e.target.closest('[data-tclose]')){timerOpen(false);return}
  const p=e.target.closest('[data-tadd]');if(p){tAdd(p.dataset.tname,+p.dataset.tadd);return}
  const a=e.target.closest('[data-tact]');if(!a)return;const li=a.closest('[data-tid]');const t=TIMERS.find(x=>x.id===li.dataset.tid);if(!t)return;
  if(a.dataset.tact==='toggle'){if(t.done){t.done=false;t.left=t.dur;t.run=false}else if(t.run){t.left=tLeft(t);t.run=false}else{if(!t.left)t.left=t.dur;t.run=true;t.end=Date.now()+t.left*1000}}
  else if(a.dataset.tact==='reset'){t.run=false;t.done=false;t.left=t.dur}
  else if(a.dataset.tact==='del'){TIMERS=TIMERS.filter(x=>x!==t)}
  tSave();renderTimers()});
$('.tp-new').addEventListener('submit',e=>{e.preventDefault();const m=Math.max(0,Math.min(180,+$('#tMin').value||0)),s=Math.max(0,Math.min(59,+$('#tSec').value||0));
  tAdd($('#tName').value.trim()||'내 타이머',m*60+s);$('#tName').value='';$('#tMin').value='';$('#tSec').value=''});
let tRing=null;
function tTick(){if(!TIMERS.length||!TIMERS.some(t=>t.run||t.done))return;/* v182: 도는 타이머가 없으면 쉬어요 */let changed=false;for(const t of TIMERS){if(t.run&&tLeft(t)<=0){t.run=false;t.left=0;t.done=true;changed=true;
    playSfx('alarm');setTimeout(()=>playSfx('alarm'),900);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}toast(`⏱ ${t.name} 다 됐어요!`)}}
  if(changed){tSave();if($('#timerPanel').hidden)timerOpen(true)}
  // 표시만 갱신 (DOM 다시 만들지 않고 숫자만)
  document.querySelectorAll('#tList [data-tid]').forEach(li=>{const t=TIMERS.find(x=>x.id===li.dataset.tid);if(t){const el=li.querySelector('.tm-t');const v=mmss(tLeft(t));if(el.textContent!==v)el.textContent=v}});
  if(changed)renderTimers();else{const fab=$('#timerFab .tf-t');const run=TIMERS.filter(t=>t.run);if(fab&&run.length)fab.textContent=mmss(Math.min(...run.map(tLeft)))}
  // 다 된 타이머가 확인될 때까지 8초마다 한 번 더 알려요
  const ringing=TIMERS.some(t=>t.done);if(ringing&&!tRing)tRing=setInterval(()=>{if(TIMERS.some(t=>t.done))playSfx('alarm');else{clearInterval(tRing);tRing=null}},8000)}
setInterval(tTick,250);renderTimers();

// 재료 100%만 보기: 필수 재료가 모두 있는 메뉴만 (재료 더 필요한 칸·검색 결과도 숨김)
document.addEventListener('click',e=>{const b=e.target.closest('#fullOnly');if(!b)return;FULL_ONLY=!FULL_ONLY;try{localStorage.setItem('fridge-chef-full',FULL_ONLY?'1':'0')}catch(x){}
  toast(FULL_ONLY?'재료가 100% 있는 메뉴만 보여요':'모든 추천 메뉴를 보여요');render()});
