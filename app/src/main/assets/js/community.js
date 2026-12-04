/* 냉털 셰프 — 식단 일정 탭 (파티 커뮤니티)
   · 마을: 파티원 도트 캐릭터 + 상점에서 산 꾸미기 소품
   · 같이 식단: 7일 식단표(끼니별) + 날짜별 이야기(댓글)
   · 사진: 요리·냉털 인증 사진 피드 + 사진별 댓글
   · 채팅: 실시간 파티 채팅(사진 보내기 포함)
   Firestore: parties/{pid}/msgs · parties/{pid}/posts · parties/{pid}/posts/{id}/comments */

let pSub='plan',CHAT=[],POSTS=[],chatUn=null,postUn=null,dayOpen='',openPost='',cmtUn=null,CMTS=[],postImg='';
const me_=()=>BE&&BE.uid;
const avaOf=u=>u===me_()?MYAVA:(PARTY.avatars||{})[u];
const tm=ts=>{const d=new Date(ts||Date.now());return `${d.getMonth()+1}.${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
const safeImg=v=>typeof v==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
const noParty='<p class="chat-empty">파티를 만들거나 초대를 받으면<br>파티원끼리 함께 쓸 수 있어요. 아래에서 시작해 보세요.</p>';

// ── 마을 ──
function renderTown(){const me=me_();$('#townName').textContent=PARTY.id?(PARTY.name||'우리 냉장고'):'우리 냉장고 마을';
  const people=PARTY.id?Object.entries(PARTY.names||{}).map(([u,n])=>({u,n:String(n).slice(0,10),a:avaOf(u)})):[{u:'me',n:NICK||'나',a:MYAVA}];
  const slots=[...people.map(p=>`<button type="button" class="slot${pview===p.u?' on':''}" data-pview="${esc(p.u)}" aria-label="${esc(p.n)} 코디 보기">${AVATAR.svg(p.a,120,p.n)}<span class="name">${esc(p.n)}</span></button>`),
    `<button type="button" class="slot" data-invite="1" aria-label="파티원 초대하기"><span class="ghostp"></span><span class="name">+ 초대</span></button>`];
  while(slots.length%3)slots.push('<span class="slot" aria-hidden="true"><span class="ghostp"></span></span>');
  let h='';for(let i=0;i<slots.length;i+=3)h+=`<div class="ground">${slots.slice(i,i+3).join('')}</div>`;
  const dec=(CO.decor||[]);if(dec.length)h+=`<div class="ground deco">${dec.map(k=>`<span class="dslot" title="${esc((DECOR.find(d=>d[0]===k)||[,''])[1])}">${pxi(k)}</span>`).join('')}</div>`;
  $('#townRows').innerHTML=h}
$('#townRows').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.invite){if(PARTY.id)shareInvite();else{partyUI='open';renderParty();$('#party').scrollIntoView({block:'nearest'})}return}
  if(b.dataset.pview&&PARTY.id){pview=pview===b.dataset.pview?'':b.dataset.pview;renderParty();if(pview)$('#party').scrollIntoView({block:'nearest'})}});

// ── 하위 탭 ──
function setSub(k){pSub=k;document.querySelectorAll('#pSub [data-sub]').forEach(b=>b.setAttribute('aria-selected',b.dataset.sub===k));
  $('#pPlan').hidden=k!=='plan';$('#pPhoto').hidden=k!=='photo';$('#pChat').hidden=k!=='chat';
  if(k==='chat'){seeChat();renderChat()}if(k==='photo')renderFeed();if(k==='plan')render()}
$('#pSub').addEventListener('click',e=>{const b=e.target.closest('[data-sub]');if(b)setSub(b.dataset.sub)});

// ── 같이 식단: 날짜별 이야기 ──
const notesOf=k=>POSTS.filter(p=>p.kind==='note'&&p.day===k).sort((a,b)=>a.ts-b.ts);
function decoratePlan(){document.querySelectorAll('#plan .day').forEach((el,i)=>{const k=ymd(days7()[i]);if(!k||el.querySelector('.dtalk'))return;
  const n=notesOf(k).length;const ph=POSTS.filter(p=>p.kind==='photo'&&p.day===k).length;
  el.insertAdjacentHTML('beforeend',`<button type="button" class="dtalk${dayOpen===k?' on':''}" data-daytalk="${k}" aria-label="${k} 이야기">${pxi('chat')}${n}${ph?` · ${pxi('photo')}${ph}`:''}</button>`)})}
function renderDayTalk(){const box=$('#dayTalk');if(!dayOpen){box.hidden=true;return}box.hidden=false;const d=new Date(dayOpen+'T00:00:00');
  const L=notesOf(dayOpen),ph=POSTS.filter(p=>p.kind==='photo'&&p.day===dayOpen);
  box.innerHTML=`<div class="chat-h"><b>${d.getMonth()+1}.${d.getDate()} ${WD[d.getDay()]} 식단 이야기</b><button type="button" class="xbtn" data-dayclose="1" aria-label="닫기">✕</button></div>
    ${!PARTY.id?noParty:`${ph.length?`<div class="dphotos">${ph.map(p=>safeImg(p.img)?`<img src="${p.img}" alt="${esc(p.name||'')}님 인증 사진">`:'').join('')}</div>`:''}
    <div class="chat-list short">${L.length?L.map(msgHtml).join(''):'<p class="chat-empty">이 날 메뉴에 대해 한마디 남겨 보세요. (예: 저녁은 내가 할게!)</p>'}</div>
    <form class="chat-in" data-dayform="${dayOpen}"><input type="text" maxlength="200" placeholder="이 날 식단에 한마디" aria-label="식단 이야기"><button type="submit" class="chat-send">남기기</button></form>`}`;
  const l=box.querySelector('.chat-list');if(l)l.scrollTop=l.scrollHeight}
$('#pPlan').addEventListener('click',e=>{const t=e.target.closest('[data-daytalk]');if(t){dayOpen=dayOpen===t.dataset.daytalk?'':t.dataset.daytalk;render();renderDayTalk();if(dayOpen)$('#dayTalk').scrollIntoView({block:'nearest'});return}
  if(e.target.closest('[data-dayclose]')){dayOpen='';render();renderDayTalk();return}
  if(e.target.closest('[data-open]'))setTimeout(()=>go('recipe',true),0)});
$('#pPlan').addEventListener('submit',async e=>{const f=e.target.closest('[data-dayform]');if(!f)return;e.preventDefault();const i=f.querySelector('input');const t=i.value.trim();if(!t||!PARTY.id||!BE)return;i.value='';
  try{await BE.addPost(PARTY.id,{kind:'note',day:f.dataset.dayform,text:t})}catch(x){i.value=t;toast('남기지 못했어요')}});
const _rCom=render;render=function(){_rCom.apply(this,arguments);try{decoratePlan()}catch(e){}};

// ── 사진 피드 ──
function shrinkTo(file,M,q){return new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=()=>no(new Error('read'));fr.onload=()=>{const im=new Image();im.onerror=()=>no(new Error('img'));im.onload=()=>{const k=Math.min(1,M/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',q))};im.src=fr.result};fr.readAsDataURL(file)})}
async function smallPhoto(f){let d=await shrinkTo(f,720,.72);if(d.length>330000)d=await shrinkTo(f,520,.6);if(d.length>330000)throw new Error('big');return d}
function renderFeed(){$('#postForm').hidden=!PARTY.id;
  $('#postDay').innerHTML=`<option value="">날짜 없이</option>`+days7().map((d,i)=>`<option value="${ymd(d)}">${i===0?'오늘':i===1?'내일':WD[d.getDay()]} ${d.getMonth()+1}.${d.getDate()}</option>`).join('');
  const L=POSTS.filter(p=>p.kind==='photo');const me=me_();
  $('#feed').innerHTML=!PARTY.id?noParty:L.length?L.map(p=>{const dd=p.day?new Date(p.day+'T00:00:00'):null;return `<article class="post pxbox">
    <div class="post-h">${AVATAR.svg(avaOf(p.uid),44,p.name||'')}<div><b>${esc(String(p.name||'').slice(0,12))}</b><span class="small">${tm(p.ts)}${dd?` · ${dd.getMonth()+1}.${dd.getDate()} 식단`:''}</span></div>${p.uid===me?`<button type="button" class="xbtn" data-delpost="${p.id}" aria-label="내 사진 지우기">✕</button>`:''}</div>
    ${safeImg(p.img)?`<img class="post-img" src="${p.img}" alt="${esc(p.text||'인증 사진')}" loading="lazy">`:''}${p.text?`<p class="post-t">${esc(p.text)}</p>`:''}
    <button type="button" class="ghost cbtn" data-cmts="${p.id}">${pxi('chat')} 댓글 ${openPost===p.id?'접기':'보기'}</button>
    ${openPost===p.id?`<div class="cmts"><div class="chat-list short">${CMTS.length?CMTS.map(msgHtml).join(''):'<p class="chat-empty">첫 댓글을 남겨 보세요!</p>'}</div><form class="chat-in" data-cmtform="${p.id}"><input type="text" maxlength="200" placeholder="댓글 달기" aria-label="댓글"><button type="submit" class="chat-send">달기</button></form></div>`:''}</article>`}).join(''):'<p class="chat-empty">아직 사진이 없어요. 오늘 만든 요리를 자랑해 보세요!</p>'}
$('#postPick').onclick=()=>$('#postPh').click();
$('#postPh').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  try{postImg=await smallPhoto(f);$('#postPrev').hidden=false;$('#postPrev').innerHTML=`<img src="${postImg}" alt="올릴 사진 미리보기">`;$('#postPickT').textContent='다른 사진 고르기'}catch(x){toast('사진을 읽지 못했어요')}});
$('#postForm').addEventListener('submit',async e=>{e.preventDefault();if(!PARTY.id||!BE)return;if(!postImg){toast('사진을 먼저 골라 주세요');return}
  const t=$('#postTx').value.trim(),day=$('#postDay').value;
  try{await BE.addPost(PARTY.id,{kind:'photo',day,text:t,img:postImg});postImg='';$('#postTx').value='';$('#postPrev').hidden=true;$('#postPrev').innerHTML='';$('#postPickT').textContent='인증 사진 고르기';award('photo');toast('사진을 올렸어요')}
  catch(x){toast('사진을 올리지 못했어요')}});
$('#feed').addEventListener('click',async e=>{const c=e.target.closest('[data-cmts]'),d=e.target.closest('[data-delpost]');
  if(c){const id=c.dataset.cmts;if(cmtUn){cmtUn();cmtUn=null}CMTS=[];openPost=openPost===id?'':id;
    if(openPost&&BE&&BE.watchComments)cmtUn=BE.watchComments(PARTY.id,openPost,L=>{CMTS=L;renderFeed()},()=>{});renderFeed();return}
  if(d){if(d.dataset.arm!=='1'){d.dataset.arm='1';d.textContent='지울까요?';setTimeout(()=>{if(d.isConnected){d.dataset.arm='';d.textContent='✕'}},3000);return}
    try{await BE.delPost(PARTY.id,d.dataset.delpost)}catch(x){toast('지우지 못했어요')}}});
$('#feed').addEventListener('submit',async e=>{const f=e.target.closest('[data-cmtform]');if(!f)return;e.preventDefault();const i=f.querySelector('input');const t=i.value.trim();if(!t||!BE)return;i.value='';
  try{await BE.addComment(PARTY.id,f.dataset.cmtform,t)}catch(x){i.value=t;toast('댓글을 달지 못했어요')}});

// ── 채팅 ──
function msgHtml(m){const mine=m.uid===me_();const body=safeImg(m.img)?`<img src="${m.img}" alt="${esc(m.name||'')}님이 보낸 사진" loading="lazy">`:esc(m.text||'');
  return `<div class="msg${mine?' me':''}">${AVATAR.svg(avaOf(m.uid),50,m.name||'')}<div>${mine?'':`<div class="who">${esc(String(m.name||'').slice(0,12))}</div>`}<span class="bub">${body}</span><span class="tm">${tm(m.ts)}</span></div></div>`}
const SEENK='fridge-chef-chatseen';const seenTs=()=>{try{return +(localStorage.getItem(SEENK+':'+PARTY.id)||0)}catch(e){return 0}};
function seeChat(){if(!PARTY.id)return;const mx=CHAT.reduce((m,x)=>Math.max(m,x.ts||0),0);try{localStorage.setItem(SEENK+':'+PARTY.id,String(Math.max(mx,seenTs())))}catch(e){}$('#chatDot').hidden=true;$('#chatDot2').hidden=true}
function renderChat(){const box=$('#chatList');const on=!!PARTY.id;$('#chatForm').querySelectorAll('input,button').forEach(x=>x.disabled=!on);
  $('#chatSub').textContent=on?`${PARTY.members||1}명`:'';if(!on){box.innerHTML=noParty;return}
  const atBottom=box.scrollHeight-box.scrollTop-box.clientHeight<40;
  box.innerHTML=CHAT.length?CHAT.map(msgHtml).join(''):'<p class="chat-empty">첫 메시지를 보내 보세요! 오늘 뭐 해 먹을까요?</p>';
  if(atBottom||box.dataset.first!=='1'){box.scrollTop=box.scrollHeight;box.dataset.first='1'}}
$('#chatForm').addEventListener('submit',async e=>{e.preventDefault();const t=$('#chatTx').value.trim().slice(0,300);if(!t||!PARTY.id||!BE)return;$('#chatTx').value='';
  try{await BE.send(PARTY.id,{text:t})}catch(x){$('#chatSub').textContent='보내지 못했어요.';$('#chatTx').value=t}});
$('#chatCam').onclick=()=>$('#chatPh').click();
$('#chatPh').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f||!PARTY.id||!BE)return;$('#chatSub').textContent='사진 보내는 중…';
  try{await BE.send(PARTY.id,{img:await smallPhoto(f)});$('#chatSub').textContent=`${PARTY.members||1}명`}catch(x){$('#chatSub').textContent='사진을 보내지 못했어요.'}});

// ── 파티 연결/해제에 맞춰 실시간 구독 ──
function startLive(){stopLive();if(!PARTY.id||!BE)return;const me=me_();
  if(BE.watchChat)chatUn=BE.watchChat(PARTY.id,L=>{CHAT=L;renderChat();const unread=CHAT.some(m=>m.uid!==me&&(m.ts||0)>seenTs());
    if(TAB==='party'&&pSub==='chat')seeChat();else{$('#chatDot').hidden=!unread;$('#chatDot2').hidden=!unread}},()=>{$('#chatSub').textContent='채팅에 연결하지 못했어요. Firestore 규칙을 확인해 주세요.'});
  if(BE.watchPosts)postUn=BE.watchPosts(PARTY.id,L=>{POSTS=L;if(pSub==='photo')renderFeed();render();renderDayTalk()},()=>{})}
function stopLive(){[chatUn,postUn,cmtUn].forEach(f=>f&&f());chatUn=postUn=cmtUn=null;CHAT=[];POSTS=[];CMTS=[];openPost='';dayOpen=''}
const _swC=startWatch;startWatch=function(){_swC.apply(this,arguments);startLive()};
const _spC=stopParty;stopParty=function(){stopLive();_spC.apply(this,arguments);renderChat();renderFeed()};
const _rpC=renderParty;renderParty=function(){_rpC.apply(this,arguments);try{renderTown();renderChat()}catch(e){}};
