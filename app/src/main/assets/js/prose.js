/* v157: 이야기처럼 풀어 쓴 레시피 글 읽기
   「버터를 녹여주시고 채썬 양파 볶다가 밤 넣고 우유, 생크림 넣고 끓이다 갈아주면 끝!」처럼
   재료 목록·번호 없이 문장으로만 쓴 글도 레시피로 알아봐요. 원래 읽기가 실패한 글에만 써요. */
const PR_V=/(녹여|녹이|볶|끓|넣|갈아|갈갈|썰|자르|잘라|섞|굽|구워|찢|올려|올리고|올리기|뿌려|뿌리|부어|붓|데치|데쳐|삶|쪄|까고|깠|불려|저어|젓|무치|무쳐|버무|절여|절이|헹궈|걸러|거르|간\s*맞|맞춰|부치|부쳐|튀겨|튀기|졸여|졸이|으깨|다져|다지|슬라이스|발라|바르|재워|재우|익혀|익히|식혀|얹|말아|비벼|비비|풀어|기름\s*내)/;
const PR_NARR=/(보셨|드셔|셨나요|셨어요|만드는게|만드는 게|겠다|것\s*같|싶|했더니|봤는데|사놨|샀|드신|어떻게|버릴까|잡혀|아프|아픔)/;
const PR_EAT=/먹(어|으|고|었|을|기)/;
const PR_P=/(으로|이랑|에서|까지|로|을|를|이|가|은|는|도|만|와|과|랑|의|에)$/;
let PR_K=null;
const PR_EXTRA=new Set('밤 흑임자 검은깨 누룽지 샤인머스캣 안초비 병아리콩 체다치즈 칠리파우더 깻잎 전복 잠봉 부라타 아보카도 새우 버섯 생크림 우유 버터 양파 치킨스톡 올리브유 깨 식빵'.split(' '));
const PR_AL={'샤인머스켓':'샤인머스캣','앤초비':'안초비','엔초비':'안초비','올리브오일':'올리브유','체다':'체다치즈','부라타치즈':'부라타','검정깨':'흑임자','검은깨':'흑임자'};
function prKnown(n){if(!n||n.length<1)return '';try{if(!PR_K){igKnown('x');PR_K=new Set([...(IG_KNOWN||[]),...(typeof IG_EXTRA!=='undefined'?IG_EXTRA:[])])}}catch(e){PR_K=new Set()}
  if(PR_AL[n])n=PR_AL[n];const a=typeof ALIAS!=='undefined'&&ALIAS[n];if(a)return a;if(PR_K.has(n)||PR_EXTRA.has(n))return n;
  const c=typeof socIngName==='function'?socIngName(n):n;if(c&&c!==n&&PR_K.has(c))return c;return ''}
function prTok(w){w=String(w||'').replace(/[^가-힣A-Za-z]/g,'');if(!w)return [];const out=[w];const s=w.replace(PR_P,'');if(s!==w&&s.length>=1)out.push(s);return out}
/* 문장에서 재료 이름 뽑기 (두 낱말 붙인 것 먼저: 체다 치즈 · 올리브 오일) */
function prIngs(sent){const W=String(sent||'').replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean),out=[];
  for(let i=0;i<W.length;i++){let hit='';
    if(i+1<W.length){const a=W[i].replace(/[^가-힣]/g,'');for(const b of prTok(W[i+1])){if(a.length<2)break;const k=prKnown(a+b);if(k){hit=k;i++;break}}}
    if(!hit)for(const t of prTok(W[i])){if(t.length<2&&t!==W[i]&&!/^[가-힣](은|는|을|를|도|랑)$/.test(W[i]))continue;const k=prKnown(t);if(k){hit=k;break}}
    if(hit&&!out.includes(hit))out.push(hit)}return out}
function prClean(s){return String(s||'').replace(/\([^)]*\)/g,' ').replace(/[ㅋㅎㅠㅜ]{2,}/g,' ').replace(/[^\p{L}\p{N}\s,.%~/-]/gu,' ').replace(/\s+/g,' ').trim()}
/* 한 문장을 조리 단계 몇 개로 */
const PR_NARR_S=/(만드는\s?게|겠다는|것\s*같아|어떻게\s*만들면|드신\s*분)/;
const prVerb=x=>PR_V.test(String(x).replace(/볶(음|이)/g,'').replace(/(만들|만드)/g,''));
function prSteps(sent){let s=prClean(sent);if(PR_NARR_S.test(s))return [];s=s.replace(/^.*?레시피\s+/,'').replace(/\s*(맛있게\s*)?(드세(요|용)|먹기|먹어요)\s*$/,'');
  const parts=s.split(/(?<=(?:고|다가|주다|면서|찢어서|잘라|썰어|어서|아서|주기|넣기|익히기|하기|굽기|볶기|요|용))[,\s]+|,,+\s*|\s(?=[가-힣]+\s(?:익으면|끓으면|끓어오르면|익을\s*때까지))/).map(x=>x.replace(/^[가-힣]*(니당|니다|어요|네요|에요)\s+/,'').replace(/^((일단|그리고|그다음|그 다음|먼저|마지막으로|뭐|아무튼|호기롭게)\s+)+/,'').replace(/\s*(같이\s*)?먹(으면|어도|어요|었어요|어주면).*$/,'').replace(/[,\s]+$/,'').trim()).filter(Boolean),M=[];
  let carry='';for(let x of parts){if(carry){x=carry+' '+x;carry=''}
    if(!prVerb(x)){if(prIngs(x).length>=2&&/\d|반/.test(x)&&!/(요|다|데|면|서|지|죠)(\s|$)/.test(x)){M.push(x+' 넣기');continue}if(x.length<=25&&(/\d/.test(x)||prIngs(x).length))carry=x;continue}
    if(M.length&&(M[M.length-1].length<9||x.length<6))M[M.length-1]+=' '+x;else M.push(x)}
  return M.filter(x=>x.length>=4&&x.length<=90&&(prVerb(x)||/ 넣기$/.test(x))&&!PR_NARR.test(x))}
function prDishes(sent){const T=prClean(sent).replace(/(인데요|입니다|이에요|예요|이랍니다|랍니다|이죠)/g,' ').split(/\s+/),out=[];
  for(let i=0;i<T.length;i++){const d=typeof socDishTok==='function'?socDishTok(T[i]):'';if(!d)continue;const ph=[d];
    for(let j=i-1;j>=Math.max(0,i-2);j--){const t=T[j].replace(/[^가-힣]/g,''),m=prTok(t).map(prKnown).find(Boolean);if(!m&&!(typeof DISH_MOD!=='undefined'&&DISH_MOD.test(t)&&!PR_P.test(t)))break;ph.unshift(m&&PR_P.test(t)?t.replace(PR_P,''):t)}
    out.push(ph.join(' '))}return out}
function proseParse(p){const cap0=String(p&&p.cap||'');if(cap0.length<40)return null;
  /* 번호 목록이 있는데 원래 읽기가 레시피가 아니라고 본 글(추천 목록 등)은 건드리지 않아요 */if((cap0.match(/(^|\n)\s*\d{1,2}\s*[.)]/g)||[]).length>=2)return null;
  const cap=cap0.replace(/#[^\s#]+/g,' ').replace(/(?<![가-힣])([가-힣](?:\.\s?[가-힣]){2,})(?![가-힣])/g,m=>m.replace(/[.\s]/g,''));
  const S=cap.replace(/\([^)]*\)/g,' ').split(/[.!?…~\n]+|[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]+/u).map(x=>x.replace(/[️‍\u{1F3FB}-\u{1F3FF}]/gu,'').trim()).filter(x=>/[가-힣]{2}/.test(x));
  if(!S.length)return null;
  const isStep=S.map(x=>prSteps(x).length>0);
  /* 조리 문장이 가장 많이 모인 덩어리(사이에 다른 말 1문장까지 허용) */
  let best=null;for(let i=0;i<S.length;i++){if(!isStep[i])continue;let j=i,gap=0,n=1;for(let k=i+1;k<S.length;k++){if(isStep[k]){j=k;n++;gap=0}else if(++gap>2)break}
    if(!best||n>=best.n)best={a:i,b:j,n};i=j}
  if(!best)return null;
  const CL=S.slice(best.a,best.b+1).filter((x,k)=>isStep[best.a+k]);
  const allEat=CL.every(x=>PR_EAT.test(x));let lastCook=-1;CL.forEach((x,k)=>{if(!PR_EAT.test(x))lastCook=k});
  const req=[],opt=[],steps=[],tips=[];
  CL.forEach((x,k)=>{const serve=!allEat&&k>lastCook;for(const g of prIngs(x)){if(req.includes(g)||opt.includes(g))continue;(serve?opt:req).push(g)}if(serve)tips.push(prClean(x));else steps.push(...prSteps(x))});
  /* 이름: 덩어리 안(먹는 문장 제외) → 바로 앞 문장들 → 첫 구절 → 주재료 */
  let name='';{const inC=CL.filter(x=>!PR_EAT.test(x)||allEat).flatMap(prDishes).filter(d=>!/(브레드|빵|토스트)$/.test(d));
    const first=typeof igEmbFirst==='function'?igTitleClean(igEmbFirst(cap.split('\n').find(l=>l.trim())||'')):'';
    const firstOK=first&&/^[가-힣]{1,8}(\s[가-힣]{1,8}){0,3}$/.test(first)&&!IGE_END.test(first)&&(typeof igTitleFood==='function'&&igTitleFood(first)||prIngs(first).length>0);
    let pre='';for(let i=best.a-1;i>=Math.max(0,best.a-4)&&!pre;i--){const D=prDishes(S[i]);if(D.length&&D.length<=2&&!/먹고\s?있/.test(S[i]))pre=D[0]}
    name=firstOK?first:pre||inC[0]||''}
  let byIng=false;if(!name){byIng=true;const L=req.filter(g=>!(typeof SOC_SAUCE!=='undefined'&&SOC_SAUCE.test(g))).slice(0,3);if(L.length<2)return null;name=L.join(' ')}
  /* 이름 속 주재료도 재료로 (전복죽 → 전복, 누룽지 리조또 → 누룽지) */
  for(const w of name.split(/\s+/)){const k=prKnown(w)||prKnown(w.replace(/(죽|밥|국|탕|전|찜)$/,''));if(k&&!req.includes(k)&&!(typeof BASIC!=='undefined'&&BASIC.includes(k))){const o=opt.indexOf(k);if(o>=0)opt.splice(o,1);req.unshift(k)}}
  const B=typeof BASIC!=='undefined'?BASIC:[];const R=req.filter(g=>!B.includes(g)),O=opt.filter(g=>!B.includes(g));
  if(!R.length||!steps.length)return null;if(steps.length<2&&byIng)return null;
  const all=steps.join(' ');const tools=[];if(/끓|냄비|삶|죽/.test(all+name))tools.push('pot');if(/팬|볶|굽|구워|부치/.test(all))tools.push('pan');
  const kind=igIsYt(p.a)?'유튜브':socIsBlog(p.a)?'블로그':'인스타';
  const draft={name:name.slice(0,30),time:20,diff:steps.length>6?'중':'하',tools,tags:[],req:R.slice(0,20),opt:O.slice(0,10),
    point:p.a==='me'?`${kind}에서 가져온 레시피`:`${igWho(p.a)} ${kind} 레시피`,steps:steps.map(x=>x.startsWith(name+' ')?x.slice(name.length+1):x).slice(0,12),tip:tips.join(' ').slice(0,140),src:p.url,img:igIsImg(p.img)?p.img:'',from:p.a==='me'?'':p.a,amt:''};
  return {r:norm({...draft,id:'my-ig-'+igHash(p.id)},0),draft}}
{const _spP=socParse;socParse=function(p){const o=_spP.apply(this,arguments);try{if(o&&o.r)return o;if(p&&!p.rx&&!igIsYt(p.a)){const x=proseParse(p);if(x)return x}}catch(e){}return o}}
