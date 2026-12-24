/* ── 음식 스티커 함께 보기 (v89) ──
   · 스티커를 Firebase 'boards/{보드}/stk/{스티커}'에 올려서, 놀러 온 친구 누구나 볼 수 있게 해요.
   · 붙이기·지우기는 파티원만(혼자 쓰면 나만) — firestore.rules의 boards 규칙이 막아 줘요.
   · 보드 이름: 파티면 'p'+SHA-256(파티 id) 앞 24자리, 혼자면 'u'+SHA-256(내 uid) — 파티 id는 밖으로 드러나지 않아요.
   · 내 미니홈피 문서(rooms/{코드})에 stkb(보드 이름)를 같이 올려서, 놀러 온 사람이 그 보드를 구경해요.
   · 폰 저장(localStorage 'fridge-chef-stk:{방}')은 그대로 두고 서버 내용과 맞춰요 → 고양이·블로그·레시피 사진도 그대로 동작.
     놀러 간 방은 'fridge-chef-stk:room:{코드}'에 친구 보드 내용을 담아요(구경용).
   · 인터넷이 없을 때 붙이거나 지운 건 다음에 연결되면 올리거나 지워요(fridge-chef-stksync / fridge-chef-stkdel). */
let STK_OWN={bid:'',rkey:'',un:null},STK_V={bid:'',code:'',un:null},STK_BID='',STK_LOCK=false,STK_WARN=false,STK_RULE=false;
const STK_BID_RE=/^[pu][0-9a-f]{24}$/;
async function stkHash(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('naengtul-stk:'+s));return [...new Uint8Array(b)].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('')}
const stkLsSet=(k,v)=>{/* v426 놀러 간 방 보드는 마지막 한 곳만 폰에 남겨요(저장 공간) */if(/^fridge-chef-stk-old:room:/.test(k))return false;if(/^fridge-chef-stk:room:/.test(k)){try{const ks=[];for(let i=0;i<localStorage.length;i++){const x=localStorage.key(i);if(x&&x!==k&&/^fridge-chef-(stk:room:|stk-old:room:)/.test(x))ks.push(x)}ks.forEach(x=>localStorage.removeItem(x))}catch(e){}}try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const stkNorm=x=>({id:String(x.id),img:x.img,name:String(x.name||'').slice(0,20),day:String(x.day||'').slice(0,10),ts:+x.ts||0});
function stkCanEdit(){return !VISIT||(!!STK_V.bid&&STK_V.bid===STK_OWN.bid)}
function stkErr(e){const m=String(e&&(e.code||e.message)||''),perm=/permission/i.test(m);if(perm?STK_RULE:STK_WARN)return;if(perm)STK_RULE=true;else{STK_WARN=true;setTimeout(()=>STK_WARN=false,8000)}
  toast(perm?'스티커를 친구들과 함께 보려면 Firebase 규칙을 새로 올려 주세요 (지금은 이 폰에만 저장돼요)':'스티커는 폰에 저장했어요. 인터넷이 연결되면 친구들에게도 보여요')}

/* 내 보드: 서버 내용과 폰 저장을 맞춰요 */
function stkOnOwn(rkey,bid,list){if(STK_OWN.bid!==bid)return;const key='fridge-chef-stk:'+rkey,local=(lsJ(key,[])||[]).filter(x=>x&&x.id&&stkOkImg(x.img));
  const synced=new Set(lsJ('fridge-chef-stksync:'+rkey,[])||[]),dq=new Set(lsJ('fridge-chef-stkdel:'+rkey,[])||[]),R=list.filter(x=>stkOkImg(x.img)),rid=new Set(R.map(x=>x.id));
  for(const id of [...dq]){if(rid.has(id))BE.stkDel(bid,id).catch(()=>{});else dq.delete(id)}/* 지운 걸 아직 못 지웠으면 다시 */
  const pending=local.filter(x=>!rid.has(x.id)&&!synced.has(x.id));pending.forEach(s=>BE.stkPut(bid,stkNorm(s)).catch(stkErr));/* 서버에 아직 없는 내 스티커는 올려요 */
  const merged=[...R.filter(x=>!dq.has(x.id)).map(stkNorm),...pending.map(stkNorm)].sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,STK_MAX);
  const before=JSON.stringify(local.map(x=>x.id)),after=JSON.stringify(merged.map(x=>x.id));
  stkLsSet(key,merged);stkLsSet('fridge-chef-stksync:'+rkey,[...rid]);stkLsSet('fridge-chef-stkdel:'+rkey,[...dq]);
  if(before!==after||JSON.stringify(local.map(x=>x.name+x.day))!==JSON.stringify(merged.map(x=>x.name+x.day))){if(!VISIT||stkCanEdit()){renderStk();try{renderRecent()}catch(e){}}if(typeof catSync==='function')try{catSync()}catch(e){}}}
/* 놀러 간 방: 친구 보드를 구경용으로 담아요 */
function stkOnVisit(code,bid,list){if(STK_V.bid!==bid||VISIT!==code)return;stkLsSet('fridge-chef-stk:room:'+code,list.filter(x=>stkOkImg(x.img)).map(stkNorm));renderStk();try{renderRecent()}catch(e){}}

async function stkEnsure(){if(STK_LOCK)return;STK_LOCK=true;try{const be=await roomBE();if(!be||!be.stkWatch)return;
  if(!be.__stkWrap){const rp=be.roomPut;be.roomPut=async(code,d)=>{try{return await rp(code,d)}catch(e){if(d&&d.stkb){const o={...d};delete o.stkb;await rp(code,o);stkErr(e);return}throw e}};be.__stkWrap=1}/* 규칙을 아직 안 올렸으면 stkb 없이 올려요 */
  const rkey=roomKey(),bid=(PARTY.id?'p':'u')+await stkHash(PARTY.id||be.uid);if(PARTY.id)(window.STKP_MAP=window.STKP_MAP||{})[bid]=PARTY.id;
  if(STK_OWN.bid!==bid){try{STK_OWN.un&&STK_OWN.un()}catch(e){}STK_OWN={bid,rkey,un:null};STK_BID=bid;
    try{await be.stkBoardMake(bid,PARTY.id||'')}catch(e){/* 이미 있으면 그대로 써요 */}
    STK_OWN.un=be.stkWatch(bid,L=>stkOnOwn(rkey,bid,L),stkErr);if(typeof publishMyRoom==='function')publishMyRoom()}
  const code=VISIT||'',vb=code&&VROOM&&STK_BID_RE.test(String(VROOM.stkb||''))?VROOM.stkb:'';
  if(STK_V.bid!==vb||STK_V.code!==code){try{STK_V.un&&STK_V.un()}catch(e){}STK_V={bid:vb,code,un:null};
    if(code){const k='fridge-chef-stk:room:'+code;if(!ls('fridge-chef-stkvc:'+code)){const old=lsJ(k,[]);if(Array.isArray(old)&&old.length)stkLsSet('fridge-chef-stk-old:room:'+code,old);ls('fridge-chef-stkvc:'+code,'1')}
      if(vb)STK_V.un=be.stkWatch(vb,L=>stkOnVisit(code,vb,L),()=>{});else stkLsSet(k,[]);renderStk();try{renderRecent()}catch(e){}}}
}catch(e){}finally{STK_LOCK=false}}

/* 붙이기·지우기를 서버에도 */
const _stkStore0=stkStore;
stkStore=function(L){if(VISIT&&!stkCanEdit()){playSfx('error');toast('친구네 스티커는 구경만 할 수 있어요');return false}
  const prev=stkList(),ok=_stkStore0(L);if(!ok)return ok;const bid=VISIT?STK_V.bid:STK_OWN.bid;if(!bid||!BE||!BE.stkPut)return ok;
  const rkey=roomKey(),pi=new Set(prev.map(x=>x.id)),ni=new Set(L.map(x=>x.id));
  L.filter(x=>!pi.has(x.id)).forEach(s=>BE.stkPut(bid,stkNorm(s)).catch(stkErr));
  const gone=prev.filter(x=>!ni.has(x.id)).map(x=>x.id);if(gone.length){const dq=new Set(lsJ('fridge-chef-stkdel:'+rkey,[])||[]);gone.forEach(id=>dq.add(id));stkLsSet('fridge-chef-stkdel:'+rkey,[...dq]);
    gone.forEach(id=>BE.stkDel(bid,id).then(()=>{const q=new Set(lsJ('fridge-chef-stkdel:'+rkey,[])||[]);q.delete(id);stkLsSet('fridge-chef-stkdel:'+rkey,[...q])}).catch(stkErr))}
  return ok};
const _stkStart0=stkStart;stkStart=function(f){if(VISIT&&!stkCanEdit()){playSfx('error');toast('친구네 스티커는 구경만 할 수 있어요');return}return _stkStart0.apply(this,arguments)};
const _stkView0=stkOpenView;stkOpenView=function(){_stkView0.apply(this,arguments);const d=$('#stkVwDel');if(d)d.hidden=!stkCanEdit()};
const _renderStk0=renderStk;renderStk=function(){_renderStk0.apply(this,arguments);const ed=stkCanEdit(),acts=document.querySelector('#stkSec .stk-acts');if(acts)acts.hidden=!ed;
  const w=$('#stkWhere');if(w)w.textContent=VISIT?(ed?'우리 파티 스티커예요 · 파티원끼리 함께 붙이고 지울 수 있어요':`${(VROOM&&(VROOM.name||VROOM.nick&&VROOM.nick+'네 파티룸'))||'친구 파티룸'}의 음식 스티커 · 구경만 할 수 있어요`)
    :PARTY.id?'우리 파티 스티커 · 파티원끼리 함께 붙이고 지울 수 있고, 놀러 온 친구도 볼 수 있어요':'내 요리 스티커 · 놀러 온 친구도 볼 수 있어요 (붙이고 지우는 건 나만)';
  setTimeout(stkEnsure,0)};
/* 미니홈피 문서에 보드 이름 같이 올리기 */
const _myRoomData0=myRoomData;myRoomData=function(){const d=_myRoomData0.apply(this,arguments);if(STK_BID)d.stkb=STK_BID;return d};
const _rtStk=renderTown;renderTown=function(){_rtStk.apply(this,arguments);setTimeout(stkEnsure,0)};
setTimeout(stkEnsure,1200);setInterval(stkEnsure,5000);
