/* ── v252 내 파티 되찾기 ──
   파티 연결이 끊겨 '혼자 쓰기'로 돌아가도(폰의 익명 아이디가 바뀌었거나 연결 오류), 예전 파티를 잃지 않게 해요.
   ① 파티에 있을 때마다 'fridge-chef-party-hist'에 파티 id · 이름을 기록해요.
   ② 파티가 없는데, 스스로 「나가기」를 누른 게 아니면 → 가장 최근 파티로 자동으로 한 번 다시 들어가요(내 냉장고 재료는 합쳐요).
      기록이 없던 예전 폰도 폰 안의 스티커 저장 칸 이름(fridge-chef-stk:<파티 id>) · 코인 기록에서 파티 id를 찾아요.
   ③ 파티 칸(혼자 쓰기 화면)에 「예전 파티로 돌아가기」 버튼도 둬요. */
const PH_K='fridge-chef-party-hist',PH_LEFT='fridge-chef-party-left';
const phList=()=>{try{const L=JSON.parse(localStorage.getItem(PH_K)||'[]');return Array.isArray(L)?L.filter(x=>x&&/^[A-Za-z0-9]{16,40}$/.test(x.id)):[]}catch(e){return []}};
function phSave(L){try{localStorage.setItem(PH_K,JSON.stringify(L.slice(0,5)))}catch(e){}}
function phNote(){try{if(!PARTY.id)return;const L=phList().filter(x=>x.id!==PARTY.id);L.unshift({id:PARTY.id,name:String(PARTY.name||'').slice(0,30),ts:Date.now()});phSave(L);localStorage.removeItem(PH_LEFT)}catch(e){}}
function phFind(){const L=phList();if(L.length)return L[0];const ids=new Map();
  try{for(const k of Object.keys(localStorage)){const m=k.match(/^fridge-chef-(?:stk|stksync|stkdel|stkmig|stkcat|catstage)[:_-]([A-Za-z0-9]{16,40})$/);if(m)ids.set(m[1],(ids.get(m[1])||0)+1)}}catch(e){}
  try{if(typeof CO==='object'&&CO.cc)for(const k of Object.keys(CO.cc))if(/^[A-Za-z0-9]{16,40}$/.test(k))ids.set(k,(ids.get(k)||0)+1)}catch(e){}
  const best=[...ids.entries()].sort((a,b)=>b[1]-a[1])[0];return best?{id:best[0],name:''}:null}
/* 스스로 나가면 기억해서 자동으로 다시 들어가지 않아요 */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pleave]');if(t&&typeof leaveArm!=='undefined'&&leaveArm){try{localStorage.setItem(PH_LEFT,'1')}catch(x){}}},true);
{const _sp=stopParty;stopParty=function(){const id=PARTY.id;if(id){const L=phList().filter(x=>x.id!==id);L.unshift({id,name:String(PARTY.name||'').slice(0,30),ts:Date.now()});phSave(L)}return _sp.apply(this,arguments)}}
{const _rpP=renderParty;renderParty=function(){const r=_rpP.apply(this,arguments);try{phNote();const b=$('#party');b&&b.querySelectorAll(':scope>h3').forEach(h=>{if(h.textContent.trim()==='함께 쓰기')h.style.display='none'});if(!b||PARTY.id||typeof VISIT!=='undefined'&&VISIT)return r;const p=phFind();if(!p||b.querySelector('.ph-back'))return r;
    b.insertAdjacentHTML('afterbegin',`<div class="ph-back"><button type="button" class="btn btn--primary" data-phback="${esc(p.id)}">예전 파티로 돌아가기${p.name?` · ${esc(p.name)}`:''}</button></div>`)}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-phback]');if(!b)return;e.preventDefault();e.stopPropagation();try{localStorage.removeItem(PH_LEFT)}catch(x){}try{playSfx('select')}catch(x){}joinParty(b.dataset.phback,true)},true);
/* 자동으로 한 번 되찾기 */
setTimeout(()=>{try{if(PARTY.id){phNote();return}if(localStorage.getItem(PH_LEFT))return;if(typeof PCFG!=='undefined'&&!PCFG)return;const p=phFind();if(!p)return;
  const tk='fridge-chef-party-auto:'+p.id;if(sessionStorage.getItem(tk))return;sessionStorage.setItem(tk,'1');joinParty(p.id,true).then(()=>{if(PARTY.id)toast('예전 파티로 다시 들어왔어요')}).catch(()=>{})}catch(e){}},2500);
(function(){const st=document.createElement('style');st.textContent=`.ph-back{margin:0 0 12px}.ph-back .btn{width:100%}`;document.head.appendChild(st)})();
