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
    el.textContent=SP_ERR?`🔴 파티원에게 아직 안 보여요 · ${SP_ERR}`:SP_OK?`🟢 파티원과 같이 보는 중 · 스티커 ${L.length}개 (나 ${mine} · 파티원 ${oth})`:'⏳ 파티 스티커를 불러오는 중…'}catch(e){}}
{const _on=stkOnOwn;stkOnOwn=function(rkey,bid,list){try{if(STK_OWN.bid===bid&&PARTY.id&&rkey===PARTY.id){SP_OK=Date.now();SP_ERR='';const me=me_();
      for(const x of list||[])if(x&&x.id)SP_UID[x.id]=x.uid||'';
      const ids=new Set((list||[]).map(x=>x.id));if(SP_SEEN){const fresh=(list||[]).filter(x=>!SP_SEEN.has(x.id)&&x.uid&&x.uid!==me&&Date.now()-(+x.ts||0)<36e5);
        if(fresh.length){const n=String((PARTY.names||{})[fresh[0].uid]||'파티원').slice(0,10);toast(`${n}님이 음식 스티커를 붙였어요${fresh[0].name?` · ${String(fresh[0].name).slice(0,12)}`:''}`);try{playSfx('success')}catch(e){}}}
      SP_SEEN=ids}}catch(e){}const r=_on.apply(this,arguments);setTimeout(()=>{spMigrate();spNote()},0);return r}}
{const _se=stkErr;stkErr=function(e){try{const m=String(e&&(e.code||e.message)||'');if(PARTY.id)SP_ERR=/permission/i.test(m)?'Firebase 규칙을 새로 올려야 해요':'인터넷이 연결되면 올라가요';spNote()}catch(x){}return _se.apply(this,arguments)}}
{const _rs=renderStk;renderStk=function(){const r=_rs.apply(this,arguments);spNote();return r}}
setInterval(()=>{try{spMigrate()}catch(e){}},6000);
