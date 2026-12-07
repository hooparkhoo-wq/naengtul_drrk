/* ── ① 친구 파티룸 구경 중에는 설정 잠금  ② 방명록 이름 → 「홈 들어가기 / 레시피 추천하기」 ── */

/* ① 설정 잠금: 남의 방을 보는 동안 꾸미기·배경·프롬프트·고양이·BGM·캐릭터 설정을 가려요 (실수로 바뀌지 않게) */
function setLockPaint(){const p=$('#pSet');if(!p)return;
  if(!$('#setLock'))p.insertAdjacentHTML('afterbegin',`<div class="set-lock" id="setLock"><p><b>🔒 내 파티룸에서만 꾸미기·설정이 가능해요</b></p>
    <p class="t-caption">지금은 친구 파티룸을 구경하는 중이라 방 꾸미기, 배경 이미지, ChatGPT 방꾸미기 프롬프트, 고양이, 홈피 BGM 같은 설정을 바꿀 수 없어요.</p>
    <button type="button" class="chip" data-setback>← 내 파티룸으로 돌아가기</button></div>`);
  p.classList.toggle('is-locked',!!VISIT)}
$('#pSet').addEventListener('click',e=>{if(e.target.closest('#setLock [data-setback]')){playSfx('select');goRoom('').then(()=>setSub('set'))}});
{const _rt=renderTown;renderTown=function(){const r=_rt.apply(this,arguments);setLockPaint();return r}}
{const _ss=setSub;setSub=function(){const r=_ss.apply(this,arguments);setLockPaint();return r}}

/* ② 방명록 작성자 이름 → 작은 팝오버 */
gbWho=function(g){const n=String(g.name||'익명').slice(0,10);
  return `<button type="button" class="gb-who" data-gbwho="${esc(n)}" data-gbfrom="${esc(/^[A-Z0-9-]{3,16}$/.test(g.from||'')?g.from:'')}" aria-haspopup="true" title="${esc(n)}님 메뉴">${esc(n)}<span aria-hidden="true"> ›</span></button>`};
function gbPopClose(){document.querySelectorAll('.gb-pop').forEach(p=>p.remove())}
function gbRecCands(){const L=(typeof lastRec!=='undefined'&&lastRec.length?lastRec.map(e=>e.r):ALL()).map(r=>r.name);return [...new Set(L)].slice(0,6)}
function gbPopHTML(n,code){const here=VISIT||myCode(),mine=code&&code===myCode();
  const home=code&&code!==here?`<button type="button" class="chip gp-home" data-gphome="${esc(code)}">🏠 ${esc(mine?'내':n)} 홈 들어가기</button>`
    :code&&code===here?`<button type="button" class="chip" disabled>🏠 지금 ${esc(n)} 홈이에요</button>`:`<button type="button" class="chip" disabled title="접속코드가 없어요">🏠 홈 주소가 없어요</button>`;
  return `<div class="gb-pop" role="dialog" aria-label="${esc(n)}님에게"><p class="gp-h"><b>${esc(n)}</b>${code?`<span class="t-caption">${esc(code)}</span>`:''}</p>
    <div class="gp-acts">${home}<button type="button" class="chip gp-rec" data-gprec>🍳 레시피 추천하기</button></div>
    <form class="gp-form" hidden data-gpname="${esc(n)}" data-gpcode="${esc(code||'')}"><p class="t-caption">추천할 메뉴를 골라요 (지금 냉장고 재료 추천)</p>
      <div class="gp-menus">${gbRecCands().map((m,i)=>`<button type="button" class="chip" data-gpm="${esc(m)}" aria-pressed="${i===0}">${esc(m)}</button>`).join('')}</div>
      <input type="text" class="gp-own" maxlength="20" placeholder="직접 적기 (예: 김치볶음밥)" aria-label="추천 메뉴 직접 적기">
      <input type="text" class="gp-msg" maxlength="24" placeholder="한마디 (선택 · 예: 진짜 쉬워요!)" aria-label="추천 한마디">
      <div class="gp-b"><button type="submit" class="chat-send">추천 보내기</button><button type="button" class="btn--text" data-gpx>닫기</button></div></form></div>`}
async function gbSend(code,text){const name=(($('#gbName')&&$('#gbName').value.trim())||NICK||'익명').slice(0,10);const cur=VISIT||myCode();
  const be=await roomBE().catch(()=>null);
  const to=code||cur;if(be&&(code||gbServer())){await be.addGuest(to,name,text,myCode());if(to===myCode()&&typeof publishMyRoom==='function')publishMyRoom();return to}
  // 서버 없이: 지금 보고 있는 방명록(이 폰)에만 남겨요
  const L=lsJ(gbKey(),[]);L.unshift({id:Date.now().toString(36),name,text,ts:Date.now()});ls(gbKey(),JSON.stringify(L.slice(0,100)));renderGuest();renderRecent();return cur}
document.addEventListener('click',async e=>{
  const w=e.target.closest('#gbList [data-gbwho]');
  if(w){e.stopPropagation();const open=w.closest('.gb').querySelector('.gb-pop');gbPopClose();if(open)return;playSfx('select');fxPop(w);
    w.closest('.gb-h').insertAdjacentHTML('afterend',gbPopHTML(w.dataset.gbwho,w.dataset.gbfrom));return}
  const pop=e.target.closest('.gb-pop');if(!pop){if(!e.target.closest('.gb-who'))gbPopClose();return}
  const h=e.target.closest('[data-gphome]');if(h){const c=h.dataset.gphome;playSfx('select');gbPopClose();await goRoom(c===myCode()?'':c);setSub('home');const m=$('#mhMain');m&&m.scrollIntoView({block:'start'});return}
  if(e.target.closest('[data-gprec]')){const f=pop.querySelector('.gp-form');f.hidden=!f.hidden;playSfx('tap');if(!f.hidden)f.querySelector('.gp-msg').focus({preventScroll:true});return}
  const m=e.target.closest('[data-gpm]');if(m){pop.querySelectorAll('[data-gpm]').forEach(b=>b.setAttribute('aria-pressed',String(b===m)));pop.querySelector('.gp-own').value='';playSfx('select');return}
  if(e.target.closest('[data-gpx]')){gbPopClose();return}},true);
document.addEventListener('input',e=>{const o=e.target.closest('.gb-pop .gp-own');if(o&&o.value.trim())o.closest('.gb-pop').querySelectorAll('[data-gpm]').forEach(b=>b.setAttribute('aria-pressed','false'))});
document.addEventListener('submit',async e=>{const f=e.target.closest('.gb-pop .gp-form');if(!f)return;e.preventDefault();
  const own=f.querySelector('.gp-own').value.replace(/\s+/g,' ').trim(),pick=(f.querySelector('[data-gpm][aria-pressed="true"]')||{dataset:{}}).dataset.gpm||'';const menu=(own||pick).replace(/[·:]/g,' ').trim().slice(0,20);
  if(!menu){fxShake(f.querySelector('.gp-own'));playSfx('error');return}
  const msg=f.querySelector('.gp-msg').value.replace(/\s+/g,' ').trim(),code=f.dataset.gpcode,name=f.dataset.gpname;
  const text=((code?'':`@${name} `)+`🍳추천: ${menu}`+(msg?` · ${msg}`:'')).slice(0,60);const b=f.querySelector('.chat-send');btnLoading(b,true);
  try{const to=await gbSend(code||'',text);btnLoading(b,false);playSfx('success');const pop=f.closest('.gb-pop');pop.classList.add('gp-sent');
    pop.innerHTML=`<p class="gp-done">✓ ${esc(name)}님${to===code&&code!==(VISIT||myCode())?'의 방명록':'께'} 「${esc(menu)}」 추천을 남겼어요!</p>`;fxPop(pop);setTimeout(gbPopClose,1600)}
  catch(x){btnLoading(b,false);playSfx('error');toast('보내지 못했어요. 인터넷 연결을 확인해 주세요')}});

/* 추천받은 방명록: 「레시피 보기」로 바로 메뉴추천 검색 */
function gbRecDecorate(){document.querySelectorAll('#gbList .gb-t').forEach(t=>{if(t.querySelector('.gb-recgo'))return;const m=t.textContent.match(/🍳추천:\s*([^·]+)/);if(!m)return;
  t.insertAdjacentHTML('beforeend',` <button type="button" class="chip gb-recgo" data-gbrec="${esc(m[1].trim())}">레시피 보기</button>`)})}
{const _rg=renderGuest;renderGuest=function(){const r=_rg.apply(this,arguments);gbRecDecorate();return r}}
document.addEventListener('click',e=>{const b=e.target.closest('#gbList [data-gbrec]');if(!b)return;playSfx('select');go('recipe');const i=$('#rq');if(i){i.value=b.dataset.gbrec;onRQ()}setTimeout(()=>{const s=$('#srch');s&&s.scrollIntoView({block:'start'})},80)});
setLockPaint();
