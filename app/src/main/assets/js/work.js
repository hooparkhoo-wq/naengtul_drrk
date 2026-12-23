/* ── v365 파밍 › 출근: 2D 도트 오피스 + 요약 카드 한 장 ──
   · 오피스 뷰: 창밖 도시 · 책장 · 정수기 · 화분 · 가운데 책상(모니터 · 노트북 · 머그)에 내 캐릭터 + 명패 + 말풍선
   · 요약 카드: 아바타 · 직업/연차 · 이번 주 예상 주급 · 오늘 근무 진척도 · [일일 출근 체크] [연차 / 재뽑기]
   · [연차 / 재뽑기] → 바텀시트: 연차 승급 · 주 1회 재뽑기(D-N) (직업 도감은 v369에서 뺐어요)
   · 상태 'fridge-chef-work' = {job, years, level, total, weeks:{주키:출근일수}, lastCheck, lastSettledWeekKey, lastRerollWeekKey}
     출근은 하루 한 번 · 주급은 지난주 것을 한 번만 정산(lastSettledWeekKey + 코인 지급 키 'work:주키') · 재뽑기는 주 1회(lastRerollWeekKey)
   · 부모님 모드: [일일 출근 체크]만 보여요 */
(function(){
const WK_K='fridge-chef-work',WK_DAYS=5,LV_STEP=10,LV_MAX=30;
/* 직업 목록: [이름, 기본 주급(원 · 5일 출근 · Lv.1 기준)] · v405 실제 신입 연봉 수준(대략) ÷ 52주 · v408 2027년 최저임금(월 223만 6,300원 · 연 약 2,684만 원)보다 낮은 직업 없게 */
const WK_JOBS=[['주니어 백엔드 개발자',808000],['프론트엔드 개발자',769000],['게임 개발자',769000],['데이터 분석가',808000],['AI 엔지니어',1058000],['보안 전문가',865000],['UX 디자이너',692000],['그래픽 디자이너',615000],['마케터',654000],['서비스 기획자',731000],['영업 사원',731000],['인사 담당자',673000],
  ['셰프',615000],['파티시에',577000],['바리스타',529000],['푸드 스타일리스트',577000],['소믈리에',615000],['제빵사',558000],['회계사',1154000],['세무사',962000],['변호사',1538000],['은행원',962000],['증권 애널리스트',1154000],['보험 설계사',673000],
  ['간호사',769000],['약사',1250000],['수의사',962000],['치위생사',635000],['물리치료사',615000],['초등학교 선생님',635000],['학원 강사',615000],['사서',615000],['방송 PD',865000],['기자',769000],['유튜버',577000],['웹툰 작가',673000],
  ['일러스트레이터',577000],['사진작가',577000],['플로리스트',538000],['조향사',673000],['건축가',731000],['인테리어 디자이너',615000],['파일럿',1731000],['승무원',808000],['소방관',712000],['경찰관',712000],['택배 기사',865000],['농부',577000],['어부',615000],['목수',769000]];
PXM.tBag=['............','....KKKK....','....K..K....','.KKKKKKKKKK.','.K........K.','.K........K.','.KKKKKKKKKK.','.K...KK...K.','.K........K.','.K........K.','.KKKKKKKKKK.','............'];
const isBig=()=>document.documentElement.dataset.ui==='big';
const pad=n=>String(n).padStart(2,'0');
const dKey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const wKey=(d=new Date())=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());const g=(x.getDay()+6)%7;x.setDate(x.getDate()-g);return dKey(x)};/* 그 주 월요일 */
const daysToNextWeek=()=>{const d=new Date();const g=(d.getDay()+6)%7;return 7-g};
let WS=null,WS_T=0;
function ws(){if(WS)return WS;let o=null;try{o=JSON.parse(localStorage.getItem(WK_K)||'null')}catch(e){}
  if(!o||typeof o!=='object')o={job:Math.floor(Math.random()*WK_JOBS.length),years:1,level:1,total:0,weeks:{},lastCheck:'',lastSettledWeekKey:wKey(),lastRerollWeekKey:''};
  o.job=Number.isInteger(o.job)&&WK_JOBS[o.job]?o.job:0;o.years=Math.max(1,o.years|0);o.level=Math.min(LV_MAX,Math.max(1,o.level|0));o.total=Math.max(0,o.total|0);o.weeks=o.weeks&&typeof o.weeks==='object'?o.weeks:{};
  WS=o;return WS}
function wsSave(){clearTimeout(WS_T);WS_T=setTimeout(()=>{try{localStorage.setItem(WK_K,JSON.stringify(WS))}catch(e){}},400)}
function wsSaveNow(){clearTimeout(WS_T);try{localStorage.setItem(WK_K,JSON.stringify(WS))}catch(e){}}
const WK_RANKS=[[1,'사원'],[3,'주임'],[5,'대리'],[8,'과장'],[12,'차장'],[16,'부장'],[21,'이사'],[26,'상무'],[30,'대표']];
const rankOf=lv=>{let r='사원';for(const [m,n] of WK_RANKS)if(lv>=m)r=n;return r};
const pay=(s,days)=>Math.round(WK_JOBS[s.job][1]*(1+0.08*(s.level-1))*Math.min(WK_DAYS,days)/WK_DAYS);
/* v429 주급 → 일급: 출근할 때마다 바로 들어와요 · 금액은 예전 하루치(주급÷5)의 3배 */
const dayPay=s=>Math.round(WK_JOBS[s.job][1]/WK_DAYS*3*(1+0.08*(s.level-1)));
const need=s=>s.level*LV_STEP;/* 다음 승급까지 누적 출근 */
/* 지난주 주급 정산: 한 번만 (정산 키를 먼저 저장하고 · 코인 지급도 키로 한 번만) */
function wsSettle(){const s=ws(),cur=wKey();if(typeof VISIT!=='undefined'&&VISIT)return;
  /* 일급으로 바꾸는 날: 이번 주에 이미 출근한 날은 일급으로 바로 정산하고, 이번 주부터는 주급 정산을 하지 않아요 */
  if(!s.dailyFrom){s.dailyFrom=cur;const d0=s.weeks[cur]|0;wsSaveNow();if(d0>0){const amt=dayPay(s)*d0;try{if(coEarn('workmig:'+cur,amt,`일급 · ${WK_JOBS[s.job][0]} (이번 주 ${d0}일 출근분)`))setTimeout(()=>{try{toast(`💼 이번 주 출근 ${d0}일분 일급 ${amt.toLocaleString('ko-KR')}원이 들어왔어요`)}catch(e){}},900)}catch(e){}}}
  const due=Object.keys(s.weeks).filter(k=>k<cur&&k<s.dailyFrom&&k>(s.lastSettledWeekKey||'')).sort();if(!due.length)return;
  let sum=0,n=0;s.lastSettledWeekKey=due[due.length-1];wsSaveNow();
  for(const k of due){const d=s.weeks[k]|0;if(!d)continue;const amt=pay(s,d);try{if(coEarn('work:'+k,amt,`주급 · ${WK_JOBS[s.job][0]} (${Math.min(WK_DAYS,d)}일 출근)`)){sum+=amt;n++}}catch(e){}}
  /* 오래된 주 기록은 정리 */for(const k of Object.keys(s.weeks))if(k<s.lastSettledWeekKey)delete s.weeks[k];wsSave();
  if(sum>0)setTimeout(()=>{try{toast(`💼 지난주 주급 ${sum.toLocaleString('ko-KR')}원이 들어왔어요`)}catch(e){}},600)}
function wkCheck(btn){const s=ws(),t=dKey(),w=wKey();if(typeof VISIT!=='undefined'&&VISIT){toast('내 홈피로 돌아와서 출근해 주세요');return}
  if(s.lastCheck===t){toast('오늘은 이미 출근했어요');return}if(btn)btn.disabled=true;
  s.lastCheck=t;s.weeks[w]=(s.weeks[w]|0)+1;s.total++;if(!s.dailyFrom)s.dailyFrom=w;wsSaveNow();try{playSfx('success')}catch(e){}
  const amt=dayPay(s);let ok=false;try{ok=coEarn('workd:'+t,amt,`일급 · ${WK_JOBS[s.job][0]}`)}catch(e){}
  toast(ok?`출근 완료! 일급 ${amt.toLocaleString('ko-KR')}원이 들어왔어요`:'출근 완료!');wkPaint()}
function prog(){const s=ws();if(s.lastCheck!==dKey())return {p:0,t:'출근 전'};const d=new Date(),m=d.getHours()*60+d.getMinutes();const p=Math.max(0,Math.min(100,Math.round((m-540)/540*100)));return {p,t:p>=100?'퇴근!':p<=0?'출근 준비 중':''}}
function myAva(){return (typeof MYAVA==='object'&&MYAVA&&MYAVA.img)||'img/default-char.png'}
function myCat(){try{const c=catCfg();if(!c.on)return '';if(c.breed==='custom')return c.small||c.custom||'';return `img/cats/${c.breed}-sit.png`}catch(e){return ''}}
function officeHTML(){const s=ws(),pg=prog(),nick=String(typeof NICK!=='undefined'&&NICK||'나').slice(0,8);
  const say=s.lastCheck!==dKey()?'출근 체크를 눌러 주세요':pg.p>=100?'오늘 업무 끝! 퇴근~':'열심히 일하는 중...';
  return `<div class="wk-office" aria-label="${esc(nick)}의 회사 자리"><img class="wk-bg" src="img/work/office.jpg?v=373" alt="" draggable="false">
    <div class="wk-wall"></div><div class="wk-floor"></div><div class="wk-rug"></div>
    <div class="wk-win"><i class="wk-sky"></i><i class="wk-b b1"></i><i class="wk-b b2"></i><i class="wk-b b3"></i><i class="wk-b b4"></i><i class="wk-b b5"></i><i class="wk-tree"></i><i class="wk-pane"></i></div>
    <div class="wk-lamp"><i></i></div>
    <div class="wk-board"><i></i><i></i><i></i></div>
    <div class="wk-shelf l"><i class="r1"></i><i class="r2"></i><i class="r3"></i></div>
    <div class="wk-shelf r"><i class="r1"></i><i class="r2"></i></div>
    <div class="wk-water"><i></i></div>
    <div class="wk-plant p1"><i></i></div><div class="wk-plant p2"><i></i></div><div class="wk-plant p3"><i></i></div>
    <div class="wk-chair"></div>
    <div class="wk-me"><img src="${esc(myAva())}" alt="" draggable="false"></div>
    <div class="wk-desk"><i class="wk-front"></i><i class="wk-top"></i><i class="wk-leg l"></i><i class="wk-leg r"></i><i class="wk-drawer"></i><i class="wk-mon"></i><i class="wk-lap"></i><i class="wk-mug"></i><i class="wk-dlamp"></i></div>
    <div class="wk-plate"><b>${esc(nick)} ${rankOf(s.level)}</b><span>${s.years}년차</span></div>
    <div class="wk-say">${esc(say)}</div></div>`}
function cardHTML(){const s=ws(),w=wKey(),d=Math.min(WK_DAYS,s.weeks[w]|0),pg=prog(),done=s.lastCheck===dKey();
  return `<div class="wk-card"><div class="wk-row"><span class="wk-thumb"><img src="${esc(myAva())}" alt=""></span><div class="wk-info"><b>${esc(WK_JOBS[s.job][0])} · ${rankOf(s.level)} <em>${s.years}년차</em></b>
      <span class="wk-pay">일급 <b>${dayPay(s).toLocaleString('ko-KR')}원</b> <em>(이번 주 ${d}일 출근)</em></span>
      <span class="wk-prog"><span>오늘 근무 진척도 ${pg.t||pg.p+'%'}</span><i><s style="width:${pg.p}%"></s></i></span></div></div>
    <div class="wk-btns"><button type="button" class="wk-b1" data-wk="check"${done?' disabled':''}>${pxi('tBag')} ${done?'오늘 출근 완료':'일일 출근 체크'}</button>${isBig()?'':`<button type="button" class="wk-b2" data-wk="more">연차 / 재뽑기</button>`}</div></div>`}
function wkPaint(){const sec=$('#cfWork');if(!sec||sec.hidden)return;wsSettle();const h=officeHTML()+cardHTML();if(sec.dataset.h!==h){sec.dataset.h=h;sec.innerHTML=h}}
/* 바텀시트: 연차 승급 · 재뽑기 (직업 도감은 v369에서 뺐어요) */
function sheetHTML(){const s=ws(),cur=wKey(),canUp=s.total>=need(s)&&s.level<LV_MAX,rr=s.lastRerollWeekKey!==cur;
  return `<div class="wk-sh"><p class="wk-sh-t">${pxi('tBag')} 연차 · 재뽑기<button type="button" class="btn--text" data-wk="close">닫기</button></p>
    <section><h4>연차 승급</h4><p>${rankOf(s.level)} · ${s.years}년차 → <b>${rankOf(Math.min(LV_MAX,s.level+1))} · ${s.years+1}년차</b></p>
      <span class="wk-prog"><span>누적 출근 ${s.total}/${need(s)}일</span><i><s style="width:${Math.min(100,Math.round(s.total/need(s)*100))}%"></s></i></span>
      <button type="button" class="wk-b1" data-wk="up"${canUp?'':' disabled'}>${s.level>=LV_MAX?'최고 레벨이에요':canUp?'승급하기':`${need(s)-s.total}일 더 출근하면 승급`}</button></section>
    <section><h4>직업 재뽑기 <em>주 1회</em></h4><p>지금 직업: <b>${esc(WK_JOBS[s.job][0])}</b> · 처음 뽑는 직업은 사원 1년차부터, 예전에 했던 직업이 나오면 그때 연차 · 레벨 그대로예요</p>
      <button type="button" class="wk-b2${WK_ARM?' is-arm':''}" data-wk="reroll"${rr?'':' disabled'}>${rr?(WK_ARM?'한 번 더 누르면 다시 뽑아요':'다시 뽑기'):`D-${daysToNextWeek()} · 다음 주에 다시 뽑을 수 있어요`}</button></section>
</div>`}
let WK_ARM=false,WK_ARMT=0;
function sheetOpen(){if(isBig())return;let ov=$('#wkOv');if(!ov){ov=document.createElement('div');ov.id='wkOv';ov.className='ov';ov.innerHTML='<div class="modal wk-modal" role="dialog" aria-modal="true" aria-label="연차 · 재뽑기"></div>';document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov)ov.classList.remove('on')})}
  ov.querySelector('.wk-modal').innerHTML=sheetHTML();ov.classList.add('on');try{playSfx('select')}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-wk]');if(!b)return;e.preventDefault();const k=b.dataset.wk,s=ws();
  if(k==='check'){wkCheck(b);return}
  if(k==='more'){WK_ARM=false;sheetOpen();return}
  if(k==='close'){$('#wkOv').classList.remove('on');return}
  if(k==='up'){if(!(s.total>=need(s)&&s.level<LV_MAX))return;s.years++;s.level=Math.min(LV_MAX,s.level+1);wsSaveNow();try{playSfx('success')}catch(x){}toast(`🎉 ${rankOf(s.level)} · ${s.years}년차로 승급했어요`);sheetOpen();wkPaint();return}
  if(k==='reroll'){const cur=wKey();if(s.lastRerollWeekKey===cur)return;if(!WK_ARM){WK_ARM=true;clearTimeout(WK_ARMT);WK_ARMT=setTimeout(()=>{WK_ARM=false;$('#wkOv.on')&&sheetOpen()},4000);sheetOpen();return}
    WK_ARM=false;let n=s.job;for(let i=0;i<20&&n===s.job;i++)n=Math.floor(Math.random()*WK_JOBS.length);const c=(s.car&&s.car[n])||null;s.job=n;s.years=c?c.years||1:1;s.level=c?c.level||1:1;s.total=c?c.total||0:0;s.lastRerollWeekKey=cur;wsSaveNow();try{playSfx('success')}catch(x){}toast(c?`다시 ${WK_JOBS[n][0]}! 예전 그대로 ${rankOf(s.level)} · ${s.years}년차`:`새 직업: ${WK_JOBS[n][0]} · 사원 1년차부터 시작해요`);sheetOpen();wkPaint();return}},true);
/* 파밍 오른쪽 탭에 「출근」 + 화면 */
(function(){const pg=$('#pgCoin'),tabs=pg&&pg.querySelector('.shop-tabs');if(!tabs)return;
  if(!tabs.querySelector('[data-shopt=work]')){const b=document.createElement('button');b.type='button';b.className='chip';b.setAttribute('role','tab');b.dataset.shopt='work';b.innerHTML=`${pxi('tBag')}<span class="cf-rl">출근</span>`;const m=tabs.querySelector('[data-shopt=mkt]');m?m.before(b):tabs.prepend(b)}
  if(!$('#cfWork')){const sec=document.createElement('section');sec.id='cfWork';sec.className='shop-pane';sec.hidden=true;const main=pg.querySelector('.cf-main')||pg;main.appendChild(sec)}})();
{const _st=shopTab;shopTab=function(t){const r=_st.apply(this,arguments);try{const sec=$('#cfWork');if(sec){sec.hidden=SHOP_T!=='work';if(SHOP_T==='work'){['#cfShop','#cfMis','#cfMkt','#cfStk'].forEach(q=>{const e=$(q);if(e)e.hidden=true});wkPaint()}}}catch(e){}return r}}
setInterval(()=>{if(!document.hidden)wkPaint()},60000);
setTimeout(wsSettle,2500);document.addEventListener('visibilitychange',()=>{if(!document.hidden){wsSettle();wkPaint()}});
{const st=document.createElement('style');st.textContent=`
#cfWork{display:flex;flex-direction:column;gap:12px}#cfWork[hidden]{display:none!important}
.wk-office{position:relative;aspect-ratio:1/1;border-radius:14px;overflow:hidden;background:#F7F1E6;image-rendering:pixelated;margin:0 -12px}
.wk-office>*{position:absolute;display:block}.wk-office>div>i,.wk-office>div>img{position:absolute;display:block}
.wk-wall{inset:0 0 34% 0;background:#F7F1E6}
.wk-floor{left:0;right:0;bottom:0;height:34%;background:repeating-linear-gradient(90deg,#E7CFA8 0 22%,#E0C49A 22% 23%,#EBD5B1 23% 45%,#E0C49A 45% 46%)}
.wk-rug{left:20%;right:18%;bottom:6%;height:15%;background:#F4ECDD;border-radius:6px;transform:skewX(-8deg)}
.wk-win{left:6%;top:6%;width:50%;height:46%;background:#E9EEF2;border-radius:4px;overflow:hidden}
.wk-win .wk-sky{inset:4%;background:linear-gradient(#A9D6F5,#DDF0FB)}
.wk-win .wk-b{bottom:4%;background:#C9D5E1}.wk-win .b1{left:8%;width:12%;height:46%}.wk-win .b2{left:24%;width:10%;height:62%;background:#D6DEE7}.wk-win .b3{left:40%;width:14%;height:40%}.wk-win .b4{left:58%;width:11%;height:56%;background:#D6DEE7}.wk-win .b5{left:74%;width:16%;height:34%}
.wk-win .wk-tree{left:4%;right:4%;bottom:4%;height:14%;background:#A8D08D;border-radius:40% 40% 0 0}
.wk-win .wk-pane{inset:0;background:linear-gradient(90deg,transparent 32.5%,#E9EEF2 32.5% 34.5%,transparent 34.5% 65.5%,#E9EEF2 65.5% 67.5%,transparent 67.5%),linear-gradient(transparent 48%,#E9EEF2 48% 51%,transparent 51%);box-shadow:inset 0 0 0 4px #E9EEF2}
.wk-lamp{left:66%;top:0;width:2px;height:16%;background:#B9B2A6}.wk-lamp i{left:-12px;bottom:-8px;width:26px;height:10px;background:#B9B2A6;border-radius:12px 12px 2px 2px;box-shadow:0 6px 10px rgba(255,220,140,.6)}
.wk-board{right:6%;top:12%;width:18%;height:16%;background:#D8B98F;border-radius:3px}.wk-board i{width:24%;height:30%;background:#FFF8D6;top:18%}.wk-board i:nth-child(1){left:12%}.wk-board i:nth-child(2){left:42%;background:#D9EEFF;top:30%}.wk-board i:nth-child(3){left:70%;top:14%}
.wk-shelf{background:#D2B48C;border-radius:3px}.wk-shelf.l{left:2%;top:50%;width:14%;height:22%}.wk-shelf.r{right:3%;top:44%;width:16%;height:18%}
.wk-shelf i{left:10%;right:10%;height:22%;background:linear-gradient(90deg,#E88E7A 0 18%,#7FA7D9 18% 34%,#F2D27A 34% 50%,#8CC5A1 50% 66%,transparent 66%)}.wk-shelf .r1{top:8%}.wk-shelf .r2{top:40%}.wk-shelf .r3{top:72%}
.wk-water{right:22%;top:40%;width:9%;height:28%;background:#F2F2F2;border-radius:3px}.wk-water i{left:10%;right:10%;top:-30%;height:34%;background:#BFE0F7;border-radius:40% 40% 10% 10%}
.wk-plant{width:11%;height:14%}.wk-plant i{left:15%;right:15%;bottom:0;height:40%;background:#C98B5A;border-radius:2px 2px 4px 4px}
.wk-plant::before{content:"";position:absolute;left:0;right:0;top:0;height:70%;background:#7DBB6B;border-radius:50% 50% 40% 40%}
.wk-plant.p1{left:2%;bottom:6%;width:15%;height:22%}.wk-plant.p2{right:2%;bottom:6%;width:15%;height:22%}.wk-plant.p3{left:3%;top:39%;width:9%;height:11%}
.wk-me{left:55%;top:31%;width:21%;transform:translateX(-50%)}.wk-office>.wk-me>img{position:static;width:100%;height:auto;object-fit:contain}
.wk-chair{left:47%;top:44%;width:16%;height:22%;background:#5E6670;border-radius:8px 8px 4px 4px}
.wk-desk{left:20%;right:22%;top:57%;height:20%}
.wk-desk .wk-top{left:0;right:0;top:0;height:14%;background:#C79A6B;border-radius:3px}
.wk-desk .wk-leg{top:14%;width:4%;height:86%;background:#8D9299}.wk-desk .wk-leg.l{left:3%}.wk-desk .wk-leg.r{right:3%}
.wk-desk .wk-front{left:3%;right:3%;top:10%;height:62%;background:#B98C5F;border-radius:0 0 3px 3px}
.wk-desk .wk-drawer{left:6%;top:14%;width:28%;height:60%;background:#C79A6B;border-radius:0 0 3px 3px}
.wk-desk .wk-mon{left:4%;top:-82%;width:30%;height:74%;background:#EEF3F7;border-radius:3px;box-shadow:inset 0 0 0 3px #8E98A3}
.wk-desk .wk-lap{left:42%;top:-22%;width:20%;height:22%;background:#C8CDD2;border-radius:2px 2px 0 0;transform:skewX(-10deg)}
.wk-desk .wk-mug{right:14%;top:-22%;width:7%;height:22%;background:#FFFFFF;border-radius:2px 2px 4px 4px;box-shadow:inset 0 0 0 2px #DDD}
.wk-desk .wk-dlamp{left:-2%;top:-70%;width:4%;height:70%;background:#6F757C}
.wk-cat{right:22%;bottom:6%;width:15%;height:auto;object-fit:contain}
.wk-plate{left:7%;top:27%;display:flex!important;flex-direction:column;align-items:center;padding:4px 8px;border-radius:6px;background:#FFF8EA;box-shadow:0 0 0 2px #C9A27A;font-size:10px;line-height:1.3}
.wk-plate b,.wk-plate span{position:static;display:block}.wk-plate b{font-size:10.5px}.wk-plate .pxi{position:static;display:inline-block;width:10px;height:10px;vertical-align:-1px}.wk-plate span{color:#8A7A66;font-size:9px}
.wk-say{left:55%;top:22%;padding:4px 9px;border-radius:10px;background:#fff;font-size:10px;white-space:nowrap;box-shadow:0 1px 0 rgba(0,0,0,.06)}
.wk-say::after{content:"";position:absolute;left:30%;bottom:-5px;border:5px solid transparent;border-top-color:#fff;border-bottom:0}
.wk-card{padding:12px;border-radius:14px;background:#FBFAF6;box-shadow:0 0 0 1px #EEE}
.wk-row{display:flex;gap:10px;align-items:center}
.wk-thumb{flex:none;width:46px;height:46px;border-radius:10px;background:#F1EFEA;display:flex;align-items:center;justify-content:center;overflow:hidden}.wk-thumb img{width:100%;height:100%;object-fit:contain}
.wk-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.wk-info>b{font-size:12px}.wk-info>b em{font-style:normal;font-weight:400;font-size:10px;color:#888}
.wk-pay{font-size:10.5px;color:#666}.wk-pay b{color:#222}.wk-pay em{font-style:normal;color:#aaa}
.wk-prog{display:flex;align-items:center;gap:8px;font-size:10px;color:#888}.wk-prog>span{flex:none}.wk-prog i{position:relative;flex:1;height:6px;border-radius:4px;background:#ECECEC;overflow:hidden}.wk-prog s{position:absolute;left:0;top:0;bottom:0;background:var(--accent-point);text-decoration:none}
.wk-btns{display:flex;gap:6px;margin-top:10px}.wk-btns button{flex:1}
.wk-b1,.wk-b2{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:36px!important;padding:0 10px!important;border:0!important;border-radius:10px!important;box-shadow:none!important;font-size:11px!important;white-space:nowrap}
.wk-b1{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}.wk-b2{background:#F1F1F1!important;color:#444!important}
.wk-b1:disabled,.wk-b2:disabled{opacity:.5}.wk-b1 .pxi{width:12px;height:12px}.wk-b2.is-arm{background:#FFF1D6!important}
#wkOv .wk-modal{width:min(420px,calc(100vw - 24px));max-height:calc(100dvh - 120px);overflow:auto;padding:14px!important;border-radius:18px!important}
.wk-sh-t{display:flex;align-items:center;gap:6px;margin:0 0 8px;font-size:13px;font-weight:700}.wk-sh-t .pxi{width:14px;height:14px}.wk-sh-t button{margin-left:auto;font-size:11px!important}
.wk-sh section{padding:10px 0;border-top:1px solid #F0F0F0;display:flex;flex-direction:column;gap:6px}
.wk-sh h4{margin:0;font-size:12px}.wk-sh h4 em{font-style:normal;font-weight:400;font-size:10px;color:#999;margin-left:4px}.wk-sh p{margin:0;font-size:11px;color:#666}
.wk-rank{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
.wk-rank li{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:8px;font-size:11px}.wk-rank li.on{background:color-mix(in srgb,var(--accent-point) 22%,#fff)}
.wk-rank .no{flex:none;width:18px;text-align:center;color:#999;font-weight:700}.wk-rank .nm{flex:1;min-width:0}.wk-rank .nm i{font-style:normal;font-size:9px;padding:0 4px;border-radius:4px;background:var(--accent-point);color:var(--on-accent);margin-left:4px}.wk-rank b{flex:none}
html[data-ui=big] .wk-b2{display:none!important}`;document.head.appendChild(st)}
/* v366 사용자가 보낸 사무실 그림을 배경으로 (위쪽 천장만 잘라서 보여요 · 그림은 그대로) · 그려 둔 임시 가구는 숨겨요 */
{const st=document.createElement('style');st.textContent=`
.wk-office{aspect-ratio:756/1120!important;background:#F5EFE4 url(img/work/office.jpg) center bottom/cover no-repeat!important;image-rendering:auto}
.wk-office>:not(.wk-me):not(.wk-plate):not(.wk-say){display:none!important}
.wk-office>.wk-me{left:51.5%!important;top:auto!important;bottom:23%!important;width:19%!important}
.wk-office>.wk-me>img{image-rendering:pixelated;filter:drop-shadow(0 2px 1px rgba(0,0,0,.12))}
.wk-office>.wk-plate{left:5%!important;top:31%!important}
.wk-office>.wk-say{left:51.5%!important;top:auto!important;bottom:41%!important;transform:translateX(-30%)}`;document.head.appendChild(st)}
/* v367 새 사무실 그림: 캐릭터가 책상 뒤 의자에 앉아 있어요 (책상 위로 상반신만 보이게 잘라요) */
{const st=document.createElement('style');st.textContent=`
.wk-office>.wk-me{left:61%!important;top:40.6%!important;bottom:auto!important;width:19%!important;height:11.6%!important;overflow:hidden;transform:translateX(-50%)}
.wk-office>.wk-me>img{position:absolute!important;left:0;top:0;width:100%!important;height:auto!important}
.wk-office>.wk-plate{left:22%!important;top:33%!important}
.wk-office>.wk-say{left:61%!important;top:34%!important;bottom:auto!important;transform:translateX(-50%)}`;document.head.appendChild(st)}
/* v369 명패: 책상 앞쪽으로 옮겨요 */
{const st=document.createElement('style');st.textContent=`.wk-office>.wk-plate{left:23%!important;top:63%!important;padding:3px 7px!important}.wk-office>.wk-plate b{font-size:10px}.wk-office>.wk-plate span{font-size:8.5px}`;document.head.appendChild(st)}
/* v369 그림 아래쪽(반짝이 표시)과 천장 일부를 잘라낸 사무실 그림 · 캐릭터는 책상 뒤쪽 의자에 앉은 크기로 · 명패는 책상 서랍 앞 */
{const st=document.createElement('style');st.textContent=`
.wk-office{aspect-ratio:756/1010!important;background-size:100% 100%!important;background-position:center!important}
.wk-office>.wk-me{left:62%!important;top:48.6%!important;width:15%!important;height:13%!important}
.wk-office>.wk-say{left:62%!important;top:42%!important}
.wk-office>.wk-plate{left:21%!important;top:68%!important}`;document.head.appendChild(st)}
/* v371 배경이 눌려 보이지 않게(비율 유지 cover) · 새 그림이 바로 보이게 주소 갱신 · 명패는 없애요 (직급은 카드에) */
{const st=document.createElement('style');st.textContent=`.wk-office{background-image:url(img/work/office.jpg?v=371)!important;background-size:cover!important;background-position:center bottom!important}
.wk-office>.wk-plate{display:none!important}`;document.head.appendChild(st)}

/* ── v372 직업 도감: 가진 직업은 아이콘으로 · 터치하면 그 직업으로 출근 · 직업마다 연차/레벨을 따로 기억해요
   아이콘은 사용자가 보낸 그림을 칸마다 잘라 쓴 img/jobs/jobs.jpg (10×5 · 순서 = WK_JOBS) ── */
const WK_CATS=[['IT · 사무',12],['음식',6],['금융 · 법',6],['의료',5],['교육 · 미디어',7],['예술 · 디자인',6],['현장 · 서비스',8]];
function jobIc(i,cls){return `<i class="jb-ic${cls?' '+cls:''}" style="background-position:${(i%10)/9*100}% ${Math.floor(i/10)/4*100}%"></i>`}
function wkOwn(){const s=ws();if(!Array.isArray(s.owned))s.owned=[];if(!s.owned.includes(s.job))s.owned.push(s.job);if(!s.car||typeof s.car!=='object')s.car={};s.car[s.job]={years:s.years,level:s.level,total:s.total};return s}
{const _sn=wsSaveNow;wsSaveNow=function(){try{wkOwn()}catch(e){}return _sn.apply(this,arguments)}}
{const _sv=wsSave;wsSave=function(){try{wkOwn()}catch(e){}return _sv.apply(this,arguments)}}
function wkSwitch(i){const s=wkOwn();if(i===s.job||!s.owned.includes(i))return;const c=s.car[i]||{years:1,level:1,total:0};s.job=i;s.years=c.years||1;s.level=c.level||1;s.total=c.total||0;wsSaveNow();try{playSfx('success')}catch(e){}toast(`오늘부터 ${WK_JOBS[i][0]}(으)로 출근해요 · ${rankOf(s.level)} ${s.years}년차`);sheetOpen();wkPaint()}
function dexHTML(){const s=wkOwn();let k=0;return `<section class="jb-dex"><h4>직업 도감 <em>${s.owned.length}/${WK_JOBS.length}</em></h4><p>재뽑기로 얻은 직업이 모여요 · 다시 뽑히면 그때 연차 · 레벨로 돌아가요</p>
  ${WK_CATS.map(([n,c])=>{const ids=Array.from({length:c},(_,j)=>k+j);k+=c;const own=ids.filter(i=>s.owned.includes(i)),rest=ids.filter(i=>!s.owned.includes(i));
    return `<div class="jb-cat"><span>${n}</span></div><div class="jb-grid">${own.map(i=>`<button type="button" class="jb-slot is-own${i===s.job?' is-cur':''}" data-wkjob="${i}" aria-label="${esc(WK_JOBS[i][0])}${i===s.job?' · 지금 출근 중':''}" title="${esc(WK_JOBS[i][0])}">${jobIc(i)}${i===s.job?'<b class="jb-ck">✓</b>':''}</button>`).join('')}${rest.map(()=>'<span class="jb-slot" aria-hidden="true"></span>').join('')}</div>`}).join('')}</section>`}
{const _sh=sheetHTML;sheetHTML=function(){const h=_sh.apply(this,arguments);return h.replace(/<\/div>$/,dexHTML()+'</div>')}}
/* v420 도감에 모은 직업은 누르면 그 직업으로 돌아가요(직업마다 연차 · 레벨은 따로 기억) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-wkjob]');if(!b)return;e.preventDefault();e.stopPropagation();const i=+b.dataset.wkjob,s=wkOwn();if(typeof VISIT!=='undefined'&&VISIT)return;if(i!==s.job&&s.owned.includes(i)){wkSwitch(i);return}try{playSfx('tap')}catch(x){}toast(`${WK_JOBS[i][0]} · ${rankOf(s.level||1)} ${s.years||1}년차 (지금 출근 중)`)},true);
/* 카드: 직업 아이콘 */
{const _ch=cardHTML;cardHTML=function(){const s=ws();return _ch.apply(this,arguments).replace('<div class="wk-info"><b>',`<div class="wk-info"><b>${jobIc(s.job,'sm')}`)}}
{const st=document.createElement('style');st.textContent=`
.jb-ic{display:block;width:100%;height:100%;background:url(img/jobs/jobs.jpg?v=372) 0 0/1000% 500% no-repeat;border-radius:8px}
.jb-ic.sm{display:inline-block;width:18px;height:16px;vertical-align:-3px;margin-right:4px;border-radius:4px}
.jb-dex p{margin:0 0 4px!important}
.jb-cat{display:flex;align-items:center;gap:8px;margin:8px 0 6px;font-size:10.5px;color:#888}.jb-cat::after{content:"";flex:1;height:1px;background:#EEE}
.jb-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
.jb-slot{position:relative;aspect-ratio:8/7;min-height:0!important;padding:2px!important;border:1px solid #E8E8E8!important;border-radius:10px!important;background:#F1F1F1!important;box-shadow:none!important;display:block}
.jb-slot.is-own{background:#FAF6EF!important;border-color:#EDE3D4!important;cursor:pointer}
.jb-slot.is-cur{border:2px solid var(--accent-point)!important;box-shadow:0 0 0 2px color-mix(in srgb,var(--accent-point) 35%,transparent)!important}
.jb-ck{position:absolute;top:-6px;right:-6px;width:16px;height:16px;border-radius:50%;background:var(--accent-point);color:var(--on-accent);font-size:10px;line-height:16px;text-align:center}`;document.head.appendChild(st)}

/* v373 배경은 그림 원래 비율 그대로(<img>) → 캐릭터 위치가 기기마다 어긋나지 않아요 · 몸은 책상 뒤쪽 선(비스듬한 선)에 맞춰 잘라요 */
{const st=document.createElement('style');st.textContent=`.wk-office{aspect-ratio:auto!important;background:none!important}
.wk-office.wk-office.wk-office>img.wk-bg.wk-bg{position:relative!important;display:block!important;width:100%;height:auto;pointer-events:none;-webkit-user-select:none;user-select:none}
.wk-office>:not(.wk-me):not(.wk-plate):not(.wk-say):not(.wk-bg){display:none!important}
.wk-office>.wk-me{left:62%!important;top:48.6%!important;width:15%!important;height:14.3%!important;clip-path:polygon(0 0,100% 0,100% 100%,0 88.8%)}`;document.head.appendChild(st)}

/* ── v374 ──
   · 캐릭터는 허리 아래가 책상에 가려 보이게(그림만 아래로 내리고 책상 뒤쪽 선에서 잘라요)
   · 시트 글자 빼기(제목 · 재뽑기 설명 · 도감 설명)
   · 직업 아이콘: 보내 준 아이콘 디자인을 보고 16×16 도트로 새로 그렸어요
   · 파밍 탭은 「출근」이 먼저 열려요
   · 직업 미션: 지금 직업 분야에 맞는 미션이 오늘의 미션 아래에 나와요(재뽑기로 직업이 바뀌면 미션도 바뀌어요) */
const JB_PAL={"K": "#3a3a3a", "Y": "#f5c518", "O": "#c98a12", "W": "#ffffff", "G": "#8fdc6a", "g": "#2e8b2e", "B": "#8fc6f2", "b": "#1f6fd1", "R": "#e05555", "S": "#e9d2ab", "N": "#8a5a2b", "L": "#d4d4d4", "D": "#6b6b6b", "P": "#f2a3b8", "T": "#cfeef5", "M": "#a7b0ba", "A": "#b7834f", "C": "#f7f1e3", "H": "#f2cf9f"};
const JB_PX=["..................................KKKKKKKKKKKK....KMMMMMMMMMMK....KMBBBBBBBBMK....KMBTTBBBBBMK....KMBBBTTBBBMK....KMBBBBBBBBMK....KMBBBBBBBBMK....KMMMMMMMMMMK....KKKKKKKKKKKK...KLLLLLLLLLLLLK.KLLLLLDDDDLLLLLKKKKKKKKKKKKKKKKK................................", ".................KKKKKKKKKKKKKK..KLRLYLGLLLLLLK..KKKKKKKKKKKKKK..KWWWWWWWWWWWWK..KWWWWKKKKWWWWK..KWWWKBbBBKWWWK..KWWKBbBBbBKWWK..KWWKbbbbbbKWWK..KWWKBbBBbBKWWK..KWWWKBbBBKWWWK..KWWWWKKKKWWWWK..KWWWWWWWWWWWWK..KKKKKKKKKKKKKK.................................", "...................................................KKKKKKKKKK.....KYYYYYYYYYYK...KYYKYYYYYYRYYK..KYKKKYYYYRYbYK..KYYKYYYYYYGYYK..KYYYYYKKYYYYYK..KYYYYKYYKYYYYK..KYYYKK..KKYYYK...KKK......KKK..................................................................", ".................K..........G....K.........GG....K......b..GG....K......b..GG....K...R..b..GG....K...R..bKKKK....K.Y.R..KBBBBK...K.Y.R.KBBBBBBK..K.Y.R.KBBBBBBK..K.Y.R.KBBBBBBK..KKKKKKKKBBBBKK..........KKKKKKK.............KKK..............KK................", "....................K.K.K.K.........K.K.K.K.......KKKKKKKKKKK...KKKbbbbbbbbbKKK...KbTTTTTTTbK...KKKbTKTTTKTbKKK...KbTTTTTTTbK...KKKbTKKKKKTbKKK...KbTTTTTTTbK...KKKbbbbbbbbbKKK...KKKKKKKKKKK.......K.K.K.K.........K.K.K.K.....................................", ".....................KKKKK..........KMMMMMK........KMK...KMK.......KMK...KMK......KKKKKKKKKKK.....KYYYYYYYYYK.....KYYYKKYYYYK.....KYYYKKYYKKKKK...KYYYYKYKbbbbbK..KYYYYKYKbWbbbK..KOOOOOOKbWWbbK..KKKKKKKKKbbbK............KbK..............K...................", ".................K.............K.KK...........KY.KSK.........KYK.KSSK.......KYK..KSKSK.....KYK...KS.KSK...KYK....KS..KSK.KYK.....KS...KSKYK......KS....KPK.......KSKKKKKKSK......KSSSSSSSSSK.....KKKKKKKKKKKK...................................................", "...........................KK.......KKKKK.KNK......KSSSSSKNK......KSRSSGSKNK.....KSSSSSSKNNK.....KSYSSSKNNK......KSSSSSSKK.......KSbSSKKSSK......KSSSK..KSSK......KSSK..KSSK......KSSSKKSSPK.......KSSSSSSK.........KKKKKK......................................", ".............................R............KK..R.........KKWK..........KKWWWK.RR...KKKKWWWWWK.....KRRKWWWWWWK.RR..KRRKWWWWWWK......KKKKWWWWWK.R......KRKKWWWK..R.....KRK.KKWK........KKK...KK....................................................................", ".....................KKKKKK.......KKKKMMMMKKKK....KAAKKKKKKAAK....KACCCCCCCCAK....KACgCCKKKCAK....KACCgCCCCCAK....KACCCCCCCCAK....KACgCCKKKCAK....KACCgCCCCCAK....KACCCCCCCCAK....KACgCCKKKCAK....KACCgCCCCCAK....KAAAAAAAAAAK....KKKKKKKKKKKK..................", "......................................KKKK...........KN..NK.......KKKKKKKKKKKK...KAAAAAAAAAAAAK..KAAAAAAAAAAAAK..KAAAAAKKAAAAAK..KNNNNNKYKNNNNK..KAAAAAKKAAAAAK..KAAAAAAAAAAAAK..KAAAAAAAAAAAAK...KKKKKKKKKKKK..................................................", ".......................KK.............KbbK........KKKKKKKKKKKK....KWWWWWWWWWWK....KWKKKWWWWWWK....KKHHKKWYYYWK....KKHHKKWWWWWK....KKKKKKWbbbWK....KKbbbKWWWWWK....KWWWWWWbbWWK....KWWWWWWWWWWK....KKKKKKKKKKKK..................................................", ".....................KKK.KKK.......KKWWWKWWWKK....KWWWWWWWWWWWK...KWWWWWWWWWWWK...KWWWWWWWWWWWK....KWWWWWWWWWK......KWWWWWWWK.......KWLWLWLWK.......KWLWLWLWK.......KWWWWWWWK.......KKKKKKKKK...................................................................", "........................KK.............KRRK............KRRK.............KK...........KKKKKKK.......KKWWWWWWWK.....KWWWWWWWWWWK....KPPPPPPPPPPK....KHHHHHHHHHHK....KPPPPPPPPPPK....KHHHHHHHHHHK....KKKKKKKKKKKK...KLLLLLLLLLLLLK...KKKKKKKKKKKK..................", "......................L..L...........L..L.............L..L........KKKKKKKKKK......KNNNNNNNNKKK....KNSSNNSSNK.K....KWWWWWWWWK.K....KWWWWWWWWKKK.....KWWWWWWK.........KKKKKK.......KKKKKKKKKKKK....KLLLLLLLLLLK.....KKKKKKKKKK....................................", ".................K.K.......KK....K.K..KKK..KMK...K.K.KWWWK.KMK...KKK.KWWWK.KMK....K.KWWLWWKKMK....K.KWLLLWK.MK....K.KWWLWWK.MK....K..KWWWK..MK....K..KWWWK..MK....K...KKK...MK....K.........KK..................................................................", "....................KK..............KK..............KK.............KRRK...........KRRRRK.KKKKK....KRWWRK.KRRRK....KRWWRK.KRRRK....KRWWRK..KRK.....KRRRRK...K......KRRRRK...K......KRRRRK..KKK.....KKKKKK.KKKKK..................................................", ".....................................KKKKKK........KKOOOOOOKK.....KOOSOOSOOSOK...KOOOOOOOOOOOOK..KOSSSSSSSSSSOK..KOSSSSSSSSSSOK..KOSSSSSSSSSSOK..KOSSSSSSSSSSOK..KOOOOOOOOOOOOK...KKKKKKKKKKKK..................................................................", "...................KKKKKKKKKK......KDDDDDDDDK......KDGGGGGGDK......KDDDDDDDDK......KDWDWDWDRK......KDDDDDDDDK......KDWDWDWDWK......KDDDDDDDDK......KDWDWDWDWK......KDDDDDDDDK......KDWDWDWDWK......KDDDDDDDDK......KKKKKKKKKK...................................", "..................KKKKKKKK........KWWWWWWKK.......KWKKKWWWKK......KWWKWWWWWK......KWWKWWWWWK......KWWWWWWWWK.KK...KWLLLLLWWKKYK...KWWWWWWWWKYK....KWLLLLWWKYK.....KWWWWWWKYK......KWbbWWWKKK......KWWWWWWWWK......KKKKKKKKKK....................................", ".......................KK..............YY........KKKKKKYYKKKKKK..K.....YY.....K..K.....YY.....K.KYK....YY....KYKKYK....YY....KYKYYYY...YY...YYYYKOOK...YY...KOOK.KK....YY....KK........YY............KKYYKK.........KOOOOOOK........KKKKKKKK....................", "..................................KKKKKKKKKKKK....KMMMMMMMMMMK....KMKKKKKKKKMK....KMKLLLLLLKMK....KMKLLKKLLKMK....KMKLKYYKLKDK....KMKLKYYKLKDK....KMKLLKKLLKMK....KMKLLLLLLKMK....KMKKKKKKKKMK....KMMMMMMMMMMK....KKKKKKKKKKKK.....KK......KK...................", "...........................KKKK.............GGK............GGGK...........GGKGK..K.......GGK.....K..b...GGK......K..b..GGK.......K..b.GGKR.......K..bGGKRR.......K..GGKRRR.......K.GGKbRRR.......KGGKbbRRR.......KKKKKKKKKKKKKK.................................", "......................KKKK..........KKRRRRKK.......KRRRWRRRRK.....KRRRRWRRRRRK....KKKKKKKKKKKK.........K...............K..KK...........K.KRRK..........KKRRRRK.........KKKKKKK......K..K.KWYWK......KKKK.KWYWK...........KKKKK..................................", ".....................................KKKKKK........KKWWWWWWKK.....KWWWWRRWWWWK....KWWWRRRRWWWK....KWWWWRRWWWWK....KWWWWWWWWWWK...KLLLLLLLLLLLLK..KWWWWWWWWWWWWK...KKKKKKKKKKKK..................................................................................", ".........................KKKKK...........KOOOK..........KKKKKKK...KK....KOOOOOK..KRRK...KWWWWWK..KRRK...KWRRWWK..KRRK...KWRRWWK..KKKK...KWWWWWK..KWWK...KOOOOOK..KWWK...KKKKKKK..KWWK.............KK..KKK............KWWWK............KKK.......................", "....................KK..KK.........KNNKKNNK......KKKNNKKNNKKK...KNNKKKKKKKKNNK..KNNK.KKKK.KNNK...KK.KNNNNK.KK......KNNNNNNK........KNNNNNNK..KK.....KKKKKK..KMMK.......K....KMMK.......KK....KK.........KKKKKK..................................................", "...................KKKK..KKKK.....KWWWWKKWWWWK...KWWWWWWWWWWWWK..KWWWWWWWWWWWWK..KWWWWWWWWWWWWK..KWWWWWWWWWWWWK...KWWWWWWWWWWK....KWWWWWWWWWWK.....KWWWKKWWWK......KWWK..KWWK......KWWK..KWWK.......KK....KK....................................................", "......................KKKK...........KDDDDK..........KD..DK.......KKKKKKKKKKKK...KWWWWWWWWWWWWK..KWWWWWRRWWWWWK..KWWWWWRRWWWWWK..KWWWRRRRRRWWWK..KWWWRRRRRRWWWK..KWWWWWRRWWWWWK..KWWWWWRRWWWWWK..KLLLLLLLLLLLLK...KKKKKKKKKKKK..................................", ".................KKKKKKKKKKKKKK..KAAAAAAAAAAAAK..KAgggggggggAAK..KAgWWWggggggAK..KAggggWWWgggAK..KAgggggggggKgK..KAgggggggggKRK..KAgggggggggRRRK.KAAAAAAAAAKRRRK.KKKKKKKKKKKRRRK............KKK.................................................................", "..............................KK.............KYK............KYK..KKKKKK.KKKKYKK..KWWWWWKWWWYKWK..KWLLLWKWWKKWWK..KWWWWWKWWLLLWK..KWLLLWKWWWWWWK..KWWWWWKWWLLLWK..KWLLLWKWWWWWWK..KWWWWWKWWWWWWK..KRRRRRKRRRRRRK..KKKKKKKKKKKKKK.................................", "...................................KKKKKKKKKK......KRRRRRRRRWK.....KKKKKKKKKKK....KbbbbbbbbbWK....KKKKKKKKKKKK.....KGGGGGGGGWK.....KKKKKKKKKKK....KYYYYYYYYYWK....KKKKKKKKKKKK.....KNNNNNNNNWK.....KKKKKKKKKKK..................................................", ".................KKKKKKKKKKKKKK..KWWKKWWKKWWKKK..KKKKKKKKKKKKKK..KWKKWWKKWWKKWK..KKKKKKKKKKKKKK..KDDDDDDDDDDDDK..KDWWWWDDDDDDDK..KDDDDDDDDDDDDK..KDWWWDDWWWWDDK..KDDDDDDDDDDDDK..KKKKKKKKKKKKKK.................................................................", "..................KKK............KDDDK...........KDMDK...KKKKKK..KDDDK...KWWWWK...KRK....KLLLWK...KRK....KWWWWK...KRK....KLLLWK...KDK....KWWWWK...KDK....KLLWWK...KDK....KKKKKK...KDK..............K............................................................", "..................................KKKKKKKKKKKK...KRRRRRRRRRRRRK..KRRRRWRRRRRRRK..KRRRRWWRRRRRRK..KRRRRWWWRRRRRK..KRRRRWWWWRRRRK..KRRRRWWWRRRRRK..KRRRRWWRRRRRRK..KRRRRWRRRRRRRK..KRRRRRRRRRRRRK...KKKKKKKKKKKK..................................................", ".............................KK.............KDDK...........KDDK...........KDDK...........KDDK...........KYYK..........KKYYK..........KMMMK..........KMMKMK.........KMMKMK.........KMMMMK..........KKMMK..........KK.KK..........................................", "..................K.K.K.K........KKKKKKKKKK......KWWWWWWWWKK.KK..KWWWRRWWWK.KPK..KWWRRWWWWK.KPK..KWWWWWGGWK.KNK..KWWWWGGWWK.KNK..KWbbWWWWWK.KNK..KWWbbWWWWK.KNK..KWWWWWWWWK.KKK..KKKKKKKKKK.....................................................................", ".....................................KKKKK........KKKMMMMMKKKK...KDDDDDDDDDDDDK..KDDDKKKKKDDYDK..KDDKBBBBBKDDDK..KDKBBbbBBBKDDK..KDKBbTbbBBKDDK..KDKBBbbBBBKDDK..KDDKBBBBBKDDDK..KDDDKKKKKDDDDK..KKKKKKKKKKKKKK.................................................", "....................KK..KK.........KPPKKRRK........KPYPKRYRK......KKPPKKRRKKK....KYYKKKKKKKPPK...KYOYK.KGK.KPK....KKKGGGGGKKK........KGGGK...........KPPPK..........KPPPPPK.........KPPPPPK..........KKKKK......................................................", "......................KKKK............KYYK.............KK............KKKKKK.........KPPPPPPK.......KPPWWPPPPK......KPPWPPPPPK......KPPPPPPPPK......KPPPPPPPPK......KPPPPPPPPK.......KKKKKKKK....................................................................", ".................KKKKKKKKKKKKK...KbbbbbbbbbbbbK..KbTTTTTTbbbbbK..KbTbbbbTbbbbbK..KbTbbbbTTTTTbK..KbTbbbbbbbbTbK..KbTTTbbbbbbTbK..KbbbTbbbbbbTbK..KbbbTTTTTTTTbK..KbbbbbbbbbbbYK..KKKKKKKKKKKYKK............YYY..................................................", "....................................KKKKKKKK.......KAAAAAAAAK.....KAAAAAAAAAAK...KKKAAAAAAAAKKK.KAAKAAAAAAAAKAAKKAAKKKKKKKKKKAAKKAAKOOOOOOOOKAAKKAAAAAAAAAAAAAAK.KKKKKKKKKKKKKK...KN........NK....KK........KK..................................................", ".......................KK..............KWK.............KWK............KWWWK.......KKKKWWWWWKKK...KbbbbWWWWWbbbK...KKKKWWWWWKKK........KWWWK...........KWWWK..........KKWWWKK........KbbKWKbbK........KKKKKKK....................................................", ".....................................................KKKKKKK.......KKbbbbbbbKK....KbbbbbbbbbbbK...KbbbbYYbbbbbK...KbbbbbbbbbbbK..KKKKKKKKKKKKKKK.KbbbbbbbbbbbbK...KKKKKKKKKKKK..................................................................................", ".....................................KKKKKK........KKRRRRRRKK.....KRRRKYYKRRRK....KRRKYYYYKRRK...KRRRKYYYYKRRRK..KRRRRKYYKRRRRK..KRRRRRRRRRRRRK.KKKKKKKKKKKKKKKKKRRRRRRRRRRRRRRK.KKKKKKKKKKKKKK.................................................................", ".......................KK............KKYYKK........KKYYYYYYKK.....KYYYYKYYYYYK....KYYYKYKYYYYK....KYKKKYKKKYYK....KYYKYYYYKYYK....KYYYKYYKYYYK....KYYKYKKYKYYK.....KYYYYYYYYK.......KKYYYYKK..........KKKK......................................................", "....................................KKKKKKKK.......KAAAAKAAAK.....KAAAAKCKAAAK...KKKKKKKCKKKKKK..KAAAAAKCKAAAAK..KAAAAAKCKAAAAK..KAAAAAKKKAAAAK..KAAAAAAAAAAAAK..KAAAAAAAAKKKAK..KAAAAAAAAAAAAK..KKKKKKKKKKKKKK.................................................", ".....................KKKKK..........KSSSSSK.........KSSSSSK........KRRRRRRRK.....KKSSSSSSSSSKK..KSSSSSSSSSSSSSK..KKKKKKKKKKKKK.............KGK............KGGK...........KGGKGK...........KGK...........KKKKKKK.........KNNNNNK..........KKKKK..................", ".......................................................KKKKK.........KKBBBBBKK...KK.KBBBBBBBWBK..KBKBBbBBBBBKBBK.KBBBBbBBBBBBBBK.KBKBBbBBBBBBBK..KK.KBBBBBBBBK.......KKBBBBBKK.........KKKKK....................................................................", ".................KKKKK......KK..KMMMMMK....KMMK.KMMMMMK...KMMK...KKKKK...KMMK......KAK..KMMK.......KAK.KMMK........KAKKMMK.........KAKMMK..........KAKKK...........KAKAK...........KAKAAK..........KKKKAAK.............KKK......................................"];
const JB_SVG=JB_PX.map(s=>{let r='';for(let y=0;y<16;y++){let x=0;while(x<16){const ch=s[y*16+x];if(!JB_PAL[ch]){x++;continue}let j=x;while(j+1<16&&s[y*16+j+1]===ch)j++;r+=`<rect x="${x}" y="${y}" width="${j-x+1}" height="1" fill="${JB_PAL[ch]}"/>`;x=j+1}}return `<svg viewBox="0 0 16 16" aria-hidden="true">${r}</svg>`});
jobIc=function(i,cls){return `<i class="jb-ic jb-px${cls?' '+cls:''}">${JB_SVG[i]||''}</i>`};
{const _sh=sheetHTML;sheetHTML=function(){return _sh.apply(this,arguments).replace(' 연차 · 재뽑기<button','<button').replace(/<p>지금 직업:[\s\S]*?<\/p>/,'').replace(/<p>재뽑기로 얻은[\s\S]*?<\/p>/,'')}}
/* 파밍: 출근 먼저 */
try{if(SHOP_T==='shop'||SHOP_T==='mkt')SHOP_T='work'}catch(e){}
{const _st=shopTab;shopTab=function(t){if(t==='shop'||(!t&&SHOP_T==='shop'))t='work';return _st.call(this,t)}}
{const _go=go;go=function(t){const prev=typeof TAB!=='undefined'?TAB:'';const r=_go.apply(this,arguments);try{if(t==='coin'&&prev!=='coin'&&SHOP_T!=='work')shopTab('work')}catch(e){}return r}}
/* 직업 미션 */
const wkCat=j=>{let k=0;for(let c=0;c<WK_CATS.length;c++){k+=WK_CATS[c][1];if(j<k)return c}return 0};
const jmStart=()=>{try{return Date.parse(cfDay()+'T06:00:00')}catch(e){return new Date().setHours(0,0,0,0)}};
const jmDaily=id=>{try{return CF_DAILY.find(m=>m.id===id)}catch(e){return null}};
const JM_CAT=[
  {id:'jm0',t:'나만의 레시피 1개 정리하기',prog:()=>{let n=0;try{const s=jmStart();n=MY.filter(r=>{const m=/^my-([0-9a-z]{7,9})$/.exec(r.id||'');return m&&parseInt(m[1],36)>=s}).length}catch(e){}return [Math.min(n,1),1]},go:()=>{go('recipe');setTimeout(()=>{const b=$('#addBtn');b&&b.click()},200)}},
  {id:'jm1',t:'냉장고에 재료 3개 채우기',prog:()=>{let n=0;try{const t=ymd(new Date());n=Object.values(st.added||{}).filter(v=>v===t).length}catch(e){}return [Math.min(n,3),3]},go:()=>go('fridge')},
  {id:'jm2',t:'모의투자로 주식 1번 거래하기',prog:()=>{let n=0;try{const s=jmStart(),o=JSON.parse(localStorage.getItem('fridge-chef-stock')||'{}');n=(o.hist||[]).filter(h=>h&&h.id!=='mig'&&(+h.t||0)>=s).length}catch(e){}return [Math.min(n,1),1]},go:()=>go('invest')},
  {id:'jm3',t:'오늘 식단 1끼 기록하기',prog:()=>{let a=0;try{a=cfHas('plan')?1:0}catch(e){}return [a,1]},go:()=>{go('party');try{setSub('plan')}catch(e){}}},
  {id:'jm4',t:'오늘 먹은 요리 사진 남기기',prog:()=>{const m=jmDaily('stk');try{return m?m.prog():[0,1]}catch(e){return [0,1]}},go:()=>{const m=jmDaily('stk');m&&m.go&&m.go[1]()}},
  {id:'jm5',t:'내 홈피 BGM 1곡 바꾸기',prog:()=>{let a=0;try{a=cfHas('bgm')?1:0}catch(e){}return [a,1]},go:()=>{const m=jmDaily('bgm');m&&m.go&&m.go[1]()}},
  {id:'jm6',t:'자유시장에 내 상점 열어 두기',prog:()=>{let a=0;try{const o=JSON.parse(localStorage.getItem('fridge-chef-mystall')||'null');a=o&&o.isOpen?1:0}catch(e){}return [a,1]},go:()=>shopTab('mkt')}];
function jmList(){const s=ws(),c=wkCat(s.job),cat=WK_CATS[c][0],job=WK_JOBS[s.job][0];
  const w={id:'jmw',tag:job,t:'오늘 출근 체크하기',amt:10000,prog:()=>[ws().lastCheck===dKey()?1:0,1],go:['출근',()=>shopTab('work')]};
  const m=JM_CAT[c];return [w,{id:m.id,tag:cat,t:m.t,amt:30000,prog:m.prog,go:['하러 가기',m.go]}]}
try{['jmw','jm0','jm1','jm2','jm3','jm4','jm5','jm6'].forEach((k,i)=>{CF_IC[k]=['tBag','scroll','fridge','spark','cal','camera','noteOn','house'][i];CF_TILE[k]=['#f3f7dc','#e3f3f6','#e6f4ea','#fff3dc','#fff1e6','#e9eefc','#ece9fb','#fdebf1'][i]})}catch(e){}
{const _cp=cfPaint;cfPaint=function(){const r=_cp.apply(this,arguments);try{const pg=$('#cfMis');if(pg&&MIS_T==='day'&&!pg.querySelector('.jm-l')){const L=pg.querySelector('.cf2-l');const s=ws();
  if(L)L.insertAdjacentHTML('afterend',`<div class="cf2-sh jm-h"><b>${jobIc(s.job,'sm')}직업 미션</b><span>${esc(WK_JOBS[s.job][0])}</span></div><ul class="cf2-l jm-l">${jmList().map(m=>cfRow(m)).join('')}</ul>`)}}catch(e){}return r}}
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-cfget^="jm"],[data-cfgo^="jm"]');if(!g)return;e.preventDefault();e.stopPropagation();
  const id=g.dataset.cfget||g.dataset.cfgo,m=jmList().find(x=>x.id===id);if(!m)return;
  if(g.dataset.cfgo){try{playSfx('tap')}catch(x){}m.go[1]();return}
  const [a,b]=m.prog();if(a<b)return;if(typeof VISIT!=='undefined'&&VISIT){toast('내 미니홈피로 돌아와서 받아 주세요');return}
  if(coEarn(cfKey(m),m.amt,'직업 미션 · '+m.t)){try{playSfx('success')}catch(x){}}const pg=$('#cfMis');if(pg){pg.dataset.ok='';cfPaint()}},true);
{const st2=document.createElement('style');st2.textContent=`
.jb-ic.jb-px{background:none!important;display:flex;align-items:center;justify-content:center}
.jb-ic.jb-px svg{display:block;width:78%;height:78%;shape-rendering:crispEdges}
.jb-ic.jb-px.sm{width:16px;height:16px}.jb-ic.jb-px.sm svg{width:100%;height:100%}
.jm-h.jm-h{margin:22px 2px 10px!important;padding:0!important}.cf2-l.jm-l{margin:0!important;padding:0!important}#cfMis .cf-logd{display:none!important}.wk-sh-t>.pxi{display:none!important}.wk-sh-t.wk-sh-t{padding:0!important;border:0!important;margin:0 0 4px!important;min-height:0}.wk-sh>section:first-of-type{border-top:0!important;padding-top:0!important}.jm-h b{display:inline-flex;align-items:center;gap:2px}
.wk-office.wk-office>.wk-me>img{top:19%!important}`;document.head.appendChild(st2)}

/* ── v377 사무실 움직임 · 시간대 ──
   · 보내 준 배경 그림은 그대로 두고, 그 그림의 같은 부분을 겹쳐 살짝 움직여요(식물 흔들림 · 고양이 숨쉬기)
   · 모니터 화면이 몇 초마다 바뀌고 · 스탠드가 가끔 꺼졌다 켜져요(눌러도 켜고 꺼요) · 커피 김이 올라가요
   · 아침(6~11시) · 낮(11~17시) · 저녁(17~20시) · 밤(20~6시)에 따라 창밖과 방 빛이 달라져요 */
const todOf=(h=new Date().getHours())=>h>=5&&h<11?'am':h>=11&&h<17?'day':'eve';
const FX_P=[[55,27,21,21,52,10.5,0],[0,67,17,20,30,8.7,-2.3],[85,67,15,21,65,9.6,-4.7],[28,59.5,5.5,4,50,7.4,-1.8],[2,35.5,9.5,7.5,50,8.1,-3],[69,44,9,8.5,50,7.9,-5.4]];
const fxCut=(x,y,w,h)=>`left:${x}%;top:${y}%;width:${w}%;height:${h}%;background-size:${(100/w*100).toFixed(3)}% ${(100/h*100).toFixed(3)}%;background-position:${(x/(100-w)*100).toFixed(3)}% ${(y/(100-h)*100).toFixed(3)}%`;
const WK_SCR=['<i class="t"></i><i class="r w7"></i><i class="r w9"></i><i class="r w5"></i><i class="r w8"></i>','<i class="t"></i><i class="bar b1"></i><i class="bar b2"></i><i class="bar b3"></i><i class="bar b4"></i>','<i class="t"></i><i class="bub l"></i><i class="bub r"></i><i class="bub l s"></i>'];
let WK_LAMP_MAN=null;
function fxHTML(){return `<div class="wk-fx" aria-hidden="true">
  ${FX_P.map(([x,y,w,h,o,d,dl],i)=>`<i class="fx-cut fx-pl" style="${fxCut(x,y,w,h)};transform-origin:${o}% 100%;animation-duration:${d}s;animation-delay:${dl}s"></i>`).join('')}
    <i class="fx-scr"><span class="fx-scrc"><b class="s0">${WK_SCR[0]}</b><b class="s1">${WK_SCR[1]}</b><b class="s2">${WK_SCR[2]}</b></span></i>
  <i class="fx-steam"><svg viewBox="0 0 40 60"><path class="w1" d="M12 58c-6-8 6-14 0-22s6-14 0-22"/><path class="w2" d="M22 58c-6-8 6-14 0-22s6-14 0-22"/><path class="w3" d="M31 58c-6-8 6-14 0-22s6-14 0-22"/></svg></i>
  <i class="fx-win"></i><i class="fx-stars"><s></s><s></s><s></s><s></s><s></s><s></s></i></div>
  <div class="wk-tint" aria-hidden="true"><i class="fx-room"></i><i class="fx-beam"></i><i class="fx-glow g-lamp"></i><i class="fx-glow g-pend"></i><i class="fx-glow g-mon"></i></div>
  `}
{const _oh=officeHTML;officeHTML=function(){return _oh.apply(this,arguments).replace('<div class="wk-office"',`<div class="wk-office" data-tod="${todOf()}"`).replace(/<\/div>\s*$/,fxHTML()+'</div>')}}
/* 스탠드: 저절로 가끔 꺼졌다 켜져요 · 누르면 내가 고른 대로 */
function lampSet(off){document.querySelectorAll('#cfWork .wk-office').forEach(o=>o.classList.toggle('lamp-off',!!off))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-wklamp]');if(!b)return;e.preventDefault();e.stopPropagation();const o=b.closest('.wk-office');const off=!(o&&o.classList.contains('lamp-off'));WK_LAMP_MAN=off;lampSet(off);try{playSfx('tap')}catch(x){}},true);
/* 고양이: 누르면 깜짝 놀라요 */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-wkcat]');if(!b)return;e.preventDefault();e.stopPropagation();const o=b.closest('.wk-office');if(!o)return;o.classList.remove('cat-jump');void o.offsetWidth;o.classList.add('cat-jump');try{playSfx('jump')}catch(x){try{playSfx('tap')}catch(y){}}clearTimeout(o._ct);o._ct=setTimeout(()=>o.classList.remove('cat-jump'),1100)},true);
{const _wp=wkPaint;wkPaint=function(){const r=_wp.apply(this,arguments);try{if(WK_LAMP_MAN!==null)lampSet(WK_LAMP_MAN)}catch(e){}return r}}
{const st3=document.createElement('style');st3.textContent=`
.wk-office.wk-office.wk-office>.wk-fx.wk-fx.wk-fx,.wk-office.wk-office.wk-office>.wk-tint.wk-tint.wk-tint,.wk-office.wk-office.wk-office>.wk-lampbtn.wk-lampbtn.wk-lampbtn{display:block!important}
.wk-office>.wk-fx,.wk-office>.wk-tint{position:absolute;inset:0;pointer-events:none}
.wk-fx>i{z-index:1}.wk-office>.wk-me{z-index:2}.wk-tint>i{z-index:3}.wk-office>.wk-say{z-index:5}
.wk-fx>i,.wk-tint>i{position:absolute;display:block}
.fx-cut{background-image:url(img/work/office.jpg?v=373);background-repeat:no-repeat;-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 62%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 62%,transparent 100%)}
.fx-pl{animation:wkSway 6s ease-in-out infinite}
@keyframes wkSway{0%,100%{transform:skewX(0)}30%{transform:skewX(-2.4deg)}70%{transform:skewX(1.6deg)}}
.fx-cat{transform-origin:50% 100%;animation:wkBreath 3.4s ease-in-out infinite}
@keyframes wkBreath{0%,100%{transform:scale(1,1)}45%{transform:scale(1.012,1.045)}}
.fx-scr{left:29.3%;top:49.9%;width:16%;height:7.4%;border-radius:2px;overflow:hidden;transform:skewY(-1.2deg)}
.fx-scr>b{position:absolute;inset:0;background:#F4F8FC;opacity:0;animation:wkScr 12s steps(1) infinite}
.fx-scr>b.s1{animation-delay:-8s}.fx-scr>b.s2{animation-delay:-4s}
@keyframes wkScr{0%{opacity:.96}33.3%,100%{opacity:0}}
.fx-scr i{position:absolute;display:block;border-radius:1px}
.fx-scr .t{left:0;right:0;top:0;height:13%;background:#9DB7D6}
.fx-scr .r{left:8%;height:8%;background:#C9D6E4}.fx-scr .r:nth-child(2){top:26%}.fx-scr .r:nth-child(3){top:44%}.fx-scr .r:nth-child(4){top:62%}.fx-scr .r:nth-child(5){top:80%}
.fx-scr .w5{width:50%}.fx-scr .w7{width:70%}.fx-scr .w8{width:78%;background:#E8B4B4!important}.fx-scr .w9{width:84%}
.fx-scr .bar{bottom:12%;width:12%;background:#7FC48A}.fx-scr .b1{left:14%;height:30%}.fx-scr .b2{left:34%;height:52%;background:#F0B860}.fx-scr .b3{left:54%;height:40%}.fx-scr .b4{left:74%;height:66%;background:#88A9E0}
.fx-scr .bub{height:16%;border-radius:4px}.fx-scr .bub.l{left:8%;width:46%;top:24%;background:#DDE6EF}.fx-scr .bub.r{right:8%;width:40%;top:48%;background:#DCEFA8}.fx-scr .bub.l.s{top:72%;width:30%}
.fx-steam{left:70.6%;top:43.5%;width:4%;height:6%}
.fx-steam s{position:absolute;bottom:0;width:30%;height:70%;border-left:2px solid rgba(255,255,255,.85);border-radius:50%;opacity:0;animation:wkSteam 3s ease-out infinite}
.fx-steam s:nth-child(1){left:10%}.fx-steam s:nth-child(2){left:40%;animation-delay:-1s}.fx-steam s:nth-child(3){left:70%;animation-delay:-2s}
@keyframes wkSteam{0%{transform:translateY(20%) scaleY(.6);opacity:0}30%{opacity:.8}100%{transform:translateY(-45%) scaleY(1);opacity:0}}
.fx-win,.fx-stars{inset:0;clip-path:polygon(0 3.4%,54% 11.6%,53.6% 48.3%,47.3% 48.4%,47.3% 47.7%,27.5% 48.7%,27.5% 50.2%,15.4% 50.2%,15.4% 44.6%,0 44.6%);opacity:0;transition:opacity 1s}.wk-office[data-tod=night] .fx-stars{opacity:1;z-index:4!important}
.fx-stars s{position:absolute;width:3px;height:3px;border-radius:50%;background:#FFF8D6;opacity:0;animation:wkStar 3.6s ease-in-out infinite}
.fx-stars s:nth-child(1){left:6%;top:10%}.fx-stars s:nth-child(2){left:23%;top:14%;animation-delay:-1.2s}.fx-stars s:nth-child(3){left:44%;top:16%;animation-delay:-2.1s}.fx-stars s:nth-child(4){left:30%;top:22%;animation-delay:-.6s}.fx-stars s:nth-child(5){left:11%;top:21%;animation-delay:-2.8s}.fx-stars s:nth-child(6){left:49%;top:24%;animation-delay:-1.7s}
@keyframes wkStar{0%,100%{opacity:.2}50%{opacity:1}}
.fx-room{inset:0;opacity:0;mix-blend-mode:multiply;transition:opacity 1s}
.fx-glow{border-radius:50%;mix-blend-mode:screen;opacity:0;transition:opacity .4s}
.g-lamp{left:20%;top:50%;width:22%;height:16%;background:radial-gradient(ellipse at 50% 45%,rgba(255,214,120,.75),rgba(255,200,100,0) 70%)}
.g-pend{left:58%;top:12%;width:30%;height:22%;background:radial-gradient(ellipse at 50% 30%,rgba(255,220,150,.7),rgba(255,210,140,0) 70%)}
.g-mon{left:24%;top:45%;width:27%;height:17%;background:radial-gradient(ellipse at 50% 45%,rgba(170,210,255,.55),rgba(160,200,255,0) 70%)}
.fx-lampoff{left:26%;top:51.5%;width:12%;height:9%;border-radius:50%;background:radial-gradient(ellipse at 40% 45%,rgba(70,70,90,.55),rgba(70,70,90,0) 70%);mix-blend-mode:multiply;opacity:0;transition:opacity .25s}
.wk-office.lamp-off .fx-lampoff{opacity:1}.wk-office.lamp-off .g-lamp{opacity:0!important}
.wk-office>.wk-lampbtn{left:24%;top:50.5%;width:10%;height:9%;z-index:4;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;min-height:0!important;border-radius:50%;cursor:pointer;-webkit-tap-highlight-color:transparent}
/* 시간대 */
.wk-office[data-tod=am] .fx-room{opacity:1;background:rgba(255,236,206,.55)}
.wk-office[data-tod=am] .fx-win{opacity:1;background:linear-gradient(180deg,rgba(255,206,160,.45),rgba(255,236,210,.1));mix-blend-mode:soft-light}
.wk-office[data-tod=eve] .fx-room{opacity:1;background:rgba(255,178,120,.55)}
.wk-office[data-tod=eve] .fx-win{opacity:1;background:linear-gradient(180deg,rgba(242,120,90,.85),rgba(255,180,110,.75));mix-blend-mode:multiply}
.wk-office[data-tod=eve] .g-lamp,.wk-office[data-tod=eve] .g-pend{opacity:.7}.wk-office[data-tod=eve] .g-mon{opacity:.4}
.wk-office[data-tod=night] .fx-room{opacity:1;background:rgba(70,82,150,.72)}
.wk-office[data-tod=night] .fx-win{opacity:1;background:linear-gradient(180deg,rgba(20,28,70,.95),rgba(40,52,110,.85));mix-blend-mode:multiply}
.wk-office[data-tod=night] .g-lamp,.wk-office[data-tod=night] .g-pend{opacity:1}.wk-office[data-tod=night] .g-mon{opacity:.85}
@media (prefers-reduced-motion:reduce){.fx-pl,.fx-cat,.fx-steam s,.fx-stars s{animation:none!important}}
/* v378 더 자연스럽게 · 모니터는 화면 모양(원근) 그대로 · 스탠드 갓은 가리지 않게 */
.wk-fx>.fx-scr{left:0;top:0;width:100%;height:100%;transform:none;border-radius:0;background:#EEF3F8;clip-path:polygon(28.968% 49.802%,45.899% 48.713%,45.899% 56.139%,29.365% 58.317%,29.365% 57.228%,30.423% 56.238%,31.481% 55.050%,31.878% 53.960%,31.217% 52.970%,29.894% 52.277%,28.968% 52.079%)}
.fx-scrc{position:absolute;left:28.968%;top:49.8%;width:16.931%;height:8.4%;transform-origin:0 0;transform:skewY(-4.9deg);display:block}
.fx-scrc>b{position:absolute;inset:6% 4%;background:#F7FAFD;opacity:0;animation:wkScr2 15s linear infinite;border-radius:1px;overflow:hidden}
.fx-scrc>b.s1{animation-delay:-10s}.fx-scrc>b.s2{animation-delay:-5s}
@keyframes wkScr2{0%{opacity:0}3%,30%{opacity:1}33.3%,100%{opacity:0}}
.fx-scrc .bar{transform-origin:50% 100%;animation:wkBar 5s ease-out infinite}
@keyframes wkBar{0%{transform:scaleY(.2)}25%,100%{transform:scaleY(1)}}
.fx-scrc .w8{animation:wkBlink 1.1s steps(1) infinite}
@keyframes wkBlink{50%{opacity:.25}}
.fx-pl{animation-name:wkSway2;animation-timing-function:ease-in-out}
@keyframes wkSway2{0%,100%{transform:skewX(0)}18%{transform:skewX(-1.3deg)}40%{transform:skewX(.7deg)}62%{transform:skewX(-1.8deg)}82%{transform:skewX(.4deg)}}
.fx-cat{animation:wkBreath2 4s cubic-bezier(.45,0,.55,1) infinite}
@keyframes wkBreath2{0%,100%{transform:scale(1,1)}40%{transform:scale(1.008,1.032)}55%{transform:scale(1.008,1.032)}}
.wk-office.cat-jump .fx-cat{animation:wkStartle 1s cubic-bezier(.3,.7,.4,1) 1}
@keyframes wkStartle{0%{transform:scale(1,1)}12%{transform:scale(1.07,.9)}30%{transform:translateY(-5%) scale(.96,1.16)}48%{transform:translateY(0) scale(1.06,.94)}64%{transform:translateX(-1.5%) scale(1,1.03)}78%{transform:translateX(1.5%)}100%{transform:none}}
.wk-office>.wk-catex{left:73%;top:71%;z-index:5;font-size:20px;line-height:1;font-weight:900;color:#E05555;-webkit-text-stroke:1px #fff;opacity:0;transform:scale(.4);pointer-events:none;text-shadow:0 1px 0 #fff}
.wk-office.wk-office.wk-office>.wk-catex.wk-catex.wk-catex,.wk-office.wk-office.wk-office>.wk-catbtn.wk-catbtn.wk-catbtn{display:block!important}
.wk-office.cat-jump>.wk-catex{animation:wkEx 1s ease-out 1}
@keyframes wkEx{0%{opacity:0;transform:scale(.4) translateY(6px)}20%{opacity:1;transform:scale(1.25) translateY(-2px)}35%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-6px)}}
.wk-office>.wk-catbtn{left:66%;top:77%;width:18%;height:10%;z-index:4;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;min-height:0!important;border-radius:40%;cursor:pointer;-webkit-tap-highlight-color:transparent}
.wk-fx>.fx-steam{left:69.8%;top:56.4%;width:4.9%;height:5.6%}
.fx-steam svg{display:block;width:100%;height:100%;overflow:visible}
.fx-steam path{fill:none;stroke:rgba(255,255,255,.9);stroke-width:2.6;stroke-linecap:round;opacity:0;animation:wkSteam2 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
.fx-steam .w2{animation-delay:-1.2s}.fx-steam .w3{animation-delay:-2.4s}
@keyframes wkSteam2{0%{opacity:0;transform:translate(0,18%) scale(.7,.5)}25%{opacity:.85}55%{transform:translate(-12%,-8%) scale(.9,.85)}100%{opacity:0;transform:translate(10%,-30%) scale(1.1,1)}}
.wk-tint>.g-lamp{left:21%;top:52.5%;width:17%;height:13%;opacity:.35}
.wk-tint>.fx-lampoff{left:25.6%;top:53%;width:7.4%;height:4.8%;transform:rotate(-24deg);background:radial-gradient(ellipse at 50% 50%,rgba(55,55,65,.8),rgba(55,55,65,0) 72%)}
.wk-tint>.fx-lampoff::after{content:"";position:absolute;left:-40%;top:110%;width:180%;height:150%;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,rgba(80,70,90,.28),rgba(80,70,90,0) 70%);transform:rotate(24deg)}
.wk-office>.wk-lampbtn{left:24.5%;top:51%;width:9%;height:8.5%}
.wk-office>.wk-me>img{animation:wkMe 3.2s ease-in-out infinite}
@keyframes wkMe{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.2%)}}
@media (prefers-reduced-motion:reduce){.fx-pl,.fx-cat,.fx-steam path,.wk-office>.wk-me>img,.fx-scrc .bar{animation:none!important}}`;document.head.appendChild(st3)}

/* v379 고양이 · 스탠드 움직임은 뺐어요(스탠드 불빛은 저녁 · 밤에만) · 모니터 화면은 원근(사다리꼴) 그대로 맞춰요 */
const SCR_Q=[[28.968,49.802],[45.899,48.713],[45.899,56.139],[28.968,58.416]];
function scrFit(){document.querySelectorAll('#cfWork .wk-office').forEach(o=>{if(SCR_RO&&!o._ro){o._ro=1;try{SCR_RO.observe(o)}catch(e){}}const c=o.querySelector('.fx-scrc');if(!c)return;const W=o.clientWidth,H=o.clientHeight;if(!W||!H)return;
  const P=SCR_Q.map(([x,y])=>[x/100*W,y/100*H]);const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=P,S=100;
  const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,den=dx1*dy2-dx2*dy1||1e-9;
  const g=(dx3*dy2-dx2*dy3)/den,h=(dx1*dy3-dx3*dy1)/den,a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3;
  c.style.transform=`matrix3d(${a/S},${d/S},0,${g/S},${b/S},${e/S},0,${h/S},0,0,1,0,${x0},${y0},0,1)`})}
{const _wp2=wkPaint;wkPaint=function(){const r=_wp2.apply(this,arguments);try{scrFit()}catch(e){}return r}}
addEventListener('resize',()=>{try{scrFit()}catch(e){}});
const SCR_RO=(()=>{try{return new ResizeObserver(()=>{try{scrFit()}catch(e){}})}catch(e){return null}})();
document.addEventListener('load',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('wk-bg'))try{scrFit()}catch(x){}},true);
{const st4=document.createElement('style');st4.textContent=`
.wk-fx>.fx-scr>.fx-scrc{left:0!important;top:0!important;width:100px!important;height:100px!important;transform-origin:0 0!important}
.fx-scrc>b{inset:7% 5%!important}
.wk-tint>.g-lamp{opacity:0}
.wk-office[data-tod=eve] .wk-tint>.g-lamp{opacity:.7}.wk-office[data-tod=night] .wk-tint>.g-lamp{opacity:1}`;document.head.appendChild(st4)}

/* v382 아침 · 점심 · 저녁 (보내 준 그림처럼)
   · 아침 5~11시: 분홍빛 새벽 구름 · 창으로 들어오는 햇살 줄기 · 「좋은 아침! 출근 완료 ☀️」
   · 점심 11~17시: 맑은 파란 하늘 · 「열심히 일하는 중... 💻」
   · 저녁 17~5시: 보라 → 주황 노을 · 따뜻하고 살짝 어두운 방 · 천장 등 · 스탠드 켜짐 · 「오늘 업무 끝! 퇴근~ 🌙」
   (출근 체크 전에는 「출근 체크를 눌러 주세요」 그대로) */
{const _oh3=officeHTML;officeHTML=function(){let h=_oh3.apply(this,arguments);try{const s=ws();if(s.lastCheck===dKey()){const t=todOf();const say=t==='am'?'좋은 아침! 출근 완료 ☀️':t==='day'?'열심히 일하는 중... 💻':'오늘 업무 끝! 퇴근~ 🌙';
  h=h.replace(/<div class="wk-say">[\s\S]*?<\/div>/,`<div class="wk-say">${esc(say)}</div>`)}}catch(e){}return h}}
{const st5=document.createElement('style');st5.textContent=`
.wk-tint>.fx-beam{inset:0;opacity:0;mix-blend-mode:screen;pointer-events:none;transition:opacity 1s;
  background:linear-gradient(118deg,transparent 0 30%,rgba(255,236,200,.55) 34%,transparent 41%,transparent 47%,rgba(255,236,200,.45) 51%,transparent 58%,transparent 63%,rgba(255,236,200,.35) 67%,transparent 74%);
  -webkit-mask-image:linear-gradient(180deg,transparent 30%,#000 55%,#000 100%);mask-image:linear-gradient(180deg,transparent 30%,#000 55%,#000 100%)}
.wk-office[data-tod=am] .wk-tint>.fx-beam{opacity:.55}.wk-office[data-tod=day] .wk-tint>.fx-beam{opacity:.18}
.wk-office[data-tod=am] .fx-room{opacity:1;background:rgba(255,232,214,.45)}
.wk-office[data-tod=am] .fx-win{opacity:1;mix-blend-mode:multiply;background:linear-gradient(180deg,rgba(214,232,255,.3) 3%,rgba(255,226,226,.55) 24%,rgba(255,196,186,.9) 46%)}
.wk-office[data-tod=day] .fx-room{opacity:0}
.wk-office[data-tod=day] .fx-win{opacity:1;mix-blend-mode:multiply;background:linear-gradient(180deg,rgba(160,204,255,.5) 3%,rgba(230,242,255,.1) 40%)}
.wk-office[data-tod=eve] .fx-room{opacity:1;background:rgba(236,170,150,.6)}
.wk-office[data-tod=eve] .fx-win{opacity:1;mix-blend-mode:multiply;background:linear-gradient(180deg,rgba(100,82,156,.92) 3%,rgba(176,112,164,.88) 17%,rgba(242,140,118,.9) 31%,rgba(252,178,98,.9) 46%)}
.wk-office[data-tod=eve] .wk-tint>.g-lamp{opacity:.9}.wk-office[data-tod=eve] .wk-tint>.g-pend{opacity:.85}.wk-office[data-tod=eve] .wk-tint>.g-mon{opacity:.6}
.wk-office[data-tod=eve] .fx-stars{opacity:0}`;document.head.appendChild(st5)}
window.wkPaint=wkPaint;
})();
