/* ── 같이 있는 사람 보기: 한 미니홈피에 여러 명이 들어와 있으면 서로의 캐릭터가 보여요 ──
   · 들어와 있는 동안 rooms/{코드}/here/{내 uid} 에 이름·위치·점프 횟수만 작게 올려요 (20초마다 "아직 있어요")
   · 다른 사람이 걷거나 끌어 옮기면 내 화면에서도 걸어가고, 점프하면 같이 폴짝 뛰어요
   · 캐릭터 그림은 그 사람이 올려 둔 파티룸(rooms/{그 사람 코드})에서 한 번만 받아 와요
   · 1분 30초 넘게 소식이 없으면 나간 걸로 보고 지워요. 앱을 닫거나 다른 방으로 가면 내 표시도 지워요 */
const LIVE={code:'',uid:'',be:null,un:null,peers:{},seen:{},j:0,hb:0,pr:0,busy:false,skew:0,myTs:0,putAt:0},LIVE_TTL=90000,LIVE_AVA={};
const liveCode=()=>VISIT||myCode();
function livePos(){const s=document.querySelector('#townRows .mroom .slot.mr-me');const g=v=>parseFloat(s&&s.style.getPropertyValue(v));
  return {x:isFinite(g('--x'))?g('--x'):50,y:isFinite(g('--y'))?g('--y'):24}}
function livePut(){const L=LIVE;if(!L.be||!L.code||document.hidden)return;const p=livePos();L.putAt=Date.now();
  L.be.herePut(L.code,{nick:NICK||'나',from:myCode(),x:p.x,y:p.y,j:L.j}).catch(()=>{})}
let liveT=0;function liveMoved(){clearTimeout(liveT);liveT=setTimeout(livePut,120)}
function liveJumped(){LIVE.j++;livePut()}
function liveLeave(){const L=LIVE;try{L.un&&L.un()}catch(e){}if(L.be&&L.code)L.be.hereDel(L.code).catch(()=>{});
  clearInterval(L.hb);clearInterval(L.pr);L.un=null;L.code='';L.peers={};L.seen={};liveRender()}
async function liveJoin(){const L=LIVE;if(L.busy||document.hidden||document.documentElement.dataset.ui==='big')return;const code=liveCode();if(L.code===code&&L.un)return;
  L.busy=true;let ok=false;try{const be=await roomBE();if(!be||!be.hereWatch){return}ok=true;if(L.code&&L.code!==code)liveLeave();
    L.be=be;L.uid=be.uid;L.code=code;L.peers={};L.seen={};
    L.un=be.hereWatch(code,list=>{if(L.code!==code)return;const P={};list.forEach(p=>{if(p.uid===L.uid){if(p.ts!==L.myTs){L.myTs=p.ts;const k=Date.now()-p.ts;if(Date.now()-L.putAt<10000&&Math.abs(k)<600000)L.skew=k}}else if(p.uid)P[p.uid]=p});/* 폰 시계가 달라도 괜찮게, 내 기록으로 서버 시간과의 차이를 맞춰요 */L.peers=P;liveRender()},()=>{});
    livePut();L.hb=setInterval(livePut,20000);L.pr=setInterval(liveRender,15000)}
  finally{L.busy=false;if(ok&&L.code!==liveCode())setTimeout(liveJoin,300)}}
function liveAva(from){if(!from)return '';if(from in LIVE_AVA)return LIVE_AVA[from];LIVE_AVA[from]='';
  LIVE.be&&LIVE.be.roomGet(from).then(d=>{const a=d&&okAva(d.ava)?d.ava:'';if(a){LIVE_AVA[from]=a;const e=document.querySelector(`#townRows .slot.peer[data-from="${from}"]`);e&&e.remove();liveRender()}}).catch(()=>{});return ''}
function liveMove(s,x,y,first){const cx=parseFloat(s.style.getPropertyValue('--x')),cy=parseFloat(s.style.getPropertyValue('--y'));x=clamp(x,MR_X);y=clamp(y,MR_Y);
  if(Math.abs(cx-x)<.3&&Math.abs(cy-y)<.3)return;if(!first&&isFinite(cx)){const d=Math.hypot(x-cx,y-(cy||0)),ms=Math.min(2200,Math.max(350,d*28));mrFace(s,x-cx);
    s.style.setProperty('--mv',ms+'ms');s.classList.add('mr-walk');clearTimeout(s._wt);s._wt=setTimeout(()=>{s.classList.remove('mr-walk');s.style.removeProperty('--mv')},ms)}
  s.style.setProperty('--x',x.toFixed(1)+'%');s.style.setProperty('--y',y.toFixed(1)+'%')}
function liveRender(){const room=document.querySelector('#townRows .mroom');const L=LIVE,now=Date.now();
  const on=Object.values(L.peers).filter(p=>now-L.skew-p.ts<LIVE_TTL);
  const cap=document.querySelector('#townRows .mh-rt');if(cap){let n=cap.querySelector('.live-n');if(on.length){if(!n){n=document.createElement('span');n.className='live-n';cap.appendChild(n)}n.textContent=`● ${on.length+1}명 같이 있어요`}else n&&n.remove()}
  if(!room)return;const ids=new Set();const V=visitRoom();
  on.forEach(p=>{let s=null;
    if(V&&V.owner===p.uid)s=room.querySelector(`.slot[data-pview="${visitKey(0)}"]`);// 방 주인이 지금 들어와 있으면, 주인 캐릭터가 움직여요
    else s=room.querySelector(`.slot[data-pview="${CSS.escape(p.uid)}"]:not(.mr-me)`);// 같은 파티원
    let fresh=false;
    if(!s){s=room.querySelector(`.slot.peer[data-peer="${CSS.escape(p.uid)}"]`);
      if(!s){fresh=true;const nm=String(p.nick||'친구').slice(0,8),a=liveAva(p.from);
        room.insertAdjacentHTML('beforeend',`<button type="button" class="slot peer" data-peer="${esc(p.uid)}" data-from="${esc(p.from)}" style="z-index:21" aria-label="${esc(nm)} (같이 있어요)">${AVATAR.svg(a?{img:a}:{},96,nm)}<span class="peer-nm">${esc(nm)}</span></button>`);
        s=room.lastElementChild}}
    if(!s.classList.contains('peer')&&!s.dataset.livePeer){s.dataset.livePeer='1';fresh=true}
    ids.add(p.uid);liveMove(s,p.x,p.y,fresh);// 화면을 새로 그린 직후엔 바로 그 자리, 그다음부터는 걸어가요
    const last=L.seen[p.uid];if(last!=null&&p.j>last)mrJump(s,true);L.seen[p.uid]=p.j;
    s.classList.add('is-here')});
  room.querySelectorAll('.slot.peer').forEach(s=>{if(!ids.has(s.dataset.peer))s.remove()})}
const _rtLive=renderTown;renderTown=function(){_rtLive.apply(this,arguments);liveRender();if(LIVE.code!==liveCode())liveJoin()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(LIVE.code)liveLeave()}else liveJoin()});
addEventListener('pagehide',()=>{if(LIVE.code)liveLeave()});
setTimeout(liveJoin,1500);
