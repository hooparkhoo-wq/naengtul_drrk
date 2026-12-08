/* ── v127 인스타 계정을 주소만 붙여 넣어도 바로 연결 ──
   https://www.instagram.com/계정?hvrq=… · ?igsh=… 같은 공유 주소나 @계정만 붙여 넣으면,
   인스타의 공개 「프로필 퍼가기(embed)」 화면을 읽기 도우미(r.jina.ai)로 읽어 최근 게시물(사진 · 캡션)을 가져와요.
   RSS.app 피드를 따로 만들 필요가 없어요. 이 계정은 자동 확인 때마다 같은 방법으로 새 글을 받아요.
   (비공개 계정은 읽을 수 없어요. 이미 RSS 피드로 연결된 계정은 그대로 둬요.) */
const IGE=h=>`https://www.instagram.com/${h}/embed/`;
const igIsEmbed=u=>/^https:\/\/www\.instagram\.com\/[\w.]{1,30}\/embed\/?$/i.test(String(u||''));
const IGE_AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function igShortcode(id){try{let n=BigInt(id),s='';while(n>0n){s=IGE_AB[Number(n%64n)]+s;n/=64n}return s}catch(e){return ''}}
function igMediaTs(id){try{return Number(BigInt(id)>>23n)+1314220021721}catch(e){return 0}}
/* 캡션은 한 줄로 붙어 와서, 1. 2. · • 앞에서 줄을 다시 나눠요 */
const igEmbCap=c=>String(c||'').replace(/\\([\[\]()*_#])/g,'$1').replace(/\s+(?=(?:\d{1,2}[.)]|[•▪·]\s*)\s*[가-힣A-Za-z(])/g,'\n').replace(/\s+(?=(재료|양념|소스|만드는\s*법|레시피|순서)\s*[:：])/g,'\n').trim();
/* v130: 한 게시물에 레시피가 여러 개면(1. 2. … 가 다시 1.부터, 또는 • 목록이 「완성/끝」 뒤에 새로 시작) 레시피마다 따로 나눠요.
   레시피 이름은 순서 바로 앞의 짧은 구절(이모지 앞)에서 찾아요: 「…짱 좋을 듯! 명란 감자 베이글 🥔🥯 1.」 → 명란 감자 베이글 */
const IGE_EMO=/^[^\p{L}\p{N}]+$/u,IGE_END=/[.!?~…]$|(다|요|당|용|음|함|죠|듯|ㅋ|ㅎ|ㅠ|하고|하니|해서|는데|지만|니까|라서)[!.~…]*$/;
function igEmbTitle(pre){const W=pre.trim().split(/\s+/);let i=W.length-1;const T=[];while(i>=0&&IGE_EMO.test(W[i]))i--;
  for(;i>=0&&T.length<5;i--){const w=W[i];if(IGE_EMO.test(w)||!/[가-힣]/.test(w)&&T.length)break;if(IGE_END.test(w))break;T.unshift(w)}
  const t=T.join(' ').replace(/[^\p{L}\p{N}\s&+·-]/gu,'').trim();return t.length>=2&&t.length<=30?t:''}
function igEmbSplit(raw){const s=String(raw||'').replace(/\s+/g,' ');const st=[];let m;
  const re1=/(^|\s)1[.)]\s?(?=[가-힣A-Za-z(])/g;while((m=re1.exec(s)))st.push(m.index+m[1].length);
  const B=[...s.matchAll(/•/g)].map(x=>x.index);B.forEach((b,k)=>{if(k===0){if(!st.some(x=>Math.abs(x-b)<3))st.push(b);return}const gap=s.slice(B[k-1],b);
    const e=gap.search(/(완성|끝)[!.~ ]/);if(e>=0&&gap.length-e>14)st.push(b)});
  const S=[...new Set(st)].sort((a,b)=>a-b);if(S.length<2)return null;
  const out=[];S.forEach((a,k)=>{const pre=s.slice(k?S[k-1]:0,a),t=igEmbTitle(pre);const nx=S[k+1];let end=s.length;
    if(nx!==undefined){const nt=igEmbTitle(s.slice(a,nx));if(nt){const j=s.lastIndexOf(nt.split(' ')[0],nx);if(j>a)end=j}else end=nx}
    let body=s.slice(a,end).trim();{const lastN=Math.max(body.search(/\s\d{1,2}[.)]\s?[가-힣]/)>=0?[...body.matchAll(/(^|\s)\d{1,2}[.)]\s?(?=[가-힣])|•/g)].pop().index:0,0);const tail=body.slice(lastN),m=tail.match(/(완성|끝)[!.~]*/);if(m)body=body.slice(0,lastN+m.index+m[0].length)}
    let head=t;if(!head){const d=typeof socDishPhr==='function'?socDishPhr(pre).pop():'';head=d||pre.replace(/[^\p{L}\p{N}\s]/gu,' ').trim().split(/\s+/).slice(-8).join(' ')}out.push({t:head,body})});
  return out.filter(x=>x.body.length>=15)}
/* • 목록은 1. 2. … 번호로 바꿔요 */
function igEmbNum(b){if(!/^\s*•/.test(b))return b;let n=0;return b.replace(/\s*•\s*/g,()=>`\n${++n}. `).trim()}
function igEmbFirst(raw){const c=String(raw||'').split(/\p{Extended_Pictographic}/u)[0].trim();return c.length>=4&&c.length<=30?c:''}
/* v134: 여러 레시피가 든 게시물은 슬라이드(캐러셀) 사진을 받아 레시피마다 다른 사진을 붙여요. 게시물마다 한 번 받아 2일 동안 기억해요. */
const IGC_K='fridge-chef-ig-car';let IGC_Q=new Set();
function igCarAll(){return igJ(IGC_K,{})||{}}
function igCarGet(sc,n){const c=igCarAll()[sc];if(!c||!Array.isArray(c.u)||!c.u.length){IGC_Q.add(sc);return null}if(Date.now()-(c.t||0)>2*864e5)IGC_Q.add(sc);
  const L=c.u,out=[];for(let k=0;k<n;k++){const i=n<=1?0:Math.min(L.length-1,Math.round(k*(L.length-1)/(n-1)));out.push(L[i])}
  /* 사진이 레시피보다 적으면 겹치지 않게 앞에서부터 하나씩 */if(L.length<n)for(let k=0;k<n;k++)out[k]=L[k]||'';return out}
async function igCarFetch(sc){const r=await fetch('https://r.jina.ai/https://www.instagram.com/p/'+sc+'/',{headers:{'X-Return-Format':'html'}});if(!r.ok)throw new Error('HTTP '+r.status);
  let t=await r.text();const i=t.search(/carousel_media\\*":\s*\[/);if(i<0)return [];t=t.slice(i,i+400000).replace(/\\u0025/g,'%').replace(/\\u0026/g,'&').replace(/\\\//g,'/').replace(/\\"/g,'"');
  const j=t.indexOf('"code":"');if(j>=0&&t.slice(j+8,j+8+sc.length)!==sc)return [];/* 다른 글의 슬라이드면 안 써요 */
  const end=(()=>{const a=t.indexOf('[');let d=0,q=false;for(let k=a;k<t.length;k++){const ch=t[k];if(q){if(ch==='\\'){k++;continue}if(ch==='"')q=false;continue}if(ch==='"')q=true;else if(ch==='[')d++;else if(ch===']'){d--;if(!d)return k}}return Math.min(t.length,200000)})();
  const seg=t.slice(0,end),U=[],seen=new Set();for(const m of seg.matchAll(/"display_uri":"(https:[^"]+)"/g)){const u=m[1].replace(/\\\\/g,'');const k=u.split('?')[0];if(seen.has(k))continue;seen.add(k);U.push(u)}return U}
let IGC_RUN=false;async function igCarRun(){if(IGC_RUN||!IGC_Q.size)return;IGC_RUN=true;let ch=0;
  try{for(const sc of [...IGC_Q].slice(0,4)){IGC_Q.delete(sc);let U=[];try{U=await igCarFetch(sc)}catch(e){}const C=igCarAll();C[sc]={u:U.slice(0,20),t:Date.now()};
      const ks=Object.keys(C);if(ks.length>60)ks.sort((a,b)=>C[a].t-C[b].t).slice(0,ks.length-60).forEach(k=>delete C[k]);igW(IGC_K,C);if(!U.length)continue;
      const url='https://www.instagram.com/p/'+sc+'/',P=igPosts();
      const S=P.filter(p=>p.url===url&&/\n만드는 법\n/.test(p.cap||'')).sort((a,b)=>(b.ts||0)-(a.ts||0));const car=igCarGet(sc,S.length)||[];
      S.forEach((p,k)=>{const u=car[k];if(u&&p.img!==u){p.img=u;ch++;if(p.saved){const m=MY.findIndex(x=>x.id===p.saved);if(m>=0){MY[m]={...MY[m],img:u};ALLING=null}}}});
      if(ch){igW(IGK.p,P);saveMy()}}}finally{IGC_RUN=false}
  if(ch){IG_POOLSIG='';igPool();igRender();typeof render==='function'&&render();setTimeout(()=>{try{igThumbRun()}catch(e){}},800)}if(IGC_Q.size)setTimeout(igCarRun,3000)}
function igEmbedParse(t){const out=[],seen=new Set();const re=/\[!\[Image \d+:\s?([\s\S]*?)\]\((https:\/\/[^)\s]*(?:cdninstagram\.com|fbcdn\.net)[^)\s]*)\)\]\(/g;let m;
  while((m=re.exec(t))){const cap=m[1].trim(),img=m[2];if(/profile picture/i.test(cap))continue;
    let id='';const k=(img.match(/ig_cache_key=([^&]+)/)||[])[1];if(k){try{id=atob(decodeURIComponent(k).split('.')[0])}catch(e){}}
    const sc=/^\d{10,25}$/.test(id)?igShortcode(id):'',url=sc?`https://www.instagram.com/p/${sc}/`:'';const key=url||img.split('?')[0];if(seen.has(key))continue;seen.add(key);
    const ts=sc?igMediaTs(id):0,parts=igEmbSplit(cap);
    if(parts&&parts.length>=2){const car=sc?igCarGet(sc,parts.length):null;parts.forEach((x,k)=>out.push({id:key+'#'+k,url,cap:igEmbCap(x.t+'\n만드는 법\n'+igEmbNum(x.body)),img:(car&&car[k])||img,ts:ts?ts-k:0}));continue}
    const one=cap.replace(/\s+/g,' '),k1=one.search(/(^|\s)1[.)]\s?(?=[가-힣A-Za-z(])|•/),tt=(k1>0?igEmbTitle(one.slice(0,k1)):'')||igEmbFirst(cap);
    out.push({id:key,url,cap:igEmbCap((tt?tt+'\n':'')+cap),img,ts})}
  return out}
{const _igF2=igFetch;igFetch=async function(url,log){const u=String(url||'');if(!igIsEmbed(u))return _igF2.apply(this,arguments);const L=log||[];
  for(const h of [{'X-No-Cache':'true'},{}]){try{const r=await fetch('https://r.jina.ai/'+u,{headers:h,cache:'no-store'});if(r.ok){const t=await r.text();if(/Markdown Content/i.test(t)&&/cdninstagram|fbcdn/i.test(t)){L.push(['읽기 도우미',true]);return t}
        if(/Login|로그인/i.test(t)&&!/cdninstagram/i.test(t))throw new Error('비공개 계정이거나 인스타가 막았어요')}}catch(e){L.push(['읽기 도우미',false,igErr(e)])}}
  const err=new Error(L.map(x=>x[2]).filter(Boolean).pop()||'인스타 계정을 읽지 못했어요');err.log=L;throw err}}
{const _igP=igParse;igParse=function(txt){const t=String(txt||'');if(/Markdown Content/i.test(t)&&/\[!\[Image \d+:/.test(t)&&/instagram\.com\/[\w.]+\/embed/i.test(t))return igEmbedParse(t);return _igP.apply(this,arguments)}}

async function igEmbedFollow(h){const go=$('#igGo');igMsg(`<span class="spin"></span> <b>@${esc(h)}</b> 계정의 최근 글을 읽는 중…`,1);go&&(go.disabled=true);
  try{let A=igAccts();const o=A.find(a=>a.h===h);if(!o&&A.length>=IG_MAXA)throw new Error(`계정은 ${IG_MAXA}개까지 팔로우할 수 있어요`);
    const f=IGE(h),items=igParse(await igFetch(f));if(!items.length)throw new Error('공개 게시물이 없어요');
    A=igAccts();const o2=A.find(a=>a.h===h);if(o2){if(!o2.feed||igIsEmbed(o2.feed))o2.feed=f;o2.err=''}else A.push({h,feed:f,ok:0,err:''});igW(IGK.a,A);
    const add=igMerge(h,items,!(o2&&o2.ok),'feed');igW(IGK.a,igAccts().map(a=>a.h===h?{...a,ok:Date.now(),err:''}:a));IG_PEND='';
    const rc=igPosts().filter(p=>p.a===h&&igRecipe(p).r).length;$('#igPaste').value='';
    igMsg(`✓ <b>@${esc(h)}</b> 연결 완료! 최근 글 ${items.length}개 중 레시피 <b>${rc}개</b>를 가져왔어요. 앞으로 새 글은 자동으로 확인해요.`,1);
    if(add.length)igAfter(add,'test');else{playSfx('success');igRender()}return true}
  catch(e){igMsg(`✗ <b>@${esc(h)}</b> 계정을 읽지 못했어요 (${esc(igErr(e))}). 비공개 계정이 아닌지 확인하고 잠시 뒤 다시 해 주세요. 마음에 드는 게시물 캡션을 복사해 붙여 넣으면 그 글은 바로 가져올 수 있어요.`);playSfx('error');return false}
  finally{go&&(go.disabled=false)}}
{const _smE=igSmart;igSmart=async function(raw){const t=String(raw||'').trim(),urls=t.match(/https?:\/\/[^\s<>"']+/g)||[],rest=t.replace(/https?:\/\/[^\s<>"']+/g,'').trim();
  const igu=urls.find(u=>/instagram\.com|instagr\.am/i.test(u)),other=urls.find(u=>!/instagram\.com|instagr\.am/i.test(u));
  const post=igu&&/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv|stories)\//i.test(igu);
  let h='';if(igu&&!post&&!other&&rest.length<20)h=igHandle(igu);else if(!urls.length&&/^@?[\w.]{2,30}$/.test(t)&&/[a-z_]/i.test(t))h=igHandle(t);
  if(h&&!IG_NOT_HANDLE.test(h)){await igEmbedFollow(h);return}
  return _smE.apply(this,arguments)}}
/* 피드 없이 팔로우만 해 둔 인스타 계정은 이 방법으로 연결해요 */
(function(){const A=igAccts();let ch=false;for(const a of A)if(!a.feed&&/^[\w.]{1,30}$/.test(a.h)&&!/^(yt_|blog|me$|feed)/i.test(a.h)&&!IG_NOT_HANDLE.test(a.h)){a.feed=IGE(a.h);a.err='';ch=true}
  if(ch){igW(IGK.a,A);setTimeout(()=>{try{igCheck('auto')}catch(e){}},2500)}})();

/* v130: 예전에 통째로 가져온 「여러 레시피 묶음」 글은 지우고 다시 받아서 레시피마다 나눠요(내 레시피로 저장한 글은 그대로) */
(function(){try{if(localStorage.getItem('fridge-chef-ige-split'))return;const A=igAccts().filter(a=>igIsEmbed(a.feed)).map(a=>a.h);if(!A.length){localStorage.setItem('fridge-chef-ige-split','1');return}
  const P=igPosts(),keep=P.filter(p=>!(A.includes(p.a)&&!p.saved&&!p.rx&&!/#\d+$/.test(p.id)&&igEmbSplit(p.cap)));
  if(keep.length!==P.length){igW(IGK.p,keep);IG_POOLSIG='';igPool()}localStorage.setItem('fridge-chef-ige-split','1');setTimeout(()=>{try{igCheck('auto')}catch(e){}},1800)}catch(e){}})();
/* v130: 인스타 사진이 안 뜨면(주소 만료) 원문 게시물에서 새 사진을 다시 찾아요 */
let IGE_FIX=0;{const _re=rpImgErr;rpImgErr=function(im){const left=(im.dataset.alt||'').split('|').filter(Boolean).length;_re.apply(this,arguments);if(left)return;
  const f=im.closest('[data-rid]'),rid=f&&f.dataset.rid;if(!rid)return;const P=igPosts();const p=P.find(x=>x.saved===rid||(typeof igCardR==='function'&&(igCardR(x)||{}).id===rid));
  if(!p||!/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\//i.test(p.url||''))return;const A=igAccts().find(a=>a.h===p.a);
  if(A&&igIsEmbed(A.feed)){const k='fridge-chef-ige-imgfix',last=+(localStorage.getItem(k)||0);if(Date.now()-last<15*60e3)return;try{localStorage.setItem(k,String(Date.now()))}catch(e){}clearTimeout(IGE_FIX);IGE_FIX=setTimeout(()=>{try{igCheck('auto')}catch(e){}},1500);return}/* 15분에 한 번만 */
  const o=P.find(x=>x.id===p.id);if(!o||!o.img)return;{const F=igJ('fridge-chef-ig-imgfix2',{})||{};if(Date.now()-(F[o.id]||0)<6*3600e3)return;F[o.id]=Date.now();igW('fridge-chef-ig-imgfix2',F)}o.img='';igW(IGK.p,P);try{const t=igJ(IG_CV2,{})||{};delete t[o.id];igW(IG_CV2,t)}catch(e){}
  clearTimeout(IGE_FIX);IGE_FIX=setTimeout(()=>{try{igCoverFind()}catch(e){}},1500)}}

/* v130: 퍼가기로 가져온 글은 번호 줄을 모두 조리 순서로 읽어요(말투가 자유로워 「꾸워놓기」처럼 낯선 말도 순서로) */
/* 「리코타 + 피스타치오 크림 + 꿀 넣고」처럼 +로 이은 말은 재료예요 */
function igEmbPlus(steps){const out=[];for(const st of steps){if(!st.includes('+'))continue;const P=st.split('+').map(x=>x.trim());
  P.forEach((x,i)=>{const W=x.replace(/\([^)]*\)/g,'').split(/\s+/).filter(Boolean);const ok=v=>/^[가-힣]{2,8}$/.test(v)&&!/(한|른|진|운|은|에|서|고|며|면|게|히|던|아|어|기|다|요)$/.test(v);let w;
    if(i===0){const v=W[W.length-1];w=v&&ok(v)?[v]:[]}else if(i===P.length-1){const v=W[0];w=v&&ok(v)?[v]:[]}else w=W.filter(ok).slice(0,1);if(!w.length)return;
    let n=w.join('').replace(/(을|를|이랑|랑|과|와|에|도|만|은|는|이|가)$/,'');n=ingClean(n)||'';if(n.length>=2&&n.length<=10&&!BASIC.includes(n)&&!out.includes(n)&&!/(약간|쬐끔|조금|듬뿍|살짝|조곰|쪼끔)/.test(n))out.push(n)})}return out}
const igEmbAcct=h=>igAccts().some(a=>a.h===h&&igIsEmbed(a.feed));
{const _spE=socParse;socParse=function(p){const o=_spE.apply(this,arguments);try{if(!o||!p||!igEmbAcct(p.a))return o;
  const N=String(p.cap||'').split(/\r?\n/).map(l=>l.trim()).map(l=>(l.match(/^\d{1,2}\s*[.)]\s*(.+)$/)||[])[1]).filter(Boolean).map(x=>x.replace(/\s*[→>]\s*나중에.*$/,'').replace(/\s+/g,' ').trim()).filter(x=>x.length>=4).slice(0,15);
  if(N.length<2)return o;const PL=igEmbPlus(N);
  for(const x of [o.draft,o.r])if(x){if(!Array.isArray(x.steps)||x.steps.length<N.length){x.steps=N.map(typeof socStepFix==='function'?socStepFix:(y=>y));typeof socAddStepIngs==='function'&&socAddStepIngs(x)}
    const have=new Set([...(x.req||[]),...(x.opt||[])].flatMap(g=>String(g).split('|')));x.req=[...(x.req||[]),...PL.filter(n=>!have.has(n)&&![...have].some(h=>h.length>=2&&(h.endsWith(n)||n.endsWith(h))))].slice(0,30)}
  if(!o.r&&o.draft&&o.draft.req&&o.draft.req.length){try{o.r=norm({...o.draft,id:'my-ig-'+igHash(p.id)},0)}catch(e){}}}catch(e){}return o}}
/* v132: 사진 주소가 길어서 빠졌던 글은 한 번 다시 받아 사진을 채워요 · 소셜 탭을 열 때 1분 넘게 확인 안 했으면 바로 새 글 확인 */
(function(){try{if(localStorage.getItem('fridge-chef-ige-img2'))return;localStorage.setItem('fridge-chef-ige-img2','1');
  try{const t=igJ(IG_CV2,{})||{};for(const p of igPosts())if(!p.img)delete t[p.id];igW(IG_CV2,t)}catch(e){}
  setTimeout(()=>{try{igCheck('auto')}catch(e){}try{igCoverFind()}catch(e){}},2200)}catch(e){}})();
{const _goS=go;go=function(t){const r=_goS.apply(this,arguments);try{if(t==='insta'&&igAccts().some(a=>igHttps(a.feed))&&Date.now()-(igSet().last||0)>60e3)setTimeout(()=>igCheck('auto'),300)}catch(e){}return r}}
document.addEventListener('visibilitychange',()=>{try{if(!document.hidden&&typeof TAB!=='undefined'&&TAB==='insta'&&Date.now()-(igSet().last||0)>60e3)igCheck('auto')}catch(e){}});

{const _igCk=igCheck;igCheck=async function(){const r=await _igCk.apply(this,arguments);setTimeout(()=>{try{igCarRun()}catch(e){}},500);return r}}
setTimeout(()=>{try{for(const p of igPosts())if(/\n만드는 법\n/.test(p.cap||'')){const m=String(p.url||'').match(/\/p\/([\w-]+)\//);if(m&&!igCarAll()[m[1]])IGC_Q.add(m[1])}igCarRun()}catch(e){}},3000);

/* v134: 내 레시피에 같은 레시피가 여러 개 생긴 것 정리 + 다시 생기지 않게 */
const igSig=r=>String((r&&r.steps||[]).join('')).replace(/[^가-힣a-z0-9]/gi,'').slice(0,160);
function igMyDedupe(){const P=igPosts(),linked=new Set(P.map(p=>p.saved).filter(Boolean)),splitSrc=new Set(P.filter(p=>/\n만드는 법\n/.test(p.cap||'')).map(p=>p.url));
  const seen=new Map(),drop=new Set();
  for(const m of MY){if(!m||!m.src||!/instagram\.com|instagr\.am|youtu|blog\.naver|tistory/i.test(m.src))continue;
    /* 여러 레시피 묶음 글을 예전에 통째로 저장한 것(지금은 레시피마다 나뉨) */if(splitSrc.has(m.src)&&!linked.has(m.id)&&/^my-ig-/.test(m.id)){drop.add(m.id);continue}
    const k1=m.src+'|'+String(m.name||'').replace(/\s+/g,''),k2=m.src+'|'+igSig(m);const keep=seen.get(k1)||(igSig(m).length>=20?seen.get(k2):null);
    if(keep&&keep!==m.id){drop.add(m.id);for(const p of P)if(p.saved===m.id)p.saved=keep;continue}seen.set(k1,m.id);if(igSig(m).length>=20)seen.set(k2,m.id)}
  if(!drop.size)return 0;MY=MY.filter(m=>!drop.has(m.id));saveMy();ALLING=null;igW(IGK.p,P);try{for(const id of drop)FAV.delete&&FAV.delete(id)}catch(e){}return drop.size}
{const _sv=igSave;igSave=function(p,quiet){try{const o=igRecipe(p),r=o&&o.r;if(r&&p&&p.url){const ex=MY.find(m=>m.src===p.url&&(String(m.name||'').replace(/\s+/g,'')===String(r.name||'').replace(/\s+/g,'')||(igSig(m).length>=20&&igSig(m)===igSig(r))));
    if(ex&&ex.id!==r.id){igPatch(p.id,{saved:ex.id,seen:true});if(!quiet)toast(`'${ex.name}'은(는) 이미 내 레시피에 있어요`);return true}}}catch(e){}return _sv.apply(this,arguments)}}
try{if(igMyDedupe()){IG_POOLSIG='';igPool();setTimeout(()=>{try{igRender();render()}catch(e){}},50)}}catch(e){}
