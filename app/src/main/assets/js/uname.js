/* ── v222 이용자가 직접 정한 레시피 이름은 앱이 절대 바꾸지 않아요 ──
   · 레시피 제목(✎)으로 바꾼 이름, 「내 레시피 추가 · 수정」에서 적은 이름을 기억해요(fridge-chef-uname).
   · 자동 이름 고치기(썸네일 · 캡션 · 합치기 · 다듬기 …)가 어떤 길로 이름을 바꿔도, 기억한 이름으로 바로 되돌려요.
   · 소셜 목록 레시피도 직접 바꾼 이름이 늘 이겨요. */
const UN_K='fridge-chef-uname';const unMap=()=>igJ(UN_K,{})||{};
function unSet(id,name){if(!id||!name)return;const M=unMap();M[id]=String(name).slice(0,40);try{localStorage.setItem(UN_K,JSON.stringify(M))}catch(e){}}
/* 처음 한 번: 이미 직접 바꾼 표시(uname)가 있는 것 · 내가 만든 레시피(mine)는 지금 이름을 기억 */
(function(){try{const M=unMap();let c=0;for(const r of MY){if(r&&(r.uname||(r.mine&&!r.src&&!r.from))&&!M[r.id]){M[r.id]=r.name;c++}}const R=igJ('fridge-chef-rename',{})||{};for(const [id,n] of Object.entries(R))if(!M[id]){M[id]=n;c++}if(c)localStorage.setItem(UN_K,JSON.stringify(M))}catch(e){}})();
/* 기억한 이름 지키기 */
function unGuard(){try{const M=unMap();if(!Object.keys(M).length)return 0;let c=0;for(let i=0;i<MY.length;i++){const r=MY[i];const n=r&&M[r.id];if(n&&r.name!==n){MY[i]={...r,name:n,uname:true};c++}}
  if(c){saveMy();ALLING=null;try{render();if(TAB==='insta')igRender()}catch(e){}}return c}catch(e){return 0}}
{const _rgU=igRecipe;igRecipe=function(p){const o=_rgU.apply(this,arguments);try{const n=o&&o.r&&unMap()[o.r.id];if(n&&o.r.name!==n)return {...o,r:{...o.r,name:n,uname:true}}}catch(e){}return o}}
{const _rU=render;render=function(){unGuard();return _rU.apply(this,arguments)}}
setInterval(unGuard,3000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(unGuard,300)});
/* 기억하기: 제목(✎)으로 바꿀 때 */
{const _rnU=igrnEdit;igrnEdit=function(r){const before=r&&r.name;const out=_rnU.apply(this,arguments);try{const m=MY.find(x=>x.id===r.id);const nm=m?m.name:(igJ('fridge-chef-rename',{})||{})[r.id];if(nm&&nm!==before)unSet(r.id,nm)}catch(e){}return out}}
/* 기억하기: 「내 레시피 추가 · 수정」 저장할 때(적은 이름 그대로) */
let UN_FORM='';document.addEventListener('input',e=>{if(e.target&&e.target.id==='f-name')UN_FORM=e.target.value},true);
{const _cfU=closeForm;closeForm=function(){try{const v=($('#f-name')&&$('#f-name').value)||UN_FORM;const id=st.sel;const r=MY.find(x=>x.id===id);if(r&&v&&r.name.replace(/\s+/g,'')===String(v).trim().replace(/\s+/g,'').slice(0,40)){unSet(r.id,r.name);MY[MY.indexOf(r)]={...r,uname:true};saveMy()}}catch(e){}UN_FORM='';return _cfU.apply(this,arguments)}}
setTimeout(unGuard,1000);
/* ── v223 레시피 화면 위쪽(📅 식단에 넣기 옆)에 「💗 위시에 담기」 · 「🗑 지우기」 ──
   위시: 미니홈피 「위시」 목록에 이 레시피를 담아요(파티 중이면 파티원도 봐요). 이미 담겼으면 「위시에 담김」.
   지우기: 두 번 눌러 확인 · 내가 만든 레시피 · 저장한 소셜 · 기본 레시피 모두 · 설정 → 지운 레시피에서 되돌릴 수 있어요. */
const wsHas=r=>{try{const me=PARTY.id?me_():'me';return wishOf(me).some(w=>w.r===r.id&&!w.d)}catch(e){return false}};
let RT_ARM='';
{const _rdW=renderDetail;renderDetail=function(e){_rdW.apply(this,arguments);try{const r=e&&e.r;const d=$('#detail');if(!d||!r||d.querySelector('.rt-acts'))return;const pb=d.querySelector('.planbtn');if(!pb)return;
    const on=wsHas(r);pb.insertAdjacentHTML('afterend',`<span class="rt-acts" style="display:inline-flex;gap:8px;flex-wrap:wrap;margin-left:8px"><button type="button" class="planbtn rt-wish" data-rtwish="${esc(r.id)}" aria-pressed="${on}">${on?'💗 위시에 담김':'🤍 위시에 담기'}</button><button type="button" class="planbtn rt-del" data-rtdel="${esc(r.id)}">${RT_ARM===r.id?'한 번 더 누르면 지워요':'🗑 지우기'}</button></span>`)}catch(x){}}}
document.addEventListener('click',async e=>{const w=e.target.closest&&e.target.closest('[data-rtwish]');const dl=e.target.closest&&e.target.closest('[data-rtdel]');if(!w&&!dl)return;e.stopPropagation();
  if(w){const r=findR(w.dataset.rtwish)||ALL().find(x=>x.id===w.dataset.rtwish);if(!r)return;if(wsHas(r)){toast('이미 위시에 담겨 있어요 · 미니홈피 「위시」에서 볼 수 있어요');return}
    try{const ok=await wishAdd(r.name,r.id);if(ok!==false){playSfx('success');toast(`'${String(r.name).slice(0,20)}'을(를) 위시에 담았어요 · 미니홈피 「위시」에서 볼 수 있어요`);w.textContent='💗 위시에 담김';w.setAttribute('aria-pressed','true')}}catch(x){toast('위시에 담지 못했어요')}return}
  const id=dl.dataset.rtdel;const r=findR(id)||ALL().find(x=>x.id===id);if(!r)return;
  if(RT_ARM!==id){RT_ARM=id;dl.textContent='한 번 더 누르면 지워요';playSfx('tap');setTimeout(()=>{if(RT_ARM===id){RT_ARM='';if(dl.isConnected)dl.textContent='🗑 지우기'}},4000);return}
  RT_ARM='';try{const M=unMap();if(M[id]){delete M[id];localStorage.setItem(UN_K,JSON.stringify(M))}}catch(x){}rhRemove(r)},true);
