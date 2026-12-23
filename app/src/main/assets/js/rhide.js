/* ── v213 원하지 않는 레시피 지우기 ──
   레시피 화면 아래 「🗑 이 레시피 지우기」(두 번 눌러 확인). 내가 직접 만든 레시피는 원래 있던 「삭제」 버튼 그대로.
   · 소셜에서 가져와 저장한 레시피: 내 레시피에서 빼고, 원래 글도 다시 안 들어오게 기억해요.
   · 소셜 목록 레시피(저장 안 함): 그 글을 다시 안 들어오게 기억해요(피드를 다시 확인해도 · 파티 공유로도).
   · 기본 레시피 · 명예의 전당 레시피: 목록에서 빼요.
   · 「이 글 숨기기」도 이제 다시 들어오지 않게 기억해요.
   설정 → 「지운 레시피」에서 몇 개인지 보고, 한 번에 모두 되돌릴 수 있어요. */
const RH_K='fridge-chef-rhide';
const rhGet=()=>{const o=igJ(RH_K,null)||{};return {r:o.r||{},p:o.p||{},my:o.my||{}}};
const rhSave=o=>{try{localStorage.setItem(RH_K,JSON.stringify(o))}catch(e){}};
const rhPK=p=>{try{return p.url?clKey(p.url):String(p.id)}catch(e){return String(p&&p.id)}};
const rhPHid=p=>{if(!p)return false;const H=rhGet().p;return !!(H[String(p.id)]||(p.url&&H[rhPK(p)])||(p.cap&&H['c:'+igHash(String(p.cap).slice(0,120))]))};
function rhApplyBuiltin(){try{const H=rhGet().r;if(!Object.keys(H).length)return;for(const A of [R,HALL]){for(let i=A.length-1;i>=0;i--)if(H[A[i].id])A.splice(i,1)}ALLING=null}catch(e){}}
rhApplyBuiltin();
function rhHidePost(p,o){o.p[String(p.id)]=1;if(p.url)o.p[rhPK(p)]=1;if(p.cap&&String(p.cap).trim().length>=20)o.p['c:'+igHash(String(p.cap).slice(0,120))]=1}
function rhRemove(r){const o=rhGet();let msg='';const i=MY.findIndex(x=>x.id===r.id);
  const post=(()=>{try{if(r.igp)return igPosts().find(p=>p.id===r.igp);const sv=igPosts().find(p=>p.saved===r.id);if(sv)return sv;return r.src?clFind(r.src):null}catch(e){return null}})();
  if(i>=0){o.my[r.id]=MY[i];MY.splice(i,1);saveMy();msg='내 레시피에서 지웠어요'}
  if(post){rhHidePost(post,o);igW(IGK.p,igPosts().filter(p=>p.id!==post.id));IG_POOLSIG='';msg=msg||'이 소셜 레시피를 지웠어요'}
  if(!msg&&(R.some(x=>x.id===r.id)||HALL.some(x=>x.id===r.id))){o.r[r.id]=String(r.name||'').slice(0,30);msg='목록에서 지웠어요'}
  if(!msg&&isSocR(r)&&r.src){o.p[clKey(r.src)]=1;msg='이 소셜 레시피를 지웠어요'}
  rhSave(o);rhApplyBuiltin();ALLING=null;try{igPool()}catch(e){}
  try{if(typeof FAV!=='undefined'&&FAV.has&&FAV.has(r.id)){FAV.delete(r.id);typeof saveFav==='function'&&saveFav()}}catch(e){}
  st.sel=null;playSfx('reject');toast(`'${String(r.name).slice(0,20)}' ${msg||'지웠어요'} · 설정 → 지운 레시피에서 되돌릴 수 있어요`);try{renderCats();render();if(TAB==='insta')igRender()}catch(e){}}
/* 다시 들어오지 않게 */
/* v428 지운 글이라도 링크를 직접 다시 붙여 넣으면(via 'manual') 「다시 안 들어오게」 기억을 풀고 다시 가져와요 */
function rhUnhide(h,items){try{const o=rhGet();let ch=0;for(const it of items){if(!it)continue;const ks=[];try{if(it.url)ks.push(clKey(it.url))}catch(e){}ks.push(h+':'+igHash(it.id||it.url||String(it.cap||'').slice(0,120)));if(it.cap&&String(it.cap).trim().length>=20)ks.push('c:'+igHash(String(it.cap).slice(0,120)));if(it.id)ks.push(String(it.id));
    for(const k of ks)if(o.p[k]){delete o.p[k];ch++}
    /* 예전 글 id(계정:해시)로 기억된 것도 같은 주소면 풀어요 */
    if(it.url){let ck='';try{ck=clKey(it.url)}catch(e){}if(ck)for(const k of Object.keys(o.p))if(k.endsWith(':'+igHash(it.url))||k.endsWith(':'+igHash(ck))){delete o.p[k];ch++}}}
  if(ch){rhSave(o);try{rhPaint()}catch(e){}}}catch(e){}}
{const _mgH=igMerge;igMerge=function(h,items,first,via){try{if(via==='manual'&&Array.isArray(items))rhUnhide(h,items);if(Array.isArray(items)){const H=rhGet().p;if(Object.keys(H).length)items=items.filter(it=>{const u=it&&it.url;let k='';try{k=u?clKey(u):''}catch(e){}return !(k&&H[k])&&!H[h+':'+igHash(it.id||it.url||String(it.cap||'').slice(0,120))]&&!H['c:'+igHash(String(it.cap||'').slice(0,120))]})}}catch(e){}const A=[...arguments];A[1]=items;return _mgH.apply(this,A)}}
{const _crH=igCardR;igCardR=function(p){if(rhPHid(p))return null;return _crH.apply(this,arguments)}}
{const _plH=igPool;igPool=function(){const x=_plH.apply(this,arguments);try{const H=rhGet();if(Object.keys(H.p).length&&Array.isArray(IGR)){const P=new Map(igPosts().map(p=>[p.id,p]));const L=IGR.filter(r=>{const p=r&&r.igp&&P.get(r.igp);if(p&&rhPHid(p))return false;try{if(r.src&&H.p[clKey(r.src)])return false}catch(e){}return true});if(L.length!==IGR.length){IGR=L;ALLING=null}}}catch(e){}return x}}
setInterval(()=>{try{if(document.hidden)return;const P=igPosts(),P2=P.filter(p=>!rhPHid(p));if(P2.length!==P.length){igW(IGK.p,P2);IG_POOLSIG='';igPool()}}catch(e){}},30000);
/* 「이 글 숨기기」도 기억 */
document.addEventListener('click',e=>{const hd=e.target.closest&&e.target.closest('#detail [data-igdhide]');if(!hd)return;const p=igPosts().find(x=>x.id===hd.dataset.igdhide);if(p){const o=rhGet();rhHidePost(p,o);rhSave(o)}},true);
/* 레시피 화면 버튼 */
let RH_ARM='';
{const _rdH=renderDetail;renderDetail=function(e){_rdH.apply(this,arguments);try{const r=e&&e.r;const d=$('#detail');if(!d||!r||r.mine||d.querySelector('.rh-del'))return;
    d.insertAdjacentHTML('beforeend',`<div class="btns" style="justify-content:flex-start;margin-top:16px"><button type="button" class="btn2 del rh-del" data-rhdel="${esc(r.id)}">${RH_ARM===r.id?'한 번 더 누르면 지워요':'🗑 이 레시피 지우기'}</button></div>`)}catch(x){}}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rhdel]');if(!b)return;const id=b.dataset.rhdel;const r=findR(id)||ALL().find(x=>x.id===id);if(!r)return;
  if(RH_ARM!==id){RH_ARM=id;b.textContent='한 번 더 누르면 지워요';playSfx('tap');setTimeout(()=>{if(RH_ARM===id){RH_ARM='';if(b.isConnected)b.textContent='🗑 이 레시피 지우기'}},4000);return}
  RH_ARM='';rhRemove(r)});
/* 설정 → 지운 레시피 */
(function(){const sec=$('#setBackup');if(!sec)return;sec.insertAdjacentHTML('beforebegin','<section class="set-sec" id="setRhide" aria-labelledby="setRhT"><h3 id="setRhT">지운 레시피</h3><div id="rhBox"></div></section>');rhPaint()})();
function rhPaint(){const b=$('#rhBox');if(!b)return;const o=rhGet();const n=Object.keys(o.r).length+Object.keys(o.my).length+Object.keys(o.p).filter(k=>/^c:/.test(k)).length;
  b.innerHTML=n?`<p class="t-caption">지운 레시피 · 숨긴 글 ${n}개가 있어요. 되돌리면 내 레시피 · 목록에 다시 나와요(소셜 글은 다음 피드 확인 때 다시 들어와요).</p><div class="set-chips"><button type="button" class="chip" id="rhUndo">모두 되돌리기</button></div>`:'<p class="t-caption">지운 레시피가 없어요. 레시피 화면 아래 「🗑 이 레시피 지우기」로 지울 수 있어요.</p>'}
document.addEventListener('click',e=>{if(!(e.target.closest&&e.target.closest('#rhUndo')))return;const o=rhGet();const have=new Set(MY.map(r=>r.id));const back=Object.values(o.my).filter(r=>r&&!have.has(r.id)).map(r=>{try{return norm(r)}catch(x){return r}}).filter(Boolean);
  MY.unshift(...back);saveMy();try{localStorage.removeItem(RH_K)}catch(x){}playSfx('success');toast('지운 레시피를 모두 되돌렸어요');setTimeout(()=>location.reload(),700)});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#setBtn,[data-go="settings"],.tab-set'))setTimeout(rhPaint,100)});
/* 저장한 소셜 레시피를 원래 「삭제」 버튼으로 지울 때도 원래 글이 다시 안 들어오게 기억해요 */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="del"]');if(!b)return;const id=b.dataset.id;try{if(typeof delArm==='undefined'||delArm!==id)return}catch(x){return}
  const r=MY.find(x=>x.id===id);if(!r||!(isSocR(r)||r.from||/인스타 레시피|유튜브 레시피/.test(r.point||'')))return;const o=rhGet();
  try{const p=igPosts().find(q=>q.saved===id)||(r.src?clFind(r.src):null);if(p){rhHidePost(p,o);igW(IGK.p,igPosts().filter(q=>q.id!==p.id))}else if(r.src)o.p[clKey(r.src)]=1}catch(x){}
  o.my[id]=r;rhSave(o);IG_POOLSIG='';setTimeout(()=>{try{igPool();render()}catch(x){}},100)},true);
