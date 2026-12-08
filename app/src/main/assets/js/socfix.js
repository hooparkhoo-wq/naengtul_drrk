/* ── v117 소셜 손보기 ──
   ① 「계정·설정」 안 버튼 · 팔로우 목록이 잘 안 눌리던 것:
      자동 확인(1~15분)이나 파티 동기화로 소셜 화면이 다시 그려지는 순간에 손가락이 닿으면, 누르던 버튼이 새 버튼으로 바뀌어 눌림이 사라졌어요.
      → 손가락이 화면에 닿아 있거나 입력칸 · 선택칸을 쓰는 동안에는 다시 그리기를 잠깐 미뤄요. 버튼 · 링크 · 접힌 칸도 손가락 크기만큼 크게.
   ② 영어가 같이 적힌 재료(감자Potatoes · 닭다리살 Chicken thigh 500g): 영어 번역은 빼고 한글 이름으로 읽어요.
      그래서 냉장고 재료와 맞춰지고, 이름이 길어서 빠지던 재료(닭다리살 · 로즈마리 …)도 들어가요. 저장해 둔 레시피도 다시 정리해요.
   ③ 레시피 이름: 「예비 신부 밥 두 공기 먹게 하는 법」처럼 영상 제목(낚시 문구)이면, 글 · 해시태그 · 조리 순서에서 음식 이름을 찾아
      카드에 짧게 보여 줘요(계란장 · 치킨 …). 그래도 없으면 주재료로 「계란 · 대파 요리」처럼 보여 줘요. */

/* ── ① 다시 그리기 미루기 ── */
const IGG={down:0,ev:false,t:0};
window.addEventListener('pointerdown',e=>{if(IG_SEC.contains(e.target))IGG.down=Date.now()},true);
const iggUp=()=>{if(!IGG.down)return;IGG.down=0};
window.addEventListener('pointerup',iggUp,true);window.addEventListener('pointercancel',iggUp,true);
for(const t of ['click','change','input','submit','keydown'])window.addEventListener(t,()=>{IGG.ev=true;setTimeout(()=>IGG.ev=false,0)},true);
function iggBusy(){if(IGG.ev)return false;/* 버튼을 누른 결과로 다시 그리는 건 바로 */
  if(IGG.down&&Date.now()-IGG.down<4000)return true;
  const a=document.activeElement;return !!(a&&a!==document.body&&IG_SEC.contains(a)&&/^(SELECT|INPUT|TEXTAREA)$/.test(a.tagName)&&(!IGG.f||IGG.f.el!==a||Date.now()-IGG.f.t<15000))}
document.addEventListener('focusin',e=>{IGG.f={el:e.target,t:Date.now()}});
{const _igr=igRender;igRender=function(){if(iggBusy()){clearTimeout(IGG.t);IGG.t=setTimeout(()=>igRender(),500);return}return _igr.apply(this,arguments)}}

/* ── ② 한글 뒤 영어 번역 빼기 ── */
const SOC_EN=/(?<=[가-힣).,!~]\s*)[A-Za-z][A-Za-z'’&-]*(?:[ \t,]+[A-Za-z][A-Za-z'’&-]*)*[.!]?/g;
const socDeEn=s=>String(s||'').split(/\r?\n/).map(l=>/[가-힣]/.test(l)?l.replace(SOC_EN,' ').replace(/[ \t]+([,.])/g,'$1').replace(/[ \t]{2,}/g,' ').replace(/[ \t,]+$/,''):l).join('\n');
const socStepFix=s=>String(s||'').replace(/(세요|어요|아요|해요|워요|줘요|니다|져요|와요|돼요|봐요)(?=[가-힣])/g,'$1. ').replace(/\s{2,}/g,' ').trim();
{const _sp=socParse;socParse=function(p){const o=_sp.call(this,{...p,cap:socDeEn(p&&p.cap)});
  for(const x of [o&&o.r,o&&o.draft])if(x&&Array.isArray(x.steps))x.steps=x.steps.map(socStepFix);return o}}
/* 이미 저장한 레시피: 원문이 남아 있으면 다시 정리, 없으면 재료 이름만 정리 */
(function(){const bad=x=>/[가-힣][A-Za-z]{2,}/.test(String(x));let ch=0;
  const P0=igPosts();for(const p of P0){if(p.rx||socEmbH(p.a))continue;const m=MY[socMyIdxOfPost(P0,p)];
    if(m&&([...(m.req||[]),...(m.opt||[])].some(bad)||/[가-힣][A-Za-z]{3,}/.test((m.steps||[]).join(' '))||(m.steps||[]).some(s=>/(세요|니다)(?=[가-힣])/.test(s)))){if(socResave(p.id))ch++}}
  for(const m of MY){let c=false;for(const k of ['req','opt'])if(Array.isArray(m[k])&&m[k].some(bad)){m[k]=[...new Set(m[k].map(g=>String(g).split('|').map(x=>bad(x)?ingClean(x)||x:x).join('|')))].filter(g=>!BASIC.includes(g));c=true}
    if(Array.isArray(m.steps)&&m.steps.some(s=>/(세요|니다)(?=[가-힣])/.test(s))){m.steps=m.steps.map(socStepFix);c=true}if(c)ch++}
  if(ch){saveMy();ALLING=null}
  IG_POOLSIG='';igPool();igRender();typeof render==='function'&&render()})();

/* ── ③ 음식 이름 찾기 (v118: 앞말까지 · 더 긴 이름 우선) ──
   「연말요리 초간단 단호박 그라탕」 + 글의 「단호박 크림 그라탕」 → 단호박 크림 그라탕
   「…파스타」 + 글의 「김파스타」 → 김파스타 · 찜닭 · 부타동처럼 「~닭 · ~동」으로 끝나는 이름도 알아봐요. */
const DISH2=/([가-힣]{1,4}국물|베이글|샌디치|브레드|타르트|스콘|파니니|크로플|와플|팬케이크|포카치아|바게트|오픈토스트|찜닭|닭찜|안동찜닭|닭강정|백숙|삼계탕|(부타|규|텐|가츠|카츠|사케|오야코|에비|돈|차슈|우나|스테이크|연어|참치|명란|마파)동|볶음밥|비빔밥|김밥|덮밥|솥밥|주먹밥|[가-힣]{2,}밥|칼국수|국수|라면|라볶이|우동|냉면|쫄면|짜장면?|짬뽕|파스타|스파게티|리조또|전골|찌개|국|탕|볶음|무침|나물|부침개|전|찜|조림|구이|죽|떡볶이|떡국|만두|샐러드|샌드위치|토스트|김치|깍두기|겉절이|생채|장아찌|절임|피클|카레|커리|스테이크|수프|스프|쌈|말이|튀김|강정|케이크|쿠키|머핀|빵|라떼|에이드|스무디|그라탕|덮죽|오믈렛|오므라이스|볶음면|비빔면|잡채|수육|보쌈|족발|제육|불고기|갈비|닭갈비|닭볶음탕|계란말이|계란찜|치킨|포테이토|감바스|타코|부리또|버거|피자|냉채|동그랑땡|탕수육|마라탕|크림|롤|(계란|달걀|메추리알|새우|연어|전복|꽃게|게|낙지|오징어|소고기|돼지고기|두부)장|장조림)$/;
const DISH_NO=/^(김밥천국|김밥나라|김가네|편의점|설탕|사탕|한국|중국|미국|전국|결국|약국|완전|안전|이전|예전|직전|사전|말이|간장|진간장|국간장|된장|고추장|쌈장|양조간장|맛간장|생크림|휘핑크림|사워크림|크림|밥|국|전|롤|빵|쌈|죽|찜|탕|구이|볶음|조림|무침|김치|오늘|요즘|이번|국물|육수|탕수|메인|전자|조금|게)$/;
const DISH_P=/(까지|에서|으로|이랑|로|에|을|를|이|가|은|는|도|만|와|과|랑|의)$/;
const socToks=t=>String(t||'').replace(/\([^)]*\)|\[|\]|【|】|<|>/g,' ').replace(/[^\p{L}\p{N}\s#]/gu,' ').split(/\s+/).filter(Boolean);
const SOC_HOOK=/(하는\s*법|먹게|만약|\?|pov|요즘|듯|진짜|ㅋ|ㅎ|할\s*때|싶다면|비법|이거|이렇게|안\s*먹|못\s*먹|미쳤|역대급|무조건|난리|중독|어울리는|최고|인생|필수|꼭|모르면|해\s*보세요|강추|모음|연말|파티|술안주|안주)/i;
const DISH_PRE=/^(초간단|간단|초|황금|백종원|자취생|연말|원팬|꿀맛|존맛|대박|인생)/;
const DISH_MOD=/^(크림|로제|토마토|오일|간장|매콤|매운|고추장|된장|치즈|버터|갈릭|마늘|김|명란|들기름|참치|스팸|베이컨|단호박|감자|고구마|닭|소고기|돼지|새우|오징어|두부|계란|달걀|김치|대패|차돌|우삼겹|어묵|버섯|시금치|양배추|애호박|가지|떡|순두부|바질|트러플|카레|크림치즈|로스트|오븐|허브|에그|햄|소시지|연어|굴|전복|낙지|쭈꾸미|주꾸미|불|숯불|양념|간장계란|마약)$/;
function socDishTok(w){w=String(w||'').replace(DISH_PRE,'').replace(/(레시피|만들기|만드는법|황금레시피|요리)+$/,'');const ok=x=>x.length>=2&&x.length<=10&&DISH2.test(x)&&!DISH_NO.test(x)&&!/\d/.test(x)&&!(x.length<3&&/(국|탕|전|찜|죽|쌈|롤|빵|밥|이|동)$/.test(x)&&!/^(파전|육전|떡국|백숙|규동|텐동|돈동|덮밥|김밥|솥밥)$/.test(x))&&!/(시간|분|일|직|발)전$/.test(x);
  if(ok(w))return w;const s=w.replace(DISH_P,'');return s!==w&&ok(s)?s:''}
const socModOK=t=>t&&t.length<=6&&!DISH_P.test(t.replace(/^(김|떡|닭|불|햄|굴|가지|두부)$/,''))&&(DISH_MOD.test(t)||SOC_BRAND.test(t)||(typeof igKnown==='function'&&t.length>=2&&igKnown(t)&&!/(간장|소금|설탕|물|후추|식용유)$/.test(t)));
/* 글 한 줄에서 음식 이름(앞말 포함)을 모두 뽑아요 */
const SOC_BRAND=/^(김밥천국|김밥나라|김가네|편의점|휴게소|분식집|포장마차|학교|급식|엄마|할머니|군대|기사식당|중국집|일식집|횟집)$/;
function socDishPhr(text){const T=socToks(text),out=[];for(let i=0;i<T.length;i++){let d=socDishTok(T[i]);
    if(!d&&/^국물(을|이|은|는|로|도|만)?$/.test(T[i])&&i>0&&SOC_BRAND.test(T[i-1]))d='국물';/* 김밥천국 국물 */
    if(!d)continue;const ph=[d];
    for(let j=i-1;j>=Math.max(0,i-2);j--){const t=T[j].replace(DISH_PRE,'');if(!socModOK(t))break;ph.unshift(t)}
    if(d==='국물'&&ph.length<2)continue;const s=ph.join(' ');out.push(s.length<=14?s:d)}return out}
const SOC_SAUCE=/(간장|액|맛술|미림|소스|당|시럽|가루|오일|올리브유|식용유|참기름|들기름|청|식초|페스토|장|즙|깨|버터|크림|물|후추|소금|설탕|다시다|치킨스톡|스톡|마요네즈|케첩|와인|술|로스|올리고|물엿|꿀|조청|쯔유|마늘|생강|고추|파|양파)$/;
function socBestDish(r){const sc=new Map(),add=(ph,k)=>{for(const d of ph)sc.set(d,(sc.get(d)||0)+k+(SOC_BRAND.test(d.split(' ')[0])?2:0))};
  add(socDishPhr(r.name),10);
  const p=typeof igPostOf==='function'?igPostOf(r):null,cap=p?socDeEn(p.cap):'';
  for(const m of cap.matchAll(/#([^\s#]+)/g))add(socDishPhr(m[1]),5);
  for(const l of cap.split(/\r?\n/)){const L=l.replace(/#[^\s#]+/g,'');add(socDishPhr(L),/(레시피|만들기|만드는\s*법|완성)|^\s*[\[【<]/.test(L)?3:1)}
  const st=(r.steps||[]).join(' ');for(const m of st.matchAll(/(?:완성된|만든|구운|볶은|끓인)\s+([가-힣]+)/g))add(socDishPhr(m[1]),4);
  add(socDishPhr(st),1);
  /* 더 긴 이름이 짧은 이름을 품으면(김파스타 ⊃ 파스타, 단호박 크림 그라탕 ⊃ 단호박 그라탕) 점수를 몰아줘요 */
  const C=[...sc.keys()],cp=x=>x.replace(/\s+/g,'');
  const has=(a,b)=>{if(a===b)return false;const A=a.split(' '),B=b.split(' ');if(cp(a).endsWith(cp(b)))return true;return A[A.length-1]===B[B.length-1]&&B.every(t=>A.includes(t))};
  const tot=new Map(C.map(a=>[a,sc.get(a)+C.filter(b=>has(a,b)).reduce((s,b)=>s+sc.get(b),0)]));
  let best='',bs=0;for(const [d,s] of tot)if(s>bs||(s===bs&&d.length>best.length)){best=d;bs=s}
  const g=socGuess(r,cap);
  if(!best||bs<2&&!socDishPhr(r.name).length)return g||'';return best}
/* 글에 음식 이름이 없을 때 재료로 짐작: 닭 + 간장 + 당면·감자 → 찜닭 */
function socGuess(r,cap){const all=[...(r.req||[]),...(r.opt||[])].join(' ')+' '+(r.steps||[]).join(' ')+' '+(cap||'');const H=re=>re.test(all);
  if(H(/닭/)&&H(/간장|쯔유/)&&H(/당면|감자|당근/)&&!H(/고추장|고춧가루/))return '찜닭';
  if(H(/닭/)&&H(/고추장|고춧가루/)&&H(/감자|당근/))return '닭볶음탕';
  if(H(/파스타|스파게티/))return H(/(^|\s)김(\s|$|가루|자반)/)?'김파스타':'파스타';
  return ''}
function socIngTitle(r){const L=(r.req||[]).map(g=>String(g).split('|')[0]).filter(x=>x&&!SOC_SAUCE.test(x));return L.length?L.slice(0,2).join(' · ')+' 요리':''}
const socIsSocR=r=>!!(r&&(r.ig||/instagram\.com|instagr\.am|youtu|blog\.naver|tistory\.com/i.test(r.src||'')||(typeof socIsBlog==='function'&&socIsBlog(r.from))));
function socShortName(r){const n=String(r&&r.name||'').trim();if(!socIsSocR(r))return '';
  const hook=SOC_HOOK.test(n);if(n.length<=10&&!hook)return '';
  if(!hook&&n.length<=24&&socDishTok(n.split(/\s+/).pop()))return '';/* v130: 「무화과 피스타치오 부라타 샌디치」처럼 이름이 음식으로 끝나면 그대로 */
  const d=socBestDish(r);if(d&&d!==n)return d;return hook?socIngTitle(r):''}
{const _cdS=card;card=function(e,kind){let h=_cdS.apply(this,arguments);const r=e&&e.r;if(!r)return h;let s='';try{s=socShortName(r)}catch(x){}
  /* v119: 소셜 카드 재료 줄을 만개의레시피(명예의 전당) 카드와 같게 — 회색 상자 없이 「추가 필요」 · 「있으면 더 좋음」 */
  if(socIsSocR(r)&&kind!=='ready'&&e.reqMiss&&e.reqMiss.length){const old=ingRow('없는 재료',e.reqMiss.map(nm),'miss');
    if(h.includes(old))h=h.replace(old,ingRow('추가 필요',e.reqMiss.map(nm),'opt')+ingRow('있으면 더 좋음',(e.optMiss||[]).map(nm).slice(0,4),'opt'))}
  if(!s){const n=String(r.name||'').trim();if(socIsSocR(r)&&n.length>10&&n.length<=24&&!SOC_HOOK.test(n)&&socDishTok(n.split(/\s+/).pop()))return h.replace(/<h3[^>]*>[^<]*<\/h3>/,`<h3>${esc(n)}</h3>`);return h}return h.replace(/<h3[^>]*>[^<]*<\/h3>/,`<h3 title="${esc(r.name)}">${esc(s)}</h3>`)}}

/* ── ④ 조리 순서에 나온 재료도 재료로 (v118) ──
   「닭다리살 500g 먼저 구워 주고」 · 「대패 150g 잘 펴면서」 · 「양파 반 개 얇게 썰어」처럼 순서에만 적힌 재료를
   재료 칸에 넣어서, 냉장고에 있으면 「보유 재료」로 보여요. */
const SOC_AMTW=/^(듬뿍|약간|적당량|적당히|조금|조금씩|넉넉히|넉넉하게|취향껏|기호껏|살짝|한가득|가득|많이|적게|충분히|소량|넣고|반|한|두|세)$/;
const SOC_STOPI=/^(듬뿍|약간|적당량|적당히|조금|넉넉히|취향껏|살짝|한가득|가득|많이|충분히|껍질|반숙|정육|조각|국물|양념|소스|간|불|위|밥물|약불|중불|센불|강불|팬|냄비|그릇|접시|기름|육수|물기|한번|반|전체|겉면|속|색|윗면|아랫면)$/;
const SOC_ONE=/^(닭|무|굴|파)$/;/* v141: 한 글자 재료도 (닭곰탕의 닭) */
function socStepIngs(steps){const out=[];const push=x=>{let n=ingClean(x);if(!n||(n.length<2&&!SOC_ONE.test(n))||SOC_STOPI.test(n)||BASIC.includes(n)||IG_SECT.test(n))return;if(!out.includes(n))out.push(n)};
  for(const s0 of steps||[]){const s=String(s0).replace(/(한|두|세|네|다섯|여섯|여러|몇|\d+)\s*가지/g,' ');/* v142: '두 가지로'의 가지는 채소가 아니에요 */
    for(const m of s.matchAll(/([가-힣]{2,8})\s*(?:\d+(?:[.\/]\d+)?|반|한|두|세|네)\s*(g|kg|ml|개|알|쪽|대|줌|모|장|컵|큰술|작은술|T|t|마리|팩|봉지|줄기|뿌리|토막|조각)(?![가-힣])/g))push(m[1].replace(DISH_P,''));
    for(const w of s.split(/[\s,.()·/→]+/)){const t=/^[가-힣]{2,8}$/.test(w)&&igKnown(w)?w:w.replace(/(이랑|에서|으로|하고|까지|부터|을|를|이|가|은|는|과|와|랑|에|로|도|만|의)$/,'');if(((t.length>=2&&t.length<=8&&igKnown(t))||SOC_ONE.test(t))&&/^[가-힣]+$/.test(t)&&!SOC_VERB.test(t))push(t)}}
  return out}
function socAddStepIngs(r){if(!r||!Array.isArray(r.steps))return false;const have=new Set([...(r.req||[]),...(r.opt||[])].flatMap(g=>String(g).split('|')));
  const add=socStepIngs(r.steps).filter(n=>!have.has(n)&&![...have].some(h=>h.length>=2&&(h.endsWith(n)||n.endsWith(h))));if(!add.length)return false;
  r.req=[...(r.req||[]),...add].slice(0,30);return true}
const socDropAmt=r=>{let c=false;for(const k of ['req','opt'])if(r&&Array.isArray(r[k])){const n=r[k].map(g=>String(g).split('|').filter(x=>!SOC_AMTW.test(x)).join('|')).filter(Boolean);if(n.length!==r[k].length||n.some((x,i)=>x!==r[k][i])){r[k]=n;c=true}}return c};
{const _sp2=socParse;socParse=function(p){const o=_sp2.apply(this,arguments);if(!o)return o;if(o.draft)socDropAmt(o.draft);if(o.r)socDropAmt(o.r);
  if(o.draft)socAddStepIngs(o.draft);if(o.r)socAddStepIngs(o.r);
  else if(o.draft&&o.draft.req.length&&o.draft.steps.length){try{o.r=norm({...o.draft,id:'my-ig-'+igHash(p.id)},0)}catch(e){}}
  return o}}
(function(){let ch=0;for(const m of MY)if(socIsSocR(m)&&(socDropAmt(m)|socAddStepIngs(m)))ch++;if(ch){saveMy();ALLING=null}
  IG_POOLSIG='';igPool()})();
if(typeof igRender==='function')igRender();if(typeof render==='function')render();
