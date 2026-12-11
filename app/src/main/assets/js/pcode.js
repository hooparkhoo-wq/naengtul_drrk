/* ── v205 파티 초대 코드 (6자리) ──
   초대 링크 대신 짧은 코드(예: NT-4K7Q2P)로도 파티에 들어올 수 있어요.
   · 파티원이 파티 화면을 열면 이 파티의 초대 코드를 하나 만들어 보여 줘요(14일 동안 쓸 수 있고, 지나면 새로 만들어요).
   · 참여 칸에는 초대 링크 · 초대 코드 어느 쪽을 넣어도 돼요. 링크가 깨져 붙어도(줄바꿈 · 보이지 않는 글자 · %3D) 읽어요.
   · 파티룸 접속코드(NAENG-…)를 넣으면 '그건 미니홈피 구경 코드'라고 알려 줘요.
   · 못 들어가면 이유를 보여 주고, 입력한 글은 지우지 않아요. */
const PC_K='fridge-chef-pcode',PC_A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const pcNorm=t=>{const s=String(t||'').toUpperCase().replace(/[\s​-‍﻿]/g,'').replace(/^NT-?/,'');return /^[A-Z0-9]{6}$/.test(s)?s:''};
const pcNew=()=>{const a=new Uint32Array(6);crypto.getRandomValues(a);return [...a].map(x=>PC_A[x%PC_A.length]).join('')};
let PC_BUSY=null;
async function pcMine(){if(!PARTY.id)return '';const o=lsJ(PC_K,null);if(o&&o.pid===PARTY.id&&o.exp>Date.now()+864e5)return o.code;if(PC_BUSY)return PC_BUSY;
  PC_BUSY=(async()=>{try{const be=await backend();if(!be.pcodePut)return '';for(let i=0;i<5;i++){const c=pcNew();let ex=null;try{ex=await be.pcodeGet(c)}catch(e){}if(ex&&ex.pid!==PARTY.id)continue;await be.pcodePut(c,PARTY.id);
      try{localStorage.setItem(PC_K,JSON.stringify({pid:PARTY.id,code:c,exp:Date.now()+14*864e5}))}catch(e){}return c}}catch(e){PC_ERR=String(e&&(e.code||e.message)||'');}return ''})();
  const c=await PC_BUSY;PC_BUSY=null;return c}
let PC_ERR='',PC_SHOW='';
/* 파티 화면에 초대 코드 줄 */
{const _rpP=renderParty;renderParty=function(){_rpP.apply(this,arguments);try{const b=$('#party');if(!b||b.hidden||!PARTY.id)return;const row=b.querySelector('[data-pshare]');if(!row||b.querySelector('.pc-row'))return;
    const o=lsJ(PC_K,null),code=o&&o.pid===PARTY.id&&o.exp>Date.now()+864e5?o.code:'';
    row.closest('.row').insertAdjacentHTML('afterend',`<div class="pc-row" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="small">초대 코드</span><b style="font-size:20px;letter-spacing:2px">${code?'NT-'+code:(PC_ERR?'<span class="small">코드를 만들지 못했어요 · 링크로 초대해 주세요</span>':'<span class="spin"></span>')}</b>${code?'<button type="button" class="ghost" data-pccopy="1">코드 복사</button>':''}</div>`);
    if(!code&&!PC_ERR&&!PC_BUSY)pcMine().then(c=>{if(c||PC_ERR){const r=b.querySelector('.pc-row');r&&r.remove();renderParty()}})}catch(e){}}}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-pccopy]');if(!t)return;const c=await pcMine();if(!c)return;const ok=await copyText('NT-'+c);if(ok){playSfx('copy');toast('초대 코드를 복사했어요: NT-'+c)}});
/* 참여 칸: 링크 · 코드 · 잘못 넣은 접속코드 */
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-pjoincode]');if(!t)return;const inp=$('#pcode');const v=inp?inp.value:'';
  if(pidFrom(v))return;/* 링크는 원래대로 */e.stopPropagation();e.preventDefault();
  const keep=()=>{const i=$('#pcode');if(i)i.value=v};
  if(/NAENG|^[A-Z]{3,6}-[A-Z0-9]{3,8}$/i.test(v.trim())&&!/^NT-?/i.test(v.trim())){partyMsg('그건 파티룸(미니홈피) 구경용 접속코드예요. 파티에 들어가려면 상대방 「함께 쓰기」 화면의 <b>초대 코드(NT-로 시작)</b>나 초대 링크를 받아 주세요.');keep();return}
  const c=pcNorm(v);if(!c){partyMsg(v.trim()?'초대 링크나 초대 코드(NT-로 시작하는 6자리)를 확인해 주세요.':'받은 초대 링크나 초대 코드를 붙여 넣어 주세요.');keep();return}
  partyMsg('<span class="spin"></span>초대 코드를 확인하는 중…');keep();
  try{const be=await backend();const d=be.pcodeGet?await be.pcodeGet(c):null;if(!d||!d.pid){partyMsg(`초대 코드 NT-${esc(c)} 를 찾지 못했어요. 글자를 다시 확인해 주세요.`);keep();return}
    if(d.exp&&d.exp<Date.now()){partyMsg('기간이 지난 초대 코드예요(14일). 상대방에게 새 코드를 받아 주세요.');keep();return}
    if(d.pid===PARTY.id){partyMsg('이미 이 파티에 들어와 있어요.');return}
    joinPid=d.pid;pmsg='';renderParty()}
  catch(x){const k=String(x&&(x.code||x.message)||'');partyMsg(/permission/.test(k)?'초대 코드 기능이 아직 공유 서버에 켜지지 않았어요(규칙 업데이트 필요). 지금은 초대 링크로 들어와 주세요.':`초대 코드를 확인하지 못했어요 (${esc(k.slice(0,40))}). 인터넷 연결을 확인해 주세요.`);keep()}},true);
/* 카카오톡 초대 글에 코드도 같이 */
{const _siP=shareInvite;shareInvite=async function(){let c='';try{c=await Promise.race([pcMine(),new Promise(ok=>setTimeout(()=>ok(''),2500))])}catch(e){}
  if(!c)return _siP.apply(this,arguments);const url=inviteUrl();const text=`냉털 셰프 '${PARTY.name}' 파티에 초대해요! 같이 냉장고랑 식단을 관리해요 👉 ${url}\n(링크가 안 열리면 「함께 쓰기」 참여 칸에 초대 코드 NT-${c} 를 넣어 주세요)`;
  try{if(window.FridgeBridge&&FridgeBridge.share){FridgeBridge.share(text);return}}catch(e){}if(navigator.share){try{await navigator.share({title:'냉털 셰프 파티 초대',text});return}catch(e){if(e&&e.name==='AbortError')return}}copyInvite()}}
/* 참여 칸 안내 문구 */
{const _rpH=renderParty;renderParty=function(){_rpH.apply(this,arguments);try{const i=$('#pcode');if(i)i.placeholder='초대 링크 또는 초대 코드(NT-…)'}catch(e){}}}
