/* ── 소셜 레시피 (v90): 인스타 · 유튜브 · 블로그 → 메뉴추천과 똑같은 레시피 형식 ──
   · 블로그 글 주소(네이버 블로그 · 티스토리 · 브런치 · 만개의레시피 · 그 밖의 레시피 글)를 붙여 넣으면 글을 읽어 레시피로 가져와요.
     글 읽기: 읽기 도우미(r.jina.ai)로 본문을 글자로 받아요(앱은 직접 읽기도 시도).
   · Claude API 키가 있으면(내 레시피 추가와 같은 키) 붙여 넣은 캡션 · 유튜브 설명 · 블로그 글을 Claude가
     앱 레시피 형식(메뉴명 · 시간 · 난이도 · 도구 · 필수/선택 재료 · 조리 순서 · 팁)으로 정리해요 → 글마다 p.rx에 저장.
     키가 없으면 지금처럼 글에서 재료·순서를 직접 찾아 읽어요.
   · 상세 화면: 소셜 레시피에 「✨ 레시피 형식으로 정리」(키 있을 때) · 명예의 전당(만개의레시피)에 「조리 순서 정리해서 보기」
     명예의 전당 정리 결과는 'fridge-chef-hallrx'에 저장해 두고, 다음부터는 메뉴추천 레시피처럼 조리 순서가 바로 보여요. */
const SOC_BLOGS='fridge-chef-ig-blogs',SOC_HALL='fridge-chef-hallrx';
const socIsBlog=h=>/^blog_/.test(String(h||''));
const socKind=r=>{const s=String(r&&r.src||'');return /youtu/i.test(s)?'유튜브':/instagram\.com|instagr\.am/i.test(s)?'인스타':(socIsBlog(r&&r.from)||(r&&r.ig&&s))?'블로그':'인스타'};
{const _who=igWho;igWho=function(h){if(socIsBlog(h)){const m=igJ(SOC_BLOGS,{})||{};return '✎ '+(m[h]||'블로그')}return _who(h)}}

/* ── Claude로 앱 레시피 형식 만들기 (글 → JSON) ── */
function socPrompt(text,src,forApp){return `아래는 ${src?`(${src}) `:''}요리 글이야. 내 요리 앱에 넣을 수 있게 레시피로 정리해 줘.

---
${String(text).slice(0,7000)}
---

아래 형식의 JSON 하나로만 답해${forApp?'. 다른 설명 없이 코드 블록 하나로만 줘':''}.
{"name":"메뉴 이름(짧게)","time":조리시간(분, 숫자),"diff":"하|중|상","tools":["pan","pot","micro","air" 중 필요한 것],"req":["필수 재료"],"opt":["있으면 좋은 재료"],"tags":["meal","drink","quick" 중 해당하는 것],"point":"한 줄 포인트(30자 이내)","steps":["조리 순서 한 단계씩"],"tip":"실패 줄이는 팁(있으면, 70자 이내)","keep":"밀프랩 보관법(해당되면, 짧게)","pair":"어울리는 술(술안주면, 짧게)"}

규칙:
- 재료 이름에는 분량을 빼고, 분량은 조리 순서 문장 안에 넣어 (예: "간장 2큰술, 설탕 1큰술을 넣고 섞어요").
- 소금·설탕·간장·식용유·후추·물은 기본 양념이라 재료 목록에서 빼.
- 재료 이름은 가능하면 이 목록의 표기를 그대로 써: ${[...KNOWN].slice(0,400).join(', ')}
- 둘 중 하나면 되는 재료는 "돼지고기|스팸"처럼 | 로 묶어.
- tools: pan=프라이팬, pot=냄비, micro=전자레인지, air=에어프라이어. tags: meal=밀프랩·반찬, drink=술안주, quick=15분 이내.
- 조리 순서는 3~10단계, 한 단계는 한두 문장으로 짧고 분명하게, 글쓴이 말투·이모지·해시태그·광고 문구는 빼고 앱 레시피처럼 담백하게 다시 써.
- 글에 없는 재료나 단계는 지어내지 마. 레시피가 아니면 {"error":"레시피가 없는 글이에요"} 만 답해.`}
async function socAI(text,src,imgs){const I=(imgs||[]).filter(u=>/^https:\/\//.test(u)).slice(0,4);
  const body=c=>JSON.stringify({model:'claude-haiku-5-5',max_tokens:2500,messages:[{role:'user',content:c}]});
  const call=c=>fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':getKey(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:body(c)});
  /* 블로그 글은 레시피가 사진(레시피 카드)에만 있는 경우가 많아서, 글의 사진도 몇 장 같이 보여 줘요. 사진을 못 읽으면 글만으로 다시 */
  let res=await call(I.length?[...I.map(u=>({type:'image',source:{type:'url',url:u}})),{type:'text',text:socPrompt(text,src,false)+'\n- 함께 보낸 사진(레시피 카드 등)에 적힌 재료·순서도 읽어서 써.'}]:socPrompt(text,src,false));
  if(!res.ok&&I.length&&res.status===400)res=await call(socPrompt(text,src,false));
  const data=await res.json().catch(()=>({}));if(!res.ok){const m=(data.error&&data.error.message)||'';throw new Error('ERR:'+(res.status===401?'API 키가 올바르지 않아요.':/credit|balance/i.test(m)?'API 크레딧이 부족해요.':'Claude 연결 오류 ('+res.status+')'))}
  const o=parseOut((data.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n'));if(o&&o.error)throw new Error('ERR:'+o.error);return socRx(o)}
/* Claude 결과를 앱 형식으로 다듬어 저장할 모양 */
function socRx(o){if(!o||typeof o!=='object'||!o.name)throw new Error('형식');const r=norm({...o,id:'my-tmp'},0);if(!r||!r.req.length||!r.steps.length)throw new Error('ERR:재료나 조리 순서를 찾지 못했어요.');
  return {name:r.name,time:r.time,diff:r.diff,tools:r.tools,tags:r.tags,req:r.req,opt:r.opt,point:r.point,steps:r.steps,tip:r.tip,keep:r.keep,pair:r.pair}}
/* 글에 rx가 있으면 그걸 레시피로 써요 (메뉴추천 레시피와 같은 형식) */
{const _igR=igRecipe;igRecipe=function(p){if(p&&p.rx&&p.__r===undefined){const kind=igIsYt(p.a)?'유튜브':socIsBlog(p.a)?'블로그':'인스타';
    const draft={...p.rx,point:p.rx.point||`${igWho(p.a)} ${kind} 레시피`,src:p.url,img:igIsImg(p.img)?p.img:'',from:p.a==='me'?'':p.a};
    const r=norm({...draft,id:'my-ig-'+igHash(p.id)},0);Object.defineProperty(p,'__r',{value:{r,draft},enumerable:false,configurable:true});return p.__r}
  if(p&&p.__r!==undefined)return p.__r;
  const out=socParse(p);Object.defineProperty(p,'__r',{value:out,enumerable:false,configurable:true});return out}}

/* ── 캡션·블로그 글 → 레시피 (v96: 키 없이 읽을 때) ──
   ① 블로그·인스타 화면 문구(블로그, 검색MY메뉴 열기, 본문 기타 기능, [[피드메이커, Part 1, STEP 1, ~님, ** 등)와 해시태그·@아이디·날짜 줄은 버려요.
   ② '재료/양념/[재료]/재료 준비:' 줄과 '이름 1개 · 이름: 0.5큰술'처럼 재료·계량을 늘어놓은 줄은 재료로만 보내고 조리 순서에는 넣지 않아요.
   ③ 조리 순서는 썰기·볶기·끓이기·넣기·무치기·헹구기 같은 조리 행위가 있는 문장만 01부터 순서대로.
   ④ 재료 줄은 쉼표·가운뎃점·슬래시·괄호까지 모두 나눠서(양념(국간장 2T, 참치액 1T) → 국간장, 참치액) 재료 이름을 빠짐없이 뽑아요.
   ⑤ 'g약토막', 'Part', 'STEP', 'g', 'ml', 'T', '개', '중불에서' 같은 조각은 재료로 받지 않아요.
   분량이 적힌 재료는 r.amt(「분량」 줄)에만 모아서 재료 칸에 보여 줘요. */
const SOC_NOISE=/^(블로그|검색|MY\s*메뉴|검색\s*MY\s*메뉴(\s*열기)?|메뉴\s*열기|본문\s*(기타\s*기능|바로가기|폰트.*)|\[*\s*피드메이커.*|공감.*|댓글.*|이웃\s*추가|구독(하기)?|팔로우.*|좋아요.*|저장.*|공유(하기)?|URL\s*복사|신고(하기)?|로그인|카테고리.*|이\s*블로그.*|저작자\s*명시.*|ⓒ.*|copyright.*|광고.*|협찬.*|내돈내산.*|더\s*보기|접기|펼치기|재생.*|음소거.*|해상도.*|자막.*|\d+\s*초|[0-9:]+|part\s*\d*|step\s*\d*|tip!?|팁!?|꿀팁!?)$/i;
const SOC_VERB=/(꾸워|꾸어|적셔|적시|찧|썰|다지|다져|볶|끓|넣|무치|무쳐|헹구|헹궈|씻|데치|데쳐|굽|구워|구운|튀기|튀겨|섞|버무|졸|찌|쪄|삶|붓|부어|올려|올리|뿌려|뿌리|말아|담아|담고|익히|익혀|재워|재우|절이|절여|풀어|저어|젓|간하|간을|맞춰|부치|부쳐|채\s*썰|깍둑|손질|불려|불리|빼|짜\s*주|짜요|짜고|갈아|녹이|녹여|덮|뒤집|식혀|식히|비벼|곁들|완성|마무리|해동|데워|돌려|발라|감싸|채워|빚|반죽|치대|건져|따라|걸러|우려|예열|돌리|두르|둘러|얹|올린|끄고|꺼요|자르|잘라|썬|나눠|펴|깔|붙|묻혀|입혀|접어|밀어|만들어|섞어|부어|굴려|흔들|주물러|눌러|찢|빼고|빼요|헹군)/;
const SOC_DATE=/^(\d{2,4}\s*[.\-/년]\s*\d{1,2}\s*[.\-/월]\s*\d{1,2}\.?\s*(일)?(\s*\d{1,2}:\d{2})?|\d{1,2}:\d{2}|\d+\s*(분|시간|일|주)\s*전)$/;
const SOC_ING_HEAD=/^[\[【<(]?\s*(재료\s*준비|재료|준비물|준비\s*재료|주\s*재료|부\s*재료|필수\s*재료|선택\s*재료|양념\s*장?|양념\s*재료|소스|소스\s*재료|육수|토핑|고명|드레싱|밑간|반죽|ingredients?)\s*[\]】>)]?\s*(\([^)]*\))?\s*[:：]?\s*(.*)$/i;
const SOC_STEP_HEAD=/^[\[【<]?\s*(만드는\s*(법|방법)|조리\s*(법|방법|순서)|레시피|만들기|순서|how\s*to|steps?|directions?|method|recipe|part\s*\d*|step\s*\d*)\s*[\]】>]?\s*[:：.]?\s*$/i;
const SOC_UNIT=/^(g|kg|mg|ml|l|cc|T|t|Ts|ts|tbsp|tsp|개|컵|큰술|작은술|스푼|숟가락|토막|봉지|봉|팩|장|마리|모|대|줌|꼬집|약간|적당량|조금|약|반|중불|약불|센불|강불|불|분|초)$/i;
/* v97: '추천상황 : 1월 제철 밑반찬…'처럼 글 정보 줄은 재료가 아니에요 · '제가 비교해 본…'처럼 글쓴이 이야기는 조리 순서가 아니에요 */
const SOC_META=/^[\[【<(]?\s*(추천\s*상황|추천\s*(대상|메뉴|시기|포인트)?|난이도|소요\s*시간|조리\s*시간|총\s*시간|준비\s*시간|시간|분량|인분|양|보관(법|\s*기간|\s*방법)?|유통\s*기한|칼로리|열량|영양|키워드|태그|특징|포인트|맛|식감|맛\s*평가|주제|가격|비용|구매처|대상|요약|한\s*줄\s*(평|요약)|총평|후기|평가|별점|기간|계절|제철|날짜|장소|메뉴(명)?|요리\s*명?|종류|카테고리|분류|출처|참고|원본|비교|결론|장점|단점|추천\s*이유|이런\s*분)\s*[\]】>)]?\s*[:：]/;
const SOC_NOTSTEP=/(제가|저는|저도|저희|우리\s*집|비교(하며|해\s*봤|해\s*본|해보|결과)|차이(입니다|가\s*있|예요|를)|확인해\s*보세요|소개(해|할|합)|알려\s*드|포스팅|오늘은|이번\s*(글|포스팅|에는)|후기|리뷰|구독|이웃|댓글|공감|1\s*등|순위|궁금|한눈에|정리해\s*(봤|보았|드)|알아보|살펴보|추천(해|합|드)|좋아하|맛있었|만들어\s*봤|만들어\s*본|해\s*먹어\s*봤|레시피(가|는|를|로)\s|영상에서|댓글|링크)/;
const SOC_NOTUNIT=/\d\s*(월|일|주|년|분\s*컷|인분|명|kcal|칼로리|원|%|등|위|번째|가지|단계)(?![가-힣]*(g|ml|큰술|작은술|스푼|컵))/i;
function socLine(l){return String(l||'').replace(/[​‌‍﻿]/g,'').replace(IG_EMO,'').replace(/\*\*|__|`/g,'').replace(/^\s*(>+|[-•·▪*✔✅👉◆◇■□▶▷►※]+)\s*/,'').replace(/#[^\s#]+/g,'').replace(/@[\w.]+/g,'').replace(/https?:\/\/\S+/g,'').replace(/\s{2,}/g,' ').trim()}
const socIsNoise=l=>!l||l.length<2||SOC_NOISE.test(l)||SOC_DATE.test(l)||/님$|님\s*(레시피|글)|님이|님께/.test(l)&&l.length<30||/^\[\[/.test(l)||/^(by|출처|원문|via)\b/i.test(l);
/* 재료·계량만 늘어놓은 줄: '간장: 1큰술', ': 0.5큰술', '김 3봉지, 물 900ml', '[재료] …' */
function socIsIngLine(l){if(SOC_META.test(l))return false;if(SOC_ING_HEAD.test(l))return true;if(/^[:：]/.test(l))return true;
  if(/^[^:：]{1,14}[:：]\s*[\d½¼¾⅓⅔약]/.test(l)&&!SOC_VERB.test(l.replace(/^[^:：]*[:：]/,'')))return true;
  const parts=l.split(/[,，、·•|]|\s\/\s/).filter(x=>x.trim());if(parts.length>=2&&parts.filter(x=>ING_AMT.test(x)).length>=Math.ceil(parts.length/2)&&!/(요|다|세요|줘|죠)[.!~]?$/.test(l))return true;
  if(/^[가-힣A-Za-z ]{1,12}\s*[\d½¼¾⅓⅔][\d./~\-]*\s*(g|kg|ml|l|T|t|개|컵|큰술|작은술|스푼|토막|봉지|대|줌|장|마리|모|팩)?$/i.test(l))return true;return false}
function socIngName(tok){let t=String(tok||'').replace(/^(양념\s*장?|소스|육수|토핑|고명|드레싱|밑간|반죽|재료|주재료|부재료|선택)\s*[:：]?\s+/,'').trim();
  const c=t.search(/[:：]/);if(c>=0&&c<10)t=t.slice(c+1).trim();if(!t)return '';
  if(SOC_VERB.test(t)&&t.length>8&&(/(요|다|고|서|며|면|기|세요)[.!~]*$/.test(t)||t.split(/\s+/).length>=4))return '';/* 조리 문장 조각 ('떡볶이떡 300g'처럼 이름에 '볶'이 든 재료는 살려요) */
  if(!/[가-힣]/.test(t)&&!igKnown(t))return '';/* 영어 재료 줄(Ingredients: rice cake…) */
  let n=igIngName(t);n=String(n||'').replace(/^(g|kg|ml|l|T|t|cc)(?=[가-힣])/,'');
  if(!n||n.length>10||SOC_UNIT.test(n)||/^(part|step|tip)$/i.test(n)||/\d/.test(n)||/^약[\d가-힣]{0,3}토막/.test(n)||/^[A-Za-z]{1,3}$/.test(n)&&!igKnown(n)||/(에서|으로|에다|하고|해서|하면|까지|부터)$/.test(n)||IG_SECT.test(n)||ING_SECT.test(n))return '';
  if(/(밀프렙|자취|제철|밑반찬|도시락|다이어트|캠핑|손님상|집들이|야식|안주|메뉴|레시피|요리|추천|상황|난이도|시간|분량|인분|보관|칼로리|후기|비교|순위|방식|식감)/.test(n)&&!igKnown(n))return '';
  if(n.length===1&&!igKnown(n))return '';return n}
{const _sn=socIngName,M=new Map();socIngName=function(t){const k=String(t??'');let v=M.get(k);if(v===undefined){v=_sn(k);if(M.size>8000)M.clear();M.set(k,v)}return v}}/* v182 */
/* v98: 블로그는 한 문장을 여러 줄로 끊어 써요('막상 무생채를 무치면' / '마늘·액젓 냄새 때문에' …) → 이어지는 줄은 한 문장으로 합쳐요.
   조리 순서는 ① 번호 붙은 순서가 2개 이상이면 그것만 ② 없으면 '만드는 법' 같은 제목 아래 문장 ③ 그래도 없으면 글 전체에서
   '~썰어요/넣어 주세요/볶는다'처럼 실제로 하라는 문장만 (글쓴이 이야기·핵심·치트키·~인데요·~방법 같은 문장은 빼요). */
const SOC_CONT=/(,|，|고|며|어|아|여|워|해|져|쳐|겨|려|다가|면|면서|서|는데|은데|인데|때문에|위해서?|를|을|에|에서|와|과|랑|하고|도|이|가|은|는|의|및|또는|처럼|보다|부터|까지|만|후에?|뒤에?|다음에?|동안|대신|채로|정도|만큼|…|\.\.\.)$/;
const SOC_NARR=/(인데요|거든요|더라고?요|더라구요|답니다|랍니다|네요|군요|이에요|예요|이랍니다|였답니다|핵심|비결|치트키|이유|인생|강추|최고|대박|꿀맛|맛있(어|었|습|더|네|는)|좋(아|았|습|더|네)요|생각(이|해|했)|느낌|기분|행복|사랑|^막상|^그래서|^그런데|^하지만|^사실|^요즘|^오늘|^이번|^처음|^저|^우리|^혹시|^참고로|방법\s*[.!]?$|때문[.!]?$)/;
const SOC_DO=/(요|다|세요|니다|죠|기|음|함|줌|끝|완성|마무리|준비|ok|OK)[.!~♡♥^\s)]*$/;
const socStepOK=(s,loose)=>s.length>=2&&s.length<=260&&SOC_VERB.test(s)&&!SOC_NOTSTEP.test(s)&&!SOC_NARR.test(s)&&(loose||SOC_DO.test(s))&&!socIsIngLine(s);
function socJoin(L){const out=[];let buf=null;
  const hard=l=>socIsNoise(l)||SOC_META.test(l)||SOC_ING_HEAD.test(l)||SOC_STEP_HEAD.test(l)||socIsIngLine(l)||/^(\d{1,2}\s*[.)]|\(\d{1,2}\)|[①-⑳]|step\s*\d|\d{1,2}\s*단계)/i.test(l)||/^(tip|팁|꿀팁)\s*[:：.!]/i.test(l);
  for(const l of L){if(buf!==null&&l&&!hard(l)&&buf.length<300)buf+=' '+l;else{if(buf!==null)out.push(buf);buf=l}
    if(!buf||!SOC_CONT.test(buf)||socIsIngLine(buf)||SOC_ING_HEAD.test(buf)){out.push(buf);buf=null}}
  if(buf!==null)out.push(buf);return out}
/* v115: 유튜브 설명란 정리 — ① '00:39 재료 손질' 같은 영상 챕터(시간) 줄은 재료로 읽지 않고, 다른 조리 순서가 없을 때만 순서로 써요
   ② 한글이 없는 줄(영어 번역 · 링크)은 버려요 ③ 유튜브는 구독 · 좋아요 · 문의 · 협찬 · 음원 · 구매 링크 같은 줄도 버려요 */
const SOC_CHAP=/^\(?\d{1,2}:\d{2}(?::\d{2})?\)?\s*[-–~:|]?\s*(.*)$/;
const SOC_YTNOISE=/(구독|좋아요|알림\s*설정|문의|협찬|광고|제공\s*받|music|bgm|음원|효과음|출처|저작|copyright|인스타그램|instagram|블로그|구매|링크|bit\.ly|https?:|@[\w.]|촬영|편집|채널|커뮤니티|멤버십|후원|subscribe|계\s*산\s*서|합계|위안|원\)|\d+\s*원\b)/i;
function socParse(p){const yt=igIsYt(p.a),chap=[];
  const L=socJoin(String(p.cap||'').split(/\r?\n/).map(socLine).map(l=>{const m=l&&l.match(SOC_CHAP);if(m){if(m[1])chap.push(m[1].trim());return ''}return l}).filter(l=>!l||/[가-힣]/.test(l)).filter(l=>!l||!yt||!SOC_YTNOISE.test(l)));let mode='',stepNext=false;const ingL=[],steps=[],other=[],tips=[],numd=[],head=[];
  for(const l0 of L){let l=String(l0||'').replace(/\s*(꿀팁|팁|tip)!?\s*$/i,'').trim();if(socIsNoise(l)){if(/^(part|step)\s*\d*$/i.test(l)){mode='step';stepNext=true}continue}
    if(SOC_META.test(l)){other.push(l.replace(/^[^:：]*[:：]\s*/,''));continue}
    if(/^(tip|팁|꿀팁)\s*[:：.!]/i.test(l)){tips.push(l.replace(/^(tip|팁|꿀팁)\s*[:：.!]\s*/i,''));continue}
    const h=l.match(SOC_ING_HEAD);if(h){mode='ing';if(h[3]&&h[3].trim())ingL.push(h[3].trim());continue}
    if(SOC_STEP_HEAD.test(l)){mode='step';continue}
    const num=l.match(/^(?:\d{1,2}\s*[.)]|\(\d{1,2}\)|[①-⑳]|step\s*\d+\s*[:.)-]?|\d{1,2}\s*단계\s*[:.)]?)\s*(.+)$/i);
    if(num){const s=num[1].trim();if(socIsIngLine(s)){ingL.push(s);if(!(SOC_VERB.test(s)&&/(기|요|다|세요|줘|함|끝)[.!~]*$/.test(s)))continue;numd.push(s);mode='step';continue}if(socStepOK(s,true))numd.push(s);mode='step';continue}
    if(socIsIngLine(l)){ingL.push(l);continue}
    /* '오이 하루 절임 치트키: 전날 미리 절여…'처럼 '제목: 설명' 줄은 팁으로 */
    const lab=l.match(/^([^:：]{2,24})[:：]\s*(.{12,})$/);if(lab&&!/(요|다)$/.test(lab[1].trim())&&!(lab[1].length<=8&&socStepOK(lab[2]))){if(SOC_VERB.test(lab[2]))tips.push(lab[1].trim()+': '+lab[2].trim());else other.push(l);continue}
    if(mode==='ing'){if(socStepOK(l)){head.push(l);mode='step'}else if(l.length<=40&&!SOC_VERB.test(l))ingL.push(l);else other.push(l);continue}
    if((mode==='step'||stepNext)&&socStepOK(l)){head.push(l);stepNext=false;continue}
    other.push(l)}
  if(numd.length>=2)steps.push(...numd);else if(head.length)steps.push(...numd,...head);
  else{steps.push(...numd);/* 순서 제목·번호가 없으면 글 전체에서 '하라는' 문장만 */
    if(ingL.length)other.slice(1).forEach(l=>{if(l.length>=8&&socStepOK(l))steps.push(l)})}
  /* 챕터 줄만 있는 영상 */if(!steps.length&&!numd.length&&!head.length){const cs=chap.filter(c=>SOC_VERB.test(c)&&!/(인트로|완성|마무리|시식|먹방|엔딩|outro|intro)$/i.test(c));if(cs.length>=2)cs.forEach(c=>steps.push(c))}
  /* 재료: 괄호·슬래시까지 나눠서 */
  const toks=[];for(let t of ingL){t=t.replace(/\(([^()]*?(선택|생략|취향|기호|옵션)[^()]*)\)/g,' 〔선택〕').replace(/[()（）\[\]【】<>{}]/g,',');
    for(let x of t.split(/[,，、·•|]|\s{2,}|\s\/\s|(?<!\d)\/|\/(?!\d)|\s+(?:및|그리고)\s+/)){x=x.trim();if(x)toks.push(x)}}
  const req=[],opt=[],seen=new Set(),amt=[],ingd=[];
  for(const t of toks){if(SOC_NOTUNIT.test(t)||/(밀프렙|자취생|자취|제철|밑반찬|반찬|도시락|다이어트|캠핑|손님상|집들이|간식|야식|술안주|안주|메뉴|레시피|요리|비빔밥\s*재료)\s*$/.test(t.replace(/\s*(재료|용)\s*$/,''))&&!ING_AMT.test(t.replace(SOC_NOTUNIT,'')))continue;
    const alts=ingAlts(t.replace(/〔선택〕/g,'')).map(x=>socIngName(x.replace(/\s*(채\s*썰기|채\s*썬\s*것|다지기|다진\s*것|송송\s*썰기|깍둑\s*썰기|어슷\s*썰기|반달\s*썰기|얇게\s*썰기|썰기|손질(하기)?|슬라이스|으깨기|갈기)\s*$/,''))).filter(Boolean);/* v180: '양파 1/2개 채썰기' → 이름은 양파, 원문은 그대로 */const ns=[...new Set(alts)].filter(n=>(ING_AMT.test(t)||igKnown(n))&&!ING_FREE.test(n));
    const shown=t.replace(/〔선택〕/g,'(선택)').replace(/\s+/g,' ').trim();{const bn=igIngName(t.replace(/〔선택〕/g,''));if(ns.length||ING_FREE.test(bn)||BASIC.includes(bn))if(ING_AMT.test(t)&&shown.length<=30)amt.push(shown)}
    if(!ns.length||ns.some(n=>seen.has(n)))continue;ns.forEach(n=>seen.add(n));if(shown.length<=40)ingd.push([ns.join('|'),shown]);if(ns.every(n=>BASIC.includes(n)))continue;
    (/〔선택〕|선택|옵션|생략|기호|취향/.test(t)?opt:req).push(ns.filter(n=>!BASIC.includes(n)).join('|'))}
  const st=steps.map(s=>s.replace(/^\d{1,2}\s*[.)]\s*/,'').replace(/\s*(꿀팁|팁|tip)!?\s*$/i,'').trim()).filter(s=>s.length>=2&&SOC_VERB.test(s)&&!SOC_NOTSTEP.test(s)&&!SOC_NARR.test(s)&&(!socIsIngLine(s)||/(기|요|다|세요|줘|함|끝)[.!~]*$/.test(s))&&!/^(재료|양념|준비물)\s*([:：\]】)]|$|(을|를|은|는)?\s*(모두\s*|미리\s*)?(준비|손질|계량))/.test(s)).slice(0,15);/* v180: '양념을 붓고 졸여요'는 순서로 살려요 */
  const tclean=l=>String(l||'').replace(/\[[^\]]*\]|【[^】]*】/g,'').replace(/(초간단|간단|자취|황금)?\s*레시피\s*$/,'').replace(/[!~.\s]+$/,'').trim().slice(0,40);
  const title=[...other.filter(l=>!SOC_VERB.test(l)||l.length<20),...other].map(tclean).find(l=>l.length>=2)||'';
  const all=[...st,...tips].join(' ');let mins=0;for(const q of all.matchAll(/(\d{1,3})\s*분/g))mins+=+q[1];
  const tools=[];if(/에어\s*프라이어/.test(p.cap))tools.push('air');if(/전자\s*레인지/.test(p.cap))tools.push('micro');if(/끓|냄비|삶/.test(all))tools.push('pot');if(/팬|볶|굽|부치/.test(all))tools.push('pan');
  const time=Math.min(120,Math.max(5,mins||20)),kind=igIsYt(p.a)?'유튜브':socIsBlog(p.a)?'블로그':'인스타';
  const draft={name:title||`${igWho(p.a)} 레시피`,time,diff:st.length>6?'중':'하',tools,tags:time<=15?['quick']:[],req:req.slice(0,30),opt:opt.slice(0,30),
    point:p.a==='me'?`${kind}에서 가져온 레시피`:`${igWho(p.a)} ${kind} 레시피`,steps:st,tip:tips.slice(0,2).join(' · ').slice(0,160),src:p.url,img:igIsImg(p.img)?p.img:'',from:p.a==='me'?'':p.a,amt:[...new Set(amt)].join(', ').slice(0,300),ingd:ingd.slice(0,30)};
  const r=req.length>=1&&st.length>=1?norm({...draft,id:'my-ig-'+igHash(p.id)},0):null;return {r,draft}}

/* 표로 적힌 재료(| 무 | 500g | 고춧가루 | 3큰술 |)는 '무 500g, 고춧가루 3큰술' 한 줄로 */
function socTable(l){if(!/^\s*\|.*\|\s*$/.test(l))return l;if(/^\s*\|?[\s:|-]+\|?\s*$/.test(l))return '';
  const c=l.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim()).filter(Boolean);if(!c.length)return '';
  if(c.length%2===0&&c.every((x,i)=>i%2===0||/[\d½¼¾⅓⅔]|약간|적당|조금|한\s*줌|꼬집/.test(x)))return c.reduce((a,x,i)=>i%2?a:a.concat(x+' '+c[i+1]),[]).join(', ');
  return c.join(' ')}
/* ── 블로그 글 읽기 ── */
function socBlogUrl(u){u=String(u||'').trim();let m=u.match(/^https?:\/\/(?:m\.)?blog\.naver\.com\/([\w-]+)\/(\d+)/i);if(m)return `https://m.blog.naver.com/${m[1]}/${m[2]}`;
  m=u.match(/blog\.naver\.com\/PostView\.n[a-z]*\?[^#]*blogId=([\w-]+)[^#]*logNo=(\d+)/i)||u.match(/blog\.naver\.com\/PostView\.n[a-z]*\?[^#]*logNo=(\d+)[^#]*blogId=([\w-]+)/i);
  if(m)return /logNo=\d+[^#]*blogId/i.test(u)?`https://m.blog.naver.com/${m[2]}/${m[1]}`:`https://m.blog.naver.com/${m[1]}/${m[2]}`;return u.replace(/^http:/i,'https:')}
const socBlogHost=u=>{try{const x=new URL(u);const n=x.pathname.match(/^\/([\w-]+)\/\d+/);return /blog\.naver\.com$/i.test(x.hostname)&&n?'naver/'+n[1]:x.hostname.replace(/^www\.|^m\./,'')}catch(e){return 'blog'}};
async function socBlogRead(url){let t='';try{const r=await fetch('https://r.jina.ai/'+url,{headers:{'X-Return-Format':'markdown'}});if(r.ok)t=await r.text()}catch(e){}
  if(!/Markdown Content:/.test(t)){try{const r=await fetch('https://r.jina.ai/'+url,{headers:{'X-No-Cache':'true','X-Timeout':'20'}});if(r.ok)t=await r.text()}catch(e){}}
  let title=(t.match(/^Title:\s*(.+)$/m)||[])[1]||'',body=t.includes('Markdown Content:')?t.slice(t.indexOf('Markdown Content:')+17):'';
  if(!body){try{const h=String(await igFetch(url));title=title||((h.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)/i)||[])[1]||'');body=igText(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,''))}catch(e){}}
  const imgs=[...new Set([...body.matchAll(/!\[[^\]]*\]\((https:\/\/\S+?)\)(?=\]|\s|$)/g)].map(m=>m[1]))].filter(u=>/phinf|pstatic\.net|blogfiles|postfiles|daumcdn|kakaocdn|tistory|\.(jpe?g|png|webp)(\?|$)/i.test(u)&&!/(icon|logo|emoji|sticker|profile|static\/|blank|spacer|\.gif|storep-phinf|ssl\.pstatic\.net\/static|type=f\d{2,3}(_|$)|m\.blog\.naver\.com\/[\w-]+\/\d+$)/i.test(u));
  /* 블로그 화면 문구 걸러내기: 링크만 있는 줄(다른 글 제목·태그·메뉴), 링크가 2개 이상인 줄, 메뉴·버튼 문구, 날짜, 작성자 줄 */
  const text=body.replace(/\[?!\[[^\]]*\]\(https:\/\/\S+?\)(?=\]|\s|$)\]?(\([^)\s]*\))?/g,'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').split('\n')
    .filter(l=>!/^\s*([*\-]\s*)?\[[^\]]*\]\([^)]*\)\s*$/.test(l)&&(l.match(/\]\(https?:/g)||[]).length<2&&!/BlogTagView|PostList|ProfileView|MyBlog|feedmaker|피드메이커/i.test(l))
    .map(l=>l.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/^#{1,6}\s*/,'')).map(socTable).map(socLine).filter(l=>!socIsNoise(l)&&l.length<400)
    .filter((l,i,a)=>!(i<4&&l===title.replace(/\s*[:|]\s*네이버 블로그\s*$/,'').trim()&&a.indexOf(l)!==i)).join('\n').replace(/\n{2,}/g,'\n');
  title=title.replace(/\s*[:|]\s*네이버 블로그\s*$/,'').replace(/\s*-\s*티스토리\s*$/,'').trim();
  const name=(t.match(/^Title:.*?:\s*(.+?)\s*:\s*네이버 블로그/m)||[])[1]||'';
  return {title,text:text.slice(0,9000),img:imgs[0]||'',imgs:imgs.slice(0,6),blogName:name}}
async function socBlog(url){const u=socBlogUrl(url);igMsg('<span class="spin"></span>블로그 글을 읽는 중이에요… (10~30초)',1);$('#igGo').disabled=true;
  try{const B=await socBlogRead(u);if(!B.text||B.text.length<40){igMsg('글을 읽지 못했어요. 비공개 글이거나 사이트가 막았을 수 있어요. 글 내용을 복사해서 붙여 넣어도 돼요.');playSfx('error');return}
    const h='blog_'+igHash(socBlogHost(u)).slice(0,10);const M=igJ(SOC_BLOGS,{})||{};M[h]=B.blogName||M[h]||socBlogHost(u).replace(/^naver\//,'').slice(0,20);igW(SOC_BLOGS,M);
    let rx=null,why='';if(getKey()){igMsg('<span class="spin"></span>Claude가 레시피 형식으로 정리하는 중이에요…',1);try{rx=await socAI((B.title?B.title+'\n':'')+B.text,u,B.imgs)}catch(e){why=errText(e)}}
    const add=igMerge(h,[{id:'blog:'+u,url:u,cap:((B.title?B.title+'\n':'')+B.text).slice(0,2200),img:B.img,ts:Date.now()}],false,'manual');
    const id=h+':'+igHash('blog:'+u),full=((B.title?B.title+'\n':'')+B.text).slice(0,8000);igPatch(id,rx?{rx,imgs:B.imgs,cap:full,full:1}:{imgs:B.imgs,cap:full,full:1});IG_POOLSIG='';$('#igPaste').value='';if(add.length)igAfter(add,'manual');else{igPool();igRender()}
    const p=igPosts().find(x=>x.id===id),r=p&&igRecipe(p).r;
    igMsg(r?`✓ 블로그 레시피로 읽었어요: <b>${esc(r.name)}</b> (재료 ${r.req.length}개 · ${r.steps.length}단계)${rx?' · Claude가 앱 형식으로 정리했어요':''} → 메뉴추천에도 들어갔어요.`
      :`✓ 글을 가져왔어요. 다만 재료·만드는 법을 찾지 못해서 레시피로는 읽지 못했어요.${why?` (${esc(why)})`:getKey()?'':' Claude API 키가 있으면 더 잘 읽어요.'}`,1);playSfx(r?'success':'tap')}
  catch(e){igMsg('글을 읽지 못했어요. 잠시 뒤 다시 해 주세요.');playSfx('error')}finally{$('#igGo').disabled=false}}

/* ── 붙여넣기 칸: 블로그 주소는 블로그로, 캡션·유튜브는 가져온 뒤 Claude로 정리 ── */
const SOC_FEED=/(rss|feed|atom|\.xml|\.json)(\b|$)|rss\.app|feeds\./i;
{const _smart=igSmart;igSmart=async function(raw){const t=String(raw||'').trim(),urls=t.match(/https?:\/\/[^\s<>"']+/g)||[];
  const blog=urls.find(u=>!/instagram\.com|instagr\.am|youtube\.com|youtu\.be/i.test(u)&&!SOC_FEED.test(u));
  const rest=t.replace(/https?:\/\/[^\s<>"']+/g,'').trim();
  if(blog&&rest.length<30){await socBlog(blog);return}
  const before=new Set(igPosts().map(p=>p.id));await _smart(raw);
  /* 새로 들어온 글(캡션·유튜브 영상)은 키가 있으면 Claude로 앱 형식 정리 */
  if(!getKey())return;const fresh=igPosts().filter(p=>!before.has(p.id)&&!p.rx&&p.via==='manual'&&p.cap.length>=30).slice(0,3);
  for(const p of fresh){try{const prev=$('#igQMsg').innerHTML;igMsg(prev+'<br><span class="spin"></span>Claude가 레시피 형식으로 정리하는 중…',1);const rx=await socAI(p.cap,p.url);igPatch(p.id,{rx});IG_POOLSIG='';igPool();igRender();
    const r=igRecipe(igPosts().find(x=>x.id===p.id)).r;igMsg(`✓ <b>${esc(r.name)}</b> — Claude가 메뉴추천 레시피 형식으로 정리했어요 (재료 ${r.req.length}개 · ${r.steps.length}단계).`,1);playSfx('success')}catch(e){}}}}

/* ── 상세 화면 ── */
let HALLRX=igJ(SOC_HALL,{})||{};
function hallApply(id,o){const h=HALL.find(x=>x.id===id);if(!h||!o)return false;Object.assign(h,{steps:o.steps.slice(0,10),tip:o.tip||h.tip,keep:o.keep||h.keep||'',pair:o.pair||h.pair||'',point:h.point||o.point||''});h.organized=true;h.cheffy=false;return true}
/* 명예의 전당 653개 모두 냉털셰프가 쓴 조리 순서를 먼저 넣어 둬요 (Claude로 원문을 정리하면 그걸로 바뀌어요) */
if(window.HALL_STEPS)for(const h of HALL){const o=window.HALL_STEPS[String(h.id).slice(1)];if(o&&Array.isArray(o.s)&&o.s.length&&!h.steps.length){h.steps=o.s.slice(0,10);h.tip=h.tip||o.t||'';h.cheffy=true}}
/* 같은 이름의 다른 명예의 전당 레시피(재료만 조금 다른 버전)는 같은 순서를 빌려 써요 */
{const byName={},nk=n=>String(n||'').replace(/\s/g,'');for(const h of HALL)if(h.cheffy&&!byName[nk(h.name)])byName[nk(h.name)]=h;for(const h of HALL){if(h.steps.length)continue;const o=byName[nk(h.name)];if(o){h.steps=o.steps.slice();h.tip=h.tip||o.tip||'';h.cheffy=true}}}
for(const [id,o] of Object.entries(HALLRX))if(o&&Array.isArray(o.steps)&&o.steps.length)hallApply(id,o);
function hallSave(id,o){const rx=socRx({...o,name:o.name||(HALL.find(x=>x.id===id)||{}).name,req:o.req&&o.req.length?o.req:(HALL.find(x=>x.id===id)||{}).req});HALLRX[id]={steps:rx.steps,tip:rx.tip,keep:rx.keep,pair:rx.pair,point:rx.point};igW(SOC_HALL,HALLRX);hallApply(id,HALLRX[id])}
{const _rd=renderDetail;renderDetail=function(e){_rd.apply(this,arguments);const r=e&&e.r,d=$('#detail');if(!r||!d)return;
  d.querySelectorAll('.pill.ig').forEach(p=>p.textContent=socKind(r));
  if(r.hall){const box=d.querySelector('.srcbtn');
    if(!r.steps.length&&box){box.insertAdjacentHTML('beforebegin',`<div class="soc-org"><button type="button" class="chat-send" data-hallorg="${esc(r.id)}">📋 조리 순서 정리해서 보기</button>
      <p class="t-caption" id="hallMsg">만개의레시피 원문을 읽고 메뉴추천 레시피처럼 3~10단계로 정리해요${getKey()?' (Claude API 키 사용)':''}.</p>
      ${getKey()?'':`<details class="soc-free"><summary class="t-caption">키 없이 무료로: Claude 앱에서 정리하기</summary><p class="t-caption">① 버튼을 누르면 부탁할 글이 복사되고 Claude가 열려요 ② 보내고 답의 코드 블록을 복사 ③ 돌아와서 ③을 눌러요.</p>
        <div class="soc-row"><a class="chip" href="https://claude.ai/new" target="_blank" rel="noopener" data-hallopen="${esc(r.id)}">① 복사하고 Claude 열기 ↗</a><button type="button" class="chip" data-hallpaste="${esc(r.id)}">③ 복사한 답으로 채우기</button></div>
        <textarea class="soc-pastebox" data-hallbox="${esc(r.id)}" rows="3" hidden placeholder="Claude 답을 여기에 붙여 넣어 주세요"></textarea></details>`}</div>`)}
    else if(r.steps.length&&r.src){const ol=d.querySelector('.db ol,.db .steps')||d.querySelector('.db h3');if(ol&&!d.querySelector('.soc-hsrc'))(ol.closest('ol')||ol).insertAdjacentHTML('afterend',r.cheffy?`<p class="t-caption soc-hsrc">🍳 냉털셰프 정리 · 앱에 적힌 재료로 직접 쓴 조리 순서라 원문 레시피와 양념 비율·순서가 다를 수 있어요 · <a class="btn--text" href="${esc(r.src)}" target="_blank" rel="noopener">원문 보기 ↗</a>${getKey()?` · <button type="button" class="btn--text" data-hallorg="${esc(r.id)}">원문 기준으로 다시 정리</button>`:''}</p><p class="t-caption" id="hallMsg"></p>`:`<p class="t-caption soc-hsrc">만개의레시피 원문을 앱 형식으로 정리한 순서예요 · <a class="btn--text" href="${esc(r.src)}" target="_blank" rel="noopener">원문 보기 ↗</a></p>`)}}
  /* 소셜 레시피: 키가 있으면 앱 형식으로 다시 정리 */
  const p=(r.ig||/instagram\.com|instagr\.am|youtu/i.test(r.src||'')||socIsBlog(r.from))?igPostOf(r):null;
  if(p&&!p.rx&&getKey()){const a=d.querySelector('.ig-dacts');a&&a.insertAdjacentHTML('beforeend',`<button type="button" class="chip" data-socorg="${esc(p.id)}">✨ 레시피 형식으로 정리</button>`)}}}
const hallMsg=(t,c)=>{const m=$('#hallMsg');if(m){m.className='t-caption'+(c?' '+c:'');m.innerHTML=t}};
document.addEventListener('click',async e=>{const T=e.target;
  const ho=T.closest('[data-hallorg]');if(ho){const r=findR(ho.dataset.hallorg);if(!r)return;
    if(!getKey()){playSfx('tap');const f=$('#detail .soc-free');f&&(f.open=true);hallMsg('Claude API 키가 없어요. 아래 「키 없이 무료로」로 정리하거나, 내 레시피 추가 화면에서 키를 넣어 주세요.','bad');return}
    btnLoading(ho,true);hallMsg('<span class="spin"></span>Claude가 원문을 읽고 정리하는 중이에요… (10~30초)');
    try{const o=await callClaude(r.src);if(o&&o.error)throw new Error('ERR:'+o.error);hallSave(r.id,o);playSfx('success');toast(`'${r.name}' 조리 순서를 정리했어요`);render()}
    catch(x){playSfx('error');hallMsg(esc(x instanceof TypeError?'인터넷 연결을 확인해 주세요.':errText(x)),'bad')}finally{btnLoading(ho,false)}return}
  const hop=T.closest('[data-hallopen]');if(hop){const r=findR(hop.dataset.hallopen);if(!r)return;const pr=buildPrompt(r.src,true);hop.href='https://claude.ai/new?q='+encodeURIComponent(pr);try{navigator.clipboard.writeText(pr)}catch(x){}return}
  const hp=T.closest('[data-hallpaste]');if(hp){const id=hp.dataset.hallpaste,box=document.querySelector(`[data-hallbox="${CSS.escape(id)}"]`);if(box&&box.hidden){box.hidden=false}let t='';try{t=await Promise.race([navigator.clipboard.readText(),new Promise(r=>setTimeout(()=>r(''),1500))])}catch(x){}
    if(!t&&box&&!box.value){box.focus();hallMsg('복사한 답을 아래 칸에 붙여 넣으면 바로 채워요.');return}t=t||(box&&box.value)||'';try{const o=parseOut(t);if(o.error)throw new Error('ERR:'+o.error);hallSave(id,o);playSfx('success');toast('조리 순서를 정리했어요');render()}catch(x){playSfx('error');hallMsg(esc(errText(x)==='결과를 읽지 못했어요. 다시 시도하거나 다른 주소로 해 보세요.'?'답을 읽지 못했어요. 코드 블록 전체를 복사했는지 확인해 주세요.':errText(x)),'bad')}return}
  const so=T.closest('[data-socorg]');if(so){const p=igPosts().find(x=>x.id===so.dataset.socorg);if(!p)return;btnLoading(so,true);
    try{const rx=await socAI(p.cap,p.url,p.imgs);igPatch(p.id,{rx});IG_POOLSIG='';const np=igPosts().find(x=>x.id===p.id),nr=igRecipe(np).r;
      if(np.saved){const i=MY.findIndex(x=>x.id===np.saved);if(i>=0){MY[i]={...nr,id:MY[i].id};saveMy();ALLING=null}}
      igPool();igRender();render();playSfx('success');toast(`'${nr.name}' — 메뉴추천 레시피 형식으로 정리했어요`)}
    catch(x){playSfx('error');toast(x instanceof TypeError?'인터넷 연결을 확인해 주세요':errText(x))}finally{btnLoading(so,false)}return}});
document.addEventListener('input',e=>{const b=e.target.closest&&e.target.closest('[data-hallbox]');if(!b||!/\}\s*`*\s*$/.test(b.value))return;try{const o=parseOut(b.value);if(o.error)return;hallSave(b.dataset.hallbox,o);playSfx('success');toast('조리 순서를 정리했어요');render()}catch(x){}});

/* ── 소셜 탭 글자 ── */
{const ph=document.querySelector('#pgInsta .phead .t-caption');if(ph)ph.textContent='인스타 · 유튜브 · 블로그 레시피를 모아 보고, 레시피는 메뉴추천에도 같은 모양으로 들어가요.';
  const qt=document.querySelector('#igQuick .ig-qt .t-caption');if(qt)qt.textContent='인스타 · 유튜브 · 블로그 주소나 게시물 캡션 아무거나';
  const pa=$('#igPaste');if(pa)pa.placeholder='예) https://blog.naver.com/아이디/글번호  (블로그 레시피 글)\nhttps://www.youtube.com/watch?v=…  (유튜브 영상·채널)\nhttps://www.instagram.com/요리계정/ 또는 인스타 캡션 붙여 넣기';
  const go=$('#igGo');if(go)go.textContent='가져오기';const rm=$('#igRecMore');if(rm)rm.textContent='소셜 탭 ›';const t=$('#igT');if(t)t.textContent='팔로우 · 가져온 레시피'}
/* 앞에서 이미 만들어 둔 소셜 레시피 목록도 새 형식으로 다시 */
IG_POOLSIG='';igPool();

/* ── 인스타 표지 사진: 피드에 사진이 안 온 글(릴스·캐러셀)은 게시물 페이지를 읽기 도우미로 읽어 대표 사진을 가져와요 (v94)
   찾은 사진은 igThumbRun이 이 폰에 작은 사진으로 저장해 둬서, 인스타 사진 주소가 만료돼도 계속 보여요.
   내 레시피로 저장해 둔 글도 사진이 없으면 같이 채워요. */
const IG_CV2='fridge-chef-ig-cover2';
async function socIgCover(url){const u=String(url||'').split('?')[0];let img='';
  try{const r=await fetch('https://r.jina.ai/'+u);if(r.ok){const t=await r.text();const m=[...t.matchAll(/!\[[^\]]*\]\((https:\/\/[^)\s]*(?:cdninstagram\.com|fbcdn\.net)[^)\s]*)\)/g)].map(x=>x[1]).find(x=>/scontent|fbcdn/i.test(x)&&!/static\.cdninstagram|rsrc\.php|\/rsrc\/|s150x150|s320x320|profile|_s\.jpg/i.test(x));if(m)img=m}}catch(e){}
  if(!img){try{const h=String(await igFetch(u));const m=h.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)/i)||h.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image/i);if(m)img=m[1].replace(/&amp;/g,'&')}catch(e){}}
  return igIsImg(img)?img:''}
igCoverFind=async function(){const tried=igJ(IG_CV2,{})||{};let n=0,ch=0;
  for(const p of igPosts().sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,IG_TH_MAX)){if(igIsImg(p.img)||!/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\//i.test(p.url||''))continue;if(Date.now()-(tried[p.id]||0)<6*3600e3)continue;if(++n>12)break;
    tried[p.id]=Date.now();const u=await socIgCover(p.url);
    if(u){const P=igPosts(),o=P.find(x=>x.id===p.id);if(o){o.img=u;igW(IGK.p,P);ch++;if(o.saved){const i=MY.findIndex(x=>x.id===o.saved);if(i>=0&&!MY[i].img){MY[i]={...MY[i],img:u};saveMy();ALLING=null}}}}}
  igW(IG_CV2,tried);if(ch){IG_POOLSIG='';igPool();typeof igRender==='function'&&igRender();typeof render==='function'&&render()}return ch};
/* 내 레시피로 저장된 인스타 레시피 중 사진 없는 것: 원문 글 사진으로 채우기 */
(function(){const P=igPosts();let c=0;MY.forEach((r,i)=>{if(r.img||!r.src)return;const p=[P.find(x=>x.saved&&x.saved===r.id)].concat(P.filter(x=>x.url&&x.url===r.src).length===1?P.filter(x=>x.url===r.src):[]).find(x=>x&&igIsImg(x.img));if(p){MY[i]={...r,img:p.img};c++}});if(c){saveMy();ALLING=null;render()}})();
setTimeout(()=>{try{igThumbRun()}catch(e){}},2500);

/* ── 소셜 레시피를 영상으로 보기 (v95) ──
   · 유튜브: youtube-nocookie 임베드 · 인스타: 게시물 공식 임베드(instagram.com/p|reel/코드/embed) — 앱이 영상 파일을 받아 오지 않고 원래 자리에서 재생해요.
   · 카드에는 ▶ 표시만, 상세 화면에서 사진을 누르면(또는 「▶ 영상으로 보기」) 그 자리에서 영상이 재생돼요. 데이터를 아끼려고 누를 때만 불러와요. */
function socVideo(r){const s=String(r&&r.src||'');const v=typeof ytVid==='function'?ytVid(s):'';
  if(v&&/youtu/i.test(s))return {kind:'yt',tall:/\/shorts\//i.test(s),url:`https://www.youtube-nocookie.com/embed/${v}?playsinline=1&rel=0&autoplay=1`,label:'유튜브'};
  const m=s.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]{5,})/i);
  if(m)return {kind:'ig',tall:true,reel:m[1]!=='p',url:`https://www.instagram.com/${m[1]==='p'?'p':'reel'}/${m[2]}/embed/`,label:'인스타'};return null}
{const _card=card;card=function(e){let h=_card.apply(this,arguments);const r=e&&e.r,v=r&&(r.ig||r.from||/instagram|youtu/i.test(r.src||''))&&socVideo(r);
  if(v&&(v.kind==='yt'||v.reel))h=h.replace('</figure>','<span class="rph-play" aria-label="영상">▶</span></figure>');if(v)h=h.replace(/<figure\b/,`<figure data-socsrc="${esc(r.src)}"`);return h}}
{const _rdv=renderDetail;renderDetail=function(e){_rdv.apply(this,arguments);const r=e&&e.r,v=r&&socVideo(r),d=$('#detail');if(!v||!d)return;const f=d.querySelector('.rph-detail');if(!f)return;
  f.classList.add('soc-vf');f.dataset.socsrc=r.src;f.insertAdjacentHTML('beforeend',`<button type="button" class="soc-vbtn" data-socvid="1" aria-label="${v.label} 영상으로 보기">▶</button>`);
  const m=d.querySelector('.dh .meta');m&&m.insertAdjacentHTML('beforeend',`<button type="button" class="pill soc-vpill" data-socvid="1">▶ ${v.kind==='yt'||v.reel?'영상으로 보기':'게시물로 보기'}</button>`)}}
document.addEventListener('click',e=>{const b=e.target.closest('#detail [data-socvid],#detail .soc-vf');if(!b||e.target.closest('.rph-edit'))return;const r=findR(st.sel),v=r&&socVideo(r),f=$('#detail .rph-detail');if(!v||!f)return;
  /* 자동 재생 중인 인스타 영상: 누르면 그 자리에서 소리 켜고 조작 막대 보이기 */
  const av=f.querySelector('video.soc-av');if(av){playSfx('select');av.muted=false;av.controls=true;av.loop=false;av.classList.add('is-full');av.play().catch(()=>{});document.querySelectorAll('#detail [data-socvid]').forEach(x=>x.remove());f.classList.remove('soc-vf');return}
  playSfx('select');f.outerHTML=`<div class="soc-video${v.tall?' is-tall':''}${v.kind==='ig'?' is-ig':''}"><iframe src="${esc(v.url)}" title="${esc(r.name)} ${v.label} 영상" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  document.querySelectorAll('#detail [data-socvid]').forEach(x=>x.remove())});

/* v141: 한 게시물에서 레시피를 여러 개 나눠 읽으면 같은 원문 주소의 글이 여러 개예요.
   예전엔 '원문 주소가 같으면 같은 레시피'로 짝을 지어서, 앱을 열 때마다 다른 레시피 내용으로 덮어써지고(중복 · 조리순서 뒤섞임) 있었어요.
   → 저장 표시(saved)로 먼저 짝을 짓고, 주소로는 그 주소의 글이 하나뿐일 때만 짝을 지어요.
   · 인스타 프로필(embed)로 팔로우한 계정 레시피는 igembed.js의 규칙으로 읽어야 해서, 앱을 열 때 하는 옛 정리에서는 빼요. */
function socUrlOne(P,url){return !!url&&P.filter(x=>x.url===url).length===1}
function socPostOfMy(P,r){return P.find(x=>x.saved&&x.saved===r.id)||(socUrlOne(P,r.src)?P.find(x=>x.url===r.src):null)}
function socMyIdxOfPost(P,p){let i=p&&p.saved?MY.findIndex(x=>x.id===p.saved):-1;if(i<0&&p&&socUrlOne(P,p.url))i=MY.findIndex(x=>x.src===p.url);return i}
function socEmbH(h){try{return !!h&&igAccts().some(a=>a.h===h&&/instagram\.com\/[\w.]+\/embed\/?$/i.test(a.feed||''))}catch(e){return false}}
/* ── v96: 재료 칸에 분량 줄 · 예전에 저장한 소셜 레시피도 새 규칙으로 정리 ── */
{const _rda=renderDetail;renderDetail=function(e){_rda.apply(this,arguments);const r=e&&e.r;if(!r||!r.amt)return;const b=[...document.querySelectorAll('#detail .box')].find(x=>{const t=x.querySelector('b');return t&&t.textContent.trim()==='재료'});
  if(b&&!b.querySelector('.soc-amt'))b.insertAdjacentHTML('beforeend',`<br><span class="small soc-amt">분량 · ${esc(r.amt)}</span>`)}}
(function(){const P=igPosts();let ch=0;
  MY.forEach((r,i)=>{if(!(r.from||/instagram\.com|instagr\.am|youtu/i.test(r.src||'')||socIsBlog(r.from)))return;if(socEmbH(r.from))return;
    const p=socPostOfMy(P,r);if(p&&!p.rx){const n=igRecipe(p).r;if(n){MY[i]={...n,id:r.id,img:r.img||n.img};ch++;return}}
    const st=(r.steps||[]).filter(s=>!/^(재료를 준비해요|재료 준비\s*[:：]|\[?재료\]?\s*[:：]?)/.test(s)&&!socIsIngLine(s)&&SOC_VERB.test(s)&&!SOC_NOTSTEP.test(s)&&!SOC_NARR.test(s));
    const clean=a=>(a||[]).filter(g=>g.split('|').every(x=>socIngName(x)===x||igKnown(x)));
    const req=clean(r.req),opt=clean(r.opt),amt=String(r.amt||'').split(/,\s*/).filter(x=>x&&!SOC_NOTUNIT.test(x)&&!SOC_META.test(x)&&!/(추천\s*상황|밀프렙|자취)/.test(x)).join(', ');
    if(amt!==String(r.amt||'')){MY[i]={...r,amt};r=MY[i];ch++}
    if(req.length&&(st.length!==r.steps.length||req.length!==r.req.length||opt.length!==r.opt.length)){MY[i]={...r,steps:st,req,opt};ch++}});
  if(ch){saveMy();ALLING=null;IG_POOLSIG='';igPool();typeof render==='function'&&render()}})();

/* ── v97: 소셜 탭 목록에서 영상이 저절로 재생돼요 ──
   · 화면에 절반 이상 보이는 카드만 소리 없이 재생하고, 지나가면 멈춰요(데이터·배터리 절약).
   · 유튜브: youtube-nocookie 임베드(음소거·반복) · 인스타 릴스: 게시물 임베드 페이지에서 영상 주소를 찾아 <video>로 재생해요.
     인스타 영상 주소는 하루쯤 지나면 만료돼서, 이 폰에 주소만 잠깐 저장했다가 오래되거나 안 열리면 다시 찾아요.
   · 상세 화면도 사진 자리에서 소리 없이 재생되고, 누르면 소리가 켜져요.
   · 소셜 탭 위 「▶ 영상 자동재생」 버튼으로 끌 수 있어요. */
const SOC_AP='fridge-chef-soc-autoplay',SOC_VC='fridge-chef-soc-vid';
const socAPOn=()=>{try{return localStorage.getItem(SOC_AP)!=='0'}catch(e){return true}};
let SOC_VCACHE=igJ(SOC_VC,{})||{};
function socIgCode(s){const m=String(s||'').match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]{5,})/i);return m?m[2]:''}
function socPickMp4(t){t=String(t||'').replace(/\\+\//g,'/').replace(/\\+u0026/gi,'&').replace(/\\+"/g,'"').replace(/&amp;/g,'&');
  const m=t.match(/"video_url"\s*:\s*"(https:[^"]+)"/)||t.match(/"video_versions"\s*:\s*\[\s*\{[^\]]*?"url"\s*:\s*"(https:[^"]+)"/)||t.match(/<meta[^>]+property=["']og:video(?::secure_url)?["'][^>]*content=["'](https:[^"']+)/i)||t.match(/<video[^>]+src=["'](https:[^"']+)/i)||t.match(/(https:\/\/[^"'\s)<>]*(?:cdninstagram\.com|fbcdn\.net)[^"'\s)<>]*\.mp4[^"'\s)<>]*)/i);
  const u=m?m[1]:'';return /^https:\/\/[^/]*(cdninstagram\.com|fbcdn\.net)\//i.test(u)?u:''}
async function socIgMp4(code,force){const c=SOC_VCACHE[code],now=Date.now();
  if(!force&&c){const age=now-c.ts;if(c.u&&age<18*3600e3)return c.u;if(!c.u&&age<(c.soft?15*60e3:72*3600e3))return ''}
  /* ① 임베드 글(가벼워요, 6KB): [Video](…mp4) 줄이 있으면 그걸로
     ② 없으면(인스타가 「Watch on Instagram」으로 막은 릴스 — 음원 있는 릴스가 많아요) 릴스 페이지 HTML에서 video_versions(소리 있는 mp4)를 찾아요.
        페이지가 커서(약 1MB) ①에서 못 찾을 때만 읽어요. 찾은 주소는 18시간 기억해요.
     읽기 도우미가 잠깐 막히거나 실패하면 15분 뒤 다시, 영상이 없는 사진 글이면 3일 뒤 다시 확인해요. */
  let u='',soft=false;const nc=force?{'X-No-Cache':'true'}:{};
  for(const [p,h] of [[`https://www.instagram.com/p/${code}/embed/captioned/`,nc],[`https://www.instagram.com/reel/${code}/`,{'X-Return-Format':'html',...nc}]]){
    try{const r=await fetch('https://r.jina.ai/'+p,Object.keys(h).length?{headers:h}:{});if(r.ok){u=socPickMp4(await r.text());if(u)break}else soft=true}catch(e){soft=true}}
  SOC_VCACHE[code]={u,ts:now,...(!u&&soft?{soft:1}:{})};const ks=Object.keys(SOC_VCACHE);if(ks.length>150)ks.sort((a,b)=>SOC_VCACHE[a].ts-SOC_VCACHE[b].ts).slice(0,ks.length-150).forEach(k=>delete SOC_VCACHE[k]);igW(SOC_VC,SOC_VCACHE);return u}
/* 예전 버전이 「영상 없음」으로 기억해 둔 글은 새 방법으로 다시 찾아요 */
try{if(!localStorage.getItem('fridge-chef-soc-vid-v2')){for(const k of Object.keys(SOC_VCACHE))if(!SOC_VCACHE[k].u)delete SOC_VCACHE[k];igW(SOC_VC,SOC_VCACHE);localStorage.setItem('fridge-chef-soc-vid-v2','1')}}catch(e){}
let SOC_VQ=Promise.resolve();const socQ=f=>(SOC_VQ=SOC_VQ.then(f,f));
function socAttach(f,u,code,tries){if(f.querySelector('video.soc-av'))return;const v=document.createElement('video');v.className='soc-av';
  v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.preload='auto';v.tabIndex=-1;['playsinline','webkit-playsinline','muted'].forEach(a=>v.setAttribute(a,''));v.setAttribute('aria-hidden','true');
  v.addEventListener('playing',()=>f.classList.add('is-playing'));
  v.addEventListener('error',async()=>{v.remove();f.classList.remove('is-playing');if((tries||0)>=1)return;const n=await socIgMp4(code,true);if(n&&n!==u&&f.isConnected)socAttach(f,n,code,1)},{once:true});
  v.src=u;f.appendChild(v);if(f.dataset.socvis==='1')v.play().catch(()=>{});else v.pause()}
function socVis(f,on){f.dataset.socvis=on?'1':'';const v=f.querySelector('video.soc-av'),y=f.querySelector('iframe.soc-av');
  if(!on){if(v&&!v.controls)try{v.pause()}catch(e){}if(y)y.remove();f.querySelectorAll('.soc-flip').forEach(x=>{clearInterval(x._t);x.remove()});if(!v||!v.controls)f.classList.remove('is-playing');return}
  if(!socAPOn())return;if(v){v.play().catch(()=>{});return}
  const src=f.dataset.socsrc||'',yt=/youtu/i.test(src)&&typeof ytVid==='function'?ytVid(src):'';
  if(yt){if(!y&&!f.querySelector('.soc-flip'))ytPreview(f,yt);return}
  const code=socIgCode(src);if(!code||f.dataset.socq)return;f.dataset.socq='1';
  socQ(async()=>{let u='';try{u=await socIgMp4(code)}catch(e){}delete f.dataset.socq;if(u&&f.isConnected&&socAPOn())socAttach(f,u,code)})}
const SOC_IO='IntersectionObserver' in window?new IntersectionObserver(es=>{for(const e of es)socVis(e.target,e.isIntersecting&&e.intersectionRatio>=.5)},{threshold:[0,.5,.9]}):null;
function socScan(){if(!SOC_IO)return;document.querySelectorAll('#pgInsta figure[data-socsrc]:not([data-socio]),#detail .rph-detail[data-socsrc]:not([data-socio])').forEach(f=>{f.dataset.socio='1';SOC_IO.observe(f)})}
new MutationObserver(()=>{clearTimeout(socScan.t);socScan.t=setTimeout(socScan,150)}).observe(document.body,{childList:true,subtree:true});
socScan();
/* 켜고 끄는 버튼 */
function socAPBtn(){const b=$('#socAP');if(b){b.textContent=socAPOn()?'▶ 영상 자동재생 켜짐':'■ 영상 자동재생 꺼짐';b.setAttribute('aria-pressed',socAPOn()?'true':'false')}}
{const ph=document.querySelector('#pgInsta .phead');if(ph&&!$('#socAP')){ph.insertAdjacentHTML('beforeend','<button type="button" class="chip soc-apbtn" id="socAP"></button>');socAPBtn()}}
document.addEventListener('click',e=>{if(!e.target.closest('#socAP'))return;try{localStorage.setItem(SOC_AP,socAPOn()?'0':'1')}catch(x){}playSfx('tap');socAPBtn();
  document.querySelectorAll('[data-socio]').forEach(f=>{if(socAPOn()){if(f.dataset.socvis==='1')socVis(f,true)}else{f.querySelectorAll('.soc-av').forEach(x=>x.remove());f.classList.remove('is-playing')}});
  toast(socAPOn()?'소셜 영상이 저절로 재생돼요 (소리 없이)':'영상 자동재생을 껐어요')});

/* ── v98: 블로그 글 전체 다시 읽기 · 키 없이 Claude 앱으로 정리 ──
   · 예전엔 블로그 글을 앞 2200자까지만 저장해서, 앞쪽 이야기만 남고 실제 만드는 법이 잘린 글이 있었어요.
     그런 글은 앱을 열면 글 전체(8000자까지)를 다시 읽어서 레시피를 다시 정리하고, 내 레시피로 저장한 것도 같이 고쳐요.
   · API 키가 없어도: 상세 화면 「키 없이 무료로: Claude 앱에서 정리하기」 → 글이 복사되고 Claude가 열려요 → 답을 복사해 오면 채워요. */
function socResave(id){const P=igPosts(),p=P.find(x=>x.id===id);if(!p)return false;const n=igRecipe(p).r;
  const i=socMyIdxOfPost(P,p);if(i<0)return false;
  MY[i]=n?{...n,id:MY[i].id,img:MY[i].img||n.img}:{...MY[i],steps:(MY[i].steps||[]).filter(x=>socStepOK(x))};saveMy();ALLING=null;return true}
setTimeout(async()=>{const P=igPosts().filter(p=>socIsBlog(p.a)&&!p.full&&!p.rx&&/^https?:/.test(p.url||'')&&p.cap.length>=1500).slice(0,5);let ch=0;
  for(const p of P){try{const B=await socBlogRead(socBlogUrl(p.url));if(!B.text||B.text.length<40)continue;
    igPatch(p.id,{cap:((B.title?B.title+'\n':'')+B.text).slice(0,8000),full:1,imgs:p.imgs&&p.imgs.length?p.imgs:B.imgs});socResave(p.id);ch++}catch(e){}}
  if(ch){IG_POOLSIG='';igPool();typeof igRender==='function'&&igRender();typeof render==='function'&&render()}},3500);
function socApplyRx(id,rx){igPatch(id,{rx});IG_POOLSIG='';const np=igPosts().find(x=>x.id===id),nr=igRecipe(np).r;
  if(nr){const i=socMyIdxOfPost(igPosts(),np);if(i>=0){MY[i]={...nr,id:MY[i].id,img:MY[i].img||nr.img};saveMy();ALLING=null}}
  igPool();typeof igRender==='function'&&igRender();render();return nr}
{const _rdf=renderDetail;renderDetail=function(e){_rdf.apply(this,arguments);const r=e&&e.r,d=$('#detail');if(!r||!d||getKey()||d.querySelector('.soc-free2'))return;
  const p=(r.ig||/instagram\.com|instagr\.am|youtu/i.test(r.src||'')||socIsBlog(r.from))?igPostOf(r):null;if(!p||p.cap.length<30)return;
  const box=d.querySelector('.ig-dacts');if(!box)return;
  box.insertAdjacentHTML('afterend',`<details class="soc-free soc-free2"${r.steps.length?'':' open'}><summary class="t-caption">${r.steps.length?'조리 순서가 이상하면':'조리 순서를 못 찾았어요'} · 키 없이 무료로 Claude 앱에서 정리하기</summary>
    <p class="t-caption">① 누르면 원문 글이 부탁과 함께 복사되고 Claude가 열려요(내용이 비어 있으면 입력칸에 붙여 넣어 보내요) ② Claude 답의 코드 블록을 복사 ③ 돌아와서 ③을 눌러요. 메뉴추천 레시피와 같은 모양으로 바뀌어요.</p>
    <div class="soc-row"><a class="chip" href="https://claude.ai/new" target="_blank" rel="noopener" data-socopen="${esc(p.id)}">① 복사하고 Claude 열기 ↗</a><button type="button" class="chip" data-socpaste="${esc(p.id)}">③ 복사한 답으로 채우기</button></div>
    <textarea class="soc-pastebox" data-socbox="${esc(p.id)}" rows="3" hidden placeholder="Claude 답을 여기에 붙여 넣어 주세요"></textarea><p class="t-caption" id="socFreeMsg"></p></details>`)}}
const socFreeMsg=(t,c)=>{const m=$('#socFreeMsg');if(m){m.className='t-caption'+(c?' '+c:'');m.innerHTML=t}};
function socFreeFill(id,t){try{const o=parseOut(t);if(o&&o.error)throw new Error('ERR:'+o.error);const nr=socApplyRx(id,socRx(o));playSfx('success');toast(nr?`'${nr.name}' — 레시피 형식으로 정리했어요`:'정리했어요');return true}
  catch(x){playSfx('error');socFreeMsg(esc(/형식|JSON|Unexpected/.test(String(x&&x.message))?'답을 읽지 못했어요. 코드 블록 전체를 복사했는지 확인해 주세요.':errText(x)),'bad');return false}}
document.addEventListener('click',async e=>{const T=e.target;
  const op=T.closest('[data-socopen]');if(op){const p=igPosts().find(x=>x.id===op.dataset.socopen);if(!p)return;const pr=socPrompt(p.cap,p.url,true);
    try{navigator.clipboard.writeText(pr)}catch(x){}const q=encodeURIComponent(pr);op.href=q.length<7000?'https://claude.ai/new?q='+q:'https://claude.ai/new';playSfx('tap');return}
  const ps=T.closest('[data-socpaste]');if(ps){const id=ps.dataset.socpaste,box=document.querySelector(`[data-socbox="${CSS.escape(id)}"]`);if(box&&box.hidden)box.hidden=false;let t='';
    try{t=await Promise.race([navigator.clipboard.readText(),new Promise(r=>setTimeout(()=>r(''),1500))])}catch(x){}
    if(!t&&box&&!box.value){box.focus();socFreeMsg('복사한 답을 아래 칸에 붙여 넣으면 바로 채워요.');return}socFreeFill(id,t||(box&&box.value)||'');return}});
document.addEventListener('input',e=>{const b=e.target.closest&&e.target.closest('[data-socbox]');if(!b||!/\}\s*`*\s*$/.test(b.value))return;socFreeFill(b.dataset.socbox,b.value)});

/* ── v101: 레시피가 아닌 글은 가져오지 않아요 ──
   팔로우한 계정 피드에서 새 글을 받을 때, 재료·만드는 법이 읽히는 레시피 글만 저장해요(일상·광고·공지 글은 버려요).
   예전에 받아 둔 레시피 아닌 글도 지워요. 내 레시피로 저장했거나 Claude로 정리한 글, 직접 붙여 넣은 글은 그대로 둬요. */
{const _mg=igMerge;igMerge=function(h,items,first,via){if(via==='feed'&&Array.isArray(items)&&!igIsYt(h)){const all=items;items=items.filter(it=>{try{return !!socParse({id:'t',a:h,url:String(it.url||''),cap:String(it.cap||'').slice(0,2200),img:''}).r}catch(e){return true}});/* v167: 레시피 글이 하나도 없는 계정은 최근 글을 「레시피가 아닌 글」로 남겨서 연결된 걸 볼 수 있게 */if(!items.length&&!igPosts().some(p=>p.a===h&&igRecipe(p).r))items=all.slice(0,8)}return _mg.call(this,h,items,first,via)}}
(function(){const P=igPosts(),RA=new Set(P.filter(p=>igRecipe(p).r).map(p=>p.a)),K=P.filter(p=>p.via!=='feed'||igIsYt(p.a)||!RA.has(p.a)||p.rx||igIsSaved(p)||igRecipe(p).r);if(K.length!==P.length){igW(IGK.p,K);IG_POOLSIG='';igPool();typeof igRender==='function'&&igRender()}})();

/* ── v105: 「이전 글 더 보기」가 눌리지 않던 문제 ──
   소셜 탭으로 옮기면서 글 목록(#igFeed)이 원래 묶음(IG_SEC) 밖으로 나가, 거기 걸린 클릭 처리가 닿지 않았어요 → 문서 전체에서 받아요. */
/* 누르는 동안 화면이 살짝 움직이면 손을 뗄 때 버튼 밖으로 잡혀서 click이 안 생겨요 → 누른 버튼에서 손을 떼는 순간(pointerup)에 바로 처리해요 */
let IGM_DOWN=null,IGM_T=0,IGM_PT={x:-99,y:-99};
const igMoreGo=()=>{IG_MORE=!IG_MORE;IGM_T=Date.now();playSfx('select');igRender();if(!IG_MORE){const f=$('#igFeed');f&&f.scrollIntoView({block:'start',behavior:'smooth'})}};
document.addEventListener('pointerdown',e=>{IGM_DOWN=e.target.closest&&e.target.closest('#igMore')?{x:e.clientX,y:e.clientY}:null},true);
document.addEventListener('pointerup',e=>{const d=IGM_DOWN;IGM_DOWN=null;if(!d||Math.hypot(e.clientX-d.x,e.clientY-d.y)>24)return;IGM_PT={x:e.clientX,y:e.clientY};igMoreGo()},true);
document.addEventListener('click',e=>{if(Date.now()-IGM_T<600&&Math.hypot(e.clientX-IGM_PT.x,e.clientY-IGM_PT.y)<40){e.preventDefault();e.stopImmediatePropagation();return}/* 방금 처리한 터치 뒤에 따라오는 클릭(다른 카드로 잘못 들어가는 것)은 버려요 */
  const m=e.target.closest('#igMore');if(!m)return;e.preventDefault();e.stopImmediatePropagation();igMoreGo()},true);

/* ── v105: 파티 게시물에 올린 인스타·유튜브 레시피도 사진 자리에서 영상이 저절로 재생돼요 (소리 없이 · 누르면 소리) ── */
if(typeof shRecipeHTML==='function'){const _shr=shRecipeHTML;shRecipeHTML=function(p){let h=_shr.apply(this,arguments);try{const u=shUnpack(p),src=u&&u.raw&&u.raw.src||'';
  if(src&&socVideo({src}))h=h.replace('<figure class="rph sh-ph',`<figure data-socsrc="${esc(src)}" class="rph sh-ph`)}catch(e){}return h}}
{const _scan=socScan;socScan=function(){_scan();if(!SOC_IO)return;document.querySelectorAll('figure.sh-ph[data-socsrc]:not([data-socio])').forEach(f=>{f.dataset.socio='1';SOC_IO.observe(f)})};socScan()}
document.addEventListener('click',e=>{const f=e.target.closest('figure.sh-ph[data-socsrc]');if(!f)return;const v=f.querySelector('video.soc-av');if(!v)return;e.preventDefault();e.stopPropagation();
  v.muted=!v.muted;if(!v.muted){v.currentTime=0;v.play().catch(()=>{})}playSfx('select');toast(v.muted?'소리를 껐어요':'소리를 켰어요')},true);

/* ── v106: 유튜브 레시피 가져오기 고침 ──
   유튜브 영상·채널 페이지와 채널 새 글 목록(feeds/videos.xml)은 다른 사이트에서 바로 읽을 수 없고, 예전 중계 서버도 멈췄어요.
   → 읽기 도우미(r.jina.ai)로 읽어요: 영상 페이지는 HTML(제목·설명·채널), 새 글 목록은 원래 XML 그대로.
   영상 페이지는 크기가 작은 모바일 페이지(m.youtube.com)로 읽고, 그래도 안 되면 제목만이라도 oEmbed로 받아요. */
{const _igF=igFetch;igFetch=async function(url,log){const u=String(url||'');
  if(/^https:\/\/(www\.|m\.)?youtube\.com\/|^https:\/\/youtu\.be\//i.test(u)){const feed=/\/feeds\/videos\.xml/i.test(u),uu=feed?u:u.replace(/^https:\/\/(www\.)?youtube\.com\/watch/i,'https://m.youtube.com/watch');
    for(const h of [{'X-Return-Format':feed?'text':'html','X-No-Cache':'true'},{'X-Return-Format':feed?'text':'html'}]){
      try{const r=await fetch('https://r.jina.ai/'+uu,{headers:h});if(r.ok){const t=await r.text();if(t&&t.length>300&&(feed?/<entry|<feed/i.test(t):/ytInitial|"videoDetails"|channelId|externalId/.test(t))){log&&log.push&&log.push(['읽기 도우미',true]);return t}}}catch(e){}}}
  return _igF.apply(this,arguments)}}
{const _ytI=ytVideoInfo;ytVideoInfo=async function(vid){let o={title:'',desc:'',chan:'',name:''};try{o=await _ytI.apply(this,arguments)}catch(e){}
  if(!o.title){try{const r=await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v='+vid)}&format=json`);if(r.ok){const j=await r.json();o={...o,title:String(j.title||''),name:o.name||String(j.author_name||'')}}}catch(e){}}
  return o}}

/* ── v110: 유튜브 미리보기 ──
   유튜브 영상을 소리 없이 틀어 보고, 실제로 재생이 시작되면(유튜브가 알려 주는 재생 상태 = 1) 그때 영상을 보여 줘요.
   그 전까지는 빨간 유튜브 재생 마크가 보이지 않게 영상 칸을 숨겨 둬요.
   3.5초 안에 재생이 안 되면(아이폰 저전력 모드 등 자동재생이 막힌 경우) 영상 칸을 치우고,
   유튜브가 만들어 둔 장면 사진 4장(hqdefault · hq1 · hq2 · hq3)을 0.9초마다 넘겨서 움직이는 미리보기로 보여 줘요. */
const YT_FR=new Map();
window.addEventListener('message',e=>{if(!/youtube(-nocookie)?\.com$/.test(String(e.origin).replace(/^https:\/\/(www\.)?/,'')))return;let d=e.data;try{d=typeof d==='string'?JSON.parse(d):d}catch(x){return}
  const info=d&&d.info;const st=info&&typeof info==='object'?info.playerState:(d&&d.event==='onStateChange'?d.info:undefined);if(st!==1)return;
  for(const [ifr,f] of YT_FR){if(ifr.contentWindow===e.source){ifr.classList.add('yt-on');f.classList.add('is-playing');f.querySelectorAll('.soc-flip').forEach(x=>{clearInterval(x._t);x.remove()});YT_FR.delete(ifr)}}});
function ytFlip(f,yt){if(f.querySelector('.soc-flip'))return;const im=document.createElement('img');im.className='soc-av soc-flip';im.alt='';im.setAttribute('aria-hidden','true');im.referrerPolicy='no-referrer';
  const L=['hqdefault','hq1','hq2','hq3'].map(n=>`https://i.ytimg.com/vi/${yt}/${n}.jpg`);let i=0;im.src=L[0];f.appendChild(im);f.classList.add('is-playing');
  im._t=setInterval(()=>{if(!im.isConnected){clearInterval(im._t);return}i=(i+1)%L.length;im.src=L[i]},900)}
function ytPreview(f,yt){f.insertAdjacentHTML('beforeend',`<iframe class="soc-av soc-yt" src="https://www.youtube.com/embed/${esc(yt)}?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist=${esc(yt)}&rel=0&modestbranding=1&disablekb=1&fs=0&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" tabindex="-1" aria-hidden="true" allow="autoplay; encrypted-media; picture-in-picture" title="영상 미리보기"></iframe>`);
  const ifr=f.querySelector('iframe.soc-yt:last-of-type');if(!ifr)return;YT_FR.set(ifr,f);
  const send=o=>{try{ifr.contentWindow.postMessage(JSON.stringify(o),'*')}catch(e){}};
  ifr.addEventListener('load',()=>{send({event:'listening',id:1,channel:'widget'});[0,400,1200,2500].forEach(t=>setTimeout(()=>{send({event:'command',func:'mute',args:[]});send({event:'command',func:'playVideo',args:[]})},t))});
  setTimeout(()=>{if(!ifr.isConnected||ifr.classList.contains('yt-on'))return;YT_FR.delete(ifr);ifr.remove();if(f.dataset.socvis==='1'&&socAPOn())ytFlip(f,yt)},3500)}
