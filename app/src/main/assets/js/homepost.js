/* ── v120 홈 「게시물」 손보기 ──
   ① 글 쓰는 칸(주소 · 캡션 붙여 넣기 · 한마디 · 올리기)은 접어 두고, 「✏️ 글쓰기」를 눌러야 펼쳐져요. 올리고 나면 다시 접혀요.
   ② 올라온 게시물마다 작게 「💬 댓글」: 눌러서 펼치면 댓글을 보고 남길 수 있어요.
      파티 중이면 파티 문서(cmt)에 저장돼서 파티원 모두가 같이 보고 남겨요(소셜 레시피 댓글과 같은 저장 방식). 혼자면 이 폰에만 남아요. */
let HPW=false;const HPC=new Set();/* 펼쳐 둔 댓글 칸 */
(function(){const f=$('#mhPostForm');if(!f||$('#mhWriteBtn'))return;
  f.insertAdjacentHTML('beforebegin','<div class="hp-wrow"><button type="button" class="chip hp-write" id="mhWriteBtn" aria-expanded="false" aria-controls="mhPostForm">✏️ 글쓰기</button></div>')})();
function hpForm(){const f=$('#mhPostForm'),b=$('#mhWriteBtn');if(!f||!b)return;const vis=typeof VISIT!=='undefined'&&!!VISIT;
  b.closest('.hp-wrow').hidden=vis;f.hidden=vis||!HPW;b.setAttribute('aria-expanded',String(HPW&&!vis));b.textContent=HPW?'✕ 글쓰기 닫기':'✏️ 글쓰기'}
document.addEventListener('click',e=>{if(!e.target.closest('#mhWriteBtn'))return;HPW=!HPW;playSfx(HPW?'select':'tap');hpForm();
  if(HPW){const t=$('#mhPostForm textarea')||$('#mhPostTx');t&&setTimeout(()=>t.focus({preventScroll:true}),50);const f=$('#mhPostForm');f&&fxPop(f)}});
/* 올리기가 끝나 칸이 비면 다시 접어요 */
document.addEventListener('submit',e=>{if(e.target.id!=='mhPostForm')return;const f=e.target;let n=0;const t=setInterval(()=>{n++;
  const empty=[...f.querySelectorAll('textarea,input[type=text],input:not([type])')].every(x=>!x.value.trim());if(empty&&HPW){HPW=false;hpForm();clearInterval(t)}else if(n>40)clearInterval(t)},500)});

/* ── ② 게시물 댓글 ── */
const hpKey=id=>'p'+igHash(String(id));
function hpCmtHTML(id){const k=hpKey(id),n=cmtList(k).length,open=HPC.has(id);
  return `<details class="cy-cmt" data-hpid="${esc(id)}"${open?' open':''}><summary>💬 댓글${n?` <b>${n}</b>`:''}</summary>
    <ul class="sc-list">${cmtHTML(k)}</ul><form class="sc-f hp-cf"><input type="text" class="sc-in" maxlength="200" placeholder="댓글 남기기" aria-label="댓글"><button type="submit" class="chip">남기기</button></form></details>`}
function hpPaint(){const fd=$('#mhFeed');if(!fd)return;
  const all=roomPosts().slice().sort((a,b)=>(b.ts||0)-(a.ts||0)),L=(typeof postDay!=='undefined'&&postDay)?all.filter(p=>dayKey(p.ts)===postDay):all;
  fd.querySelectorAll('article.cy-post').forEach((a,i)=>{const p=L[i];if(!p||!p.id)return;const old=a.querySelector('.cy-cmt');const h=hpCmtHTML(p.id);
    if(old){if(old.dataset.sig===h)return;const keep=old.querySelector('.sc-in');const v=keep&&keep.value;const foc=keep&&document.activeElement===keep;
      old.outerHTML=h;const nw=a.querySelector('.cy-cmt');nw.dataset.sig=h;if(v){const ni=nw.querySelector('.sc-in');ni.value=v;foc&&ni.focus({preventScroll:true})}return}
    const foot=a.querySelector('.cy-foot');(foot||a.lastElementChild).insertAdjacentHTML('beforebegin',h);const nw=a.querySelector('.cy-cmt');nw&&(nw.dataset.sig=h)})}
{const _rpH=renderPosts;renderPosts=function(){_rpH.apply(this,arguments);try{hpForm();hpPaint()}catch(e){}}}
{const _cp=cmtPaint;cmtPaint=function(){_cp.apply(this,arguments);try{hpPaint()}catch(e){}}}
document.addEventListener('toggle',e=>{const d=e.target;if(!d.matches||!d.matches('.cy-cmt'))return;const id=d.dataset.hpid;d.open?HPC.add(id):HPC.delete(id);if(d.open)playSfx('select')},true);
document.addEventListener('submit',async e=>{const f=e.target.closest('.hp-cf');if(!f)return;e.preventDefault();const box=f.closest('.cy-cmt'),id=box.dataset.hpid,k=hpKey(id);
  const i=f.querySelector('.sc-in'),t=i.value.replace(/\s+/g,' ').trim().slice(0,200);if(!t){fxShake(i);playSfx('error');return}
  const cid='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),nick=String((typeof NICK!=='undefined'&&NICK)||'나').slice(0,12);i.value='';HPC.add(id);
  if(PARTY.id&&BE){const c={k,t,uid:BE.uid,by:nick,ts:Date.now()};CMT={...CMT,[cid]:c};cmtPaint();
    try{const ids=Object.entries(CMT).sort((a,b)=>(a[1].ts||0)-(b[1].ts||0)).map(x=>x[0]),W=[[['cmt',cid],c]];ids.slice(0,Math.max(0,ids.length-CMT_MAX)).forEach(x=>W.push([['cmt',x],undefined]));await (BE.socFields||BE.setFields)(PARTY.id,W);playSfx('success')}
    catch(x){const o={...CMT};delete o[cid];CMT=o;cmtPaint();i.value=t;playSfx('error');toast('댓글을 남기지 못했어요. 인터넷 연결을 확인해 주세요')}}
  else{const m=lsJ(CMT_L,{})||{};m[cid]={k,t,uid:'me',by:nick,ts:Date.now()};try{localStorage.setItem(CMT_L,JSON.stringify(m))}catch(x){}cmtPaint();playSfx('success')}});
document.addEventListener('click',async e=>{const b=e.target.closest('#mhFeed .cy-cmt [data-cmtdel]');if(!b)return;e.preventDefault();e.stopPropagation();const id=b.dataset.cmtdel;
  if(PARTY.id&&BE){const keep=CMT[id];const o={...CMT};delete o[id];CMT=o;cmtPaint();try{await (BE.socFields||BE.setFields)(PARTY.id,[[['cmt',id],undefined]]);playSfx('reject')}catch(x){CMT={...CMT,[id]:keep};cmtPaint();toast('지우지 못했어요')}}
  else{const m=lsJ(CMT_L,{})||{};delete m[id];try{localStorage.setItem(CMT_L,JSON.stringify(m))}catch(x){}cmtPaint();playSfx('reject')}},true);
try{renderPosts()}catch(e){}

/* ── v121 ── ① 게시물 위 달력은 없애고 늘 전체 게시물을 보여요 ② 꾸미기 ④ 이름 바꾸기 */
{const _rpC=renderPosts;renderPosts=function(){if(typeof postDay!=='undefined'&&postDay)postDay='';return _rpC.apply(this,arguments)}}
(function(){const s=document.querySelector('#dcGal .mh-char-t');if(!s)return;const b=s.querySelector('b'),c=s.querySelector('.t-caption');b&&(b.textContent='모두의 갤러리');c&&(c.textContent='캐릭터 · 미니룸 구경하기')})();
try{renderPosts()}catch(e){}

/* ── v122 ── ① 「글쓰기」 버튼을 게시물 목록 바로 위에 붙여요(글쓰기 칸 · 목록과 한 묶음)
   ② 메뉴추천 「↻ 다른 메뉴 추천」: 누른 버튼이 화면에서 그 자리에 그대로 있게 (전에는 목록이 바뀌며 화면 아래로 내려갔어요) */
(function(){const w=$('.hp-wrow'),f=$('#mhPostForm'),fd=$('#mhFeed');if(!w||!fd||w.parentElement.classList.contains('hp-box'))return;
  const box=document.createElement('div');box.className='hp-box';w.before(box);box.append(w);f&&box.append(f);box.append(fd)})();
(function(){const b=$('#shuf');if(!b)return;b.onclick=()=>{const y0=b.getBoundingClientRect().top;
  seed=(seed*7+13)%1000003;rdN=24;st.sel=null;render();playSfx&&playSfx('select');
  const fix=()=>{const d=b.getBoundingClientRect().top-y0;if(Math.abs(d)>1)window.scrollBy(0,d)};fix();requestAnimationFrame(fix);setTimeout(fix,120)}})();

/* ── v123 ──
   ① 「글쓰기」 버튼을 게시물 목록 맨 아래로(누르면 글쓰기 칸도 그 아래에서 펼쳐져요)
   ② 모두의 갤러리 › 캐릭터: 눌러도 크게 보기 창은 안 뜨고 그 자리에서 콩 점프, 꾹 누르면(0.6초) 그 캐릭터를 내 캐릭터로 바꿔요.
      「내가 올린 것」은 지우기 때문에 지금처럼 눌러서 창이 떠요. 미니룸 배경도 그대로예요. */
(function(){const box=$('.hp-box'),w=$('.hp-wrow'),f=$('#mhPostForm'),fd=$('#mhFeed');if(!box||!w||!fd)return;box.append(w);f&&box.append(f)})();
const GLP={t:0,id:'',done:false,x:0,y:0};
const galCharTile=e=>{const t=e.target.closest&&e.target.closest('#galSec .gal-t.is-char');return t&&typeof GAL_K!=='undefined'&&GAL_K!=='mine'?t:null};
function galJump(t){const im=t.querySelector('.gal-im');if(!im)return;im.classList.remove('gal-jump');void im.offsetWidth;im.classList.add('gal-jump');playSfx('tap')}
function galApply(t){const g=(typeof GAL!=='undefined'?GAL:[]).find(x=>x.id===t.dataset.gal);if(!g||!g.img)return;
  const c=AVATAR.clean({img:g.img});if(!c||!c.img){toast('이 그림은 캐릭터로 쓸 수 없어요');playSfx('error');return}
  try{localStorage.setItem('fridge-chef-avatar-prev',JSON.stringify(MYAVA))}catch(x){}
  MYAVA=c;saveAva();typeof renderChar==='function'&&renderChar();typeof renderParty==='function'&&renderParty();
  const im=t.querySelector('.gal-im');im&&(im.classList.remove('gal-jump'),void im.offsetWidth,im.classList.add('gal-jump','gal-got'));setTimeout(()=>im&&im.classList.remove('gal-got'),900);
  playSfx('success');navigator.vibrate&&navigator.vibrate(30);toast(`${String(g.nick||'익명').slice(0,10)}님의 캐릭터를 내 캐릭터로 바꿨어요`)}
document.addEventListener('pointerdown',e=>{const t=galCharTile(e);if(!t)return;clearTimeout(GLP.t);GLP.id=t.dataset.gal;GLP.done=false;GLP.x=e.clientX;GLP.y=e.clientY;
  t.classList.add('gal-hold');GLP.t=setTimeout(()=>{GLP.done=true;t.classList.remove('gal-hold');galApply(t)},600)},true);
const glpEnd=()=>{clearTimeout(GLP.t);document.querySelectorAll('.gal-t.gal-hold').forEach(x=>x.classList.remove('gal-hold'))};
document.addEventListener('pointermove',e=>{if(GLP.t&&Math.hypot(e.clientX-GLP.x,e.clientY-GLP.y)>10)glpEnd()},true);
document.addEventListener('pointerup',glpEnd,true);document.addEventListener('pointercancel',glpEnd,true);
document.addEventListener('contextmenu',e=>{if(galCharTile(e))e.preventDefault()},true);
document.addEventListener('click',e=>{const t=galCharTile(e);if(!t)return;e.preventDefault();e.stopPropagation();if(GLP.done&&GLP.id===t.dataset.gal){GLP.done=false;return}galJump(t)},true);
(function(){const s=$('#galSec');if(!s)return;const p=s.querySelector('.gal-up');p&&p.insertAdjacentHTML('afterend','<p class="t-caption gal-tip">캐릭터를 누르면 콩 점프 · 꾹 누르면 내 캐릭터로 바꿔요</p>')})();
{const _gr=galRender;galRender=function(){_gr.apply(this,arguments);const tip=$('#galSec .gal-tip');tip&&(tip.hidden=GAL_K!=='char');
  document.querySelectorAll('#galGrid .gal-t.is-char').forEach(b=>b.setAttribute('aria-label',(b.getAttribute('aria-label')||'').replace(' 크게 보기',GAL_K==='mine'?' 크게 보기':' · 꾹 누르면 내 캐릭터로')))}}
