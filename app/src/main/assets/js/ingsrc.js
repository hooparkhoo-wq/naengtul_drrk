/* ── v227 재료는 원문(캡션)에서 다시 확인해요 ──
   ① 소셜 레시피의 재료를 캡션 원문(재료 목록 + 조리 순서)에서 다시 찾아, 빠진 재료(카레 · 참치액 · 굴소스 …)를 채워요.
      「쯔유 2 or 굴소스 1」은 둘 중 하나, 「(생략가능) · 취향껏 · 옵션」은 있으면 더 좋은 재료로 넣어요.
      「김치(들어있음)」처럼 다른 재료에 들어 있는 것, 컵라면의 스프는 재료에서 빼요.
   ② 레시피 상세의 「재료」 칸을 보유 재료 · 추가 필요 · 있으면 더 좋음으로 나눠 보여 주고, 원문 재료 줄(양 포함)도 볼 수 있어요.
   이미 저장한 내 레시피는 한 번만 빠진 재료를 더해요(직접 뺀 재료를 계속 되살리지 않게). 이름은 건드리지 않아요. */
const ISV_MORE='모짜렐라치즈 체다치즈 크림치즈 참치액 굴소스 카레 카레가루 고형카레 페퍼론치노 생강 쯔유 맛술 미림 다시다 연두 액젓 멸치액젓 까나리액젓 된장 고추장 쌈장 케첩 마요네즈 들기름 참기름 깨 통깨 들깨가루 전분 감자전분 부침가루 튀김가루 밀가루 중력분 박력분 강력분 빵가루 올리고당 물엿 매실액 식초 레몬즙 버터 우유 생크림 치킨스톡 코인육수 다시마 가쓰오부시 쪽파 청양고추 홍고추 마늘 양파 대파 당면 떡 어묵 김 무 만두 우동면 소면 라면 컵라면 닭다리살 닭가슴살 대패삼겹살 우삼겹 목살 차돌박이 베이컨 스팸 두부 순두부 애호박 감자 고구마 당근 양배추 숙주 콩나물 깻잎 상추 오이 토마토 방울토마토 파프리카 브로콜리 시금치 버섯 팽이버섯 새송이버섯 표고버섯 계란 달걀 밥 누룽지 체다치즈 모짜렐라 파마산 리코타 크림치즈 슬라이스치즈 피자치즈'.split(' ');
const ISV_PRE=/^(다진|채\s?썬|송송\s?썬|깐|삶은|데친|냉동|불린|구운|으깬|잘게\s?썬|얇게\s?썬)\s?/;
const ISV_AFTER=/^(?:$|[\s,，.·•\/()\[\]+\-~!?:：;*0-9½¼¾⅓⅔]|은|는|이|가(?!루)|을|를|과|와|랑|이랑|도|만|에|나\s|이나\s|으로|로|약간|조금|적당|듬뿍|넉넉|살짝|취향|한\s|두\s|반\s)/;
const ISV_AFTER1=/^(?:$|[\s,，.·•\/()\[\]+\-~!?:：;*0-9½¼¾⅓⅔]|약간|조금|적당|듬뿍|넉넉|살짝|한\s|두\s|반\s)/;/* 한 글자 재료(무 · 떡 · 김 · 밤 …)는 조사도 안 붙은 낱말일 때만 */
const ISV_AMT=/^\s*\(?\s*(\d|½|¼|¾|⅓|⅔|약간|조금|적당|듬뿍|넉넉|한\s?(줌|꼬집|컵|큰술|스푼|숟가락|개|봉|팩|모)|반\s?(개|컵|큰술|모|봉)|두\s?(개|큰술|스푼|줌)|세\s?(개|큰술|스푼))/;
const ISV_VAGUE=/^(치즈|소스|스프레드|크림|빵|고기|채소|야채|과일|토핑|드레싱|양념|육수|면|기름|가루|시럽|잼|오일|허브|견과|향신료)$/;
const ISV_SPELL={샤워도우:'사워도우',썬드라이토마토:'선드라이토마토',크로와상:'크루아상',또띠야:'또띠아',통깨:'깨',볶은깨:'깨',참깨:'깨',모짜렐라치즈:'모짜렐라',피넛버터:'땅콩버터',달걀:'계란',중력밀가루:'밀가루',중력분:'밀가루',박력분:'밀가루',강력분:'밀가루'};
const ISV_OPT=/생략|선택|옵션|취향|기호에|없으면|있으면|선택사항/;
const ISV_IN=/^[^가-힣]{0,3}\(?\s*(들어\s?있|포함|동봉|안에\s?있)/;
let ISV_V=null;
function isvVocab(){if(ISV_V)return ISV_V;const S=new Map();const add=w=>{w=String(w||'').replace(/\s+/g,'');if(!/^[가-힣]{1,10}$/.test(w)||S.has(w))return;S.set(w,1)};
  try{for(const w of KNOWN)add(w)}catch(e){}try{for(const w of IG_EXTRA)add(w)}catch(e){}try{Object.keys(ALIAS).forEach(add)}catch(e){}try{(ING_WL||[]).forEach(add)}catch(e){}ISV_MORE.forEach(add);
  try{for(const r of [...R,...HALL])for(const g of [...(r.req||[]),...(r.opt||[])])for(const x of String(g).split('|'))if(x.length>=2)add(x)}catch(e){}
  ISV_V=[...S.keys()].sort((a,b)=>b.length-a.length);return ISV_V}
/* 이름 정리: 다진마늘 → 마늘, 달걀 → 계란, 진간장 → 간장(기본 양념) */
function isvName(w){let s=String(w).replace(ISV_PRE,'');if(/^(진|양조|국|조선|맛|저염)간장$/.test(s))return '간장';s=ISV_SPELL[s]||s;let n='';try{n=igIngName(s)}catch(e){}n=n||canon(s);return ISV_SPELL[n]||n}
/* 캡션 원문에서 재료 부분(재료 목록 + 조리 순서)과 재료 줄을 골라요 */
function isvParts(cap){const L=String(cap||'').split(/\r?\n/).map(l=>l.replace(/[\u200b]/g,'').trim());let mode='',title=true;const ing=[],step=[],other=[];
  for(const l0 of L){const l=l0.replace(/^[-•·▪*✔✅👉]+\s*/u,'').replace(/#[^\s#]+/g,' ').trim();if(!l)continue;if(title){title=false;if(/^재료\s/.test(l)){ing.push(l.replace(/^재료\s*/,''));continue}if(l.length<=40)continue}/* 짧은 첫 줄은 요리 이름이라 빼요 */
    const m=l.match(IG_HING);if(m&&(m[3]===''||m[3].length<200)){mode='ing';if(m[3])ing.push(m[3]);continue}
    if(IG_HSTEP.test(l)){mode='step';continue}if(/^(\d{1,2}\s*[.)]|[①-⑳])/.test(l)){mode='step';step.push(l);continue}
    if(mode!=='ing'){/* 문장 속 「재료 단호박, 계란, 치즈 👩‍🍳 만드는 법」 */const mi=l.match(/(?:^|\s|[^가-힣])재료\s*(?:\([^)]*\))?\s*[:：]?\s*([^]+?)(?=\s*(?:만드는\s*(?:법|방법)|레시피|조리\s*(?:법|순서|방법)|📌|👩|🧑|👨|🍳|$))/u);if(mi&&mi[1]&&mi[1].length<160&&/[,，]/.test(mi[1]))ing.push(mi[1])}
    if(mode==='ing')ing.push(l);else if(mode==='step')step.push(l);else other.push(l)}
  /* 번호 단계가 있으면, 번호 없는 줄(뒤에 이어 쓴 이야기)은 양이 적힌 재료만 봐요 */
  if(step.some(l=>/^(\d{1,2}\s*[.)]|[①-⑳])/.test(l))){const S=step.filter(l=>/^(\d{1,2}\s*[.)]|[①-⑳])/.test(l));other.push(...step.filter(l=>!S.includes(l)));step.length=0;step.push(...S)}
  return {ing,step,other,body:[...step,...other]}}
/* 글에서 재료 낱말을 찾아요(앞뒤가 낱말 경계일 때만 — '김밥천국'의 '김', '참치액'의 '참치'는 재료가 아니에요) */
function isvScan(text){const V=isvVocab(),s=' '+String(text||'')+' ',used=new Uint8Array(s.length),out=[];
  for(const w of V){let i=0;while((i=s.indexOf(w,i))>=0){const j=i+w.length;let ok=!used[i]&&!used[j-1];
      if(ok){const b=s[i-1],pre=s.slice(Math.max(0,i-4),i);ok=/[\s,，.·•\/()\[\]<>:：+*~!?]/.test(b)||/(다진|채썬|썬|깐|삶은|데친|냉동|불린|구운|으깬|\sor|\sOR|^or)$/.test(pre)}
      if(ok){const rest=s.slice(j,j+6);ok=(w.length>=2?ISV_AFTER:ISV_AFTER1).test(rest)||(w.length>=2&&/^(치즈|크림|소스)/.test(rest))}
      if(ok&&w==='가지'&&/(여러|몇|한|두|세|네|다섯|모든|이런|그런|가지|\d)\s*$/.test(s.slice(Math.max(0,i-5),i)))ok=false;
      if(ok){for(let k=i;k<j;k++)used[k]=1;out.push({w,i,j})}i=j}}
  out.sort((a,b)=>a.i-b.i);
  /* 「쯔유2 or 굴소스 1」 · 「식용유 or 올리브유」 · 「A/B」 → 둘 중 하나 */
  const G=[];out.forEach((x,ix)=>{const prev=G[G.length-1];const gap=prev?s.slice(prev.j,x.i):'';const nx=out[ix+1];
    const after=s.slice(x.j,Math.min(x.j+24,nx&&nx.i>x.j?nx.i+0:x.j+24)),before=s.slice(Math.max(0,x.i-14),x.i);
    const item={n:isvName(x.w),i:x.i,j:x.j,amt:ISV_AMT.test(after),opt:ISV_OPT.test(after.split(/[,，\n]/)[0])||/(선택|옵션)\s*[)\]:：]?\s*$/.test(before),inside:ISV_IN.test(after)};
    if(prev&&/^[\s\d.\/~½¼¾⅓⅔A-Za-z가-힣]{0,6}?\s*(or|OR|또는|혹은|아니면|\/|이나|나)\s*$/.test(gap)&&!/[가-힣]{3}/.test(gap.replace(/(또는|혹은|아니면|큰술|작은술|스푼|컵)/g,''))){prev.alt.push(item);prev.j=x.j;return}
    G.push({...item,alt:[item]})});
  return G}
/* 캡션 원문에서 다시 찾은 재료로 레시피 재료를 고쳐요 (add: 더할 것 · drop: 뺄 것) */
function isvFix(r,cap){const P=isvParts(cap);const H0=new Set([...(r.req||[]),...(r.opt||[])].flatMap(g=>String(g).split('|')));const G=[...isvScan([...P.ing,...P.step].join('\n')),...isvScan(P.other.join('\n')).filter(g=>g.amt||g.alt.some(a=>a.amt)||(g.alt.length>1&&g.alt.some(a=>H0.has(a.n))))];if(!G.length)return null;
  const all=[...(r.req||[]),...(r.opt||[])],have=new Set(all.flatMap(g=>String(g).split('|')).flatMap(x=>[x,ISV_SPELL[x]||x]));
  const covered=n=>have.has(n)||[...have].some(h=>h&&n&&(h.length>=2&&n.length>=2)&&(h.endsWith(n)||n.endsWith(h)||h.includes(n)||n.includes(h)));
  const drop=new Set(),add=[],seen=new Set(),up=[];const ramen=G.some(g=>g.alt.some(a=>/라면$/.test(a.n)))||/컵라면|라면/.test(r.name||'');if(ramen)for(const h of have)if(/^(스프|분말스프|건더기스프|액상스프)$/.test(h))drop.add(h);
  
  for(const g of G){const ns=[...new Set(g.alt.map(a=>a.n).filter(Boolean))];
    if(g.inside||(ramen&&ns.length===1&&/^(스프|분말스프|건더기스프|액상스프)$/.test(ns[0]))){ns.forEach(n=>{if(have.has(n))drop.add(n)});continue}
    const keep=ns.filter(n=>n.length>=1&&!BASIC.includes(n)&&!ING_FREE.test(n)&&!ISV_VAGUE.test(n));if(!keep.length||ns.some(n=>BASIC.includes(n))&&keep.length<ns.length)continue;
    const k=keep.join('|');if(seen.has(k))continue;seen.add(k);if(keep.some(covered)){if(keep.length>1&&!keep.every(covered)){const g0=all.find(g=>String(g).split('|').some(x=>keep.includes(x)));if(g0)up.push([g0,[...new Set([...String(g0).split('|'),...keep])].join('|')])}continue}
    add.push({g:k,opt:g.opt||g.alt.some(a=>a.opt)})}
  /* 「무소고기참기름간장」처럼 재료가 붙어 버린 덩어리는 빼고 낱개로 */const V=new Set([...isvVocab(),...BASIC]);
  for(const g of all){const x=String(g);if(x.includes('|')||x.length<5||V.has(x))continue;const seg=isvSeg(x,V);if(seg&&seg.length>=2){drop.add(x);for(const w of seg){const n=isvName(w);if(!n||BASIC.includes(n)||ING_FREE.test(n)||ISV_VAGUE.test(n)||covered(n)||add.some(a=>a.g===n))continue;add.push({g:n,opt:false})}}}
  return {add:add.slice(0,14),drop,up}}
function isvSeg(x,V){const memo=new Map();const go=i=>{if(i===x.length)return [];if(memo.has(i))return memo.get(i);let r=null;for(let k=Math.min(x.length,i+10);k>i;k--){const w=x.slice(i,k);if(V.has(w)){const t=go(k);if(t){r=[w,...t];break}}}memo.set(i,r);return r};return go(0)}
const isvSig=(r,cap)=>(r.req||[]).join(',')+'/'+(r.opt||[]).join(',')+'/'+String(cap||'').length;
const isvSp=L=>(L||[]).map(g=>String(g).split('|').map(x=>ISV_SPELL[x]||x).filter((x,i,a)=>a.indexOf(x)===i).join('|'));
function isvApply(r,cap){if(!r||r.__isv===isvSig(r,cap))return r;r.req=isvSp(r.req);r.opt=isvSp(r.opt);
  const f=isvFix(r,cap);if(!f){try{Object.defineProperty(r,'__isv',{value:isvSig(r,cap),enumerable:false,configurable:true,writable:true})}catch(e){}return r}const dropG=g=>String(g).split('|').every(x=>f.drop.has(x));
  if(f.drop.size){r.req=(r.req||[]).filter(g=>!dropG(g));r.opt=(r.opt||[]).filter(g=>!dropG(g))}for(const [o,n] of f.up){r.req=r.req.map(g=>g===o?n:g);r.opt=r.opt.map(g=>g===o?n:g)}
  for(const a of f.add){(a.opt?r.opt:r.req).push(a.g)}r.req=r.req.slice(0,30);r.opt=r.opt.slice(0,30);try{Object.defineProperty(r,'__isv',{value:isvSig(r,cap),enumerable:false,configurable:true,writable:true})}catch(e){}return r}
{const _igrS=igRecipe;window.__isvRaw=_igrS;igRecipe=function(p){const o=_igrS.apply(this,arguments);try{if(o&&p&&p.cap){if(o.r)isvApply(o.r,p.cap);if(o.draft&&o.draft!==o.r)isvApply(o.draft,p.cap)}}catch(e){}return o}}
/* 이미 저장한 내 레시피: 한 번만 빠진 재료를 더하고, 다른 재료에 들어 있는 것만 빼요 */
const ISV_DONE='fridge-chef-isv-my';
function isvMy(){try{const done=new Set(JSON.parse(localStorage.getItem(ISV_DONE)||'[]'));const P=igPosts();let ch=0;
    for(let i=0;i<MY.length;i++){const r=MY[i];if(!r||done.has(r.id))continue;const p=P.find(x=>x.saved===r.id)||(r.src?P.find(x=>x.url&&x.url===r.src):null);if(!p||!p.cap)continue;
      done.add(r.id);const f=isvFix(r,p.cap);if(!f||(!f.add.length&&!f.drop.size&&!f.up.length))continue;const dropG=g=>String(g).split('|').every(x=>f.drop.has(x));
      let req=isvSp(r.req).filter(g=>!dropG(g)),opt=isvSp(r.opt).filter(g=>!dropG(g));for(const [o,n] of f.up){req=req.map(g=>g===o?n:g);opt=opt.map(g=>g===o?n:g)}for(const a of f.add)(a.opt?opt:req).push(a.g);
      MY[i]={...r,req:req.slice(0,30),opt:opt.slice(0,30)};ch++}
    localStorage.setItem(ISV_DONE,JSON.stringify([...done].slice(-800)));if(ch){saveMy();ALLING=null;IG_POOLSIG='';try{igPool()}catch(e){}typeof render==='function'&&render()}return ch}catch(e){return 0}}
setTimeout(()=>{try{IG_POOLSIG='';igPool()}catch(e){}isvMy();try{typeof render==='function'&&render()}catch(e){}},2600);
/* ② 상세 「재료」 칸: 보유 · 추가 필요 · 있으면 더 좋음 + 원문 재료 줄 */
function isvCapOf(r){try{const p=typeof igPostOf==='function'?igPostOf(r):null;if(p&&p.cap)return p.cap;const P=igPosts();const q=P.find(x=>x.saved===r.id)||(r.src?P.find(x=>x.url&&x.url===r.src):null);return q&&q.cap||''}catch(e){return ''}}
function isvLines(cap){const P=isvParts(cap);let L=P.ing.flatMap(l=>l.split(/\s*[,，]\s*|\s+\/\s+/)).map(l=>l.replace(/^[-•·▪*■□◆◇▶►✔✅👉]+\s*/u,'').trim()).filter(l=>l&&l.length<=40&&/[가-힣]/.test(l));
  return L.slice(0,40)}
{const _rdV=renderDetail;renderDetail=function(e){_rdV.apply(this,arguments);try{if(!e||!e.r)return;const r=e.r,d=$('#detail');const box=[...d.querySelectorAll('.box')].find(b=>{const t=b.querySelector('b');return t&&t.textContent.trim()==='재료'});if(!box)return;
    const ee=ev(r),own=ee.used,need=ee.reqMiss.map(nm),more=ee.optMiss.map(nm);const sub=typeof subTxt==='function'?subTxt(ee.reqMiss):'';
    const row=(lab,arr,cls)=>arr.length?`<div class="isv-row ${cls}"><span class="isv-lab">${lab}</span><span>${esc(arr.join(', '))}</span></div>`:'';
    const cap=r.mine||r.ig||/instagram|youtu|blog/i.test(r.src||'')?isvCapOf(r):'';const L=cap?isvLines(cap):[];
    const mark=l=>{if(/^(물|찬물|뜨거운\s?물|소금|설탕|후추|통후추|식용유|(진|양조|국|조선|맛)?간장|올리브유\s*or\s*식용유|식용유\s*or)/.test(l.replace(/^(다진|약간의)\s*/,''))&&!isvScan(l).some(g=>g.alt.some(a=>!BASIC.includes(a.n)&&!ING_FREE.test(a.n))))return '<span class="isv-m base">기본</span>';const G=isvScan(l);if(!G.length)return '<span class="isv-m"></span>';const ns=G.flatMap(g=>g.alt.map(a=>a.n));if(ns.some(n=>BASIC.includes(n)||ING_FREE.test(n))&&!ns.some(n=>!BASIC.includes(n)&&!ING_FREE.test(n)))return '<span class="isv-m base">기본</span>';return ns.some(n=>okIng(n))?'<span class="isv-m own">있음</span>':'<span class="isv-m need">필요</span>'};
    box.classList.add('isv-box');
    box.innerHTML=`<b>재료</b>${row('보유 재료',own,'own')}${row('추가 필요',need,'need')}${row('있으면 더 좋음',more,'isv-more')}${!own.length&&!need.length&&!more.length?'<div class="isv-row"><span>필요한 재료가 모두 기본 양념이에요</span></div>':''}${sub?`<div class="small">대체: ${esc(sub)}</div>`:''}<span class="small">기본 양념(소금·설탕·간장·식용유·후추)은 있다고 봐요</span>`
      +(L.length?`<details class="isv-src"><summary>원문 재료 보기 (${L.length}줄)</summary><ul>${L.map(l=>IG_SECT.test(l.replace(/[\[\]【】()<>:：\s]/g,''))?`<li class="isv-h">${esc(l.replace(/[\[\]【】<>:：]/g,'').trim())}</li>`:`<li>${mark(l)}<span>${esc(l)}</span></li>`).join('')}</ul></details>`:'');
    /* 위쪽 「먼저 준비할 재료」 칸은 같은 내용이라 빼요 */[...d.querySelectorAll('.box')].forEach(b=>{const t=b.querySelector('b');if(t&&t.textContent.trim()==='먼저 준비할 재료')b.remove()})}catch(x){}}}
(function(){const st=document.createElement('style');st.textContent=`
.isv-box .isv-row{display:flex;gap:8px;align-items:baseline;margin:4px 0;line-height:1.45}
.isv-box .isv-lab{flex:none;min-width:86px;font-weight:700;font-size:.92em}
.isv-box .isv-row.own .isv-lab{color:var(--ok,#2e7d32)}.isv-box .isv-row.need .isv-lab{color:var(--danger,#c62828)}.isv-box .isv-row.isv-more .isv-lab{opacity:.75}
.isv-src{margin-top:8px}.isv-src summary{cursor:pointer;font-size:.9em;font-weight:600}
.isv-src ul{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:3px}.isv-src li{display:flex;gap:8px;font-size:.92em}
.isv-src li.isv-h{font-weight:700;margin-top:4px;opacity:.8}
.isv-m{flex:none;min-width:30px;font-size:.85em;font-weight:700}.isv-m.own{color:var(--ok,#2e7d32)}.isv-m.need{color:var(--danger,#c62828)}.isv-m.base{opacity:.6}`;document.head.appendChild(st)})();
/* ── v227 썸네일 이름 읽기 상태를 소셜 화면 위에 한 줄로 ──
   설정 안에만 있던 「썸네일 이름 상태」를 소셜 탭 위에서도 보이게 해요(읽은 개수 · 이름 찾은 개수 · 못 읽은 이유).
   한 번 켤 때 15개까지만 읽던 것을 10분마다 다시 이어서 읽어요. */
function igtNotePaint(){try{const ph=document.querySelector('#pgInsta .phead');if(!ph||typeof igtMap!=='function')return;const M=igtmMap(),T=igtMap();const V=[...Object.values(M),...Object.values(T)];
    const read=V.filter(x=>Array.isArray(x.L)).length,named=V.filter(x=>x.n).length,fail=V.filter(x=>x.f&&!x.n).length;let err='';try{err=(Object.values(M).find(x=>x.e)||{}).e||localStorage.getItem('fridge-chef-thname-err')||''}catch(e){}
    const busy=(typeof IGT_RUN!=='undefined'&&IGT_RUN)||(typeof IGV_RUN!=='undefined'&&IGV_RUN);
    let el=document.getElementById('igtNote');if(!el){ph.insertAdjacentHTML('beforeend','<p class="t-caption" id="igtNote"></p>');el=document.getElementById('igtNote')}
    el.textContent=`🔤 썸네일 이름 읽기 — ${busy?'읽는 중 · ':''}읽은 사진 ${read}개 · 이름 찾음 ${named}개${fail?` · 못 읽음 ${fail}개`:''}${err&&!named?` · 오류: ${err}`:''}`}catch(e){}}
setInterval(()=>{try{if(typeof TAB!=='undefined'&&TAB==='insta')igtNotePaint()}catch(e){}},4000);setTimeout(igtNotePaint,3000);
setInterval(()=>{try{if(typeof IGT_N!=='undefined'&&IGT_N>=15&&!IGT_RUN){IGT_N=0;pgIdle(igtRun)}if(typeof IGTM_N!=="undefined"&&IGTM_N>=15&&!IGTM_RUN){IGTM_N=0;pgIdle(igtRunMy)}}catch(e){}},10*60e3);
/* ── v230 해시태그로 요리 이름 확인 ──
   「…단호박 에그슬럿 만들어봤어요 … #단호박에그슬럿」처럼, 띄어쓰기를 뺀 해시태그가 본문 구절과 똑같으면 그 구절이 요리 이름이에요.
   (#고등어무조림 ↔ 고등어 무조림 · #모짜렐라계란말이 ↔ 모짜렐라 계란말이) 가장 긴 것을 써요.
   지금 이름이 그 요리 이름을 담고 있지 않을 때만 바꾸고(「계란 요리」 → 「단호박 에그슬럿」), 이용자가 직접 고친 이름은 절대 바꾸지 않아요. */
const HT_GEN=/(메뉴|레시피|요리|집밥|자취|맛집|일상|그램|추천|기록|만들기|챌린지|다이어트|식단|도시락|반찬|간식|야식|술안주|안주|홈쿡|쿡스타그램|먹방|브이로그|절약|식비|한끼|혼밥|홈카페|베이킹)$/;
const htTags=cap=>[...new Set([...String(cap||'').matchAll(/#([가-힣]{2,20})/g)].map(m=>m[1]))];
function htName(cap){const c=String(cap||'');const V=new Set(isvVocab());const tags=htTags(c).filter(t=>t.length>=3&&!HT_GEN.test(t)&&!(V.has(t)&&!IGE_DISHW.test(t))&&!V.has(isvName(t)));if(!tags.length)return '';
  const body=c.replace(/#[^\s#]+/g,' ');let best='';
  for(const t of tags){const re=new RegExp([...t].map(ch=>ch.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s?'));const m=body.match(re);if(!m)continue;const ph=m[0].replace(/\s+/g,' ').trim();
    /* 구절이 더 긴 낱말의 한가운데면(예: '무조림'이 '고등어무조림' 속) 그대로 두고, 가장 긴 것을 골라요 */if(ph.replace(/\s/g,'').length>best.replace(/\s/g,'').length)best=ph}
  return best}
const htZ=s=>String(s||'').replace(/[^가-힣]/g,'');
/* 「…싶어서 단호박 에그슬럿 만들어봤어요」 → 단호박 에그슬럿 (만든 요리를 말하는 문장의 바로 앞 낱말들) */
const MK_STOP=/^(것|거|이거|요리|음식|메뉴|레시피|반찬|한끼|집밥|저녁|점심|아침|간식|이것|저것|그것|뭔가|오늘|요즘|이번)$/;
function mkName(cap){const body=String(cap||'').replace(/#[^\s#]+/g,' ').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,' ');
  for(const m of body.matchAll(/([가-힣A-Za-z\s]{2,40}?)\s*(?:을|를)?\s*(?:만들어\s?봤|만들어\s?보았|만들었|만들어\s?먹었|해\s?먹었|해\s?봤)/g)){
    const W=m[1].trim().split(/\s+/);const T=[];for(let i=W.length-1;i>=0&&T.length<4;i--){let w=W[i].replace(/(을|를)$/,'');if(!w||/(서|고|는|은|게|가|이|도|에|로|며|면|니|데|요|다|죠|까|한|된|던|운|인|아|어|해)$/.test(W[i])&&T.length)break;
      if(/(서|고|는|은|게|에|로|며|면|니|데|요|다|죠|까|던)$/.test(W[i])&&!T.length)break;T.unshift(w)}
    const n=T.join(' ').trim();if(!n||n.length<2||n.length>18||MK_STOP.test(n.replace(/\s/g,'')))continue;const last=T[T.length-1];
    let ok=false;try{ok=IGE_DISHW.test(last)||T.some(w=>igKnown(w))}catch(e){}if(ok)return n}
  return ''}
const htGeneric=(n,cap)=>{const z=htZ(n);if(htOnlyIngs(n))return true;if(!z||/(요리|레시피|메뉴)$/.test(z)||/^재료/.test(String(n||'')))return true;try{if(healBadName(n))return true}catch(e){}return !htZ(String(cap||'').replace(/#[^\s#]+/g,' ')).includes(z)};
function htMine(id){try{if(typeof unMap==='function'&&unMap()[id])return true}catch(e){}try{if(typeof igrnMap==='function'&&igrnMap()[id])return true}catch(e){}return false}
function htBetter(cur,h){const c=htZ(cur),z=htZ(h);if(!z||z.length<2)return false;if(c.includes(z))return false;/* 지금 이름이 이미 그 요리를 담고 있으면 그대로 */return true}
function htPick(name,cap){if(htTags(cap).some(t=>t===htZ(name))){/* 지금 이름이 해시태그와 같으면 맞는 이름 — 그 이름을 담은 더 긴 이름(모짜렐라 계란말이)만 */const h=htName(cap);return h&&htZ(h).includes(htZ(name))&&htZ(h).length>htZ(name).length?h:''}const h=htName(cap);if(h&&htBetter(name,h))return h;const k=mkName(cap);if(k&&htGeneric(name,cap)&&htBetter(name,k))return k;return ''}
{const _rgH=igRecipe;igRecipe=function(p){const o=_rgH.apply(this,arguments);try{if(o&&o.r&&p&&p.cap&&!o.r.uname&&!htMine(o.r.id)){const h=htPick(o.r.name,p.cap);if(h)return {...o,r:{...o.r,name:h}}}}catch(e){}return o}}
/* 이미 저장한 내 레시피도 (직접 고친 이름이 아니면) 같은 방법으로 */
function htMy(){try{const P=igPosts();let ch=0;for(let i=0;i<MY.length;i++){const r=MY[i];if(!r||r.uname||htMine(r.id))continue;const p=P.find(x=>x.saved===r.id)||(r.src?P.find(x=>x.url&&x.url===r.src):null);if(!p||!p.cap)continue;
    const h=htPick(r.name,p.cap);if(h){MY[i]={...r,name:h};ch++}}
  if(ch){saveMy();ALLING=null;IG_POOLSIG='';try{igPool()}catch(e){}typeof render==='function'&&render()}return ch}catch(e){return 0}}
setTimeout(htMy,3200);setInterval(htMy,60e3);
/* ── v231 해시태그를 버리지 않아요 · 재료 이름만 있는 제목(「소금 후추」)은 잘못된 이름 ──
   인스타 글을 저장할 때 마지막 단계 뒤를 잘라 내면서 해시태그(#카레라이스)까지 사라졌어요 → 캡션 맨 끝에 해시태그 줄을 붙여 둬요.
   이미 저장된 글도 다음 확인 때 해시태그 줄만 더해요(다른 내용은 그대로). */
{const _epH=igEmbedParse;igEmbedParse=function(t){const out=_epH.apply(this,arguments);try{const M=new Map();const re=/\[!\[Image \d+:\s?([\s\S]*?)\]\((https:\/\/[^)\s]*(?:cdninstagram\.com|fbcdn\.net)[^)\s]*)\)\]\(/g;let m;
    while((m=re.exec(String(t||'')))){const cap=m[1],img=m[2];let id='';const k=(img.match(/ig_cache_key=([^&]+)/)||[])[1];if(k){try{id=atob(decodeURIComponent(k).split('.')[0])}catch(e){}}
      const sc=/^\d{10,25}$/.test(id)?igShortcode(id):'',url=sc?`https://www.instagram.com/p/${sc}/`:'';M.set(url||img.split('?')[0],cap)}
    for(const it of out){const raw=M.get(String(it.id||'').replace(/#\d+$/,''));if(!raw)continue;const tags=[...new Set(raw.match(/#[가-힣A-Za-z0-9_]{2,30}/g)||[])];if(!tags.length)continue;
      const miss=tags.filter(x=>!String(it.cap||'').includes(x));if(miss.length)it.cap=String(it.cap||'').replace(/\s+$/,'')+'\n'+miss.slice(0,15).join(' ')}}catch(e){}return out}}
{const _mgH=igMerge;igMerge=function(h,items){const r=_mgH.apply(this,arguments);try{const P=igPosts();let ch=0;
    for(const it of items||[]){const c=String(it.cap||'').slice(0,2200);const tl=(c.match(/\n((?:#[^\s#]+\s*)+)$/)||[])[1];if(!tl)continue;const id=h+':'+igHash(it.id||it.url||c.slice(0,120));const p=P.find(x=>x.id===id);
      if(!p||/\n(?:#[^\s#]+\s*)+$/.test(p.cap||''))continue;p.cap=String(p.cap||'').replace(/\s+$/,'')+'\n'+tl.trim();try{delete p.__r}catch(e){}ch++}
    if(ch){igW(IGK.p,P);IG_POOLSIG='';try{igPool()}catch(e){}}}catch(e){}return r}}
/* 「소금 후추」 · 「양파 감자」처럼 재료 낱말만으로 된 이름은 요리 이름이 아니에요 */
function htOnlyIngs(n){const W=String(n||'').replace(/[^가-힣\s]/g,' ').trim().split(/\s+/).filter(Boolean);if(!W.length)return false;const V=new Set(isvVocab());
  return W.every(w=>(BASIC.includes(w)||ING_FREE.test(w)||V.has(w)||V.has(isvName(w))||/^(물|소금|후추|설탕|간장|식용유|기름)$/.test(w))&&!IGE_DISHW.test(w))}
/* 이름이 잘못됐을 때: 본문에 없더라도 요리 이름 해시태그(재료 · 뭉뚱그린 말이 아닌 것) 중 가장 긴 것 */
function htDishTag(cap){const V=new Set(isvVocab());const T=htTags(cap).filter(t=>t.length>=3&&!HT_GEN.test(t)&&!V.has(t)&&!V.has(isvName(t))&&!htOnlyIngs(t));return T.sort((a,b)=>b.length-a.length)[0]||''}
{const _hp=htPick;htPick=function(name,cap){const r=_hp(name,cap);if(r)return r;if(htGeneric(name,cap)){const t=htDishTag(cap);if(t&&htBetter(name,t))return t}return ''}}
