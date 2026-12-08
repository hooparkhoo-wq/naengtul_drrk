/* ── v174 파티원 모두가 Claude 정리를 쓰는 방법 (키는 한 사람 폰에만) ──
   파티원이 붙여 넣은 링크를 규칙으로 못 읽으면 파티에 「정리 부탁」(soc.q)을 올려요.
   Claude API 키가 있는 파티원의 폰은 앱이 열려 있을 때 그 부탁을 받아 자기 키로 Claude에게 읽혀서(캡처 포함)
   부탁한 사람의 그 글에 레시피를 붙여 파티에 올려요 → 부탁한 사람 · 다른 파티원 폰에 모두 레시피로 들어가요.
   키 자체는 그 사람 폰 밖으로 나가지 않아요. */
const CLQ_DONE=new Set();let CLQ_BUSY=false,CLQ_UN=null,CLQ_PID='';
const clqId=u=>'q_'+igHash('q:'+clKey(u));
async function clAsk(u,p){try{if(!PARTY||!PARTY.id||!p)return false;const be=await backend();if(!be||!be.setFields)return false;
  const d={url:String(u).slice(0,600),pid:String(p.id).slice(0,90),a:/^[\w.]{1,30}$/.test(p.a||'')?p.a:'me',cap:String(p.cap&&p.cap!==u?p.cap:'').slice(0,3000),img:igIsImg(p.img)&&/^https:/.test(p.img)?String(p.img).slice(0,1500):'',uid:be.uid,by:String((typeof NICK!=='undefined'&&NICK)||'멤버').slice(0,12),ts:Date.now()};
  await be.setFields(PARTY.id,[[['soc','q',clqId(u)],d]]);return true}catch(e){return false}}
/* claudelink의 「키 없음」 안내에 파티 부탁을 함께 */
{const _of=clOffer;clOffer=function(u,p,why){_of.apply(this,arguments);if(getKey()||!PARTY||!PARTY.id)return;const pp=p||clEnsure(u);
  clAsk(u,pp).then(ok=>{if(!ok)return;const m=$('#igQMsg');m&&m.insertAdjacentHTML('beforeend','<span class="cl-ask"><br>🤝 파티에 「정리 부탁」도 올렸어요. Claude 키를 넣어 둔 파티원이 앱을 열면 자동으로 정리돼서 모두의 레시피로 들어와요.</span>')})}}
/* 키가 있는 폰: 부탁 처리 */
async function clqRun(be,pid,Q){if(CLQ_BUSY||!getKey())return;CLQ_BUSY=true;let n=0;
  try{for(const [qid,q] of Q){if(n>=3||CLQ_PID!==pid)break;if(CLQ_DONE.has(qid)||!q||q.fail||!/^https?:\/\//.test(q.url||'')||!q.pid)continue;CLQ_DONE.add(qid);n++;
      let rx=null,err='';try{rx=await clClaude(q.url,{cap:q.cap||'',img:q.img||''})}catch(e){err=String(errText(e)||'정리 실패').slice(0,60)}
      if(rx){const doc={t:'p',pid:q.pid,a:q.a||'me',url:igHttps(q.url)||'',cap:String(q.cap||q.url).slice(0,300),img:q.img||'',imgs:[],rx:sshRxs(rx).slice(0,6000),rp:'',bn:'',pts:Math.floor(+q.ts||Date.now()),uid:be.uid,by:String((typeof NICK!=='undefined'&&NICK)||'멤버').slice(0,12),ts:Date.now()};
        await be.setFields(pid,[[['soc','p',sshPid(q.pid)],doc],[['soc','q',qid],undefined]]);toast(`🤝 ${q.by||'파티원'}님 부탁: '${rx.name}' 정리해서 파티에 올렸어요`)}
      else await be.setFields(pid,[[['soc','q',qid],{...q,fail:1,err}]]);
      await new Promise(r=>setTimeout(r,1500))}}catch(e){}finally{CLQ_BUSY=false}}
async function clqWatch(){const pid=(PARTY&&PARTY.id)||'';if(pid===CLQ_PID)return;try{CLQ_UN&&CLQ_UN()}catch(e){}CLQ_UN=null;CLQ_PID=pid;if(!pid)return;
  let be=null;try{be=await backend()}catch(e){return}if(!be||!be.watch||CLQ_PID!==pid)return;
  CLQ_UN=be.watch(pid,d=>{if(!d||CLQ_PID!==pid)return;const q=d.soc&&d.soc.q&&typeof d.soc.q==='object'?d.soc.q:{};const Q=Object.entries(q).filter(([,v])=>v&&typeof v==='object');
    clqPaint(Q);if(Q.length&&getKey())clqRun(be,pid,Q)},()=>{})}
/* 소셜 탭 위 안내: 부탁이 몇 개 기다리는지 */
function clqPaint(Q){const ph=$('#sshNote');if(!ph)return;let el=$('#clqNote');const w=Q.filter(([,v])=>!v.fail).length;
  if(!w){el&&el.remove();return}if(!el){ph.insertAdjacentHTML('afterend','<p class="t-caption" id="clqNote"></p>');el=$('#clqNote')}
  el.textContent=getKey()?`🤖 파티원 정리 부탁 ${w}개 — 이 폰의 Claude 키로 정리하는 중이에요`:`🤖 Claude 정리를 기다리는 파티 부탁 ${w}개 — 키를 넣어 둔 파티원이 앱을 열면 정리돼요`}
setInterval(clqWatch,4000);setTimeout(clqWatch,1500);
/* ── 다른 앱에서 링크를 가져오기 ──
   · 안드로이드 앱(APK) · 안드로이드 홈 화면 앱: 인스타 · 유튜브의 「공유」 → 냉털 셰프를 고르면 바로 들어와요.
   · 아이폰 홈 화면 앱은 애플이 공유 목록에 넣는 걸 막아 둬서: 「링크 복사」 후 앱으로 돌아오면 「📋 복사한 링크 넣기」가 떠요(한 번 탭). */
function igShareIn(t){t=String(t||'').trim();if(!t)return;try{go('insta')}catch(e){}setTimeout(()=>{const b=$('#igPaste');if(b)b.value=t;igSmart(t)},250)}
window.igShareIn=igShareIn;
(function(){let tm=0,last='';const show=()=>{if(document.documentElement.dataset.ui==='big')return;let c=$('#clipIn');
    if(!c){document.body.insertAdjacentHTML('beforeend','<div id="clipIn" class="clip-in" hidden><button type="button" class="chip" id="clipGo">📋 복사한 링크 넣기</button><button type="button" class="clip-x" id="clipX" aria-label="닫기">✕</button></div>');c=$('#clipIn')}
    c.hidden=false;clearTimeout(tm);tm=setTimeout(()=>{c.hidden=true},15000)};
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')show()});setTimeout(show,1200);
  document.addEventListener('click',async e=>{if(e.target.closest('#clipX')){$('#clipIn').hidden=true;return}if(!e.target.closest('#clipGo'))return;$('#clipIn').hidden=true;
    let t='';try{t=await navigator.clipboard.readText()}catch(x){}
    const u=(String(t).match(/https?:\/\/[^\s<>"']+/)||[])[0];if(!u){toast('복사한 링크가 없어요. 인스타 · 유튜브에서 「공유 → 링크 복사」를 먼저 해 주세요');return}
    if(u===last){toast('방금 넣은 링크예요');return}last=u;playSfx('tap');igShareIn(t)})})();
