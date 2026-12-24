/* v434 산 레시피(자유시장 · 레시피 뽑기)가 내 레시피에서 사라지던 문제
   · 산 레시피도 원래 인스타 계정 이름(from)을 달고 있어서, 소셜 정리(언팔로우한 계정 레시피 따로 보관 · 여러 레시피 글 다시 나누기)가
     「내가 소셜에서 저장한 레시피」로 보고 빼 버렸어요.
   · 이제 산 레시피는 id를 my-buy-… 로 저장해서 그런 정리에 걸리지 않아요.
   · 예전에 산 레시피도 찾아서 바꿔 두고, 따로 보관함에 들어간 것은 내 레시피로 되돌려요.
     (완전히 빠진 것은 시장에서 그 레시피를 다시 누르면 이미 산 거라 무료로 다시 들어와요)
   · 메뉴추천 목록은 냉장고 재료 · 필터에 맞는 것만 보여서 산 레시피가 안 보일 때가 많았어요
     → 산 레시피는 ★ 즐겨찾기에도 바로 담아요(즐겨찾기는 필터와 상관없이 다 보여요) */
const rbFav=id=>{try{if(!FAV.has(id)){FAV.add(id);saveFav()}}catch(e){}};
const rbId=(r,rc)=>'my-buy-'+(rc?igHash(rc):String((r&&r.id)||'').replace(/^my-(sh|ig|buy)-/,'')||Date.now().toString(36)).slice(0,32);
coRcTake=function(x){const r=x.r,id=rbId(r,x.rc);if(!MY.some(m=>m.id===id)){MY.unshift({...r,id});saveMy()}rbFav(id);ALLING=null;
  try{renderCats();render()}catch(e){}try{playSfx('success')}catch(e){}toast(`'${r.name}'을(를) 레시피북 ★ 즐겨찾기에 담았어요`);try{rdRender()}catch(e){}};
{const _rh=rdHave;rdHave=function(r){const a=_rh.apply(this,arguments);if(a)return a;try{if(r&&r.id){const id=rbId(r);return MY.find(m=>m.id===id)||null}}catch(e){}return null}}
(function rbMigrate(){try{if(!localStorage.getItem('fridge-chef-rbfav1')){let f=0;MY.forEach(m=>{if(/^my-buy-/.test((m&&m.id)||'')&&!FAV.has(m.id)){FAV.add(m.id);f++}});localStorage.setItem('fridge-chef-rbfav1','1');if(f)saveFav()}}catch(e){}
  try{const G=(typeof CO==='object'&&CO.own&&CO.own.gal)||{};const H=new Set(Object.keys(G).filter(k=>k.startsWith('rc:')&&G[k]).map(k=>k.slice(3)));if(!H.size)return;
  let ch=0,fch=false;const fav=old=>{try{if(FAV.has(old)){FAV.delete(old);FAV.add(old.replace(/^my-sh-/,'my-buy-'));fch=true}}catch(e){}};
  MY.forEach(m=>{const mm=/^my-sh-(.+)$/.exec((m&&m.id)||'');if(mm&&H.has(mm[1])){fav(m.id);m.id='my-buy-'+mm[1];FAV.add(m.id);fch=true;ch++}});
  const UK='fridge-chef-my-unf';let S=null;try{S=JSON.parse(localStorage.getItem(UK)||'null')}catch(e){}
  if(S&&typeof S==='object'){let sch=0;for(const h of Object.keys(S)){if(!Array.isArray(S[h]))continue;S[h]=S[h].filter(r=>{const mm=/^my-sh-(.+)$/.exec((r&&r.id)||'');if(!mm||!H.has(mm[1]))return true;
      const id='my-buy-'+mm[1];fav(r.id);if(!MY.some(x=>x.id===id))MY.unshift({...r,id});FAV.add(id);fch=true;ch++;sch++;return false});if(!S[h].length)delete S[h]}
    if(sch)try{localStorage.setItem(UK,JSON.stringify(S))}catch(e){}}
  if(fch)try{saveFav()}catch(e){}
  if(ch){saveMy();ALLING=null;try{renderCats();render()}catch(e){}}}catch(e){}})();
