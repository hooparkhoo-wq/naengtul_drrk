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
function pgQ(p){if(!p)return {q:'not',why:''};const o=igRecipe(p);if(p.rx&&!p.rxp){const q=typeof lfIsAuto==='function'&&lfIsAuto(p)?'temp':'ok';if(o.r)try{o.r.qa=q}catch(e){}return {q,why:''}}/* 자동 채우기 표시는 그때그때 */if(!PG_QM.has(o))pgMark(p,o);return PG_QM.get(o)||{q:'not',why:''}}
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

/* ══ v181 추가 예외 처리 ══ */
/* 1) 링크 정규화: 추적 값(utm_* · igshid · si · mibextid …)을 빼고, 같은 글은 같은 주소 · 같은 키로 */
const PG_TRACK=/^(utm_[\w]+|igshid|igsh|si|mibextid|fbclid|gclid|dclid|yclid|ref|ref_src|ref_url|feature|share|shared|from|fromid|trackingid|_branch_match_id)$/i;
function pgCanonUrl(u){u=String(u||'').trim();if(!/^https?:\/\//i.test(u))return u;let x;try{x=new URL(u)}catch(e){return u}
  const host=x.hostname.toLowerCase().replace(/^(www\.|m\.)/,'');let m;
  if(/(^|\.)youtube\.com$|^youtu\.be$|^youtube-nocookie\.com$/.test(host)){const id=(u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/|\/embed\/)([\w-]{11})/)||[])[1];if(id)return 'https://www.youtube.com/watch?v='+id}
  if(/(^|\.)instagram\.com$|^instagr\.am$/.test(host)){m=x.pathname.match(/^\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]{5,})/i);if(m)return 'https://www.instagram.com/'+(/^reels?$/i.test(m[1])?'reel':m[1].toLowerCase())+'/'+m[2]+'/'}
  if(host==='blog.naver.com'){const id=x.searchParams.get('blogId'),no=x.searchParams.get('logNo');if(id&&no)return 'https://blog.naver.com/'+id+'/'+no;m=x.pathname.match(/^\/([\w-]+)\/(\d{6,})/);if(m)return 'https://blog.naver.com/'+m[1]+'/'+m[2]}
  for(const k of [...x.searchParams.keys()])if(PG_TRACK.test(k))x.searchParams.delete(k);x.hash='';x.hostname=x.hostname.toLowerCase();return x.toString().replace(/\?$/,'')}
{const _ck=clKey;clKey=function(u){const c=pgCanonUrl(u);let m=c.match(/^https:\/\/blog\.naver\.com\/([\w-]+)\/(\d+)/);if(m)return 'nb:'+m[1]+'/'+m[2];
  if(/^https?:\/\//i.test(c)&&!/^https:\/\/www\.(youtube\.com\/watch|instagram\.com\/(p|reel|tv)\/)/.test(c))return 'u:'+c.replace(/^https?:\/\/(www\.|m\.)?/i,'').replace(/\/+(?=\?|$)/,'');return _ck(c)}}
{const _mg2=igMerge;igMerge=function(h,items,first,via){if(!Array.isArray(items))return _mg2.apply(this,arguments);
  const P=igPosts(),byK=new Map();for(const p of P)if(p.a===h&&p.url&&!/#\d+$/.test(p.id))byK.set(clKey(p.url),p);const keep=[],upd=[];
  for(const it0 of items){if(!it0)continue;const it={...it0};if(it.url)it.url=pgCanonUrl(it.url);const split=/#\d+$/.test(String(it.id||''));if(!split&&typeof it.id==='string'&&/^https?:\/\//i.test(it.id))it.id=pgCanonUrl(it.id);
    const idLike=!split&&(!it.id||/^https?:\/\//i.test(String(it.id))||/^link:/.test(String(it.id)));/* 한 게시물을 여러 레시피로 나눈 글(…#2)은 건드리지 않아요 */
    const o=idLike&&it.url&&byK.get(clKey(it.url));
    if(o&&igHash(String(it.id||it.url||''))!==o.id.split(':').pop()){/* 같은 글이 다른 주소 모양으로 다시 들어옴 → 새로 만들지 않고 있던 글을 갱신 */
      if(via==='manual'&&it.cap&&!o.rx&&String(it.cap).length>String(o.cap||'').length+20){o.cap=String(it.cap).slice(0,2200);o.seen=false;upd.push(o)}continue}
    keep.push(it)}
  if(upd.length)igW(IGK.p,P);const A=[...arguments];A[1]=keep;const r=_mg2.apply(this,A)||[];return upd.length?[...r,...upd]:r}}

/* 2) 이모지 · 장식 기호: 1️⃣ → "1." (순서 번호), 🍳🔥✨▶★ 같은 장식은 줄 어디에 있든 지워요 */
const PG_KEYCAP=/([0-9])️?⃣/g,PG_DECO=/[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{25A0}-\u{25FF}\u{2600}-\u{27BF}\u{2900}-\u{297F}\u{2B00}-\u{2BFF}\u{3030}\u{303D}\u{3297}\u{3299}\u{E000}-\u{F8FF}\u{FE0F}\u{200D}\u{20E3}]/gu;
function pgEmoji(l){let s=String(l||'');if(!s)return s;s=s.replace(/^\s*([0-9])️?⃣\s*/,'$1. ').replace(/^\s*(🔟)\s*/u,'10. ').replace(PG_KEYCAP,'$1').replace(PG_DECO,' ');return s.replace(/[ \t]{2,}/g,' ')}
{const _sl2=socLine;socLine=function(l){return _sl2.call(this,pgEmoji(l))}}

/* 3) 부정 · 질문 · 고민 문장은 조리 순서가 아니에요 ("타지 않도록 저어 주세요"처럼 하라는 문장은 살려요) */
const PG_NEGQ=/((지|진)\s*(마세요|마요|마시고요|말아요|말기|마십시오)|(면|으면)\s*안\s*(돼요|돼|됩니다|되요)|(할|을|일|볼|갈|될|좋을|넣을|만들|먹을|해\s*볼|ㄹ)까요|어떨까요|어때요|(했|하|되|있|없)나요|인가요|일까|\?)\s*[.!~?♡♥]*\s*$/;
{const _gs2=gateStep;gateStep=function(s){if(PG_NEGQ.test(String(s||'').trim()))return false;return _gs2.apply(this,arguments)}}

/* 4) 조리 시간: 글에 「조리시간 5분 · 총 20분 · 10분 컷」이 있으면 그걸 먼저. 조회수 · 구독자 · 영상 길이 · "3분 전"은 빼요 */
function pgExplicitTime(cap){const s=String(cap||'');let m=s.match(/(조리|소요|요리|총|전체|준비\s*\+?\s*조리)\s*시간\s*[:：]?\s*(약\s*)?(\d{1,3})\s*(분|시간)(\s*(\d{1,2})\s*분)?/);
  if(m){const v=m[4]==='시간'?+m[3]*60+(+m[6]||0):+m[3];if(v>=3&&v<=240)return v}
  m=s.match(/(?:^|[\s(\[])(?:총\s*)?(\d{1,3})\s*분\s*(컷|완성|요리|레시피|만에)/);if(m&&+m[1]>=3&&+m[1]<=120)return +m[1];return 0}
const PG_TNOISE=[/(조회수|조회|구독자?|영상\s*길이|영상|재생\s*시간|재생|러닝\s*타임|업로드|라이브|스트리밍)\s*[^\s\d]{0,6}\s*\d[\d.,]*\s*(만|천)?\s*(분|시간|초|회|명)?/g,/\d+\s*(분|시간|초)\s*(전에?|짜리|영상|분량의\s*영상)/g,/\d+\s*(분|시간)\s*(컷|완성)/g];
{const _gd=gateDur;gateDur=function(s){let t=String(s||'');for(const re of PG_TNOISE)t=t.replace(re,' ');return _gd.call(this,t)}}
{const _gt=gateTime;gateTime=function(r){const g=_gt.apply(this,arguments);try{const ex=pgExplicitTime(typeof healCapOf==='function'?healCapOf(r):'');if(ex)return {t:Math.max(5,Math.min(180,ex)),wait:g?g.wait:0}}catch(e){}return g}}

/* 5) 저장 공간: 가득 차서 저장이 실패하면 → 레시피 아닌 오래된 글 · 정리된 글의 원문 · 오래된 글 순서로 줄이고 한 번 더 */
const pgQuota=e=>!!e&&(e.name==='QuotaExceededError'||e.name==='NS_ERROR_DOM_QUOTA_REACHED'||e.code===22||e.code===1014);
function pgPrunePosts(P,lv){if(!Array.isArray(P))return P;const now=Date.now(),old=t=>now-(+t||now)>14*864e5;
  const isRec=p=>{try{const o=igRecipe({...p});return !!o.r}catch(e){return true}};
  let L=P.filter(p=>p.saved||p.rx||!p.seen||!old(p.got||p.ts)||isRec(p));
  if(lv>=1)L=L.map(p=>p.rx&&p.cap&&p.cap.length>400?{...p,cap:p.cap.slice(0,400)}:p);
  if(lv>=2){const S=L.filter(p=>p.saved),O=L.filter(p=>!p.saved).sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,Math.max(60,Math.floor(L.length*0.6)));L=[...S,...O].sort((a,b)=>(b.ts||0)-(a.ts||0))}
  return L}
let PG_QWARN=0;
{const SP=Storage.prototype,_set=SP.setItem;let busy=false;
  SP.setItem=function(k,v){try{return _set.call(this,k,v)}catch(e){if(busy||!pgQuota(e))throw e;busy=true;
      try{for(let lv=0;lv<3;lv++){try{if(k===IGK.p){v=JSON.stringify(pgPrunePosts(JSON.parse(v),lv))}else{const cur=JSON.parse(localStorage.getItem(IGK.p)||'[]');_set.call(localStorage,IGK.p,JSON.stringify(pgPrunePosts(cur,lv)))}
          const r=_set.call(this,k,v);if(Date.now()-PG_QWARN>60000){PG_QWARN=Date.now();try{toast('폰 저장 공간이 부족해서 오래된 소셜 글을 정리했어요')}catch(x){}}return r}catch(e2){if(!pgQuota(e2))throw e2}}
        throw e}finally{busy=false}}}}

/* 6) 네트워크: 외부 읽기 도우미 · 미리보기는 20초가 넘으면 끊고, 오프라인이면 바로 알려요 */
const PG_EXT=/r\.jina\.ai|youtube\.com\/oembed|noembed\.com|instagram\.com\/(p|reel|tv)\/[\w-]+\/embed|allorigins|corsproxy|codetabs|rss\.app\/feeds/;
{const _f=window.fetch.bind(window);window.fetch=function(input,init){const u=typeof input==='string'?input:(input&&input.url)||'';if(!PG_EXT.test(u)||(init&&init.signal))return _f(input,init);
  if(navigator.onLine===false)return Promise.reject(new TypeError('인터넷 연결이 없어요'));const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);
  return _f(input,{...(init||{}),signal:c.signal}).finally(()=>clearTimeout(t))}}
const pgOffline=()=>navigator.onLine===false;
{const _ck2=igCheck;igCheck=async function(why){if(pgOffline()){if(why==='manual')toast('인터넷 연결이 없어요. 연결되면 다시 확인할게요');return 0}return _ck2.apply(this,arguments)}}
{const _sm2=igSmart;igSmart=async function(raw){if(pgOffline()&&/https?:\/\//.test(String(raw||''))){igMsg('인터넷 연결이 없어서 링크를 읽을 수 없어요. 연결되면 다시 붙여 넣어 주세요.');return}return _sm2.apply(this,arguments)}}
window.addEventListener('offline',()=>{try{toast('인터넷 연결이 끊겼어요 — 저장된 레시피는 그대로 볼 수 있어요')}catch(e){}});
window.addEventListener('online',()=>{try{igMaybe('online')}catch(e){}});
/* 이미지가 깨지면: 원래 대체 사진이 있는 곳(onerror)은 그대로, 없는 곳은 빈 상자로 */
document.addEventListener('error',e=>{const im=e.target;if(!im||im.tagName!=='IMG'||im.getAttribute('onerror')||im.dataset.pgerr)return;const src=im.currentSrc||im.src;
  setTimeout(()=>{if((im.currentSrc||im.src)===src&&im.complete&&!im.naturalWidth){im.dataset.pgerr='1';im.classList.add('pg-imgerr')}},60)},true);

/* 7) 파티: 같은 글(정규화한 키)의 파티 사본이 여럿이면 하나만 — 정리된 레시피(rx) > 앱이 읽은 레시피 > 최신 */
{const _dd=gateDedupe;gateDedupe=function(){let n=_dd.apply(this,arguments)||0;try{const P=igPosts(),G=new Map();
    for(const p of P){if(p.via!=='party'||!p.url||p.saved)continue;const k=clKey(p.url);const L=G.get(k)||[];L.push(p);G.set(k,L)}
    const rank=p=>(p.rx&&!p.rxp?3:p.rx?2:0)+(p.rx?0:(()=>{try{return igRecipe(p).r?1:0}catch(e){return 0}})());const drop=new Set();
    for(const L of G.values()){if(L.length<2)continue;L.sort((a,b)=>rank(b)-rank(a)||(b.ts||0)-(a.ts||0));L.slice(1).forEach(p=>drop.add(p.id))}
    if(drop.size){igW(IGK.p,P.filter(p=>!drop.has(p.id)));try{const H=igJ('fridge-chef-ig-hid',[])||[];localStorage.setItem('fridge-chef-ig-hid',JSON.stringify([...H,...drop].slice(-800)))}catch(e){}n+=drop.size}}catch(e){}return n}}

/* ══ v182 성능 · 발열 ══ */
/* 이미 읽은 글은 다시 읽지 않아요: 글 내용(원문 · 정리된 레시피 · 사진 · 계정)이 같으면 전에 만든 결과를 그대로 */
const PG_RC=new Map();
{const _rc=igRecipe;igRecipe=function(p){if(!p||p.__r!==undefined)return _rc.apply(this,arguments);
  let rxs='';try{rxs=p.rx?(typeof p.rx==='string'?p.rx:JSON.stringify(p.rx)):''}catch(e){}
  const c=PG_RC.get(p.id);if(c&&c.cap===p.cap&&c.rxs===rxs&&c.rxp===!!p.rxp&&c.a===p.a&&c.url===p.url&&c.img===p.img){try{Object.defineProperty(p,'__r',{value:c.o,enumerable:false,configurable:true})}catch(e){}return c.o}
  const o=_rc.apply(this,arguments);if(PG_RC.size>1500)PG_RC.clear();PG_RC.set(p.id,{cap:p.cap,rxs,rxp:!!p.rxp,a:p.a,url:p.url,img:p.img,o});return o}}
/* 하루 한 번 자동 확인은 첫 화면이 다 뜬 뒤(약 4초 후 · 한가할 때) */
{const _ck3=igCheck;igCheck=function(why){const t=performance.now();if(why!=='manual'&&t<4000){return new Promise(ok=>setTimeout(()=>pgIdle(()=>ok(_ck3.call(this,why))),4000-t))}return _ck3.apply(this,arguments)}}
/* 카드 사진은 보일 때 불러와요 */
{const _cd2=card;card=function(){return String(_cd2.apply(this,arguments)).replace(/<img(?![^>]*\bloading=)/g,'<img loading="lazy" decoding="async"')}}
/* 화면 밖이면 배경음악 · 효과음 엔진을 쉬게 하고, 돌아오면 이어서 */
let PG_BGM_WAS=false;
document.addEventListener('visibilitychange',()=>{try{if(document.hidden){PG_BGM_WAS=!!(typeof BGM!=='undefined'&&BGM.a&&!BGM.a.paused);if(PG_BGM_WAS)BGM.a.pause();if(typeof AC!=='undefined'&&AC&&AC.state==='running'&&!(typeof TIMERS!=='undefined'&&TIMERS.some(t=>t.run||t.done)))AC.suspend()}
  else{if(PG_BGM_WAS&&!BGM.muted){PG_BGM_WAS=false;const a=BGM.a;a&&a.play().catch(()=>{})}}}catch(e){}});

/* ══ v184 블로그 오류 4가지 ══ */
/* ① 레시피 판별: 실제 식재료 2가지 이상 + 조리 단계 2개 이상. 제목이 가전 · 후기 · 일상 글이면 재료/만드는 법 구조가 뚜렷할 때만 */
const PG_NONFOOD=/(가전|후기|리뷰|일상|언박싱|내돈내산|협찬|체험단|광고|추천템|살림템|인테리어|브이로그|vlog|생일|생신|파티|여행|나들이|육아|일기|데이트|맛집|카페\s*투어|쇼핑|하울|이사|청소|정리\s*수납|민원)/i;
const PG_RECIPE_SHAPE=/(^|\n)\s*[\[【<(]?\s*(재료|준비물|만드는\s*(법|방법)|조리\s*(법|순서|방법)|레시피)\s*[\]】>)]?\s*[:：]?/;
function pgRealIng(r,cap){if(PG_RECIPE_SHAPE.test(String(cap||'')))return (r.req||[]).length+(r.opt||[]).length;/* 재료 · 만드는 법이 따로 적힌 글은 적힌 재료를 모두 인정 */let n=0;for(const g of [...(r.req||[]),...(r.opt||[])]){if(String(g).split('|').some(x=>x&&(igKnown(x)||(typeof KNOWN!=='undefined'&&KNOWN.has(x)))))n++}return n}
{const _gok=gateOK;gateOK=function(r,cap){if(!_gok.apply(this,arguments))return false;try{const st=(r.steps||[]).length,real=pgRealIng(r,cap),c=String(cap||''),t=c.split('\n').find(l=>l.trim())||'';
    if(real<2||st<2)return false;
    if(PG_NONFOOD.test(String(r.name||'')))return false;
    if(PG_NONFOOD.test(t)&&!(st>=3&&real>=3&&PG_RECIPE_SHAPE.test(c)))return false}catch(e){}return true}}

/* ② 블로그 본문만: 글 제목 위(블로그 메뉴 · 프로필 · 카테고리)와 본문 끝 아래(공감 · 댓글 · 다른 글 목록)는 버리고, 주소 · 화면 문구 줄도 빼요 */
const PG_BLOG_END=/^(공감한 사람|공감\s*\d+|댓글\s*\d+|이 블로그 .{0,12}(카테고리 )?(인기)?\s*글|.{0,20}카테고리의 다른 글|이웃추가|이전\s*글|다음\s*글|맨\s*위로|블로그 앱|저작자 명시|copyright|태그\s*#)/i;
const PG_BLOG_LINE=/(^(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)[가-힣]*\s*[가-힣]+(시|구|군)\s|특별시|광역시|[가-힣]+구\s+[가-힣]+동(\s|$)|^(주소|장소|위치|영업\s*시간|전화|지도|길찾기|네이버\s*지도)\s*[:：]?|^민원$|^검색\s*MY\s*메뉴|^본문\s*기타\s*기능$)/;
function pgBlogBody(B){if(!B||!B.text)return B;let L=B.text.split('\n');const nt=s=>String(s||'').replace(/[\s=#*_\-]+/g,'');const tt=nt(B.title);
  if(tt){const i=L.findIndex((l,k)=>k<40&&nt(l)===tt);if(i>=0)L=L.slice(i+1)}
  const j=L.findIndex((l,k)=>k>=3&&PG_BLOG_END.test(l.trim()));if(j>0)L=L.slice(0,j);
  L=L.filter(l=>!PG_BLOG_LINE.test(l.trim()));return {...B,text:L.join('\n')}}
/* ③ 썸네일(v186 완화): 명확한 프로필(blogpfthumb · profile · avatar · buddy)과 작은 아이콘 · 배지(type=s… / f… 썸네일 · 이모티콘)만 빼요.
   배너는 「여러 글에 반복된 사진」으로만 판단해요(다른 글 2개 이상, 또는 다른 글에서도 첫 사진이었던 첫 사진). 본문 음식 사진은 그대로 써요. */
const PG_IMG_BAD=/(blogpfthumb|pfthumb|\/profile|profile[_.-]|avatar|buddy|emoticon|emoji|sticker|storep-phinf|ssl\.pstatic\.net\/static|blogimgs\.pstatic\.net|[?&]type=s\d{1,3}(?:_|&|$)|[?&]type=f\d{2,3}(?:_|&|$)|\/logo[._-]|favicon|spacer|blank\.gif)/i;
const pgImgK=u=>String(u||'').split('?')[0].replace(/^https?:\/\/[^/]+/,'');
const pgBlogOf=u=>{const m=String(u||'').match(/blog\.naver\.com\/([\w-]+)\//);if(m)return 'nb:'+m[1];try{return new URL(u).hostname}catch(e){return ''}};
function pgRepeated(P,blog,exceptUrl){const C=new Map(),ek=exceptUrl?clKey(exceptUrl):'';for(const p of P){if(!p.url||pgBlogOf(p.url)!==blog||(ek&&clKey(p.url)===ek))continue;/* v187: 같은 글(주소 모양만 다른 사본 포함)은 비교에서 빼요 */const L=[...new Set([p.img,...(p.imgs||[])].filter(Boolean).map(pgImgK))];
    L.forEach((u,i)=>{const o=C.get(u)||{n:0,first:0};o.n++;if(i===0)o.first++;C.set(u,o)})}return C}
const pgIsBanner=(rep,u,isFirst)=>{const o=rep.get(pgImgK(u));return !!o&&(o.n>=2||(isFirst&&o.first>=1))};
/* 한 번 배너로 확인된 사진은 블로그마다 기억해요(글에서 지워진 뒤에도) */
const PG_BAN='fridge-chef-pg-banner2';/* v187: 예전 판단(자기 사진을 배너로 잘못 본 것)은 버리고 새로 */const pgBans=()=>igJ(PG_BAN,{})||{};
function pgBan(blog,u){try{const M=pgBans(),k=pgImgK(u);const L=M[blog]||[];if(!L.includes(k)){L.push(k);M[blog]=L.slice(-30);localStorage.setItem(PG_BAN,JSON.stringify(M))}}catch(e){}}
function pgGoodImgs(list,rep,blog){const ban=new Set((pgBans()[blog]||[]));const L=[...new Set((list||[]).filter(Boolean))];const out=[];
  L.forEach((u,i)=>{if(PG_IMG_BAD.test(u))return;if(ban.has(pgImgK(u))||pgIsBanner(rep,u,i===0)){if(blog)pgBan(blog,u);return}out.push(u)});return out}
/* 본문에서 읽은 사진 목록(프로필 · 아이콘만 뺀 원래 순서)은 글에 같이 저장해요 → 나중에 배너를 다시 판단할 수 있게 */
const PG_RAW=new Map();
{const _sbr=socBlogRead;socBlogRead=async function(url){let B=await _sbr.apply(this,arguments);try{B=pgBlogBody(B);const blog=pgBlogOf(url),rep=pgRepeated(igPosts(),blog,socBlogUrl(url));
    const raw=(B.imgs||[]).filter(u=>!PG_IMG_BAD.test(u)),good=pgGoodImgs(raw,rep,blog);PG_RAW.set(socBlogUrl(url),raw);B={...B,imgs:raw,img:good[0]||''}}catch(e){}return B}}
{const _mg3=igMerge;igMerge=function(h,items){try{if(Array.isArray(items)&&pgIsBlog(h,''))items=items.map(it=>{const u=it&&it.url&&socBlogUrl(it.url),raw=u&&PG_RAW.get(u);return raw&&!(it.imgs&&it.imgs.length)?{...it,imgs:raw}:it})}catch(e){}const A=[...arguments];A[1]=items;return _mg3.apply(this,A)}}
/* 저장된 블로그 글: 사진 목록에서 프로필 · 배너가 아닌 첫 사진을 대표로. 목록이 없거나 쓸 사진이 없으면 본문을 한 번 다시 읽어요(차례로 한 글씩) */
const PG_RR='fridge-chef-pg-reread2',PG_RQ=[];let PG_RRUN=false,PG_RN=0;
function pgFixBlogImgs(){try{const P=igPosts();let n=0;const fixed=new Map(),need=[];
  for(const p of P){if(!pgIsBlog(p.a,p.url)||!p.url)continue;const blog=pgBlogOf(p.url),rep=pgRepeated(P,blog,p.url);
    const list=(p.imgs&&p.imgs.length?p.imgs:[p.img]).filter(Boolean);const good=pgGoodImgs(list,rep,blog);const ni=good[0]||'';
    if(ni!==(p.img||'')){fixed.set(p.url,{old:p.img,ni});p.img=ni;n++}
    if(!ni)need.push(p.id)}
  if(n){igW(IGK.p,P);IG_POOLSIG='';pgFixMy(fixed);try{igPool();igRender()}catch(e){}}
  for(const id of need)if(!PG_RQ.includes(id))PG_RQ.push(id);pgReread();return n}catch(e){return 0}}
function pgFixMy(fixed){let m=0;for(let i=0;i<MY.length;i++){const r=MY[i];const f=r&&r.src&&fixed.get(r.src);if(f&&(!r.img||r.img===f.old)){const o={...r};if(f.ni)o.img=f.ni;else delete o.img;MY[i]=o;m++}}if(m){saveMy();ALLING=null}}
async function pgReread(){if(PG_RRUN||navigator.onLine===false)return;PG_RRUN=true;const T=igJ(PG_RR,{})||{};let got=0;
  try{while(PG_RQ.length&&PG_RN<10){const id=PG_RQ.shift();const p=igPosts().find(x=>x.id===id);if(!p||!p.url||p.img)continue;if(Date.now()-(T[p.url]||0)<3*864e5)continue;
      T[p.url]=Date.now();PG_RN++;try{localStorage.setItem(PG_RR,JSON.stringify(T))}catch(e){}
      let B=null;try{B=await socBlogRead(socBlogUrl(p.url))}catch(e){}
      if(B&&B.imgs&&B.imgs.length){const P=igPosts(),q=P.find(x=>x.id===id);if(q){q.imgs=B.imgs;q.img=B.img||'';igW(IGK.p,P);IG_POOLSIG='';got++;
          try{const F=igJ(IGB_FULL,{})||{};if(F[q.url]&&B.img){F[q.url].i=B.img;localStorage.setItem(IGB_FULL,JSON.stringify(F))}}catch(e){}}}
      await new Promise(r=>setTimeout(r,1500))}}finally{PG_RRUN=false;if(got)pgFixBlogImgs()}}
setTimeout(()=>pgIdle(pgFixBlogImgs),5000);
{const _sbg=socBlog;socBlog=async function(){const r=await _sbg.apply(this,arguments);pgFixBlogImgs();return r}}
{const _ck4=igCheck;igCheck=async function(){const r=await _ck4.apply(this,arguments);pgFixBlogImgs();return r}}
/* ④ 재료 보완: 재료 칸에 주재료만 있고 조리 문장에 나오는 부재료(대파 · 마늘 · 두부 …)가 빠졌으면 채워요(기본 양념 · 물은 원래 빼요) */
const PG_SEAS=new Set(typeof CATS!=='undefined'?(CATS.find(c=>c[0]==='양념')||[0,[]])[1]:[]);
function pgFillIngs(r,cap){if(!r||r.kb||(r.req||[]).length>2)return false;/* 주재료만 한두 개 잡힌 경우에만 */const text=[...(r.steps||[])].join('\n')+'\n'+String(cap||'').split('\n').filter(l=>/(재료|준비|양념|넣|올려|뿌려|곁들)/.test(l)).join('\n');let ch=false;
  for(const g of KNOWN){if(g.length<2||BASIC.includes(g)||healHas(r,g))continue;const re=new RegExp('(^|[^가-힣])'+g.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^가-힣]|을|를|이|가|은|는|과|와|도|만|에|으로|로|랑|하고|까지|\\s)');
    if(!re.test(text))continue;if(g==='가지'&&/(한|두|세|네|몇|여러|\d)\s*가지/.test(text))continue;if(PG_SEAS.has(g))r.opt=[...(r.opt||[]),g];else r.req=[...(r.req||[]),g];ch=true}
  /* '파' · '쪽파' · '실파'는 냉장고의 대파로 */
  if(!healHas(r,'대파')&&!healHas(r,'쪽파')&&/(쪽파|실파|송송\s*썬\s*파|파\s*(를|도|와|랑|송송|약간|조금|한\s*줌|\d))/.test(text)){r.req=[...(r.req||[]),'대파'];ch=true}
  return ch}
{const _hrF=healRecipe;healRecipe=function(r){const a=_hrF.apply(this,arguments);let b=false;try{if(r&&healIsSoc(r)&&!r.rxAI)b=pgFillIngs(r,typeof healCapOf==='function'?healCapOf(r):'')}catch(e){}return a||b}}
{const _ibf=igBlogFollow;igBlogFollow=async function(){const r=await _ibf.apply(this,arguments);pgFixBlogImgs();return r}}

/* ══ v191 소셜 레시피 이름 ══ */
/* 제목에 음식 이름이 없을 때 재료 · 조리로 이름을 지어요: 마지막(완성) 조리법 기준 · 오븐 + 치즈/크림소스 → 그라탕 · 도우 + 토마토소스 + 치즈 → 피자.
   '도우 재료' · '메인 재료' 같은 머리말, 강력분 · 바질 같은 바탕 재료 · 허브는 이름에 쓰지 않아요("크림 볶음" · "강력분 피자" 같은 이름 방지) */
const PG_NAME_BASE=/^(강력분|중력분|박력분|밀가루|도우|반죽|이스트|드라이이스트|전분|부침가루|튀김가루|바질|타임|로즈마리|파슬리|딜|민트|고수|메인|토핑|크림|생크림|소스|양념|우유|버터|치즈|물|육수)(\s|$)/;
const PG_PROT=['닭다리살','닭가슴살','닭봉','닭날개','닭','삼겹살','목살','항정살','앞다리살','등갈비','갈비','차돌박이','우삼겹','소고기','돼지고기','오리','양고기','스팸','베이컨','소시지','햄','참치','연어','새우','오징어','낙지','쭈꾸미','주꾸미','문어','굴','대구살','대구','조개','홍합','바지락','전복','관자','가리비','꽃게','게살','고등어','삼치','갈치','명태','동태','코다리','장어','광어','도미','어묵','두부','계란','달걀','떡','만두','감자','고구마','단호박','애호박','가지','버섯','양배추','브로콜리','토마토','콩나물','숙주','시금치','배추','김치'];
function pgGuessName(r){const R=(r.req||[]).map(g=>String(g).split('|')[0]),St=r.steps||[],S=St.join(' '),T=R.join(' ')+' '+S;const has=k=>R.some(g=>g.includes(k))||T.includes(k);
  const oven=/(오븐|에어프라이어|에프에|에프로)/.test(S);
  if(oven&&/(도우|반죽|강력분|또띠아)/.test(T)&&/(토마토소스|피자소스|토마토 소스)/.test(T)&&/(치즈|모짜렐라)/.test(T))return /바질/.test(T)&&/(모짜렐라|생모짜)/.test(T)?'마르게리타 피자':'피자';
  const prot=PG_PROT.find(p=>R.some(g=>g===p||g.startsWith(p)))||'';
  if(oven&&/(치즈|크림소스|화이트소스|베샤멜|파마산)/.test(T)&&/(크림|우유|화이트소스|베샤멜)/.test(T))return (prot?prot+' ':'')+'그라탕';
  let meth='';for(let i=St.length-1;i>=0&&!meth;i--){const s=St[i];meth=/(구워|굽|구운)/.test(s)?(oven?'오븐구이':'구이'):/(볶아|볶은|볶다|볶으)/.test(s)?'볶음':/(끓여|끓이|끓인)/.test(s)?'끓임':/(졸여|조려|졸이)/.test(s)?'조림':/(튀겨|튀기)/.test(s)?'튀김':/(무쳐|무치|버무)/.test(s)?'무침':/(쪄|찜기)/.test(s)?'찜':/(부쳐|부치)/.test(s)?'전':''}
  if(!prot||!meth)return '';if(meth==='끓임'){const sauce=['고추장','된장','김치','순두부'].find(x=>has(x));return sauce?(prot&&prot!==sauce?prot+' ':'')+sauce+'찌개':prot+(has('미역')?' 미역국':' 국')}
  const sauce=['고추장','간장','된장','마라','카레','데리야끼','칠리'].find(x=>R.some(g=>g.startsWith(x)));return [sauce,prot,meth].filter(Boolean).join(' ')}
{const _hg=healGuess;healGuess=function(r){let g='';try{g=pgGuessName(r)}catch(e){}if(/(피자|그라탕)$/.test(g))return g;/* 오븐 요리는 먼저 */const o=_hg.apply(this,arguments);if(o&&!PG_NAME_HEAD.test(o)&&!PG_NAME_BASE.test(o))return o;return g||''}}
const PG_NAME_HEAD=/^(도우|메인|토핑|소스|양념|반죽|서브|베이스)(\s|$)|재료$|^(크림|치즈|버터|우유|강력분|밀가루)\s(볶음|구이|조림|무침|찜|튀김|요리)$/;
{const _hb=healBadName;healBadName=function(n){if(_hb.apply(this,arguments))return true;return PG_NAME_HEAD.test(String(n||'').trim())}}
{const _gni=gateNameIng;gateNameIng=function(r,n){const old=r.name;const ok=_gni.apply(this,arguments);if(ok&&PG_NAME_BASE.test(String(r.name||''))){r.name=old;return false}return ok}}
/* '도우 재료' · '메인 재료' · '크림 소스 재료' 같은 줄은 재료 머리말로 */
{const _sl3=socLine;socLine=function(l){const t=String(l||'').trim();const m=t.match(/^[\[【(<]?\s*([가-힣]{1,6}(?:\s?[가-힣]{1,4})?)\s*재료\s*[\]】)>]?\s*[:：]?\s*(.*)$/);
  if(m&&/^(도우|토핑|메인|서브|부|주|소스|크림\s?소스|양념|반죽|필링|드레싱|가니쉬|베이스|기본|추가|곁들임|튀김옷|육수)$/.test(m[1].trim()))if(m[2])return _sl3.call(this,'재료: '+m[2]);return _sl3.apply(this,arguments)}}
/* 이미 내 레시피에 저장된 소셜 레시피 중 이상한 이름(도우 재료 · 메인 재료 · 크림 볶음 …)은 새로 읽은 이름으로 바꿔요 */
setTimeout(()=>pgIdle(()=>{try{let m=0;for(let i=0;i<MY.length;i++){const r=MY[i];if(!r||!r.src||!isSocR(r))continue;const bad=PG_NAME_HEAD.test(String(r.name||'').trim())||/(^|\s)(강력분|밀가루|도우)\s/.test(String(r.name||''));if(!bad)continue;
    const p=clFind(r.src);const c=p&&igCardR(p);if(c&&c.name&&c.name!==r.name&&!PG_NAME_HEAD.test(c.name)){MY[i]={...r,name:c.name};m++}}if(m){saveMy();ALLING=null;try{render()}catch(e){}}}catch(e){}}),7000);

/* ══ v192 유튜브 채널(@핸들) 불러오기 강화 ══
   채널 번호(UC…)를 여러 길로 찾아요: 채널 페이지(HTML · 글자 · /videos · 모바일 · /about) → 페이지에 보이는 영상 하나에서 채널 번호 → 예전 사용자 이름 피드.
   찾은 번호는 기억해 두고, 공식 영상 피드(videos.xml)를 못 읽으면 채널 페이지의 최근 영상들을 하나씩 읽어 가져와요. */
const YT_HK='fridge-chef-yt-handles';
const ytChanIn=t=>{const s=String(t||'');const m=s.match(/"(?:channelId|externalId|browseId)"\s*:\s*"(UC[\w-]{22})"/)||s.match(/channel_id=(UC[\w-]{22})/)||s.match(/itemprop=["']?(?:identifier|channelId)["']?\s+content=["'](UC[\w-]{22})/)||s.match(/youtube\.com\/channel\/(UC[\w-]{22})/);return m?m[1]:''};
const ytVidsIn=t=>[...new Set([...String(t||'').matchAll(/(?:watch\?v=|\/shorts\/|youtu\.be\/|\/vi\/)([\w-]{11})/g)].map(m=>m[1]))];
async function ytJina(u,fmt){const h={'X-No-Cache':'true'};if(fmt)h['X-Return-Format']=fmt;const c=new AbortController(),tm=setTimeout(()=>c.abort(),20000);
  try{const r=await fetch('https://r.jina.ai/'+u,{headers:h,signal:c.signal});if(!r.ok)throw new Error('HTTP '+r.status);return await r.text()}finally{clearTimeout(tm)}}
const YT_VIDS=new Map();
async function ytResolve(u){const home=String(u).split(/[?#]/)[0].replace(/\/(videos|shorts|featured|streams|about|playlists|community)\/?$/,'').replace(/\/$/,'');
  const hm=home.match(/\/@([^/?#]+)/),handle=hm?decodeURIComponent(hm[1]):'';const M=igJ(YT_HK,{})||{};if(handle&&M[handle.toLowerCase()])return {chan:M[handle.toLowerCase()],home};
  const vids=[];let name='';
  const tries=[()=>igFetch(home),()=>ytJina(home,'html'),()=>ytJina(home),()=>ytJina(home+'/videos','html'),()=>ytJina(home.replace('://www.','://m.'),'html'),()=>ytJina(home+'/about')];
  for(const f of tries){let t='';try{t=String(await f())}catch(e){continue}const c=ytChanIn(t);if(!name)name=ytNameFromHtml(t)||((t.match(/^Title:\s*(.+?)\s*(?:-\s*YouTube)?$/m)||[])[1]||'');vids.push(...ytVidsIn(t));
    if(c){if(handle){M[handle.toLowerCase()]=c;try{localStorage.setItem(YT_HK,JSON.stringify(M))}catch(e){}}YT_VIDS.set(c,[...new Set(vids)]);return {chan:c,name,home}}}
  for(const v of [...new Set(vids)].slice(0,3)){try{const o=await ytVideoInfo(v);if(o&&o.chan){if(handle){M[handle.toLowerCase()]=o.chan;try{localStorage.setItem(YT_HK,JSON.stringify(M))}catch(e){}}YT_VIDS.set(o.chan,[...new Set(vids)]);return {chan:o.chan,name:name||o.name||'',home}}}catch(e){}}
  if(handle){try{const t=String(await igFetch(`https://www.youtube.com/feeds/videos.xml?user=${encodeURIComponent(handle)}`));const m=t.match(/<yt:channelId>(UC[\w-]{22})</)||t.match(/channel_id=(UC[\w-]{22})/);if(m)return {chan:m[1],name,home}}catch(e){}}
  return {chan:'',name,home,vids:[...new Set(vids)]}}
{const _ys=ytSmart;ytSmart=async function(u){const s=String(u||'');if(ytVid(s)||/\/channel\/UC[\w-]{22}/.test(s)||!/youtube\.com\/(@|c\/|user\/)/i.test(s))return _ys.apply(this,arguments);
  igMsg('유튜브 채널을 찾는 중…',1);const R=await ytResolve(s);
  if(R.chan)return _ys.call(this,`https://www.youtube.com/channel/${R.chan}`);
  if(R.vids&&R.vids.length){igMsg('채널 번호는 못 찾았지만 채널의 최근 영상을 하나씩 읽어 올게요…',1);let n=0;for(const v of R.vids.slice(0,6)){try{await _ys.call(this,`https://www.youtube.com/watch?v=${v}`);n++}catch(e){}}
    if(n)return}
  igMsg('채널을 찾지 못했어요. 유튜브 앱에서 이 채널의 <b>영상 하나</b>를 공유해서 넣어 주시면, 그 영상과 채널을 함께 불러올게요.');playSfx('error')}}
/* 공식 영상 피드를 못 읽으면 채널 페이지의 영상들로 */
{const _yf=ytFollow;ytFollow=async function(chan,name,home){try{return await _yf.apply(this,arguments)}catch(e){let V=YT_VIDS.get(chan)||[];
    if(!V.length){for(const u of [`https://www.youtube.com/channel/${chan}/videos`,home].filter(Boolean)){try{V=ytVidsIn(await ytJina(u));if(V.length)break}catch(x){}}}
    if(!V.length)throw e;const h='yt_'+chan.slice(2,14).toLowerCase();let A=igAccts();if(!A.some(a=>a.h===h)){if(A.length>=IG_MAXA)throw new Error(`계정은 ${IG_MAXA}개까지예요`);A.push({h,feed:ytFeedOf(chan),ok:0,err:'',name:name||'유튜브 채널',home:home||`https://www.youtube.com/channel/${chan}`,yt:1});igW(IGK.a,A)}
    const items=[];let an='';for(const v of V.slice(0,8)){try{const o=await ytVideoInfo(v);if(o&&o.name&&!an)an=o.name;if(o&&(o.title||o.desc))items.push({id:'yt:video:'+v,url:`https://www.youtube.com/watch?v=${v}`,cap:((o.title||'')+'\n'+(o.desc||'')).trim(),img:`https://i.ytimg.com/vi/${v}/hqdefault.jpg`,ts:Date.now()-items.length*60000})}catch(x){}}
    if(!items.length)throw e;const add=igMerge(h,items,true,'feed');igW(IGK.a,igAccts().map(a=>a.h===h?{...a,ok:Date.now(),err:'',name:(!name||a.name==='유튜브 채널')&&an?an:a.name}:a));return {h,items,add}}}}

/* ══ v197 소셜 레시피 이름 지킴이(배우는 방식) ══
   '도우 재료' · '<메인 재료>' · '🍕 토핑 재료 🍕' · '소스재료' · '양념장' 처럼 재료 머리말이 요리 이름으로 들어오지 않게 해요.
   ① 기호 · 이모지 · 괄호를 걷어 낸 뒤 판단해요.
   ② 배우기: 글을 읽을 때 '○○ 재료' 꼴의 줄을 머리말로 기억해(이 폰에 최대 200개) 다음부터 '○○' · '○○ 재료'는 이름으로 쓰지 않아요.
   ③ 이름이 머리말이면: 글 제목의 음식 이름 → 재료 · 마지막 조리법으로 지은 이름 → 본문 음식 이름 → 주재료 + 조리법 순서로 다시 지어요.
   ④ 이미 저장된 내 레시피 · 함께 쓰는 레시피 이름도 앱을 켤 때 한 번 고쳐요. */
const PG_HK='fridge-chef-name-heads';let PG_HEADS=null;
const pgHeads=()=>PG_HEADS||(PG_HEADS=new Set((()=>{try{return JSON.parse(localStorage.getItem(PG_HK)||'[]')}catch(e){return []}})()));
const PG_HEAD_BASE=/^(도우|메인|주|부|서브|토핑|소스|크림\s?소스|양념|양념장|반죽|필링|드레싱|가니쉬|베이스|기본|추가|곁들임|튀김옷|육수|국물|고명|마리네이드|밑간|재움|절임|시럽|글레이즈|소|속|주재료|부재료|준비|준비물|재료|양념재료|소스재료)$/;
const pgNameTxt=n=>String(n||'').replace(/\([^)]*\)|\[[^\]]*\]|【[^】]*】|<[^>]*>|《[^》]*》/g,m=>/재료/.test(m)?m.replace(/[()\[\]【】<>《》]/g,' '):' ').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const pgDishy=w=>{try{if(typeof HEAL_DISHEND!=='undefined'&&HEAL_DISHEND.test(w))return true;if(typeof socDishTok==='function'&&socDishTok(w))return true;return /(밥|면|국|탕|찌개|볶음|볶이|구이|조림|찜|전|무침|튀김|피자|파스타|샌드위치|샌디치|토스트|샐러드|덮밥|김밥|카레|스테이크|떡|만두|라면|우동|리조또|그라탕|빵|케이크|쿠키|수프|스프)$/.test(w)}catch(e){return false}};
function pgLearnHeads(cap){try{const H=pgHeads();let add=0;for(const l of String(cap||'').split('\n')){const t=pgNameTxt(l);if(!t||t.length>14)continue;const m=t.match(/^([가-힣]{1,6}(?:\s?[가-힣]{1,4})?)\s?재료(?:\s?\d.*)?$/);if(!m)continue;const w=m[1].replace(/\s/g,'');if(w.length<1||H.has(w))continue;/* 음식 이름('떡볶이 재료')은 배우지 않아요 */if(pgDishy(w))continue;H.add(w);add++}
  if(add){const L=[...H].slice(-200);PG_HEADS=new Set(L);try{localStorage.setItem(PG_HK,JSON.stringify(L))}catch(e){}}}catch(e){}}
function pgIsHead(n){const t=pgNameTxt(n);if(!t)return true;const z=t.replace(/\s/g,'');
  if(/재료(\s?\d.*)?$/.test(t)||/^(만드는\s?법|레시피|조리\s?순서|요리\s?순서|준비물|재료\s?준비)$/.test(t))return true;
  if(PG_HEAD_BASE.test(z)||PG_HEAD_BASE.test(t))return true;if(pgHeads().has(z))return true;
  if(PG_NAME_HEAD.test(t))return true;
  /* v209: '들어가보면' 같은 문장 조각 · '12월 주간 도시락 마무리 샌드위치 편' 같은 글 제목은 요리 이름이 아니에요 */
  if(/(보면|하면|으면|는데|니까|해서|하고서|어요|아요|해요|했어요|습니다|세요|봐요|봤어요|먹어|먹었어요|볼까요|해볼게요|드세요)$/.test(z))return true;
  if(/(주간|마무리|모음|브이로그|vlog|일주일|한주|편$)/i.test(z)&&z.length>=6)return true;return false}
function pgTitleDish(p){try{let t=String(p&&(p.title||'')||'');if(!t){const L=String(p&&p.cap||'').split('\n').map(x=>x.trim()).filter(Boolean);t=L[0]||''}
    t=t.replace(/\s*[:|]\s*네이버\s*블로그.*$/,'').replace(/\s*\|.*$/,'');let d='';try{d=socDish(t)}catch(e){}if(!d){try{d=healCapDish(t+'\n')}catch(e){}}
    d=String(d||'').trim();return d&&!pgIsHead(d)&&!healBadName(d)?d:''}catch(e){return ''}}
function pgFixName(r,p){if(!r||!pgIsHead(r.name))return false;const cap=p&&p.cap||'';const C=[()=>pgTitleDish(p),()=>pgGuessName(r),()=>healGuess(r),()=>healCapDish(cap)];
  for(const f of C){let n='';try{n=f()}catch(e){}n=String(n||'').trim();if(n&&!pgIsHead(n)&&!healBadName(n)&&n!==r.name){r.name=n;return true}}
  /* 마지막: 주재료 + 조리법 */const R=(r.req||[]).map(g=>String(g).split('|')[0]);const prot=PG_PROT.find(x=>R.some(g=>g===x||g.startsWith(x)))||R.find(g=>!PG_NAME_BASE.test(g)&&!PG_HEAD_BASE.test(g))||'';
  const S=(r.steps||[]).join(' ');const m=/(오븐|에어프라이어)/.test(S)?'오븐구이':/(구워|굽)/.test(S)?'구이':/볶/.test(S)?'볶음':/(끓|삶)/.test(S)?'국':/(무쳐|무치)/.test(S)?'무침':'요리';
  if(prot){r.name=prot+' '+m;return true}return false}
{const _rgN=igRecipe;igRecipe=function(p){if(p&&p.cap&&!p.__lh){try{pgLearnHeads(p.cap);p.__lh=1}catch(e){}}const o=_rgN.apply(this,arguments);try{if(o&&o.r&&pgIsHead(o.r.name)){const r={...o.r};if(pgFixName(r,p))return {...o,r}}}catch(e){}return o}}
{const _hbN=healBadName;healBadName=function(n){if(_hbN.apply(this,arguments))return true;try{return pgIsHead(n)}catch(e){return false}}}
/* 앱을 켤 때 한 번: 저장된 레시피 · 받아 둔 글의 이름 고치기 */
setTimeout(()=>pgIdle(()=>{try{const P=igPosts();for(const p of P)if(p.cap)pgLearnHeads(p.cap);let m=0,pc=0;
  for(let i=0;i<MY.length;i++){const r=MY[i];if(!r||!pgIsHead(r.name))continue;const p=(r.src&&clFind(r.src))||null;const c=p&&igCardR(p);if(c&&c.name&&!pgIsHead(c.name)){MY[i]={...r,name:c.name};m++;continue}
    const y={...r};if(pgFixName(y,p)){MY[i]=y;m++}}
  for(const p of P){if(p.rx&&p.rx.name&&pgIsHead(p.rx.name)){const y={...p.rx};if(pgFixName(y,p)){p.rx=y;delete p.__r;pc++}}else if(p.__r&&p.__r.r&&pgIsHead(p.__r.r.name)){delete p.__r;pc++}}
  if(pc){igW(IGK.p,P);IG_POOLSIG='';igPool()}if(m){saveMy();ALLING=null}if(m||pc){try{render();if(TAB==='insta')igRender()}catch(e){}}}catch(e){}}),7500);
/* 이름 다듬기(heal)가 끝난 뒤에도 한 번 더 확인 */
{const _hrN=healRecipe;healRecipe=function(r){const a=_hrN.apply(this,arguments);let b=false;try{if(r&&pgIsHead(r.name)){const p=r.igp?igPosts().find(x=>x.id===r.igp):(r.src?clFind(r.src):null);b=pgFixName(r,p)}}catch(e){}return a||b}}
