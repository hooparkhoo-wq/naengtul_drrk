/* ── v180 레시피 불러오기 안전장치 (규칙 기반 파이프라인은 그대로, 마지막에 한 번 더 판정) ──
   모든 글은 마지막에 네 상태 중 하나로 판정돼요.
   · ok      정상 통과: 재료 + 실제 조리 순서 (Claude · 로봇이 정리한 것 포함)
   · partial 원문 확인 필요: 로그인 화면 · '더 보기'로 잘린 글 · "고정댓글 확인"만 있는 설명란 · 챕터 목차만 · 재료/제목만
   · temp    임시 추천: 자동 채우기(v178)로 앱 레시피를 빌려 온 것
   · not     레시피 아님: 일상글 · 광고 · 읽을 수 없음
   내 레시피 자동 저장 · 공용 보관함 · 파티 공유에는 ok만 진짜 레시피로 들어가요. 진짜 레시피가 오면 partial · temp를 덮어써요. */
const PG_WALL=/(Instagram에서\s*.{0,40}(사진|동영상)\s*(및\s*동영상\s*)?보기|로그인하여\s*.{0,20}(보|확인)|로그인해서\s*.{0,20}(보|확인)|Log\s*in\s*to\s*(see|continue|Instagram)|Sign\s*up\s*to\s*see|계정이\s*없으신가요|비밀번호를\s*잊으셨나요|Forgot\s*password|Instagram\s*로그인|로그인\s*•\s*Instagram)/i;
const PG_CUT=/(…|\.\.\.)\s*(더\s*보기|more|see\s*more)\s*$/i;
const PG_SHELL=/(고정\s*댓글|댓글\s*(고정|참고|확인)|더\s*보기\s*란|설명\s*란\s*참고|프로필\s*링크|블로그(에서|에|를|에\s*있)?\s*(확인|참고|보세요|있어요|올려)|레시피(는|가)?\s*(블로그|댓글|인스타|카페|프로필)|링크\s*(참고|확인|클릭))/;
const PG_CHAP=/^\s*\(?\d{1,2}:\d{2}(?::\d{2})?\)?\s*[-–~:|]?\s*(.+)$/;
const pgIsYt=p=>!!p&&((typeof igIsYt==='function'&&igIsYt(p.a))||/youtu\.?be/.test(String(p.url||'')));
const pgIsBlog=(h,u)=>(typeof socIsBlog==='function'&&socIsBlog(h))||/blog\.naver|m\.blog|tistory\.com|brunch\.co\.kr|velog\.io|blogspot\.|wordpress\.|egloos/.test(String(u||''));
function pgChaps(cap){const out=[];for(const l of String(cap||'').split(/\r?\n/)){const m=l.match(PG_CHAP);if(m&&m[1])out.push(m[1].replace(/\s+/g,''))}return out}
/* 조리 순서가 모두 영상 챕터(00:39 재료 손질 …)에서 온 것이면 「챕터 목차」예요 */
function pgChapOnly(r,cap){const C=pgChaps(cap);if(C.length<2||!r||!(r.steps||[]).length)return false;
  return r.steps.every(s=>{const k=String(s).replace(/\s+/g,'');return C.some(c=>c===k||c.includes(k)||k.includes(c))})}
const PG_QM=new WeakMap();
function pgMark(p,o){if(!o||PG_QM.has(o))return;let q='not',why='';const cap=String(p&&p.cap||'');
  if(p&&p.rx&&!p.rxp){q=typeof lfIsAuto==='function'&&lfIsAuto(p)?'temp':'ok'}
  else{const wall=PG_WALL.test(cap),cut=PG_CUT.test(cap.trim());
    if(wall){why='wall';if(o.r){o.draft=o.r;o.r=null}q='partial'}
    else if(cut){why='cut';q='partial';const r=o.r;if(r&&!((r.steps||[]).length>=3&&(r.req||[]).length>=3)){o.draft=r;o.r=null}}
    else if(o.r){if(pgChapOnly(o.r,cap)){q='partial';why='chap'}else q='ok'}
    else{const d=o.draft||{},ad=typeof GATE_AD!=='undefined'&&GATE_AD.test(cap);
      if(pgIsYt(p)&&PG_SHELL.test(cap)){q='partial';why='shell'}
      else if(!ad&&((d.req||[]).length>=2||pgChaps(cap).length>=2||(d.steps||[]).length===1&&(d.req||[]).length>=1)){q='partial';why='thin'}}}
  PG_QM.set(o,{q,why});if(o.r)try{o.r.qa=q}catch(e){}}
function pgQ(p){if(!p)return {q:'not',why:''};const o=igRecipe(p);if(!PG_QM.has(o))pgMark(p,o);return PG_QM.get(o)||{q:'not',why:''}}
{const _rg=igRecipe;igRecipe=function(p){const o=_rg.apply(this,arguments);try{pgMark(p,o)}catch(e){}return o}}
const PG_LABEL={temp:'임시 추천 레시피 · 원문 확인 필요',chap:'챕터 목차 · 원문 확인 필요',cut:'글이 잘려 있어요 · 원문 확인 필요',wall:'로그인 화면만 읽혔어요 · 원문 확인 필요',shell:'설명란에 레시피 없음 · 원문 확인 필요',thin:'원문 확인 필요'};
const pgLabel=s=>!s||s.q==='ok'||s.q==='not'?'':s.q==='temp'?PG_LABEL.temp:PG_LABEL[s.why]||'원문 확인 필요';

/* ③ 조리 순서: 감상 · 홍보 문장("진짜 맛있어요" · "꼭 해보세요" · "구독과 좋아요")은 동사가 있어도 빼요 */
const PG_PROMO=/(진짜|정말|너무|완전|넘)?\s*맛있(어요|습니다|답니다|어용|어서|더라|네요)[!~.♡♥]*|꼭\s*(한\s*번\s*)?(해|만들어|드셔|따라\s*해)\s*보세요[!~.♡♥]*|(해|만들어|따라\s*해)\s*보세요[!~.♡♥]*\s*$|강추[!~.]*|추천(해요|합니다|드려요)[!~.]*|구독(과|하고|이랑)?\s*(좋아요)?(\s*부탁)?[^\s]*|좋아요(와|랑|\s*눌러)?[^\s]*|알림\s*설정[^\s]*|저장(해|하고|해\s*두)[^\s]*|공유(해|하고)[^\s]*|팔로우[^\s]*|댓글(로|에|\s*남겨)[^\s]*|프로필\s*링크[^\s]*/g;
{const _gs=gateStep;gateStep=function(s){const t=String(s||'');PG_PROMO.lastIndex=0;if(!PG_PROMO.test(t))return _gs.apply(this,arguments);PG_PROMO.lastIndex=0;
  const rest=t.replace(PG_PROMO,' ').replace(/\s+/g,' ').trim();return rest.length>=4&&_gs.call(this,rest)}}
/* 줄 단위로도: "양파를 넣고 볶아요 진짜 맛있어요" → 조리 부분만 남기고, "꼭 해보세요!"처럼 홍보뿐인 줄은 버려요 */
{const _sl=socLine;socLine=function(l){let s=_sl.apply(this,arguments);if(!s)return s;PG_PROMO.lastIndex=0;if(!PG_PROMO.test(s))return s;PG_PROMO.lastIndex=0;
  const rest=s.replace(PG_PROMO,' ').replace(/\s+/g,' ').replace(/^[\s,.!~]+|[\s,]+$/g,'').trim();if(/[가-힣]{2}/.test(rest.replace(/^\d{1,2}\s*[.)]\s*/,''))&&(SOC_VERB.test(rest)||rest.length>=4&&!/^\d{1,2}\s*[.)]?\s*$/.test(rest)))return rest;return ''}}
/* '재료 준비' · '재료를 준비해요' 같은 안내 줄은 조리 순서 01번에 넣지 않아요 */
const PG_PREP=/^\s*(재료|양념|소스|준비물|모든\s*재료)\s*(을|를|은|는|도)?\s*(모두|다|미리)?\s*(준비|손질|계량|챙기|챙겨)[^\s]*\s*[.!~:：]?\s*/;
{const _gf=gateFilter;gateFilter=function(r){const a=_gf.apply(this,arguments);if(!r||!Array.isArray(r.steps))return a;const n=r.steps.length;
  r.steps=r.steps.filter(s=>{const t=String(s||'');if(!PG_PREP.test(t))return true;const rest=t.replace(PG_PREP,'').replace(/^[:：\-\s]+/,'');return rest.length>=6&&gateStep(rest)});return a||r.steps.length!==n}}

/* 자동 저장(내 레시피)에는 정상 레시피만 */
{const _sv=igSave;igSave=function(p,quiet){if(quiet){const s=pgQ(p);if(s.q!=='ok')return false}return _sv.apply(this,arguments)}}

/* 배지: 메뉴추천 · 소셜 카드와 상세 화면 */
let PG_IX=null,PG_IXT=0;
function pgPostOfR(r){if(!r)return null;const now=Date.now();if(!PG_IX||now-PG_IXT>800){PG_IX=new Map();PG_IXT=now;try{for(const p of igPosts()){PG_IX.set(p.id,p);PG_IX.set('my-ig-'+igHash(p.id),p);if(p.saved)PG_IX.set(p.saved,p)}}catch(e){}}
  return PG_IX.get(r.igp)||PG_IX.get(r.id)||null}
function pgStateOfR(r){const p=pgPostOfR(r);return p?pgQ(p):null}
{const _cd=card;card=function(e){let h=_cd.apply(this,arguments);try{const L=pgLabel(pgStateOfR(e&&e.r));if(L)h=h.replace('<div class="meta">',`<div class="meta"><span class="pill pg-q">${esc(L)}</span>`)}catch(x){}return h}}
{const _rd=renderDetail;renderDetail=function(e){_rd.apply(this,arguments);try{const r=e&&e.r;if(!r)return;const d=$('#detail');if(!d)return;const s=pgStateOfR(r),L=pgLabel(s),p=pgPostOfR(r);
    if(L){const m=d.querySelector('.dh .meta');m&&m.insertAdjacentHTML('afterbegin',`<span class="pill pg-q">${esc(L)}</span>`);
      const db=d.querySelector('.db');db&&db.insertAdjacentHTML('afterbegin',`<div class="box pg-qbox"><b>${s.q==='temp'?'임시 추천 레시피예요':'원문 확인 필요'}</b>${s.q==='temp'?'영상 · 글에 레시피가 적혀 있지 않아서 앱의 비슷한 레시피로 채웠어요. 실제 영상 레시피와 다를 수 있어요.':s.why==='chap'?'영상 챕터 목차만 읽혀서 조리 순서가 요약일 수 있어요.':'글을 다 읽지 못해서 재료나 순서가 빠졌을 수 있어요.'}${p&&p.url?` <a href="${esc(p.url)}" target="_blank" rel="noopener">원문 보기 ↗</a>`:''} 진짜 레시피가 들어오면 자동으로 바뀌어요.</div>`)}
    /* 재료 원문(displayText) — 냉장고 매칭은 matchingName으로 */
    if(Array.isArray(r.ingd)&&r.ingd.length){const box=[...d.querySelectorAll('.box')].find(x=>/재료/.test((x.querySelector('b')||{}).textContent||''));const am=d.querySelector('.soc-amt');if(am)am.remove();
      const html=`<div class="box pg-ingd"><b>재료 원문</b><ul>${r.ingd.map(([n,t])=>`<li>${esc(t)}${n&&n.split('|')[0]!==t?` <span class="small">· ${esc(n.split('|').join(' 또는 '))}</span>`:''}</li>`).join('')}</ul></div>`;
      box?box.insertAdjacentHTML('afterend',html):d.querySelector('.db')&&d.querySelector('.db').insertAdjacentHTML('beforeend',html)}}catch(x){}}}
/* 「레시피가 아닌 글」 목록에서 원문 확인 필요인 글은 표시 */
{const _rr=igRender;igRender=function(){const x=_rr.apply(this,arguments);try{const P=new Map(igPosts().map(p=>[p.id,p]));
    document.querySelectorAll('.ig-other li').forEach(li=>{const b=li.querySelector('[data-ighide]');const p=b&&P.get(b.dataset.ighide);if(!p||li.querySelector('.pg-q'))return;const L=pgLabel(pgQ(p));if(L)li.querySelector('b')&&li.querySelector('b').insertAdjacentHTML('afterend',` <span class="pill pg-q">${esc(L)}</span>`)})}catch(e){}return x}}

/* 링크를 넣었는데 챕터 목차만 읽혔으면: 키가 있으면 Claude가 다시 읽고, 없으면 공용 부탁을 올려 진짜 레시피를 기다려요 */
{const _sm=igSmart;igSmart=async function(raw){const r=await _sm.apply(this,arguments);try{const u=(String(raw||'').match(/https?:\/\/[^\s<>"']+/)||[])[0];if(!u)return r;const p=clFind(u);if(!p||p.rx)return r;
    const s=pgQ(p);if(s.q!=='partial'||!igRecipe(p).r)return r;
    if(getKey()){igMsg('영상 챕터 목차만 있어서, Claude가 페이지를 직접 읽는 중…',1);try{const rx=await clClaude(u,p);const nr=socApplyRx(p.id,rx);igMsg(`✓ Claude가 정리했어요: <b>${esc(nr?nr.name:rx.name)}</b>`,1);igRender()}catch(x){igMsg('챕터 목차로만 표시했어요 (원문 확인 필요).')}}
    else{const m=$('#igQMsg');m&&m.insertAdjacentHTML('beforeend','<span><br>영상 챕터 목차만 있어서 「원문 확인 필요」로 표시했어요. 진짜 레시피가 공용 보관함에 생기면 자동으로 바뀌어요.</span>');
      const be=await backend().catch(()=>null);if(be&&be.askAdd){await be.askAdd(lsLid(u),{k:clKey(u),url:u,cap:String(p.cap||'').slice(0,3000),img:''}).catch(()=>{});const L=lsMine().filter(x=>x.u!==u);L.push({u,ts:Date.now()});lsMineSave(L);lsWatch(u)}}}catch(e){}return r}}

/* ② 블로그 화면 노이즈를 읽기 전에 걸러요(상 · 하단 메뉴 · 카테고리 · 작성자 · 공감/댓글 · [[피드메이커 · Part 1/2 · ** 마크다운) */
const PG_BLOGLINE=/^(이웃\s*추가|이웃|블로그\s*홈|내\s*블로그|전체\s*보기|목록\s*(열기|닫기|보기)?|글\s*목록|이전\s*글|다음\s*글|인기\s*글|최근\s*(글|댓글)|태그|카테고리(\s*이동)?|프로필|작성자|맨\s*위로|본문\s*(바로가기|기타\s*기능)|메뉴\s*바로가기|공감(하기)?\s*\d*|댓글\s*(쓰기)?\s*\d*|스크랩|인쇄|URL\s*복사|신고(하기)?|구독(하기)?|공유(하기)?|글쓰기|관리|통계|part\s*\d+(\s*\/\s*\d+)?|\[\[\s*피드메이커.*|이\s*글에\s*(공감|댓글).*|.{1,24}님의\s*블로그.*|copyright.*|ⓒ.*|all\s*rights\s*reserved.*|로그인|회원가입|검색|[*\-=_~·•|]{2,})$/i;
function pgBlogClean(cap){const s=String(cap||'');if(!s)return s;
  return s.split(/\r?\n/).map(l=>l.replace(/!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\[\[[^\]]*\]\]/g,' ').replace(/\[([^\]]*)\]\((?:https?:)?[^)]*\)/g,'$1').replace(/\*\*|__/g,'').replace(/^\s*#{1,6}\s+/,'').replace(/[ \t]+/g,' ').trim())
    .filter(l=>!l||!PG_BLOGLINE.test(l)).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
{const _mg=igMerge;igMerge=function(h,items){try{if(Array.isArray(items))items=items.map(it=>it&&it.cap&&pgIsBlog(h,it.url)?{...it,cap:pgBlogClean(it.cap)}:it)}catch(e){}const A=[...arguments];A[1]=items;return _mg.apply(this,A)}}
/* 전에 가져온 블로그 글도 한 번 정리 */
setTimeout(()=>{try{const K='fridge-chef-pg-blog1';if(localStorage.getItem(K))return;const P=igPosts();let n=0;
  for(const p of P){if(!p.cap||!pgIsBlog(p.a,p.url))continue;const c=pgBlogClean(p.cap);if(c&&c!==p.cap){p.cap=c;delete p.__r;n++}}
  if(n){igW(IGK.p,P);IG_POOLSIG='';igPool();igRender()}localStorage.setItem(K,'1')}catch(e){}},4000);
