/* ── v237 목표 달성형 3차 전직 ──
   상태: localStorage 'fridge-chef-job' = {l:계열, t:0~3, at:{1,2,3: 전직 시각}, c:{match,draw,blog,md:{날짜:[레시피 id]}}}
         인메모리 JOB + 디바운스 저장(lsDefer가 있으면 그걸로).
   조건: 레시피 저장 수 · 냉장고 매칭 횟수 · 외식비 방어(음식 스티커 × 1.2만 원) · 소셜(가져오기 + 뽑기 + 블로그 초안).
   반영: 미니홈피 프로필 한 줄(호칭 · 게이지 · 전직 확정 버튼) · 메뉴추천 순서 가산점 · 미슐랭 페어링 가산점/한 줄 코멘트 · 미니룸 도트 소품 · 3차 호칭 프레임.
   특징은 누적: 3차는 1차 엠블럼 + 2차 소품 + 3차 프레임을 모두 가져요.
   디자인 락: 정수 격자 도트(캔버스) + image-rendering:pixelated, 그림자·광택·외부 이미지 없음, 카드 박스·리본·폭죽 없음.
   놀러 간 방: 전직·계열 변경 잠금(안 보여요) · 부모님 모드: 게이지·소품·엠블럼 없이 호칭 글자만. */
const JOB_K='fridge-chef-job';
const JOB_REQ=[null,{s:3,m:3,d:0,o:0},{s:10,m:10,d:36000,o:3},{s:25,m:25,d:120000,o:10}];
const JOB_SOC=/instagram\.com|instagr\.am|youtu|blog\.naver|tistory|brunch/i;
const JOB_PROT=/(닭가슴살|닭안심|닭|계란|달걀|두부|소고기|안심|연어|참치|고등어|새우|콩|그릭|요거트|우유|오징어|목살|돼지)/;
const JL={
 night:{n:'야근러',T:['잔업 스카우터','심야 키친 러너','새벽 불판 아키텍트'],c:['#3B4A6B','#C9CED6'],
  E:{p:{a:'#5A5F6B',b:'#B08B5A'},m:['.......','.aaa...','aaaaa..','aaaaabb','aaaaa..','.aaa...','.......']},
  P:{p:{c:'#F2E3A6',d:'#9AA0AA',m:'#C9D3E6',n:'#A9B6CE',e:'#8E949E'},m:['.....ccc....','....ccccc...','......d.....','.mm...d.....','mmmmn.d.....','mmmmn.d.....','mmmm..d.....','mmmm.eeee...']},
  rb:(r,e,i)=>Math.min(3,((r.time||99)<=10?2:0)+((r.tools||[]).length<=1?1:0)+((r.steps||[]).length&&(r.steps||[]).length<=4?1:0)),
  sig:(i,r)=>i.drink||i.cat==='snack'||(r&&(r.time||99)<=10),
  cm:(r)=>[`퇴근 후 10분 컷${r&&r.time?` · ${r.time}분이면 끝나요`:''}`,'팬 하나로 끝내고 설거지는 최소로','늦은 밤에도 부담 없이 후다닥']},
 thrift:{n:'알뜰 자취생',T:['잔고 수호자','영수증 헌터','냉털 회계사'],c:['#9DB39A','#CDB36A'],
  E:{p:{a:'#B8963E',b:'#E8CF7A'},m:['..aaa..','.abbba.','abbabba','abbabba','abbabba','.abbba.','..aaa..']},
  P:{p:{p:'#F4EBC8',q:'#C9B98A',k:'#A9B4A3',l:'#E7F0E2',m:'#6F7C6A'},m:['ppppp.......','pqqqp.kkkkk.','ppppp.klllk.','pqqqp.kkkkk.','ppppp.kmkmk.','pqqqp.kkkkk.','ppppp.kmkmk.','......kkkkk.']},
  rb:(r,e,i)=>Math.min(3,(e&&e.urg?2:0)+(e&&!e.reqMiss.length?1:0)+(e&&e.used.length>=3?1:0)),
  sig:(i,r,e)=>!!(e&&!e.reqMiss.length),
  cm:(r,e)=>[`오늘의 냉털 시세 · 보유 재료${e&&e.used.length?` ${e.used.length}가지`:''}로 외식비 약 12,000원 방어`,'장보기 없이 냉장고 안에서 해결','임박 재료부터 알뜰하게 털어요']},
 run:{n:'러닝·헬스',T:['페이서 키친','매크로 밸런서','컨디션 마에스트로'],c:['#9ED8C4','#3E8E8A'],
  E:{p:{a:'#3E8E8A',b:'#7FC6B6',c:'#CFEDE5'},m:['..aaa..','..bbb..','.ccccc.','.ccccc.','.caaac.','.ccccc.','.ccccc.']},
  P:{p:{a:'#3E8E8A',b:'#9ED8C4',c:'#DDF2EE',t:'#7AA8A2',u:'#3E8E8A'},m:['.aa.........','.bb....ttt..','cccc..t...t.','cccc.t..u..t','cbbc.t..u..t','cccc.t.....t','cccc..t...t.','cccc...ttt..']},
  rb:(r,e,i)=>Math.min(3,(JOB_PROT.test((r.req||[]).join(' ')+' '+(r.name||''))?2:0)+(i&&!i.oily?1:0)),
  sig:(i)=>i.fresh||(!i.oily&&(i.soft||i.cat==='side')),
  cm:()=>['단백질은 챙기고 부담은 덜게','운동 후 회복을 돕는 균형 한 상','영양 균형을 맞춰 가볍게']},
 nopo:{n:'노포 미식가',T:['주안 방랑자','노포 큐레이터','발효·안주 소믈리에'],c:['#C47A5A','#3A3A3A'],
  E:{p:{a:'#C47A5A',b:'#F3E2D3'},m:['.......','.aaaaa.','.abbba.','.abbba.','..aaa..','..aaa..','.......']},
  P:{p:{k:'#3A3A3A',w:'#E9D9C2',o:'#C47A5A',p:'#9E5D44'},m:['kkkkkkk.....','kwwwwwk.....','kkkkkkk.oo..','...k...oooo.','...k..oooooo','...k..oppppo','...k..oooooo','...k...oooo.']},
  rb:(r,e,i)=>Math.min(3,(/(국|탕|찌개|전|부침개|무침|조림|수육|보쌈|족발|김치|나물|겉절이)$/.test(String(r.name||'').replace(/\s/g,''))?2:0)+((r.tags||[]).includes('drink')||(i&&i.drink)?1:0)),
  sig:(i)=>i.drink||i.soupy||i.salty||/(무침|조림|전)$/.test(String(i.n||'')),
  cm:()=>['드르륵 의자 끌어당기는 담백한 한 접시','발효의 깊은 맛을 곁들인 주안상','국물 한 숟갈에 안주 한 점']},
 party:{n:'홈파티',T:['테이블 세터','코스 디렉터','살롱 호스트'],c:['#E3A5B0','#F3E6C8'],
  E:{p:{a:'#C98C98'},m:['.a...a.','.a..aa.','aaa.aa.','.a..aa.','.a...a.','.a...a.','.a...a.']},
  P:{p:{f:'#F2C46B',c:'#F3E6C8',d:'#E3A5B0',p:'#F7F1E6',q:'#E8D9C4'},m:['..f.........','..c.........','..c...ppppp.','..c..qqqqqqq','..c...ppppp.','.ddd.qqqqqqq','.ddd..ppppp.','.ddd.qqqqqqq']},
  rb:(r,e,i)=>Math.min(3,(i&&(i.cat==='main'||i.west)?2:0)+((r.time||0)>=20?1:0)),
  sig:(i,r,e,b)=>!!(b&&((b.soft&&i.crunchy)||(b.crunchy&&i.soft)||(b.chewy!==i.chewy)||i.west)),
  cm:()=>['메인과 사이드의 식감을 엇갈려 코스처럼','인원이 늘면 양만 두 배로, 흐름은 그대로','나눠 먹기 좋게 한 상 차림']},
 gentle:{n:'효도·담백',T:['정갈한 손길','온기 조율사','가온(家溫) 마스터'],c:['#E6DCC6','#8A8F5A'],
  E:{p:{a:'#8FB36A',b:'#6E8A4E',c:'#C9A98A'},m:['.......','.aa.aa.','..aaa..','...b...','...b...','.ccccc.','..ccc..']},
  P:{p:{s:'#D8D2C4',t:'#E6DCC6',h:'#B79C6E',i:'#D9C59A',u:'#C9BCA4'},m:['..s.........','.s.s..hhhhh.','......hiiih.','tttttthhhhh.','tttttthiiih.','.tttt.hhhhh.','..tt........','.uuuu.......']},
  rb:(r,e,i)=>Math.min(3,(i&&!i.spicy?1:0)+(i&&(i.soft||i.mild)?2:0)),
  sig:(i)=>!i.spicy&&(i.soft||i.mild||i.soupy),
  cm:()=>['자극은 덜고 온기는 더한 속 편한 한 상','소화가 편한 부드러운 차림','가족 식탁에 어울리는 순한 맛']}
};
const JL_ORDER=['night','thrift','run','nopo','party','gentle'];
/* ── 상태: 인메모리 + 디바운스 저장 ── */
let JOB=(()=>{try{const o=JSON.parse(localStorage.getItem(JOB_K)||'{}');return {l:JL[o.l]?o.l:'',t:Math.max(0,Math.min(3,+o.t||0)),at:o.at&&typeof o.at==='object'?o.at:{},c:{match:+(o.c&&o.c.match)||0,draw:+(o.c&&o.c.draw)||0,blog:+(o.c&&o.c.blog)||0,md:(o.c&&o.c.md&&typeof o.c.md==='object')?o.c.md:{}}}}catch(e){return {l:'',t:0,at:{},c:{match:0,draw:0,blog:0,md:{}}}}})();
let JOB_TM=0,JOB_TOLD=0;
function jobSave(){if(typeof lsDefer==='function'){try{lsDefer(JOB_K,JOB);return}catch(e){}}clearTimeout(JOB_TM);JOB_TM=setTimeout(()=>{try{localStorage.setItem(JOB_K,JSON.stringify(JOB))}catch(e){}},400)}
const jobBig=()=>document.documentElement.dataset.ui==='big';
const jobVisit=()=>typeof VISIT!=='undefined'&&!!VISIT;
const jobLine=()=>JL[JOB.l]||null;
function jobTitle(){const L=jobLine();if(!L)return '';return JOB.t>0?L.T[JOB.t-1]:`${L.n} 견습`}
/* ── 진행 지표 ── */
function jobStats(){let s=0,soc=0,d=0;try{s=MY.length;soc=MY.filter(r=>r&&r.src&&JOB_SOC.test(r.src)).length}catch(e){}
  try{const seen=new Set();for(const k of Object.keys(localStorage)){if(!/^fridge-chef-stk:/.test(k)||/:room:/.test(k))continue;for(const x of (JSON.parse(localStorage.getItem(k)||'[]')||[]))if(x&&x.id)seen.add(x.id)}d=seen.size*12000}catch(e){}
  return {s,m:JOB.c.match,d,o:soc+JOB.c.draw+JOB.c.blog}}
function jobNext(){const t=JOB.t+1;if(t>3)return null;const q=JOB_REQ[t],S=jobStats();const items=[['레시피 저장',S.s,q.s,''],['냉장고 매칭',S.m,q.m,''],['외식비 방어',S.d,q.d,'원'],['소셜',S.o,q.o,'']].filter(x=>x[2]>0);
  const ok=items.every(x=>x[1]>=x[2]);const pct=Math.round(items.reduce((a,x)=>a+Math.min(1,x[1]/x[2]),0)/items.length*100);return {t,items,ok,pct}}
/* ── 도트 렌더링(정수 격자 캔버스 → data URL, 한 번만 그려 캐시) ── */
const JOB_IMG=new Map();
function jobDot(D,sc){const k=JSON.stringify(D.m)+sc;if(JOB_IMG.has(k))return JOB_IMG.get(k);const h=D.m.length,w=D.m[0].length,c=document.createElement('canvas');c.width=w*sc;c.height=h*sc;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  for(let y=0;y<h;y++)for(let i=0;i<w;i++){const ch=D.m[y][i];const col=D.p[ch];if(!col)continue;x.fillStyle=col;x.fillRect(i*sc,y*sc,sc,sc)}const u=c.toDataURL('image/png');JOB_IMG.set(k,{u,w:w*sc,h:h*sc});return JOB_IMG.get(k)}
function jobEmblemHTML(){const L=jobLine();if(!L||JOB.t<1)return '';const d=jobDot(L.E,2);return `<img class="job-dot job-emb" src="${d.u}" width="${d.w}" height="${d.h}" alt="" aria-hidden="true">`}
/* ── 프로필 한 줄 ── */
let JOB_PICK=false,JOB_ARM='';
function jobRowHTML(){if(jobVisit())return '';const L=jobLine();
  if(jobBig())return L&&JOB.t>0?`<p class="job-row job-plain t-caption">${esc(jobTitle())}</p>`:'';
  if(!L||JOB_PICK)return `<div class="job-row"><p class="t-caption job-ask">${L?'계열 바꾸기 · 전직 단계는 그대로예요':'요리 계열을 고르면 목표를 채워 1·2·3차로 전직해요'}</p><div class="job-lines">${JL_ORDER.map(k=>`<button type="button" class="chip job-pick" data-jobline="${k}" aria-pressed="${JOB.l===k}">${esc(JL[k].n)}</button>`).join('')}${L?'<button type="button" class="btn--text" data-jobcancel>닫기</button>':''}</div></div>`;
  const nx=jobNext(),f3=JOB.t>=3;
  const gauge=nx?`<span class="job-gauge" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${nx.pct}" aria-label="${nx.t}차 전직까지 ${nx.pct}%"><i style="width:${nx.pct}%"></i></span>`:'';
  const need=nx?nx.items.map(x=>`${x[0]} ${x[3]==='원'?(Math.floor(x[1]/1000)/10)+'/'+(x[2]/10000)+'만':Math.min(x[1],x[2])+'/'+x[2]}`).join(' · '):'';
  return `<div class="job-row">
    <p class="job-head">${jobEmblemHTML()}<span class="job-title${f3?' is-f3':''}" style="${f3?`--jf:${L.c[0]};--jt:${L.c[1]}`:''}">${esc(jobTitle())}</span>${JOB.t>0?`<span class="t-caption job-lv">${JOB.t}차</span>`:''}<button type="button" class="btn--text job-chg" data-jobchg>계열</button></p>
    ${nx?`<p class="t-caption job-need">${gauge}<span>다음 ${esc(L.T[nx.t-1])} · ${need}</span></p>${nx.ok?`<button type="button" class="btn job-up" data-jobup="${nx.t}">${JOB_ARM==='up'?'한 번 더 누르면 전직해요':`${nx.t}차 전직하기`}</button>`:''}`:`<p class="t-caption job-need">모든 전직을 마쳤어요</p>`}
  </div>`}
{const _rpJ=renderProfile;renderProfile=function(){_rpJ.apply(this,arguments);try{const box=$('#mhProf');if(!box)return;const nm=box.querySelector('.mh-name');box.querySelectorAll('.job-row').forEach(x=>x.remove());const h=jobRowHTML();if(h&&nm)nm.insertAdjacentHTML('afterend',h)}catch(e){}}}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest||!t.closest('#mhProf .job-row'))return;if(jobVisit())return;
  const pk=t.closest('[data-jobline]');if(pk){const k=pk.dataset.jobline;if(!JL[k])return;const had=JOB.l;JOB.l=k;JOB_PICK=false;jobSave();try{playSfx('select')}catch(x){}toast(had&&had!==k?`${JL[k].n} 계열로 바꿨어요 · 호칭: ${jobTitle()}`:`${JL[k].n} 계열을 골랐어요`);renderProfile();jobPaintRoom();return}
  if(t.closest('[data-jobcancel]')){JOB_PICK=false;renderProfile();return}
  if(t.closest('[data-jobchg]')){JOB_PICK=true;try{playSfx('tap')}catch(x){}renderProfile();return}
  const up=t.closest('[data-jobup]');if(up){const n=+up.dataset.jobup,nx=jobNext();if(!nx||!nx.ok||nx.t!==n){renderProfile();return}
    if(JOB_ARM!=='up'){JOB_ARM='up';renderProfile();setTimeout(()=>{if(JOB_ARM==='up'){JOB_ARM='';renderProfile()}},4000);return}
    JOB_ARM='';JOB.t=n;JOB.at[n]=Date.now();jobSave();try{playSfx('success')}catch(x){}toast(`${n}차 전직 · ${jobTitle()}`);renderProfile();jobPaintRoom();try{typeof render==='function'&&render()}catch(x){}}});
/* ── 미니룸 도트 소품(2차부터, 누적) ── */
function jobPaintRoom(){try{const rm=document.querySelector('#townRows .mroom');if(!rm)return;rm.querySelectorAll('.job-prop').forEach(x=>x.remove());const L=jobLine();if(!L||JOB.t<2||jobBig()||jobVisit())return;
    const d=jobDot(L.P,4);rm.insertAdjacentHTML('beforeend',`<img class="job-dot job-prop" src="${d.u}" width="${d.w}" height="${d.h}" alt="" aria-hidden="true">`)}catch(e){}}
{const _rtJ=renderTown;renderTown=function(){const r=_rtJ.apply(this,arguments);jobPaintRoom();return r}}
/* ── 냉장고 매칭(바로 만들 수 있는 레시피를 열면 하루에 레시피마다 한 번) ── */
{const _rdJ=renderDetail;renderDetail=function(e){_rdJ.apply(this,arguments);try{if(e&&e.r&&!e.reqMiss.length&&e.used.length&&!jobVisit()){const day=new Date().toISOString().slice(0,10),M=JOB.c.md;for(const k of Object.keys(M))if(k!==day)delete M[k];const L=M[day]=M[day]||[];
      if(!L.includes(e.r.id)){L.push(e.r.id);JOB.c.match++;jobSave();const nx=jobNext();if(nx&&nx.ok&&JOB_TOLD!==nx.t){JOB_TOLD=nx.t;toast(`${nx.t}차 전직 조건을 채웠어요 · 미니홈피에서 확정해요`)}}}
    jobComment(e&&e.r)}catch(x){}}}
/* ── 뽑기 · 블로그 초안 횟수 ── */
try{if(typeof rdSpin==='function'){const _rs=rdSpin;rdSpin=function(){const was=typeof RD_SPIN!=='undefined'&&RD_SPIN;const r=_rs.apply(this,arguments);if(!was){JOB.c.draw++;jobSave()}return r}}}catch(e){}
try{if(typeof blogBuild==='function'){let last=0;const _bb=blogBuild;blogBuild=function(){const r=_bb.apply(this,arguments);if(Date.now()-last>10*6e4){last=Date.now();JOB.c.blog++;jobSave()}return r}}}catch(e){}
/* ── 메뉴추천 가산점: 계열에 맞는 메뉴를 같은 무리 안에서 몇 칸 앞으로(3차는 시그니처를 더 앞으로) ── */
function jobBonus(e){const L=jobLine();if(!L||JOB.t<1||!e||!e.r)return 0;let i=null;try{i=prInfo(e.r)}catch(x){}let b=0;try{b=L.rb(e.r,e,i)}catch(x){}if(JOB.t>=3){try{if(i&&L.sig(i,e.r,e))b+=2}catch(x){}}return b}
{const _dvJ=diversify;diversify=function(list){const out=_dvJ.apply(this,arguments);try{if(!jobLine()||JOB.t<1||!Array.isArray(out))return out;const k=out.map((e,i)=>[e,i-jobBonus(e)*1.4]);k.sort((a,b)=>a[1]-b[1]);return k.map(x=>x[0])}catch(e){return out}}}
/* ── 미슐랭 페어링 가산점 + 한 줄 코멘트(2차부터) ── */
let JOB_RBYN=null,JOB_RSIG='';
function jobRecByName(n){const sig=String(ALL().length);if(sig!==JOB_RSIG||!JOB_RBYN){JOB_RSIG=sig;JOB_RBYN=new Map();for(const r of ALL())if(!JOB_RBYN.has(r.name))JOB_RBYN.set(r.name,r)}return JOB_RBYN.get(n)||null}
{const _psJ=prScore;prScore=function(b,c){const o=_psJ.apply(this,arguments);try{const L=jobLine();if(!o||!L||JOB.t<1||!c)return o;const r=jobRecByName(c.n);let e=null;if(r){try{e=ev(r)}catch(x){}}
    let add=0;try{add=r?L.rb(r,e,c):0}catch(x){}let sig=false;try{sig=L.sig(c,r,e,b)}catch(x){}if(JOB.t>=3&&sig)add+=3;else if(sig)add+=1;
    return {...o,s:o.s+add*3,why:(JOB.t>=3&&sig)?`시그니처 · ${o.why}`:o.why}}catch(x){return o}}}
function jobComment(r){try{const d=$('#detail');if(!d)return;d.querySelectorAll('.job-cmt').forEach(x=>x.remove());const L=jobLine();if(!L||JOB.t<2||jobBig()||jobVisit()||!r)return;
    let e=null;try{e=ev(r)}catch(x){}const C=L.cm(r,e);const line=C[(String(r.name||'').length)%C.length];const sec=d.querySelector('.pair-sec');const html=`<p class="job-cmt t-caption">${jobEmblemHTML()}<span>${esc(jobTitle())} · ${esc(line)}</span></p>`;
    if(sec){const h=sec.querySelector('h3,.mh-sh,p,b');(h&&h.parentElement===sec?h:sec.firstElementChild||sec).insertAdjacentHTML('afterend',html)}else{const h2=d.querySelector('.dh h2');h2&&h2.insertAdjacentHTML('afterend',html)}}catch(x){}}
{const _ppJ=prPaint;prPaint=function(r){const x=_ppJ.apply(this,arguments);try{jobComment(r)}catch(e){}return x}}
/* ── 스타일: 무테 · 얇은 선 · 도트 ── */
(function(){const st=document.createElement('style');st.textContent=`
.job-dot{image-rendering:pixelated;image-rendering:crisp-edges;shape-rendering:crispEdges;vertical-align:middle;flex:none}
.job-row{margin:4px 0 2px}.job-row p{margin:2px 0}
.job-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.job-title{font-weight:700;font-size:.92em;line-height:1.3;padding:0 1px}
.job-title.is-f3{border:1px solid var(--jf);background:color-mix(in srgb,var(--jt) 22%,transparent);padding:0 6px;border-radius:2px}
.job-lv{opacity:.7}.job-chg{margin-left:auto;font-size:.82em;opacity:.7}
.job-need{display:flex;align-items:center;gap:8px;flex-wrap:wrap;opacity:.85}
.job-gauge{display:inline-block;width:72px;height:4px;background:color-mix(in srgb,currentColor 14%,transparent);flex:none}
.job-gauge i{display:block;height:100%;background:currentColor;opacity:.75}
.job-up{margin-top:4px;font-size:.88em;padding:4px 10px}
.job-lines{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.mroom .job-prop{position:absolute;left:5%;bottom:7%;z-index:1;pointer-events:none}
.job-cmt{display:flex;align-items:center;gap:6px;margin:4px 0 6px;opacity:.85}`;document.head.appendChild(st)})();
