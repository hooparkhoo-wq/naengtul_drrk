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
  for(const [url,C] of byUrl){if(C.length<2)continue;
    const stale=MY.filter(m=>m&&m.src===url&&/^my-(ig|sh)-/.test(m.id)&&!C.some(c=>c.r.id===m.id||recNk(c.r.name)===recNk(m.name)||(igSig(m).length>=20&&igSig(m)===igSig(c.r))));
    if(!stale.length)continue;
    const H=have(),HN=haveN();for(const c of C){if(H.has(c.r.id)||HN.has(url+'|'+recNk(c.r.name)))continue;MY.unshift(c.r);H.add(c.r.id);HN.add(url+'|'+recNk(c.r.name));ch=true}
    for(const m of stale){if(FAV.has(m.id)){let best=C[0],bs=-1;for(const c of C){const v=recOverlap(m,c.r);if(v>bs){bs=v;best=c}}FAV.delete(m.id);FAV.add(best.r.id);chF=true}
      MY=MY.filter(x=>x.id!==m.id);ch=true;n++}
    const ids=have();for(const c of C){const p=P.find(x=>x.id===c.p.id);if(!p)continue;if(p.saved!==c.r.id&&ids.has(c.r.id)){p.saved=c.r.id;p.seen=true;chP=true}}}
  /* 저장 표시가 사라진 레시피를 가리키는 글은 표시를 풀어요(카드는 글 자체 레시피로 보여요) */
  {const ids=new Set(MY.map(m=>m.id));for(const p of P)if(p.saved&&!ids.has(p.saved)&&E.has(p.a)){const r=igRecipe(p).r;p.saved=r&&ids.has(r.id)?r.id:'';chP=true}}
  if(ch){saveMy();ALLING=null}if(chP)igW(IGK.p,P);if(chF)saveFav();
  if(ch||chP||chF){try{renderCats();render();if(typeof igRender==='function')igRender()}catch(e){}}return n}catch(e){return 0}}
{const _ck=igCheck;igCheck=async function(){const r=await _ck.apply(this,arguments);recFixSplit();return r}}
setTimeout(recFixSplit,2500);
