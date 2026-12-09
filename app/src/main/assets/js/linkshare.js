/* ── v175 앱을 쓰는 모든 사람이 같이 쓰는 「링크 → 레시피」 ──
   ① 공용 레시피 보관함(links): 누군가 Claude로 정리한 링크는 보관함에 남아서, 다른 사람이 같은 링크를 붙여 넣으면 바로(키 없이) 레시피가 들어와요.
   ② 공용 정리 부탁(asks): 아무도 정리한 적 없는 링크를 규칙으로 못 읽으면 부탁이 올라가고,
      「모든 사용자 부탁 정리」를 켜 둔 폰(Claude 키 있는 운영자 폰)이 앱을 열 때 정리해서 보관함에 올려요 → 부탁한 사람 폰에 자동으로 들어와요(앱이 열려 있으면 바로, 아니면 다음에 열 때).
   키는 운영자 폰 밖으로 나가지 않아요. 하루 처리 개수 제한(기본 40개)으로 요금이 새지 않게 해요. */
const LS_ASK='fridge-chef-asks-mine',LS_OP='fridge-chef-ask-op',LS_OPN='fridge-chef-ask-opn';
const lsLid=u=>'l_'+igHash('l:'+clKey(u))+igHash('m:'+clKey(u)).slice(0,4);
const lsMine=()=>igJ(LS_ASK,[])||[];
const lsMineSave=L=>{try{localStorage.setItem(LS_ASK,JSON.stringify(L.slice(-60)))}catch(e){}};
function lsApply(u,d,how){try{let rx=JSON.parse(d.rx);try{rx=socRx(rx)}catch(e){}const p=clEnsure(u);if(!p)return false;const nr=socApplyRx(p.id,rx);igRender();
  igMsg(`✓ ${how||'다른 사용자가 이미 정리해 둔'} 레시피를 가져왔어요: <b>${esc(nr?nr.name:rx.name)}</b> (재료 ${(rx.req||[]).length}개)`,1);playSfx('success');lsMineSave(lsMine().filter(x=>x.u!==u));return true}catch(e){return false}}
const lsAuto=p=>{try{return typeof lfIsAuto==='function'&&lfIsAuto(p)}catch(e){return false}};
const lsHow=d=>d.src==='bot'?'무료 정리 로봇이 정리한':d.src==='user'?'다른 사용자가 채워 준':'운영자 폰의 Claude가 정리한';
const LS_W=new Map();
async function lsWatch(u){const lid=lsLid(u);if(LS_W.has(lid))return;let be=null;try{be=await backend()}catch(e){return}if(!be||!be.linkWatch)return;
  const un=be.linkWatch(lid,d=>{if(d&&d.rx){try{un()}catch(e){}LS_W.delete(lid);const p=clFind(u);if(p&&p.rx&&!lsAuto(p))return;lsApply(u,d,lsHow(d));toast('🙋 부탁한 링크가 레시피로 채워져서 들어왔어요')}},()=>{});LS_W.set(lid,un)}
/* 링크를 붙여 넣었는데 규칙으로 못 읽었을 때: 보관함 → 없으면 부탁 */
{const _smL=igSmart;igSmart=async function(raw){const t=String(raw||'').trim(),u=(t.match(/https?:\/\/[^\s<>"']+/)||[])[0];
  if(u&&!/instagram\.com\/[\w.]+\/?(\?|$)/i.test(u)&&!/youtube\.com\/(channel|@|c\/|user\/)/i.test(u)){
    /* 먼저 보관함: Claude로 정리된 게 있으면 그걸 바로 */
    try{const be=await backend();const d=be&&be.linkGet?await be.linkGet(lsLid(u)):null;if(d&&d.rx&&(d.src==='claude'||d.src==='bot'||d.src==='user')){const p0=clFind(u);if(!(p0&&p0.rx)||lsAuto(p0)){igMsg('공용 레시피 보관함에서 찾는 중…',1);if(lsApply(u,d))return}}}catch(e){}}
  return _smL.apply(this,arguments)}}
/* claudelink의 「못 읽음」 안내(키 없음)에 모든 사용자 공용 부탁을 함께 */
{const _of2=clOffer;clOffer=function(u,p,why){_of2.apply(this,arguments);(async()=>{try{const be=await backend();if(!be||!be.askAdd)return;const pp=p||clEnsure(u);
    await be.askAdd(lsLid(u),{k:clKey(u),url:u,cap:pp&&pp.cap&&pp.cap!==u?pp.cap:'',img:pp&&igIsImg(pp.img)&&/^https:/.test(pp.img)?pp.img:''});
    const L=lsMine().filter(x=>x.u!==u);L.push({u,ts:Date.now()});lsMineSave(L);lsWatch(u);
    const m=$('#igQMsg');m&&m.insertAdjacentHTML('beforeend','<span class="ls-ask"><br>🙋 「다같이 채우기」 목록에 올렸어요. 누군가(나 포함) 채우면 이 글에 레시피가 자동으로 들어와요(앱을 다시 열 때도 확인해요).</span>')}catch(e){}})()}}
/* 키가 있는 폰이 정리에 성공하면 보관함에도 올려서 다른 사람도 바로 쓰게 */
{const _cc=clClaude;clClaude=async function(u,p){const rx=await _cc.apply(this,arguments);try{const be=await backend();be&&be.linkSet&&be.linkSet(lsLid(u),{k:clKey(u),url:u,rx:JSON.stringify(rx),name:rx.name,src:'claude'})}catch(e){}return rx}}
/* 앱을 열 때: 내가 부탁해 둔 링크가 정리됐는지 확인 */
setTimeout(async()=>{const L=lsMine();if(!L.length)return;let be=null;try{be=await backend()}catch(e){return}if(!be||!be.linkGet)return;
  for(const x of L.slice(-15)){try{const d=await be.linkGet(lsLid(x.u));if(d&&d.rx){const p=clFind(x.u);if(!(p&&p.rx)||lsAuto(p))lsApply(x.u,d,lsHow(d))}else if(Date.now()-x.ts<7*864e5)lsWatch(x.u)}catch(e){}}},3500);
/* ── 운영자 폰: 모든 사용자 부탁 정리 (설정에서 켜야 해요) ── */
let LS_OPBUSY=false,LS_OPUN=null;
const lsOpOn=()=>{try{return localStorage.getItem(LS_OP)==='1'&&!!getKey()}catch(e){return false}};
function lsOpCount(add){const d=new Date().toISOString().slice(0,10);let o=igJ(LS_OPN,{})||{};if(o.d!==d)o={d,n:0};if(add){o.n+=add;try{localStorage.setItem(LS_OPN,JSON.stringify(o))}catch(e){}}return o.n}
async function lsOpRun(be,L){if(LS_OPBUSY||!lsOpOn())return;LS_OPBUSY=true;try{for(const a of L){if(lsOpCount(0)>=40)break;if(!a||a.fail&&(+a.tries||0)>=2||!/^https?:\/\//.test(a.url||''))continue;
      const ex=await be.linkGet(a.id).catch(()=>null);if(ex&&ex.rx&&(ex.src==='claude'||ex.src==='bot'||ex.src==='user')){await be.askDel(a.id).catch(()=>{});continue}
      lsOpCount(1);try{const rx=await clClaude(a.url,{cap:a.cap||'',img:a.img||''});await be.linkSet(a.id,{k:a.k,url:a.url,rx:JSON.stringify(rx),name:rx.name,src:'claude'});await be.askDel(a.id);toast(`🌐 사용자 부탁: '${rx.name}' 정리했어요`)}
      catch(e){await be.askFail(a.id,a,errText(e)).catch(()=>{})}
      await new Promise(r=>setTimeout(r,1500))}}catch(e){}finally{LS_OPBUSY=false}}
async function lsOpWatch(){if(!lsOpOn()){try{LS_OPUN&&LS_OPUN()}catch(e){}LS_OPUN=null;return}if(LS_OPUN)return;let be=null;try{be=await backend()}catch(e){return}if(!be||!be.askWatch)return;
  LS_OPUN=be.askWatch(L=>{lsOpPaint(L.length);lsOpRun(be,L)},()=>{})}
function lsOpPaint(n){const el=$('#lsOpStat');if(el)el.textContent=`기다리는 부탁 ${n}개 · 오늘 정리 ${lsOpCount(0)}/40개`}
setInterval(lsOpWatch,5000);setTimeout(lsOpWatch,2500);
/* 설정: Claude 키가 있을 때만 보이는 「모든 사용자 부탁 정리」 */
function lsOpUI(){const k=getKey();let el=$('#lsOpBox');const host=$('#igCfg')||$('#igSec');if(!host)return;
  if(!k){el&&el.remove();return}if(!el){host.insertAdjacentHTML('beforeend',`<div id="lsOpBox" class="ls-op"><label class="t-caption"><input type="checkbox" id="lsOpChk"> 🌐 모든 사용자의 정리 부탁을 이 폰의 Claude 키로 정리하기 (운영자용 · 하루 40개까지)</label><p class="t-caption" id="lsOpStat"></p></div>`);el=$('#lsOpBox')}
  const c=$('#lsOpChk');if(c)c.checked=localStorage.getItem(LS_OP)==='1'}
document.addEventListener('change',e=>{if(e.target.id!=='lsOpChk')return;try{localStorage.setItem(LS_OP,e.target.checked?'1':'0')}catch(x){}playSfx('tap');lsOpWatch()});
{const _rl=igRender;igRender=function(){const x=_rl.apply(this,arguments);try{lsOpUI()}catch(e){}return x}}
