/* 냉털 셰프 — 파티원 상태 뱃지 & BGM 음표
   · 캐릭터 그림은 그대로 두고, 머리 위에 작은 상태 뱃지(요리중·배고픔·귀가중·야식대기·휴식중)를 띄워요.
   · 내 뱃지를 누르면 상태를 고를 수 있어요. 파티 중이면 파티원 모두에게 보여요(파티 문서 status.{uid}).
   · 배경음악이 실제로 재생 중이면 캐릭터 옆 픽셀 음표가 통통 튀고, 꺼지면 멈춰요. */
const STATUS=[['cook','요리중'],['hungry','배고픔'],['home','귀가중'],['night','야식대기'],['rest','휴식중']];
const STL=Object.fromEntries(STATUS);
let stPick=false;
function myStatus(){if(PARTY.id){const me=me_();return (PARTY.status||{})[me]||''}try{return localStorage.getItem('fridge-chef-status')||''}catch(e){return ''}}
function statusOf(u){if(typeof VISIT!=='undefined'&&VISIT&&/^v:\d+$/.test(u)){const V=visitRoom();return V&&STL[V.st]?V.st:''}if(!PARTY.id)return u==='me'?myStatus():'';return (PARTY.status||{})[u]||''}
async function setStatus(k){if(k&&!STL[k])return;
  if(PARTY.id){const me=me_();PARTY.status=PARTY.status||{};PARTY.status[me]=k;try{const be=await backend();await be.setFields(PARTY.id,[[['status',me],k||undefined]])}catch(e){toast('상태를 저장하지 못했어요');playSfx('error')}}
  else{try{k?localStorage.setItem('fridge-chef-status',k):localStorage.removeItem('fridge-chef-status')}catch(e){}}
  stPick=false;playSfx('select');decorateTown()}
function decorateTown(){const me=PARTY.id?me_():'me';
  document.querySelectorAll('#townRows .slot[data-pview]').forEach(s=>{const u=s.dataset.pview;s.querySelectorAll('.st-badge,.bgm-note').forEach(x=>x.remove());
    const k=statusOf(u),mine=u===me;
    if(k||mine){const b=document.createElement('span');b.className='st-badge'+(k?'':' is-empty')+(mine?' is-mine':'');b.dataset.stU=u;b.textContent=k?STL[k]:'+ 상태';
      if(mine){b.setAttribute('role','button');b.tabIndex=0;b.setAttribute('aria-label','내 상태 바꾸기')}s.appendChild(b)}
    const n=document.createElement('span');n.className='bgm-note';n.setAttribute('aria-hidden','true');n.innerHTML=pxi('noteOn');s.appendChild(n)});
  let pk=$('#stPick');if(stPick){if(!pk){pk=document.createElement('div');pk.id='stPick';pk.className='st-pick';const t=$('#townRows');t&&t.after(pk)}
    const cur=myStatus();pk.innerHTML=`<span class="t-caption">내 상태</span>${STATUS.map(([k,n])=>`<button type="button" class="chip" data-st="${k}" aria-pressed="${cur===k}">${n}</button>`).join('')}<button type="button" class="chip" data-st="" aria-pressed="${!cur}">없음</button>`}
  else if(pk)pk.remove()}
document.addEventListener('click',e=>{const b=e.target.closest('.st-badge.is-mine');if(b){e.preventDefault();e.stopPropagation();stPick=!stPick;fxPop(b);decorateTown();return}
  const c=e.target.closest('#stPick [data-st]');if(c)setStatus(c.dataset.st)},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('.st-badge.is-mine')){stPick=!stPick;decorateTown()}});
const _rtS=renderTown;renderTown=function(){_rtS.apply(this,arguments);decorateTown()};
// BGM이 실제로 울리는지 → body.bgm-on
function bgmSync(){document.body.classList.toggle('bgm-on',bgmIsPlaying())}
setInterval(bgmSync,500);
