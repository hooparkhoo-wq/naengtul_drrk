/* ── v275 쪽지함 · 선물 · 일촌 신청 ──
   ① 오른쪽 위 💬 쪽지 버튼(새 쪽지 수 빨간 점) → 누르면 받은 선물 · 일촌 신청 목록
      선물: 「받기」 → 그 캐릭터 · 미니룸이 내 것이 돼요(갤러리에서 「쓰기」) / 일촌 신청: 「수락」 → 서로 일촌
   ② 모두의 갤러리 상점 카드에 「선물」: 파티원 · 일촌 중 한 명을 골라 코인으로 사서 보내요
   ③ 일촌을 맺으면(갤러리 · 미니홈피) 그 사람에게 「일촌 신청」 쪽지가 가요 */
let INBOX=[],INBOX_UN=null;
/* v276: 쪽지 버튼 = 도트 편지봉투 (다른 버튼과 같은 12×12 · 연두 칸) */
try{PXM.mail=['............','............','.KKKKKKKKKK.','.KK......KK.','.K.K....K.K.','.K..K..K..K.','.K...KK...K.','.K........K.','.K........K.','.KKKKKKKKKK.','............','............']}catch(e){}
const ibMe=()=>(typeof BE==='object'&&BE&&BE.uid)||'';
async function ibStart(){try{if(INBOX_UN)return;const be=await backend();if(!be||!be.inboxWatch)return;
  INBOX_UN=be.inboxWatch(L=>{const before=new Set(INBOX.map(x=>x.id));const fresh=L.filter(x=>!before.has(x.id));INBOX=L;ibPaint();
    if(before.size&&fresh.length){try{playSfx('success')}catch(e){}toast(fresh[0].kind==='gift'?`${fresh[0].nick||'누군가'}님이 선물을 보냈어요 💬`:`${fresh[0].nick||'누군가'}님이 일촌을 신청했어요 💬`)}},()=>{})}catch(e){}}
function ibPaint(){const b=$('#msgBtn');if(!b)return;const n=INBOX.length;b.dataset.n=n>9?'9+':n?String(n):'';b.classList.toggle('has',n>0);b.setAttribute('aria-pressed','true');b.setAttribute('aria-label',n?`쪽지 ${n}개`:'쪽지함');
  if($('#msgOv')&&$('#msgOv').classList.contains('on'))ibList()}
function ibList(){const box=$('#msgList');if(!box)return;
  box.innerHTML=INBOX.length?INBOX.map(m=>{const who=esc(m.nick||'누군가');const g=typeof GAL!=='undefined'?GAL.find(x=>x.id===m.gid):null;
    if(m.kind==='gift')return `<li class="ib-i">${g?`<span class="ib-th${m.gk==='room'?' is-room':''}"><img src="${g.img}" alt=""></span>`:'<span class="ib-th ib-gift">🎁</span>'}<span class="ib-t"><b>${who}</b>님이 ${m.gk==='room'?'미니룸':'캐릭터'}을 선물했어요</span><span class="ib-a"><button type="button" class="chip ib-ok" data-ibok="${esc(m.id)}">받기</button></span></li>`;
    return `<li class="ib-i"><span class="ib-th ib-gift">🤝</span><span class="ib-t"><b>${who}</b>님이 일촌을 신청했어요</span><span class="ib-a"><button type="button" class="chip ib-ok" data-ibok="${esc(m.id)}">수락</button><button type="button" class="chip" data-ibno="${esc(m.id)}">거절</button></span></li>`}).join('')
    :'<li class="ib-empty t-caption">받은 쪽지가 없어요</li>'}
async function ibDel(id){try{const be=await backend();await be.inboxDel(id)}catch(e){}INBOX=INBOX.filter(x=>x.id!==id);ibPaint();ibList()}
(function(){if($('#msgBtn'))return;document.body.insertAdjacentHTML('beforeend',`<button type="button" class="bgm-btn" id="msgBtn" aria-pressed="true" aria-label="쪽지함"><span class="pxi" data-px="chat">${typeof pxi==='function'?'':''}</span></button>
  <div class="ov" id="msgOv"><div class="modal ib-modal" role="dialog" aria-modal="true" aria-labelledby="msgT"><p class="mh-sh"><b id="msgT">쪽지함</b><button type="button" class="btn--text" id="msgClose">닫기</button></p><ul class="ib-list" id="msgList"></ul></div></div>
  <div class="ov" id="giftOv"><div class="modal ib-modal" role="dialog" aria-modal="true" aria-labelledby="giftT"><p class="mh-sh"><b id="giftT">누구에게 선물할까요?</b><button type="button" class="btn--text" id="giftClose">닫기</button></p><ul class="ib-list" id="giftList"></ul></div></div>`);
  try{const p=$('#msgBtn .pxi');if(typeof pxi==='function')p.outerHTML=pxi(PXM.mail?'mail':'chat')}catch(e){}})();
$('#msgBtn').addEventListener('click',()=>{try{playSfx('select')}catch(e){}ibList();$('#msgOv').classList.add('on');ibStart()});
$('#msgOv').addEventListener('click',e=>{if(e.target.id==='msgOv'||e.target.closest('#msgClose'))$('#msgOv').classList.remove('on')});
$('#giftOv').addEventListener('click',e=>{if(e.target.id==='giftOv'||e.target.closest('#giftClose'))$('#giftOv').classList.remove('on')});
document.addEventListener('click',async e=>{const ok=e.target.closest&&e.target.closest('[data-ibok]'),no=e.target.closest&&e.target.closest('[data-ibno]');if(!ok&&!no)return;e.preventDefault();
  const id=(ok||no).dataset.ibok||(ok||no).dataset.ibno,m=INBOX.find(x=>x.id===id);if(!m)return;
  if(ok&&m.kind==='gift'){if(m.gid){CO.own.gal[m.gid]=1;coSave()}try{playSfx('success')}catch(x){}toast(`선물을 받았어요 · 모두의 갤러리에서 「쓰기」로 써요`);try{galRender()}catch(x){}}
  if(ok&&m.kind==='ilchon'&&m.code){_ibFriendAdd(m.code,m.nick);try{playSfx('success')}catch(x){}toast(`${m.nick||'친구'}님과 일촌이 됐어요`);try{typeof renderFriends==='function'&&renderFriends()}catch(x){}}
  if(no)try{playSfx('tap')}catch(x){}
  ibDel(id)},true);
/* 일촌 신청 쪽지: 일촌을 맺으면 그 방 주인에게 보내요 (수락할 때는 다시 보내지 않아요) */
const _ibFriendAdd=friendAdd;
friendAdd=function(code,name){const had=friends().some(f=>f.code===code);const r=_ibFriendAdd.apply(this,arguments);if(!had)ibSendIlchon(code);return r};
async function ibSendIlchon(code,uid){try{const be=await backend();if(!be||!be.inboxSend)return;let to=uid;if(!to&&be.roomGet){const d=await be.roomGet(code);to=d&&d.owner}if(!to||to===ibMe())return;
  await be.inboxSend(to,{kind:'ilchon',nick:String(NICK||'익명').slice(0,10),code:typeof myCode==='function'?myCode():''})}catch(e){}}
/* 선물 받을 사람: 파티원 + 일촌 */
async function ibPeople(){const out=[],me=ibMe();try{if(PARTY.id&&Array.isArray(PARTY.members))PARTY.members.forEach(u=>{if(u&&u!==me)out.push({uid:u,name:String((PARTY.names&&PARTY.names[u])||'파티원').slice(0,10),tag:'파티원'})})}catch(e){}
  try{friends().forEach(f=>out.push({code:f.code,name:String(f.name||f.code).slice(0,10),tag:'일촌'}))}catch(e){}return out}
let GIFT_G=null;
async function ibGiftOpen(g){GIFT_G=g;const L=await ibPeople();const box=$('#giftList');
  box.innerHTML=L.length?L.map((p,i)=>`<li class="ib-i"><span class="ib-t"><b>${esc(p.name)}</b> <span class="t-caption">${p.tag}</span></span><span class="ib-a"><button type="button" class="chip ib-ok" data-gto="${i}">보내기</button></span></li>`).join(''):'<li class="ib-empty t-caption">선물할 파티원 · 일촌이 아직 없어요</li>';
  box._people=L;$('#giftOv').classList.add('on');try{playSfx('select')}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gto]');if(!b)return;e.preventDefault();const p=($('#giftList')._people||[])[+b.dataset.gto],g=GIFT_G;if(!p||!g)return;
  const price=g.kind==='room'?CO_PRICE.room:CO_PRICE.char;
  coAsk(b,`${p.name}님에게 선물`,price,async()=>{try{const be=await backend();let to=p.uid;if(!to&&p.code&&be.roomGet){const d=await be.roomGet(p.code);to=d&&d.owner}
      if(!to)throw new Error('no owner');if(to===ibMe())throw new Error('me');
      await be.inboxSend(to,{kind:'gift',nick:String(NICK||'익명').slice(0,10),code:typeof myCode==='function'?myCode():'',gid:g.id,gk:g.kind});
      try{if(g.uid!==ibMe()&&be.galBuy)be.galBuy(g.id).catch(()=>{})}catch(x){}
      $('#giftOv').classList.remove('on');try{playSfx('success')}catch(x){}toast(`${p.name}님에게 선물을 보냈어요 🎁`)}
    catch(err){CO.b+=price;coSave();try{coPaint()}catch(x){}toast('선물을 보내지 못했어요 · 코인은 돌려드렸어요')}})},true);
setTimeout(ibStart,3500);
(function(){const st=document.createElement('style');st.textContent=`
#msgBtn.bgm-btn{right:calc(var(--s3) + 80px)!important}
#msgBtn.bgm-btn{background:var(--c-primary)!important;border-color:transparent!important}
#msgBtn .pxi rect{fill:var(--c-primary-ink)!important}
#msgBtn::after{content:attr(data-n);position:absolute;top:1px;right:1px;min-width:14px;height:14px;padding:0 3px;box-sizing:border-box;border-radius:999px;background:#FF5A5A;color:#fff;font-size:9px;line-height:14px;text-align:center;display:none}
#msgBtn.has::after{display:block}
html[data-ui=big] #msgBtn{display:none!important}
.ib-modal{width:min(360px,100%)}
.ib-list{list-style:none;margin:0;padding:0;display:grid;gap:0}
.ib-i{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #E3E3E3}
.ib-th{flex:none;width:40px;height:40px;border-radius:8px;background:#F4F4F4;display:grid;place-items:center;overflow:hidden;font-size:20px}
.ib-th img{max-width:100%;max-height:100%;object-fit:contain}.ib-th.is-room img{width:100%;height:100%;object-fit:cover}
.ib-t{flex:1;min-width:0;font-size:13px;line-height:1.4}
.ib-a{display:flex;gap:4px;flex:none}
.ib-a .chip{padding:4px 10px!important;min-height:0!important;font-size:12px!important}
.ib-a .ib-ok{background:var(--accent-point)!important;color:var(--on-accent)!important}
.ib-empty{padding:16px 0;text-align:center}`;document.head.appendChild(st)})();
