/* ── v279 ① 아래 「설정」 탭 → 「코인미션」 탭 (보내 준 그림의 배치만 · 앱 색 그대로)
     · 위: 내 캐릭터 · 이름 · 🪙 ○○ COIN · 「코인 상점 ›」(모두의 갤러리)
     · 오늘의 미션 달성도 막대 (2개 +10 · 4개 +20 · 5개 모두 +50 보너스)
     · 오늘의 미션 5개 (매일 오전 6시에 새로): 출석 +10 · 요리 사진 인증 +30 · 냉장고 재료 2개 +20 · 이웃 방명록 1개 +15 · 내 홈피 BGM 바꾸기 +15
     · 주간 · 특별 퀘스트 (월요일 오전 6시에 새로): 3일 연속 식단 기록 +50 · 나만의 레시피 1개 쓰기 +100
     · 다 하면 「받기」, 아직이면 바로 하러 가는 버튼
   ② 앱 설정(내 아이디 · 부모님 모드 · 테마 색 · 백업 …)은 미니홈피 「설정」 안 「⚙ 앱 설정」으로 옮겨요 (부모님 모드에서는 원래 창 그대로) ── */
const CF_K='fridge-chef-cflog';
const cfDay=()=>{const d=new Date(Date.now()-6*36e5);return ymd(d)};
const cfWeek=()=>{const d=new Date(Date.now()-6*36e5);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)};
const cfLog=()=>{try{const o=JSON.parse(localStorage.getItem(CF_K)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}};
function cfMark(k){try{const o=cfLog(),d=cfDay();o[k]=o[k]||[];if(!o[k].includes(d)){o[k].push(d);o[k]=o[k].slice(-30)}localStorage.setItem(CF_K,JSON.stringify(o));cfPaint()}catch(e){}}
const cfHas=k=>(cfLog()[k]||[]).includes(cfDay());
/* 하는 일 기록 */
{const _bp=bgmPick;bgmPick=function(){const r=_bp.apply(this,arguments);try{if(!VISIT)cfMark('bgm')}catch(e){}return r}}
document.addEventListener('submit',e=>{if(e.target&&e.target.id==='gbForm'&&typeof VISIT!=='undefined'&&VISIT)setTimeout(()=>cfMark('gb'),500)},true);
{const _ap=addPlan;addPlan=function(){const r=_ap.apply(this,arguments);try{if(r!=='dup'&&r!=='full')cfMark('plan')}catch(e){}return r}}
/* 미션 정의 */
const CF_DAILY=[
  {id:'att',tag:'출석',t:'오늘의 출석체크 하기',amt:10,prog:()=>[1,1],go:null},
  {id:'stk',tag:'인증',t:'오늘 먹은 요리 사진 인증하기',amt:30,prog:()=>{let n=0;try{if(!VISIT){const d=cfDay(),t=ymd(new Date());n=stkList().filter(s=>(s.day===t||s.day===d)&&(typeof stkMineId!=='function'||stkMineId(s.id))&&(+s.ts||0)>Date.parse(d+'T06:00:00')-864e5).length}}catch(e){}return [Math.min(n,1),1]},go:['요리 인증 📷',()=>{go('party');setSub('stk');setTimeout(()=>{const b=$('#stkCam');b&&b.click()},300)}]},
  {id:'ing',tag:'냉장고',t:'냉장고에 새로 산 재료 2개 추가',amt:20,prog:()=>{let n=0;try{const t=ymd(new Date());n=Object.values(st.added||{}).filter(v=>v===t).length}catch(e){}return [Math.min(n,2),2]},go:['재료 등록',()=>go('fridge')]},
  {id:'gb',tag:'소셜',t:'이웃 미니홈피 방문해 방명록 1개 쓰기',amt:15,prog:()=>[cfHas('gb')?1:0,1],go:['파도타기',()=>{go('party');setSub('home');setTimeout(()=>{const s=document.querySelector('#mhProf select,.mh-wave select');s&&s.focus()},300)}]},
  {id:'bgm',tag:'BGM',t:'내 홈피 BGM 1곡 바꾸기',amt:15,prog:()=>[cfHas('bgm')?1:0,1],go:['음악 바꾸기',()=>{go('party');setSub('set');setTimeout(()=>{const p=$('#bgmPlayer');p&&p.scrollIntoView({block:'center'})},200)}]}];
function cfStreak(){const L=new Set(cfLog().plan||[]);let n=0;const d=new Date(Date.now()-6*36e5);for(let i=0;i<7;i++){const k=ymd(d);if(L.has(k))n++;else if(i>0)break;d.setDate(d.getDate()-1)}return n}
function cfMyThisWeek(){try{const w=Date.parse(cfWeek()+'T06:00:00');return MY.filter(r=>{const m=/^my-([0-9a-z]{7,9})$/.exec(r.id||'');if(!m)return false;const t=parseInt(m[1],36);return t>=w&&t<=Date.now()+6e4}).length}catch(e){return 0}}
const CF_WEEK=[
  {id:'w3',tag:'연속',t:'3일 연속으로 식단 기록하기',amt:50,unit:'일',prog:()=>[Math.min(cfStreak(),3),3],go:['식단 기록 📅',()=>{go('party');setSub('plan')}]},
  {id:'wr',tag:'나만의',t:'나만의 레시피 1개 쓰기',amt:100,prog:()=>[Math.min(cfMyThisWeek(),1),1],go:['레시피 쓰기 ✍',()=>{go('recipe');setTimeout(()=>{const b=$('#addBtn');b&&b.click()},200)}]}];
const cfKey=(m,week)=>'cf:'+(week?cfWeek():cfDay())+':'+m.id;
const cfGot=(m,week)=>!!(typeof CO==='object'&&CO.got&&CO.got[cfKey(m,week)]);
function cfClaim(id){const w=CF_WEEK.find(x=>x.id===id),m=w||CF_DAILY.find(x=>x.id===id);if(!m)return;const [a,b]=m.prog();if(a<b)return;
  if(typeof VISIT!=='undefined'&&VISIT){toast('내 미니홈피로 돌아와서 받아 주세요');return}
  if(coEarn(cfKey(m,!!w),m.amt,m.t)){try{playSfx('success')}catch(e){}}cfBonus();cfPaint()}
function cfBonus(){const n=CF_DAILY.filter(m=>cfGot(m)).length,d=cfDay();[[2,10000],[4,20000],[5,50000]].forEach(([k,a])=>{if(n>=k)coEarn(`cf:${d}:b${k}`,a,k===5?'🎁 오늘의 미션 모두 완료':`미션 ${k}개 달성`)})}
/* 화면 */
(function(){if($('#pgCoin'))return;const pg=document.createElement('section');pg.className='page';pg.id='pgCoin';pg.setAttribute('aria-labelledby','cfT');
  const tabs=$('#tabbar');(document.getElementById('pgInsta')||tabs).insertAdjacentElement(document.getElementById('pgInsta')?'afterend':'beforebegin',pg);
  try{TABS.push('coin')}catch(e){}
  try{PXM.tCoin=['............','....KKKK....','..KK....KK..','.K..KKKK..K.','.K.K....K.K.','K..K.KK.K..K','K..K.KK.K..K','.K.K....K.K.','.K..KKKK..K.','..KK....KK..','....KKKK....','............']}catch(e){}
  const tb=tabs&&tabs.querySelector('[data-tset]');if(tb){tb.removeAttribute('data-tset');tb.removeAttribute('aria-haspopup');tb.dataset.go='coin';tb.setAttribute('aria-label','코인미션');tb.innerHTML=`${pxi('tCoin')}<span class="tl">코인미션</span>`}})();
function cfRow(m,week){const [a,b]=m.prog(),got=cfGot(m,week),done=a>=b;
  return `<li class="cf-m${got?' is-got':done?' is-done':''}"><div class="cf-l"><span class="cf-tag">${esc(m.tag)}</span><b>${esc(m.t)}</b></div><span class="cf-amt">+${m.amt} ${coImg()}</span>
    <span class="cf-p">${got?'지급됨':`진행도 ${a}/${b}${m.unit||''}`}</span>
    <span class="cf-a">${got?'<button type="button" class="chip cf-b" disabled>받기 완료 ✓</button>':done?`<button type="button" class="chip cf-b cf-ok" data-cfget="${m.id}">받기</button>`:m.go?`<button type="button" class="chip cf-b" data-cfgo="${m.id}">${esc(m.go[0])}</button>`:''}</span></li>`}
function cfPaint(){const pg=$('#cfMis');if(!pg||(typeof TAB!=='undefined'&&TAB!=='coin'&&pg.dataset.ok))return;pg.dataset.ok='1';
  const n=CF_DAILY.filter(m=>cfGot(m)).length,pct=Math.round(n/5*100);const ava=(typeof MYAVA==='object'&&MYAVA&&MYAVA.img)?`<img src="${esc(MYAVA.img)}" alt="">`:(typeof AVATAR==='object'?AVATAR.svg(MYAVA,56,NICK):'');
  pg.innerHTML=`<div class="cf-head"><h2 id="cfT" class="cf-title">${coImg()} 코인 미션</h2><p class="t-caption">매일 요리하고 미션 깨서 코인 모으기!</p></div>
  <section class="cf-card"><div class="cf-prof"><span class="cf-ava">${ava}</span><div><b class="cf-nm">${esc(String(NICK||'나').slice(0,10))}</b><p class="cf-bal">${coImg()} <b>${(CO&&CO.b)||0}</b> COIN <button type="button" class="btn--text cf-shop" data-cfshop>코인 상점 ›</button></p></div></div>
    <div class="cf-prog"><div class="cf-ph"><b>오늘의 미션 달성도</b><span>🎁 모두 완료 보너스 ${coImg()} +50</span></div>
      <div class="cf-bar"><i style="width:${pct}%"></i><em style="left:40%"></em><em style="left:80%"></em></div>
      <div class="cf-ms"><span>${n} / 5 완료</span><span style="left:40%">${coImg()} +10</span><span style="left:80%">${coImg()} +20</span><span class="cf-pct">${pct}%</span></div></div>
    <h3 class="cf-h">📅 오늘의 미션 <span class="t-caption">매일 오전 6시 새로</span></h3><ul class="cf-list">${CF_DAILY.map(m=>cfRow(m)).join('')}</ul>
    <h3 class="cf-h">🏆 주간 · 특별 퀘스트 <span class="t-caption">월요일 오전 6시 새로</span></h3><ul class="cf-list">${CF_WEEK.map(m=>cfRow(m,true)).join('')}</ul>
    <details class="cf-logd"><summary>모은 코인은 갤러리 상점 · 고양이 · 레시피에 써요 · 내 코인 내역 보기</summary><ul class="cf-log">${(CO&&CO.log||[]).slice(0,30).map(([t,a,l])=>`<li><span>${esc(String(l||'').slice(0,24))}</span><b class="${a<0?'neg':''}">${a>0?'+':''}${a}</b></li>`).join('')||'<li class="t-caption">아직 내역이 없어요</li>'}</ul></details></section>`}
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-cfget],[data-cfgo],[data-cfshop]');if(!g)return;e.preventDefault();
  if(g.dataset.cfget)return cfClaim(g.dataset.cfget);
  if(g.hasAttribute('data-cfshop')){go('party');setSub('deco');setTimeout(()=>{const d=$('#dcGal');if(d){d.open=true;d.scrollIntoView({block:'start'})}},250);return}
  const m=[...CF_DAILY,...CF_WEEK].find(x=>x.id===g.dataset.cfgo);if(m&&m.go){try{playSfx('tap')}catch(x){}m.go[1]()}},true);
{const _go=go;go=function(t){const r=_go.apply(this,arguments);try{if(t==='coin'){const pg=$('#cfMis');pg&&(pg.dataset.ok='');cfPaint();scrollTo(0,0);try{shopTab()}catch(x){}}}catch(e){}return r}}
{const _cs2=coSave;coSave=function(){const r=_cs2.apply(this,arguments);try{if(typeof TAB!=='undefined'&&TAB==='coin'){const m=$('#cfMis');if(m){m.dataset.ok='';cfPaint()}}}catch(e){}return r}}

/* ② 앱 설정을 미니홈피 「설정」으로 */
function asPlace(){try{const big=document.documentElement.dataset.ui==='big';const sheet=document.querySelector('#setOv .set-sheet'),pSet=$('#pSet');if(!sheet||!pSet)return;
  let wrap=$('#asWrap');if(!wrap){pSet.insertAdjacentHTML('beforeend',`<section class="as-wrap" id="asWrap" aria-labelledby="asT"><h3 class="t-title as-h" id="asT">${pxi('gear')} 앱 설정</h3></section>`);wrap=$('#asWrap')}
  const secs=big?[...wrap.querySelectorAll(':scope>.set-sec,:scope>.set-ver')]:[...sheet.querySelectorAll(':scope>.set-sec,:scope>.set-ver')];
  secs.forEach(s=>(big?sheet:wrap).appendChild(s));wrap.hidden=big;if(typeof setPaint==='function')setPaint()}catch(e){}}
{const _sb=setBig;setBig=function(){const r=_sb.apply(this,arguments);asPlace();return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#asWrap [data-big]');if(!b)return;e.preventDefault();e.stopPropagation();setBig(b.dataset.big==='1')},true);
setTimeout(asPlace,0);setTimeout(asPlace,1500);
/* 미니홈피 설정 맨 위: 내 프로필 줄 */
function asProf(){try{const pSet=$('#pSet');if(!pSet||VISIT)return;let p=$('#asProf');if(!p){pSet.insertAdjacentHTML('afterbegin','<section class="as-prof" id="asProf"></section>');p=$('#asProf')}
  const ava=(MYAVA&&MYAVA.img)?`<img src="${esc(MYAVA.img)}" alt="">`:(typeof AVATAR==='object'?AVATAR.svg(MYAVA,48,NICK):'');
  p.innerHTML=`<span class="as-ava">${ava}</span><div class="as-who"><b>${esc(String(NICK||'나').slice(0,10))}</b> <span class="co-chip as-coin">${coImg()} ${(CO&&CO.b)||0}</span><p class="t-caption">${PARTY.id?esc(String(PARTY.name||'파티').slice(0,20))+' 파티':'혼자 쓰는 중'}</p></div><button type="button" class="chip as-edit" data-asedit>프로필 수정 ✎</button>`}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-asedit]');if(!b)return;e.preventDefault();go('party');setSub('deco');setTimeout(()=>{const d=$('#dcChar');if(d){d.open=true;d.scrollIntoView({block:'start'})}},250)},true);
{const _ss=setSub;setSub=function(k){const r=_ss.apply(this,arguments);try{if(k==='set')asProf()}catch(e){}return r}}
setTimeout(asProf,800);
(function(){const st=document.createElement('style');st.textContent=`
body[data-tab=coin] #pgCoin{display:block}body[data-tab=coin] main.wrap{display:none}
#pgCoin{padding-top:4px!important}
.cf-head{margin:0 0 10px}.cf-title{display:flex;align-items:center;gap:6px;font-size:20px;margin:0}.cf-title img{width:18px;height:20px}
.cf-card{border:1px solid #E6E6E6;border-radius:16px;background:#fff;padding:14px}
.cf-prof{display:flex;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px dashed #E3E3E3}
.cf-ava{flex:none;width:64px;height:72px;border-radius:10px;background:#F5F5F5;display:grid;place-items:center;overflow:hidden}.cf-ava img,.cf-ava svg{max-width:100%;max-height:100%;object-fit:contain}
.cf-nm{font-size:15px}.cf-bal{display:flex;align-items:center;gap:6px;margin:4px 0 0;font-size:13px}.cf-bal b{font-size:22px}.cf-bal img{width:18px;height:20px}
.cf-shop{font-size:11px!important;padding:2px 8px!important;border-radius:6px;background:color-mix(in srgb,var(--accent-point) 35%,#fff)!important;text-decoration:none!important}
.cf-prog{margin:12px 0;padding:12px;border:1px solid #EDEDED;border-radius:12px}
.cf-ph{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:13px;margin-bottom:8px}.cf-ph span{font-size:11px;display:flex;align-items:center;gap:3px}
.cf-ph img,.cf-ms img,.cf-amt img{width:11px;height:13px;vertical-align:-2px}
.cf-bar{position:relative;height:12px;border-radius:999px;background:#EEE;overflow:hidden}.cf-bar i{position:absolute;inset:0 auto 0 0;background:var(--accent-point);border-radius:999px}
.cf-bar em{position:absolute;top:0;bottom:0;width:2px;background:#fff}
.cf-ms{position:relative;height:18px;margin-top:4px;font-size:10.5px;color:#666}.cf-ms span{position:absolute;transform:translateX(-50%);white-space:nowrap}.cf-ms span:first-child{left:0;transform:none}.cf-ms .cf-pct{right:0;left:auto;transform:none;color:#5a7d00;font-weight:700}
.cf-h{display:flex;align-items:baseline;gap:6px;font-size:14px;margin:14px 0 6px}
.cf-list{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.cf-m{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;padding:10px 12px;border:1px solid #EDEDED;border-radius:12px;background:#fff}
.cf-m.is-got{background:color-mix(in srgb,var(--accent-point) 12%,#fff)}
.cf-l{display:flex;align-items:center;gap:6px;min-width:0}.cf-l b{font-size:13px;font-weight:400;line-height:1.35;word-break:keep-all}
.cf-tag{flex:none;padding:2px 6px;border-radius:5px;background:color-mix(in srgb,var(--accent-point) 45%,#fff);font-size:10.5px;font-weight:700}
.cf-amt{font-size:12.5px;font-weight:700;white-space:nowrap;text-align:right}
.cf-p{font-size:11px;color:#888}
.cf-a{text-align:right}.cf-b{padding:4px 10px!important;min-height:0!important;font-size:11.5px!important;border:1px solid #E1E1E1!important;background:#fff!important;box-shadow:none!important}
.cf-b.cf-ok{background:var(--accent-point)!important;border-color:transparent!important;color:var(--on-accent)!important}
.cf-b[disabled]{opacity:.5}
.cf-logd{margin-top:12px;font-size:11.5px;color:#888}.cf-logd summary{cursor:pointer}
.cf-log{list-style:none;margin:6px 0 0;padding:0}.cf-log li{display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px dashed #EEE;color:#444}.cf-log b.neg{color:#c33}
.as-prof{display:flex;align-items:center;gap:12px;padding:4px 0 14px;margin-bottom:12px;border-bottom:1px solid #ECECEC}
.as-ava{flex:none;width:52px;height:58px;border-radius:10px;background:#F5F5F5;display:grid;place-items:center;overflow:hidden}.as-ava img,.as-ava svg{max-width:100%;max-height:100%;object-fit:contain}
.as-who{flex:1;min-width:0}.as-who b{font-size:15px}.as-who p{margin:2px 0 0}.as-coin{display:inline-flex;align-items:center;gap:3px;padding:1px 8px;border-radius:999px;background:color-mix(in srgb,var(--accent-point) 35%,#fff);font-size:12px;vertical-align:1px}.as-coin img{width:11px;height:13px}
.as-edit{flex:none;padding:4px 10px!important;min-height:0!important;font-size:11.5px!important;border:1px solid #E1E1E1!important;background:#fff!important;box-shadow:none!important}
.as-wrap{margin-top:14px;padding-top:16px;border-top:1px solid #ECECEC}
.as-h{display:flex;align-items:center;gap:6px;margin:0 0 10px}.as-h .pxi{width:18px;height:18px}
.as-wrap>.set-sec{border:1px solid #E6E6E6;border-radius:12px;padding:12px 14px!important;margin:0 0 8px!important;background:#fff}
.as-wrap>.set-sec>h3{font-size:14px!important;margin:0 0 4px!important}
.as-wrap>.set-ver{margin-top:6px;text-align:center}
#mhProf .mh-name .t-caption{display:none!important}
#asWrap .set-chips{display:flex;gap:6px;flex-wrap:wrap}
#asWrap .set-chips .chip{font-size:12px!important;color:#222!important;-webkit-text-fill-color:#222!important;opacity:1!important;text-indent:0!important;padding:5px 12px!important;min-height:0!important;border:1px solid #E1E1E1!important;background:#fff!important}
#asWrap .set-chips .chip[aria-pressed=true]{background:var(--accent-point)!important;border-color:transparent!important}`;document.head.appendChild(st)})();
{const _sp=setPaint;setPaint=function(){const r=_sp.apply(this,arguments);try{const on=document.documentElement.dataset.ui==='big';document.querySelectorAll('#asWrap [data-big]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.big==='1')===on)))}catch(e){}return r}}
try{setPaint()}catch(e){}
/* ── v281 미니홈피 「설정」 배치 · 여백 · 글씨 크기를 보내 준 그림대로
   프로필(캐릭터 칸 · 이름 (나) · 🪙 · 파티장/파티원 · 프로필 수정) ┄ ♪ 내 홈피 BGM [BGM] · ♪ 곡 이름 · 곡 수 · ▶■◀◀▶▶ ─── 볼륨 [LIST]
   ── 🎉 파티 이름 · [👥 2명 ▾] 얼굴들 · 초대 코드: NT-… [코드 복사] · 설명 · [파티원 관리 ⚙] ── ⚙ 앱 설정 카드들 ── */
function asRole(){try{if(!PARTY.id)return '혼자 쓰는 중';const me=BE&&BE.uid;const host=Array.isArray(PARTY.mem)&&PARTY.mem[0];return `${String(PARTY.name||'파티').slice(0,16)} · ${host&&me&&host===me?'파티장':'파티원'}`}catch(e){return ''}}
{const _ap2=asProf;asProf=function(){const r=_ap2.apply(this,arguments);try{const p=$('#asProf');if(!p)return r;const w=p.querySelector('.as-who');if(w){const b=w.querySelector('b');if(b&&!w.querySelector('.as-me'))b.insertAdjacentHTML('afterend',' <span class="as-me">(나)</span>');const c=w.querySelector('.t-caption');if(c)c.textContent=asRole()}}catch(e){}return r}}
(function(){const h=$('#rbT');if(h&&!h.querySelector('.as-bgmb'))h.insertAdjacentHTML('beforeend','<span class="as-bgmb">BGM</span>')})();
{const _rpM=renderParty;renderParty=function(){const r=_rpM.apply(this,arguments);try{const b=$('#party');if(!b||!PARTY.id||!b.classList.contains('pl-set'))return r;
    const h=b.querySelector(':scope>h3');if(h&&!h.dataset.pf){h.dataset.pf='1';h.textContent='🎉 '+h.textContent.replace(/^🎉\s*/,'')}
    const tog=b.querySelector('.pk-tog');if(tog&&!b.querySelector('.as-faces')){const me=BE&&BE.uid;const L=Object.keys(PARTY.names||{}).slice(0,6);
      tog.insertAdjacentHTML('afterend',`<span class="as-faces">${L.map(u=>{const a=u===me?MYAVA:(PARTY.avatars||{})[u];const img=a&&a.img;return `<i class="as-face" title="${esc(String(PARTY.names[u]||'').slice(0,10))}">${img?`<img src="${esc(img)}" alt="">`:typeof AVATAR==='object'?AVATAR.svg(a,22,''):''}</i>`}).join('')}</span>`);
      const row=document.createElement('div');row.className='as-memrow';tog.before(row);row.appendChild(tog);row.appendChild(b.querySelector('.as-faces'))}
    const lab=b.querySelector('.pl-lab');if(lab&&!/:$/.test(lab.textContent))lab.textContent='초대 코드:';
    const cap=[...b.querySelectorAll(':scope>p.small')].find(p=>/함께 써요|유통기한/.test(p.textContent));if(cap){cap.classList.add('as-pcap');if(!b.querySelector('.as-mng'))cap.insertAdjacentHTML('afterend',`<div class="as-mngrow"><button type="button" class="chip as-mng" data-asmng aria-expanded="${typeof PK_OPEN!=='undefined'&&PK_OPEN}">파티원 관리 ⚙</button></div>`)}
    const lv=b.querySelector('.pl-leave');if(lv)lv.hidden=!(typeof PK_OPEN!=='undefined'&&PK_OPEN)}catch(e){}return r}}
document.addEventListener('click',e=>{const m=e.target.closest&&e.target.closest('[data-asmng]');if(!m)return;e.preventDefault();e.stopPropagation();try{PK_OPEN=!PK_OPEN}catch(x){}try{playSfx('tap')}catch(x){}renderParty()},true);
try{renderParty()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #pSet{padding-top:2px}
#pSet .as-prof{position:relative;align-items:flex-start;gap:12px;padding:2px 0 14px!important;margin:0 0 12px!important;border-bottom:1px dashed #DADADA!important}
#pSet .as-ava{width:60px!important;height:60px!important;border-radius:8px!important;background:#F2F2F2!important}
#pSet .as-who{padding-top:6px;padding-right:92px}
#pSet .as-who b{font-size:16px!important;font-weight:800}
#pSet .as-me{font-size:11px;color:#999;margin-right:4px}
#pSet .as-coin{padding:2px 9px!important;border:1.5px solid color-mix(in srgb,var(--accent-point) 70%,#d8c000)!important;background:color-mix(in srgb,var(--accent-point) 28%,#fff)!important;font-weight:700;font-size:12.5px!important}
#pSet .as-who .t-caption{font-size:11px!important;color:#888!important;margin-top:5px!important}
#pSet .as-edit{position:absolute;top:4px;right:0;font-size:11px!important;padding:4px 9px!important;border-radius:6px!important}
#pSet .rb-set{padding:0 0 14px!important;margin:0 0 12px!important;border-bottom:1px solid #ECECEC!important}
#rbT.rb-h{font-size:14.5px!important;margin:0 0 6px!important}
#rbT.rb-h::after{display:none!important}
#rbT .as-bgmb{margin-left:auto;padding:2px 6px;border-radius:4px;background:var(--accent-point);color:var(--on-accent);font-size:10.5px;font-weight:700;line-height:1.3}
#bgmPlayer.cyp-in{display:flex!important;flex-direction:column;max-width:none!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:none!important}
#bgmPlayer.cyp-in .cyp-top{order:1;border:0!important;padding:0!important;margin:0!important}
#bgmPlayer.cyp-in .cyp-lbl{display:none!important}
#bgmPlayer.cyp-in .cyp-title{font-size:13.5px!important;font-weight:600}
#bgmPlayer.cyp-in .cyp-title::before{content:"♪ "}
#bgmPlayer.cyp-in .cyp-foot{order:2;margin:2px 0 6px!important;font-size:10.5px!important;color:#888}
#bgmPlayer.cyp-in .cyp-ctl{order:3;gap:10px!important}
#bgmPlayer.cyp-in .cyp-list{order:4;margin-top:6px}
#bgmPlayer.cyp-in #cypPlay{width:24px!important;height:24px!important;min-width:0!important;min-height:0!important;padding:0!important;border-radius:5px!important}
#bgmPlayer.cyp-in .cyp-ctl>.cyp-listbtn{padding:3px 9px!important;font-size:11px!important;border-radius:6px!important}
#party.pl-set{padding:0 0 14px!important;margin:0 0 12px;border-bottom:1px solid #ECECEC}
#party.pl-set>h3{font-size:14.5px!important;margin:0 0 8px!important}
#party.pl-set .pk-mem{margin:0!important}
#party.pl-set .as-memrow{display:flex;align-items:center;gap:8px;margin:0 0 8px}
#party.pl-set .pk-tog{margin:0!important;padding:3px 10px!important;font-size:12.5px!important}
#party.pl-set .as-faces{display:flex;gap:4px}
#party.pl-set .as-face{width:24px;height:24px;border-radius:50%;background:#F2F2F2;display:grid;place-items:center;overflow:hidden;font-style:normal}
#party.pl-set .as-face img,#party.pl-set .as-face svg{width:100%;height:100%;object-fit:cover;object-position:top}
#party.pl-set .pc-row{margin:4px 0 4px!important;gap:6px!important}
#party.pl-set .pl-lab{font-size:12px!important;color:#777}
#party.pl-set .pl-code{flex:0 1 auto!important;text-align:left!important;font-size:16px!important;padding:0!important;border:0!important;background:none!important;letter-spacing:.5px!important}
#party.pl-set [data-pccopy]{margin-left:auto;font-size:11px!important;padding:4px 9px!important;border-radius:6px!important}
#party.pl-set .as-pcap{font-size:10.5px!important;color:#888!important;margin:2px 0 6px!important;line-height:1.5}
#party.pl-set .as-mngrow{display:flex;justify-content:flex-end}
#party.pl-set .as-mng{font-size:11px!important;padding:4px 9px!important;min-height:0!important;border:1px solid #E1E1E1!important;border-radius:6px!important;background:#fff!important;box-shadow:none!important}
#party.pl-set .pl-leave{margin-top:8px!important;padding-top:10px!important}
#asWrap{margin-top:0!important;padding-top:0!important;border-top:0!important}
#asWrap .as-h{font-size:14.5px!important;margin:0 0 8px!important}
#asWrap>.set-sec{border-radius:8px!important;padding:9px 10px!important;margin:0 0 6px!important}
#asWrap>.set-sec>h3{font-size:12.5px!important;font-weight:700!important;margin:0 0 3px!important}
#asWrap>.set-sec .t-caption,#asWrap>.set-sec p{font-size:10.5px!important;line-height:1.5}
#asWrap>.set-sec .chip,#asWrap>.set-sec button{font-size:11px!important}`;document.head.appendChild(st)})();
/* v283: ① 홈(미니홈피) 이름 옆 코인 숨김 ② 음식 스티커 이름은 평소엔 숨기고, 누르면 말풍선으로 (한 번 더 누르면 크게 보기)
   ③ 설정의 홈피 BGM 플레이어를 작게 */
let STK_NM={id:'',t:0};
/* 스티커를 톡 누르면(통통 튀는 건 그대로) 올린 사람이 정한 음식 이름이 3초 동안 말풍선으로 · 길게 누르면 크게 보기(내 스티커는 이름 고치기) */
/* (v283 클릭 처리는 v291에서 손가락 뗄 때 처리로 바꿨어요) */
(function(){const st=document.createElement('style');st.textContent=`
#mhProf .co-chip,.ss-bub,#asProf{display:none!important}
#stkBoard .stk-t>span:empty{display:block}
#stkBoard .stk-t:not(.nm-on)>span{visibility:hidden}
#stkBoard .stk-t>span{opacity:0;transform:translate(-50%,4px);transition:opacity .15s,transform .15s;pointer-events:none}
#stkBoard .stk-t.nm-on>span{opacity:1;transform:translate(-50%,0)}
#stkBoard .stk-t>span{position:absolute;left:50%;bottom:-6px;padding:3px 8px!important;border-radius:999px;background:#222!important;color:#fff!important;font-size:11px!important;white-space:nowrap;z-index:5}
#stkBoard .stk-t{position:relative}
#rbT.rb-h{font-size:13px!important;margin:0 0 4px!important}
#rbT .as-bgmb{font-size:9.5px!important;padding:1px 5px!important}
#bgmPlayer.cyp-in .cyp-title{font-size:12px!important;font-weight:600;text-align:left!important}
#bgmPlayer.cyp-in .cyp-title::before{content:none!important}
#bgmPlayer.cyp-in .cyp-title span{animation:none!important;padding-left:0!important;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
#bgmPlayer.cyp-in .cyp-title span::before{content:"♪ "}
#bgmPlayer.cyp-in .cyp-foot{font-size:10px!important;margin:1px 0 4px!important}
#bgmPlayer.cyp-in .cyp-ctl{gap:6px!important}
#bgmPlayer.cyp-in .cyp-ctl>button{font-size:9.5px!important;padding:2px!important;min-height:0!important}
#bgmPlayer.cyp-in #cypPlay{width:20px!important;height:20px!important}
#bgmPlayer.cyp-in #cypPlay .pxi,#bgmPlayer.cyp-in #cypPlay svg{width:10px!important;height:10px!important}
#bgmPlayer.cyp-in #cypVol{height:14px}
#bgmPlayer.cyp-in .cyp-ctl>.cyp-listbtn{padding:2px 7px!important;font-size:9.5px!important;border-radius:5px!important}
#pSet .rb-set{padding-bottom:10px!important;margin-bottom:10px!important}`;document.head.appendChild(st)})();
/* ── v285 식단 쓰기: 새로 쓸 때는 아침 · 점심 · 저녁 · 간식 칸을 한 번에 (고칠 때는 지금처럼 한 칸) ── */
{const _pe=planEditHTML;planEditHTML=function(k,old){if(old)return _pe.apply(this,arguments);const L=PLAN[k]||[];
  const cur=m=>{const v=L.find(x=>planMeal(x)===m);if(!v)return ['',''];return [v,planIsTxt(v)?planTxt(v):((findR(v)||{}).name||'')]};
  return `<form class="pwf2" data-pwk="${k}">${MEALS.map(([v,n],i)=>{const [ov,tx]=cur(v);return `<label class="pw2r"><span>${n}</span><input type="text" maxlength="30" data-m="${v}" data-old="${esc(ov)}" value="${esc(tx)}" placeholder="${n} 메뉴" aria-label="${n} 메뉴" enterkeyhint="${i<MEALS.length-1?'next':'done'}"></label>`}).join('')}
    <div class="pwb"><button type="submit" class="chat-send">저장</button><button type="button" class="btn--text" data-pwx>취소</button></div></form>`}}
{const _pc=planEditClose;planEditClose=function(){const r=_pc.apply(this,arguments);document.querySelectorAll('.pl-scope .pwf2').forEach(f=>{const h=f.previousElementSibling;if(h&&h.dataset.pwhid)h.hidden=false;f.remove()});return r}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.pl-scope [data-padd]'))setTimeout(()=>{const i=document.querySelector('.pl-scope .pwf2 input');i&&i.focus()},30)},false);
document.addEventListener('keydown',e=>{const i=e.target.closest&&e.target.closest('.pwf2 input');if(!i||e.key!=='Enter')return;const L=[...i.form.querySelectorAll('input')],n=L.indexOf(i);if(n<L.length-1){e.preventDefault();L[n+1].focus()}},true);
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('.pl-scope .pwf2');if(!f)return;e.preventDefault();const k=f.dataset.pwk;let L=PLAN[k]=PLAN[k]||[];let ch=0,full=false;
  f.querySelectorAll('input[data-m]').forEach(i=>{const t=i.value.replace(/[@|]/g,' ').replace(/\s+/g,' ').trim().slice(0,30),old=i.dataset.old||'';
    const oldTx=old?(planIsTxt(old)?planTxt(old):((findR(old)||{}).name||'')):'';if(t===oldTx)return;
    if(old){const at=L.indexOf(old);if(at>=0){L.splice(at,1);ch++}}
    if(!t)return;const r=old&&!planIsTxt(old)?findR(old):null;const v=(r&&r.name===t?planRid(old):'t:'+t)+'@'+i.dataset.m;if(L.includes(v))return;if(L.length>=6){full=true;return}L.push(v);ch++;try{cfMark('plan')}catch(x){}});
  if(!L.length)delete PLAN[k];if(!ch){planEditClose();if(full)toast('하루에 6개까지 적을 수 있어요');return}
  if(L.length){const o=MEALS.map(x=>x[0]);L.sort((a,b)=>o.indexOf(planMeal(a)||'z')-o.indexOf(planMeal(b)||'z'))}savePlan();playSfx('success');toast('식단을 적었어요');if(full)toast('하루에 6개까지라 일부만 적었어요');renderPlan();typeof mcalRender==='function'&&mcalRender()},true);
/* 끼니가 이미 있는 날에도 「+ 아침·점심·저녁 쓰기」 버튼 */
function plAddBtns(){document.querySelectorAll('.pl-scope .day').forEach(d=>{const box=d.querySelector('.pis'),dl=d.querySelector('[data-padd]');if(!box||!dl||box.querySelector('[data-padd]')||box.querySelector('.pwf2,.pwf'))return;
  box.insertAdjacentHTML('beforeend',`<button type="button" class="pe pe-add" data-padd="${esc(dl.dataset.padd)}" aria-label="끼니 더 쓰기">＋</button>`)})}
let PL_T=0;new MutationObserver(()=>{clearTimeout(PL_T);PL_T=setTimeout(plAddBtns,60)}).observe(document.body,{childList:true,subtree:true});
setTimeout(plAddBtns,500);
(function(){const st=document.createElement('style');st.textContent=`
.pwf2{display:grid;gap:6px;margin:4px 0 6px}
.pwf2 .pw2r{display:grid;grid-template-columns:36px 1fr;align-items:center;gap:8px}
.pwf2 .pw2r span{font-size:12px;color:#666}
.pwf2 input{min-width:0;font-size:14px}
.pwf2 .pwb{display:flex;align-items:center;gap:8px;margin-top:2px}
.pl-scope .pe-add{display:block;margin-top:2px;padding:0 4px!important;font-size:15px!important;line-height:1.2;border:0!important;background:none!important;box-shadow:none!important;font-size:12px!important;color:#888!important;text-align:left;min-height:0!important}`;document.head.appendChild(st)})();
/* ── v285 BGM · 파티 묶음과 간격 (간격 기준: --bgm-gap 4px · --party-gap 6px · --section-gap 28px)
   BGM: 헤더 · 곡 이름 · 곡 수 · 컨트롤을 한 덩어리로 촘촘히, 덩어리 바깥은 넓게
   파티: 이름 · 인원/얼굴 · 초대 코드 · 설명(2줄) · [코드 복사][파티원 관리]를 맨 아래 한 줄 오른쪽에
   부모님 모드: LIST · 코드 복사 · 파티원 관리 숨김 / 친구 미니홈피 구경 중: 파티 관리 · 코드 버튼 잠금 ── */
{const _rpG=renderParty;renderParty=function(){const r=_rpG.apply(this,arguments);try{const b=$('#party');if(!b||!PARTY.id||!b.classList.contains('pl-set'))return r;
    const row=b.querySelector('.as-mngrow'),cp=b.querySelector('[data-pccopy]');if(row&&cp&&cp.parentElement!==row)row.prepend(cp);
    const lock=typeof VISIT!=='undefined'&&!!VISIT;b.classList.toggle('as-locked',lock);b.querySelectorAll('[data-pccopy],[data-asmng],[data-pleave],[data-pkick]').forEach(x=>{x.disabled=lock;x.setAttribute('aria-disabled',String(lock))})}catch(e){}return r}}
try{renderParty()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#pSet{--bgm-gap:4px;--party-gap:6px;--section-gap:28px}
#pSet .rb-set{padding:var(--section-gap) 0!important;margin:0!important;border-bottom:1px solid #EDEDED!important;border-top:0!important}
#pSet .rb-set>*{margin-top:0!important;margin-bottom:0!important}
#pSet .rb-set{display:flex;flex-direction:column;gap:var(--bgm-gap)}
#rbT.rb-h{font-size:13px!important;line-height:1.3;margin:0!important}
#bgmPlayer.cyp-in{gap:var(--bgm-gap)!important;margin:0!important}
#bgmPlayer.cyp-in .cyp-title{font-size:12.5px!important;line-height:1.35}
#bgmPlayer.cyp-in .cyp-foot{font-size:11px!important;line-height:1.3;margin:0!important}
#bgmPlayer.cyp-in .cyp-ctl{margin:2px 0 0!important}
#party.pl-set{display:flex;flex-direction:column;gap:var(--party-gap);padding:var(--section-gap) 0!important;margin:0!important;border-bottom:1px solid #EDEDED!important}
#party.pl-set>*{margin-top:0!important;margin-bottom:0!important}
#party.pl-set>h3{font-size:14px!important;line-height:1.3}
#party.pl-set .as-memrow{margin:0!important}
#party.pl-set .pc-row{margin:0!important}
#party.pl-set .pl-code{font-size:15px!important}
#party.pl-set .as-pcap{font-size:11px!important;line-height:1.45!important;margin:0!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#party.pl-set .as-mngrow{display:flex;justify-content:flex-end;gap:6px;margin-top:2px!important}
#party.pl-set .as-mngrow [data-pccopy]{margin-left:0!important;font-size:11px!important;padding:4px 9px!important;min-height:0!important;border:1px solid #E1E1E1!important;border-radius:6px!important;background:#fff!important;box-shadow:none!important}
#party.pl-set .pl-leave{padding-top:var(--party-gap)!important;margin-top:0!important}
#party.pl-set.as-locked :is([data-pccopy],[data-asmng],[data-pleave]){opacity:.4;pointer-events:none}
#asWrap{padding-top:var(--section-gap)!important}
html[data-ui=big] #bgmPlayer.cyp-in .cyp-listbtn,html[data-ui=big] #bgmPlayer.cyp-in [data-bgm=stop],html[data-ui=big] #bgmPlayer.cyp-in [data-bgm=prev],html[data-ui=big] #bgmPlayer.cyp-in [data-bgm=next],html[data-ui=big] #bgmPlayer.cyp-in .cyp-list,
html[data-ui=big] #party [data-pccopy],html[data-ui=big] #party .as-mngrow,html[data-ui=big] #party .as-faces{display:none!important}`;document.head.appendChild(st)})();
/* v287: 위시리스트의 「재료 ○%」 빼기 · 설정의 BGM · 파티 한 단계 더 작게 */
(function(){const st=document.createElement('style');st.textContent=`
#wishList .wi .pill,#wishTop .pill{display:none!important}
#pSet{--section-gap:20px}
#rbT.rb-h{font-size:12px!important}#rbT.rb-h .pxi{width:14px!important;height:14px!important}
#rbT .as-bgmb{font-size:9px!important;padding:1px 4px!important}
#bgmPlayer.cyp-in .cyp-title{font-size:11.5px!important}
#bgmPlayer.cyp-in .cyp-foot{font-size:10px!important}
#bgmPlayer.cyp-in .cyp-ctl{gap:5px!important}
#bgmPlayer.cyp-in .cyp-ctl>button{font-size:8.5px!important}
#bgmPlayer.cyp-in #cypPlay{width:18px!important;height:18px!important}
#bgmPlayer.cyp-in #cypVol{height:12px}
#bgmPlayer.cyp-in .cyp-ctl>.cyp-listbtn{font-size:9px!important;padding:2px 6px!important}
#party.pl-set{gap:5px!important}
#party.pl-set>h3{font-size:12.5px!important}
#party.pl-set .pk-tog{font-size:11px!important;padding:2px 8px!important}
#party.pl-set .as-face{width:20px!important;height:20px!important}
#party.pl-set .pl-lab{font-size:10.5px!important}
#party.pl-set .pl-code{font-size:13px!important}
#party.pl-set .as-pcap{font-size:10px!important}
#party.pl-set .as-mngrow [data-pccopy],#party.pl-set .as-mng{font-size:10px!important;padding:3px 8px!important}`;document.head.appendChild(st)})();
/* v288: 꾸미기 메뉴 카드를 한 단계 작게 · 캐릭터 설명 문구 바꾸기 */
(function(){const c=document.querySelector('#dcChar>summary .t-caption');if(c)c.textContent='내 캐릭터 꾸미기';
  const st=document.createElement('style');st.textContent=`
#pDeco.mh-deco-pane{gap:6px!important;row-gap:6px!important}
#pDeco .dc-sec.mh-char{border-radius:12px!important}
#pDeco .dc-sec>summary{gap:10px!important;padding:7px 10px!important}
#pDeco .dc-sec .dc-ico{width:34px!important;height:34px!important;border-radius:8px!important;padding:3px!important}
#pDeco .dc-sec .mh-char-t .t-title{font-size:12.5px!important}
#pDeco .dc-sec .mh-char-t .t-caption{font-size:10px!important}
#pDeco .dc-sec .mh-char-arr{font-size:13px!important}`;document.head.appendChild(st)})();
/* ── v289 위시에서 레시피 이름을 누르면 메뉴추천으로 가지 않고 그 자리(위에 뜨는 창)에서 레시피를 열어요 ── */
(function(){document.body.insertAdjacentHTML('beforeend','<div class="ov" id="wrOv"><div class="modal wr-modal" role="dialog" aria-modal="true" aria-label="레시피"><button type="button" class="wr-x" id="wrX" aria-label="닫기">✕</button><div id="wrBody"></div></div></div>')})();
let WR_HOME=null;
function wrOpen(id){const r=findR(id);if(!r)return false;const D=$('#detail');if(!D)return false;if(!WR_HOME)WR_HOME={p:D.parentNode,n:D.nextSibling};
  st.sel=r.id;try{renderDetail(ev(r))}catch(e){return false}$('#wrBody').appendChild(D);D.hidden=false;try{dlTrim()}catch(e){}$('#wrOv').classList.add('on');document.body.style.overflow='hidden';$('#wrOv .modal').scrollTop=0;try{playSfx('select')}catch(e){}return true}
function wrClose(){const D=$('#detail');if(D&&WR_HOME&&D.parentNode===$('#wrBody')){WR_HOME.p.insertBefore(D,WR_HOME.n&&WR_HOME.n.parentNode===WR_HOME.p?WR_HOME.n:null)}$('#wrOv').classList.remove('on');if(!document.querySelector('.ov.on'))document.body.style.overflow=''}
$('#wrOv').addEventListener('click',e=>{if(e.target.id==='wrOv'||e.target.closest('#wrX'))wrClose()});
document.addEventListener('click',e=>{const o=e.target.closest&&e.target.closest('#pWish [data-wopen],#pWish [data-wfind],#wishList [data-wopen],#wishList [data-wfind]');if(!o)return;
  let id=o.dataset.wopen||'';if(!id||!findR(id)){const rr=typeof wishRecipe==='function'?wishRecipe(o.dataset.wname||o.dataset.wfind||''):null;if(rr)id=rr.id}
  if(id&&wrOpen(id)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}},true);
/* 창 안에서 다른 곳으로 가는 버튼(메뉴추천 이동 등)을 누르면 창은 닫아요 */
{const _goW=go;go=function(){try{if($('#wrOv').classList.contains('on'))wrClose()}catch(e){}return _goW.apply(this,arguments)}}
(function(){const st=document.createElement('style');st.textContent=`
#wrOv{z-index:40}
#wrOv .wr-modal{position:relative;width:min(560px,100%);max-height:88vh;overflow:auto;padding:0!important;border-radius:16px}
#wrOv .wr-x{position:sticky;top:8px;float:right;margin:8px 8px -40px 0;z-index:5;width:32px;height:32px;min-height:0!important;padding:0!important;border-radius:50%!important;border:0!important;background:rgba(255,255,255,.92)!important;box-shadow:0 1px 4px rgba(0,0,0,.15)!important;font-size:14px}
#wrOv #detail{display:block!important;margin:0!important;border:0!important;box-shadow:none!important}`;document.head.appendChild(st)})();
/* v291: 음식 스티커를 한 번 톡 → 음식 이름 말풍선 (손가락을 뗄 때 바로 · 이름이 없으면 「이름 없는 요리」) · 말풍선이 잘리지 않게 위쪽에 */
let STK_UP={x:0,y:0,t:0,id:''},STK_LAST=0;
function stkShowNm(t){const id=t.dataset.stk;const s=stkList().find(x=>x.id===id);if(!s)return;let nm=String(s.name||'').trim();
  if(!nm)nm=(typeof stkMineId==='function'&&stkMineId(id))?'꾹 눌러 이름 적기':'이름 없는 요리';
  let sp=t.querySelector(':scope>span');if(!sp){t.insertAdjacentHTML('beforeend','<span></span>');sp=t.querySelector(':scope>span')}sp.textContent=nm;
  document.querySelectorAll('#stkBoard .stk-t.nm-on').forEach(x=>{if(x!==t)x.classList.remove('nm-on')});t.classList.add('nm-on');
  clearTimeout(STK_NM.t);STK_NM={id,t:setTimeout(()=>{t.classList.remove('nm-on');STK_NM={id:'',t:0}},3000)}}
window.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('#stkBoard [data-stk]');if(t)STK_UP={x:e.clientX,y:e.clientY,t:Date.now(),id:t.dataset.stk}},true);
window.addEventListener('pointerup',e=>{const t=e.target.closest&&e.target.closest('#stkBoard [data-stk]');if(!t||t.dataset.stk!==STK_UP.id)return;if(Date.now()-STK_UP.t>600||Math.hypot(e.clientX-STK_UP.x,e.clientY-STK_UP.y)>12)return;STK_LAST=Date.now();stkShowNm(t)},true);
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#stkBoard [data-stk]');if(!t||Date.now()-STK_LAST<700)return;stkShowNm(t)},true);
(function(){const st=document.createElement('style');st.textContent=`
#stkBoard,#stkBoard .stk-t,#stkBoard .stk-grid,#stkBoard>*{overflow:visible!important}
#stkBoard .stk-t>span{top:-8px!important;bottom:auto!important;transform:translate(-50%,-100%)!important;z-index:20!important;max-width:none!important}
#stkBoard .stk-t.nm-on{z-index:20}
#stkBoard .stk-t.nm-on>span{transform:translate(-50%,-100%)!important}`;document.head.appendChild(st)})();

/* ── v298 「코인미션」 탭 → 「상점」 탭: 위에 내 코인 · [상점 | 미션] 두 칸
   상점 = 모두의 갤러리(캐릭터 · 미니룸 사고팔기 · 선물 · 찜 · 올리기) / 미션 = 오늘의 미션 · 주간 퀘스트
   꾸미기에서는 모두의 갤러리를 뺐어요 ── */
let SHOP_T='shop';
(function(){const pg=$('#pgCoin');if(!pg||$('#cfMis'))return;
  pg.innerHTML=`<div class="shop-head"><h2 class="shop-t">${pxi('tShop')} 상점</h2><span class="co-chip shop-bal">${coImg()} <b>${(CO&&CO.b)||0}</b></span></div>
    <div class="shop-tabs" role="tablist"><button type="button" class="chip" role="tab" data-shopt="shop">상점</button><button type="button" class="chip" role="tab" data-shopt="mis">미션</button></div>
    <section id="cfShop" class="shop-pane"></section><section id="cfMis" class="shop-pane"></section>`;
  const g=$('#galSec');if(g)$('#cfShop').appendChild(g);
  const tb=document.querySelector('#tabbar [data-go=coin]');if(tb){tb.setAttribute('aria-label','상점');tb.innerHTML=`${pxi('tShop')}<span class="tl">상점</span>`}})();
function shopTab(t){if(t)SHOP_T=t;document.querySelectorAll('#pgCoin [data-shopt]').forEach(b=>{const on=b.dataset.shopt===SHOP_T;b.setAttribute('aria-selected',String(on));b.setAttribute('aria-pressed',String(on))});
  $('#cfShop').hidden=SHOP_T!=='shop';$('#cfMis').hidden=SHOP_T!=='mis';const bal=$('#pgCoin .shop-bal b');if(bal)bal.textContent=String((CO&&CO.b)||0);
  if(SHOP_T==='shop'){if(typeof TAB!=='undefined'&&TAB==='coin'){try{typeof galStart==='function'&&galStart()}catch(e){}}try{galRender()}catch(e){}}else{const m=$('#cfMis');m.dataset.ok='';cfPaint()}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-shopt]');if(b){e.preventDefault();try{playSfx('select')}catch(x){}shopTab(b.dataset.shopt);return}
  const s=e.target.closest&&e.target.closest('[data-cfshop]');if(s){e.preventDefault();e.stopImmediatePropagation();shopTab('shop');scrollTo(0,0)}},true);
{const _cpB=coPaint;coPaint=function(){const r=_cpB.apply(this,arguments);try{const b=$('#pgCoin .shop-bal b');if(b)b.textContent=String(CO.b)}catch(e){}return r}}
shopTab('shop');
(function(){const st=document.createElement('style');st.textContent=`
#dcGal{display:none!important}
.shop-head{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}
.shop-t{display:flex;align-items:center;gap:6px;font-size:19px;margin:0}.shop-t .pxi{width:22px;height:22px}
.shop-bal{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--accent-point) 30%,#fff);font-size:13px}.shop-bal img{width:13px;height:15px}
.shop-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:3px;border:1px solid #E6E6E6;border-radius:12px;background:#fff;margin:0 0 12px}
.shop-tabs .chip{min-height:0!important;padding:7px 0!important;border:0!important;border-radius:9px!important;background:none!important;box-shadow:none!important;font-size:13px!important}
.shop-tabs .chip[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important}
#cfShop #galSec{border:1px solid #E6E6E6;border-radius:16px;background:#fff;padding:12px}
#cfMis .cf-head{display:none!important}`;document.head.appendChild(st)})();
/* ── v300 브금도 코인으로 · BGM 표시 없앰 ──
   · 처음 3곡(과 지금 쓰던 곡)은 무료, 나머지는 곡마다 🪙20 — 플레이어 목록에서 누르면 사요
   · 파티에서는 한 명이 사면 파티원 모두 그 곡을 써요 (파티 칸 bgmown)
   · 내 미니홈피에 놀러 온 사람은 내가 고른 곡을 그대로 들어요 (구경 중에는 막지 않아요) */
const BG_PRICE=10000,/* v325: 브금 전부 10,000 */ BG_K='fridge-chef-bgmown';
const bgLocal=()=>{try{return JSON.parse(localStorage.getItem(BG_K)||'{}')||{}}catch(e){return {}}};
let BG_PARTY=[];
function bgFree(k){const i=BGM_LIST.findIndex(x=>x[0]===k);return i>=0&&i<3}
function bgOwned(k){return bgFree(k)||!!bgLocal()[k]||BG_PARTY.includes(k)}
(function(){/* 지금까지 쓰던 곡은 그대로 써요 */try{const o=bgLocal();if(!localStorage.getItem(BG_K)){if(BGM.sel)o[BGM.sel]=1;try{const rb=localStorage.getItem('fridge-chef-roombgm');if(rb)o[rb.replace(/^"|"$/g,'')]=1}catch(e){}localStorage.setItem(BG_K,JSON.stringify(o))}}catch(e){}})();
{const _arB=applyRemote0;applyRemote0=function(d){try{BG_PARTY=Array.isArray(d&&d.bgmown)?d.bgmown.filter(x=>typeof x==='string').slice(0,200):[]}catch(e){}return _arB.apply(this,arguments)}}
async function bgShare(k){try{if(!PARTY.id)return;const be=await backend();if(!be||!be.setFields)return;const L=[...new Set([...BG_PARTY,...Object.keys(bgLocal()),k])].slice(0,200);BG_PARTY=L;await be.setFields(PARTY.id,[[['bgmown'],L]])}catch(e){}}
function bgBuy(k,anchor){const t=(BGM_LIST.find(x=>x[0]===k)||[])[1]||k;coAsk(anchor,`BGM 「${String(t).slice(0,18)}」`,BG_PRICE,()=>{const o=bgLocal();o[k]=1;localStorage.setItem(BG_K,JSON.stringify(o));bgShare(k);BG_SKIP=true;try{bgmPick(k)}finally{BG_SKIP=false}try{bgmUI()}catch(e){}toast(PARTY.id?'BGM을 샀어요 · 파티원도 같이 쓸 수 있어요':'BGM을 샀어요')})}
let BG_DIR=0,BG_SKIP=false;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bgm=prev],[data-bgm=next],[data-mhp=prev],[data-mhp=next]');if(b){BG_DIR=/next/.test(b.dataset.bgm||b.dataset.mhp)?1:-1;setTimeout(()=>{BG_DIR=0},0)}},true);
{const _bpB=bgmPick;bgmPick=function(k){try{if(!BG_SKIP&&!(typeof VISIT!=='undefined'&&VISIT)&&BGM_LIST.length&&!bgOwned(k)){
      if(BG_DIR){const i0=BGM_LIST.findIndex(x=>x[0]===BGM.sel);for(let s=1;s<=BGM_LIST.length;s++){const c=BGM_LIST[(i0+BG_DIR*s+BGM_LIST.length*s)%BGM_LIST.length][0];if(bgOwned(c)){k=c;break}}if(!bgOwned(k))return}
      else{toast('🪙 코인으로 사면 들을 수 있어요');return}}}catch(e){}return _bpB.call(this,k)}}
document.addEventListener('click',e=>{const it=e.target.closest&&e.target.closest('#bgmPlayer [data-bgmk]');if(!it||(typeof VISIT!=='undefined'&&VISIT))return;const k=(BGM_LIST[+it.dataset.bgmk]||[])[0];if(!k||bgOwned(k))return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();bgBuy(k,it)},true);
{const _buB=bgmUI;bgmUI=function(){const r=_buB.apply(this,arguments);try{document.querySelectorAll('#cypList [data-bgmk]').forEach(x=>{const k=(BGM_LIST[+x.dataset.bgmk]||[])[0];const lock=!!k&&!bgOwned(k);x.classList.toggle('bg-lock',lock);let s=x.querySelector('.bg-pr');if(lock&&!s){x.insertAdjacentHTML('beforeend',`<span class="bg-pr">${coImg()} ${BG_PRICE}</span>`)}else if(!lock&&s)s.remove()})}catch(e){}return r}}
try{bgmUI()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#rbT .as-bgmb{display:none!important}
#cypList [data-bgmk]{display:flex!important;align-items:center;gap:4px}
#cypList [data-bgmk].bg-lock{opacity:1;color:#a3a3a3}
#cypList .bg-pr{margin-left:auto;display:inline-flex;align-items:center;gap:2px;font-size:10px;font-weight:700;opacity:1}
#cypList .bg-pr img{width:10px;height:12px}`;document.head.appendChild(st)})();

/* ── v303 안 산 브금 미리듣기 ──
   · 잠긴 곡 옆 ▶ 를 누르면 15초 들어봐요 (다시 누르면 멈춤) · 끝나면 듣던 곡으로 돌아가요
   · 가격(🪙20)이나 곡 이름을 누르면 지금처럼 사기 창이 떠요 */
const BPV={a:null,k:'',t:0,back:null};
function pvStop(resume=true){try{clearTimeout(BPV.t);if(BPV.a){BPV.a.pause();BPV.a.removeAttribute('src');try{BPV.a.load()}catch(e){}}}catch(e){}
  BPV.a=null;BPV.k='';const b=BPV.back;BPV.back=null;
  if(resume&&b){try{const p=b.play();p&&p.catch&&p.catch(()=>{})}catch(e){}}
  try{bgmUI()}catch(e){}}
function pvPlay(k){if(BPV.k===k){pvStop();return}
  const keepBack=BPV.back;pvStop(false);BPV.back=keepBack;
  try{if(!BPV.back&&BGM.a&&!BGM.a.paused){BPV.back=BGM.a}BGM_ALL.forEach(x=>{if(!x.paused){x._ft=(x._ft||0)+1;try{x.pause()}catch(e){}}})}catch(e){}
  const a=new Audio();a.setAttribute('playsinline','');a.preload='auto';a.volume=BGM.vol||.45;a.src=bgmUrl(k);BPV.a=a;BPV.k=k;
  a.addEventListener('ended',()=>{if(BPV.a===a)pvStop()});
  a.addEventListener('error',()=>{if(BPV.a===a){toast('이 곡은 미리 들을 수 없어요');pvStop()}});
  const p=a.play();if(p&&p.catch)p.catch(()=>{if(BPV.a===a)pvStop()});
  BPV.t=setTimeout(()=>{if(BPV.a===a)pvStop()},15000);try{bgmUI()}catch(e){}}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#cypList .bg-pv');if(!b)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const it=b.closest('[data-bgmk]');const k=it&&(BGM_LIST[+it.dataset.bgmk]||[])[0];if(k)pvPlay(k)},true);
/* 다른 곡을 고르거나 음악을 끄면 미리듣기는 멈춰요 */
{const _bpP=bgmPick;bgmPick=function(){if(BPV.k)pvStop(false);return _bpP.apply(this,arguments)}}
document.addEventListener('click',e=>{if(BPV.k&&e.target.closest&&e.target.closest('#bgmBtn,[data-bgm=toggle],[data-bgm=stop],[data-bgm=play]'))pvStop(false)},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&BPV.k)pvStop(false)});
{const _buP=bgmUI;bgmUI=function(){const r=_buP.apply(this,arguments);try{document.querySelectorAll('#cypList [data-bgmk]').forEach(x=>{const k=(BGM_LIST[+x.dataset.bgmk]||[])[0];const lock=x.classList.contains('bg-lock');let v=x.querySelector('.bg-pv');
  if(lock&&!v){const pr=x.querySelector('.bg-pr');pr&&pr.insertAdjacentHTML('beforebegin','<span class="bg-pv" role="button" aria-label="미리듣기"></span>');v=x.querySelector('.bg-pv')}else if(!lock&&v){v.remove();v=null}
  if(v){const on=BPV.k===k;v.textContent=on?'■':'▶';v.classList.toggle('on',on);x.classList.toggle('bg-pving',on)}})}catch(e){}return r}}
try{bgmUI()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#cypList .bg-pv{margin-left:auto;flex:none;width:24px;height:20px;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;background:#f1f1f1;color:#555;font-size:9px;line-height:1;cursor:pointer}
#cypList .bg-pv.on{background:#d9f24a;color:#222}
#cypList .bg-pv+.bg-pr{margin-left:6px}
#cypList [data-bgmk].bg-pving{color:#333}`;document.head.appendChild(st)})();

/* ── v304 브금 목록에는 산 곡만 · 안 산 곡은 상점에서 미리듣기/사기 ── */
let BGS_MORE=false;
function bgShopPaint(){const sec=$('#bgShop');if(!sec)return;const L=BGM_LIST.map((x,i)=>[x,i]).filter(([x])=>!bgOwned(x[0]));
  if(!L.length){sec.hidden=true;return}sec.hidden=false;const show=BGS_MORE?L:L.slice(0,5);
  const sig=show.map(([[k]])=>k).join('|')+'#'+BGS_MORE+'#'+BPV.k+'#'+L.length;if(sec.dataset.sig===sig)return;sec.dataset.sig=sig;
  sec.innerHTML=`<h3 class="bgs-t">${pxi('noteOn')} BGM</h3><ul class="bgs-l">${show.map(([[k,t],i])=>{const on=BPV.k===k;return `<li class="${on?'on':''}"><button type="button" class="bgs-pv${on?' on':''}" data-bgpv="${i}" aria-label="미리듣기">${on?'■':'▶'}</button><span class="bgs-n">${esc(t)}</span><button type="button" class="bgs-buy" data-bgbuy="${i}">${coImg()} ${BG_PRICE}</button></li>`}).join('')}</ul>${L.length>5?`<button type="button" class="bgs-more" data-bgmore>${BGS_MORE?'접기':`더 보기 ${L.length-5}`}</button>`:''}`}
(function(){const sh=$('#cfShop');if(!sh||$('#bgShop'))return;const s=document.createElement('section');s.id='bgShop';sh.insertBefore(s,sh.firstChild);bgShopPaint()})();
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#bgShop [data-bgpv],#bgShop [data-bgbuy],#bgShop [data-bgmore]');if(!t)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(t.dataset.bgmore!==undefined){BGS_MORE=!BGS_MORE;bgShopPaint();return}
  const k=(BGM_LIST[+(t.dataset.bgpv??t.dataset.bgbuy)]||[])[0];if(!k)return;if(t.dataset.bgpv!==undefined)pvPlay(k);else bgBuy(k,t)},true);
{const _buS=bgmUI;bgmUI=function(){const r=_buS.apply(this,arguments);try{let n=0;document.querySelectorAll('#cypList [data-bgmk]').forEach(x=>{const lock=x.classList.contains('bg-lock');const li=x.closest('li');if(li)li.classList.toggle('bg-hide',lock);if(!lock)n++});
  const c=$('#cypCount');if(c&&BGM_LIST.length)c.textContent=`${n}곡`;bgShopPaint()}catch(e){}return r}}
{const _stB=shopTab;shopTab=function(){const r=_stB.apply(this,arguments);try{bgShopPaint()}catch(e){}return r}}
try{bgmUI()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#cypList li.bg-hide{display:none!important}
#bgShop{border:1px solid #E6E6E6;border-radius:16px;background:#fff;padding:12px;margin:0 0 12px}
#bgShop .bgs-t{display:flex;align-items:center;gap:6px;font-size:14px;margin:0 0 8px}#bgShop .bgs-t .pxi{width:16px;height:16px}
#bgShop .bgs-l{list-style:none;margin:0;padding:0;display:grid;gap:2px}
#bgShop li{display:flex;align-items:center;gap:8px;padding:6px 4px;border-radius:10px}
#bgShop li.on{background:color-mix(in srgb,var(--accent-point) 22%,#fff)}
#bgShop .bgs-n{flex:1;min-width:0;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#bgShop .bgs-pv{flex:none;width:26px;height:22px;min-height:0!important;padding:0!important;border:0!important;border-radius:7px!important;background:#f1f1f1!important;color:#555;font-size:9px;box-shadow:none!important}
#bgShop .bgs-pv.on{background:var(--accent-point)!important;color:#222}
#bgShop .bgs-buy{flex:none;display:inline-flex;align-items:center;gap:3px;min-height:0!important;padding:4px 9px!important;border:1px solid #E6E6E6!important;border-radius:999px!important;background:#fff!important;font-size:11px;font-weight:700;box-shadow:none!important}
#bgShop .bgs-buy img{width:10px;height:12px}
#bgShop .bgs-more{display:block;margin:6px auto 0;min-height:0!important;padding:4px 10px!important;border:0!important;background:none!important;box-shadow:none!important;font-size:11px;color:#888}`;document.head.appendChild(st)})();

/* ── v305 브금: 목록에서 곡을 누르면 그 곡이 내 미니홈피 BGM이 돼요 (놀러 온 사람도 이 곡을 들어요)
   · 지금 홈피 BGM인 곡에 「홈피」 표시 · 파티원이 사서 같이 쓰는 곡에는 「파티」 표시 ── */
{const _buH=bgmUI;bgmUI=function(){const r=_buH.apply(this,arguments);try{const mine=typeof rbMine==='function'?rbMine():'',L=bgLocal();
  document.querySelectorAll('#cypList [data-bgmk]').forEach(x=>{const k=(BGM_LIST[+x.dataset.bgmk]||[])[0];if(!k)return;const tag=k===mine?'홈피':(!bgFree(k)&&!L[k]&&BG_PARTY.includes(k))?'파티':'';
    let s=x.querySelector('.bg-tag');if(!tag){s&&s.remove();return}if(!s){x.insertAdjacentHTML('beforeend','<span class="bg-tag"></span>');s=x.querySelector('.bg-tag')}if(s.textContent!==tag)s.textContent=tag;s.classList.toggle('is-home',tag==='홈피')})}catch(e){}return r}}
document.addEventListener('click',e=>{const it=e.target.closest&&e.target.closest('#cypList [data-bgmk]');if(!it||(typeof VISIT!=='undefined'&&VISIT))return;const k=(BGM_LIST[+it.dataset.bgmk]||[])[0];if(!k||!bgOwned(k))return;
  setTimeout(()=>{try{if(typeof plGet==='function'&&plGet().length)return;if(typeof rbMine==='function'&&rbMine()===k){toast('🎵 미니홈피 BGM으로 정했어요');bgmUI()}}catch(x){}},60)});
try{bgmUI()}catch(e){}

/* ── v305 줄 간격: 백업 코드 칸 · 내 아이디 · 파티 설명 ── */
(function(){const st=document.createElement('style');st.textContent=`
#cypList .bg-tag{margin-left:auto;flex:none;padding:1px 6px;border-radius:999px;background:#f1f1f1;color:#777;font-size:9.5px;line-height:1.5}
#cypList .bg-tag.is-home{background:var(--accent-point);color:var(--on-accent)}
#bk{min-height:0!important;height:52px!important;padding:12px!important;line-height:1.4!important;margin:10px 0 6px!important;resize:vertical}
#acBox .ac-me{margin:0 0 6px!important}
#acBox .t-caption{margin:0 0 12px!important;line-height:1.55!important}
#acBox .set-chips{margin-top:0!important;gap:8px}
#party .as-pcap{margin:10px 0 12px!important;line-height:1.55!important}
#party.pl-set .as-mngrow{margin:0 0 14px!important}`;document.head.appendChild(st)})();

/* ── v308 앱 설정 칸: 제목만 보이고 누르면 펼쳐져요 ── */
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('#asWrap>.set-sec>h3');if(!h)return;e.preventDefault();const s=h.parentElement;const on=!s.classList.contains('as-open');s.classList.toggle('as-open',on);h.setAttribute('aria-expanded',String(on));try{playSfx('tap')}catch(x){}});
(function(){const st=document.createElement('style');st.textContent=`
#asWrap>.set-sec{padding-top:12px!important;padding-bottom:12px!important}
#asWrap>.set-sec>h3{display:flex!important;align-items:center;justify-content:space-between;margin:0!important;cursor:pointer;-webkit-user-select:none;user-select:none}
#asWrap>.set-sec>h3::after{content:"▾";font-size:11px;color:#999;transition:transform .15s}
#asWrap>.set-sec.as-open>h3{margin-bottom:10px!important}
#asWrap>.set-sec.as-open>h3::after{transform:rotate(180deg)}
#asWrap>.set-sec:not(.as-open)>:not(h3){display:none!important}`;document.head.appendChild(st)})();

/* ── v308 홈피 재생 목록: 산 곡 여러 개를 골라 순서대로 (최대 10곡)
   · 목록의 ＋ 를 누르면 담기고 번호가 붙어요(다시 누르면 빼요) · 위 「재생 순서」에서 ▲▼ 로 순서 바꾸기
   · 내 홈피: 한 곡이 끝나면 다음 곡 · 놀러 온 사람도 같은 순서로 들어요
   · 방 문서 bgm 칸(160자)에 「첫 곡 이름 + 줄바꿈 + 나머지 곡의 4글자 표」로 담아요 (규칙 바꾸지 않아도 돼요) ── */
const PL_K='fridge-chef-roompl',PL_MAX=10;
function plHash(k){let h=2166136261;for(const c of String(k)){h^=c.codePointAt(0);h=Math.imul(h,16777619)>>>0}return (h%1679616).toString(36).padStart(4,'0')}
function plGet(){try{const L=JSON.parse(localStorage.getItem(PL_K)||'[]');return Array.isArray(L)?[...new Set(L)].filter(k=>BGM_FILES[k]).slice(0,PL_MAX):[]}catch(e){return []}}
let PL_PUBT=0;
function plSet(L){L=[...new Set(L)].filter(k=>BGM_FILES[k]).slice(0,PL_MAX);try{localStorage.setItem(PL_K,JSON.stringify(L))}catch(e){}
  if(L[0]){try{ls('fridge-chef-roombgm',L[0]);const s=$('#rbSel');if(s)s.value=L[0]}catch(e){}}
  clearTimeout(PL_PUBT);PL_PUBT=setTimeout(()=>{try{pubSig='';publishMyRoom()}catch(e){}},1200);try{rbFoot()}catch(e){}try{bgmUI()}catch(e){}}
function plToggle(k){const L=plGet();const i=L.indexOf(k);if(i>=0)L.splice(i,1);else{if(L.length>=PL_MAX){toast(`홈피 재생 목록은 ${PL_MAX}곡까지예요`);return}L.push(k)}
  plSet(L);try{playSfx(i>=0?'reject':'select')}catch(e){}if(i<0&&L.length===1){try{bgmPick(k)}catch(e){}}}
function plMove(k,d){const L=plGet();const i=L.indexOf(k),j=i+d;if(i<0||j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];plSet(L);try{playSfx('tap')}catch(e){}}
/* 방 문서에 실어 보내기 */
{const _mrP=myRoomData;myRoomData=function(){const d=_mrP.apply(this,arguments);try{const L=plGet();if(L.length>1){const f=L[0];if(f.length<150){const n=Math.floor((160-f.length-1)/4);d.bgm=f+'\n'+L.slice(1,1+n).map(plHash).join('')}else d.bgm=f}else if(L.length===1)d.bgm=L[0]}catch(e){}return d}}
/* 놀러 간 방: 그 방의 재생 목록 */
const RBPL={src:'',list:[],i:0};
function rbPlOf(v){if(typeof v!=='string'||!v)return [];const [f,hs='']=v.split('\n');const out=[];if(BGM_FILES[f])out.push(f);
  for(let p=0;p+4<=hs.length;p+=4){const h=hs.slice(p,p+4);const m=BGM_LIST.find(x=>plHash(x[0])===h);if(m&&!out.includes(m[0]))out.push(m[0])}return out}
rbRoomSong=function(){if(!(typeof VISIT!=='undefined'&&VISIT&&VROOM))return '';const v=VROOM.bgm||'';if(v!==RBPL.src){RBPL.src=v;RBPL.list=rbPlOf(v);RBPL.i=0}return RBPL.list.length?RBPL.list[RBPL.i%RBPL.list.length]:''};
/* 곡이 끝나면 다음 곡 */
function plCtx(){const vis=typeof VISIT!=='undefined'&&VISIT;if(vis){return RBPL.list.length>1&&RB.cur&&BGM.cur===RB.cur?{vis:true,L:RBPL.list}:null}
  const L=plGet();return L.length>1&&L.includes(BGM.cur)?{vis:false,L}:null}
function plWatch(){try{const a=BGM.a;if(!a)return;const c=plCtx();
  if(c){if(a.loop){a.loop=false;a._plOff=true}if(!a._plEv){a._plEv=1;a.addEventListener('ended',()=>{try{const c2=plCtx();if(!c2||BGM.a!==a)return;
      if(c2.vis){RBPL.i=(RBPL.i+1)%RBPL.list.length;rbSync()}else{const i=c2.L.indexOf(BGM.cur);const nx=c2.L[(i+1)%c2.L.length];BG_SKIP=true;try{bgmPick(nx)}finally{BG_SKIP=false}}}catch(e){}})}}
  else if(a._plOff&&!a.loop){a.loop=true;a._plOff=false}}catch(e){}}
setInterval(plWatch,1000);
/* 내 방에서 다른 곡을 눌러 들어도 홈피 BGM(첫 곡)은 재생 목록 그대로 */
{const _bpL=bgmPick;bgmPick=function(k){const r=_bpL.apply(this,arguments);try{const L=plGet();if(L.length&&!(typeof VISIT!=='undefined'&&VISIT)&&(ls('fridge-chef-roombgm')||'')!==L[0]){ls('fridge-chef-roombgm',L[0]);const s=$('#rbSel');if(s)s.value=L[0];rbFoot()}setTimeout(plWatch,300)}catch(e){}return r}}
/* 목록 화면: ＋/번호 배지 · 위에 재생 순서 */
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#cypList .bg-pl,#bgPlBox [data-plmv],#bgPlBox [data-plx]');if(!t)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(typeof VISIT!=='undefined'&&VISIT)return;
  if(t.classList.contains('bg-pl')){const it=t.closest('[data-bgmk]');const k=it&&(BGM_LIST[+it.dataset.bgmk]||[])[0];if(k)plToggle(k);return}
  if(t.dataset.plx){plToggle(t.dataset.plx);return}const [k,d]=[t.dataset.plk,+t.dataset.plmv];plMove(k,d)},true);
{const _buL=bgmUI;bgmUI=function(){const r=_buL.apply(this,arguments);try{const L=plGet(),vis=typeof VISIT!=='undefined'&&VISIT;
  document.querySelectorAll('#cypList [data-bgmk]').forEach(x=>{const k=(BGM_LIST[+x.dataset.bgmk]||[])[0];if(!k)return;let b=x.querySelector('.bg-pl');
    if(vis||x.classList.contains('bg-lock')){b&&b.remove();return}
    if(L.length){const tg=x.querySelector('.bg-tag.is-home');tg&&tg.remove()}
    if(!b){x.insertAdjacentHTML('beforeend','<span class="bg-pl" role="button"></span>');b=x.querySelector('.bg-pl')}
    const i=L.indexOf(k);const tx=i>=0?String(i+1):'＋';if(b.textContent!==tx)b.textContent=tx;b.classList.toggle('on',i>=0);b.setAttribute('aria-label',i>=0?'홈피 재생 목록에서 빼기':'홈피 재생 목록에 담기')});
  const ol=$('#cypList');if(!ol)return r;let box=$('#bgPlBox');if(vis||!L.length){box&&(box.hidden=true);return r}
  if(!box){ol.insertAdjacentHTML('afterend','<div id="bgPlBox"></div>');box=$('#bgPlBox')}box.hidden=false;
  const sig=L.join('|');if(box.dataset.sig!==sig){box.dataset.sig=sig;box.innerHTML=`<p class="bpl-t">홈피 재생 순서</p><ol class="bpl-l">${L.map((k,i)=>`<li><span class="bpl-no">${i+1}</span><span class="bpl-n">${esc(bgmTitle(k))}</span><button type="button" data-plk="${esc(k)}" data-plmv="-1" aria-label="위로"${i?'':' disabled'}>▲</button><button type="button" data-plk="${esc(k)}" data-plmv="1" aria-label="아래로"${i<L.length-1?'':' disabled'}>▼</button><button type="button" data-plx="${esc(k)}" aria-label="빼기">✕</button></li>`).join('')}</ol>`}}catch(e){}return r}}
try{bgmUI()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#cypList .bg-pl{flex:none;margin-left:auto;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;background:#f1f1f1;color:#888;font-size:11px;line-height:1;cursor:pointer}
#cypList .bg-tag~.bg-pl{margin-left:6px}
#cypList .bg-pl.on{background:var(--accent-point);color:var(--on-accent);font-weight:700}
#bgPlBox{order:5;margin:8px 0 6px;padding:8px 10px;border:1px solid #EEE;border-radius:12px;background:#fff}
#bgPlBox .bpl-t{margin:0 0 4px;font-size:11px;color:#888}
#bgPlBox .bpl-l{list-style:none;margin:0;padding:0;display:grid;gap:2px}
#bgPlBox li{display:flex;align-items:center;gap:6px;font-size:12px;padding:3px 0}
#bgPlBox .bpl-no{flex:none;width:18px;height:18px;display:inline-flex;align-items:center;justify-content:center;border-radius:5px;background:var(--accent-point);color:var(--on-accent);font-size:10.5px;font-weight:700}
#bgPlBox .bpl-n{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#bgPlBox li button{flex:none;width:22px;height:20px;min-height:0!important;padding:0!important;border:0!important;border-radius:6px!important;background:#f3f3f3!important;box-shadow:none!important;font-size:9px!important;color:#555!important}
#bgPlBox li button:disabled{opacity:.35}`;document.head.appendChild(st)})();

/* ── v309 미니홈피 틀이 오른쪽 탭 줄보다 짧으면 탭 줄 끝까지 내려와요 · 앱 설정은 상자 대신 선으로 ── */
(function(){const st=document.createElement('style');st.textContent=`
#pgParty .mh-body>#mhMain{align-self:stretch!important}
#asWrap>.set-sec{border:0!important;border-bottom:1px solid #EDEDED!important;border-radius:0!important;background:none!important;box-shadow:none!important;padding:11px 2px!important;margin:0!important}
#asWrap>.set-sec:first-of-type{border-top:1px solid #EDEDED!important}
#asWrap>.set-sec>h3{font-size:12.5px!important;line-height:1.4!important}
#asWrap>.set-sec>h3::after{font-size:10px}`;document.head.appendChild(st)})();

/* ── v310 파티 칸의 이모지 아이콘(🎉 👥 👑)을 도트 아이콘으로 · 「파티 나가기」 위아래 간격 ── */
Object.assign(PXM,{
 pMem:['............','..KK....KK..','.K..K..K..K.','.K..K..K..K.','..KK....KK..','............','.KKKK..KKKK.','K....KK....K','K....KK....K','KKKKKKKKKKKK','............','............'],
 pCrown:['............','............','K....KK....K','KK..K..K..KK','K.KK....KK.K','K..........K','K..........K','KKKKKKKKKKKK','K..........K','KKKKKKKKKKKK','............','............']});
const PF_IC={'🎉':'house','👥':'pMem','👑':'pCrown'};
function pfIcons(root){try{if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/[🎉👥👑]/u.test(n.nodeValue)?1:3});const L=[];let n;while(n=w.nextNode())L.push(n);
  L.forEach(t=>{const f=document.createDocumentFragment();String(t.nodeValue).split(/([🎉👥👑])/u).forEach(p=>{if(PF_IC[p]){const s=document.createElement('span');s.innerHTML=pxi(PF_IC[p]);const e=s.firstElementChild||s;e.classList&&e.classList.add('pf-ic');f.appendChild(e)}else if(p)f.appendChild(document.createTextNode(p.replace(/^\s+/,' ')))});t.replaceWith(f)})}catch(e){}}
(function(){const b=$('#party');if(!b)return;pfIcons(b);let busy=false;new MutationObserver(()=>{if(busy)return;busy=true;try{pfIcons(b)}finally{busy=false}}).observe(b,{childList:true,subtree:true,characterData:true})})();
(function(){const st=document.createElement('style');st.textContent=`
#party .pf-ic{display:inline-block;width:14px;height:14px;vertical-align:-2px;margin-right:4px}
#party h3 .pf-ic{width:18px;height:18px;vertical-align:-3px;margin-right:6px}
#party .pk-crown .pf-ic,#party .pf-ic+.pf-ic{margin-right:2px}
#party.pl-set .pl-leave{padding:16px 0 18px!important;margin:14px 0 0!important}`;document.head.appendChild(st)})();

/* ── v312 상점 · 미션 레이아웃 (참고 이미지 배치) ──
   상점: 맨 위 종류 줄 [BGM | 캐릭터 | 미니룸 | 내 것] → BGM 칸은 「제목 + 더보기」, 줄마다 [그림 칸 | 곡 이름 · ▶ 미리듣기 | 🪙가격 | 구매하기]
   미션: [오늘의 미션 | 주간 미션] → 카드마다 [아이콘 칸 | 제목 · 작은 설명 · 🪙+보상 · 진행 막대 · a/b | 보상 받기 / 진행 중 / 완료] */
let SHOP_CAT='bgm';
const BGS_TILE=['#e9eefc','#e6f4ea','#fdebf1','#fff3dc','#ece9fb','#e3f3f6'];
bgShopPaint=function(){const sec=$('#bgShop');if(!sec)return;const L=BGM_LIST.map((x,i)=>[x,i]).filter(([x])=>!bgOwned(x[0]));
  if(!L.length){sec.innerHTML='<div class="bgs-h"><h3 class="bgs-t">'+pxi('noteOn')+' BGM</h3></div><p class="t-caption bgs-none">모든 곡을 가지고 있어요</p>';sec.hidden=SHOP_CAT!=='bgm';return}
  sec.hidden=SHOP_CAT!=='bgm';const show=BGS_MORE?L:L.slice(0,5);
  const sig=show.map(([[k]])=>k).join('|')+'#'+BGS_MORE+'#'+BPV.k+'#'+L.length+'#v312';if(sec.dataset.sig===sig)return;sec.dataset.sig=sig;
  sec.innerHTML=`<div class="bgs-h"><h3 class="bgs-t">${pxi('noteOn')} BGM</h3>${L.length>5?`<button type="button" class="bgs-more" data-bgmore>${BGS_MORE?'접기':'더보기'} <span aria-hidden="true">${BGS_MORE?'‹':'›'}</span></button>`:''}</div>
  <ul class="bgs-l">${show.map(([[k,t],i])=>{const on=BPV.k===k;return `<li class="${on?'on':''}"><span class="bgs-th" style="background:${BGS_TILE[i%BGS_TILE.length]}">${pxi(on?'noteOn':'noteOn')}</span>
    <div class="bgs-i"><span class="bgs-n">${esc(t)}</span><button type="button" class="bgs-pv${on?' on':''}" data-bgpv="${i}">${on?'■ 멈춤':'▶ 미리듣기'}</button></div>
    <span class="bgs-pr">${coImg()}<b>${BG_PRICE.toLocaleString("ko-KR")}</b></span><button type="button" class="bgs-buy" data-bgbuy="${i}">구매하기</button></li>`}).join('')}</ul>`};
function shopCatPaint(){const sh=$('#cfShop');if(!sh)return;let row=$('#shopCat');
  if(!row){sh.insertAdjacentHTML('afterbegin',`<div id="shopCat" class="shop-cat" role="tablist" aria-label="상점 종류">${[['bgm','noteOn','BGM'],['char','tChar','캐릭터'],['room','house','미니룸'],['mine','bag','내 것']].map(([k,ic,l])=>`<button type="button" role="tab" data-shopcat="${k}">${pxi(ic)}<span>${l}</span></button>`).join('')}</div>`);row=$('#shopCat')}
  row.querySelectorAll('[data-shopcat]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.shopcat===SHOP_CAT)));
  const g=$('#galSec'),b=$('#bgShop');if(b)b.hidden=SHOP_CAT!=='bgm';if(g){g.hidden=SHOP_CAT==='bgm';g.classList.add('shop-gal')}
  if(SHOP_CAT!=='bgm'&&typeof GAL_K!=='undefined'&&GAL_K!==SHOP_CAT){GAL_K=SHOP_CAT;try{galRender()}catch(e){}}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-shopcat]');if(!t)return;e.preventDefault();SHOP_CAT=t.dataset.shopcat;try{playSfx('select')}catch(x){}shopCatPaint();bgShopPaint()},true);
{const _stC=shopTab;shopTab=function(){const r=_stC.apply(this,arguments);try{shopCatPaint();bgShopPaint()}catch(e){}return r}}
try{shopCatPaint();bgShopPaint()}catch(e){}

/* 미션 */
let MIS_T='day';
const CF_IC={att:'cal',stk:'camera',ing:'fridge',gb:'chat',bgm:'noteOn',w3:'cal',wr:'scroll'};
const CF_TILE={att:'#fff1e6',stk:'#e9eefc',ing:'#e6f4ea',gb:'#fdebf1',bgm:'#ece9fb',w3:'#fff3dc',wr:'#e3f3f6'};
cfRow=function(m,week){const [a,b]=m.prog(),got=cfGot(m,week),done=a>=b,p=Math.max(0,Math.min(100,Math.round(a/b*100)));
  const btn=got?'<button type="button" class="cf2-b is-got" disabled>완료</button>':done?`<button type="button" class="cf2-b is-ok" data-cfget="${m.id}">보상 받기</button>`:`<button type="button" class="cf2-b"${m.go?` data-cfgo="${m.id}"`:''}>진행 중</button>`;
  return `<li class="cf2${got?' is-got':done?' is-done':''}"><span class="cf2-ic" style="background:${CF_TILE[m.id]||'#f3f3f3'}">${pxi(CF_IC[m.id]||'spark')}</span>
    <div class="cf2-c"><b class="cf2-t">${esc(m.t)}</b><span class="cf2-s">${esc(m.tag)}</span>
      <div class="cf2-pr"><span class="cf2-amt">${coImg()}+${Number(m.amt).toLocaleString('ko-KR')}</span><span class="cf2-bar"><i style="width:${p}%"></i></span><span class="cf2-n">${a} / ${b}</span></div></div>${btn}</li>`};
function cfMd(s){const d=new Date(s+'T12:00:00');return `${d.getMonth()+1}.${d.getDate()} (${'일월화수목금토'[d.getDay()]})`}
cfPaint=function(){const pg=$('#cfMis');if(!pg||(typeof TAB!=='undefined'&&TAB!=='coin'&&pg.dataset.ok))return;pg.dataset.ok='1';
  const n=CF_DAILY.filter(m=>cfGot(m)).length,pct=Math.round(n/5*100);const w0=cfWeek(),we=new Date(w0+'T12:00:00');we.setDate(we.getDate()+6);
  pg.innerHTML=`<div class="cf2-tabs" role="tablist"><button type="button" role="tab" data-mist="day" aria-selected="${MIS_T==='day'}">오늘의 미션</button><button type="button" role="tab" data-mist="week" aria-selected="${MIS_T==='week'}">주간 미션</button></div>
  ${MIS_T==='day'?`<div class="cf2-bonus"><div class="cf2-bh"><b>오늘 ${n} / 5</b><span>모두 완료 ${coImg()}+50,000</span></div><span class="cf2-bar big"><i style="width:${pct}%"></i></span></div>
    <ul class="cf2-l">${CF_DAILY.map(m=>cfRow(m)).join('')}</ul>`
  :`<div class="cf2-sh"><b>${pxi('spark')} 주간 미션</b><span>${cfMd(w0)} ~ ${cfMd(ymd(we))}</span></div><ul class="cf2-l">${CF_WEEK.map(m=>cfRow(m,true)).join('')}</ul>`}
  <details class="cf-logd"><summary>내 코인 내역</summary><ul class="cf-log">${(CO&&CO.log||[]).slice(0,30).map(([t,a,l])=>`<li><span>${esc(String(l||'').slice(0,24))}</span><b class="${a<0?'neg':''}">${a>0?'+':''}${a}</b></li>`).join('')||'<li class="t-caption">아직 내역이 없어요</li>'}</ul></details>`};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-mist]');if(!t)return;e.preventDefault();MIS_T=t.dataset.mist;try{playSfx('select')}catch(x){}const m=$('#cfMis');if(m){m.dataset.ok='';cfPaint()}},true);
(function(){const st=document.createElement('style');st.textContent=`
#shopCat{display:flex;gap:4px;padding:4px;margin:0 0 12px;border:1px solid #EAEAEA;border-radius:999px;background:#fff;overflow-x:auto;scrollbar-width:none}
#shopCat::-webkit-scrollbar{display:none}
#shopCat button{flex:1 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:0!important;padding:7px 10px!important;border:0!important;border-radius:999px!important;background:none!important;box-shadow:none!important;font-size:12px!important;color:#333!important;white-space:nowrap}
#shopCat button .pxi{width:15px;height:15px}
#shopCat button[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
#bgShop{border:1px solid #EAEAEA!important;border-radius:16px!important;padding:12px 12px 4px!important}
#bgShop .bgs-h{display:flex;align-items:center;justify-content:space-between;margin:0 0 4px}
#bgShop .bgs-t{margin:0!important;font-size:14px}
#bgShop .bgs-more{margin:0!important;padding:4px 10px!important;border:1px solid #E3E3E3!important;border-radius:999px!important;background:#fff!important;font-size:11px!important;color:#444!important}
#bgShop .bgs-l{gap:0!important}
#bgShop li{gap:10px!important;padding:10px 0!important;border-radius:0!important;border-bottom:1px solid #F0F0F0}
#bgShop li:last-child{border-bottom:0}
#bgShop li.on{background:none!important}
#bgShop .bgs-th{flex:none;width:50px;height:50px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center}
#bgShop .bgs-th .pxi{width:22px;height:22px}
#bgShop .bgs-i{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:5px}
#bgShop .bgs-n{font-size:12.5px!important;line-height:1.3;white-space:normal!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;width:100%}
#bgShop .bgs-pv{width:auto!important;height:auto!important;padding:3px 9px!important;border-radius:999px!important;background:#f3f3f3!important;font-size:10.5px!important;color:#333!important}
#bgShop .bgs-pv.on{background:var(--accent-point)!important}
#bgShop .bgs-pr{flex:none;display:inline-flex;align-items:center;gap:3px;font-size:12.5px}
#bgShop .bgs-pr img{width:12px;height:14px}
#bgShop .bgs-buy{padding:7px 11px!important;border:0!important;border-radius:999px!important;background:var(--accent-point)!important;color:var(--on-accent)!important;font-size:11.5px!important;font-weight:700}
#galSec.shop-gal .gal-head,#galSec.shop-gal>p.t-caption:not(.gal-tip),#galSec.shop-gal .gal-tabs [data-galk]{display:none!important}
#galSec.shop-gal .gal-tabs{justify-content:flex-end}
#cfMis .cf2-tabs{display:flex;gap:4px;padding:4px;margin:0 0 12px;border:1px solid #EAEAEA;border-radius:999px;background:#fff}
#cfMis .cf2-tabs button{flex:1;min-height:0!important;padding:8px 0!important;border:0!important;border-radius:999px!important;background:none!important;box-shadow:none!important;font-size:12.5px!important;color:#666!important}
#cfMis .cf2-tabs button[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
#cfMis .cf2-bonus{padding:10px 12px;margin:0 0 10px;border:1px solid #EAEAEA;border-radius:14px;background:#fff}
#cfMis .cf2-bh{display:flex;justify-content:space-between;align-items:center;margin:0 0 6px;font-size:12px}#cfMis .cf2-bh span{display:inline-flex;align-items:center;gap:3px;color:#777;font-size:11px}#cfMis .cf2-bh img{width:10px;height:12px}
#cfMis .cf2-bar{flex:1;height:7px;border-radius:999px;background:#EDEDED;overflow:hidden;display:block}
#cfMis .cf2-bar>i{display:block;height:100%;border-radius:999px;background:var(--accent-point)}
#cfMis .cf2-l{list-style:none;margin:0;padding:0;display:grid;gap:10px}
#cfMis .cf2{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #EAEAEA;border-radius:16px;background:#fff}
#cfMis .cf2.is-done{background:color-mix(in srgb,var(--accent-point) 14%,#fff);border-color:color-mix(in srgb,var(--accent-point) 45%,#fff)}
#cfMis .cf2-ic{flex:none;width:48px;height:48px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center}
#cfMis .cf2-ic .pxi{width:24px;height:24px}
#cfMis .cf2-c{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
#cfMis .cf2-t{font-size:12.5px;line-height:1.35}
#cfMis .cf2-s{font-size:10.5px;color:#999}
#cfMis .cf2-pr{display:flex;align-items:center;gap:7px;margin-top:3px}
#cfMis .cf2-amt{flex:none;display:inline-flex;align-items:center;gap:3px;font-size:11.5px;font-weight:700}#cfMis .cf2-amt img{width:11px;height:13px}
#cfMis .cf2-n{flex:none;font-size:10.5px;color:#777}
#cfMis .cf2-b{flex:none;min-height:0!important;padding:8px 12px!important;border:0!important;border-radius:999px!important;background:#EFEFEF!important;box-shadow:none!important;font-size:11.5px!important;font-weight:600;color:#444!important;white-space:nowrap}
#cfMis .cf2-b.is-ok{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
#cfMis .cf2-b.is-got{opacity:.55}
#cfMis .cf2-sh{display:flex;justify-content:space-between;align-items:center;margin:2px 2px 10px;font-size:13px}#cfMis .cf2-sh b{display:inline-flex;align-items:center;gap:5px}#cfMis .cf2-sh .pxi{width:15px;height:15px}#cfMis .cf2-sh span{font-size:11px;color:#888}
#cfMis .cf-logd{margin-top:14px}`;document.head.appendChild(st)})();

/* ── v313 상점 · 미션 버튼 전체적으로 작게 ── */
(function(){const st=document.createElement('style');st.textContent=`
#pgCoin .shop-tabs{padding:2px!important;border-radius:10px!important;margin:0 0 10px!important}
#pgCoin .shop-tabs .chip{padding:5px 0!important;border-radius:8px!important;font-size:11.5px!important}
#shopCat{padding:3px!important;gap:2px!important;margin:0 0 10px!important}
#shopCat button{padding:4px 9px!important;font-size:11px!important;flex:0 0 auto!important;gap:3px!important}
#shopCat button .pxi{width:12px!important;height:12px!important}
#bgShop{padding:10px 10px 2px!important;border-radius:14px!important}
#bgShop .bgs-t{font-size:12.5px!important}
#bgShop .bgs-more{padding:2px 8px!important;font-size:10px!important}
#bgShop li{gap:8px!important;padding:8px 0!important}
#bgShop .bgs-th{width:38px!important;height:38px!important;border-radius:8px!important}
#bgShop .bgs-th .pxi{width:17px!important;height:17px!important}
#bgShop .bgs-i{gap:3px!important}
#bgShop .bgs-n{font-size:11.5px!important}
#bgShop .bgs-pv{padding:2px 7px!important;font-size:9.5px!important}
#bgShop .bgs-pr{font-size:11px!important;gap:2px!important}
#bgShop .bgs-pr img{width:10px!important;height:12px!important}
#bgShop .bgs-buy{padding:5px 9px!important;font-size:10.5px!important}
#cfMis .cf2-tabs{padding:3px!important;gap:2px!important;margin:0 0 10px!important}
#cfMis .cf2-tabs button{padding:5px 0!important;font-size:11px!important}
#cfMis .cf2{gap:10px!important;padding:10px!important;border-radius:14px!important}
#cfMis .cf2-ic{width:38px!important;height:38px!important;border-radius:10px!important}
#cfMis .cf2-ic .pxi{width:19px!important;height:19px!important}
#cfMis .cf2-t{font-size:11.5px!important}
#cfMis .cf2-b{padding:5px 9px!important;font-size:10.5px!important}`;document.head.appendChild(st)})();

/* ── v314 파티 홈피 BGM 같이 쓰기: 파티원 한 명이 홈피 BGM(재생 목록 포함)을 바꾸면
   파티 문서 rbgm 칸에 올라가고 → 다른 파티원 앱이 받아서 자기 홈피 BGM도 똑같이 바꾸고 방 문서에도 올려요
   → 어느 파티원 홈피에 놀러 가도 같은 BGM이 나와요 (그 파티원 앱이 한 번 열려서 받아야 방 문서가 바뀌어요)
   · 처음 받을 때는 파티 쪽 값이 이겨요 · 파티에 값이 없으면 내 값을 올려요 ── */
let RBS_LAST=null,RBS_SEEN=null,RBS_INIT=false;
function rbEnc(){const L=plGet();if(L.length>1){const f=L[0];if(f.length>=150)return f;const n=Math.floor((160-f.length-1)/4);return f+'\n'+L.slice(1,1+n).map(plHash).join('')}
  if(L.length===1)return L[0];const r=ls('fridge-chef-roombgm');return typeof r==='string'&&BGM_FILES[r]?r:''}
function rbsApply(v,by){const list=rbPlOf(v);if(!list.length)return;try{localStorage.setItem(PL_K,JSON.stringify(list.length>1?list:[]))}catch(e){}
  const oldHome=ls('fridge-chef-roombgm');ls('fridge-chef-roombgm',list[0]);try{const s=$('#rbSel');if(s)s.value=list[0]}catch(e){}
  RBS_LAST=rbEnc();try{rbFoot()}catch(e){}try{bgmUI()}catch(e){}try{pubSig='';publishMyRoom()}catch(e){}
  /* 내 홈피에서 예전 홈피 BGM을 듣던 중이면 새 곡으로 */
  try{if(!(typeof VISIT!=='undefined'&&VISIT)&&BGM.a&&!BGM.a.paused&&BGM.sel===oldHome&&oldHome!==list[0]){BG_SKIP=true;try{bgmPick(list[0])}finally{BG_SKIP=false}}}catch(e){}
  if(by&&by!==(typeof BE==='object'&&BE&&BE.uid)){const nm=PARTY&&PARTY.names&&PARTY.names[by];toast(`🎵 ${nm||'파티원'}님이 홈피 BGM을 바꿨어요 · ${bgmTitle(list[0])}`)}}
async function rbsPush(v){try{const be=await backend();if(!be||!be.setFields||!PARTY.id)return;await be.setFields(PARTY.id,[[['rbgm'],v],[['rbgmBy'],be.uid||'']]);RBS_LAST=v;RBS_SEEN=v}catch(e){}}
{const _arB=applyRemote0;applyRemote0=function(d){const r=_arB.apply(this,arguments);try{if(!PARTY.id||(typeof VISIT!=='undefined'&&VISIT))return r;const v=d&&typeof d.rbgm==='string'?d.rbgm:'';
    if(!RBS_INIT){RBS_INIT=true;RBS_SEEN=v;if(v){if(v!==rbEnc())rbsApply(v,null);else RBS_LAST=v}else{const mine=rbEnc();if(mine)rbsPush(mine)}return r}
    if(v&&v!==RBS_SEEN){RBS_SEEN=v;if(v!==rbEnc())rbsApply(v,d.rbgmBy);else RBS_LAST=v}}catch(e){}return r}}
/* 내가 바꾼 건 3초마다 살펴서 파티에 올려요 */
setInterval(()=>{try{if(!PARTY.id||!RBS_INIT||(typeof VISIT!=='undefined'&&VISIT))return;const v=rbEnc();if(v&&v!==RBS_LAST)rbsPush(v)}catch(e){}},3000);

/* ── v324 미션 보상 천 원 단위 (예: +10 → +10,000) · 다른 가격과 가진 코인은 그대로 ── */
[...CF_DAILY,...CF_WEEK].forEach(m=>{if(m.amt<1000)m.amt*=1000});
{const _cpN=coPaint;coPaint=function(){const r=_cpN.apply(this,arguments);try{document.querySelectorAll('.co-chip b').forEach(b=>b.textContent=Number(CO.b||0).toLocaleString('ko-KR'))}catch(e){}return r}}
try{coPaint()}catch(e){}

/* ── v328 ① 상점 메뉴 이름 → 「파밍」 ── */
(function(){const h=document.querySelector('#pgCoin .shop-t');if(h)h.innerHTML=`${pxi('tShop')} 파밍`;
  const tb=document.querySelector('#tabbar [data-go=coin]');if(tb){tb.setAttribute('aria-label','파밍');const l=tb.querySelector('.tl');if(l)l.textContent='파밍'}})();

/* ── v328 ② 고양이도 프롬프트로 만들기 (캐릭터 · 미니룸처럼: 특징 적기 → 프롬프트 복사 → ChatGPT → 이미지 올리기) · 「내 고양이」 칸은 무료 ── */
const CAT_PROMPT=`너는 메이플스토리(MapleStory) 펫 스타일의 픽셀 아트 디자이너야. 아래 특징을 가진 펫(동물) 한 마리를 도트 스프라이트로 그려 줘.

- 정면을 보고 얌전히 앉아 있는 전신, 둥글고 귀여운 비율 (어떤 동물이든 좋아요)
- 메이플스토리 펫처럼 깔끔한 외곽선과 부드러운 셰이딩, 도트(픽셀) 질감 유지
- 정사각형 512×512, 펫이 가운데에 꽉 차게
- 배경은 완전히 투명한 PNG (바닥 · 그림자 · 글자 · 테두리 없음)
- 결과는 이미지 1장만

[펫 특징]
[여기에 원하는 특징 입력]`;
const catPromptFilled=()=>{const f=(($('#catFeat')||{}).value||'').trim();return CAT_PROMPT.replace('[여기에 원하는 특징 입력]',f||'동물 종류와 털 색은 자유롭게, 귀엽게')};
{const _cco=coCatOwn;coCatOwn=function(k){return k==='custom'||_cco(k)}}
(function(){const cs=$('#catSet');if(!cs||$('#catPr'))return;const g=cs.querySelector('.cat-grid');
  (g||cs).insertAdjacentHTML('afterend',`<details class="cat-pr dc-mini" id="catPr"><summary>${pxi('spark')} 펫 만들기</summary>
    <label class="dc-feat"><input type="text" id="catFeat" maxlength="80" placeholder="예: 하얀 말티즈 · 햄스터 · 빨간 리본 앵무새" aria-label="펫 특징"></label>
    <div class="dc-row"><button type="button" class="dc-b is-main" id="catPCopy">프롬프트 복사</button><a class="dc-b" id="catPGpt" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT 열기 ↗</a><button type="button" class="dc-b" id="catPUp">이미지 올리기</button></div></details>`)})();
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('#catPCopy,#catPGpt,#catPUp');if(!t)return;
  if(typeof VISIT!=='undefined'&&VISIT){e.preventDefault();toast('친구 방에서는 펫을 바꿀 수 없어요');return}
  if(t.id==='catPUp'){e.preventDefault();const f=$('#catFile');f&&f.click();return}
  const ok=await copyText(catPromptFilled());try{playSfx('copy')}catch(x){}
  if(t.id==='catPCopy'){e.preventDefault();toast(ok?'프롬프트를 복사했어요. ChatGPT에 붙여넣어 주세요!':'복사가 막혀 있어요');t.textContent=ok?'복사됨 ✓':'프롬프트 복사';setTimeout(()=>t.textContent='프롬프트 복사',1800)}
  else toast('프롬프트를 복사하고 ChatGPT를 열어요')},true);
try{coCatPaint()}catch(e){}

/* ── v328 ③ 꾸미기 패널 맨 위 「내 보관함」: 내가 산 캐릭터 · 미니룸 · 펫(고양이) → 누르면 바로 써요 ── */
let INV_T='char';
function invItems(){const own=(typeof CO==='object'&&CO.own&&CO.own.gal)||{};const G=typeof GAL!=='undefined'?GAL:[];
  return {char:G.filter(g=>g&&own[g.id]&&(g.kind==='char'||!g.kind)),room:G.filter(g=>g&&own[g.id]&&g.kind==='room'),
    pet:[...CAT_BREEDS.filter(([k])=>coCatOwn(k)).map(([k,n])=>({k,n,img:`img/cats/${k}-sit.png`})),...(catCfg().custom?[{k:'custom',n:'내 펫',img:catCfg().custom}]:[])]}}
function invPaint(){const b=$('#dcInv .dc-body');if(!b)return;const I=invItems(),L=I[INV_T]||[];const cur=catCfg().breed;
  b.innerHTML=`<div class="inv-tabs" role="tablist">${[['char','캐릭터'],['room','미니룸'],['pet','펫']].map(([k,l])=>`<button type="button" role="tab" data-invt="${k}" aria-selected="${INV_T===k}">${l} ${I[k].length}</button>`).join('')}</div>
    <div class="inv-grid">${L.map(x=>INV_T==='pet'?`<button type="button" class="inv-it${x.k===cur?' on':''}" data-invpet="${esc(x.k)}"><img src="${esc(x.img)}" alt=""><span>${esc(x.n)}</span></button>`
      :`<button type="button" class="inv-it" data-invgal="${esc(x.id)}"><img src="${esc(x.img)}" alt="" loading="lazy"><span>${esc(String(x.nick||'익명').slice(0,8))}</span></button>`).join('')||`<p class="inv-none">${INV_T==='pet'?'고양이가 없어요':'아직 산 게 없어요 · 파밍 › 자유시장에서 살 수 있어요'}</p>`}</div>`}
(function(){const pane=$('#pDeco');if(!pane||$('#dcInv'))return;
  pane.insertAdjacentHTML('afterbegin',`<details class="mh-char dc-sec" id="dcInv"><summary><span class="mh-char-ava dc-ico" aria-hidden="true">${pxi('bag')}</span><span class="mh-char-t"><b class="t-title">내 보관함</b><span class="t-caption">산 캐릭터 · 미니룸 · 펫</span></span></summary><div class="dc-body"></div></details>`);
  pane.addEventListener('toggle',e=>{if(e.target.id==='dcInv'&&e.target.open){try{typeof galStart==='function'&&galStart()}catch(x){}invPaint()}},true)})();
{const _grV=galRender;galRender=function(){const r=_grV.apply(this,arguments);try{const d=$('#dcInv');if(d&&d.open)invPaint()}catch(e){}return r}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-invt],[data-invgal],[data-invpet]');if(!t)return;e.preventDefault();
  if(t.dataset.invt){INV_T=t.dataset.invt;try{playSfx('tap')}catch(x){}invPaint();return}
  if(typeof VISIT!=='undefined'&&VISIT){toast('내 홈피로 돌아와서 써 주세요');return}
  if(t.dataset.invpet){const b=document.querySelector(`#catSet [data-cat="${t.dataset.invpet}"]`);if(b){b.hidden=false;b.click()}setTimeout(invPaint,120);return}
  const g=(typeof GAL!=='undefined'?GAL:[]).find(x=>x.id===t.dataset.invgal);if(!g)return;
  if(g.kind==='room'){try{coUseRoom(g)}catch(x){}}else{t.dataset.gal=g.id;try{galApply(t)}finally{delete t.dataset.gal}}try{playSfx('success')}catch(x){}},true);

/* ── v328 ④ 프롬프트로 만드는 칸(캐릭터 · 고양이 · 미니룸) 작게 ── */
(function(){const st=document.createElement('style');st.textContent=`
#dcChar .steps3{gap:8px!important}
#dcChar .steps3>li.card{padding:10px!important;border-radius:14px!important}
#dcChar .steps3 .stepno{width:20px!important;height:20px!important;font-size:10px!important}
#dcChar .steps3 .t-title,#dcRoom .t-title{font-size:12px!important}
#dcChar .steps3 .t-caption,#dcRoom .t-caption,#dcCat .t-caption{font-size:10.5px!important;line-height:1.45!important}
#dcChar .btn,#dcRoom .btn{min-height:0!important;padding:6px 12px!important;font-size:11px!important;border-radius:10px!important}
#dcChar .btn--text,#dcRoom .btn--text,#dcCat .btn--text{font-size:11px!important}
#dcChar .prompt,#dcRoom .prompt{font-size:10px!important;max-height:90px;overflow:auto}
#dcChar .char-feat input,#dcRoom input[type=text]{min-height:0!important;padding:6px 10px!important}
#dcChar .hero-char{padding:10px!important}
.dc-mini{margin:8px 0;padding:8px 10px;border:1px solid #EEE;border-radius:12px;background:#fff}
.dc-mini summary{display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;cursor:pointer;list-style:none}.dc-mini summary::-webkit-details-marker{display:none}
.dc-mini summary .pxi{width:13px;height:13px}
.dc-feat{display:block;margin:8px 0 6px}
.dc-feat input{width:100%;min-height:0!important;padding:6px 10px!important;border:1px solid #E3E3E3!important;border-radius:9px!important;font-size:16px!important;transform:scale(.8);transform-origin:left center;width:125%!important;margin-right:-25%}
.dc-row{display:flex;flex-wrap:wrap;gap:5px}
.dc-b{display:inline-flex;align-items:center;min-height:0!important;padding:5px 10px!important;border:0!important;border-radius:999px!important;background:#f1f1f1!important;box-shadow:none!important;font-size:10.5px!important;color:#333!important;text-decoration:none!important}
.dc-b.is-main{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
.inv-tabs{display:flex;gap:4px;margin:0 0 8px}
.inv-tabs button{flex:1;min-height:0!important;padding:5px 0!important;border:0!important;border-radius:999px!important;background:#f1f1f1!important;box-shadow:none!important;font-size:11px!important;color:#555!important}
.inv-tabs button[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
.inv-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.inv-it{display:flex;flex-direction:column;align-items:center;gap:3px;min-height:0!important;padding:8px 4px!important;border:1px solid #EEE!important;border-radius:14px!important;background:#fafafa!important;box-shadow:none!important;font-size:10.5px!important;color:#333!important}
.inv-it img{width:100%;height:56px;object-fit:contain}
.inv-it.on{border-color:var(--accent-point)!important;background:color-mix(in srgb,var(--accent-point) 14%,#fff)!important}
.inv-none{grid-column:1/-1;text-align:center;font-size:11px;color:#999;margin:10px 0}`;document.head.appendChild(st)})();
/* v329 파밍 화면: 제목(아이콘·글자) 없애고 코인 칩만 오른쪽, 위쪽 간격 넓게 */
{const st=document.createElement('style');st.textContent=`#pgCoin .shop-t{display:none!important}#pgCoin .shop-head{justify-content:flex-end!important;margin-top:18px!important;margin-bottom:10px!important}`;document.head.appendChild(st)}
/* v330 내 보관함: 화살표 없애고 산 것들 더 작게 (한 줄 5개) */
{const st=document.createElement('style');st.textContent=`#dcInv .mh-char-ar,#dcInv summary::after{display:none!important}#dcInv summary{list-style:none}#dcInv summary::-webkit-details-marker{display:none}
#dcInv .inv-tabs{gap:3px;margin:0 0 6px}#dcInv .inv-tabs button{padding:3px 0!important;font-size:10px!important}
#dcInv .inv-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
#dcInv .inv-it{gap:1px;padding:4px 2px!important;border-radius:10px!important}#dcInv .inv-it img{height:34px}
#dcInv .inv-it span{font-size:9px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`;document.head.appendChild(st)}
/* ── v336 「내 보관함」 메뉴 없애고, 산 것들은 각 칸(캐릭터 · 미니룸 · 고양이) 맨 위에 인벤토리 칸으로 작게 ── */
(function(){const d=$('#dcInv');d&&d.remove()})();
function invBoxPaint(kind){const sec=$(kind==='room'?'#dcRoom':'#dcChar');const body=sec&&sec.querySelector('.dc-body');if(!body)return;
  let box=body.querySelector(':scope>.inv-box');if(!box){box=document.createElement('div');box.className='inv-box';body.prepend(box)}
  const L=invItems()[kind]||[];const cur=kind==='room'?ls('fridge-chef-room'):(typeof MYAVA==='object'&&MYAVA&&MYAVA.img);
  box.innerHTML=`<p class="inv-h">산 ${kind==='room'?'미니룸':'캐릭터'} <em>${L.length}</em></p><div class="inv-slots">${L.map(x=>`<button type="button" class="inv-slot${x.img===cur?' on':''}" data-invgal="${esc(x.id)}" aria-label="${esc(String(x.nick||'익명').slice(0,8))}님의 ${kind==='room'?'미니룸':'캐릭터'} 쓰기"><img src="${esc(x.img)}" alt="" loading="lazy"></button>`).join('')}${Array.from({length:Math.max(0,6-L.length)},()=>'<span class="inv-slot is-blank" aria-hidden="true"></span>').join('')}</div>`}
function invBoxAll(){['char','room'].forEach(k=>{const sec=$(k==='room'?'#dcRoom':'#dcChar');if(sec&&sec.open)invBoxPaint(k)})}
$('#pDeco')&&$('#pDeco').addEventListener('toggle',e=>{if((e.target.id==='dcChar'||e.target.id==='dcRoom')&&e.target.open){try{typeof galStart==='function'&&galStart()}catch(x){}invBoxPaint(e.target.id==='dcRoom'?'room':'char')}},true);
{const _grB=galRender;galRender=function(){const r=_grB.apply(this,arguments);try{invBoxAll()}catch(e){}return r}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.inv-slot[data-invgal]'))setTimeout(invBoxAll,150)});
{const st=document.createElement('style');st.textContent=`
.inv-box{margin:0 0 12px}
.inv-h{margin:0 0 6px;font-size:11px;font-weight:700}.inv-h em{font-style:normal;font-weight:400;color:#aaa;margin-left:2px}
.inv-slots{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
.inv-slot{aspect-ratio:1;min-height:0!important;padding:3px!important;border:1px solid #ECECEC!important;border-radius:8px!important;background:#F6F6F6!important;box-shadow:inset 0 -2px 0 rgba(0,0,0,.04)!important;display:flex;align-items:center;justify-content:center;overflow:hidden}
.inv-slot img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
.inv-slot.is-blank{background:#FAFAFA!important;border-style:dashed!important;border-color:#EEE!important;box-shadow:none!important}
.inv-slot.on{border-color:var(--accent-point)!important;background:color-mix(in srgb,var(--accent-point) 16%,#fff)!important}
/* 고양이: 가진 고양이 칸도 같은 인벤토리 칸으로 */
#catSet .cat-grid{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:4px!important}
#catSet .cat-grid>button{aspect-ratio:1;min-height:0!important;padding:3px!important;border:1px solid #ECECEC!important;border-radius:8px!important;background:#F6F6F6!important;box-shadow:inset 0 -2px 0 rgba(0,0,0,.04)!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:0!important;overflow:hidden}
#catSet .cat-grid>button img{width:100%!important;height:100%!important;object-fit:contain}
#catSet .cat-grid>button>span:not(.cat-up){display:none!important}
#catSet .cat-grid>button .cat-up{width:100%!important;height:100%!important;font-size:14px!important;display:flex;align-items:center;justify-content:center;border:0!important;background:none!important}
#catSet .cat-grid>button .cat-up img{width:100%!important;height:100%!important}
#catSet .cat-grid>button[aria-checked=true]{border-color:var(--accent-point)!important;background:color-mix(in srgb,var(--accent-point) 16%,#fff)!important}`;document.head.appendChild(st)}
document.querySelectorAll('#catSet .cat-grid>button').forEach(b=>{const t=b.textContent.replace('＋','').trim();t&&b.setAttribute('aria-label',t)});
/* ── v336 캐릭터 · 미니룸 만들기도 고양이처럼: 「프롬프트로 … 만들기」 한 줄을 누르면 작은 단계가 펼쳐져요 ── */
(function(){
  const pc=$('#pgChar'),ol=pc&&pc.querySelector('ol.steps3');
  if(ol&&!$('#charPr')){const d=document.createElement('details');d.className='dc-mini dc-proc';d.id='charPr';d.innerHTML=`<summary>${pxi('spark')} 프롬프트로 내 캐릭터 만들기</summary>`;ol.before(d);d.appendChild(ol)}
  const dc=document.querySelector('#dcRoom .mh-deco'),feat=dc&&dc.querySelector('.mh-feat');
  if(feat&&!$('#roomPr')){const d=document.createElement('details');d.className='dc-mini dc-proc';d.id='roomPr';d.innerHTML=`<summary>${pxi('spark')} 프롬프트로 내 미니룸 만들기</summary>`;feat.before(d);
    const rf=$('#roomFile'),pick=$('#roomPick');const stop=pick?pick.closest('.row'):null;let n=feat;const move=[];while(n){move.push(n);if(n===stop)break;n=n.nextElementSibling}move.forEach(x=>d.appendChild(x))}
  const st=document.createElement('style');st.textContent=`
#pgChar .phead,#decoNote{display:none!important}
.dc-proc{margin:10px 0!important}
.dc-proc[open] summary{margin-bottom:8px}
/* 캐릭터: 단계 3칸을 작은 줄로 */
#charPr ol.steps3{list-style:none;margin:0!important;padding:0!important;display:flex!important;flex-direction:column;gap:8px!important}
#charPr ol.steps3>li{display:flex!important;align-items:flex-start;gap:8px!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}
#charPr .stepno{flex:none;width:16px!important;height:16px!important;min-width:0!important;border-radius:5px!important;background:#F1F1F1!important;color:#777!important;font-size:9.5px!important;display:flex!important;align-items:center;justify-content:center;margin:1px 0 0!important}
#charPr ol.steps3>li>div{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:5px}
#charPr .t-title{flex-basis:100%;font-size:11px!important;margin:0!important}
#charPr .t-caption,#charPr pre.prompt,#charPr .char-feat>span{display:none!important}
#charPr .char-feat{flex-basis:100%;margin:0!important}
#charPr .char-feat input{width:100%;min-height:0!important;height:30px!important;padding:0 8px!important;border:1px solid #E6E6E6!important;border-radius:8px!important;background:#fff!important;font-size:16px!important}
#charPr .row{display:flex;flex-wrap:wrap;gap:5px;margin:0!important}
#charPr .btn,#roomPr .btn{min-height:0!important;padding:5px 10px!important;border:0!important;border-radius:999px!important;background:#F1F1F1!important;box-shadow:none!important;font-size:10.5px!important;color:#444!important;white-space:nowrap}
#charPr .btn--primary,#roomPr .btn--primary{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
#charPr .btn--text,#roomPr .btn--text{padding:3px 2px!important;background:none!important;font-size:10px!important;color:#999!important;text-decoration:underline}
#charPr .char-prev{flex-basis:100%}
/* 미니룸: 특징 4칸은 2×2 작은 칸 · 미리보기 프롬프트/구도 설명 숨김 */
#roomPr .mh-feat{display:grid!important;grid-template-columns:1fr 1fr;gap:5px!important;margin:0 0 6px!important}
#roomPr .mh-feat label{display:block;margin:0!important;overflow:hidden}
#roomPr .mh-feat .t-caption{display:block;font-size:9.5px!important;color:#999;margin:0 0 2px!important}
#roomPr .mh-feat input{width:100%!important;min-height:0!important;height:30px!important;padding:0 8px!important;border:1px solid #E6E6E6!important;border-radius:8px!important;background:#fff!important;font-size:16px!important}
#roomPr .row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:0 0 6px!important}
#roomPr .row>.t-caption,#roomPr .mh-prompt{display:none!important}`;document.head.appendChild(st)})();
{const st=document.createElement('style');st.textContent=`#pDeco #charPr ol.steps3>li.card{padding:0!important;margin:0!important;min-height:0!important;border:0!important;background:none!important}
#pDeco #charPr ol.steps3{gap:10px!important}#pDeco #charPr ol.steps3>li.card{display:grid!important;grid-template-columns:16px minmax(0,1fr)!important;column-gap:8px!important;align-items:start!important}#pDeco #charPr .stepno{grid-column:1;grid-row:1;position:static!important}#pDeco #charPr ol.steps3>li>div{grid-column:2;grid-row:1}#pDeco #charPr ol.steps3>li>div>*{margin:0!important}#pDeco #charPr ol.steps3>li>div{gap:5px!important}
#pDeco #charPr .t-title{font-size:11px!important;line-height:16px!important}#pDeco #charPr .char-feat input{height:30px!important;margin:0!important}`;document.head.appendChild(st)}
/* v338 고양이 칸: 스티커 안내 · 파티 고양이 안내 · 「내 고양이 이미지 올리기」 글자 없애기 (올리기는 프롬프트 칸의 [이미지 올리기]) */
{const st=document.createElement('style');st.textContent=`#catSet #catNow,#catSet .co-catnote,#catSet .cat-rule,#catSet #catUp{display:none!important}`;document.head.appendChild(st)}
/* ── v339 내가 만든 캐릭터 · 미니룸도 보관함에 (기기 안에 최근 6개씩) · 누르면 쓰고, 가판대에서 팔 수 있어요 ── */
const MADE_K='fridge-chef-made',MADE_MAX=6;
function madeGet(){try{const o=JSON.parse(localStorage.getItem(MADE_K)||'{}');return {char:Array.isArray(o.char)?o.char:[],room:Array.isArray(o.room)?o.room:[]}}catch(e){return {char:[],room:[]}}}
function madeSet(o){for(let i=0;i<6;i++){try{localStorage.setItem(MADE_K,JSON.stringify(o));return true}catch(e){const k=o.room.length>=o.char.length?'room':'char';if(!o[k].length)return false;o[k].pop()}}return false}
function madeBought(img){try{const own=CO.own.gal||{};return (typeof GAL!=='undefined'?GAL:[]).some(g=>g&&own[g.id]&&g.img===img)}catch(e){return false}}
function madeAdd(kind,img){if(typeof img!=='string'||!/^data:image\//.test(img)||madeBought(img))return;const o=madeGet();const L=o[kind]||(o[kind]=[]);
  const i=L.findIndex(x=>x.img===img);if(i>=0)L.splice(i,1);L.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),img,ts:Date.now()});o[kind]=L.slice(0,MADE_MAX);madeSet(o)}
function madeDel(kind,id){const o=madeGet();o[kind]=(o[kind]||[]).filter(x=>x.id!==id);madeSet(o)}
window.madeGet=madeGet;window.madeAdd=madeAdd;window.madeDel=madeDel;
/* 새로 만들면 기록: 캐릭터 「내 캐릭터로 저장」 · 미니룸 「방 이미지 올리기」 */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#charSave'))setTimeout(()=>{try{madeAdd('char',MYAVA&&MYAVA.img);invBoxAll()}catch(x){}},0)});
if(typeof roomShrink==='function'){const _rsM=roomShrink;roomShrink=function(){return Promise.resolve(_rsM.apply(this,arguments)).then(d=>{try{madeAdd('room',d);setTimeout(invBoxAll,300)}catch(x){}return d})}}
/* 처음 한 번: 지금 쓰는 캐릭터 · 방이 직접 만든 거면 넣어 둬요 */
let MADE_SEED=false;function madeSeed(){if(MADE_SEED)return;MADE_SEED=true;try{if(localStorage.getItem(MADE_K))return;madeAdd('char',MYAVA&&MYAVA.img);madeAdd('room',ls('fridge-chef-room'))}catch(e){}}
function invBoxPaint(kind){const sec=$(kind==='room'?'#dcRoom':'#dcChar');const body=sec&&sec.querySelector('.dc-body');if(!body)return;madeSeed();
  let box=body.querySelector(':scope>.inv-box');if(!box){box=document.createElement('div');box.className='inv-box';body.prepend(box)}
  const M=madeGet()[kind]||[],L=invItems()[kind]||[];const cur=kind==='room'?(PARTY&&PARTY.id?PARTY.room:ls('fridge-chef-room')):(typeof MYAVA==='object'&&MYAVA&&MYAVA.img);const n=M.length+L.length;
  box.innerHTML=`<p class="inv-h">내 ${kind==='room'?'미니룸':'캐릭터'} 보관함 <em>${n}</em></p><div class="inv-slots">${M.map(x=>`<button type="button" class="inv-slot is-made${x.img===cur?' on':''}" data-invmade="${kind}|${esc(x.id)}" aria-label="내가 만든 ${kind==='room'?'미니룸':'캐릭터'} 쓰기"><img src="${esc(x.img)}" alt=""><i class="inv-tag">제작</i></button>`).join('')}${L.map(x=>`<button type="button" class="inv-slot${x.img===cur?' on':''}" data-invgal="${esc(x.id)}" aria-label="${esc(String(x.nick||'익명').slice(0,8))}님의 ${kind==='room'?'미니룸':'캐릭터'} 쓰기"><img src="${esc(x.img)}" alt="" loading="lazy"></button>`).join('')}${Array.from({length:Math.max(0,6-n)},()=>'<span class="inv-slot is-blank" aria-hidden="true"></span>').join('')}</div>`}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-invmade]');if(!t)return;e.preventDefault();if(typeof VISIT!=='undefined'&&VISIT){toast('내 홈피로 돌아와서 써 주세요');return}
  const [kind,id]=t.dataset.invmade.split('|');const x=(madeGet()[kind]||[]).find(m=>m.id===id);if(!x)return;
  if(kind==='room'){try{coUseRoom({img:x.img})}catch(z){}}else{const c=AVATAR.clean({img:x.img});if(!c||!c.img){toast('이 그림은 캐릭터로 쓸 수 없어요');return}try{localStorage.setItem('fridge-chef-avatar-prev',JSON.stringify(MYAVA))}catch(z){}MYAVA=c;saveAva();try{renderChar();renderParty()}catch(z){}toast('내 캐릭터로 바꿨어요')}
  try{playSfx('success')}catch(z){}setTimeout(invBoxAll,150)},true);
{const st=document.createElement('style');st.textContent=`.inv-slot{position:relative}.inv-slot .inv-tag{position:absolute;left:2px;top:2px;padding:0 3px;border-radius:4px;background:var(--accent-point);color:var(--on-accent);font-size:7.5px;font-style:normal;line-height:1.5}`;document.head.appendChild(st)}
/* ── v346 코인 그림을 모두 없애고 숫자 뒤에 「원」 (1코인 = 1원) ──
   coImg() 그림 바로 뒤가 숫자면 그 숫자에 「원」을 붙이고 그림은 지워요 · 숫자가 아니면 그림만 지워요 */
(function(){const NUM=/^(\s*[+\-−]?\d[\d,.]*)/;
  function fix(im){let n=im.nextSibling;while(n&&n.nodeType===3&&!n.textContent.trim())n=n.nextSibling;
    if(n){if(n.nodeType===3){const m=n.textContent.match(NUM);if(m&&!/^\s*[+\-−]?\d[\d,.]*\s*원/.test(n.textContent)){const rest=n.textContent.slice(m[1].length);n.textContent=m[1];const w=document.createElement('span');w.className='co-wonx';w.textContent='원';n.after(w);if(rest)w.after(document.createTextNode(rest))}}
      else if(n.nodeType===1&&n.tagName!=='IMG'&&/^[+\-−]?\d[\d,.]*$/.test(n.textContent.trim()))n.classList.add('co-won')}
    im.remove()}
  function scan(root){if(!root||!root.querySelectorAll)return;if(root.matches&&root.matches('img.co-ic')){fix(root);return}root.querySelectorAll('img.co-ic').forEach(fix)}
  scan(document.body);
  new MutationObserver(ms=>{for(const m of ms)for(const a of m.addedNodes)if(a.nodeType===1)scan(a)}).observe(document.body,{childList:true,subtree:true});
  const st=document.createElement('style');st.textContent=`.co-won::after{content:"원"}img.co-ic{display:none!important}`;document.head.appendChild(st)})();
