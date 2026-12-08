/* ── 친구 미니룸 전용 「레시피 뽑기」 (v138 · 기본 모드 전용) ──
   · 내 미니홈피 정보(rooms/{코드})에 내 소셜 레시피(인스타·유튜브·블로그에서 가져온 것) 최근 12개를 soc 칸으로 같이 올려요.
     (shPack 형식 · 레시피 하나 4천 자 이하) → 놀러 온 친구가 뽑기로 가져갈 수 있어요.
     Firebase 규칙을 아직 안 올렸으면 soc 없이 올리고 한 번만 알려 줘요.
   · 친구 미니룸에 놀러 갔을 때만 오른쪽 탭에 「레시피 뽑기」가 생겨요(내 미니룸 · 부모님 모드에서는 안 보여요).
   · 뽑기 후보: 친구의 soc + 친구 게시물에 공유된 레시피. 같은 이름은 하나로.
   · 「내 레시피로 가져오기」: 같은 레시피(같은 id · 같은 원문+이름 · 같은 조리순서)가 이미 있으면 다시 넣지 않아요. */
const RD_MAX=12,RD_SOC_RE=/instagram\.com|instagr\.am|youtu|blog\.naver|tistory|brunch|10000recipe/i;
let RD_RULE=false,RD_SPIN=false,RD_PICK=null,RD_ROT=0;
const rdBig=()=>document.documentElement.dataset.ui==='big';
const rdVis=()=>typeof VISIT!=='undefined'&&!!VISIT;

/* ── 내 쪽: 소셜 레시피를 미니홈피 정보에 같이 올리기 ── */
function rdMySoc(){const out=[],seen=new Set();
  const pool=[...MY.filter(r=>r&&r.src&&RD_SOC_RE.test(r.src)),...(Array.isArray(IGR)?IGR:[])];
  for(const r of pool){const k=String(r.name||'').replace(/\s+/g,'');if(!k||seen.has(k)||!r.req||!r.req.length||!r.steps||!r.steps.length)continue;
    const lite={...r,steps:(r.steps||[]).filter(s=>!/^재료 준비:/.test(s)).slice(0,10).map(s=>String(s).slice(0,140)),tip:'',point:String(r.point||'').slice(0,40)};
    const s=shPack(lite);if(!s)continue;seen.add(k);out.push(s);if(out.length>=RD_MAX)break}
  return out}
{const _mrd=myRoomData;myRoomData=function(){const d=_mrd.apply(this,arguments);if(!RD_RULE)try{const s=rdMySoc();if(s.length)d.soc=s;
  /* v143: 몰래 맛보기용으로 내 냉장고 재료 이름(최대 40개)도 같이 올려요 */const g=[...st.ing].filter(x=>x&&!BASIC.includes(x)).map(x=>String(x).slice(0,20)).slice(0,40);if(g.length)d.ing=g}catch(e){}return d}}
async function rdWrapBE(){try{const be=await roomBE();if(!be||be.__rdWrap)return;const put=be.roomPut;
  be.roomPut=async(code,d)=>{if(!d||!(d.soc||d.ing))return put(code,d);const hasS=typeof STK_RULE!=='undefined',keep=hasS?STK_RULE:false;
    if(hasS)STK_RULE=true;/* soc 때문에 막힌 걸 스티커 규칙 안내로 착각하지 않게 */
    try{return await put(code,d)}catch(e){if(hasS)STK_RULE=keep;const o={...d};delete o.soc;delete o.ing;const r=await put(code,o);
      if(!RD_RULE&&/permission/i.test(String(e&&(e.code||e.message)||''))){RD_RULE=true;toast('친구가 내 레시피를 뽑아 가려면 Firebase 규칙을 새로 올려 주세요')}return r}
    finally{if(hasS)STK_RULE=keep}};be.__rdWrap=1}catch(e){}}
rdWrapBE();setTimeout(rdWrapBE,1500);
/* 내 레시피가 바뀌면 다시 올려요(올릴 내용이 같으면 publishMyRoom이 알아서 건너뛰어요) */
{const _rc=renderCats;renderCats=function(){const x=_rc.apply(this,arguments);try{if(!rdVis()&&typeof publishMyRoom==='function'){rdWrapBE();publishMyRoom()}}catch(e){}return x}}

/* ── 친구 쪽: 뽑기 후보 ── */
function rdPool(){const V=(typeof VROOM!=='undefined'&&VROOM)||{},L=[],seen=new Set();
  const add=(rc,kind)=>{const u=shUnpack({rc});if(!u||!u.r)return;const k=u.r.name.replace(/\s+/g,'');if(seen.has(k))return;seen.add(k);L.push({...u,rc,kind})};
  (Array.isArray(V.soc)?V.soc:[]).slice(0,RD_MAX).forEach(s=>typeof s==='string'&&add(s,'soc'));
  (Array.isArray(V.posts)?V.posts:[]).forEach(p=>p&&p.kind==='recipe'&&typeof p.rc==='string'&&add(p.rc,'post'));
  return L}
const rdSig=r=>(r.steps||[]).join('|').replace(/\s+/g,'').slice(0,300);
function rdHave(r){const nm=String(r.name||'').replace(/\s+/g,'');
  return MY.find(m=>m.id===r.id||(r.src&&m.src===r.src&&String(m.name||'').replace(/\s+/g,'')===nm)||(rdSig(m).length>=20&&rdSig(m)===rdSig(r)))||null}
function rdPct(r){try{const e=ev(r),t=r.req.length;return t?Math.round((t-e.reqMiss.length)/t*100):100}catch(e){return 0}}

/* ── 화면 ── */
(function(){const rail=$('#pSub'),main=$('#mhMain');if(!rail||!main||$('#pDraw'))return;
  const before=rail.querySelector('[data-sub="guest"]');const html=`<button type="button" role="tab" data-sub="draw" aria-selected="false" aria-label="몰래 맛보기" hidden>${typeof pxi==='function'?pxi('spark'):''}<span>맛보기</span></button>`;
  before?before.insertAdjacentHTML('afterend',html):rail.insertAdjacentHTML('beforeend',html);
  const pane=document.createElement('div');pane.className='pane rd-pane';pane.id='pDraw';pane.hidden=true;main.appendChild(pane);
  if(typeof PANES==='object')PANES.draw='#pDraw';typeof pxPaint==='function'&&pxPaint(rail)})();
function rdTabPaint(){const on=rdVis()&&!rdBig(),b=document.querySelector('#pSub [data-sub="draw"]');if(b){b.hidden=!on;b.classList.toggle('vis-hide',!on)}
  if(!on&&typeof pSub!=='undefined'&&pSub==='draw'&&!rdTabPaint.busy){rdTabPaint.busy=true;try{setSub('home')}finally{rdTabPaint.busy=false}}}
function rdWheel(L){const n=Math.min(8,Math.max(2,L.length)),cols=n%2?['var(--c-primary)','color-mix(in srgb,var(--c-primary) 45%,var(--bg-main))','color-mix(in srgb,var(--c-primary) 18%,var(--bg-main))']:['var(--c-primary)','color-mix(in srgb,var(--c-primary) 30%,var(--bg-main))'],st=[];
  for(let i=0;i<n;i++)st.push(`${cols[n%2&&i===n-1?2:i%2]} ${i*100/n}% ${(i+1)*100/n}%`);
  const lab=L.slice(0,n).map((x,i)=>`<span class="rd-lab" style="--a:${(i+.5)*360/n}deg">${esc(x.r.name.replace(/\s+/g,'').slice(0,5))}</span>`).join('');
  return `<div class="rd-wh"><i class="rd-pin" aria-hidden="true">▼</i><div class="rd-disc" id="rdDisc" style="background:conic-gradient(${st.join(',')});transform:rotate(${RD_ROT}deg)">${lab}</div><b class="rd-hub" aria-hidden="true">?</b></div>`}
function rdResHTML(x){if(!x)return '';const r=x.r,raw=x.raw,fb=rpFallback(r),img=/^https:\/\//.test(raw.img||'')?raw.img:fb,pc=rdPct(r),have=rdHave(r);
  const who=raw.from?(/^▶/.test(raw.from)?raw.from:'@'+raw.from):x.kind==='post'?'친구가 공유한 레시피':'';
  const src=raw.src?`<a class="rd-src" href="${esc(raw.src)}" target="_blank" rel="noopener">${/youtu/i.test(raw.src)?'유튜브':/instagram|instagr/i.test(raw.src)?'인스타':/blog\.naver/i.test(raw.src)?'네이버 블로그':'원문'} 보기 ↗</a>`:'';
  return `<div class="rd-res" id="rdRes"><figure class="rph rd-ph${img===fb?' is-basic':''}" style="--rp-bg:${RP_BG[rpKind(r)]}"><img src="${esc(img)}" alt="${esc(r.name)} 사진" referrerpolicy="no-referrer" data-fb="${esc(fb)}" onerror="this.onerror=null;this.src=this.dataset.fb;this.parentNode.classList.add('is-basic')"></figure>
    <b class="rd-n">${esc(r.name)}</b>
    <span class="pill mt rd-mt" style="--p:${pc}%">재료 매칭 ${pc}%</span>
    <p class="t-caption rd-who">${esc(who)}${who&&src?' · ':''}${src}</p>
    <button type="button" class="btn ${have?'btn2':'btn--primary'} rd-take" data-rdtake ${have?'aria-pressed="true"':''}>${have?'이미 내 레시피에 있어요 · 보기':'내 레시피로 가져오기'}</button></div>`}
/* v144: 돌림판은 빼고 이 탭에는 「몰래 맛보기」만 보여요 */
function rdRender(){const P=$('#pDraw');if(!P||P.hidden){rcStop();return}const sig=rcSig()+'|'+JSON.stringify(snState())+'|'+(SN_LAST?SN_LAST.name:'')+'|'+(RC_LAST||'');
  if(P.dataset.sig===sig&&P.querySelector('#rcArena'))return;P.dataset.sig=sig;P.innerHTML=rcHTML()+snHTML();rcStart()}
/* ── v145 레시피 잡기: 친구 레시피 이름이 화면에서 빠르게 날아다니고, 톡 누르면 잡아서 내 레시피함으로 ──
   · 이미 가진 레시피는 안 나와요 · 몰래 맛보기와 합쳐 하루 3번 */
let RC_RAF=0,RC_B=[],RC_T=0,RC_LAST='';
const rcList=()=>rdPool().filter(x=>!rdHave(x.r)).slice(0,8);
const rcSig=()=>rcList().map(x=>x.r.name).join(',');
function rcHTML(){const L=rcList(),who=(VROOM&&(VROOM.nick||'친구'))||'친구',S=snState(),left=Math.max(0,SN_MAX-S.n);
  return `<section class="rc-sec"><p class="mh-sh"><b>레시피 잡기</b><span class="t-caption">오늘 ${left}번 남음</span></p>
    <p class="t-caption sn-cap">${esc(who)}네 레시피가 휙휙 날아다녀요. 톡 눌러서 잡으면 내 레시피함에 들어가요.</p>
    <div class="rc-arena" id="rcArena">${L.length&&left?L.map((x,i)=>`<button type="button" class="rc-fly" data-rci="${i}">${esc(x.r.name)}</button>`).join(''):`<p class="rc-empty">${!L.length?(rdPool().length?'친구 레시피를 다 가져왔어요':'이 미니룸엔 아직 가져갈 레시피가 없어요'):'오늘은 다 잡았어요. 내일 또 와요!'}</p>`}</div>
    ${RC_LAST?`<p class="sn-res is-pop"><b>${esc(RC_LAST)}</b> 잡았다! 내 레시피함에 넣었어요</p>`:''}</section>`}
function rcStop(){if(RC_RAF)cancelAnimationFrame(RC_RAF);RC_RAF=0}
function rcStart(){rcStop();const A=$('#rcArena');if(!A)return;const F=[...A.querySelectorAll('.rc-fly')];if(!F.length)return;
  const W=A.clientWidth,H=A.clientHeight;RC_B=F.map(el=>{const w=el.offsetWidth,h=el.offsetHeight,sp=200+Math.random()*120,a=Math.random()*Math.PI*2;
    return {el,w,h,x:Math.random()*Math.max(1,W-w),y:Math.random()*Math.max(1,H-h),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.7,stop:false}});
  RC_T=performance.now();const step=t=>{const dt=Math.min(.05,(t-RC_T)/1000);RC_T=t;const A2=$('#rcArena');if(!A2||!A2.isConnected||$('#pDraw').hidden){RC_RAF=0;return}
    const W2=A2.clientWidth,H2=A2.clientHeight;for(const b of RC_B){if(b.stop)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.x<0){b.x=0;b.vx=Math.abs(b.vx)}if(b.x>W2-b.w){b.x=W2-b.w;b.vx=-Math.abs(b.vx)}if(b.y<0){b.y=0;b.vy=Math.abs(b.vy)}if(b.y>H2-b.h){b.y=H2-b.h;b.vy=-Math.abs(b.vy)}
      b.el.style.transform=`translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px)`}RC_RAF=requestAnimationFrame(step)};RC_RAF=requestAnimationFrame(step)}
function rcCatch(el){const i=+el.dataset.rci,L=rcList(),x=L[i];if(!x||el.dataset.got)return;const S=snState();if(S.n>=SN_MAX){playSfx('error');toast('오늘은 다 잡았어요. 내일 또 와요!');return}
  el.dataset.got='1';const b=RC_B.find(q=>q.el===el);if(b)b.stop=true;el.classList.add('is-got');
  if(!rdHave(x.r)){MY.unshift({...x.r});saveMy();ALLING=null;try{renderCats();render()}catch(e){}}
  try{localStorage.setItem(SN_K,JSON.stringify({d:S.d,n:S.n+1,t:S.t}))}catch(e){}RC_LAST=x.r.name;playSfx('copy');setTimeout(()=>playSfx('success'),140);
  setTimeout(()=>{const P=$('#pDraw');if(P)P.dataset.sig='';rdRender()},650)}
document.addEventListener('pointerdown',e=>{const f=e.target.closest('#rcArena .rc-fly');if(!f)return;e.preventDefault();rcCatch(f)},true);


/* ── v143 몰래 맛보기: 친구 냉장고 재료나 레시피 1개를 내 쪽으로 복사 (친구 것은 그대로) ──
   · 하루 3번 · 한 번 하고 30초 쉬기 · 'fridge-chef-sneak' = {d:날짜, n:횟수, t:마지막 시각} */
const SN_K='fridge-chef-sneak',SN_MAX=3,SN_CD=30000;let SN_LAST=null;
const snJ=(w,a,b)=>{const c=String(w||'').slice(-1).charCodeAt(0)-0xAC00;return w+(c>=0&&c<11172&&c%28?a:b)};
function snState(){const o=lsJ(SN_K,null)||{},d=ymd(new Date());return o.d===d?{d,n:+o.n||0,t:+o.t||0}:{d,n:0,t:+o.t||0}}
function snPool(){const V=(typeof VROOM!=='undefined'&&VROOM)||{};
  const ing=(Array.isArray(V.ing)?V.ing:[]).map(x=>String(x).trim().slice(0,20)).filter(x=>x&&!BASIC.includes(x)&&!st.ing.has(x)).map(x=>({k:'ing',x}));
  return ing}/* v145: 레시피는 「레시피 잡기」로, 몰래 맛보기는 냉장고 재료만 */
function snHTML(){const S=snState(),left=Math.max(0,SN_MAX-S.n),who=(VROOM&&(VROOM.nick||'친구'))||'친구',hasIng=Array.isArray(VROOM&&VROOM.ing)&&VROOM.ing.length;
  const r=SN_LAST&&SN_LAST.code===VISIT?SN_LAST:null;
  return `<section class="sn-sec"><p class="mh-sh"><b>몰래 맛보기</b><span class="t-caption">오늘 ${left}번 남음</span></p>
    <p class="t-caption sn-cap">${hasIng?`${esc(who)}네 냉장고 재료 하나를 살짝 가져와요. ${esc(who)}네 것은 그대로 남아요.`:`${esc(who)}네 냉장고 재료가 아직 안 보여요.`}</p>
    <button type="button" class="btn2 sn-go" id="snGo" ${left?'':'disabled'}>${left?'🤫 몰래 맛보기':'오늘은 다 맛봤어요'}</button>
    ${r?`<p class="sn-res is-pop">${r.k==='ing'?`<b>${esc(r.name)}</b>${esc(snJ(r.name,'을','를').slice(r.name.length))} 몰래 맛보고 내 냉장고에 넣었어요`:`<b>${esc(r.name)}</b> 레시피를 몰래 맛보고 내 레시피함에 넣었어요 <button type="button" class="btn--text" data-snopen="${esc(r.id)}">보기</button>`}</p>`:''}</section>`}
function snGo(){const S=snState();if(S.n>=SN_MAX){playSfx('error');toast('몰래 맛보기는 하루 3번까지예요');return}
  const wait=SN_CD-(Date.now()-S.t);if(wait>0){playSfx('error');toast(`들킬 것 같아요… ${Math.ceil(wait/1000)}초 뒤에 다시 해 보세요`);return}
  const P=snPool();if(!P.length){playSfx('tap');toast('가져올 재료가 없어요. 이미 다 가지고 있어요');return}
  const c=P[Math.floor(Math.random()*P.length)];
  if(c.k==='ing'){addIngs([c.x]);try{save();renderCats();render()}catch(e){}SN_LAST={code:VISIT,k:'ing',name:c.x}}
  else{const r=c.x.r;MY.unshift({...r});saveMy();ALLING=null;try{renderCats();render()}catch(e){}SN_LAST={code:VISIT,k:'rc',name:r.name,id:r.id}}
  try{localStorage.setItem(SN_K,JSON.stringify({d:S.d,n:S.n+1,t:Date.now()}))}catch(e){}
  playSfx('copy');setTimeout(()=>playSfx('success'),160);{const P0=$('#pDraw');if(P0)P0.dataset.sig=''}rdRender();const el=document.querySelector('#pDraw .sn-res');el&&typeof fxPop==='function'&&fxPop(el)}
document.addEventListener('click',e=>{if(!e.target.closest('#pDraw'))return;if(e.target.closest('#snGo')){snGo();return}
  const o=e.target.closest('[data-snopen]');if(o){playSfx('select');typeof igOpenRecipe==='function'&&igOpenRecipe(o.dataset.snopen)}});
function rdSpin(){if(RD_SPIN)return;const L=rdPool();if(!L.length){rdRender();return}RD_SPIN=true;
  const n=Math.min(8,Math.max(2,L.length)),idx=Math.floor(Math.random()*L.length),pick=L[idx],slot=idx%n;
  const target=360-((slot+.5)*360/n),cur=((RD_ROT%360)+360)%360;RD_ROT+=1440+((target-cur+360)%360)+(Math.random()*.5-.25)*(300/n);
  const d=$('#rdDisc'),go=$('#rdGo'),res=$('#rdRes');if(go)go.disabled=true;if(res)res.remove();
  if(d){const lb=d.querySelectorAll('.rd-lab')[slot];if(lb)lb.textContent=pick.r.name.replace(/\s+/g,'').slice(0,5);d.classList.add('is-spin');d.style.transform=`rotate(${RD_ROT}deg)`}
  let t=0;const tick=()=>{if(!RD_SPIN)return;playSfx('tap');t++;setTimeout(tick,60+t*t*2.2)};tick();
  setTimeout(()=>{RD_SPIN=false;RD_PICK=pick;rdRender();playSfx('success');const r=$('#rdRes');r&&r.classList.add('is-pop')},1900)}
document.addEventListener('click',e=>{if(!e.target.closest('#pDraw'))return;
  if(e.target.closest('#rdGo')){rdSpin();return}
  if(e.target.closest('[data-rdtake]')&&RD_PICK){const r=RD_PICK.r,have=rdHave(r);
    if(have){playSfx('select');if(typeof igOpenRecipe==='function')igOpenRecipe(have.id);return}
    MY.unshift({...r,id:r.id||('my-sh-'+igHash(RD_PICK.rc))});saveMy();ALLING=null;try{renderCats();render()}catch(x){}
    playSfx('success');toast(`'${r.name}'을(를) 내 레시피에 저장했어요`);rdRender();const b=document.querySelector('#rdRes [data-rdtake]');b&&fxPop(b)}});
{const _ss=setSub;setSub=function(k){if(k==='draw'&&(!rdVis()||rdBig()))k='home';const x=_ss.call(this,k);try{rdTabPaint();if(k==='draw')rdRender()}catch(e){}return x}}
{const _rt=renderTown;renderTown=function(){const x=_rt.apply(this,arguments);try{rdTabPaint();if(typeof pSub!=='undefined'&&pSub==='draw'&&!RD_SPIN)rdRender()}catch(e){}return x}}
{const _vt=vtabPaint;vtabPaint=function(){const r=_vt.apply(this,arguments);try{rdTabPaint()}catch(e){}return r}}
setInterval(()=>{try{rdTabPaint()}catch(e){}},2000);try{rdTabPaint()}catch(e){}
