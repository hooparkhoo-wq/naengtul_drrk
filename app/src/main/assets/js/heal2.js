/* ── v158 소셜 레시피 정리 2 (사용자가 보내 준 사례에서 익힌 규칙) ──
   1) 이름: 「찜닭」「부타동」처럼 짧은 음식 이름은 그대로 두고, 재료로 지은 이름(간장 닭다리살 구이)은 글 속 · 해시태그(#찜닭)의 음식 이름으로 바꿔요.
            「연말요리 초간단 단호박 그라탕」 → 「단호박 그라탕」처럼 앞에 붙은 꾸밈말은 떼요.
   2) 재료: 조리 순서에 나오는 재료(냉동 스파게티면 · 명란김 · 통깨)가 재료 목록에 없으면 채워요.
   3) 조리 순서: 한두 줄뿐이면 원문 글에서 조리 문장을 더 찾아 채우고, 그래도 모자라면 그 음식의 기본 조리법으로 채워요(팁에 표시). */
let HEAL_CAP='';
const HEAL_DISHEND=/(우동|국수|칼국수|만둣국|국밥|라멘|소바|짬뽕|짜장|냉면|비빔면|수제비|떡국|전골|덮밥|볶음밥|김밥|주먹밥|초밥|버거|피자|타코|그라탕|리조또|파스타|스테이크|커리|카레|찌개|국|탕|찜|조림|구이|볶음|무침|전|부침개|샐러드|수프|스프|죽|장|피클|케이크|쿠키|머핀|스콘|타르트|푸딩|라떼|에이드|스무디|샌드위치|샌디치|토스트|후무스|국물|계란장)$/;
Object.assign(HEAL_AL,{'크림':'생크림','휘핑크림':'생크림','통깨':'깨','볶은깨':'깨','명란김':'김','조미김':'김','김가루':'김','불린당면':'당면','냉동스파게티면':'스파게티면','검은깨':'흑임자','검정깨':'흑임자','샤인머스켓':'샤인머스캣'});
Object.assign(PR_AL,{'대패':'대패삼겹살','통깨':'깨','명란김':'김','조미김':'김','불린당면':'당면','김가루':'김'});
['당면','스파게티면','파스타면','김','생강','페퍼론치노','병아리콩','쌀','찹쌀','단호박','대패삼겹살','쯔유','굴소스','어묵','떡','다시다','고추장','고춧가루','참기름'].forEach(x=>PR_EXTRA.add(x));
const HEAL_PREFIX=/^(연말\s*요리|연말|초간단|간단|자취\s*요리|자취생|자취|황금|백종원|홈파티|집들이|술안주|원팬|꿀맛|존맛|초스피드|1인분|혼밥)\s+/;
{const _b=healBadName;healBadName=function(n){const t=String(n||'').trim();try{if(t&&!HEAL_BADN.test(t)){const W=t.split(/\s+/);const L=W[W.length-1];if(W.length<=5&&(socDishTok(L)||HEAL_DISHEND.test(L)))return false}}catch(e){}return _b.apply(this,arguments)}}
function healCapDish(cap){cap=String(cap||'');if(cap.length<10)return '';const body=cap.replace(/#[^\s#]+/g,' ');
  for(const m of cap.matchAll(/#([가-힣]{2,12})/g)){const d=socDishTok(m[1].replace(/(레시피|만들기|만드는법)$/,''));if(d&&body.includes(d))return d}
  const P=socDishPhr(body).filter(d=>d.length>=2);return P[0]||''}
const HEAL_KB=[
  [/후무스$/,['병아리콩','올리브유','레몬','마늘'],['병아리콩은 삶거나 통조림을 물기 빼서 준비하기','{M} · 병아리콩 · 마늘 · 레몬즙 · 올리브유 · 소금을 넣고 곱게 갈기','되직하면 물이나 올리브유를 조금씩 더해 농도 맞추기','그릇에 펴 담고 올리브유를 둘러 마무리하기']],
  [/죽$/,['쌀','참기름'],['쌀은 30분쯤 불려 두기','냄비에 참기름을 두르고 {M}와 불린 쌀을 볶기','물을 붓고 바닥에 눌어붙지 않게 저어가며 약불에서 끓이기','쌀알이 퍼지면 소금이나 국간장으로 간 맞추기']],
  [/그라탕$/,['치즈','생크림'],['{M}를 한입 크기로 썰어 익히기','그릇에 담고 생크림(또는 우유)을 붓기','치즈를 듬뿍 올리기','오븐이나 에어프라이어에서 치즈가 노릇해질 때까지 굽기']],
  [/리조또$/,['양파','버터'],['팬에 버터를 녹이고 양파를 볶기','쌀이나 밥을 넣고 육수를 조금씩 부어가며 익히기','{M}를 넣고 생크림 · 치즈로 농도 맞추기','소금 · 후추로 간 맞추기']],
  [/(수프|스프)$/,['양파','버터','우유'],['버터에 양파를 볶기','{M}를 넣고 우유나 생크림을 부어 끓이기','블렌더로 곱게 갈기','소금 · 후추로 간 맞추기']],
  [/찜닭$/,['감자','양파','당면'],['닭을 노릇하게 굽거나 한 번 데치기','간장 · 설탕 · 마늘 양념과 물을 붓고 끓이기','감자 · 양파를 넣고 익히기','불린 당면을 넣고 졸여 마무리하기']],
  [/(토스트|샌드위치|샌디치|오픈토스트)$/,[],['빵을 노릇하게 굽기','{M}를 펴 바르거나 올리기','남은 재료를 얹어 마무리하기']]];
const healHas=(r,k)=>[...(r.req||[]),...(r.opt||[])].some(g=>String(g).split('|').some(x=>x===k||x.endsWith(k)||k.endsWith(x)&&x.length>=2));
function healMore(r,cap){let ch=false;const B=typeof BASIC!=='undefined'?BASIC:[];
  /* 이름 */
  {let n=String(r.name||'').trim();const g=(()=>{try{return healGuess(r)}catch(e){return ''}})();
   if(cap&&(healBadName(n)||(g&&n===g)||/ 요리$/.test(n))){const d=healCapDish(cap);if(d&&d!==n){n=d;ch=true}}
   {const y=n.replace(/\s(초간단|간단|초스피드|꿀맛|존맛|황금)(?=\s)/g,'');if(y!==n&&y.split(/\s+/).length>=2){n=y;ch=true}}
   let k=0;while(HEAL_PREFIX.test(n)&&k++<3){const y=n.replace(HEAL_PREFIX,'').trim();if(y.length<2)break;n=y;ch=true}
   if(ch)r.name=n}
  /* 조리 순서가 한두 줄뿐이면 원문에서 더 찾기 */
  if(cap&&(r.steps||[]).length<=2){try{const x=proseParse({id:'h',a:r.from||'me',url:'',img:'',cap});if(x&&x.draft.steps.length>(r.steps||[]).length){r.steps=x.draft.steps.slice();for(const g of x.draft.req)if(!healHas(r,g)){r.req=[...(r.req||[]),g]}ch=true}}catch(e){}}
  /* 조리 순서에만 나오는 재료 채우기 */
  for(const s of r.steps||[]){let L=[];try{L=prIngs(s)}catch(e){}for(let g of L){g=HEAL_AL[g]||g;if(B.includes(g)||healHas(r,g)||/^(물|소금|후추|설탕|식용유)$/.test(g))continue;r.req=[...(r.req||[]),g];ch=true}}
  /* 그래도 한 줄 이하면 기본 조리법 */
  if((r.steps||[]).length===1&&!r.kb){const e=HEAL_KB.find(([re])=>re.test(String(r.name||'').replace(/\s+/g,'')));if(e){const [,ing,st]=e;
    const M=(r.req||[]).map(g=>String(g).split('|')[0]).find(g=>!ing.includes(g)&&!/(간장|소금|설탕|후추|오일|유$|버터|크림|치즈)/.test(g))||'재료';
    const orig=(r.steps||[]).join(' ');for(const g of ing)if(!healHas(r,g))r.req=[...(r.req||[]),g];
    const jb=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c<11172&&c%28?b:a)};r.steps=st.map(s=>s.replace('{M}와',jb(M,'와','과')).replace('{M}를',jb(M,'를','을')).replace('{M}',M));r.tip=((orig?'원문: '+orig+' · ':'')+'원문에 조리 순서가 짧아 기본 방법으로 채웠어요'+(r.tip?' · '+r.tip:'')).slice(0,200);r.kb=1;ch=true}}
  return ch}
/* v165: 글 찾기는 저장된 글 목록을 한 번만 읽어 색인으로 찾아요(레시피마다 목록 전체를 다시 읽고 다시 해석하던 것 때문에 앱이 멈췄어요) */
let HEAL_IX={raw:null,id:new Map(),sv:new Map(),url:new Map()};
function healIx(){let raw='';try{raw=localStorage.getItem(IGK.p)||''}catch(e){}if(raw===HEAL_IX.raw)return HEAL_IX;const ix={raw,id:new Map(),sv:new Map(),url:new Map()};
  let P=[];try{P=JSON.parse(raw||'[]')||[]}catch(e){}for(const p of P){if(!p||!p.id)continue;ix.id.set(p.id,p);if(p.saved)ix.sv.set(p.saved,p);if(p.url){const L=ix.url.get(p.url)||[];L.push(p);ix.url.set(p.url,L)}}HEAL_IX=ix;return ix}
function healCapOf(r){if(HEAL_CAP)return HEAL_CAP;if(!r)return '';try{const ix=healIx();let p=(r.igp&&ix.id.get(r.igp))||ix.sv.get(r.id)||null;
  if(!p&&r.src){const L=ix.url.get(r.src)||[];if(L.length===1)p=L[0];else if(L.length>1){const nk=x=>String(x||'').replace(/\s+/g,'');p=L.find(q=>nk(q.cap).includes(nk(r.name)))||L[0]}}
  return p&&typeof p.cap==='string'&&p.cap!=='x'?p.cap:''}catch(e){return ''}}
{const _hr=healRecipe;healRecipe=function(r){let ch=false;try{if(r&&typeof r==='object')ch=healMore(r,healCapOf(r))}catch(e){}return _hr.apply(this,arguments)||ch}}
{const _sp=socParse;socParse=function(p){const o=HEAL_CAP;HEAL_CAP=p&&p.cap&&p.cap!=='x'?String(p.cap):'';try{return _sp.apply(this,arguments)}finally{HEAL_CAP=o}}}
{const _ir=igRecipe;igRecipe=function(p){const o=HEAL_CAP;HEAL_CAP=p&&p.cap&&p.cap!=='x'?String(p.cap):'';try{return _ir.apply(this,arguments)}finally{HEAL_CAP=o}}}
/* v165: 앱을 열 때 한 번만 다시 정리해요(socgate.js 끝) */
