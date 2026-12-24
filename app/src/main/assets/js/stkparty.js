/* ── v234 음식 스티커 파티원과 같이 보기 ──
   ① 파티에 들어가기 전에 붙인 스티커('혼자 쓰기' 칸에 저장됨)를 파티 보드로 한 번 옮겨서, 파티원도 보게 해요(혼자 칸에도 그대로 남아요).
   ② 스티커 칸에 연결 상태를 한 줄로: 🟢 파티원과 같이 보는 중 · 스티커 N개(나 a · 파티원 b) / 🔴 못 올린 이유.
   ③ 파티원이 새 스티커를 붙이면 「○○님이 음식 스티커를 붙였어요」 알림. */
let SP_UID={},SP_SEEN=null,SP_OK=0,SP_ERR='';
function spMigrate(){try{if(!PARTY.id||VISIT)return;const f='fridge-chef-stkmig:'+PARTY.id;if(ls(f))return;if(!STK_OWN.bid||STK_OWN.rkey!==PARTY.id)return;
    const old=(lsJ('fridge-chef-stk:me',[])||[]).filter(x=>x&&x.id&&stkOkImg(x.img));ls(f,'1');if(!old.length)return;
    const cur=stkList(),ids=new Set(cur.map(x=>x.id)),add=old.filter(x=>!ids.has(x.id));if(!add.length)return;
    const L=[...cur,...add].sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,STK_MAX);if(stkStore(L)){renderStk();toast(`혼자 쓸 때 붙인 스티커 ${add.length}개를 파티에도 붙였어요`)}}catch(e){}}
function spNote(){try{const w=$('#stkWhere');if(!w||VISIT||!PARTY.id)return;let el=document.getElementById('stkSync');if(!el){w.insertAdjacentHTML('afterend','<p class="t-caption" id="stkSync"></p>');el=document.getElementById('stkSync')}
    const me=me_(),L=stkList();const mine=L.filter(x=>SP_UID[x.id]===me||!SP_UID[x.id]).length,oth=L.length-mine;
    el.classList.toggle('is-err',!!SP_ERR);el.textContent=SP_ERR?`🔴 파티원에게 아직 안 보여요 · ${SP_ERR}`:SP_OK?`🟢 파티원과 같이 보는 중 · 스티커 ${L.length}개 (나 ${mine} · 파티원 ${oth})`:'⏳ 파티 스티커를 불러오는 중…'}catch(e){}}
{const _on=stkOnOwn;stkOnOwn=function(rkey,bid,list){try{if(STK_OWN.bid===bid&&PARTY.id&&rkey===PARTY.id){SP_OK=Date.now();SP_ERR='';const me=me_();
      for(const x of list||[])if(x&&x.id)SP_UID[x.id]=x.uid||'';
      const ids=new Set((list||[]).map(x=>x.id));if(SP_SEEN){const fresh=(list||[]).filter(x=>!SP_SEEN.has(x.id)&&x.uid&&x.uid!==me&&Date.now()-(+x.ts||0)<36e5);
        if(fresh.length){const n=String((PARTY.names||{})[fresh[0].uid]||'파티원').slice(0,10);toast(`${n}님이 음식 스티커를 붙였어요${fresh[0].name?` · ${String(fresh[0].name).slice(0,12)}`:''}`);try{playSfx('success')}catch(e){}}}
      SP_SEEN=ids}}catch(e){}const r=_on.apply(this,arguments);setTimeout(()=>{spMigrate();spNote()},0);return r}}
{const _se=stkErr;stkErr=function(e){try{const m=String(e&&(e.code||e.message)||'');if(PARTY.id)SP_ERR=/permission/i.test(m)?'Firebase 규칙을 새로 올려야 해요':'인터넷이 연결되면 올라가요';spNote()}catch(x){}return _se.apply(this,arguments)}}
{const _rs=renderStk;renderStk=function(){const r=_rs.apply(this,arguments);spNote();return r}}
setInterval(()=>{try{spMigrate()}catch(e){}},6000);
/* ── v235 파티원 폰의 스티커 상태를 파티에 같이 적어요(진단용) ──
   party.stkst.{uid} = {v:앱 버전, n:폰에 있는 스티커, m:그중 서버에 올라간 것, e:마지막 오류, a:안드로이드 앱?, t:시각}
   → 내 스티커 칸에서 파티원마다 「앱 버전 · 폰 n개 · 올라감 m개 · 오류」를 보여 줘서, 어느 쪽이 막혔는지 바로 알 수 있어요.
   「스티커 다시 맞추기」: 내 폰 스티커를 전부 다시 올리고 파티 보드를 다시 연결해요. */
const SP_VER=(String((document.querySelector('script[src*="stkparty.js"]')||{}).src||'').match(/v(\d+)/)||[])[1]||'';
let SP_LASTE='',SP_PUBSIG='',SP_PUBT=0;
{const _se2=stkErr;stkErr=function(e){try{SP_LASTE=String(e&&(e.code||e.message)||'오류').slice(0,40)}catch(x){}return _se2.apply(this,arguments)}}
function spMine(){const me=me_(),L=stkList();return {n:L.length,m:L.filter(x=>SP_UID[x.id]===me).length}}
async function spPublish(force){try{if(!PARTY.id||VISIT||!SP_OK)return;const me=me_();if(!me)return;const {n,m}=spMine();const o={v:SP_VER,n,m,e:SP_LASTE,a:/; wv\)|Android.*Version\/\d/.test(navigator.userAgent)?1:0};
    const sig=JSON.stringify(o);if(!force&&sig===SP_PUBSIG&&Date.now()-SP_PUBT<6*36e5)return;SP_PUBSIG=sig;SP_PUBT=Date.now();const be=await backend();await be.setFields(PARTY.id,[[['stkst',me],{...o,t:Date.now()}]])}catch(e){}}
function spPeers(){try{if(!PARTY.id)return [];const me=me_(),S=(PARTY.__stkst)||{};return (PARTY.mem||Object.keys(PARTY.names||{})).filter(u=>u&&u!==me).map(u=>({u,n:String((PARTY.names||{})[u]||'파티원').slice(0,10),s:S[u]||null}))}catch(e){return []}}
let SP_DSIG=null;
{const _ar=applyRemote;applyRemote=function(d){let keep=null;try{if(d&&typeof d==='object'){PARTY.__stkst=d.stkst&&typeof d.stkst==='object'?d.stkst:{};
      /* 스티커 상태(stkst)만 바뀐 거면 「냉장고·식단을 바꿨어요」 안내를 띄우지 않아요 */const {stkst,ntc,bgmown,pmbox,rbgm,rbgmBy,updatedAt,updatedBy,...rest}=d;const sig=JSON.stringify(rest);if(SP_DSIG!==null&&sig===SP_DSIG){const pm=$('#putmsg');keep=pm?pm.textContent:null}SP_DSIG=sig}}catch(e){}
    const r=_ar.apply(this,arguments);try{if(keep!==null){const pm=$('#putmsg');if(pm)pm.textContent=keep}spNote2()}catch(e){}return r}}
function spNote2(){try{const base=document.getElementById('stkSync');if(!base||VISIT||!PARTY.id)return;let el=document.getElementById('stkPeers');if(!el){base.insertAdjacentHTML('afterend','<div class="t-caption" id="stkPeers"></div>');el=document.getElementById('stkPeers')}
    const P=spPeers();const cur=+SP_VER||0;
    el.innerHTML=P.map(p=>{const s=p.s;let t;if(!s)t='⚠️ 아직 확인 기록이 없어요 → 앱이 예전 버전일 수 있어요. 아이폰은 앱을 완전히 껐다 켜고, 안드로이드 앱은 새 APK로 다시 설치해야 해요';
      else{const old=+s.v&&+s.v<cur;const ago=Math.round((Date.now()-(+s.t||0))/6e4);t=`v${esc(String(s.v||'?'))}${s.a?' (안드로이드)':''} · 폰에 ${+s.n||0}개 · 올라감 ${+s.m||0}개${s.e?` · 오류: ${esc(s.e)}`:''} · ${ago<1?'방금':ago<60?ago+'분 전':Math.round(ago/60)+'시간 전'}`+(old?' · ⚠️ 예전 버전이에요':'')+((+s.n||0)>(+s.m||0)?' · ⚠️ 아직 못 올린 스티커가 있어요':'')}
      return `<p style="margin:2px 0">👤 ${esc(p.n)}: ${t}</p>`}).join('')+`<button type="button" class="btn--text" id="stkResync">🔄 스티커 다시 맞추기</button>`}catch(e){}}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#stkResync');if(!b)return;e.preventDefault();try{playSfx('tap')}catch(x){}
  try{const rk=roomKey();localStorage.removeItem('fridge-chef-stksync:'+rk);try{STK_OWN.un&&STK_OWN.un()}catch(x){}STK_OWN={bid:'',rkey:'',un:null};SP_OK=0;SP_LASTE='';SP_ERR='';ls('fridge-chef-stkmig:'+(PARTY.id||''),'');await stkEnsure();setTimeout(()=>{spPublish(true);spNote();spNote2()},2500);toast('스티커를 다시 맞추는 중이에요. 잠시 뒤 위 상태를 확인해 주세요')}catch(x){toast('다시 맞추지 못했어요. 인터넷 연결을 확인해 주세요')}});
{const _rs2=renderStk;renderStk=function(){const r=_rs2.apply(this,arguments);spNote2();return r}}
setInterval(()=>{spPublish(false)},20000);setTimeout(()=>spPublish(true),9000);
/* ── v236 큰 스티커는 올리기 전에 줄여요 ──
   아이폰에서 만든 스티커(PNG)는 서버 한도(30만 자)를 넘어 파티원에게 안 올라갔어요(서버가 거절 → 내 폰에만 보임).
   올리기 직전에 한도 안으로 줄이고, 폰에 있는 사본도 줄인 그림으로 바꿔요 → 예전에 붙인 스티커도 이제 파티원에게 보여요. */
function stkFit(img){return new Promise(ok=>{try{if(!img||img.length<=STK_LIM)return ok(img);const im=new Image();im.onload=()=>{try{const c=stkCv(im.naturalWidth||im.width,im.naturalHeight||im.height);c.getContext('2d').drawImage(im,0,0);ok(stkEncode(c))}catch(e){ok(img)}};im.onerror=()=>ok(img);im.src=img}catch(e){ok(img)}})}
function stkFixLocal(id,img){try{for(const k of Object.keys(localStorage)){if(!/^fridge-chef-stk:/.test(k)||/^fridge-chef-stk:room:/.test(k))continue;const L=lsJ(k,[]);if(!Array.isArray(L))continue;let ch=false;for(const x of L)if(x&&x.id===id&&x.img!==img){x.img=img;ch=true}if(ch)stkLsSet(k,L)}}catch(e){}}
const STK_FITW=new WeakSet();
setInterval(()=>{try{if(BE&&typeof BE==='object'&&BE.stkPut&&!STK_FITW.has(BE)){STK_FITW.add(BE);const put=BE.stkPut;BE.stkPut=async(bid,s)=>{let x=s;if(s&&s.img&&s.img.length>STK_LIM){const img=await stkFit(s.img);if(img!==s.img){x={...s,img};stkFixLocal(s.id,img)}}return put(bid,x)}}}catch(e){}},300);

/* v437 스티커가 파티원에게 안 올라갈 때만 이유를 한 줄로 보여 줘요(평소엔 숨김) */
{const st=document.createElement('style');st.textContent='html body #stkSync.is-err{display:block!important;color:#C0392B}';document.head.appendChild(st)}
