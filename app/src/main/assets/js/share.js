/* ── ① 레시피를 파티 게시물로 공유  ② 모두의 갤러리(캐릭터·미니룸 배경 서로 구경) ── */

/* ════ ① 레시피 공유 ════
   게시물(kind:'recipe')에 레시피를 작게 묶어(rc, JSON 4000자 이하) 같이 올려요.
   파티원은 게시물에서 바로 「내 레시피로 저장」 → 냉장고 재료 매칭·계량 토글·타이머가 그대로 돼요. */
function shPack(r){const o={n:r.name,t:r.time,d:r.diff,tl:r.tools||[],tg:r.tags||[],req:r.req||[],opt:r.opt||[],st:(r.steps||[]).slice(0,15),tip:r.tip||'',pt:r.point||'',src:r.src||'',from:r.from||'',img:/^https:\/\//.test(r.img||'')?r.img:''};
  let s=JSON.stringify(o);while(s.length>4000&&o.st.length>1){o.st.pop();s=JSON.stringify(o)}if(s.length>4000){o.tip='';o.pt='';o.st=o.st.map(x=>x.slice(0,120));s=JSON.stringify(o)}return s.length<=4000?s:''}
function shUnpack(p){try{const o=JSON.parse(p.rc||'');if(!o||typeof o.n!=='string')return null;
  const raw={id:'my-sh-'+igHash(p.rc),name:o.n,time:o.t,diff:o.d,tools:o.tl,tags:o.tg,req:o.req,opt:o.opt,steps:o.st,tip:o.tip,point:o.pt,src:o.src,from:o.from,img:o.img};
  return {raw,r:norm(raw,0)}}catch(e){return null}}
function shRecipeHTML(p){const u=shUnpack(p);if(!u)return '';const {raw,r}=u;const look=r||{...raw,req:Array.isArray(raw.req)?raw.req:[],tags:[]};
  const fb=rpFallback(look),img=/^https:\/\//.test(raw.img||'')?raw.img:fb;let pc=null;if(r)try{const e=ev(r),t=r.req.length;pc=t?Math.round((t-e.reqMiss.length)/t*100):100}catch(e){}
  const saved=r&&MY.some(x=>x.id===r.id);
  return `<div class="sh-rc"><figure class="rph sh-ph${img===fb?' is-basic':''}" style="--rp-bg:${RP_BG[rpKind(look)]}"><img src="${esc(img)}" alt="${esc(raw.name)} 사진" loading="lazy" referrerpolicy="no-referrer" data-fb="${esc(fb)}" onerror="this.onerror=null;this.src=this.dataset.fb;this.parentNode.classList.add('is-basic')"></figure>
    <div class="sh-b"><b class="sh-n">${esc(raw.name)}</b><span class="t-caption">재료 ${(look.req||[]).length}개${raw.time?` · ${esc(String(raw.time))}분`:''}${raw.from?` · ${esc(/^▶/.test(raw.from)?raw.from:'@'+raw.from)}`:''}</span>
    ${pc!=null?`<span class="pill mt" style="--p:${pc}%">내 냉장고 재료 ${pc}%</span>`:''}
    <span class="sh-acts">${r?(saved?`<button type="button" class="chip" aria-pressed="true" data-shopen="${esc(r.id)}">저장됨 · 보기</button>`:`<button type="button" class="chip sh-take" data-shsave="${esc(p.id)}">${VISIT||(p.uid&&p.uid!=='me'&&!(typeof myUid==='function'&&p.uid===myUid()))?'레시피 가져가기':'내 레시피로 저장'}</button>`):''}${raw.src?`<a class="chip sh-src" href="${esc(raw.src)}" target="_blank" rel="noopener">${/youtu/i.test(raw.src)?'유튜브로 보기':/instagram\.com|instagr\.am/i.test(raw.src)?'인스타 원문 보기':'원문 보기'} ↗</a>`:''}</span></div></div>`}
async function shShare(r,say){if(!r)return;const rc=shPack(r);if(!rc){playSfx('error');toast('레시피가 너무 길어서 공유하지 못했어요');return}
  const post={kind:'recipe',day:roomTag('party'),text:(say||(`🍳 ${r.name} 레시피 공유해요`+(r.from?` (${/^▶/.test(r.from)?r.from:'@'+r.from})`:''))).slice(0,200),img:'',rc};
  try{if(PARTY.id){const be=await backend();await be.addPost(PARTY.id,post)}
    else{const L=localPosts();L.unshift({...post,id:Date.now().toString(36),uid:'me',name:NICK||'나',ts:Date.now()});ls('fridge-chef-posts',JSON.stringify(L.slice(0,30)))}
    playSfx('success');toast(`'${r.name}' 레시피를 게시물에 올렸어요. 내 홈피에 놀러 온 사람도 가져갈 수 있어요`);
    if(VISIT&&typeof goRoom==='function')await goRoom('');go('party');setSub('post');setTimeout(()=>{const a=document.querySelector('#mhFeed .cy-post');a&&fxPop(a)},120)}
  catch(e){playSfx('error');toast('공유하지 못했어요. 인터넷 연결을 확인해 주세요')}}
document.addEventListener('click',e=>{
  const s=e.target.closest('[data-shsave]');if(s){const p=roomPosts().find(x=>x.id===s.dataset.shsave);const u=p&&shUnpack(p);if(!u||!u.r){toast('이 레시피는 저장할 수 없어요');return}
    if(!MY.some(x=>x.id===u.r.id)){MY.unshift(u.r);saveMy();ALLING=null}playSfx('success');toast(VISIT?`'${u.r.name}' 레시피를 가져왔어요! 메뉴추천과 내 레시피에서 볼 수 있어요`:`'${u.r.name}'을(를) 내 레시피에 저장했어요`);fxPop(s);renderPosts();renderCats();return}
  const o=e.target.closest('[data-shopen]');if(o){playSfx('select');go('recipe');st.sel=o.dataset.shopen;render();setTimeout(()=>{const d=$('#detail');d&&d.scrollIntoView({block:'start'})},60);return}
  const g=e.target.closest('[data-igshare]');if(g){const p=igPosts().find(x=>x.id===g.dataset.igshare);const r=p&&igRecipe(p).r;if(!r){toast('레시피 형식이 아닌 글이에요');return}fxPop(g);shShare(r);return}
  const d=e.target.closest('[data-shrid]');if(d){const r=findR(d.dataset.shrid);fxPop(d);shShare(r)}});
// 레시피 상세에 「파티 게시물에 공유」
const _rdSh=renderDetail;renderDetail=function(e){_rdSh.apply(this,arguments);const ol=document.querySelector('#detail .steps');if(!e||!e.r||!ol||document.querySelector('#detail .sh-share'))return;
  ol.insertAdjacentHTML('afterend',`<button type="button" class="btn2 sh-share" data-shrid="${esc(e.r.id)}">파티 게시물에 공유</button>`)};

/* ════ ② 모두의 갤러리 ════
   Firestore 'gallery' 컬렉션: {uid,nick,kind:'char'|'room',img(data URL ≤200KB),code(내 파티룸 접속코드),likes:[uid],ts}
   로그인한 사용자 누구나 구경 · 올린 사람만 지우기 · 좋아요. 보기 싫은 그림은 「가리기」(이 폰에서만 숨김). */
const GAL_HIDE='fridge-chef-galhide',GAL_MAX_MINE=3;let GAL=[],GAL_K='char',GAL_UNSUB=null,GAL_ERR='',GAL_UID='',GAL_VID='';
const galHidden=()=>new Set(lsJ(GAL_HIDE,[]));
const galOk=v=>typeof v==='string'&&v.length<=200000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
$('#pgChar').insertAdjacentHTML('beforeend',`<section class="card gal-sec" id="galSec" aria-labelledby="galT">
  <div class="gal-head"><h3 class="t-title" id="galT">모두의 갤러리</h3><span class="t-caption" id="galCnt"></span></div>
  <p class="t-caption">냉털셰프 사용자들이 만든 캐릭터와 미니룸 배경을 서로 구경해요. 올린 그림은 <b>앱을 쓰는 모든 사람에게 공개</b>되고, 내가 올린 건 언제든 지울 수 있어요.</p>
  <div class="gal-tabs" role="group" aria-label="갤러리 종류"><button type="button" class="chip" data-galk="char" aria-pressed="true">캐릭터</button><button type="button" class="chip" data-galk="room" aria-pressed="false">미니룸</button><button type="button" class="chip" data-galk="mine" aria-pressed="false">내가 올린 것</button></div>
  <div class="gal-up"><button type="button" class="chip" id="galUpChar">내 캐릭터 올리기</button><button type="button" class="chip" id="galUpRoom">내 미니룸 배경 올리기</button></div>
  <div class="gal-grid" id="galGrid"></div></section>`);
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="galVw"><div class="modal gal-vw" role="dialog" aria-modal="true" aria-labelledby="galVwN">
  <figure class="gal-big"><img id="galVwImg" alt=""></figure><p class="gal-vw-t"><b id="galVwN"></b><span class="t-caption" id="galVwD"></span></p>
  <div class="stk-btns gal-vw-b"><button type="button" class="chip" id="galLike">♥ 좋아요</button><button type="button" class="chip" id="galVisit">이 사람 방 구경하기</button><button type="button" class="chip" id="galFriend">일촌 맺기</button>
    <button type="button" class="btn2" id="galHide">가리기</button><button type="button" class="btn2" id="galDel">지우기</button><button type="button" class="btn btn--primary" id="galClose">닫기</button></div></div></div>`);
async function galStart(){if(GAL_UNSUB)return;GAL_ERR='';galRender();
  try{const be=await backend();if(typeof be.galWatch!=='function')throw new Error('no');GAL_UID=be.uid||'';
    GAL_UNSUB=be.galWatch(L=>{GAL=(L||[]).filter(g=>g&&galOk(g.img)&&['char','room','furn','wall','floor','pet'].includes(g.kind));GAL_ERR='';galRender();if(GAL_VID)galPaintView()},err=>{GAL_ERR='갤러리를 불러오지 못했어요. (Firebase 규칙을 새로 게시했는지 확인해 주세요)';GAL_UNSUB=null;galRender()})||true}
  catch(e){GAL_ERR='갤러리는 인터넷(파티 기능) 연결이 필요해요.';galRender()}}
function galRender(){const G=$('#galGrid');if(!G)return;document.querySelectorAll('[data-galk]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.galk===GAL_K)));
  const H=galHidden();const L=GAL.filter(g=>GAL_K==='mine'?g.uid===GAL_UID:(g.kind===GAL_K&&!H.has(g.id)));
  $('#galCnt').textContent=GAL.length?`캐릭터 ${GAL.filter(g=>g.kind==='char').length} · 미니룸 ${GAL.filter(g=>g.kind==='room').length}`:'';
  if(GAL_ERR){G.className='gal-grid is-empty';G.innerHTML=`<p class="t-caption">${esc(GAL_ERR)}</p>`;return}
  if(!GAL_UNSUB&&!GAL.length){G.className='gal-grid is-empty';G.innerHTML='<p class="t-caption">불러오는 중…</p>';return}
  if(!L.length){G.className='gal-grid is-empty';G.innerHTML=`<p class="t-caption">${GAL_K==='mine'?'아직 올린 그림이 없어요. 위 버튼으로 내 캐릭터나 미니룸 배경을 올려 보세요.':'아직 올라온 그림이 없어요. 첫 번째로 올려 보세요!'}</p>`;return}
  G.className='gal-grid k-'+(GAL_K==='mine'?'mix':GAL_K);
  G.innerHTML=L.map(g=>`<button type="button" class="gal-t is-${g.kind}" data-gal="${esc(g.id)}" aria-label="${esc(g.nick||'익명')}님의 ${g.kind==='char'?'캐릭터':'미니룸'} 크게 보기"><span class="gal-im"><img src="${g.img}" alt="" loading="lazy"></span>
    <span class="gal-cap"><b>${esc(String(g.nick||'익명').slice(0,10))}</b>${g.likes.length?` · ♥${g.likes.length}`:''}</span></button>`).join('')}
async function galUp(kind,btn){const img=kind==='char'?(MYAVA&&MYAVA.img):(PARTY.id?PARTY.room:ls('fridge-chef-room'));
  if(!galOk(img)){playSfx('error');toast(kind==='char'?'먼저 위에서 내 캐릭터 이미지를 만들어 저장해 주세요':'먼저 파티 → 설정에서 미니룸 배경을 올려 주세요');fxShake(btn);return}
  if(!btn.dataset.arm){btn.dataset.arm='1';const t=btn.textContent;btn.dataset.t=t;btn.textContent='모두에게 공개돼요 · 한 번 더 누르면 올려요';playSfx('tap');setTimeout(()=>{if(btn.dataset.arm){btn.dataset.arm='';btn.textContent=btn.dataset.t}},5000);return}
  btn.dataset.arm='';btn.textContent=btn.dataset.t;
  try{const be=await backend();if(typeof be.galAdd!=='function')throw new Error('no');GAL_UID=be.uid||GAL_UID;
    /* v122: 한 사람당 개수 제한 없이 계속 올릴 수 있어요 (같은 그림만 다시 못 올려요) */
    if(GAL.some(g=>g.uid===GAL_UID&&g.img===img)){toast('이미 올린 그림이에요');return}
    if(kind==='room'&&typeof publishMyRoom==='function'){try{publishMyRoom(true)}catch(x){}}
    await be.galAdd({nick:String(NICK||'익명').slice(0,10),kind,img,code:kind==='room'&&typeof myCode==='function'?myCode():'',price:typeof GAL_UP_PRICE==='number'?GAL_UP_PRICE:undefined});
    playSfx('success');toast('갤러리에 올렸어요! 다른 사람들이 구경할 수 있어요');GAL_K=kind;galStart();galRender();const f=$('#galGrid .gal-t');f&&fxPop(f)}
  catch(e){playSfx('error');toast('올리지 못했어요. 인터넷 연결이나 Firebase 규칙을 확인해 주세요')}}
function galPaintView(){const g=GAL.find(x=>x.id===GAL_VID);if(!g){galClose();return}const mine=g.uid===GAL_UID,liked=g.likes.includes(GAL_UID);
  $('#galVwImg').src=g.img;$('#galVwImg').alt=`${g.nick||'익명'}님의 ${g.kind==='char'?'캐릭터':'미니룸 배경'}`;$('#galVw .gal-big').className='gal-big is-'+g.kind;
  $('#galVwN').textContent=`${g.nick||'익명'}님의 ${g.kind==='char'?'캐릭터':'미니룸'}`;$('#galVwD').textContent=new Date(g.ts).toLocaleDateString('ko-KR');
  $('#galLike').textContent=`♥ ${liked?'좋아요 취소':'좋아요'}${g.likes.length?' '+g.likes.length:''}`;$('#galLike').setAttribute('aria-pressed',String(liked));
  $('#galVisit').hidden=!g.code||mine;$('#galFriend').hidden=!g.code||mine||(typeof isFriend==='function'&&isFriend(g.code));$('#galHide').hidden=mine;$('#galDel').hidden=!mine;
  const d=$('#galDel');if(!d.dataset.arm)d.textContent='지우기'}
function galOpen(id){GAL_VID=id;$('#galDel').dataset.arm='';galPaintView();$('#galVw').classList.add('on');document.body.style.overflow='hidden';playSfx('select');fxPop($('#galVw .modal'))}
function galClose(){GAL_VID='';$('#galVw').classList.remove('on');if(!document.querySelector('.ov.on'))document.body.style.overflow=''}
$('#galSec').addEventListener('click',e=>{const k=e.target.closest('[data-galk]');if(k){GAL_K=k.dataset.galk;playSfx('select');fxPop(k);galRender();return}
  const t=e.target.closest('[data-gal]');if(t){galOpen(t.dataset.gal);return}});
$('#galUpChar').addEventListener('click',e=>galUp('char',e.currentTarget));$('#galUpRoom').addEventListener('click',e=>galUp('room',e.currentTarget));
$('#galClose').addEventListener('click',()=>{playSfx('tap');galClose()});
$('#galVw').addEventListener('click',e=>{if(e.target.id==='galVw')galClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#galVw').classList.contains('on'))galClose()});
$('#galLike').addEventListener('click',async e=>{const g=GAL.find(x=>x.id===GAL_VID);if(!g)return;const on=!g.likes.includes(GAL_UID);
  try{const be=await backend();await be.galLike(g.id,on);g.likes=on?[...new Set([...g.likes,GAL_UID])]:g.likes.filter(u=>u!==GAL_UID);playSfx(on?'success':'tap');fxPop(e.currentTarget);galPaintView();galRender()}catch(x){toast('좋아요를 누르지 못했어요')}});
$('#galVisit').addEventListener('click',()=>{const g=GAL.find(x=>x.id===GAL_VID);if(!g||!g.code)return;galClose();playSfx('select');go('party');setSub('home');goRoom(g.code)});
$('#galFriend').addEventListener('click',e=>{const g=GAL.find(x=>x.id===GAL_VID);if(!g||!g.code)return;friendAdd(g.code,g.nick);playSfx('success');toast(`${g.nick||'익명'}님과 일촌을 맺었어요 (파티 → 「일촌 파도타기」)`);fxPop(e.currentTarget);galPaintView();if(typeof renderVisitBar==='function')renderVisitBar()});
$('#galHide').addEventListener('click',()=>{const L=lsJ(GAL_HIDE,[]);L.push(GAL_VID);ls(GAL_HIDE,JSON.stringify(L.slice(-300)));playSfx('reject');toast('이 그림을 가렸어요 (이 폰에서만)');galClose();galRender()});
$('#galDel').addEventListener('click',async e=>{const b=e.currentTarget;if(!b.dataset.arm){b.dataset.arm='1';b.textContent='한 번 더 누르면 지워요';fxShake(b);playSfx('tap');return}
  try{const be=await backend();await be.galDel(GAL_VID);playSfx('reject');toast('갤러리에서 지웠어요');GAL=GAL.filter(g=>g.id!==GAL_VID);galClose();galRender()}catch(x){toast('지우지 못했어요')}});
// 캐릭터 탭을 열 때 갤러리를 불러와요
const _goGal=go;go=function(t){const r=_goGal.apply(this,arguments);if(t==='char')galStart();return r};
const _ssGal=setSub;setSub=function(k){const r=_ssGal.apply(this,arguments);if(k==='set'&&typeof galStart==='function')galStart();return r};// 갤러리는 이제 홈 › 설정 안에 있어요
if(TAB==='char')galStart();else galRender();

/* ── 홈피 게시물에 「인스타 레시피」 붙여 넣어 올리기 ──
   캡션을 레시피로 읽어(insta.js igRecipe) 레시피 게시물로 올려요. 내 홈피(파티룸)에 공개되어, 구경 온 사람이 「이 레시피 가져가기」로 가져갈 수 있어요. */
function mhRcPaint(){const t=$('#mhRcTx'),i=$('#mhPostTx');if(!t||!i)return;const on=mhKind==='recipe';t.hidden=!on;i.placeholder=on?'한마디 (선택 · 예: 이거 진짜 맛있어요!)':'한마디 (예: 냉털 김치찌개 성공!)'}
const _rpRc=renderPosts;renderPosts=function(){_rpRc.apply(this,arguments);mhRcPaint()};
document.addEventListener('submit',async e=>{if(e.target.id!=='mhPostForm'||mhKind!=='recipe')return;e.preventDefault();e.stopImmediatePropagation();
  const ta=$('#mhRcTx'),raw=ta.value.trim(),say=$('#mhPostTx').value.replace(/\s+/g,' ').trim().slice(0,200);
  const urls=raw.match(/https?:\/\/[^\s<>"']+/g)||[],url=urls.find(u=>/instagram\.com|instagr\.am/i.test(u))||urls[0]||'';let cap=raw.replace(/https?:\/\/[^\s<>"']+/g,'').trim();
  // 유튜브 영상 주소: 제목·설명란을 읽어 레시피로 (원문 = 그 영상)
  const vid=typeof ytVid==='function'?ytVid(urls.find(u=>/youtube\.com|youtu\.be/i.test(u))||''):'';let yt=null;
  if(vid){const b=e.submitter||$('#mhPostForm .chat-send');btnLoading(b,true);try{yt=await ytVideoInfo(vid)}catch(x){}btnLoading(b,false);
    if(yt&&(yt.title||yt.desc))cap=((yt.title||'')+'\n'+(yt.desc||'')+(cap?'\n'+cap:'')).trim();
    else if(cap.length<10){fxShake(ta);playSfx('error');toast('영상 내용을 읽지 못했어요. 영상 설명란을 복사해서 주소와 함께 붙여 넣어 주세요');return}}
  /* v433 인스타 게시물 · 릴스 주소만 붙여 넣어도: 이미 가져온 글이면 그 캡션을, 아니면 게시물을 읽어서 캡션 · 사진을 가져와요 */
  let igImg='',igH='';if(!vid&&cap.length<10&&url&&typeof igPostCode==='function'){const sc=igPostCode(url);if(sc){
    try{const ex=(typeof igPosts==='function'?igPosts():[]).find(p=>p&&p.url&&igPostCode(p.url)===sc&&String(p.cap||'').length>=10);if(ex){cap=String(ex.cap);igImg=ex.img||'';igH=ex.a||''}}catch(x){}
    if(cap.length<10&&typeof igPostFetch==='function'){const b=e.submitter||$('#mhPostForm .chat-send');btnLoading(b,true);try{const o=await igPostFetch(sc);if(o&&o.cap){cap=o.cap;igImg=o.img||'';igH=o.h||''}}catch(x){}btnLoading(b,false)}
    if(cap.length<10){fxShake(ta);playSfx('error');toast('게시물을 읽지 못했어요(비공개 계정이거나 인스타가 잠시 막았어요) · 캡션을 복사해서 주소와 함께 붙여 넣어 주세요');return}}}
  if(cap.length<10){fxShake(ta);playSfx('error');toast('유튜브 영상 주소나 인스타 게시물 캡션을 붙여 넣어 주세요');return}
  const h=(igH&&typeof IG_NOT_HANDLE!=='undefined'&&!IG_NOT_HANDLE.test(igH)?igH:'')||(!vid&&typeof igFeedHandle==='function'&&igFeedHandle(cap))||'me';
  const {r}=igRecipe({id:'mh'+Date.now(),a:h,cap,url:vid?`https://www.youtube.com/watch?v=${vid}`:igHttps(url.replace(/^http:/i,'https:')),img:vid?`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`:igImg});
  if(r&&vid){r.from=yt&&yt.name?'▶ '+yt.name:'';r.point=yt&&yt.name?`▶ ${yt.name} 유튜브 레시피`:'유튜브에서 가져온 레시피'}
  if(!r){fxShake(ta);playSfx('error');toast('재료와 만드는 법을 찾지 못했어요. 「재료:」, 「1.」처럼 적힌 캡션을 붙여 넣어 주세요');return}
  const b=e.submitter||$('#mhPostForm .chat-send');btnLoading(b,true);await shShare(r,say||`🍳 ${r.name} 레시피 올려요! 가져가세요`);btnLoading(b,false);ta.value='';$('#mhPostTx').value='';if(typeof publishMyRoom==='function')publishMyRoom()},true);
mhRcPaint();
