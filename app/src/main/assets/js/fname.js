/* 냉털 셰프 — 냉장고 이름 바꾸기
   · 혼자 쓸 때: 이 기기에만 저장 (fridge-chef-fname)
   · 파티 중일 때: 파티 문서의 name 을 바꿔서 모든 파티원 화면에 같이 바뀌어요
   · 냉장고 화면 제목, 파티 간판(#townName)을 누르면 그 자리에서 고칠 수 있어요 */
const FNAME_KEY='fridge-chef-fname';
function fridgeLocalName(){try{return (localStorage.getItem(FNAME_KEY)||'').slice(0,20)}catch(e){return ''}}
function fridgeName(){return PARTY.id?(PARTY.name||fridgeLocalName()||'우리 냉장고'):(fridgeLocalName()||'내 냉장고')}
const FT=$('.side>h2');
function renderFname(){if(FT&&!FT.querySelector('input'))FT.innerHTML=`<button type="button" class="fname" aria-label="냉장고 이름 바꾸기">${esc(fridgeName())}<span class="fname-ed" aria-hidden="true">✎</span></button>`;
  const tn=$('#townName');if(tn&&!tn.querySelector('input'))tn.textContent=PARTY.id?fridgeName():(fridgeLocalName()||'우리 냉장고 마을')}
async function setFridgeName(v){v=String(v||'').replace(/\s+/g,' ').trim().slice(0,20);
  if(PARTY.id){if(!v){fxShake(FT);return}PARTY.name=v;saveParty();try{const be=await backend();await be.setFields(PARTY.id,[[['name'],v]]);playSfx('success');toast('파티 냉장고 이름을 바꿨어요')}catch(e){playSfx('error');toast('이름을 저장하지 못했어요. 인터넷 연결을 확인해 주세요')}}
  else{try{v?localStorage.setItem(FNAME_KEY,v):localStorage.removeItem(FNAME_KEY)}catch(e){}playSfx('success');toast(v?'냉장고 이름을 바꿨어요':'기본 이름으로 돌아갔어요')}
  renderFname();if(typeof renderParty==='function')renderParty()}
function editFname(host){if(!host||host.querySelector('input'))return;const cur=PARTY.id?fridgeName():fridgeLocalName();
  host.innerHTML=`<input class="fname-in" type="text" maxlength="20" enterkeyhint="done" aria-label="냉장고 이름" placeholder="${PARTY.id?'우리 냉장고':'내 냉장고'}" value="${esc(cur)}">`;
  const i=host.querySelector('input');i.focus();i.select();let done=false;
  const fin=save=>{if(done)return;done=true;const v=i.value;host.innerHTML='';renderFname();if(save&&v.trim()!==cur)setFridgeName(v)};
  i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();fin(true)}else if(e.key==='Escape')fin(false)});i.addEventListener('blur',()=>fin(true))}
if(FT)FT.addEventListener('click',e=>{if(e.target.closest('.fname'))editFname(FT)});
{const tn=$('#townName');if(tn){tn.setAttribute('role','button');tn.tabIndex=0;tn.title='눌러서 냉장고 이름 바꾸기';tn.addEventListener('click',e=>{if(e.target===tn)editFname(tn)});tn.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===tn)editFname(tn)})}}
// 파티 화면을 다시 그릴 때 이름도 같이
const _rtF=renderTown;renderTown=function(){_rtF.apply(this,arguments);renderFname()};
renderFname();
/* v431 내 이름을 바꾸면, 냉장고 이름이 예전 이름으로 자동으로 만든 「○○네 냉장고」일 때 같이 바꿔요
   (직접 지은 냉장고 이름은 그대로) · 구경 오는 사람에게 보이는 방 이름도 다시 올려요 */
function fnameFollowNick(oldNick){try{const o=String(oldNick||'').trim(),def=o+'네 냉장고',nv=(String(NICK||'').trim()+'네 냉장고').slice(0,20);if(!o||o===NICK)return;
  if(PARTY.id){if(PARTY.name===def)setFridgeName(nv)}else if(fridgeLocalName()===def)setFridgeName(nv);
  setTimeout(()=>{try{typeof publishMyRoom==='function'&&publishMyRoom()}catch(e){}},300)}catch(e){}}
