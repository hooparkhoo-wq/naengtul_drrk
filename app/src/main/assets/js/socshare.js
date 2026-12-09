/* ── 소셜 팔로우 레시피를 파티원끼리 같이 보기 (v99) ──
   · 파티에 들어가 있으면 소셜 탭의 「팔로우한 계정」과 「가져온 레시피 글」(인스타 · 유튜브 · 블로그)을
     파티 문서(parties/{파티})의 soc 칸에 올려서 (v102: 냉장고·식단처럼 파티 문서에 같이 담아요 → Firebase 규칙을 새로 올리지 않아도 돼요) 파티원 모두의 소셜 탭 · 메뉴추천에 똑같이 보여요. 파티원만 보고 올리고 지울 수 있어요(firestore.rules).
   · 팔로우: 누가 팔로우하면 모두에게 팔로우가 생기고, 누가 언팔로우하면 모두에게서 빠져요(내 레시피로 저장한 글은 남아요).
   · 가져온 글: 레시피로 읽힌 글을 최근 80개까지 같이 봐요. 「이 글 숨기기」는 내 폰에서만 숨겨요.
   · 「레시피 형식으로 정리」(Claude 정리) 결과도 같이 봐요 → 한 사람이 정리하면 모두 정리된 모양으로 보여요.
   · 문서 이름: 'a_'+계정 해시 · 'p_'+글 해시. 이미 맞춰 본 문서는 'fridge-chef-socsh'에 기억해서
     (내가 지운 것 / 남이 지운 것)을 구별해요. 인터넷이 없을 때 바뀐 건 다음에 연결되면 맞춰요. */
const SSH_K='fridge-chef-socsh2',SSH_MAXP=60;
/* v163: 「이 글 숨기기」로 숨긴 글을 따로 기억해요 → 앱이 다시 읽느라 지운 글과 구별해서, 파티원이 나눠 준 레시피가 메뉴추천에서 사라지지 않게 */
let SSH_RESTORE=(()=>{try{return localStorage.getItem('fridge-chef-ssh-rs163')!=='1'}catch(e){return false}})();
const sshHid=()=>new Set(igJ('fridge-chef-ig-hid',[])||[]);
document.addEventListener('click',e=>{const hd=e.target.closest('[data-ighide],[data-igdhide]');if(!hd)return;try{const L=igJ('fridge-chef-ig-hid',[])||[];L.push(String(hd.dataset.ighide||hd.dataset.igdhide));localStorage.setItem('fridge-chef-ig-hid',JSON.stringify(L.slice(-500)))}catch(x){}},true);
let SSH={st:{r:0,w:0,err:'',nA:0,nP:0},pid:'',un:null,R:new Map(),ready:false,cached:true,busy:false,again:false,warn:false,rawA:'',rawP:'',pend:new Set(),gone:new Set()};
const sshAid=h=>'a_'+igHash('a:'+h),sshPid=id=>'p_'+igHash('p:'+id);
const sshRxs=rx=>rx?JSON.stringify(rx).slice(0,8000):'';
function sshHave(pid){const o=igJ(SSH_K,{});return new Set(o&&o.pid===pid&&Array.isArray(o.ids)?o.ids:[])}
function sshHaveSave(pid,set){try{localStorage.setItem(SSH_K,JSON.stringify({pid,ids:[...set].slice(-800)}))}catch(e){}}
function sshErr(e){const m=String(e&&(e.code||e.message)||'');if(SSH.warn)return;SSH.warn=true;setTimeout(()=>SSH.warn=false,/permission/i.test(m)?600000:20000);
  toast(/permission/i.test(m)?'소셜 레시피를 파티원과 나누지 못했어요. 파티에서 나갔다가 다시 들어와 보세요':'소셜 레시피 공유가 잠시 안 돼요. 인터넷이 연결되면 다시 맞춰요')}
const sshShareable=p=>!!(p&&p.id&&p.a&&(p.rx||igRecipe(p).r));
function sshAcctDoc(a){return {t:'a',h:a.h,feed:igHttps(a.feed)||'',nm:String(a.name||a.nm||'').slice(0,40)}}
function sshPostDoc(p){const bn=socIsBlog(p.a)?String((igJ(SOC_BLOGS,{})||{})[p.a]||'').slice(0,30):'';const low=typeof pgQ==='function'&&['temp','partial'].includes(pgQ(p).q);/* v180: 임시 · 불완전 레시피는 파티에 진짜처럼 공유하지 않아요 */const r=low?null:igRecipe(p).r;
  /* 원문 전체 대신 앱이 읽어 낸 레시피(rp)만 담아서 파티 문서를 가볍게 (글 하나 1~2KB) */
  const rp=r?JSON.stringify({name:r.name,time:r.time,diff:r.diff,tools:r.tools,tags:r.tags,req:r.req,opt:r.opt,point:r.point,steps:(r.steps||[]).slice(0,12),tip:r.tip||'',amt:r.amt||'',ingd:(r.ingd||[]).slice(0,20)}):'';
  return {t:'p',pid:String(p.id).slice(0,90),a:p.a,url:igHttps(p.url)||'',cap:String(p.cap||'').slice(0,300),
    img:igIsImg(p.img)&&/^https:/.test(p.img)?String(p.img).slice(0,1500):'',imgs:(Array.isArray(p.imgs)?p.imgs:[]).filter(u=>/^https:\/\//.test(u)).slice(0,3).map(u=>u.slice(0,1500)),
    rx:p.rx&&!p.rxp&&!low?sshRxs(p.rx).slice(0,6000):'',rp:rp.slice(0,6000),bn,pts:Math.floor(+p.ts||Date.now())}}
function sshRaw(){return [localStorage.getItem(IGK.a)||'',localStorage.getItem(IGK.p)||'']}

/* v104: 안전하게 맞추기 — 서버에 "없다"는 이유만으로는 절대 내 폰의 팔로우·글을 지우지 않아요.
   누가 언팔로우하면 그 계정 칸에 gone 표시(묘비)를 남기고, 그걸 본 파티원 폰에서만 빼요.
   (v102에서 '없으면 지움' 때문에 내 팔로우가 사라질 수 있었던 문제를 막아요) */
async function sshSync(){if(!SSH.pid||!SSH.ready||!BE||!BE.setFields)return;if(SSH.busy){SSH.again=true;return}SSH.busy=true;
  try{const pid=SSH.pid,R=SSH.R,have=sshHave(pid),me=BE.uid,W=[],nick=String((typeof NICK!=='undefined'&&NICK)||'멤버').slice(0,12),put=(id,d)=>{SSH.pend.add(id);W.push([['soc',id[0],id],{...d,uid:me,by:nick,ts:Date.now()}])},del=id=>{SSH.gone.add(id);W.push([['soc',id[0],id],undefined])};
    let A=igAccts(),P=igPosts(),chA=false,chP=false;const who=new Set(),newA=[],rxNew=[];let got=0;
    for(const id of [...SSH.pend])if(R.has(id))SSH.pend.delete(id);for(const id of [...SSH.gone])if(!R.has(id))SSH.gone.delete(id);
    const RL=new Map([...R].filter(([id])=>!SSH.gone.has(id)));
    /* ── 팔로우 계정 ── */
    const LA=new Map(A.map(a=>[sshAid(a.h),a])),deadH=new Set();
    for(const [id,d] of RL){if(d.t!=='a'||!/^[\w.]{1,30}$/.test(d.h||''))continue;
      if(d.gone){deadH.add(d.h);
        if(LA.has(id)&&have.has(id)&&!SSH.pend.has(id)){/* 파티원이 언팔로우했어요 */const h=d.h;A=A.filter(x=>x.h!==h);P=P.filter(p=>p.a!==h||igIsSaved(p));LA.delete(id);chA=chP=true;have.delete(id)}
        continue}
      if(LA.has(id)){have.add(id);const a=LA.get(id);if(!a.feed&&igHttps(d.feed)){a.feed=d.feed;chA=true}continue}
      if(have.has(id)){/* 내가 언팔로우했어요 → 묘비를 남기고 그 계정 글은 지워요 */put(id,{t:'a',h:d.h,gone:1});for(const [i2,d2] of RL)if(d2.t==='p'&&d2.a===d.h)del(i2);have.delete(id);continue}
      if(A.length>=IG_MAXA)continue;A.push({h:d.h,feed:igHttps(d.feed)||'',ok:0,err:'',...(d.nm?{name:d.nm}:{})});LA.set(id,A[A.length-1]);chA=true;have.add(id);if(d.uid!==me){newA.push(d.h);who.add(d.by)}}
    for(const [id,a] of LA){const d=RL.get(id);if((d&&!d.gone)||SSH.pend.has(id))continue;put(id,sshAcctDoc(a))}/* 서버에 없거나 묘비만 있으면 다시 올려요 */
    /* ── 가져온 글 ── */
    const LP=new Map(P.map(p=>[sshPid(p.id),p]));
    for(const [id,d] of RL){if(d.t!=='p')continue;const lp=LP.get(id);
      if(lp){have.add(id);const ls=sshRxs(lp.rx);
        if(d.rx&&d.rx!==ls&&(!lp.rx||lp.rxs===ls||typeof lfIsAuto==='function'&&lfIsAuto(lp))){try{lp.rx=JSON.parse(d.rx);lp.rxs=sshRxs(lp.rx);delete lp.rxp;try{lfMark(lp.id,false)}catch(x){}chP=true;rxNew.push(lp.id)}catch(e){}}
        else if(ls&&!lp.rxp&&ls!==d.rx&&lp.rxs!==ls){put(id,sshPostDoc(lp));lp.rxs=ls;chP=true}
        if(d.uid!==me&&d.by&&!lp.by&&lp.via==='party'){lp.by=d.by;chP=true}continue}
      if((have.has(id)&&(!SSH_RESTORE||sshHid().has(String(d.pid))))||deadH.has(d.a))continue;/* 내 폰에서 숨긴 글 · 언팔로우된 계정 글 (v163: 읽기 규칙을 바꾸며 지워졌던 파티원 글은 한 번 되살려요) */
      if(!d.pid||!/^[\w.]{1,30}$/.test(d.a||'')||typeof d.cap!=='string')continue;
      const np={id:String(d.pid),a:d.a,url:igHttps(d.url),cap:d.cap,img:igIsImg(d.img)?d.img:'',imgs:Array.isArray(d.imgs)?d.imgs.filter(u=>/^https:\/\//.test(u)):[],
        ts:+d.pts||+d.ts||Date.now(),got:Date.now(),seen:true,saved:'',via:'party',full:1,...(d.uid!==me&&d.by?{by:String(d.by).slice(0,12)}:{})};
      {const j=d.rx||d.rp;if(j){try{np.rx=JSON.parse(j);np.rxs=sshRxs(np.rx);if(!d.rx)np.rxp=1}catch(e){}}}if(!np.rx)continue;
      if(d.bn&&socIsBlog(d.a)){const M=igJ(SOC_BLOGS,{})||{};if(!M[d.a]){M[d.a]=String(d.bn).slice(0,30);igW(SOC_BLOGS,M)}}
      P.push(np);LP.set(id,np);chP=true;have.add(id);if(d.uid!==me){got++;who.add(d.by)}}
    /* 내가 가져온 레시피 글 중 아직 안 올린 것 (최근 것부터, 한 번에 20개씩) */
    const upN=[...RL.values()].filter(d=>d.t==='p').length;
    const mine=P.filter(p=>{const id=sshPid(p.id);return !RL.has(id)&&!have.has(id)&&!SSH.pend.has(id)&&p.a&&/^[\w.]{1,30}$/.test(p.a)&&!deadH.has(p.a)&&sshShareable(p)}).sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,Math.max(0,Math.min(20,SSH_MAXP-upN)));
    for(const p of mine){const id=sshPid(p.id);put(id,sshPostDoc(p));p.rxs=sshRxs(p.rx);chP=true}
    if(W.length){for(let i=0;i<W.length;i+=40){const part=W.slice(i,i+40);(BE.socFields||BE.setFields)(pid,part).then(()=>{SSH.st.w=Date.now();SSH.st.err='';sshHead()}).catch(e=>{part.forEach(([[,,id]])=>{SSH.pend.delete(id);SSH.gone.delete(id)});SSH.st.err=String(e&&(e.code||e.message)||'오류').slice(0,40);sshHead();sshErr(e)})}}
    if(chA)igW(IGK.a,A);if(chP){P.sort((a,b)=>(b.ts||0)-(a.ts||0));igW(IGK.p,P.slice(0,IG_MAXP))}sshHaveSave(pid,have);if(SSH_RESTORE){SSH_RESTORE=false;try{localStorage.setItem('fridge-chef-ssh-rs163','1')}catch(e){}}if(chP){try{IG_POOLSIG='';igPool();typeof render==='function'&&render()}catch(e){}}[SSH.rawA,SSH.rawP]=sshRaw();
    if(rxNew.length){const Q=igPosts();let m=0;for(const pid2 of rxNew){const q=Q.find(x=>x.id===pid2),nr=q&&igRecipe(q).r;if(!nr)continue;const i=socMyIdxOfPost(Q,q);if(i>=0){MY[i]={...nr,id:MY[i].id,img:MY[i].img||nr.img};m++}}if(m){saveMy();ALLING=null}}
    if(chA||chP){IG_POOLSIG='';igPool();typeof igRender==='function'&&igRender();typeof render==='function'&&(TAB==='recipe'||TAB==='insta')&&render()}sshHead();
    const by=[...who].filter(Boolean).map(x=>String(x).slice(0,8)).slice(0,2).join('·');
    if(newA.length||got)toast(`🤝 ${by||'파티원'}님이 ${newA.length?`요리 계정 ${newA.length}개를 팔로우`:''}${newA.length&&got?'하고 ':''}${got?`레시피 ${got}개를 공유`:''}했어요`)}
  catch(e){SSH.st.err='앱 오류: '+String(e&&e.message||e).slice(0,40);try{sshHead()}catch(x){}}finally{SSH.busy=false;if(SSH.again){SSH.again=false;setTimeout(sshSync,300)}}}

async function sshStart(force){const pid=PARTY.id||'';if(pid===SSH.pid&&!force)return;try{SSH.un&&SSH.un()}catch(e){}
  SSH={...SSH,pid,un:null,R:new Map(),ready:false,cached:true,pend:new Set(),gone:new Set(),t0:Date.now()};sshHead();if(!pid)return;
  let be=null;try{be=await backend()}catch(e){SSH.st.err='파티 서버 연결 실패';sshHead()}
  if(!be||!be.watch||SSH.pid!==pid){SSH.pid='';return}/* 다음 확인 때 다시 시도 */
  SSH.un=(be.watchSoc||be.watch)(pid,(d,fromCache)=>{if(SSH.pid!==pid||!d)return;const o=d.soc&&typeof d.soc==='object'?d.soc:{},R=new Map();
    for(const t of ['a','p']){const m=o[t]&&typeof o[t]==='object'?o[t]:{};for(const [id,v] of Object.entries(m))if(v&&typeof v==='object')R.set(id,{...v,t,id})}
    SSH.R=R;SSH.cached=!!fromCache;SSH.ready=true;SSH.st.r=Date.now();const live=[...R.values()].filter(x=>!x.gone);SSH.st.nA=live.filter(x=>x.t==='a').length;SSH.st.nP=live.length-SSH.st.nA;sshHead();sshSync();sshRescue(be,pid)},e=>{SSH.st.err=String(e&&(e.code||e.message)||'오류').slice(0,40);sshHead();sshErr(e)})}
/* v99 때 따로 올려 둔 공유 칸(parties/{파티}/soc)에 남아 있는 팔로우·레시피가 있으면, 한 번 가져와서 다시 맞춰요 (규칙을 올렸던 경우) */
let SSH_RESCUED='';
function sshRescue(be,pid){if(SSH_RESCUED===pid||!be.socWatch)return;SSH_RESCUED=pid;try{let un=null;un=be.socWatch(pid,L=>{try{un&&un()}catch(e){}if(!Array.isArray(L)||!L.length)return;
  let A=igAccts(),P=igPosts(),ch=0;const ha=new Set(A.map(a=>a.h)),hp=new Set(P.map(p=>p.id));
  for(const d of L){if(d.t==='a'&&/^[\w.]{1,30}$/.test(d.h||'')&&!ha.has(d.h)&&A.length<IG_MAXA){A.push({h:d.h,feed:igHttps(d.feed)||'',ok:0,err:'',...(d.nm?{name:d.nm}:{})});ha.add(d.h);ch++}}
  for(const d of L){if(d.t!=='p'||!d.pid||hp.has(d.pid)||!/^[\w.]{1,30}$/.test(d.a||'')||typeof d.cap!=='string')continue;const np={id:String(d.pid),a:d.a,url:igHttps(d.url),cap:d.cap,img:igIsImg(d.img)?d.img:'',imgs:Array.isArray(d.imgs)?d.imgs:[],ts:+d.pts||Date.now(),got:Date.now(),seen:true,saved:'',via:'feed',full:1};
    if(d.rx){try{np.rx=JSON.parse(d.rx)}catch(e){}}if(!np.rx&&!igRecipe(np).r)continue;P.push(np);hp.add(np.id);ch++}
  if(ch){igW(IGK.a,A);P.sort((a,b)=>(b.ts||0)-(a.ts||0));igW(IGK.p,P.slice(0,IG_MAXP));IG_POOLSIG='';igPool();igRender();toast(`예전에 공유해 둔 팔로우·레시피 ${ch}개를 되찾았어요`);sshSync()}},()=>{try{un&&un()}catch(e){}})}catch(e){}}
/* 내 폰에서 팔로우·글이 바뀌면 맞춰요 (4초마다 살짝 확인) */
setInterval(()=>{if((PARTY.id||'')!==SSH.pid){sshStart();return}if(!SSH.ready){if(SSH.pid&&Date.now()-(SSH.t0||0)>20000)sshStart(true);return}if(document.hidden)return;const [a,p]=sshRaw();if(a!==SSH.rawA||p!==SSH.rawP){SSH.rawA=a;SSH.rawP=p;sshSync()}},4000);
setTimeout(sshStart,1800);

/* 소셜 탭 위 안내 · 상세에 「파티원 ○○님이 가져온 레시피」 */
function sshHead(){const ph=document.querySelector('#pgInsta .phead');if(!ph)return;let el=$('#sshNote');
  if(!PARTY.id){el&&el.remove();return}if(!el){ph.insertAdjacentHTML('beforeend','<div class="ssh-note" id="sshNote"><p class="t-caption" id="sshT"></p><button type="button" class="chip" id="sshGo">↻ 파티원과 지금 맞추기</button></div>');el=$('#sshNote')}
  const S=SSH.st,t=$('#sshT');if(t)t.textContent=`🤝 ${PARTY.name?`'${PARTY.name}' `:''}파티원과 같이 봐요 · 같이 보는 계정 ${S.nA}개 · 레시피 ${S.nP}개 (내 폰: 팔로우 ${igAccts().length}개) · ${S.err?`⚠ 공유가 안 됐어요(${S.err})`:S.r?'연결됨':'연결 중…'} · 숨기기는 내 폰에서만`}
document.addEventListener('click',e=>{if(!e.target.closest('#sshGo'))return;playSfx('tap');SSH.rawA='';SSH.rawP='';SSH.pend=new Set();SSH.st.err='';
  if(!SSH.ready){sshStart(true);toast('파티에 연결하는 중이에요');return}sshSync().then(()=>toast(`파티원과 맞췄어요 · 계정 ${SSH.st.nA}개 · 레시피 ${SSH.st.nP}개`))});
{const _rds=renderDetail;renderDetail=function(e){_rds.apply(this,arguments);const r=e&&e.r,d=$('#detail');if(!r||!d||d.querySelector('.ssh-by'))return;
  const p=(r.ig||/instagram\.com|instagr\.am|youtu/i.test(r.src||'')||socIsBlog(r.from))?igPostOf(r):null;if(!p||!p.by)return;
  const a=d.querySelector('.ig-dacts');a&&a.insertAdjacentHTML('afterend',`<p class="t-caption ssh-by">🤝 파티원 <b>${esc(p.by)}</b>님이 가져온 레시피예요</p>`)}}
