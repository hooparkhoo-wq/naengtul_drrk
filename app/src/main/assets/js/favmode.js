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
/* ── v429 즐겨찾기 중복 정리
   같은 레시피가 서로 다른 id로 여러 번 즐겨찾기돼 있으면(소셜 레시피 + 저장한 내 레시피 사본, 다시 읽은 글 등) 하나만 남겨요.
   같다고 보는 기준: 이름이 같고, 원문 주소가 같거나(둘 다 있을 때) 재료 목록이 같을 때. 남기는 순서: 내 레시피 > 저장된 것 > 처음 것 ── */
function favDedupe(){try{const all=ALL(),byId=new Map();all.forEach(r=>{if(!byId.has(r.id))byId.set(r.id,r)});
  const nk=x=>String(x||'').replace(/\s+/g,'').toLowerCase();
  const sk=s=>{try{return typeof clKey==='function'?clKey(s):String(s||'')}catch(e){return String(s||'')}};
  const ingSig=r=>[...(Array.isArray(r.req)?r.req:[]),...(Array.isArray(r.opt)?r.opt:[])].map(x=>nk(typeof x==='string'?x:(x&&(x.n||x.name))||'')).filter(Boolean).sort().join(',');
  const isMine=r=>MY.some(m=>m.id===r.id);
  const groups=new Map();
  for(const id of FAV){const r=byId.get(id);if(!r)continue;const n=nk(r.name);if(!n)continue;
    let g=null;for(const [k,L] of groups){if(!k.startsWith(n+'|'))continue;const o=L[0];const s1=r.src?sk(r.src):'',s2=o.src?sk(o.src):'';if((s1&&s2&&s1===s2)||(!(s1&&s2)&&ingSig(r)&&ingSig(r)===ingSig(o))||(!s1&&!s2&&!ingSig(r)&&!ingSig(o))){g=L;break}}
    if(g)g.push(r);else groups.set(n+'|'+groups.size,[r])}
  let ch=false;for(const L of groups.values()){if(L.length<2)continue;L.sort((a,b)=>(isMine(b)-isMine(a))||((!/^ig-/.test(b.id))-(!/^ig-/.test(a.id))));for(const r of L.slice(1)){FAV.delete(r.id);ch=true}}
  if(ch)saveFav();return ch}catch(e){return false}}
{const _fh=favHeal;favHeal=function(){const r=_fh.apply(this,arguments);favDedupe();return r}}
/* 같은 id 카드가 화면에 두 번 나오면 하나만 */
/* 같은 레시피 카드가 두 번 나오면 하나만(파티원 즐겨찾기로 다른 id의 같은 레시피가 같이 나오는 경우 포함) */
function favKey(r){const nk=x=>String(x||'').replace(/\s+/g,'').toLowerCase();let s='';try{s=r.src?(typeof clKey==='function'?clKey(r.src):r.src):''}catch(e){s=r.src||''}
  return nk(r.name)+'|'+(s||[...(r.req||[]),...(r.opt||[])].map(nk).sort().join(','))}
{const _r3=render;render=function(){const x=_r3.apply(this,arguments);try{if(st.mode==='fav'){const byId=new Map();ALL().forEach(r=>{if(!byId.has(r.id))byId.set(r.id,r)});
  const cards=[...document.querySelectorAll('.card[data-id]')];const pri=c=>{const id=c.dataset.id;return (MY.some(m=>m.id===id)?2:0)+(FAV.has(id)?1:0)};
  const best=new Map();for(const c of cards){const r=byId.get(c.dataset.id);const k=r?favKey(r):'id:'+c.dataset.id;const b=best.get(k);if(!b||pri(c)>pri(b))best.set(k,c)}
  const keep=new Set(best.values());for(const c of cards)if(!keep.has(c))c.remove()}}catch(e){}return x}}
