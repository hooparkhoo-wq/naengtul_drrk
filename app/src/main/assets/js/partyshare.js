/* ── 파티원끼리 같은 고양이 · 같은 홈피 BGM (v106) ──
   · 파티 문서(parties/{파티})의 share 칸에 { cat:{v,ts,by}, bgm:{v,ts,by} }를 올려서 모두 같은 걸 써요.
     cat.v = JSON {on, breed, img}(내 이미지 고양이면 작은 판 ≤6만 자) · bgm.v = music 폴더 곡 파일 이름('' = 없음)
   · 누가 고양이·홈피 BGM을 바꾸면 그게 파티 전체 것이 돼요(마지막에 바꾼 사람 것).
     처음 맞출 때는 파티에 이미 정해진 걸 따라가요(내 기본값이 남의 선택을 덮지 않게).
   · 파티에서는 내 미니룸에서도 파티 홈피 BGM이 나와요(음악을 꺼 둔 사람에게는 소리 없이 곡 이름만 보여요).
   · 맞춘 기록: 'fridge-chef-pshare' = {pid, cat, bgm}(마지막으로 맞춘 값) */
const PSH_K='fridge-chef-pshare';
let PSH={pid:'',un:null,R:{},D:null,busy:false};
const pshMeta=()=>{const o=lsJ(PSH_K,null);return o&&o.pid===PSH.pid?o:{pid:PSH.pid}};
const pshMetaSave=o=>{try{localStorage.setItem(PSH_K,JSON.stringify({...o,pid:PSH.pid}))}catch(e){}};
function pshLocal(k){if(k==='cat'){const c=catCfg();return JSON.stringify({on:c.on,breed:c.breed,img:c.breed==='custom'?(catPubImg()||''):''})}return rbMine()||''}
function pshApply(k,v,by){if(k==='cat'){let o=null;try{o=JSON.parse(v)}catch(e){return}if(!o)return;const raw=lsJ(CAT_KEY,null)||{};
    const breed=(CAT_NAME[o.breed]||(o.breed==='custom'&&o.img))?o.breed:'persian',img=typeof o.img==='string'&&/^data:image\/(png|webp);base64,/.test(o.img)?o.img:'';
    catSave({...raw,on:o.on!==false,breed,...(breed==='custom'?{custom:img,small:img}:{})});try{catSync()}catch(e){}
    by&&toast(`🐱 ${String(by).slice(0,8)}님이 파티 고양이를 ${o.on===false?'숨겼어요':breed==='custom'?'내 이미지 고양이로':`「${CAT_NAME[breed]}」로`} 바꿨어요`)}
  else{const f=rbOk(v)?v:'';ls('fridge-chef-roombgm',f||null);try{pubSig='';publishMyRoom()}catch(e){}try{rbFill()}catch(e){}try{rbSync();rbFoot()}catch(e){}
    by&&toast(f?`🎵 ${String(by).slice(0,8)}님이 홈피 BGM을 「${bgmTitle(f)}」로 바꿨어요`:`🎵 ${String(by).slice(0,8)}님이 홈피 BGM을 껐어요`)}}
async function pshSync(){if(!PSH.pid||!BE||PSH.busy)return;PSH.busy=true;
  try{const M=pshMeta(),W=[],me=BE.uid,nick=String((typeof NICK!=='undefined'&&NICK)||'멤버').slice(0,12);
    for(const k of ['cat']){/* v358 홈피 BGM은 재생 목록까지 함께 맞추는 rbgm(coinfarm v314) 하나로만 맞춰요 — 둘이 서로 덮어쓰던 문제 */const r=PSH.R[k],lv=pshLocal(k),was=M[k];
      if(r&&typeof r.v==='string'){
        if(r.v===lv){M[k]=lv;continue}
        if(was===undefined||was===lv){/* 내 쪽은 그대로 → 파티 것을 따라가요 */pshApply(k,r.v,was===undefined||r.uid===me?'':r.by);M[k]=pshLocal(k);continue}
        /* 내가 바꿨어요 → 파티 것으로 올려요 */W.push([['share',k],{v:lv,ts:Date.now(),uid:me,by:nick}]);M[k]=lv}
      else{W.push([['share',k],{v:lv,ts:Date.now(),uid:me,by:nick}]);M[k]=lv}}
    {const cs=PSH.R.codes&&typeof PSH.R.codes==='object'?PSH.R.codes:{},mc=typeof myCode==='function'?myCode():'';if(mc&&cs[me]!==mc&&PSH.sentCode!==mc){PSH.sentCode=mc;W.push([['share','codes',me],mc])}}
    pshMetaSave(M);if(W.length)await (BE.socFields||BE.setFields)(PSH.pid,W)}
  catch(e){}finally{PSH.busy=false}}
async function pshStart(){const pid=PARTY.id||'';if(pid===PSH.pid)return;try{PSH.un&&PSH.un()}catch(e){}PSH={pid,un:null,R:{},D:null,busy:false};if(!pid)return;
  let be=null;try{be=await backend()}catch(e){}if(!be||!be.watch||PSH.pid!==pid){PSH.pid='';return}
  PSH.un=(be.watchSoc||be.watch)(pid,(d,fromCache)=>{if(PSH.pid!==pid||!d||fromCache)return;PSH.R=d.share&&typeof d.share==='object'?d.share:{};PSH.D=d;pshSync();pgbSync();cmtFromDoc(d)},()=>{})}
setInterval(()=>{if((PARTY.id||'')!==PSH.pid){pshStart();return}if(!PSH.pid||document.hidden)return;const M=pshMeta();if(M.cat!==pshLocal('cat'))pshSync()},3000);
setTimeout(pshStart,2200);
/* 파티 미니룸(내 방)에서도 파티 홈피 BGM이 나와요 */
{const _rrs=rbRoomSong;rbRoomSong=function(){const v=_rrs.apply(this,arguments);if(v||VISIT)return v;return PARTY.id&&typeof TAB!=='undefined'&&TAB==='party'?rbMine():''}}

/* ── v107: 파티원끼리 방명록 같이 보기 ──
   파티원마다 내 홈피 접속코드가 따로 있어서 방명록도 따로였어요. 파티 문서 share.codes.{uid}=접속코드 로 서로의 코드를 알고,
   내 파티룸 방명록에는 파티원 모두의 방명록을 합쳐서 보여 줘요(최신 순). 새로 남기는 글은 지금처럼 내 방에 남아요.
   지우기: 내가 쓴 글, 내 방에 남겨진 글만 지울 수 있어요(다른 파티원 방에 남겨진 남의 글은 그 방 주인이 지워요). */
const PGB={subs:{},L:{}};
function pgbCodes(){const cs=PSH.R&&PSH.R.codes&&typeof PSH.R.codes==='object'?PSH.R.codes:{},names=PARTY.names||{},mc=typeof myCode==='function'?myCode():'';
  return [...new Set(Object.entries(cs).filter(([u,c])=>names[u]&&/^[A-Z0-9-]{3,16}$/.test(String(c))&&c!==mc).map(([,c])=>c))]}
async function pgbSync(){const want=PARTY.id?pgbCodes():[];for(const c of Object.keys(PGB.subs))if(!want.includes(c)){try{PGB.subs[c]()}catch(e){}delete PGB.subs[c];delete PGB.L[c]}
  if(!want.length){pgbPaint();return}let be=null;try{be=await roomBE()}catch(e){}if(!be||!be.watchGuest)return;
  for(const c of want){if(PGB.subs[c])continue;try{PGB.subs[c]=be.watchGuest(c,L=>{PGB.L[c]=(L||[]).map(g=>({...g,rc:c}));pgbPaint()},()=>{})}catch(e){}}}
function pgbPaint(){if(!VISIT){try{if(typeof pSub!=='undefined'&&pSub==='guest')renderGuest();renderRecent()}catch(e){}}}
{const _rg=renderGuest;renderGuest=function(){if(VISIT||!PARTY.id||!Array.isArray(MYGUEST)||!Object.keys(PGB.L).length)return _rg.apply(this,arguments);
  const keep=MYGUEST;MYGUEST=[...keep.map(g=>({...g,rc:myCode()})),...Object.values(PGB.L).flat()];try{_rg.apply(this,arguments)}finally{MYGUEST=keep}
  const h=$('#gbRoom');if(h)h.textContent=`${PARTY.name||'우리 파티'} 방명록 · 파티원 모두의 방명록을 같이 봐요`;
  /* 다른 파티원 방에 남겨진 남의 글은 지우기 버튼을 숨겨요 */
  const other=new Map(Object.values(PGB.L).flat().map(g=>[g.id,g]));document.querySelectorAll('#gbList [data-gbdel]').forEach(b=>{const g=other.get(b.dataset.gbdel);if(g){if(g.uid!==myUid())b.remove();else b.dataset.gbrc=g.rc}})}}
{const _rr=renderRecent;renderRecent=function(){if(VISIT||!PARTY.id||!Array.isArray(MYGUEST)||!Object.keys(PGB.L).length)return _rr.apply(this,arguments);
  const keep=MYGUEST;MYGUEST=[...keep,...Object.values(PGB.L).flat()];try{return _rr.apply(this,arguments)}finally{MYGUEST=keep}}}
document.addEventListener('click',async e=>{const b=e.target.closest('#gbList [data-gbdel][data-gbrc]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
  try{const be=await roomBE();await be.delGuest(b.dataset.gbrc,b.dataset.gbdel);playSfx('reject')}catch(x){toast('지우지 못했어요')}},true);

/* ── v107: 게시물에서 「사진 인증」 · 「메모」를 없애고 인스타·유튜브 레시피만 올려요 (예전 사진·메모 글도 안 보여요) ── */
{const _rp=roomPosts;roomPosts=function(){return _rp.apply(this,arguments).filter(p=>p&&p.kind==='recipe')}}
(function(){const f=$('#mhPostForm');if(!f)return;f.querySelectorAll('[data-kind="photo"],[data-kind="memo"]').forEach(b=>b.remove());
  const k=f.querySelector('[data-kind="recipe"]');if(k){k.setAttribute('aria-pressed','true');k.click()}const g=f.querySelector('.mh-kind');g&&(g.hidden=true)})();

/* ── v107: 소셜 레시피(인스타 · 유튜브 · 블로그)에 댓글 ──
   파티 중이면 파티 문서 cmt.{댓글id} = {k(레시피 열쇠), t(글), uid, by, ts} 로 파티원 모두가 같이 보고 남겨요(최근 300개).
   혼자면 이 폰('fridge-chef-soccmt')에만 남아요. 레시피 열쇠 = 원문 주소(없으면 글 id)라서, 파티원 폰의 같은 레시피에 같이 보여요.
   내가 쓴 댓글만 지울 수 있어요. */
const CMT_L='fridge-chef-soccmt',CMT_MAX=300;let CMT={};
const cmtKey=r=>{const s=String(r&&r.src||'').split('?')[0].replace(/\/+$/,'');return s?'k'+igHash(s):r&&r.igp?'k'+igHash(r.igp):''};
function cmtFromDoc(d){const m=d&&d.cmt&&typeof d.cmt==='object'?d.cmt:{};CMT=m;cmtPaint()}
const cmtAll=()=>PARTY.id?CMT:(lsJ(CMT_L,{})||{});
function cmtList(k){return Object.entries(cmtAll()).filter(([,c])=>c&&c.k===k&&typeof c.t==='string').map(([id,c])=>({...c,id})).sort((a,b)=>(a.ts||0)-(b.ts||0))}
function cmtHTML(k){const L=cmtList(k),me=PARTY.id&&BE?BE.uid:'me';
  return L.length?L.map(c=>`<li class="sc-i"><b>${esc(String(c.by||'멤버').slice(0,12))}</b><span class="sc-t">${esc(c.t)}</span><span class="t-caption">${typeof cyDate==='function'?cyDate(c.ts):''}</span>${c.uid===me?`<button type="button" class="btn--text sc-del" data-cmtdel="${esc(c.id)}">삭제</button>`:''}</li>`).join(''):'<li class="t-caption sc-empty">첫 댓글을 남겨 보세요!</li>'}
function cmtPaint(){const box=document.querySelector('#detail .soc-cmt');if(!box)return;const ul=box.querySelector('.sc-list'),n=box.querySelector('.sc-n');const k=box.dataset.ck;if(ul)ul.innerHTML=cmtHTML(k);if(n)n.textContent=cmtList(k).length||''}
{const _rdc=renderDetail;renderDetail=function(e){_rdc.apply(this,arguments);const r=e&&e.r,d=$('#detail');if(!r||!d||d.querySelector('.soc-cmt'))return;
  const soc=r.ig||/instagram\.com|instagr\.am|youtu/i.test(r.src||'')||(typeof socIsBlog==='function'&&socIsBlog(r.from));if(!soc)return;const k=cmtKey(r);if(!k)return;
  const html=`<section class="soc-cmt" data-ck="${esc(k)}"><h3 class="t-title">💬 댓글 <span class="sc-n">${cmtList(k).length||''}</span></h3><p class="t-caption">${PARTY.id?'파티원 모두가 같이 보고 남겨요.':'파티에 들어가면 파티원과 같이 볼 수 있어요. 지금은 이 폰에만 남아요.'}</p>
    <ul class="sc-list">${cmtHTML(k)}</ul><form class="sc-f"><input type="text" class="sc-in" maxlength="200" placeholder="댓글 남기기" aria-label="댓글"><button type="submit" class="chat-send">남기기</button></form></section>`;
  const tail=d.querySelector('.soc-free2,.ssh-by')||d.querySelector('.ig-dacts');const steps=d.querySelector('.db h3, .steps');
  (d.querySelector('.db')||d).insertAdjacentHTML('beforeend',html)}}
document.addEventListener('submit',async e=>{const f=e.target.closest('#detail .sc-f');if(!f)return;e.preventDefault();const i=f.querySelector('.sc-in'),t=i.value.replace(/\s+/g,' ').trim().slice(0,200);if(!t){fxShake(i);playSfx('error');return}
  const k=f.closest('.soc-cmt').dataset.ck,id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),nick=String((typeof NICK!=='undefined'&&NICK)||'나').slice(0,12);i.value='';
  if(PARTY.id&&BE){const c={k,t,uid:BE.uid,by:nick,ts:Date.now()};CMT={...CMT,[id]:c};cmtPaint();
    try{const ids=Object.entries(CMT).sort((a,b)=>(a[1].ts||0)-(b[1].ts||0)).map(x=>x[0]),W=[[['cmt',id],c]];ids.slice(0,Math.max(0,ids.length-CMT_MAX)).forEach(x=>W.push([['cmt',x],undefined]));await (BE.socFields||BE.setFields)(PARTY.id,W);playSfx('success')}
    catch(x){const o={...CMT};delete o[id];CMT=o;cmtPaint();i.value=t;playSfx('error');toast('댓글을 남기지 못했어요. 인터넷 연결을 확인해 주세요')}}
  else{const m=lsJ(CMT_L,{})||{};m[id]={k,t,uid:'me',by:nick,ts:Date.now()};try{localStorage.setItem(CMT_L,JSON.stringify(m))}catch(x){}cmtPaint();playSfx('success')}});
document.addEventListener('click',async e=>{const b=e.target.closest('#detail [data-cmtdel]');if(!b)return;e.stopPropagation();const id=b.dataset.cmtdel;
  if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='지울까요?';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='삭제'}},3000);return}
  if(PARTY.id&&BE){const keep=CMT[id];const o={...CMT};delete o[id];CMT=o;cmtPaint();try{await (BE.socFields||BE.setFields)(PARTY.id,[[['cmt',id],undefined]]);playSfx('reject')}catch(x){CMT={...CMT,[id]:keep};cmtPaint();toast('지우지 못했어요')}}
  else{const m=lsJ(CMT_L,{})||{};delete m[id];try{localStorage.setItem(CMT_L,JSON.stringify(m))}catch(x){}cmtPaint();playSfx('reject')}});
