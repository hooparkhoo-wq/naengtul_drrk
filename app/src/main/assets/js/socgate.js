/* ── v159 소셜 레시피 검수 (모든 글 · 모든 읽기 방식에 공통으로 마지막에 한 번) ──
   글을 레시피로 바꾸는 방법(번호 목록 · 재료 목록 · 문장 · 유튜브 · 파티 공유)이 여러 가지라,
   어느 방법으로 읽었든 마지막에 같은 기준으로 검사해요.
   1) 조리 순서 한 줄씩: 요리 동작(볶다 · 끓이다 · 굽다 …)이 있어야 하고, 일상 · 후기 · 광고 문장(선물했습니다 · 구매해서 · 여러분 · 영상에도 나와 있는데 …)이면 빼요.
   2) 남은 조리 순서가 2줄 이상(또는 1줄 + 재료 3개 이상)일 때만 레시피로 인정해요. 광고 · 공구 글은 3줄 이상일 때만.
      모자라면 '레시피가 아닌 글'로 보내요(직접 열어서 저장할 수는 있어요).
   3) 이름이 「카레」「파스타」처럼 뭉뚱그린 한 낱말이면 글 속 < 제목 > · 해시태그 · 더 긴 음식 이름(원팬파스타)으로 바꿔요.
   4) 이미 자동 저장된 소셜 레시피도 같은 기준으로 다시 검사해서, 레시피가 아닌 글이면 내 레시피에서 빼요. */
const GATE_NARR=/(선물|구매|추천해\s*주|여러분|영상에(도|서)?\s*나와|나와\s*있는데|생일|매년|드셔\s*보|드셔보|할까\s*해|줄까\s*해|만들어\s*먹었|만들어먹었|사\s*먹|사먹|시켜\s*먹|주문|후기|맛집|협찬|광고|공구|할인|프로필|링크|댓글|팔로우|구독|촬영|업로드|이벤트|당첨|추첨|입맛\s*없|드신\s*분|궁금|알고리즘|초대|팝업|다녀왔|먹고\s*왔|보내\s*주셔|보내주셔|제품\s*제공)/;
const GATE_AD=/(#광고|\b광고\b|공구|협찬|할인|구매는|프로필\s*링크|제품\s*제공|제공\s*받|이벤트)/;
const GATE_GEN=/^(파스타|케이크|베이글|샌드위치|샌디치|토스트|볶음|국|탕|찌개|요리|빵|쿠키|샐러드|덮밥|볶음밥|라면|면|밥|죽|구이|조림|무침|전|찜|수프|스프|소스|카레|커리|브레드|디저트|간식|도시락|스테이크|전골|무스|퓨레|퓌레|크림|오믈렛|그라탕|리조또|피자|버거)$/;
function gateStep(s){s=String(s||'').trim();if(s.length<4||GATE_NARR.test(s))return false;
  if(/\s넣기$/.test(s)&&/(요|다|데|면|서|고|지|죠)\s+넣기$/.test(s))return false;
  const c=s.replace(/볶(음|이)/g,'');return (typeof PR_V!=='undefined'&&PR_V.test(c))||(typeof SOC_VERB!=='undefined'&&SOC_VERB.test(c))||/\s넣기$/.test(s)}
function gateFilter(r){if(!r||!Array.isArray(r.steps))return false;const j=r.steps.join('\u0001');r.steps=r.steps.map(x=>String(x||'').replace(/(\s*#[^\s#]+)+\s*$/,'').trim()).filter(gateStep);return r.steps.join('\u0001')!==j}
function gateOK(r,cap){if(!r)return false;if((r.req||[]).length>22)return false;/* v166: 재료 22개 넘게 붙은 건 여러 레시피가 한 덩어리로 읽힌 것 */const st=(r.steps||[]).length,rq=(r.req||[]).length,ad=GATE_AD.test(String(cap||''));
  if(ad)return st>=3;return st>=2||(st===1&&rq>=3)}
function gateName(r,cap){const n=String(r.name||'').trim();cap=String(cap||'');const gen=GATE_GEN.test(n.replace(/\s+/g,''));if(!gen)return false;if(!cap)return gateNameIng(r,n);
  const body=cap.replace(/#[^\s#]+/g,' '),C=[];
  for(const m of body.matchAll(/[<【\[「]\s*([^<>【】\[\]「」]{2,30}?)\s*[>】\]」]/g)){const t=typeof igTitleClean==='function'?igTitleClean(m[1]):m[1].trim();if(t&&t.length>=2&&t.length<=24&&!GATE_NARR.test(t))C.push(t)}
  for(const m of cap.matchAll(/#([가-힣]{3,12})/g)){const t=m[1].replace(/(레시피|만들기)$/,'');if(t.length>=3&&t.endsWith(n)&&t!==n)C.push(t)}
  for(const m of body.matchAll(new RegExp('([가-힣]{1,8})'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![가-힣])','g'))){const t=m[1]+n;if(!/(은|는|이|가|을|를|의|에|도|랑|와|과)$/.test(m[1]))C.push(t)}
  const best=C.find(t=>t.replace(/\s+/g,'').includes(n.replace(/\s+/g,'')))||C[0];if(best&&best!==n){r.name=best;return true}return gateNameIng(r,n)}
/* 글이 없을 때(유튜브 · 파티 공유): 「스테이크」 → 첫 조리 순서에 나오는 주재료를 붙여 「감자 스테이크」 */
function gateNameIng(r,n){const st=(r.steps||[]).join(' ');const M=(r.req||[]).map(g=>String(g).split('|')[0]).filter(g=>g&&!/(간장|소금|설탕|후추|오일|유$|버터|크림|치즈|우유|마늘|양파|파$|물$|소스|가루|식초|꿀|맛술|육수|스톡)/.test(g)&&!n.includes(g));
  const m=M.map(g=>[g,st.indexOf(g)]).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1])[0];const g=m?m[0]:M[0];if(g&&g.length<=6){r.name=g+' '+n;return true}return false}
/* 재료 다듬기: '알룰로스나꿀' → 알룰로스|꿀, '두 가지로'의 가지 같은 말은 재료가 아니에요 */
Object.assign(HEAL_AL,{'올리브오일':'올리브유','엑스트라버진올리브오일':'올리브유','드라이토마토':'선드라이토마토','썬드라이토마토':'선드라이토마토'});
{const _ho=healOne;healOne=function(x){let s=String(x||'').replace(/\s+/g,'');
  if(/[\[\]【】<>]|만드는법|조리법|조리순서|레시피|^재료|^양념장?$|^소스$/.test(s))return '';
  s=s.replace(/^(갈아준|갈아낸|다진|채썬|썬|삶은|볶은|구운|익힌|데친|불린|으깬|녹인|송송썬|잘게썬)(?=[가-힣]{1,})/,'').replace(/(정육|순살|슬라이스)$/,'');if(!s)return '';x=s;if(/^(사방|팔방|원작|기본|준비)$/.test(s))return '';const m=s.match(/^([가-힣]{2,})(?:나|또는|이나)([가-힣]{1,})$/);if(m){const a=_ho(m[1]),b=_ho(m[2]);if(a&&b&&igKnown(a)&&igKnown(b))return a+'|'+b}return _ho.apply(this,arguments)}}
{const _pi=prIngs;prIngs=function(sent){const s=String(sent||'').replace(/(한|두|세|네|다섯|여러|몇|\d+)\s*가지/g,' ').replace(/(한|두)\s*김(?![가-힣])/g,' ').replace(/김이\s*(나|오르|빠)/g,' ');return _pi.call(this,s)}}
/* 글에 '재료' 목록이 줄마다 있으면 그 줄을 기준으로 재료를 맞춰요: 목록에 있는데 빠진 재료(우동 건더기스프)는 채우고,
   한 줄이 낱말마다 쪼개진 것(청수 · 우동다시)은 한 재료로 합쳐요 */
function gateIngLines(cap){const L=String(cap||'').split('\n');const a=L.findIndex(x=>/^\s*(재료|재료\s*준비|\[재료\])\s*$/.test(x));if(a<0)return [];const out=[];
  for(let i=a+1;i<L.length;i++){const x=L[i].trim();if(/^(조리\s*순서|만드는\s*법|레시피|만들기)/.test(x)||/^\d{1,2}[.)]/.test(x))break;if(/^(양념장|양념|소스|드레싱|토핑|반죽|육수|고명|기타|선택|밑간)$/.test(x))continue;
    const n=x.split(/\s+or\s+|\s*\/\s*|\s+또는\s+/)[0].replace(/\([^)]*\)/g,' ').replace(/\d[\d./~-]*\s*(kg|g|ml|L|l|T|t|컵|큰술|작은술|스푼|숟가락|개|봉지|봉|대|줌|꼬집|장|쪽|알|팩|모|cm|mm|인분)?/g,' ').replace(/(약간|한\s*줌|한\s*꼬집|두\s*꼬집|조금|적당량|듬뿍|취향껏|반\s*개|반)(?=\s|$)/g,' ').replace(/\s+/g,' ').trim();
    /* v199: '소금 만드는 방법'처럼 재료 뒤에 다음 칸 제목이 붙은 줄은 앞 재료만 남기고 재료 칸을 끝내요 */
    const hw=n.search(/(만드는|만들기|만드|방법|레시피|조리\s*순서)/);if(hw>=0){const pre=n.slice(0,hw).trim();if(pre&&/[가-힣]/.test(pre))out.push(pre);break}
    if(n&&/[가-힣]/.test(n)&&n.length<=14)out.push(n)}return out}
function gateIngs(r,cap){const LN=gateIngLines(cap);if(!LN.length)return false;let ch=false;const B=typeof BASIC!=='undefined'?BASIC:[];
  const flat=()=>(r.req||[]).flatMap(g=>String(g).split('|'));
  for(const line of LN){const sq=line.replace(/\s+/g,'');if(/^(물|소금|후추|설탕|식용유|깨|통깨)$/.test(sq)||B.includes(sq))continue;
    const hit=flat().filter(g=>g.length>=1&&sq.includes(String(g).replace(/\s+/g,'')));
    const unk=hit.filter(g=>!igKnown(g));
    if(unk.length>=2&&unk.length===hit.length){r.req=(r.req||[]).filter(g=>!unk.includes(g));r.req.push(line);ch=true;continue}
    if(!hit.length){let k='';try{k=healOne(line)}catch(e){}const nm=k||line;if(!healHas(r,nm)&&!flat().some(g=>String(g).replace(/\s+/g,'')===nm.replace(/\s+/g,''))){r.req=[...(r.req||[]),nm];ch=true}}}
  if((r.req||[]).includes('스파게티면')&&r.req.includes('파스타면')){r.req=r.req.filter(g=>g!=='파스타면');ch=true}
  return ch}
/* 읽을 때마다: 정리(heal) 전에 조리 순서부터 걸러야 기본 조리법 채우기가 엉뚱한 글에 붙지 않아요 */
{const _hr=healRecipe;healRecipe=function(r){const a=gateFilter(r);const b=_hr.apply(this,arguments);let c=false;try{const cp=healCapOf(r);c=gateName(r,cp);c=gateIngs(r,cp)||c}catch(e){}return a||b||c}}
function gateApply(o,p){try{if(o&&o.r){gateFilter(o.r);const cap=p&&p.cap&&p.cap!=='x'?p.cap:healCapOf(o.r);if(!gateOK(o.r,cap)){o.draft=o.draft||o.r;o.r=null}}}catch(e){}return o}
{const _sp=socParse;socParse=function(p){return gateApply(_sp.apply(this,arguments),p)}}
{const _ir=igRecipe;igRecipe=function(p){return gateApply(_ir.apply(this,arguments),p)}}
/* 걸리는 시간: 조리 순서에 적힌 시간(분 · 시간)을 더하고, 시간이 없는 단계는 2분씩 + 준비 3분.
   재우기 · 숙성 · 냉장 · 불리기처럼 기다리기만 하는 긴 시간은 빼요(그건 팁으로). 원래 적힌 시간이 아니라 순서로 다시 계산해요. */
function gateDur(s){let m=0;const t=String(s||'');for(const x of t.matchAll(/(\d+(?:\.\d+)?)\s*(?:~\s*\d+(?:\.\d+)?\s*)?(시간|분|초)/g)){const v=+x[1];m+=x[2]==='시간'?v*60:x[2]==='초'?v/60:v}
  if(/하룻밤|하루/.test(t)&&/(숙성|냉장|재우|재워|굳히|굳혀|휴지|발효)/.test(t))m+=600;return m}
function gateTime(r){const st=r.steps||[];if(!st.length)return 0;let act=0,wait=0;
  for(const s of st){const d=gateDur(s);if(!d){act+=2;continue}if(/(숙성|재우|재워|냉장|냉동|불려|불리|굳히|굳혀|식혀|식히|휴지|발효|해동|절여|절이)/.test(s)&&d>=15)wait+=d;else act+=d}
  const t=Math.max(5,Math.min(180,Math.ceil((act+3)/5)*5));return {t,wait}}
{const _hr2=healRecipe;healRecipe=function(r){const ch=_hr2.apply(this,arguments);let c=false;try{if(r&&healIsSoc(r)&&(r.steps||[]).length){const g=gateTime(r);if(g&&r.time!==g.t){r.time=g.t;c=true}
  if(g&&g.wait>=30&&!/기다리는 시간/.test(r.tip||'')){r.tip=((r.tip?r.tip+' · ':'')+`기다리는 시간 약 ${g.wait>=120?Math.round(g.wait/60)+'시간':Math.round(g.wait)+'분'} 별도`).slice(0,220);c=true}}
  if(r&&r.from&&igIsYt(r.from)){const p=`${igWho(r.from)} 유튜브 레시피`;if(r.point!==p&&/유튜브 레시피$/.test(r.point||'')){r.point=p;c=true}}}catch(e){}return ch||c}}
/* 유튜브 채널 이름이 「유튜브」로만 저장된 경우 채널 새 글 목록 제목으로 고쳐요 */
async function gateYtNames(){try{const A=igAccts();let ch=false;for(const a of A){if(!igIsYt(a.h)||(a.name&&!/^(유튜브|유튜브 채널|YouTube)$/i.test(a.name)))continue;
    try{const t=String(await igFetch(a.feed));const m=t.match(/<title>([^<]{1,60})<\/title>/);if(m){a.name=m[1].replace(/&amp;/g,'&').trim();ch=true}}catch(e){}}
  if(ch){igW(IGK.a,A);IG_POOLSIG='';for(const p of igPosts())try{delete p.__r}catch(e){}igPool();healMy();saveMy();try{render();igRender()}catch(e){}}}catch(e){}}
setTimeout(gateYtNames,3000);
/* 이미 자동 저장된 소셜 레시피 다시 검사 */
function gateMy(){try{let out=0;const P=igPosts();let pch=false;
  MY=MY.filter(r=>{if(!r||!String(r.id||'').startsWith('my-ig-')||!healIsSoc(r))return true;gateFilter(r);const cap=healCapOf(r);if(gateOK(r,cap))return true;out++;
    for(const p of P)if(p.saved===r.id){p.saved='';pch=true}return false});
  if(pch)igW(IGK.p,P);if(out){saveMy();ALLING=null;try{renderCats();render();igRender()}catch(e){}}return out}catch(e){return 0}}
{const _ck=igCheck;igCheck=async function(){const r=await _ck.apply(this,arguments);gateMy();return r}}
setTimeout(gateMy,2200);
/* v165: 앱을 열 때 정리는 화면이 뜬 뒤 한 번만 (소셜 탭을 보고 있을 때만 소셜 목록을 다시 그려요) */
setTimeout(()=>{try{IG_POOLSIG='';igPool();healPool();healMy();render();if(typeof TAB!=='undefined'&&TAB==='insta')igRender()}catch(e){}},30);
/* ── v166 ── */
['시오콘부','갑오징어','오징어','쭈꾸미','주꾸미','낙지','명란','콘옥수수'].forEach(x=>{try{PR_EXTRA.add(x)}catch(e){}});
/* 이름: 「고민이라면」처럼 문장 조각은 이름이 아니에요 · 「계란 요리」처럼 '요리'로 끝나면 뭉뚱그린 이름 */
{const _b=healBadName;healBadName=function(n){const t=String(n||'').trim();if(/(고민|걱정|생각|궁금|필요|원한|싶)(이)?라면$|(하신다면|이라면서|하려면|라도)$/.test(t))return true;return _b.apply(this,arguments)}}
/* 영상 · 글 제목 끝의 음식 낱말 묶음: 「천연 위고비! 편스토랑 야노시호 시오콘부 계란」 → 「시오콘부 계란」 */
function gateTitleRun(cap){const L=String(cap||'').split('\n').map(x=>x.trim()).find(Boolean)||'';if(!L||L.length>80)return '';
  const seg=L.split(/[!?|·:：\-–—~]+/).map(x=>x.replace(/[\[\]()【】<>#"'“”‘’]/g,' ').trim()).filter(Boolean).pop()||'';const W=seg.split(/\s+/).filter(Boolean);const R=[];
  for(let i=W.length-1;i>=0&&R.length<4;i--){const w=W[i].replace(/[^가-힣A-Za-z]/g,'');if(!w)break;const food=igKnown(w)||PR_EXTRA.has(w)||!!socDishTok(w)||IGE_DISHW.test(w);if(!food)break;R.unshift(w)}
  if(!R.length)return '';const s=R.join(' ');if(R.length===1&&!socDishTok(R[0])&&!IGE_DISHW.test(R[0]))return '';return s.length>=3?s:''}
{const _cd=healCapDish;healCapDish=function(cap){const t=gateTitleRun(cap);if(t)return t;return _cd.apply(this,arguments)}}
{const _gn=gateName;gateName=function(r,cap){const n=String(r.name||'').trim();if(cap&&/\s요리$/.test(n)){const t=gateTitleRun(cap);if(t&&t!==n){r.name=t;return true}}
  /* 「아름다워 시나몬 바나나 오픈 토스트」: 맨 앞 감탄 낱말 떼기 */
  const m=n.match(/^([가-힣]+(워|와|요|다|네|당|지|아|어|군|구나))\s+(.+)$/);if(m&&m[3].split(/\s+/).length>=2&&!igKnown(m[1])){r.name=m[3];_gn.call(this,r,cap);return true}
  return _gn.apply(this,arguments)}}
/* 재료: 「올리기」「넣기」처럼 동작 말은 재료가 아니에요 */
{const _ho2=healOne;healOne=function(x){const s=String(x||'').replace(/\s+/g,'');if(/(올리기|넣기|뿌리기|굽기|볶기|섞기|하기|주기|두기|담기|바르기|썰기)$/.test(s)&&!igKnown(s))return '';return _ho2.apply(this,arguments)}}
/* 파티로 받은 글 중 낡은 해석: 같은 주소 글을 내 폰이 직접 읽었거나(나눠 읽은 '#1 #2' 글이 있으면) 파티 사본은 빼요.
   예전 버전이 여러 레시피를 한 덩어리로 읽어 나눠 준 글(재료 30개짜리 「감자 샌디치」 등)이 다시 보이던 문제 */
function gateDedupe(){try{const P=igPosts();const byUrl=new Map();for(const p of P){if(!p.url)continue;const k=typeof clKey==='function'?clKey(p.url):p.url;const L=byUrl.get(k)||[];L.push(p);byUrl.set(k,L)}
  const drop=new Set();for(const L of byUrl.values()){if(L.length<2)continue;const split=L.some(p=>/#\d+$/.test(p.id));const own=L.some(p=>p.via!=='party');
    for(const p of L){if(p.saved)continue;if(p.via==='party'&&!(p.rx&&!p.rxp)&&own)drop.add(p.id);else if(split&&!/#\d+$/.test(p.id)&&!(p.rx&&!p.rxp))drop.add(p.id)}}
  if(!drop.size)return 0;igW(IGK.p,P.filter(p=>!drop.has(p.id)));try{const H=igJ('fridge-chef-ig-hid',[])||[];localStorage.setItem('fridge-chef-ig-hid',JSON.stringify([...H,...drop].slice(-800)))}catch(e){}
  return drop.size}catch(e){return 0}}
{const _ip2=igPool;igPool=function(){if(gateDedupe())IG_POOLSIG='';return _ip2.apply(this,arguments)}}
/* 유튜브 채널 이름: 새 글 목록으로 못 받으면 영상 하나의 oEmbed(작성자 이름)로 받아요. 팔로우 목록에 없는 파티원 채널도 이름을 기억해요 */
const YTN_K='fridge-chef-yt-names';
{const _w=igWho;igWho=function(h){const s=_w.apply(this,arguments);try{if(igIsYt(h)&&/^▶ (유튜브|유튜브 채널)?$/.test(s.trim())){const m=igJ(YTN_K,{})||{};if(m[h])return '▶ '+m[h]}}catch(e){}return s}}
async function gateYtNames2(){try{const M=igJ(YTN_K,{})||{};const A=igAccts();const need=new Set();
  for(const p of igPosts()){if(!igIsYt(p.a)||M[p.a])continue;const a=A.find(x=>x.h===p.a);if(a&&a.name&&!/^(유튜브|유튜브 채널|YouTube)$/i.test(a.name))continue;need.add(p.a)}
  let ch=false;for(const h of need){const p=igPosts().find(q=>q.a===h&&/youtu/.test(q.url||''));if(!p)continue;
    try{const r=await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(p.url)}&format=json`);if(!r.ok)continue;const j=await r.json();const nm=String(j.author_name||'').trim().slice(0,40);
      if(nm){M[h]=nm;ch=true;const B=igAccts();const a=B.find(x=>x.h===h);if(a&&(!a.name||/^(유튜브|유튜브 채널|YouTube)$/i.test(a.name))){a.name=nm;igW(IGK.a,B)}}}catch(e){}}
  if(ch){localStorage.setItem(YTN_K,JSON.stringify(M));IG_POOLSIG='';igPool();healMy();saveMy();try{render();if(TAB==='insta')igRender()}catch(e){}}}catch(e){}}
setTimeout(gateYtNames2,4500);
/* 「고추장 요리」처럼 '요리'로 끝나는 이름(글 제목에서도 못 찾았을 때): 양념 + 주재료 + 조리법 → 「고추장 갑오징어 볶음」 */
function gateNameMethod(r){const st=(r.steps||[]).join(' ');const S=(r.req||[]).map(g=>String(g).split('|')[0]);
  const M=S.find(g=>!/(간장|고추장|된장|소금|설탕|후추|오일|유$|버터|크림|치즈|우유|마늘|양파|파$|대파|물$|소스|가루|식초|꿀|맛술|물엿|올리고당|육수|스톡|깨|참기름|굴소스|케첩|마요)/.test(g));if(!M)return '';
  const how=/볶/.test(st)?'볶음':/(구워|굽|구이)/.test(st)?'구이':/(조려|졸|조림)/.test(st)?'조림':/(무쳐|버무|무침)/.test(st)?'무침':/(쪄|찜)/.test(st)?'찜':/(튀겨|튀김)/.test(st)?'튀김':/(삶|데쳐)/.test(st)?'수육':'';
  if(!how)return '';const sauce=S.find(g=>/^(고추장|간장|된장|굴소스)$/.test(g));return [sauce,M,how].filter(Boolean).join(' ')}
{const _gn2=gateName;gateName=function(r,cap){const c=_gn2.apply(this,arguments);const n=String(r.name||'').trim();if(/(^|\s)요리$/.test(n)){const t=gateNameMethod(r);if(t&&t!==n){r.name=t;return true}}return c}}

/* v170: 「스칼렛 파스타 레시피 재료 …」처럼 '재료' 머리말 바로 앞 「○○ 레시피」를 이름으로 */
Object.assign(HEAL_AL,{'스파케티면':'스파게티면','스파게티':'스파게티면'});
{const _cd2=healCapDish;healCapDish=function(cap){const m=String(cap||'').match(/([가-힣]{1,8}(?:\s[가-힣]{1,8}){0,3})\s*레시피\s*\n?\s*재료/);
  if(m){const W=m[1].split(/\s+/);for(let k=Math.min(4,W.length);k>=1;k--){const t=W.slice(-k).join(' ');const L=W[W.length-1];if((socDishTok(L)||HEAL_DISHEND.test(L))&&!healBadName(t))return t}}
  return _cd2.apply(this,arguments)}}
/* v173: 「차돌박이」「오이」처럼 '이'로 끝나는 재료를 조사(…이)로 보고 지우던 것 → 앞부분이 아는 재료일 때만 조사로 봐요 */
{const _ho3=healOne;healOne=function(x){const r=_ho3.apply(this,arguments);if(r)return r;const s=String(x||'').replace(/\s+/g,'');
  if(/^[가-힣]{2,8}이$/.test(s)&&!igKnown(s.slice(0,-1))&&!HEAL_JUNK.test(s)&&!/(같이|많이|깊이|높이|길이|넓이|조금씩이|사이|위에이)$/.test(s))return HEAL_AL[s]||s;return r}}
