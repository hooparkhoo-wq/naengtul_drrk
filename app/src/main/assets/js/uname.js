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
