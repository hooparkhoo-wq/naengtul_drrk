/* ── v183 함께 먹으면 좋은 레시피 (AI 없이 규칙 · 태그로) ──
   ① 메뉴 이름 · 재료로 갈래(국물 · 밥 · 면 · 메인 · 반찬 · 간식)와 성격(매콤 · 기름짐 · 개운함 · 술안주 · 계란 · 양식 · 해장)을 정해요.
   ② 갈래끼리 어울리는 짝(국/찌개 ↔ 메인 · 반찬, 밥 · 면 ↔ 국물 · 반찬, 매콤 · 기름진 메뉴 ↔ 개운한 국물 · 무침, 술안주 ↔ 가벼운 곁들임 · 해장 국물)에 점수를 줘요.
   ③ 내 레시피 · 지금 냉장고 재료로 바로 되는 것 · 재료가 많이 맞는 것을 먼저, 같은 갈래만 몰리지 않게 최대 4개(부모님 모드는 접어서 2개). */
const PR_CACHE=new Map();
const PR_MEAT=/(돼지고기|소고기|쇠고기|닭|오리|삼겹|목살|차돌|우삼겹|불고기|갈비|스테이크|오징어|낙지|쭈꾸미|주꾸미|새우|연어|고등어|생선|베이컨|햄|스팸|소시지|차슈)/;
function prInfo(r){const k=r.id;let c=PR_CACHE.get(k);if(c&&c.n===r.name)return c;
  const n=nameKey(r),req=(r.req||[]).join(' '),all=n+' '+req;let cat='';
  if(/(양념장|소스|드레싱|양념|육수|다대기|맛간장|맛술|시즈닝)$/.test(n))cat="sauce";
  else if(/(쿠키|케이크|케익|머핀|마들렌|스콘|푸딩|젤리|아이스크림|라떼|에이드|스무디|주스|식혜|수정과|차$|청$|잼$|빙수|타르트|브라우니|와플|팬케이크|티라미수|도넛|마카롱|파이$|양갱|약과|강정$)/.test(n)&&!/(닭강정|두부강정)/.test(n))cat='dessert';
  else if(/(볶음밥|덮밥|비빔밥|김밥|주먹밥|카레|커리|오므라이스|리조또|필라프|컵밥|솥밥|밥버거|밥)$/.test(n))cat='rice';
  else if(/(국수|파스타|스파게티|우동|라면|라볶이|냉면|쫄면|소바|올리오|짜장면|짬뽕|면)$/.test(n)||/파스타|스파게티/.test(n))cat='noodle';
  else if(/(찌개|짜글이|전골|국밥|국|탕|수프|스프|육개장|해장국)$/.test(n))cat='soup';
  else if(/(떡볶이|토스트|샌드위치|샌디치|피자|핫도그|만두|웨지감자|군고구마|버거|김말이|튀김|핫바|떡꼬치|콘치즈)$/.test(n))cat='snack';
  else if(/(조림|장조림|무침|겉절이|김치|장아찌|나물|전|부침개|말이|샐러드|계란찜|달걀찜|마약계란|생채|볶음)$/.test(n))cat=(/볶음$|전$/.test(n)&&PR_MEAT.test(all))?'main':'side';
  else if(/(구이|찜|스테이크|강정|치킨|제육|불고기|갈비|수육|보쌈|까스|커틀릿|감바스|두부김치|족발|닭갈비|삼겹살)$/.test(n))cat='main';
  else cat=PR_MEAT.test(all)?'main':'side';
  c={n:r.name,cat,kind:kindOf(r),
    spicy:/(김치|고추장|고춧가루|청양|매운|매콤|불닭|떡볶이|짬뽕|육개장|제육|닭볶음탕|닭도리탕|비빔|마라|낙지|쭈꾸미|주꾸미)/.test(all),
    oily:/(튀김|까스|치킨|강정|전$|부침|버터|크림|마요|삼겹|감바스|피자|콘치즈|만두|스팸|베이컨|치즈)/.test(all),
    fresh:/(무침|겉절이|샐러드|오이|나물|생채|냉국|냉채|피클|김치$)/.test(n),
    drink:(r.tags||[]).includes('drink')||/안주/.test(n),
    egg:/(계란|달걀)/.test(n),
    west:/(파스타|스파게티|올리오|크림|리조또|그라탕|감바스|피자|스테이크|샐러드|수프|스프|토스트|샌드위치|샌디치|버터|오믈렛|브런치)/.test(n),
    korSide:/(무침|나물|김치|조림|장아찌|겉절이|젓갈|장$|전$|부침개|계란말이|계란찜|달걀찜)/.test(n),
    hang:/(콩나물국|북어|황태|해장|라면|어묵탕|순두부|미역국|계란국|맑은)/.test(n),
    mains:(r.req||[]).map(g=>String(g).split('|')[0]).filter(x=>x&&!BASIC.includes(x)&&!/^(밥|쌀밥|대파|쪽파|양파|마늘|파|물)$/.test(x)).slice(0,2)};
  PR_CACHE.set(k,c);return c}
const PR_W={soup:{main:3,side:2.5,rice:.6,snack:.4},rice:{soup:3,side:2,main:.6},noodle:{side:2.4,soup:1.2,main:1.2,snack:1},
  main:{soup:3,side:2.6,rice:.4},side:{main:2.6,soup:2.4,rice:.8},snack:{soup:1.6,side:1.4,snack:1,main:.5}};
const PR_NEUT=/(계란|달걀|감자|고구마|오믈렛|샐러드|피클|옥수수|버섯)/;
function prScore(b,c){let w=(PR_W[b.cat]||{})[c.cat]||0;if(w<=0)return -1;
  if(b.west&&!c.west&&!(PR_NEUT.test(c.n)&&!c.korSide))return -1;if(!b.west&&c.west)return -1;/* 양식엔 양식 · 무난한 곁들임만, 한식엔 한식만 */let s=w*10;
  if(b.spicy||b.oily){if(c.fresh)s+=4;if(c.cat==='soup'&&!c.spicy)s+=4;if(c.spicy)s-=5;if(b.oily&&c.oily)s-=4}
  else if(c.spicy&&c.cat==='side')s+=1;
  if(b.drink){if(c.fresh)s+=3;if(c.hang)s+=4;if(c.cat==='side')s+=2}
  if(b.egg&&c.egg)s-=5;
  if((b.cat==='rice'||b.cat==='noodle')&&c.cat==='soup'&&!c.spicy)s+=2;
  if(/떡볶이/.test(b.n)&&/(어묵탕|어묵국|김밥|튀김|만두|순대)/.test(c.n))s+=12;
  /* 한식 ↔ 양식은 서로 섞지 않아요(김치찌개 + 오리엔탈 샐러드, 알리오 올리오 + 된장무침 같은 조합 X) */
  const kor=c.korSide||(c.cat==='soup'&&!c.west);
  if(b.west&&c.west)s+=6;else if(b.west&&kor)s-=16;else if(b.west&&!c.west)s-=6;else if(!b.west&&c.west)s-=16;
  if(b.cat==='soup'&&b.spicy&&/(계란말이|계란찜|달걀찜|달걀말이)/.test(c.n))s+=5;/* 매운 찌개엔 부드러운 계란 반찬 */
  if(b.mains.some(x=>c.mains.includes(x)))s-=6;return s}
function prPairs(r,max){if(!r)return [];const b=prInfo(r);const out=[];
  for(const c of ALL()){if(!c||c.id===r.id)continue;if(c.qa&&c.qa!=='ok')continue;const ci=prInfo(c);if(ci.kind===b.kind)continue;
    const nk=nameKey(c),bk=nameKey(r);if(nk.includes(bk)||bk.includes(nk))continue;const s=prScore(b,ci);if(s<0)continue;
    out.push({r:c,s:s+(c.mine&&!isSocR(c)?3:0)+(c.hall?0:2)+((c.steps||[]).length?1:-1)+(typeof rnd==='function'?rnd(c.id+r.id)*2:0),ci})}
  out.sort((a,b2)=>b2.s-a.s);
  /* 갈래마다 상위 12개씩만 재료 비교(한 갈래가 다 차지하지 않게) */
  const per={},top=[];for(const x of out){const k=x.ci.cat;per[k]=(per[k]||0)+1;if(per[k]<=12)top.push(x)}
  /* 냉장고 재료 · 내 레시피를 반영한 최종 순서 */
  const seenK=new Set(),fin=[];
  for(const x of top){if(seenK.has(nameKey(x.r)))continue;seenK.add(nameKey(x.r));let e;try{e=ev(x.r)}catch(err){continue}
    const tot=x.r.req.length,pct=tot?Math.round((tot-e.reqMiss.length)/tot*100):100;
    if(typeof rpHas==='function'&&!rpHas(x.r)&&!x.r.mine)x.s-=3;
    fin.push({...x,e,pct,f:x.s+e.used.length*1.5-e.reqMiss.length*2.5+(e.reqMiss.length?0:5)+((x.r.time||30)<=20?1:0)})}
  fin.sort((a,b2)=>b2.f-a.f);
  /* 같은 갈래만 몰리지 않게: 갈래별 1등부터, 남으면 다음 순위 */
  /* 비슷한 것끼리(콩나물국 · 맑은콩나물국, 두부조림 · 뚝배기두부조림)는 하나만 */
  const clash=(x,P)=>P.some(y=>y.ci.kind===x.ci.kind||(x.ci.mains[0]&&y.ci.mains[0]===x.ci.mains[0])||(['soup','rice','noodle'].includes(x.ci.cat)&&y.ci.cat===x.ci.cat));/* 국물 · 밥 · 면은 하나씩만 */
  const W=PR_W[b.cat]||{},pick=[],used=new Set();for(const x of fin){if(pick.length>=max)break;if((W[x.ci.cat]||0)>=2&&!used.has(x.ci.cat)&&!clash(x,pick)){pick.push(x);used.add(x.ci.cat)}}/* 먼저 꼭 어울리는 갈래(국물 · 반찬 · 메인)에서 하나씩 */
  for(const x of fin){if(pick.length>=max)break;if(!pick.includes(x)&&!clash(x,pick)&&x.s>=15)pick.push(x)}
  return pick.sort((a,b2)=>b2.f-a.f)}
function prItem(x){const r=x.r;let ph=typeof rphotoHTML==='function'?rphotoHTML(r,'pair'):'';ph=ph.replace(/<button[^>]*class="(?:chip rph-edit|rph-cam)"[\s\S]*?<\/button>/g,'');
  return `<div class="pair-it" role="button" tabindex="0" data-pair="${esc(r.id)}" aria-label="${esc(r.name)} 레시피 보기">${ph}<b>${esc(r.name)}</b><span class="pair-m">재료 ${x.pct}% · ${r.time}분</span></div>`}
function prSection(r){const big=typeof bigOnNow==='function'&&bigOnNow();const L=prPairs(r,big?2:4);if(!L.length)return '';
  const list=`<div class="pair-list">${L.map(prItem).join('')}</div>`;
  return big?`<details class="pair-sec pair-big"><summary>함께 먹으면 좋은 레시피 ${L.length}개</summary>${list}</details>`
    :`<section class="pair-sec" aria-label="함께 먹으면 좋은 레시피"><h3 class="t-title">함께 먹으면 좋은 레시피</h3>${list}</section>`}
{const _rdP=renderDetail;renderDetail=function(e){_rdP.apply(this,arguments);try{const r=e&&e.r,d=$('#detail');if(!r||!d)return;d.querySelectorAll('.pair-sec').forEach(x=>x.remove());
    const html=prSection(r);if(!html)return;const db=d.querySelector('.db')||d;
    const boxes=[...db.querySelectorAll('.box')].filter(x=>/재료/.test((x.querySelector('b')||{}).textContent||''));const at=boxes[boxes.length-1];
    at?at.insertAdjacentHTML('afterend',html):db.insertAdjacentHTML('beforeend',html)}catch(x){}}}
function prOpen(id){if(!id)return;playSfx('tap');st.sel=id;try{planPick=false;cookPick=false}catch(e){}if(TAB!=='recipe'&&TAB!=='fridge')go('recipe');else render();
  const d=$('#detail');d&&d.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}
document.addEventListener('click',e=>{const it=e.target.closest&&e.target.closest('[data-pair]');if(!it)return;e.preventDefault();e.stopPropagation();prOpen(it.dataset.pair)},true);
document.addEventListener('keydown',e=>{const it=e.target.closest&&e.target.closest('[data-pair]');if(!it||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();prOpen(it.dataset.pair)});
