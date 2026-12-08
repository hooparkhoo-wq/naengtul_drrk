/* ── v140 소셜 레시피 정리 ──
   · 예전 버전은 레시피 여러 개가 든 인스타 글을 통째로 한 레시피로 저장했어요(이름이 조리 한 줄 · 조리순서가 다른 레시피 것).
     지금은 글 하나를 레시피마다 나눠 읽으니까, 내 레시피 중 그런 '통째 저장본'을 찾아서 나눠 읽은 레시피로 바꿔요.
     · 대상: 팔로우한 인스타 계정의 글이고, 그 글이 지금 레시피 2개 이상으로 나뉘며,
       내 레시피의 이름도 조리순서도 나눠 읽은 어느 레시피와 맞지 않을 때만 (직접 만든 레시피는 건드리지 않아요).
     · 바꿀 때 즐겨찾기는 내용이 가장 많이 겹치는 레시피로 옮겨요.
   · 같은 레시피를 가리키는 글이 여러 개면 소셜 목록에 한 번만 보여요(insta.js). */
function recNk(x){return String(x||'').replace(/\s+/g,'')}
function recOverlap(a,b){const S=new Set((b.steps||[]).map(s=>recNk(s).slice(0,24)));let k=0;for(const s of a.steps||[])if(S.has(recNk(s).slice(0,24)))k++;
  if(recNk(b.name)&&recNk(a.name).includes(recNk(b.name)))k+=2;const an=recNk(a.name).slice(0,16);if(an.length>=6&&(b.steps||[]).some(x=>recNk(x).includes(an)))k+=5;return k}
function recFixSplit(){try{const P=igPosts(),E=new Set(igAccts().filter(a=>igIsEmbed(a.feed)).map(a=>a.h)),byUrl=new Map();
  for(const p of P){if(!E.has(p.a)||!p.url)continue;const r=igRecipe(p).r;if(!r)continue;if(!byUrl.has(p.url))byUrl.set(p.url,[]);byUrl.get(p.url).push({p,r})}
  let ch=false,chP=false,chF=false,n=0;const have=()=>new Set(MY.map(m=>m.id)),haveN=()=>new Set(MY.map(m=>(m.src||'')+'|'+recNk(m.name)));
  /* 계정마다: 지금 읽은 레시피 전체와 맞지 않는 내 레시피를 찾아서, 내용이 가장 많이 겹치는(또는 원문 주소가 같은) 여러 레시피 글에 붙여요.
     (예전 버전은 원문 주소를 다르게 적은 적이 있어서 주소만으로는 못 찾을 때가 있어요) */
  const byAcct=new Map();for(const [url,C] of byUrl){const h=C[0].p.a;if(!byAcct.has(h))byAcct.set(h,[]);byAcct.get(h).push([url,C])}
  for(const [h,G] of byAcct){const all=G.flatMap(([,C])=>C),urls=new Set(G.map(([u])=>u));
    const cand=MY.filter(m=>m&&/^my-(ig|sh)-/.test(m.id)&&(m.from===h||urls.has(m.src))&&!all.some(c=>c.r.id===m.id||recNk(c.r.name)===recNk(m.name)||(igSig(m).length>=20&&igSig(m)===igSig(c.r))));
    for(const m of cand){let best=null,bs=0;for(const [url,C] of G){if(C.length<2)continue;let sc=(m.src===url?100:0);for(const c of C)sc+=recOverlap(m,c.r);if(sc>bs){bs=sc;best=[url,C]}}
      if(!best||bs<2)continue;const [url,C]=best;
      const H=have(),HN=haveN();for(const c of C){if(H.has(c.r.id)||HN.has(url+'|'+recNk(c.r.name)))continue;MY.unshift(c.r);H.add(c.r.id);HN.add(url+'|'+recNk(c.r.name));ch=true}
      if(FAV.has(m.id)){let bc=C[0],bv=-1;for(const c of C){const v=recOverlap(m,c.r);if(v>bv){bv=v;bc=c}}FAV.delete(m.id);FAV.add(bc.r.id);chF=true}
      MY=MY.filter(x=>x.id!==m.id);ch=true;n++;
      const ids=have();for(const c of C){const p=P.find(x=>x.id===c.p.id);if(p&&p.saved!==c.r.id&&ids.has(c.r.id)){p.saved=c.r.id;p.seen=true;chP=true}}}}
  /* 저장 표시가 사라진 레시피를 가리키는 글은 표시를 풀어요(카드는 글 자체 레시피로 보여요) */
  {const ids=new Set(MY.map(m=>m.id));for(const p of P)if(p.saved&&!ids.has(p.saved)&&E.has(p.a)){const r=igRecipe(p).r;p.saved=r&&ids.has(r.id)?r.id:'';chP=true}}
  if(ch){saveMy();ALLING=null}if(chP)igW(IGK.p,P);if(chF)saveFav();
  if(ch||chP||chF){try{renderCats();render();if(typeof igRender==='function')igRender()}catch(e){}}return n}catch(e){return 0}}
/* v142: 인스타 프로필 계정 글을 새 규칙(제목·단계 끝·재료)으로 한 번 다시 받아요.
   · 그 계정 글은 모두 지우고 다시 읽은 뒤, 내 레시피에 같은 id가 있으면 새로 읽은 내용으로 바꿔요(저장 표시도 다시 달아요).
   · 다시 받은 글은 '새 글'로 세지 않아요. */
let REC_REFRESH=false;
function recRefreshSaved(){if(!REC_REFRESH)return;try{const P=igPosts(),E=new Set(igAccts().filter(a=>igIsEmbed(a.feed)).map(a=>a.h));let ch=false;if(!P.some(p=>E.has(p.a)))return;REC_REFRESH=false;
  for(const p of P){if(!E.has(p.a))continue;p.seen=true;const r=igRecipe(p).r;if(!r)continue;const i=MY.findIndex(m=>m.id===r.id);if(i<0)continue;
    MY[i]={...r,id:MY[i].id,img:r.img||MY[i].img};p.saved=r.id;ch=true}
  igW(IGK.p,P);if(ch){saveMy();ALLING=null}}catch(e){}}
/* v151: 읽는 규칙(IGE_PARSE_VER)이 바뀌면 앱을 열 때 프로필 계정 글을 자동으로 한 번 다시 읽어요.
   앞으로 규칙을 고칠 때는 이 숫자만 올리면 모든 폰에서 저절로 새 규칙으로 다시 받아요. */
const IGE_PARSE_VER=166;
(function(){try{const K='fridge-chef-ige-ver';if(+(localStorage.getItem(K)||0)>=IGE_PARSE_VER)return;localStorage.setItem(K,String(IGE_PARSE_VER));
  const E=new Set(igAccts().filter(a=>igIsEmbed(a.feed)).map(a=>a.h));if(!E.size)return;
  igW(IGK.p,igPosts().filter(p=>!E.has(p.a)||p.via==='party'));/* v163: 파티원이 나눠 준 글은 지우지 않아요 */REC_REFRESH=true;setTimeout(()=>{try{igCheck('auto')}catch(e){}},1500)}catch(e){}})();
{const _ck=igCheck;igCheck=async function(){const r=await _ck.apply(this,arguments);recRefreshSaved();recFixSplit();try{igRender()}catch(e){}return r}}
setTimeout(recFixSplit,2500);
