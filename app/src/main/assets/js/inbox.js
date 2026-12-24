/* ── v275 쪽지함 · 선물 · 일촌 신청 ──
   ① 오른쪽 위 💬 쪽지 버튼(새 쪽지 수 빨간 점) → 누르면 받은 선물 · 일촌 신청 목록
      선물: 「받기」 → 그 캐릭터 · 미니룸이 내 것이 돼요(갤러리에서 「쓰기」) / 일촌 신청: 「수락」 → 서로 일촌
   ② 모두의 갤러리 상점 카드에 「선물」: 파티원 · 일촌 중 한 명을 골라 코인으로 사서 보내요
   ③ 일촌을 맺으면(갤러리 · 미니홈피) 그 사람에게 「일촌 신청」 쪽지가 가요 */
let INBOX=[],INBOX_UN=null;const IB_DONE=new Set();
/* 저절로 처리하는 쪽지: 일촌 수락 알림 → 나도 일촌으로 / 레시피 판매 → 코인 받기 */
function ibAuto(L){const keep=[];for(const m of L){if(m.kind!=='ilchon_ok'&&m.kind!=='sale'){keep.push(m);continue}if(IB_DONE.has(m.id))continue;IB_DONE.add(m.id);
    try{if(m.kind==='ilchon_ok'&&m.code){_ibFriendAdd(m.code,m.nick);toast(`${m.nick||'친구'}님이 일촌 신청을 수락했어요 🤝`);try{typeof renderVisitBar==='function'&&renderVisitBar()}catch(x){}}
      if(m.kind==='sale'&&m.amt>0&&typeof coEarn==='function'){coEarn(null,m.amt,'레시피 판매');toast(`${m.nick||'누군가'}님이 내 레시피를 샀어요 · +${m.amt}코인`)}try{playSfx('success')}catch(x){}}catch(x){}
    backend().then(be=>be.inboxDel(m.id)).catch(()=>{})}return keep}
/* v276: 쪽지 버튼 = 도트 편지봉투 (다른 버튼과 같은 12×12 · 연두 칸) */
try{PXM.mail=['............','............','.KKKKKKKKKK.','.KK......KK.','.K.K....K.K.','.K..K..K..K.','.K...KK...K.','.K........K.','.K........K.','.KKKKKKKKKK.','............','............']}catch(e){}
const ibMe=()=>(typeof BE==='object'&&BE&&BE.uid)||'';
async function ibStart(){try{if(INBOX_UN)return;const be=await backend();if(!be||!be.inboxWatch)return;
  INBOX_UN=be.inboxWatch(L=>{L=ibAuto(L);const before=new Set(INBOX.map(x=>x.id));const fresh=L.filter(x=>!before.has(x.id));INBOX=L;ibPaint();
    if(before.size&&fresh.length){try{playSfx('success')}catch(e){}toast(fresh[0].kind==='gift'?`${fresh[0].nick||'누군가'}님이 선물을 보냈어요 💌`:fresh[0].kind==='msg'?`${fresh[0].nick||'누군가'}님에게 쪽지가 왔어요 💌`:`${fresh[0].nick||'누군가'}님이 일촌을 신청했어요 💌`)}},()=>{})}catch(e){}}
function ibPaint(){const b=$('#msgBtn');if(!b)return;const n=INBOX.length;b.dataset.n=n>9?'9+':n?String(n):'';b.classList.toggle('has',n>0);b.setAttribute('aria-pressed','true');b.setAttribute('aria-label',n?`쪽지 ${n}개`:'쪽지함');
  if($('#msgOv')&&$('#msgOv').classList.contains('on'))ibList()}
function ibList(){const box=$('#msgList');if(!box)return;
  box.innerHTML=INBOX.length?INBOX.map(m=>{const who=esc(m.nick||'누군가');const g=typeof GAL!=='undefined'?GAL.find(x=>x.id===m.gid):null;
    if(m.kind==='gift')return `<li class="ib-i">${g?`<span class="ib-th${m.gk==='room'?' is-room':''}"><img src="${g.img}" alt=""></span>`:'<span class="ib-th ib-gift">🎁</span>'}<span class="ib-t"><b>${who}</b>님이 ${m.gk==='room'?'미니룸':'캐릭터'}을 선물했어요</span><span class="ib-a"><button type="button" class="chip ib-ok" data-ibok="${esc(m.id)}">받기</button></span></li>`;
    if(m.kind==='msg')return `<li class="ib-i ib-pm"><span class="ib-th ib-gift">✉️</span><span class="ib-t"><b>${who}</b> <span class="ib-when">${ibWhen(m.ts)}</span><br><span class="ib-msg2">${esc(m.text||'')}</span></span><span class="ib-a"><button type="button" class="chip ib-ok" data-ibre="${esc(m.id)}">답장</button><button type="button" class="chip" data-ibno="${esc(m.id)}">지우기</button></span></li>`;
    return `<li class="ib-i"><span class="ib-th ib-gift">🤝</span><span class="ib-t"><b>${who}</b>님이 일촌을 신청했어요${m.text?`<br><span class="ib-msg">“${esc(m.text)}”</span>`:''}</span><span class="ib-a"><button type="button" class="chip ib-ok" data-ibok="${esc(m.id)}">수락</button><button type="button" class="chip" data-ibno="${esc(m.id)}">거절</button></span></li>`}).join('')
    :'<li class="ib-empty t-caption">받은 쪽지가 없어요</li>'}
async function ibDel(id){try{const be=await backend();await be.inboxDel(id)}catch(e){}INBOX=INBOX.filter(x=>x.id!==id);ibPaint();ibList()}
(function(){if($('#msgBtn'))return;document.body.insertAdjacentHTML('beforeend',`<button type="button" class="bgm-btn" id="msgBtn" aria-pressed="true" aria-label="쪽지함"><span class="pxi" data-px="chat">${typeof pxi==='function'?'':''}</span></button>
  <div class="ov" id="msgOv"><div class="modal ib-modal" role="dialog" aria-modal="true" aria-labelledby="msgT"><p class="mh-sh ib-head"><b id="msgT">쪽지함</b><span><button type="button" class="chip ib-ok" id="pmNew">✉ 쪽지 쓰기</button><button type="button" class="btn--text" id="msgClose">닫기</button></span></p><ul class="ib-list" id="msgList"></ul></div></div>
  <div class="ov" id="giftOv"><div class="modal ib-modal" role="dialog" aria-modal="true" aria-labelledby="giftT"><p class="mh-sh"><b id="giftT">누구에게 선물할까요?</b><button type="button" class="btn--text" id="giftClose">닫기</button></p><ul class="ib-list" id="giftList"></ul></div></div>`);
  try{const p=$('#msgBtn .pxi');if(typeof pxi==='function')p.outerHTML=pxi(PXM.mail?'mail':'chat')}catch(e){}})();
$('#msgBtn').addEventListener('click',()=>{try{playSfx('select')}catch(e){}ibList();$('#msgOv').classList.add('on');ibStart()});
$('#msgOv').addEventListener('click',e=>{if(e.target.id==='msgOv'||e.target.closest('#msgClose'))$('#msgOv').classList.remove('on')});
$('#giftOv').addEventListener('click',e=>{if(e.target.id==='giftOv'||e.target.closest('#giftClose'))$('#giftOv').classList.remove('on')});
document.addEventListener('click',async e=>{const ok=e.target.closest&&e.target.closest('[data-ibok]'),no=e.target.closest&&e.target.closest('[data-ibno]');if(!ok&&!no)return;e.preventDefault();
  const id=(ok||no).dataset.ibok||(ok||no).dataset.ibno,m=INBOX.find(x=>x.id===id);if(!m)return;
  if(ok&&m.kind==='gift'){if(m.gid){CO.own.gal[m.gid]=1;coSave()}try{playSfx('success')}catch(x){}toast(`선물을 받았어요 · 모두의 갤러리에서 「쓰기」로 써요`);try{galRender()}catch(x){}}
  if(ok&&m.kind==='ilchon'&&m.code){_ibFriendAdd(m.code,m.nick);ibSend(m.from,{kind:'ilchon_ok',code:typeof myCode==='function'?myCode():''});try{playSfx('success')}catch(x){}toast(`${m.nick||'친구'}님과 일촌이 됐어요`);try{typeof renderFriends==='function'&&renderFriends()}catch(x){}}
  if(no)try{playSfx('tap')}catch(x){}
  ibDel(id)},true);
/* 일촌 신청 쪽지: 일촌을 맺으면 그 방 주인에게 보내요 (수락할 때는 다시 보내지 않아요) */
const _ibFriendAdd=friendAdd;
/* v277: 일촌은 바로 맺지 않고 「일촌 신청 쪽지」 → 상대가 수락하면 서로 맺어져요 (아래) */
let IB_ERR='';
async function ibSend(to,d){IB_ERR='';try{const be=await backend();if(!be||!be.inboxSend){IB_ERR='no-backend';return false}if(!to){IB_ERR='no-recipient';return false}if(to===ibMe()){IB_ERR='self';return false}await be.inboxSend(to,{nick:String(NICK||'익명').slice(0,10),...d});return true}catch(e){IB_ERR=String(e&&(e.code||e.message)||e);try{console.warn('inboxSend',e)}catch(x){}return false}}
function ibErrText(){const c=IB_ERR||'';if(/permission/i.test(c))return '쪽지를 보낼 권한이 없어요 · Firebase 규칙을 새로 올려 주세요';if(c==='no-recipient')return '받는 사람의 미니홈피 정보를 찾지 못했어요';if(c==='self')return '나에게는 보낼 수 없어요';if(c==='no-backend')return '아직 연결 중이에요 · 잠시 뒤 다시 보내 주세요';if(/unavailable|network|offline/i.test(c))return '인터넷 연결을 확인해 주세요';return `쪽지를 보내지 못했어요 (${c.slice(0,40)})`}
async function ibSendIlchon(code,uid){try{const be=await backend();if(!be||!be.inboxSend)return;let to=uid;if(!to&&be.roomGet){const d=await be.roomGet(code);to=d&&d.owner}if(!to||to===ibMe())return;
  await be.inboxSend(to,{kind:'ilchon',nick:String(NICK||'익명').slice(0,10),code:typeof myCode==='function'?myCode():''})}catch(e){}}
/* 선물 받을 사람: 파티원 + 일촌 */
async function ibPeople(){const out=[],me=ibMe();try{if(PARTY.id&&PARTY.names)Object.keys(PARTY.names).forEach(u=>{if(u&&u!==me)out.push({uid:u,name:String(PARTY.names[u]||'파티원').slice(0,10),tag:'파티원'})})}catch(e){}
  try{friends().forEach(f=>out.push({code:f.code,name:String(f.name||f.code).slice(0,10),tag:'일촌'}))}catch(e){}return out}
let GIFT_G=null;
async function ibGiftOpen(g){GIFT_G=g;const L=await ibPeople();const box=$('#giftList');
  box.innerHTML=L.length?L.map((p,i)=>`<li class="ib-i"><span class="ib-t"><b>${esc(p.name)}</b> <span class="t-caption">${p.tag}</span></span><span class="ib-a"><button type="button" class="chip ib-ok" data-gto="${i}">보내기</button></span></li>`).join(''):'<li class="ib-empty t-caption">선물할 파티원 · 일촌이 아직 없어요</li>';
  box._people=L;$('#giftOv').classList.add('on');try{playSfx('select')}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gto]');if(!b)return;e.preventDefault();const p=($('#giftList')._people||[])[+b.dataset.gto],g=GIFT_G;if(!p||!g)return;
  const price=typeof galPrice==='function'?galPrice(g):(g.kind==='room'?CO_PRICE.room:CO_PRICE.char);
  coAsk(b,`${p.name}님에게 선물`,price,async()=>{try{const be=await backend();let to=p.uid;if(!to&&p.code&&be.roomGet){const d=await be.roomGet(p.code);to=d&&d.owner}
      if(!to)throw new Error('no owner');if(to===ibMe())throw new Error('me');
      /* v440 한 사람만 살 수 있어요: 선물도 서버에 먼저 「샀어요」를 남기고 보내요 · 판 사람에게 원 */if((g.buys||[]).some(u=>u&&u!==g.uid))throw new Error('sold');if(g.uid!==ibMe()&&be.galBuy){await be.galBuy(g.id);g.buys=[...(g.buys||[]),ibMe()];if(price>0)ibSend(g.uid,{kind:'sale',gk:g.kind,gid:String(g.id).slice(0,40),amt:price,code:''}).catch(()=>{})}
      await be.inboxSend(to,{kind:'gift',nick:String(NICK||'익명').slice(0,10),code:typeof myCode==='function'?myCode():'',gid:g.id,gk:g.kind});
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

/* ── v277 일촌 신청: 「일촌 맺기」를 누르면 한 줄 메시지를 적어 보내요 → 상대가 수락하면 서로 일촌 ── */
(function(){document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="ilOv"><form class="modal ib-modal" id="ilF" role="dialog" aria-modal="true" aria-labelledby="ilT"><p class="mh-sh"><b id="ilT">일촌 신청</b><button type="button" class="btn--text" id="ilClose">닫기</button></p>
  <p class="t-caption" id="ilWho"></p><textarea id="ilMsg" rows="3" maxlength="80" placeholder="한 줄 메시지 (예: 레시피 잘 보고 있어요!)" aria-label="일촌 신청 메시지"></textarea><button type="submit" class="btn btn--primary" style="width:100%;margin-top:8px">신청 보내기</button></form></div>`)})();
let IL_T=null;
function ilOpen(t){IL_T=t;$('#ilWho').textContent=`${t.name||'친구'}님에게 일촌을 신청해요. 수락하면 서로 일촌이 돼요.`;$('#ilMsg').value='';$('#ilOv').classList.add('on');try{playSfx('select')}catch(e){}setTimeout(()=>$('#ilMsg').focus(),50)}
$('#ilOv').addEventListener('click',e=>{if(e.target.id==='ilOv'||e.target.closest('#ilClose'))$('#ilOv').classList.remove('on')});
$('#ilF').addEventListener('submit',async e=>{e.preventDefault();const t=IL_T;if(!t)return;const txt=$('#ilMsg').value.trim().slice(0,80);const btn=e.target.querySelector('[type=submit]');btn.disabled=true;
  try{const be=await backend();let to=t.uid;if(!to&&t.code&&be.roomGet){const d=await be.roomGet(t.code);to=d&&d.owner}
    if(!to)throw 0;if(to===ibMe()){toast('내 방이에요');return}
    const ok=await ibSend(to,{kind:'ilchon',code:typeof myCode==='function'?myCode():'',text:txt});if(!ok)throw 0;
    $('#ilOv').classList.remove('on');try{playSfx('success')}catch(x){}toast(`${t.name||'친구'}님에게 일촌 신청을 보냈어요 · 수락하면 일촌이 돼요`)}
  catch(x){toast(ibErrText().replace('쪽지를','신청을'))}finally{btn.disabled=false}});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#friendAdd,#galFriend');if(!a)return;
  let t=null;if(a.id==='friendAdd'&&typeof VROOM!=='undefined'&&VROOM&&VISIT){if(friends().some(f=>f.code===VISIT))return;t={code:VISIT,uid:VROOM.owner,name:VROOM.nick||VROOM.name}}
  if(a.id==='galFriend'){const g=GAL.find(x=>x.id===GAL_VID);if(!g||!g.code)return;if(friends().some(f=>f.code===g.code))return;t={code:g.code,uid:g.uid,name:g.nick}}
  if(!t)return;e.preventDefault();e.stopPropagation();ilOpen(t)},true);

/* ── v277 레시피 팔기: 내 소셜 레시피 상세에서 「팔기 올리기」 → 가격 → 친구가 내 미니홈피 「레시피」에서 사요 (판 만큼 내 코인) ── */
const RCS_K='fridge-chef-rcsell';
/* v305: 소셜 레시피 = 인스타·유튜브·블로그 등에서 가져온 것 (만개의레시피·명예의 전당 제외) */
function rcsIsSoc(r){if(!r)return false;const src=String(r.src||'');if(/10000recipe/i.test(src)||(typeof HALL!=='undefined'&&HALL.some(h=>h.id===r.id)))return false;return !!(r.ig||r.igp||r.from||/^(my-ig-|ig-|yt-)/.test(String(r.id||''))||RD_SOC_RE.test(src)||/^https?:\/\//.test(src))}
const rcsGet=()=>{try{const o=JSON.parse(localStorage.getItem(RCS_K)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}};
const rcsKey=r=>String(r&&r.name||'').replace(/\s+/g,'');
function rcsSet(o){try{localStorage.setItem(RCS_K,JSON.stringify(o))}catch(e){}try{typeof publishMyRoom==='function'&&publishMyRoom()}catch(e){}}
{const _rms=rdMySoc;rdMySoc=function(){const S=rcsGet();const keys=Object.keys(S);if(!keys.length)return [];
  const out=[],seen=new Set(),pool=[...MY.filter(r=>rcsIsSoc(r)),...(Array.isArray(IGR)?IGR:[])];
  for(const r of pool){const k=rcsKey(r);if(/10000recipe/i.test(r.src||''))continue;if(!k||seen.has(k)||!(k in S)||!r.req||!r.req.length||!r.steps||!r.steps.length)continue;
    const lite={...r,steps:(r.steps||[]).filter(s=>!/^재료 준비:/.test(s)).slice(0,10).map(s=>String(s).slice(0,140)),tip:'',point:String(r.point||'').slice(0,40)};const p=shPack(lite);if(!p)continue;seen.add(k);out.push(p);if(out.length>=12)break}return out}}
{const _mrdS=myRoomData;myRoomData=function(){const d=_mrdS.apply(this,arguments);try{const S=rcsGet(),o={};Object.keys(S).slice(0,12).forEach(k=>{const v=+S[k];o[k.slice(0,40)]=Number.isInteger(v)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,v)):CO_PRICE.rc});d.rcp=o;if(!Object.keys(o).length)delete d.soc}catch(e){}return d}}
/* 친구 쪽: 판매로 올린 것만 · 주인이 정한 가격 */
function coRcPrice(x){try{const m=VROOM&&VROOM.rcp,k=rcsKey(x.r);return m&&Number.isInteger(m[k])?m[k]:CO_PRICE.rc}catch(e){return CO_PRICE.rc}}
{const _crl=coRcList;coRcList=function(){const L=_crl.apply(this,arguments);try{const m=VROOM&&VROOM.rcp;if(!m||typeof m!=='object')return [];return L.filter(x=>x.kind==='soc'&&rcsKey(x.r) in m)}catch(e){return []}}}
function coRcSold(x,pr){try{const to=VROOM&&VROOM.owner;if(to&&pr>0)ibSend(to,{kind:'sale',gk:'rc',gid:rcsKey(x.r).slice(0,40),amt:pr})}catch(e){}}
{const _rdS=renderDetail;renderDetail=function(e){const r0=_rdS.apply(this,arguments);try{const r=e&&e.r,box=$('#detail');if(!r||!box||(typeof VISIT!=='undefined'&&VISIT)||(typeof coBig==='function'&&coBig()))return r0;
    const soc=rcsIsSoc(r);if(!soc)return r0;/* v301: 만개의레시피(명예의 전당)는 누구나 있으니 팔기 없음 */box.querySelector('.rcs-row')&&box.querySelector('.rcs-row').remove();const k=rcsKey(r),S=rcsGet(),on=k in S;
    const h=box.querySelector('.sv-row')||box.querySelector('.dh h2')||box.querySelector('h2');if(!h)return r0;
    h.insertAdjacentHTML('afterend',`<form class="rcs-row" data-rcsk="${esc(k)}">${on?`<span class="rcs-on">판매 중 · ${coImg()} ${+S[k]}</span><button type="button" class="chip" data-rcsoff>판매 내리기</button>`:`<span>내 미니홈피에서 팔기</span><label class="gal-upp">${coImg()}<input type="number" inputmode="numeric" min="0" value="${CO_PRICE.rc}" aria-label="레시피 판매 가격"></label><button type="submit" class="chip rcs-go">팔기 올리기</button>`}</form>`)}catch(x){}return r0}}
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('.rcs-row');if(!f)return;e.preventDefault();const S=rcsGet();if(Object.keys(S).length>=12&&!(f.dataset.rcsk in S)){toast('판매는 12개까지 올릴 수 있어요');return}
  let v=parseInt(f.querySelector('input').value,10);if(!Number.isFinite(v))v=CO_PRICE.rc;S[f.dataset.rcsk]=Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,v));rcsSet(S);try{playSfx('success')}catch(x){}toast(`팔기 올렸어요 · 친구가 내 미니홈피 「레시피」에서 ${S[f.dataset.rcsk]}코인에 살 수 있어요`);
  f.outerHTML=`<form class="rcs-row" data-rcsk="${esc(f.dataset.rcsk)}"><span class="rcs-on">판매 중 · ${coImg()} ${S[f.dataset.rcsk]}</span><button type="button" class="chip" data-rcsoff>판매 내리기</button></form>`},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rcsoff]');if(!b)return;e.preventDefault();const f=b.closest('.rcs-row'),S=rcsGet();delete S[f.dataset.rcsk];rcsSet(S);try{playSfx('tap')}catch(x){}toast('판매를 내렸어요');
  f.outerHTML=`<form class="rcs-row" data-rcsk="${esc(f.dataset.rcsk)}"><span>내 미니홈피에서 팔기</span><label class="gal-upp">${coImg()}<input type="number" inputmode="numeric" min="0" value="${CO_PRICE.rc}" aria-label="레시피 판매 가격"></label><button type="submit" class="chip rcs-go">팔기 올리기</button></form>`},true);

/* ── v277 모두의 갤러리: 내가 올린 그림을 꾹 누르면 지우기 ── */
let GLP2={t:0,id:''};
document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('#galGrid .gs-card');if(!c)return;const g=GAL.find(x=>x.id===c.dataset.gsid);if(!g||g.uid!==GAL_UID)return;clearTimeout(GLP2.t);
  GLP2={id:g.id,fired:false,t:setTimeout(()=>{GLP2.fired=true;try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}const p=coPopAt(c,'del',`<p class="co-h">내가 올린 ${g.kind==='room'?'미니룸':'캐릭터'} 지우기</p><p class="co-m">모두의 갤러리에서 사라져요. 이미 산 사람은 그대로 가지고 있어요.</p><div class="co-acts"><button type="button" class="btn" data-gldel>지우기</button><button type="button" class="btn--text" data-cono>닫기</button></div>`);
    p.querySelector('[data-cono]').onclick=ev=>{ev.stopPropagation();coPopClose()};p.querySelector('[data-gldel]').onclick=async ev=>{ev.stopPropagation();coPopClose();try{const be=await backend();await be.galDel(g.id);GAL=GAL.filter(x=>x.id!==g.id);try{playSfx('reject')}catch(x){}toast('갤러리에서 지웠어요');galRender()}catch(x){toast('지우지 못했어요 · 인터넷 연결을 확인해 주세요')}}},600)}},true);
['pointerup','pointercancel','pointerleave'].forEach(ev=>document.addEventListener(ev,()=>clearTimeout(GLP2.t),true));
document.addEventListener('click',e=>{if(GLP2.fired&&e.target.closest&&e.target.closest('#galGrid .gs-card')){e.preventDefault();e.stopPropagation();GLP2.fired=false}},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#galGrid .gs-card'))e.preventDefault()},true);
(function(){const st=document.createElement('style');st.textContent=`
.ib-msg{display:inline-block;margin-top:2px;font-size:12px;color:#666}
#ilMsg{width:100%;box-sizing:border-box;margin-top:6px}
.rcs-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:6px 0 4px;font-size:12px}
.rcs-row .gal-upp{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border:1px solid #DDD;border-radius:8px;background:#fff}
.rcs-row .gal-upp img,.rcs-on img{width:11px;height:13px;vertical-align:-2px}
.rcs-row input{width:52px!important;min-height:0!important;padding:3px 0!important;border:0!important;background:none!important;font-size:13px!important;box-shadow:none!important}
.rcs-row .chip{padding:4px 10px!important;min-height:0!important;font-size:12px!important}
.rcs-row .rcs-go{background:var(--accent-point)!important;color:var(--on-accent)!important}
.rcs-on{font-weight:700}
#galGrid .gs-card{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}`;document.head.appendChild(st)})();

/* ── v296 쪽지 주고받기 · 쪽지함 창이 위쪽 바에 가려지던 것 고침 ── */
const ibWhen=t=>{try{const d=new Date(+t||Date.now()),n=new Date();return d.toDateString()===n.toDateString()?`${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`:`${d.getMonth()+1}.${d.getDate()}`}catch(e){return ''}};
(function(){document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="pmOv"><form class="modal ib-modal" id="pmF" role="dialog" aria-modal="true" aria-labelledby="pmT"><p class="mh-sh ib-head"><b id="pmT">쪽지 쓰기</b><button type="button" class="btn--text" id="pmClose">닫기</button></p>
  <label class="pm-to"><span>받는 사람</span><select id="pmTo" aria-label="받는 사람"></select></label><textarea id="pmMsg" rows="4" maxlength="200" placeholder="하고 싶은 말을 적어 주세요 (200자까지)" aria-label="쪽지 내용"></textarea>
  <button type="submit" class="btn btn--primary" style="width:100%;margin-top:8px">보내기</button></form></div>`)})();
let PM_PEOPLE=[];
async function pmOpen(pre){PM_PEOPLE=await ibPeople();if(pre&&pre.uid&&!PM_PEOPLE.some(p=>p.uid===pre.uid))PM_PEOPLE.unshift({uid:pre.uid,name:pre.name||'친구',tag:'답장'});
  const sel=$('#pmTo');sel.innerHTML=PM_PEOPLE.length?PM_PEOPLE.map((p,i)=>`<option value="${i}">${esc(p.name)} · ${p.tag}</option>`).join(''):'<option value="">보낼 수 있는 파티원 · 일촌이 없어요</option>';
  if(pre&&pre.uid){const i=PM_PEOPLE.findIndex(p=>p.uid===pre.uid);if(i>=0)sel.value=String(i)}$('#pmMsg').value='';$('#pmOv').classList.add('on');try{playSfx('select')}catch(e){}setTimeout(()=>$('#pmMsg').focus(),60)}
$('#pmOv').addEventListener('click',e=>{if(e.target.id==='pmOv'||e.target.closest('#pmClose'))$('#pmOv').classList.remove('on')});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#pmNew')){e.preventDefault();pmOpen()}
  const r=e.target.closest&&e.target.closest('[data-ibre]');if(r){e.preventDefault();e.stopPropagation();const m=INBOX.find(x=>x.id===r.dataset.ibre);if(m)pmOpen({uid:m.from,name:m.nick})}},true);
$('#pmF').addEventListener('submit',async e=>{e.preventDefault();const p=PM_PEOPLE[+$('#pmTo').value];const t=$('#pmMsg').value.trim().slice(0,200);if(!p){toast('받는 사람을 골라 주세요');return}if(!t){toast('내용을 적어 주세요');return}
  const b=e.target.querySelector('[type=submit]');b.disabled=true;try{const be=await backend();let to=p.uid;if(!to&&p.code&&be.roomGet){const d=await be.roomGet(p.code);to=d&&d.owner}if(!to){IB_ERR='no-recipient';throw 0}
    const ok=await ibSend(to,{kind:'msg',text:t,code:typeof myCode==='function'?myCode():''});if(!ok)throw 0;$('#pmOv').classList.remove('on');try{playSfx('success')}catch(x){}toast(`${p.name}님에게 쪽지를 보냈어요`)}
  catch(x){if(!IB_ERR)IB_ERR=x?String(x.code||x.message||x):'no-recipient';toast(ibErrText())}finally{b.disabled=false}});
(function(){const st=document.createElement('style');st.textContent=`
#msgOv,#giftOv,#ilOv,#pmOv{z-index:60!important;padding-top:calc(env(safe-area-inset-top) + 64px)!important;align-items:flex-start}
#wrOv{z-index:60!important;padding-top:calc(env(safe-area-inset-top) + 56px)!important}
.ib-modal{max-height:calc(100vh - 140px);overflow:auto;padding:16px!important;border-radius:16px!important}
.ib-head{display:flex!important;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px!important}
.ib-head>span{display:flex;align-items:center;gap:8px}
.ib-head .chip{padding:4px 10px!important;min-height:0!important;font-size:12px!important}
.ib-pm .ib-t{font-size:13px}.ib-when{font-size:10.5px;color:#999}.ib-msg2{display:block;margin-top:3px;white-space:pre-wrap;word-break:break-all;color:#333}
.pm-to{display:flex;align-items:center;gap:8px;margin:4px 0 8px;font-size:12px;color:#666}.pm-to select{flex:1;min-width:0}
#pmMsg{width:100%;box-sizing:border-box}`;document.head.appendChild(st)})();

/* ── v305 내 미니홈피 「레시피」 칸 = 내 레시피 상점 관리
   · 팔고 있는 레시피: 가격 바꾸기 · 판매 내리기 / 「＋ 팔 레시피 고르기」: 내 소셜 레시피 중에서 골라 바로 팔기 (12개까지) ── */
let RCM_ADD=false;
function rcmPool(){const out=[],seen=new Set();for(const r of [...MY.filter(r=>rcsIsSoc(r)),...(Array.isArray(IGR)?IGR:[])]){if(!rcsIsSoc(r))continue;const k=rcsKey(r);if(!k||seen.has(k)||!r.req||!r.req.length||!r.steps||!r.steps.length)continue;seen.add(k);out.push(r)}return out}
function rcmPaint(){const P=$('#pDraw');if(!P||P.hidden||(typeof VISIT!=='undefined'&&VISIT))return;const S=rcsGet(),pool=rcmPool(),byK=Object.fromEntries(pool.map(r=>[rcsKey(r),r]));
  const sell=Object.keys(S).filter(k=>byK[k]),cand=pool.filter(r=>!(rcsKey(r) in S));
  const ph=r=>{try{let u=r.img||'';if(!u&&typeof imfPostOf==='function'){const p=imfPostOf(r);u=p&&p.img||''}if(u&&typeof igProxy==='function'&&/cdninstagram|fbcdn/.test(u))u=igProxy(u);return u?`<img class="rcm-ph" src="${esc(u)}" alt="" loading="lazy">`:'<span class="rcm-ph"></span>'}catch(e){return '<span class="rcm-ph"></span>'}};
  P.innerHTML=`<section class="rcm"><div class="rcm-h"><b>내 레시피 상점</b><span class="t-caption">${sell.length}/12</span></div>
    ${sell.length?`<ul class="rcm-l">${sell.map(k=>`<li>${ph(byK[k])}<span class="rcm-n">${esc(byK[k].name)}</span><label class="rcm-pr">${coImg()}<input type="number" inputmode="numeric" min="0" value="${+S[k]||0}" data-rcmpr="${esc(k)}" aria-label="가격"></label><button type="button" class="rcm-off" data-rcmoff="${esc(k)}">내리기</button></li>`).join('')}</ul>`:'<p class="t-caption rcm-none">아직 팔고 있는 레시피가 없어요</p>'}
    ${cand.length?`<button type="button" class="rcm-add${RCM_ADD?' on':''}" data-rcmadd>${RCM_ADD?'접기':'＋ 팔 레시피 고르기'}</button>`:''}
    ${RCM_ADD&&cand.length?`<ul class="rcm-l rcm-c">${cand.slice(0,60).map(r=>`<li>${ph(r)}<span class="rcm-n">${esc(r.name)}</span><button type="button" class="rcm-go" data-rcmsell="${esc(rcsKey(r))}">팔기</button></li>`).join('')}</ul>`:''}
    ${!pool.length?'<p class="t-caption rcm-none">소셜 탭에서 인스타·유튜브·블로그 레시피를 가져오면 여기서 팔 수 있어요</p>':''}</section>`}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#pDraw [data-rcmadd],#pDraw [data-rcmoff],#pDraw [data-rcmsell]');if(!t)return;e.preventDefault();const S=rcsGet();
  if(t.dataset.rcmadd!==undefined){RCM_ADD=!RCM_ADD;try{playSfx('tap')}catch(x){}rcmPaint();return}
  if(t.dataset.rcmoff){delete S[t.dataset.rcmoff];rcsSet(S);try{playSfx('tap')}catch(x){}toast('판매를 내렸어요');rcmPaint();return}
  if(t.dataset.rcmsell){if(Object.keys(S).length>=12){toast('판매는 12개까지 올릴 수 있어요');return}S[t.dataset.rcmsell]=CO_PRICE.rc;rcsSet(S);try{playSfx('success')}catch(x){}toast('판매를 올렸어요 · 가격은 위에서 바꿀 수 있어요');rcmPaint()}},true);
document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('#pDraw [data-rcmpr]');if(!i)return;const S=rcsGet(),k=i.dataset.rcmpr;if(!(k in S))return;let v=Math.round(+i.value);if(!Number.isFinite(v))v=CO_PRICE.rc;v=Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,v));i.value=v;S[k]=v;rcsSet(S);try{playSfx('tap')}catch(x){}toast(`가격을 ${v}코인으로 바꿨어요`)});
{const _rdrM=rdRender;rdRender=function(){if(typeof VISIT!=='undefined'&&VISIT)return _rdrM.apply(this,arguments);try{rcmPaint()}catch(e){}}}
{const _rtpM=rdTabPaint;rdTabPaint=function(){const big0=typeof coBig==='function'&&coBig();if(!(typeof VISIT!=='undefined'&&VISIT)&&!big0){const b=document.querySelector('#pSub [data-sub="draw"]');if(b){b.hidden=false;b.classList.remove('vis-hide')}return}const r=_rtpM.apply(this,arguments);try{const b=document.querySelector('#pSub [data-sub="draw"]');const big=typeof coBig==='function'&&coBig();
  if(b&&!(typeof VISIT!=='undefined'&&VISIT)&&!big){b.hidden=false;b.classList.remove('vis-hide')}}catch(e){}return r}}
try{rdTabPaint()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
.rcm{padding:4px 2px}
.rcm-h{display:flex;align-items:baseline;justify-content:space-between;margin:0 0 10px}.rcm-h b{font-size:14px}
.rcm-l{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.rcm-l li{display:flex;align-items:center;gap:8px;padding:6px;border:1px solid #EEE;border-radius:12px;background:#fff}
.rcm-ph{flex:none;width:38px;height:38px;border-radius:8px;object-fit:cover;background:#f3f3f3}
.rcm-n{flex:1;min-width:0;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rcm-pr{flex:none;display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border:1px solid #E3E3E3;border-radius:8px}.rcm-pr img{width:10px;height:12px}
.rcm-pr input{width:40px!important;min-height:0!important;padding:3px 0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:12.5px!important;text-align:right}
.rcm-off,.rcm-go,.rcm-add{flex:none;min-height:0!important;padding:5px 10px!important;border:0!important;border-radius:9px!important;background:#f1f1f1!important;box-shadow:none!important;font-size:11.5px!important;color:#333!important;text-decoration:none!important}
.rcm-go{display:inline-flex;align-items:center;gap:3px;background:var(--accent-point)!important;color:var(--on-accent)!important}.rcm-go img{width:10px;height:12px}
.rcm-add{display:block;margin:10px auto 8px}.rcm-add.on{background:#fff!important;border:1px solid #E3E3E3!important}
.rcm-c li{border-style:dashed}
.rcm-none{text-align:center;margin:12px 0}`;document.head.appendChild(st)})();
/* 내 홈피에서도 「레시피」 칸 열기 (원래는 놀러 갔을 때만 열렸어요) */
{const _ssM=setSub;setSub=function(k){const own=k==='draw'&&!(typeof VISIT!=='undefined'&&VISIT)&&!(typeof coBig==='function'&&coBig());if(!own)return _ssM.apply(this,arguments);
  const r=_ssM.call(this,'home');try{pSub='draw';document.querySelectorAll('#pSub [data-sub]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.sub==='draw')));
    for(const [n,q] of Object.entries(PANES)){const el=$(q);if(el)el.hidden=n!=='draw'}rcmPaint()}catch(e){}return r}}

/* ── v308 쪽지 길 하나 더: Firebase 규칙이 아직 옛날 것이라 쪽지함(inbox)이 막히면,
   받는 사람이 같은 파티원일 때는 파티 문서의 pmbox 칸으로 보내요 (파티원끼리는 지금 규칙으로도 써져요)
   · 최근 14일 · 30개까지만 남겨요 · 받은 사람이 지우면 칸에서도 빠져요 ── */
let PB=[],PB_SEEN=null;const PB_DEL_K='fridge-chef-pbdel';
const pbDel=()=>{try{return new Set(JSON.parse(localStorage.getItem(PB_DEL_K)||'[]'))}catch(e){return new Set()}};
const pbClean=L=>(Array.isArray(L)?L:[]).filter(x=>x&&typeof x==='object'&&x.id&&x.to&&Date.now()-(+x.ts||0)<14*864e5).slice(-30);
const pbIsMember=u=>!!(PARTY&&PARTY.id&&PARTY.names&&u&&Object.prototype.hasOwnProperty.call(PARTY.names,u));
async function pbSend(to,d){const be=await backend();if(!be||!be.setFields||!PARTY.id)throw new Error('no-party');
  const m={id:'pb'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),to,from:ibMe(),nick:String(d.nick||NICK||'익명').slice(0,10),code:String(d.code||'').slice(0,16),kind:String(d.kind||'msg'),gid:String(d.gid||'').slice(0,40),gk:String(d.gk||''),text:String(d.text||'').slice(0,200),amt:Number.isInteger(d.amt)?d.amt:0,ts:Date.now()};
  const L=[...pbClean(PB),m].slice(-30);await be.setFields(PARTY.id,[[['pmbox'],L]]);PB=L}
{const _ibs=ibSend;ibSend=async function(to,d){const ok=await _ibs.apply(this,arguments);if(ok)return ok;
  if(/permission/i.test(IB_ERR)&&pbIsMember(to)){try{await pbSend(to,{nick:String(NICK||'익명').slice(0,10),...d});IB_ERR='';return true}catch(e){}}return false}}
{const _arP=applyRemote0;applyRemote0=function(d){const r=_arP.apply(this,arguments);try{PB=pbClean(d&&d.pmbox);const me=ibMe(),del=pbDel();const mine=PB.filter(x=>x.to===me&&!del.has(x.id));
    const ids=new Set(mine.map(x=>x.id));if(PB_SEEN){const fresh=mine.filter(x=>!PB_SEEN.has(x.id));if(fresh.length){const f=fresh[0];try{playSfx('success')}catch(e){}toast(f.kind==='gift'?`${f.nick||'누군가'}님이 선물을 보냈어요 💌`:f.kind==='msg'?`${f.nick||'누군가'}님에게 쪽지가 왔어요 💌`:`${f.nick||'누군가'}님의 쪽지 💌`)}}
    PB_SEEN=ids;ibPaint()}catch(e){}return r}}
{const _ibP=ibPaint;ibPaint=function(){try{const me=ibMe(),del=pbDel();let mine=PB.filter(x=>x.to===me&&!del.has(x.id)).map(x=>({...x,_pb:true}));mine=ibAuto(mine);
    const base=INBOX.filter(x=>!x._pb);INBOX=[...base,...mine].sort((a,b)=>(b.ts||0)-(a.ts||0))}catch(e){}return _ibP.apply(this,arguments)}}
{const _ibD=ibDel;ibDel=async function(id){const m=INBOX.find(x=>x.id===id);if(m&&m._pb){const del=pbDel();del.add(id);try{localStorage.setItem(PB_DEL_K,JSON.stringify([...del].slice(-200)))}catch(e){}
    try{const be=await backend();const L=pbClean(PB).filter(x=>x.id!==id);if(be&&be.setFields&&PARTY.id){await be.setFields(PARTY.id,[[['pmbox'],L]]);PB=L}}catch(e){}INBOX=INBOX.filter(x=>x.id!==id);ibPaint();ibList();return}return _ibD.apply(this,arguments)}}
/* v308: 내 레시피 상점 제목 줄 없애기 */
(function(){const st=document.createElement('style');st.textContent=`#pDraw .rcm-h{display:none!important}#pDraw .rcm{padding-top:0!important}`;document.head.appendChild(st)})();

/* ── v311 파티에 있을 때 내 레시피가 팔리면 → 파티원 수로 나눠서(n분의 1) 다 같이 받아요
   · 나는 내 몫(+나머지), 다른 파티원에게는 「파티 나눔」 쪽지(gid가 pt:로 시작)로 몫을 보내요 → 받는 쪽은 그대로 받기만 (다시 나누지 않아요)
   · 파티 칸(pmbox)으로 받은 판매 쪽지는 처리한 뒤 다시 처리되지 않게 지운 표시를 남겨요 ── */
ibAuto=function(L){const keep=[];for(const m of L){if(m.kind!=='ilchon_ok'&&m.kind!=='sale'){keep.push(m);continue}if(IB_DONE.has(m.id))continue;IB_DONE.add(m.id);
    if(m._pb){try{const del=pbDel();del.add(m.id);localStorage.setItem(PB_DEL_K,JSON.stringify([...del].slice(-200)))}catch(x){}}
    try{if(m.kind==='ilchon_ok'&&m.code){_ibFriendAdd(m.code,m.nick);toast(`${m.nick||'친구'}님이 일촌 신청을 수락했어요 🤝`);try{typeof renderVisitBar==='function'&&renderVisitBar()}catch(x){}}
      if(m.kind==='sale'&&m.amt>0&&typeof coEarn==='function'){const split=String(m.gid||'').startsWith('pt:');
        if(split){coEarn(null,m.amt,'파티 레시피 판매');toast(`파티 레시피가 팔렸어요 · 나눠서 +${m.amt}코인`)}
        else{const me=ibMe();const others=PARTY&&PARTY.id&&PARTY.names?Object.keys(PARTY.names).filter(u=>u&&u!==me):[];const n=others.length+1,share=n>1?Math.floor(m.amt/n):0;
          if(share>0){const mine=m.amt-share*others.length;coEarn(null,mine,'레시피 판매');others.forEach(u=>{ibSend(u,{kind:'sale',gk:'rc',gid:('pt:'+String(m.gid||'')).slice(0,40),amt:share,text:'파티 나눔'}).catch(()=>{})});
            toast(`${m.nick||'누군가'}님이 레시피를 샀어요 · 파티 ${n}명이 나눠서 +${mine}코인`)}
          else{coEarn(null,m.amt,'레시피 판매');toast(`${m.nick||'누군가'}님이 내 레시피를 샀어요 · +${m.amt}코인`)}}}
      try{playSfx('success')}catch(x){}}catch(x){}
    if(!m._pb)backend().then(be=>be.inboxDel(m.id)).catch(()=>{})}return keep};

/* ── v316 미니홈피 「레시피」 칸 없애기: 내 홈피의 「팔 레시피 고르기」 · 놀러 간 홈피에서 레시피 사기 둘 다 ── */
rdTabPaint=function(){try{document.querySelectorAll('#pSub [data-sub="draw"]').forEach(b=>{b.hidden=true;b.classList.add('vis-hide')});if(typeof pSub!=='undefined'&&pSub==='draw')setSub('home')}catch(e){}};
{const _ssX=setSub;setSub=function(k){if(k==='draw')k='home';return _ssX.call(this,k)}}
(function(){const st=document.createElement('style');st.textContent=`#pSub [data-sub="draw"]{display:none!important}`;document.head.appendChild(st)})();
try{rdTabPaint()}catch(e){}
