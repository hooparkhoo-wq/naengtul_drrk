/* ── v153 소셜 레시피 자동 정리 (인스타 · 유튜브 · 블로그 모두, 새로 들어오는 글과 이미 저장한 레시피 둘 다) ──
   지금까지 고친 사례에서 익힌 규칙을 한 곳에 모아, 글을 읽을 때마다 · 앱을 열 때마다 저절로 적용해요.
   1) 이름: 「챕터]」·「치킨보다 100배 더 맛있습니다」처럼 음식 이름이 아니면 → 글 속 음식 이름 → 재료·조리법으로 짓기(고추장 닭다리살 볶음)
   2) 재료: 같은 재료 다른 이름 맞추기(통마늘·간마늘→마늘, 진간장→간장, 큰감자→감자 …),
            더 구체적인 재료가 있으면 뭉뚱그린 이름 빼기(닭다리살 있으면 닭고기, 삼겹살 있으면 돼지고기 …)
   3) 조리 순서: 영상 시간표(00:00 …) · 구독/좋아요 · 주소 줄 빼기 */
const HEAL_AL={'통마늘':'마늘','다진마늘':'마늘','간마늘':'마늘','편마늘':'마늘','깐마늘':'마늘','마늘다진것':'마늘','진간장':'간장','양조간장':'간장','국간장':'간장','왜간장':'간장',
  '큰감자':'감자','작은감자':'감자','알감자':'감자','중간감자':'감자','대파흰부분':'대파','대파초록부분':'대파','양파반개':'양파','계란노른자':'계란','달걀':'계란','달걀노른자':'계란',
  '모쩌렐라':'모짜렐라','모짜렐라치즈':'모짜렐라','샤워도우':'사워도우','피넛버터':'땅콩버터','청양':'청양고추','파마산치즈':'파마산'};
const HEAL_GEN=[['닭고기',/^닭(?!고기$)[가-힣]+/],['돼지고기',/^(삼겹|목살|앞다리|뒷다리|항정|가브리|돼지(?!고기$)[가-힣]+|대패)/],['소고기',/^(등심|차돌|양지|우둔|채끝|안심|사태|부채|소(?!고기$)[가-힣]+|다짐육)/],
  ['고기',/^(닭|돼지|소|삼겹|목살|차돌|등심|양지|다짐육|스팸|베이컨|햄)/],['치즈',/(모짜렐라|체다|부라타|브리|리코타|파마산|그라나파다노|크림치즈|마스카포네)/],['고추',/고추$/]];
const HEAL_BADN=/(챕터|chapter|타임라인|목차|구독|좋아요|알림\s*설정|더\s*보기|배\s*더|맛있습니다|맛있어요|드세요|하세요|입니다|합니다|됩니다|했어요|해요$|미쳤|대박|역대급|무조건|꼭\s|이거|이렇게|ㅋ|ㅎ|\?|!)/i;
function healBadName(n){n=String(n||'').trim();if(n.length<2)return true;const o=(n.match(/[\[<【(]/g)||[]).length,c=(n.match(/[\]>】)]/g)||[]).length;if(o!==c)return true;
  if(HEAL_BADN.test(n))return true;if(typeof igTitleFood==='function')return !igTitleFood(n.replace(/[^가-힣A-Za-z0-9\s]/g,' ').trim());return false}
function healGuess(r){const R=(r.req||[]).map(String),S=(r.steps||[]).join(' '),T=R.join(' ')+' '+S;
  const prot=['닭다리살','닭가슴살','닭봉','닭날개','삼겹살','목살','앞다리살','차돌박이','소고기','돼지고기','닭고기','스팸','베이컨','소시지','참치','연어','새우','오징어','어묵','두부','계란','감자','애호박','버섯','김치'].find(p=>R.some(g=>g===p||g.startsWith(p)));
  const sauce=['고추장','된장','간장','카레','크림','토마토','마라','굴소스','로제'].find(s=>new RegExp(s).test(T));
  const meth=/끓여|끓이|끓인/.test(S)?(sauce==='고추장'||sauce==='된장'?'찌개':'국'):/볶아|볶은|볶다|볶음/.test(S)?'볶음':/구워|굽|구운/.test(S)?'구이':/졸여|조려|졸이|조림/.test(S)?'조림':/튀겨|튀기/.test(S)?'튀김':/무쳐|무치/.test(S)?'무침':/쪄|찜기/.test(S)?'찜':'';
  if(!prot&&!sauce)return '';if(meth==='찌개'&&sauce)return (prot&&!/^(감자|애호박|버섯)$/.test(prot)?prot+' ':'')+sauce+'찌개';
  return [sauce,prot,meth||'요리'].filter(Boolean).join(' ')}
function healName(r,cap){let d='';try{if(typeof socBestDish==='function')d=socBestDish(r)}catch(e){}if(d&&!healBadName(d))return d;
  const g=healGuess(r);if(g)return g;try{const t=typeof socIngTitle==='function'?socIngTitle(r):'';if(t)return t}catch(e){}return ''}
function healIngs(L){let A=(L||[]).map(g=>String(g).split('|').map(x=>HEAL_AL[x.replace(/\s+/g,'')]||x).join('|')).filter((g,i,a)=>g&&a.indexOf(g)===i);
  for(const [gen,re] of HEAL_GEN)if(A.includes(gen)&&A.some(g=>g!==gen&&re.test(g)))A=A.filter(g=>g!==gen);
  return A}
const HEAL_STEP_BAD=/^\(?\d{1,2}:\d{2}|구독|좋아요|알림\s*설정|https?:\/\/|www\.|@[\w.]+\s*$|^#|챕터|chapter/i;
function healRecipe(r){if(!r||typeof r!=='object')return false;let ch=false;
  /* 조리 순서에만 나오는 주재료 채우기: '고형 카레를 넣어' → 카레, '고기를 넣고'(고기 재료가 없을 때) → 고기 */
  {const S=(r.steps||[]).join(' '),R=(r.req||[]).map(String),O=(r.opt||[]).map(String),has=k=>[...R,...O].some(g=>g.split('|').some(x=>x===k||x.endsWith(k)));const add=[];
   if(/고형\s*카레|카레\s*가루|카레가루|카레\s*블록|카레\s*루/.test(S)&&!has('카레'))add.push('카레');
   if(/(^|\s)고기(를|와|랑|는|가|도|\s)/.test(S)&&!R.some(g=>/(고기|살$|삼겹|목살|차돌|등심|양지|스팸|베이컨|햄)/.test(g)))add.push('고기');
   if(add.length){r.req=[...R,...add];ch=true}}
  const rq=healIngs(r.req),op=healIngs(r.opt).filter(g=>!rq.includes(g));if(JSON.stringify(rq)!==JSON.stringify(r.req||[])){r.req=rq;ch=true}if(JSON.stringify(op)!==JSON.stringify(r.opt||[])){r.opt=op;ch=true}
  if(Array.isArray(r.steps)){const st=r.steps.filter(s=>!HEAL_STEP_BAD.test(String(s).trim()));if(st.length&&st.length!==r.steps.length){r.steps=st;ch=true}}
  if(healBadName(r.name)){const n=healName(r);if(n&&n!==r.name){r.name=n;ch=true}}
  return ch}
const healIsSoc=r=>typeof socIsSocR==='function'?socIsSocR(r):!!(r&&(r.from||/instagram|youtu|blog/i.test(r.src||'')));
/* 새로 읽는 글: socParse 결과에 바로 적용 */
{const _sp=socParse;socParse=function(p){const o=_sp.apply(this,arguments);try{if(o){const seen=new Set();for(const x of [o.r,o.draft])if(x&&!seen.has(x)){seen.add(x);healRecipe(x)}}}catch(e){}return o}}
/* 이미 저장한 소셜 레시피: 앱을 열 때 · 새 글을 확인한 뒤 */
function healMy(){try{let n=0;for(const r of MY)if(healIsSoc(r)&&healRecipe(r))n++;if(n){saveMy();ALLING=null;try{renderCats();render();typeof igRender==='function'&&igRender()}catch(e){}}return n}catch(e){return 0}}
{const _ck=igCheck;igCheck=async function(){const r=await _ck.apply(this,arguments);healMy();return r}}
setTimeout(healMy,1800);
