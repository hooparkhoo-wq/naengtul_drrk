/* ── 팔로우 인스타 요리계정: 새글 자동 확인 → 레시피로 읽기 → 내 레시피 ──
   인스타는 앱이 글을 직접 읽는 걸 막아서, 계정마다 '피드 주소'(RSS/Atom · JSON Feed · Graph API 형식 JSON · 직접 만든 프록시)를 읽어요.
   언제: 앱 시작 · 화면 복귀(visibilitychange/focus) · 주기(1/3/5/15분, 설정) · [지금 업데이트]
   웹에서 브라우저가 막는(CORS) 피드는 앱(APK)에서는 안드로이드가 대신 받아요(FridgeBridge.fetchText).
   「새글 등록」으로 붙여 넣은 글도 같은 저장소(localStorage)에 들어가고, 다른 탭은 storage 이벤트로 바로 갱신돼요.
   저장: fridge-chef-ig-accts [{h,feed,ok,err}] · fridge-chef-ig-posts [{id,a,url,cap,img,ts,seen,saved}] · fridge-chef-ig-set {iv,auto,last} */
const IGK={a:'fridge-chef-ig-accts',p:'fridge-chef-ig-posts',s:'fridge-chef-ig-set'},IG_MAXP=200,IG_MAXA=20;
const igJ=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
const igW=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){playSfx('error');toast('폰 저장 공간이 부족해요');return false}};
const igAccts=()=>{const L=igJ(IGK.a,[]);return Array.isArray(L)?L.filter(a=>a&&/^[\w.]{1,30}$/.test(a.h)):[]};
const igPosts=()=>{const L=igJ(IGK.p,[]);return Array.isArray(L)?L.filter(p=>p&&p.id&&p.a&&typeof p.cap==='string'):[]};
const igSet=()=>{const s=igJ(IGK.s,{});return {iv:5,auto:false,last:0,...(s&&typeof s==='object'?s:{})}};
const igSetPut=o=>igW(IGK.s,{...igSet(),...o});
const igHandle=v=>{let s=String(v||'').trim();const m=s.match(/instagram\.com\/([\w.]{1,30})/i);if(m)s=m[1];s=s.replace(/^@/,'').replace(/\/.*$/,'');return /^[\w.]{1,30}$/.test(s)?s.toLowerCase():''};
const igHttps=u=>{u=String(u||'').trim();return /^https:\/\/[^\s"'<>]{4,600}$/.test(u)?u:''};
const igHash=s=>{let h=5381;for(const c of String(s))h=((h*33)^c.charCodeAt(0))>>>0;return h.toString(36)};
const igAgo=ts=>{const m=Math.max(0,Math.round((Date.now()-ts)/60000));return m<1?'방금':m<60?`${m}분 전`:m<1440?`${Math.round(m/60)}시간 전`:`${Math.round(m/1440)}일 전`};

/* 상태 구독: 같은 탭은 igEmit, 다른 탭은 storage 이벤트 */
const IG_SUBS=new Set();const igSub=f=>IG_SUBS.add(f);const igEmit=why=>IG_SUBS.forEach(f=>{try{f(why)}catch(e){}});
window.addEventListener('storage',e=>{if(e.key&&e.key.startsWith('fridge-chef-ig-'))igEmit('storage:'+e.key)});

/* ── 피드 읽기 ── */
let IG_FID=0;const IG_WAIT={};
window.__bridgeFetch=(id,ok,text)=>{const w=IG_WAIT[id];if(!w)return;delete IG_WAIT[id];ok?w.ok(String(text||'')):w.no(new Error(text||'앱에서 읽지 못했어요'))};
function igNative(url){return new Promise((ok,no)=>{const id='f'+(++IG_FID);IG_WAIT[id]={ok,no};
  try{window.FridgeBridge.fetchText(id,url)}catch(e){delete IG_WAIT[id];no(e);return}
  setTimeout(()=>{if(IG_WAIT[id]){delete IG_WAIT[id];no(new Error('시간 초과'))}},25000)})}
async function igFetch(url){if(typeof window.__IG_FETCH==='function')return window.__IG_FETCH(url);
  const nat=window.FridgeBridge&&typeof window.FridgeBridge.fetchText==='function';
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);const r=await fetch(url,{signal:c.signal,cache:'no-store',credentials:'omit'});clearTimeout(t);
    if(!r.ok)throw new Error('HTTP '+r.status);return await r.text()}
  catch(e){if(nat)return igNative(url);throw e}}
const igText=html=>{const s=String(html||'');if(!/[<&]/.test(s))return s;const d=new DOMParser().parseFromString(s.replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li)>/gi,'\n'),'text/html');return (d.body&&d.body.textContent)||''};
function igParse(txt){txt=String(txt||'').replace(/^﻿/,'').trim();
  if(/^[\[{]/.test(txt)){const j=JSON.parse(txt);
    const arr=Array.isArray(j)?j:(j.items||j.posts||j.data||j.media||j.entries||[]);if(!Array.isArray(arr))throw new Error('형식');
    return arr.map(o=>{if(!o||typeof o!=='object')return null;const cap=o.caption&&typeof o.caption==='object'?o.caption.text:(o.caption||o.content_text||igText(o.content_html)||o.summary||o.description||o.title||'');
      const im=o.media_url||o.mediaUrl||o.thumbnail_url||o.thumbnailUrl||o.image||o.banner_image||(o.sizes&&o.sizes.medium&&o.sizes.medium.mediaUrl)||(Array.isArray(o.attachments)&&o.attachments[0]&&o.attachments[0].url)||'';
      return {id:String(o.id||o.guid||o.permalink||o.url||''),url:o.permalink||o.url||o.link||o.external_url||'',cap:String(cap),img:typeof im==='string'?im:'',ts:Date.parse(o.timestamp||o.date_published||o.date_modified||o.pubDate||o.date||o.created_time||'')||0}}).filter(Boolean)}
  const x=new DOMParser().parseFromString(txt,'text/xml');if(x.getElementsByTagName('parsererror').length)throw new Error('피드 형식이 아니에요');
  const nodes=[...x.getElementsByTagName('item'),...x.getElementsByTagName('entry')];
  return nodes.map(n=>{const g=t=>{const e=n.getElementsByTagName(t)[0];return e?e.textContent.trim():''};const ln=n.getElementsByTagName('link')[0];
    const link=(ln&&(ln.getAttribute('href')||ln.textContent.trim()))||'';const desc=g('content:encoded')||g('description')||g('content')||g('summary');
    let img='';for(const t of ['media:content','media:thumbnail','enclosure']){const e=n.getElementsByTagName(t)[0];if(e&&e.getAttribute('url')&&!/video/.test(e.getAttribute('type')||'')){img=e.getAttribute('url');break}}
    if(!img){const m=desc.match(/<img[^>]+src=["']([^"']+)/i);if(m)img=m[1].replace(/&amp;/g,'&')}
    return {id:g('guid')||g('id')||link,url:link,cap:igText(desc)||g('title'),img,ts:Date.parse(g('pubDate')||g('published')||g('updated')||g('dc:date'))||0}})}
// 새 글만 골라 저장소에 넣어요. 처음 연결한 계정은 최근 3개만 '새글'로 표시
function igMerge(h,items,first,via){const P=igPosts(),have=new Set(P.map(p=>p.id)),add=[];
  const L=items.map(it=>({...it,cap:String(it.cap||'').slice(0,2200)})).filter(it=>it.cap.trim()||it.url).sort((a,b)=>(b.ts||0)-(a.ts||0));
  L.forEach((it,i)=>{const id=h+':'+igHash(it.id||it.url||it.cap.slice(0,120));if(have.has(id))return;have.add(id);
    const p={id,a:h,url:igHttps(it.url),cap:it.cap,img:igHttps(it.img),ts:it.ts||Date.now(),got:Date.now(),seen:!!(first&&i>=3),saved:'',via:via||'feed'};P.push(p);if(!p.seen)add.push(p)});
  if(add.length||L.length){P.sort((a,b)=>(b.ts||0)-(a.ts||0));igW(IGK.p,P.slice(0,IG_MAXP))}return add}

/* ── 캡션 → 레시피 ── */
const IG_EMO=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}️‍]/gu;
const IG_HING=/^[^\w가-힣]*(재료|준비물|준비\s*재료|주\s*재료|ingredients?)\s*(\([^)]*\))?\s*[:：]?\s*(.*)$/i;
const IG_HSTEP=/^[^\w가-힣]*(만드는\s*(법|방법)|조리\s*(법|방법|순서)|레시피|만들기|how\s*to|steps?|directions?|method|recipe)\s*[:：]?\s*$/i;
const IG_AMT=/(\d|½|¼|¾|⅓|⅔|약간|적당량|적당히|조금|한\s*(줌|꼬집|컵|큰술|스푼)|반\s*(개|컵|모|봉))/;
function igIngName(t){let s=t.replace(/\([^)]*\)/g,' ').replace(IG_EMO,'');const k=s.search(IG_AMT);if(k>0)s=s.slice(0,k);
  s=s.replace(/^(다진|채\s*썬|송송\s*썬|깐|삶은|데친|냉동|생|잘게\s*썬)\s*/,'').replace(/[^가-힣A-Za-z]/g,'');return s.length>=1&&s.length<=12?canon(s):''}
function igRecipe(p){if(p.__r!==undefined)return p.__r;const lines=String(p.cap||'').split(/\r?\n/).map(l=>l.replace(/[​]/g,'').trim());
  let mode='';const ingT=[],steps=[],other=[],tips=[];
  for(const l0 of lines){const l=l0.replace(/^[-•·▪*✔✅👉]+\s*/u,'');if(!l)continue;
    if(/^(#[^\s#]+\s*)+$/.test(l))continue;
    if(/^(tip|팁|꿀팁)\b\s*[:：.]?/i.test(l)){tips.push(l.replace(/^(tip|팁|꿀팁)\s*[:：.]?\s*/i,''));continue}
    let m=l.match(IG_HING);if(m&&(m[3]===''||m[3].length<200)){mode='ing';if(m[3])ingT.push(m[3]);continue}
    if(IG_HSTEP.test(l)){mode='step';continue}
    const num=l.match(/^(?:\d{1,2}\s*[.)]|[①-⑳]|step\s*\d+\s*[:.]?)\s*(.+)$/i);
    if(num){mode='step';steps.push(num[1]);continue}
    if(mode==='ing'){ingT.push(l);continue}if(mode==='step'){steps.push(l);continue}other.push(l)}
  // 재료: 쉼표·가운뎃점 등으로 나누고, '양념:' 같은 머리말은 떼요
  const toks=[];for(const t of ingT)for(let x of t.split(/[,，、·•|]|\s{2,}|(?<!\d)\/|\/(?!\d)/)){x=x.trim();if(!x)continue;const c=x.indexOf(':')>=0?x.indexOf(':'):x.indexOf('：');if(c>=0&&c<10)x=x.slice(c+1).trim();
    if(!x)continue;const pairs=[...x.matchAll(/([가-힣A-Za-z][가-힣A-Za-z ]{0,10}?)\s*(\d[\d.\/~]*\s*[A-Za-z가-힣]{0,4}|약간|적당량|조금)(?=\s|$)/g)];
    if(pairs.length>=2)pairs.forEach(q=>toks.push(q[0].trim()));else toks.push(x)}
  const req=[],opt=[],seen=new Set();
  for(const t of toks){const n=igIngName(t);if(!n||seen.has(n))continue;seen.add(n);if(BASIC.includes(n))continue;(/선택|옵션|생략|기호|취향/.test(t)?opt:req).push(n)}
  let st=steps.map(s=>s.replace(IG_EMO,'').trim()).filter(s=>s.length>1);
  if(!st.length&&req.length>=2)st=other.slice(1).filter(l=>!IG_HING.test(l)&&/[가-힣]{2}/.test(l)&&!/^@|팔로우|좋아요|저장|댓글/.test(l)).map(s=>s.replace(IG_EMO,'').trim()).slice(0,8);
  const title=(other[0]||lines.find(Boolean)||'').replace(IG_EMO,'').replace(/#[^\s#]+/g,'').replace(/\[[^\]]*\]|【[^】]*】/g,'').replace(/(초간단|간단|자취|황금)?\s*레시피\s*$/,'').replace(/[!~.\s]+$/,'').trim().slice(0,40);
  const all=[...st,...tips].join(' ');let mins=0;for(const q of all.matchAll(/(\d{1,3})\s*분/g))mins+=+q[1];
  const tools=[];if(/에어\s*프라이어/.test(p.cap))tools.push('air');if(/전자\s*레인지/.test(p.cap))tools.push('micro');if(/끓|냄비|삶/.test(all))tools.push('pot');if(/팬|볶|굽|부치/.test(all))tools.push('pan');
  const time=Math.min(120,Math.max(5,mins||20));
  const amounts=toks.join(', ');if(amounts&&st.length)st.unshift(('재료 준비: '+amounts).slice(0,200));
  const draft={name:title||(p.a==='me'?'인스타 레시피':`@${p.a} 레시피`),time,diff:st.length>6?'중':'하',tools,tags:time<=15?['quick']:[],req:req.slice(0,30),opt:opt.slice(0,30),
    point:p.a==='me'?'인스타에서 가져온 레시피':`@${p.a} 인스타 레시피`,steps:st.slice(0,15),tip:tips.join(' ').slice(0,140),src:p.url,from:p.a==='me'?'':p.a};
  const real=st.length-(amounts&&st.length?1:0);const r=req.length>=1&&real>=1?norm({...draft,id:'my-ig-'+igHash(p.id)},0):null;
  Object.defineProperty(p,'__r',{value:{r,draft},enumerable:false,configurable:true});return p.__r}
const igPct=r=>{try{const e=ev(r),t=r.req.length;return t?Math.round((t-e.reqMiss.length)/t*100):100}catch(e){return 0}};
const igIsSaved=p=>p.saved&&MY.some(x=>x.id===p.saved);
function igPatch(id,o){const P=igPosts();const p=P.find(x=>x.id===id);if(!p)return null;Object.assign(p,o);igW(IGK.p,P);return p}
function igSave(p,quiet){const {r,draft}=igRecipe(p);
  if(!r){if(quiet)return false;openForm();formSrc={src:p.url,from:p.a};$('#f-name').value=draft.name;$('#f-time').value=draft.time;
    $('#f-req').value=draft.req.join(', ');$('#f-opt').value=draft.opt.join(', ');$('#f-steps').value=(draft.steps.length?draft.steps:String(p.cap).split('\n').filter(l=>l.trim()&&!/^#/.test(l.trim())).slice(0,10)).join('\n');
    $('#f-tip').value=draft.tip;$('#f-point').value=draft.point;if(p.url&&$('#i-url'))$('#i-url').value=p.url;
    toast('자동으로 다 못 읽었어요. 확인하고 저장해 주세요');return false}
  const i=MY.findIndex(x=>x.id===r.id);if(i<0)MY.unshift(r);saveMy();ALLING=null;igPatch(p.id,{saved:r.id,seen:true});
  if(!quiet){renderCats();render();playSfx('success');toast(`'${r.name}'을(를) 내 레시피에 저장했어요`)}return true}
function igOpenRecipe(id){go('recipe');st.sel=id;render();setTimeout(()=>{const d=$('#detail');d&&d.scrollIntoView({block:'start'})},60)}

/* ── 확인 파이프라인 ── */
let IG_BUSY=false,IG_FRESH=new Set();
const igErr=e=>{const m=String(e&&e.message||e);return /HTTP 4/.test(m)?'주소가 맞지 않아요('+m+')':/형식/.test(m)?'피드 형식이 아니에요':/Failed to fetch|NetworkError|Load failed|abort|시간/.test(m)?'못 읽었어요(인터넷·주소 확인, 웹에선 앱으로 열기)':m.slice(0,40)};
async function igCheck(why){if(IG_BUSY)return 0;const A=igAccts().filter(a=>igHttps(a.feed));igSetPut({last:Date.now()});igRender();if(!A.length)return 0;
  IG_BUSY=true;igSpin(true);const added=[],state={};
  await Promise.all(A.map(async a=>{try{const items=igParse(await igFetch(a.feed));added.push(...igMerge(a.h,items,!a.ok,'feed'));state[a.h]={ok:Date.now(),err:''}}catch(e){state[a.h]={err:igErr(e)}}}));
  igW(IGK.a,igAccts().map(a=>state[a.h]?{...a,...state[a.h]}:a));IG_BUSY=false;igSpin(false);igAfter(added,why);return added.length}
function igAfter(added,why){if(!added.length){if(why==='manual'){playSfx('tap');toast('새 글이 없어요')}igRender();return}
  let k=0;if(igSet().auto)for(const p of added)if(igSave(p,true))k++;
  if(k){renderCats();render()}playSfx('success');toast(`새글 ${added.length}개${k?` · 레시피 ${k}개를 내 레시피에 저장했어요`:''}`);igEmit('new');const b=$('#igNew');b&&fxPop(b)}
function igSpin(on){const b=$('#igNow');if(!b)return;b.disabled=on;b.textContent=on?'확인 중…':'지금 업데이트'}

/* ── 화면 ── */
const IG_SEC=document.createElement('section');IG_SEC.className='card ig-sec';IG_SEC.id='igSec';IG_SEC.setAttribute('aria-labelledby','igT');
IG_SEC.innerHTML=`<div class="ig-head"><h3 class="t-title" id="igT">팔로우 요리계정</h3><em class="newb" id="igNew" hidden></em>
    <button type="button" class="chip" id="igNow">지금 업데이트</button><button type="button" class="chip" id="igCfgBtn" aria-expanded="false" aria-controls="igCfg">계정·설정</button></div>
  <p class="t-caption" id="igStat"></p><div class="ig-feed" id="igFeed"></div>
  <div class="ig-cfg" id="igCfg" hidden>
    <form class="ig-add" id="igAddA"><input type="text" id="igH" maxlength="80" placeholder="@계정 이름" aria-label="인스타 계정"><input type="url" id="igF" placeholder="피드 주소 https://… (RSS·JSON)" aria-label="피드 주소"><button type="submit" class="chat-send">팔로우</button></form>
    <p class="t-caption">인스타는 앱이 글을 직접 읽어 오는 걸 막아요. 계정마다 <b>피드 주소</b>(인스타 → RSS/JSON 변환 서비스나 직접 만든 프록시 주소)를 넣으면 자동으로 확인해요. 피드가 없으면 아래 「새글 등록」에 캡션을 붙여 넣어도 돼요.</p>
    <ul class="ig-accts" id="igAccts"></ul>
    <div class="ig-opts"><label>자동 확인 <select id="igIv"><option value="1">1분마다</option><option value="3">3분마다</option><option value="5">5분마다</option><option value="15">15분마다</option><option value="0">끄기</option></select></label>
      <label class="ig-ck"><input type="checkbox" id="igAuto"> 새 레시피는 자동으로 '내 레시피'에 저장</label></div>
    <details class="ig-man"><summary>새글 등록 · 가져오기</summary>
      <form id="igManual"><select id="igMA" aria-label="계정"></select><input type="url" id="igMU" placeholder="게시물 주소 (선택)" aria-label="게시물 주소">
        <textarea id="igMC" rows="5" maxlength="2200" placeholder="캡션을 붙여 넣으세요. 재료·만드는 법이 있으면 레시피로 읽어요." aria-label="캡션"></textarea><button type="submit" class="chat-send">등록</button></form></details>
  </div>`;
{const ph=document.querySelector('.res>.phead');ph?ph.after(IG_SEC):document.querySelector('.res').prepend(IG_SEC)}// 메뉴추천 제목 바로 아래 (nav.js 다음에 불러와요)
(function(){const b=document.querySelector('#tabbar [data-go="recipe"]');if(b)b.insertAdjacentHTML('beforeend','<em class="newb" id="igTabNew" hidden></em>')})();
let IG_MORE=false,IG_LASTN=-1;
function igRender(){const P=igPosts(),A=igAccts(),S=igSet();const un=P.filter(p=>!p.seen).length;
  for(const [sel,txt] of [['#igNew',`새글 ${un}`],['#igTabNew',String(un>99?'99+':un)]]){const e=$(sel);if(!e)continue;e.hidden=!un;e.textContent=txt}
  if(IG_LASTN>=0&&un>IG_LASTN){const t=$('#igTabNew');t&&fxPop(t)}IG_LASTN=un;
  $('#igStat').textContent=!A.length?'좋아하는 요리 계정을 팔로우하면 새 레시피가 올라올 때마다 여기로 모여요.'
    :`${A.length}개 계정 팔로우 중 · ${S.last?`마지막 확인 ${igAgo(S.last)}`:'아직 확인 전'}${S.iv?` · ${S.iv}분마다 자동 확인`:' · 자동 확인 꺼짐'}`;
  const L=P.slice(0,IG_MORE?30:5);
  $('#igFeed').innerHTML=L.length?L.map(p=>{const {r}=igRecipe(p),nw=!p.seen||IG_FRESH.has(p.id),sv=igIsSaved(p),pc=r?igPct(r):0;
    return `<article class="ig-post${nw?' is-new':''}" data-igp="${esc(p.id)}"><div class="ig-ph">${p.img?`<img src="${esc(p.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<span class="pxi" data-px="camera"></span>'}</div>
      <div class="ig-b"><p class="ig-meta"><b>${p.a==='me'?'직접 등록':'@'+esc(p.a)}</b><span class="t-caption">${igAgo(p.ts)}</span>${nw?'<em class="newb">NEW</em>':''}</p>
      <p class="ig-cap">${esc(p.cap.replace(/\s*\n\s*/g,' ').slice(0,120))}${p.cap.length>120?'…':''}</p>
      ${r?`<p class="ig-rc"><button type="button" class="pill mt" style="--p:${pc}%" data-igview="${esc(p.id)}">재료 ${pc}%</button><span class="t-caption">${esc(r.name)} · 재료 ${r.req.length}개 · ${r.time}분</span></p>`:'<p class="t-caption">레시피 형식이 아닌 글이에요</p>'}
      <div class="ig-acts">${sv?`<button type="button" class="chip" aria-pressed="true" data-igopen="${esc(p.saved)}">저장됨 · 보기</button>`:`<button type="button" class="chip" data-igsave="${esc(p.id)}">${r?'내 레시피로 저장':'다듬어서 저장'}</button>`}
        ${p.url?`<a class="btn--text" href="${esc(p.url)}" target="_blank" rel="noopener">원문 ↗</a>`:''}<button type="button" class="btn--text" data-ighide="${esc(p.id)}">숨기기</button></div></div></article>`}).join('')
    +(P.length>5?`<button type="button" class="btn--text ig-more" id="igMore">${IG_MORE?'접기':`이전 글 더 보기 (${Math.min(30,P.length)-5})`}</button>`:'')
    :`<p class="t-caption ig-empty">${A.length?'아직 가져온 글이 없어요. 「지금 업데이트」를 눌러 보세요.':'「계정·설정」에서 요리 계정을 팔로우해 보세요.'}</p>`;
  pxPaint(IG_SEC);
  $('#igAccts').innerHTML=A.map(a=>`<li><a href="https://www.instagram.com/${esc(a.h)}/" target="_blank" rel="noopener">@${esc(a.h)}</a>
    <span class="t-caption">${!a.feed?'피드 없음 · 새글 등록으로 넣어요':a.err?'⚠ '+esc(a.err):a.ok?'✓ '+igAgo(a.ok):'확인 전'}</span><button type="button" class="btn--text" data-igunf="${esc(a.h)}">언팔로우</button></li>`).join('')||'<li class="t-caption">팔로우한 계정이 없어요.</li>';
  $('#igIv').value=String(S.iv);$('#igAuto').checked=!!S.auto;
  const keep=$('#igMA').value;$('#igMA').innerHTML=A.map(a=>`<option value="${esc(a.h)}">@${esc(a.h)}</option>`).join('')+'<option value="">직접 입력한 글</option>';if(keep!==undefined)$('#igMA').value=keep||(A[0]?A[0].h:'')}
igSub(why=>{igRender();if(/new|storage:fridge-chef-ig-posts/.test(why)&&TAB==='recipe')igWatch()});

/* 보고 있으면 '읽음': 메뉴추천 화면에서 카드가 2초 보이면 새글 뱃지를 지워요(이번에 본 글은 NEW 표시 유지) */
let IG_SEEN_T=0;const IG_IO='IntersectionObserver' in window?new IntersectionObserver(es=>{const on=es.some(e=>e.isIntersecting);clearTimeout(IG_SEEN_T);
  if(on&&TAB==='recipe'&&!document.hidden)IG_SEEN_T=setTimeout(igSeenAll,2000)},{threshold:.35}):null;
function igWatch(){if(IG_IO){IG_IO.unobserve(IG_SEC);IG_IO.observe(IG_SEC)}}
function igSeenAll(){const P=igPosts();let n=0;for(const p of P)if(!p.seen){p.seen=true;IG_FRESH.add(p.id);n++}if(n){igW(IGK.p,P);igRender()}}
igWatch();
const _goIg=go;go=function(t){const was=TAB;_goIg.apply(this,arguments);if(was==='recipe'&&t!=='recipe'){IG_FRESH=new Set();igRender()}if(t==='recipe')igWatch()};

/* 조작 */
$('#igNow').addEventListener('click',e=>{playSfx('tap');fxPop(e.currentTarget);if(!igAccts().some(a=>igHttps(a.feed))){toast('피드 주소가 있는 계정이 없어요. 「계정·설정」에서 넣어 주세요');return}igCheck('manual')});
$('#igCfgBtn').addEventListener('click',e=>{const c=$('#igCfg');c.hidden=!c.hidden;e.currentTarget.setAttribute('aria-expanded',String(!c.hidden));e.currentTarget.setAttribute('aria-pressed',String(!c.hidden));playSfx('select');if(!c.hidden)fxPop(c)});
$('#igAddA').addEventListener('submit',e=>{e.preventDefault();const h=igHandle($('#igH').value),fRaw=$('#igF').value.trim(),f=igHttps(fRaw);
  if(!h){fxShake($('#igH'));playSfx('error');toast('계정 이름을 확인해 주세요 (예: @drrk_chair)');return}
  if(fRaw&&!f){fxShake($('#igF'));playSfx('error');toast('피드 주소는 https:// 로 시작해야 해요');return}
  const A=igAccts();const o=A.find(a=>a.h===h);if(!o&&A.length>=IG_MAXA){toast(`계정은 ${IG_MAXA}개까지 팔로우할 수 있어요`);return}
  if(o){o.feed=f||o.feed;o.err=''}else A.push({h,feed:f,ok:0,err:''});igW(IGK.a,A);$('#igH').value='';$('#igF').value='';playSfx('success');toast(`@${h} 팔로우했어요`);igRender();if(f)igCheck('follow')});
$('#igIv').addEventListener('change',e=>{igSetPut({iv:+e.target.value});playSfx('select');igRender()});
$('#igAuto').addEventListener('change',e=>{igSetPut({auto:e.target.checked});playSfx('select');toast(e.target.checked?'새 레시피를 자동으로 저장할게요':'자동 저장을 껐어요')});
$('#igManual').addEventListener('submit',e=>{e.preventDefault();const cap=$('#igMC').value.trim(),url=$('#igMU').value.trim();
  if(!cap){fxShake($('#igMC'));playSfx('error');return}if(url&&!igHttps(url)){fxShake($('#igMU'));toast('게시물 주소는 https:// 로 시작해야 해요');return}
  const h=$('#igMA').value||igHandle((url.match(/instagram\.com\/([\w.]+)/)||[])[1])||'me';const add=igMerge(h,[{id:url||cap.slice(0,200),url,cap,ts:Date.now()}],false,'manual');
  if(!add.length){toast('이미 등록된 글이에요');return}$('#igMC').value='';$('#igMU').value='';igAfter(add,'manual')});
IG_SEC.addEventListener('click',e=>{const P=()=>igPosts();
  const s=e.target.closest('[data-igsave]');if(s){const p=P().find(x=>x.id===s.dataset.igsave);if(p&&igSave(p,false)){igRender();const b=IG_SEC.querySelector(`[data-igp="${CSS.escape(p.id)}"] [data-igopen]`);b&&fxPop(b)}return}
  const o=e.target.closest('[data-igopen]');if(o){playSfx('select');igOpenRecipe(o.dataset.igopen);return}
  const v=e.target.closest('[data-igview]');if(v){const p=P().find(x=>x.id===v.dataset.igview);if(!p)return;if(igIsSaved(p)){igOpenRecipe(p.saved);return}playSfx('select');
    const {r}=igRecipe(p);const e2=ev(r);toast(e2.reqMiss.length?`없는 재료: ${e2.reqMiss.map(nm).join(', ')}`:'지금 냉장고 재료로 다 만들 수 있어요!');fxPop(v);return}
  const hd=e.target.closest('[data-ighide]');if(hd){igW(IGK.p,P().filter(x=>x.id!==hd.dataset.ighide));playSfx('reject');igRender();return}
  const u=e.target.closest('[data-igunf]');if(u){const h=u.dataset.igunf;igW(IGK.a,igAccts().filter(a=>a.h!==h));igW(IGK.p,P().filter(p=>p.a!==h||igIsSaved(p)));playSfx('reject');toast(`@${h} 언팔로우했어요`);igRender();return}
  if(e.target.closest('#igMore')){IG_MORE=!IG_MORE;playSfx('select');igRender()}});

/* 자동 확인: 시작 · 화면 복귀 · 주기 (여러 탭이 같이 열려 있어도 '마지막 확인 시각'을 같이 봐서 한 번만) */
function igMaybe(why,gap){const s=igSet();if(Date.now()-(s.last||0)>=(gap||60000))igCheck(why)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){igMaybe('focus');igRender()}});
window.addEventListener('focus',()=>igMaybe('focus'));
setInterval(()=>{const s=igSet();if(s.iv&&!document.hidden)igMaybe('poll',s.iv*60000)},20000);
setTimeout(()=>igMaybe('start',30000),1500);
igRender();

/* 레시피 상세: 조리 순서의 'N분'을 누르면 멀티 타이머에 바로 추가 */
const _rdIg=renderDetail;renderDetail=function(e){_rdIg.apply(this,arguments);const ol=document.querySelector('#detail .steps');if(!e||!ol)return;const nm0=String(e.r.name||'').slice(0,7).trim();
  const w=document.createTreeWalker(ol,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())ns.push(w.currentNode);
  for(const n of ns){if(n.parentElement.closest('button,a,.eye'))continue;const t=n.nodeValue;if(!/\d\s*분/.test(t))continue;
    const sp=document.createElement('span');sp.innerHTML=esc(t).replace(/(\d{1,3})\s*분(?:\s*(\d{1,2})\s*초)?/g,(m,a,b)=>`<button type="button" class="tlink" data-tsec="${(+a)*60+(+b||0)}" data-tname="${esc(nm0+' '+a+'분')}" aria-label="${esc(m)} 타이머 시작">⏱ ${esc(m)}</button>`);n.replaceWith(sp)}};
document.addEventListener('click',e=>{const b=e.target.closest('.tlink[data-tsec]');if(!b)return;const s=+b.dataset.tsec;if(!(s>0&&s<=180*60))return;tAdd(b.dataset.tname,s);timerOpen(true);fxPop(b);toast(`${b.dataset.tname} 타이머를 시작했어요`)});
