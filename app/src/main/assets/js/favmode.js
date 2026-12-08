/* ── v140 즐겨찾기 보기 ──
   · 메뉴추천 「즐겨찾기」에서는 시간 · 도구 · 난이도 필터와 「바로 만들 수 있는 것만」을 따지지 않고 즐겨찾기한 메뉴를 모두 보여 줘요.
     (재료가 없어도 「재료가 더 필요해요」 칸에 나와요. 필터 설정 자체는 바꾸지 않아요.)
   · 즐겨찾기한 레시피 이름·원문 주소를 'fridge-chef-favmeta'에 기억해 두고, 소셜 레시피를 다시 받아 오면서 id가 바뀌면
     같은 이름(같은 원문)의 레시피로 즐겨찾기를 옮겨요. */
const FAVM_K='fridge-chef-favmeta';
function favHeal(){try{const meta=lsJ(FAVM_K,{})||{},all=ALL(),byId=new Map(all.map(r=>[r.id,r])),nk=x=>String(x||'').replace(/\s+/g,'');let ch=false,chF=false;
  for(const id of [...FAV]){const r=byId.get(id);if(r){const v={n:String(r.name||'').slice(0,40),s:String(r.src||'').slice(0,300)};if(!meta[id]||meta[id].n!==v.n||meta[id].s!==v.s){meta[id]=v;ch=true}continue}
    const m=meta[id];if(!m||!m.n)continue;const hit=all.find(x=>nk(x.name)===nk(m.n)&&(!m.s||!x.src||x.src===m.s));
    if(hit&&!FAV.has(hit.id)){FAV.delete(id);FAV.add(hit.id);meta[hit.id]={n:String(hit.name).slice(0,40),s:String(hit.src||'').slice(0,300)};delete meta[id];ch=chF=true}}
  /* 예전에 통째로 읽은 인스타 글(id)에 걸린 즐겨찾기 → 지금 나눠 읽은 첫 레시피로 */
  if(typeof igPosts==='function'&&typeof igHash==='function'){const P=igPosts();for(const id of [...FAV]){if(byId.has(id)||meta[id]||!/^(my-)?ig-/.test(id))continue;
    const g=P.filter(p=>p.url&&[('ig-'+igHash(p.a+':'+igHash(p.url))),('my-ig-'+igHash(p.a+':'+igHash(p.url)))].includes(id)).sort((a,b)=>(b.ts||0)-(a.ts||0));
    for(const p of g){const r=(typeof igCardR==='function'&&igCardR(p))||null;if(r&&byId.has(r.id)||r&&r.ig){FAV.delete(id);FAV.add(r.id);chF=true;break}}}}
  for(const id of Object.keys(meta))if(!FAV.has(id)){delete meta[id];ch=true}
  if(ch)try{localStorage.setItem(FAVM_K,JSON.stringify(meta))}catch(e){}if(chF)saveFav()}catch(e){}}
{const _r=render;render=function(){if(st.mode!=='fav')return _r.apply(this,arguments);favHeal();
  const T=st.tools,D=st.diff,F=FULL_ONLY;st.tools=new Set(Object.keys(TOOLS));st.diff=new Set(['하','중','상']);FULL_ONLY=false;
  try{return _r.apply(this,arguments)}finally{st.tools=T;st.diff=D;FULL_ONLY=F;const fo=$('#fullOnly');if(fo)fo.setAttribute('aria-pressed',F)}}}
/* 즐겨찾기 숫자는 지금 남아 있는 레시피만 세요 */
{const _r2=render;render=function(){const x=_r2.apply(this,arguments);try{const ids=new Set(ALL().map(r=>r.id));const n=[...FAV].filter(id=>ids.has(id)).length;const f=$('#favn');if(f)f.textContent=n?String(n):''}catch(e){}return x}}
