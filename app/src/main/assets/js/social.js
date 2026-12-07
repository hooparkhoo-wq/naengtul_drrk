/* ── 소셜 레시피 (v90): 인스타 · 유튜브 · 블로그 → 메뉴추천과 똑같은 레시피 형식 ──
   · 블로그 글 주소(네이버 블로그 · 티스토리 · 브런치 · 만개의레시피 · 그 밖의 레시피 글)를 붙여 넣으면 글을 읽어 레시피로 가져와요.
     글 읽기: 읽기 도우미(r.jina.ai)로 본문을 글자로 받아요(앱은 직접 읽기도 시도).
   · Claude API 키가 있으면(내 레시피 추가와 같은 키) 붙여 넣은 캡션 · 유튜브 설명 · 블로그 글을 Claude가
     앱 레시피 형식(메뉴명 · 시간 · 난이도 · 도구 · 필수/선택 재료 · 조리 순서 · 팁)으로 정리해요 → 글마다 p.rx에 저장.
     키가 없으면 지금처럼 글에서 재료·순서를 직접 찾아 읽어요.
   · 상세 화면: 소셜 레시피에 「✨ 레시피 형식으로 정리」(키 있을 때) · 명예의 전당(만개의레시피)에 「조리 순서 정리해서 보기」
     명예의 전당 정리 결과는 'fridge-chef-hallrx'에 저장해 두고, 다음부터는 메뉴추천 레시피처럼 조리 순서가 바로 보여요. */
const SOC_BLOGS='fridge-chef-ig-blogs',SOC_HALL='fridge-chef-hallrx';
const socIsBlog=h=>/^blog_/.test(String(h||''));
const socKind=r=>{const s=String(r&&r.src||'');return /youtu/i.test(s)?'유튜브':/instagram\.com|instagr\.am/i.test(s)?'인스타':(socIsBlog(r&&r.from)||(r&&r.ig&&s))?'블로그':'인스타'};
{const _who=igWho;igWho=function(h){if(socIsBlog(h)){const m=igJ(SOC_BLOGS,{})||{};return '✎ '+(m[h]||'블로그')}return _who(h)}}

/* ── Claude로 앱 레시피 형식 만들기 (글 → JSON) ── */
function socPrompt(text,src,forApp){return `아래는 ${src?`(${src}) `:''}요리 글이야. 내 요리 앱에 넣을 수 있게 레시피로 정리해 줘.

---
${String(text).slice(0,7000)}
---

아래 형식의 JSON 하나로만 답해${forApp?'. 다른 설명 없이 코드 블록 하나로만 줘':''}.
{"name":"메뉴 이름(짧게)","time":조리시간(분, 숫자),"diff":"하|중|상","tools":["pan","pot","micro","air" 중 필요한 것],"req":["필수 재료"],"opt":["있으면 좋은 재료"],"tags":["meal","drink","quick" 중 해당하는 것],"point":"한 줄 포인트(30자 이내)","steps":["조리 순서 한 단계씩"],"tip":"실패 줄이는 팁(있으면, 70자 이내)","keep":"밀프랩 보관법(해당되면, 짧게)","pair":"어울리는 술(술안주면, 짧게)"}

규칙:
- 재료 이름에는 분량을 빼고, 분량은 조리 순서 문장 안에 넣어 (예: "간장 2큰술, 설탕 1큰술을 넣고 섞어요").
- 소금·설탕·간장·식용유·후추·물은 기본 양념이라 재료 목록에서 빼.
- 재료 이름은 가능하면 이 목록의 표기를 그대로 써: ${[...KNOWN].slice(0,400).join(', ')}
- 둘 중 하나면 되는 재료는 "돼지고기|스팸"처럼 | 로 묶어.
- tools: pan=프라이팬, pot=냄비, micro=전자레인지, air=에어프라이어. tags: meal=밀프랩·반찬, drink=술안주, quick=15분 이내.
- 조리 순서는 3~10단계, 한 단계는 한두 문장으로 짧고 분명하게, 글쓴이 말투·이모지·해시태그·광고 문구는 빼고 앱 레시피처럼 담백하게 다시 써.
- 글에 없는 재료나 단계는 지어내지 마. 레시피가 아니면 {"error":"레시피가 없는 글이에요"} 만 답해.`}
async function socAI(text,src,imgs){const I=(imgs||[]).filter(u=>/^https:\/\//.test(u)).slice(0,4);
  const body=c=>JSON.stringify({model:'claude-haiku-5-5',max_tokens:2500,messages:[{role:'user',content:c}]});
  const call=c=>fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':getKey(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:body(c)});
  /* 블로그 글은 레시피가 사진(레시피 카드)에만 있는 경우가 많아서, 글의 사진도 몇 장 같이 보여 줘요. 사진을 못 읽으면 글만으로 다시 */
  let res=await call(I.length?[...I.map(u=>({type:'image',source:{type:'url',url:u}})),{type:'text',text:socPrompt(text,src,false)+'\n- 함께 보낸 사진(레시피 카드 등)에 적힌 재료·순서도 읽어서 써.'}]:socPrompt(text,src,false));
  if(!res.ok&&I.length&&res.status===400)res=await call(socPrompt(text,src,false));
  const data=await res.json().catch(()=>({}));if(!res.ok){const m=(data.error&&data.error.message)||'';throw new Error('ERR:'+(res.status===401?'API 키가 올바르지 않아요.':/credit|balance/i.test(m)?'API 크레딧이 부족해요.':'Claude 연결 오류 ('+res.status+')'))}
  const o=parseOut((data.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n'));if(o&&o.error)throw new Error('ERR:'+o.error);return socRx(o)}
/* Claude 결과를 앱 형식으로 다듬어 저장할 모양 */
function socRx(o){if(!o||typeof o!=='object'||!o.name)throw new Error('형식');const r=norm({...o,id:'my-tmp'},0);if(!r||!r.req.length||!r.steps.length)throw new Error('ERR:재료나 조리 순서를 찾지 못했어요.');
  return {name:r.name,time:r.time,diff:r.diff,tools:r.tools,tags:r.tags,req:r.req,opt:r.opt,point:r.point,steps:r.steps,tip:r.tip,keep:r.keep,pair:r.pair}}
/* 글에 rx가 있으면 그걸 레시피로 써요 (메뉴추천 레시피와 같은 형식) */
{const _igR=igRecipe;igRecipe=function(p){if(p&&p.rx&&p.__r===undefined){const kind=igIsYt(p.a)?'유튜브':socIsBlog(p.a)?'블로그':'인스타';
    const draft={...p.rx,point:p.rx.point||`${igWho(p.a)} ${kind} 레시피`,src:p.url,img:igIsImg(p.img)?p.img:'',from:p.a==='me'?'':p.a};
    const r=norm({...draft,id:'my-ig-'+igHash(p.id)},0);Object.defineProperty(p,'__r',{value:{r,draft},enumerable:false,configurable:true});return p.__r}
  const out=_igR(p);
  /* 키 없이 읽은 레시피도 순서 문장을 앱 형식처럼: 이모지·해시태그·@·주소 빼고, '재료 준비:' 줄은 문장으로 */
  if(out&&out.r&&!out.__fixed){const fx=s=>String(s||'').replace(IG_EMO,'').replace(/#[^\s#]+/g,'').replace(/@[\w.]+/g,'').replace(/https?:\/\/\S+/g,'').replace(/\s{2,}/g,' ').replace(/^\s*[-•·▪*]+\s*/,'').trim();
    out.r.steps=out.r.steps.map(s=>/^재료 준비:/.test(s)?'재료를 준비해요 — '+s.replace(/^재료 준비:\s*/,''):fx(s)).filter(s=>s.length>1);
    if(socIsBlog(p.a)&&/인스타에서 가져온|인스타 레시피$/.test(out.r.point))out.r.point=`${igWho(p.a)} 블로그 레시피`;out.__fixed=true}
  return out}}

/* ── 블로그 글 읽기 ── */
function socBlogUrl(u){u=String(u||'').trim();let m=u.match(/^https?:\/\/(?:m\.)?blog\.naver\.com\/([\w-]+)\/(\d+)/i);if(m)return `https://m.blog.naver.com/${m[1]}/${m[2]}`;
  m=u.match(/blog\.naver\.com\/PostView\.n[a-z]*\?[^#]*blogId=([\w-]+)[^#]*logNo=(\d+)/i)||u.match(/blog\.naver\.com\/PostView\.n[a-z]*\?[^#]*logNo=(\d+)[^#]*blogId=([\w-]+)/i);
  if(m)return /logNo=\d+[^#]*blogId/i.test(u)?`https://m.blog.naver.com/${m[2]}/${m[1]}`:`https://m.blog.naver.com/${m[1]}/${m[2]}`;return u.replace(/^http:/i,'https:')}
const socBlogHost=u=>{try{const x=new URL(u);const n=x.pathname.match(/^\/([\w-]+)\/\d+/);return /blog\.naver\.com$/i.test(x.hostname)&&n?'naver/'+n[1]:x.hostname.replace(/^www\.|^m\./,'')}catch(e){return 'blog'}};
async function socBlogRead(url){let t='';try{const r=await fetch('https://r.jina.ai/'+url,{headers:{'X-Return-Format':'markdown'}});if(r.ok)t=await r.text()}catch(e){}
  if(!/Markdown Content:/.test(t)){try{const r=await fetch('https://r.jina.ai/'+url,{headers:{'X-No-Cache':'true','X-Timeout':'20'}});if(r.ok)t=await r.text()}catch(e){}}
  let title=(t.match(/^Title:\s*(.+)$/m)||[])[1]||'',body=t.includes('Markdown Content:')?t.slice(t.indexOf('Markdown Content:')+17):'';
  if(!body){try{const h=String(await igFetch(url));title=title||((h.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)/i)||[])[1]||'');body=igText(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,''))}catch(e){}}
  const imgs=[...new Set([...body.matchAll(/!\[[^\]]*\]\((https:\/\/\S+?)\)(?=\]|\s|$)/g)].map(m=>m[1]))].filter(u=>/phinf|pstatic\.net|blogfiles|postfiles|daumcdn|kakaocdn|tistory|\.(jpe?g|png|webp)(\?|$)/i.test(u)&&!/(icon|logo|emoji|sticker|profile|static\/|blank|spacer|\.gif|storep-phinf|ssl\.pstatic\.net\/static|type=f\d{2,3}(_|$)|m\.blog\.naver\.com\/[\w-]+\/\d+$)/i.test(u));
  const text=body.replace(/\[?!\[[^\]]*\]\(https:\/\/\S+?\)(?=\]|\s|$)\]?(\([^)\s]*\))?/g,'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/^#{1,6}\s*/gm,'').replace(/^\s*[*\-]\s+$/gm,'').split('\n').map(l=>l.trim())
    .filter(l=>l&&!/^(공감|댓글|이웃추가|본문 바로가기|블로그 메뉴|URL 복사|신고|구독|로그인|카테고리|이 블로그|공유하기|저작자 명시|ⓒ|copyright)/i.test(l)&&l.length<400).join('\n').replace(/\n{2,}/g,'\n');
  title=title.replace(/\s*[:|]\s*네이버 블로그\s*$/,'').replace(/\s*-\s*티스토리\s*$/,'').trim();
  const name=(t.match(/^Title:.*?:\s*(.+?)\s*:\s*네이버 블로그/m)||[])[1]||'';
  return {title,text:text.slice(0,9000),img:imgs[0]||'',imgs:imgs.slice(0,6),blogName:name}}
async function socBlog(url){const u=socBlogUrl(url);igMsg('<span class="spin"></span>블로그 글을 읽는 중이에요… (10~30초)',1);$('#igGo').disabled=true;
  try{const B=await socBlogRead(u);if(!B.text||B.text.length<40){igMsg('글을 읽지 못했어요. 비공개 글이거나 사이트가 막았을 수 있어요. 글 내용을 복사해서 붙여 넣어도 돼요.');playSfx('error');return}
    const h='blog_'+igHash(socBlogHost(u)).slice(0,10);const M=igJ(SOC_BLOGS,{})||{};M[h]=B.blogName||M[h]||socBlogHost(u).replace(/^naver\//,'').slice(0,20);igW(SOC_BLOGS,M);
    let rx=null,why='';if(getKey()){igMsg('<span class="spin"></span>Claude가 레시피 형식으로 정리하는 중이에요…',1);try{rx=await socAI((B.title?B.title+'\n':'')+B.text,u,B.imgs)}catch(e){why=errText(e)}}
    const add=igMerge(h,[{id:'blog:'+u,url:u,cap:((B.title?B.title+'\n':'')+B.text).slice(0,2200),img:B.img,ts:Date.now()}],false,'manual');
    const id=h+':'+igHash('blog:'+u);igPatch(id,rx?{rx,imgs:B.imgs}:{imgs:B.imgs});IG_POOLSIG='';$('#igPaste').value='';if(add.length)igAfter(add,'manual');else{igPool();igRender()}
    const p=igPosts().find(x=>x.id===id),r=p&&igRecipe(p).r;
    igMsg(r?`✓ 블로그 레시피로 읽었어요: <b>${esc(r.name)}</b> (재료 ${r.req.length}개 · ${r.steps.length}단계)${rx?' · Claude가 앱 형식으로 정리했어요':''} → 메뉴추천에도 들어갔어요.`
      :`✓ 글을 가져왔어요. 다만 재료·만드는 법을 찾지 못해서 레시피로는 읽지 못했어요.${why?` (${esc(why)})`:getKey()?'':' Claude API 키가 있으면 더 잘 읽어요.'}`,1);playSfx(r?'success':'tap')}
  catch(e){igMsg('글을 읽지 못했어요. 잠시 뒤 다시 해 주세요.');playSfx('error')}finally{$('#igGo').disabled=false}}

/* ── 붙여넣기 칸: 블로그 주소는 블로그로, 캡션·유튜브는 가져온 뒤 Claude로 정리 ── */
const SOC_FEED=/(rss|feed|atom|\.xml|\.json)(\b|$)|rss\.app|feeds\./i;
{const _smart=igSmart;igSmart=async function(raw){const t=String(raw||'').trim(),urls=t.match(/https?:\/\/[^\s<>"']+/g)||[];
  const blog=urls.find(u=>!/instagram\.com|instagr\.am|youtube\.com|youtu\.be/i.test(u)&&!SOC_FEED.test(u));
  const rest=t.replace(/https?:\/\/[^\s<>"']+/g,'').trim();
  if(blog&&rest.length<30){await socBlog(blog);return}
  const before=new Set(igPosts().map(p=>p.id));await _smart(raw);
  /* 새로 들어온 글(캡션·유튜브 영상)은 키가 있으면 Claude로 앱 형식 정리 */
  if(!getKey())return;const fresh=igPosts().filter(p=>!before.has(p.id)&&!p.rx&&p.via==='manual'&&p.cap.length>=30).slice(0,3);
  for(const p of fresh){try{const prev=$('#igQMsg').innerHTML;igMsg(prev+'<br><span class="spin"></span>Claude가 레시피 형식으로 정리하는 중…',1);const rx=await socAI(p.cap,p.url);igPatch(p.id,{rx});IG_POOLSIG='';igPool();igRender();
    const r=igRecipe(igPosts().find(x=>x.id===p.id)).r;igMsg(`✓ <b>${esc(r.name)}</b> — Claude가 메뉴추천 레시피 형식으로 정리했어요 (재료 ${r.req.length}개 · ${r.steps.length}단계).`,1);playSfx('success')}catch(e){}}}}

/* ── 상세 화면 ── */
let HALLRX=igJ(SOC_HALL,{})||{};
function hallApply(id,o){const h=HALL.find(x=>x.id===id);if(!h||!o)return false;Object.assign(h,{steps:o.steps.slice(0,10),tip:o.tip||h.tip,keep:o.keep||h.keep||'',pair:o.pair||h.pair||'',point:h.point||o.point||''});h.organized=true;h.cheffy=false;return true}
/* 명예의 전당 653개 모두 냉털셰프가 쓴 조리 순서를 먼저 넣어 둬요 (Claude로 원문을 정리하면 그걸로 바뀌어요) */
if(window.HALL_STEPS)for(const h of HALL){const o=window.HALL_STEPS[String(h.id).slice(1)];if(o&&Array.isArray(o.s)&&o.s.length&&!h.steps.length){h.steps=o.s.slice(0,10);h.tip=h.tip||o.t||'';h.cheffy=true}}
/* 같은 이름의 다른 명예의 전당 레시피(재료만 조금 다른 버전)는 같은 순서를 빌려 써요 */
{const byName={},nk=n=>String(n||'').replace(/\s/g,'');for(const h of HALL)if(h.cheffy&&!byName[nk(h.name)])byName[nk(h.name)]=h;for(const h of HALL){if(h.steps.length)continue;const o=byName[nk(h.name)];if(o){h.steps=o.steps.slice();h.tip=h.tip||o.tip||'';h.cheffy=true}}}
for(const [id,o] of Object.entries(HALLRX))if(o&&Array.isArray(o.steps)&&o.steps.length)hallApply(id,o);
function hallSave(id,o){const rx=socRx({...o,name:o.name||(HALL.find(x=>x.id===id)||{}).name,req:o.req&&o.req.length?o.req:(HALL.find(x=>x.id===id)||{}).req});HALLRX[id]={steps:rx.steps,tip:rx.tip,keep:rx.keep,pair:rx.pair,point:rx.point};igW(SOC_HALL,HALLRX);hallApply(id,HALLRX[id])}
{const _rd=renderDetail;renderDetail=function(e){_rd.apply(this,arguments);const r=e&&e.r,d=$('#detail');if(!r||!d)return;
  d.querySelectorAll('.pill.ig').forEach(p=>p.textContent=socKind(r));
  if(r.hall){const box=d.querySelector('.srcbtn');
    if(!r.steps.length&&box){box.insertAdjacentHTML('beforebegin',`<div class="soc-org"><button type="button" class="chat-send" data-hallorg="${esc(r.id)}">📋 조리 순서 정리해서 보기</button>
      <p class="t-caption" id="hallMsg">만개의레시피 원문을 읽고 메뉴추천 레시피처럼 3~10단계로 정리해요${getKey()?' (Claude API 키 사용)':''}.</p>
      ${getKey()?'':`<details class="soc-free"><summary class="t-caption">키 없이 무료로: Claude 앱에서 정리하기</summary><p class="t-caption">① 버튼을 누르면 부탁할 글이 복사되고 Claude가 열려요 ② 보내고 답의 코드 블록을 복사 ③ 돌아와서 ③을 눌러요.</p>
        <div class="soc-row"><a class="chip" href="https://claude.ai/new" target="_blank" rel="noopener" data-hallopen="${esc(r.id)}">① 복사하고 Claude 열기 ↗</a><button type="button" class="chip" data-hallpaste="${esc(r.id)}">③ 복사한 답으로 채우기</button></div>
        <textarea class="soc-pastebox" data-hallbox="${esc(r.id)}" rows="3" hidden placeholder="Claude 답을 여기에 붙여 넣어 주세요"></textarea></details>`}</div>`)}
    else if(r.steps.length&&r.src){const ol=d.querySelector('.db ol,.db .steps')||d.querySelector('.db h3');if(ol&&!d.querySelector('.soc-hsrc'))(ol.closest('ol')||ol).insertAdjacentHTML('afterend',r.cheffy?`<p class="t-caption soc-hsrc">🍳 냉털셰프 정리 · 앱에 적힌 재료로 직접 쓴 조리 순서라 원문 레시피와 양념 비율·순서가 다를 수 있어요 · <a class="btn--text" href="${esc(r.src)}" target="_blank" rel="noopener">원문 보기 ↗</a>${getKey()?` · <button type="button" class="btn--text" data-hallorg="${esc(r.id)}">원문 기준으로 다시 정리</button>`:''}</p><p class="t-caption" id="hallMsg"></p>`:`<p class="t-caption soc-hsrc">만개의레시피 원문을 앱 형식으로 정리한 순서예요 · <a class="btn--text" href="${esc(r.src)}" target="_blank" rel="noopener">원문 보기 ↗</a></p>`)}}
  /* 소셜 레시피: 키가 있으면 앱 형식으로 다시 정리 */
  const p=(r.ig||/instagram\.com|instagr\.am|youtu/i.test(r.src||'')||socIsBlog(r.from))?igPostOf(r):null;
  if(p&&!p.rx&&getKey()){const a=d.querySelector('.ig-dacts');a&&a.insertAdjacentHTML('beforeend',`<button type="button" class="chip" data-socorg="${esc(p.id)}">✨ 레시피 형식으로 정리</button>`)}}}
const hallMsg=(t,c)=>{const m=$('#hallMsg');if(m){m.className='t-caption'+(c?' '+c:'');m.innerHTML=t}};
document.addEventListener('click',async e=>{const T=e.target;
  const ho=T.closest('[data-hallorg]');if(ho){const r=findR(ho.dataset.hallorg);if(!r)return;
    if(!getKey()){playSfx('tap');const f=$('#detail .soc-free');f&&(f.open=true);hallMsg('Claude API 키가 없어요. 아래 「키 없이 무료로」로 정리하거나, 내 레시피 추가 화면에서 키를 넣어 주세요.','bad');return}
    btnLoading(ho,true);hallMsg('<span class="spin"></span>Claude가 원문을 읽고 정리하는 중이에요… (10~30초)');
    try{const o=await callClaude(r.src);if(o&&o.error)throw new Error('ERR:'+o.error);hallSave(r.id,o);playSfx('success');toast(`'${r.name}' 조리 순서를 정리했어요`);render()}
    catch(x){playSfx('error');hallMsg(esc(x instanceof TypeError?'인터넷 연결을 확인해 주세요.':errText(x)),'bad')}finally{btnLoading(ho,false)}return}
  const hop=T.closest('[data-hallopen]');if(hop){const r=findR(hop.dataset.hallopen);if(!r)return;const pr=buildPrompt(r.src,true);hop.href='https://claude.ai/new?q='+encodeURIComponent(pr);try{navigator.clipboard.writeText(pr)}catch(x){}return}
  const hp=T.closest('[data-hallpaste]');if(hp){const id=hp.dataset.hallpaste,box=document.querySelector(`[data-hallbox="${CSS.escape(id)}"]`);if(box&&box.hidden){box.hidden=false}let t='';try{t=await Promise.race([navigator.clipboard.readText(),new Promise(r=>setTimeout(()=>r(''),1500))])}catch(x){}
    if(!t&&box&&!box.value){box.focus();hallMsg('복사한 답을 아래 칸에 붙여 넣으면 바로 채워요.');return}t=t||(box&&box.value)||'';try{const o=parseOut(t);if(o.error)throw new Error('ERR:'+o.error);hallSave(id,o);playSfx('success');toast('조리 순서를 정리했어요');render()}catch(x){playSfx('error');hallMsg(esc(errText(x)==='결과를 읽지 못했어요. 다시 시도하거나 다른 주소로 해 보세요.'?'답을 읽지 못했어요. 코드 블록 전체를 복사했는지 확인해 주세요.':errText(x)),'bad')}return}
  const so=T.closest('[data-socorg]');if(so){const p=igPosts().find(x=>x.id===so.dataset.socorg);if(!p)return;btnLoading(so,true);
    try{const rx=await socAI(p.cap,p.url,p.imgs);igPatch(p.id,{rx});IG_POOLSIG='';const np=igPosts().find(x=>x.id===p.id),nr=igRecipe(np).r;
      if(np.saved){const i=MY.findIndex(x=>x.id===np.saved);if(i>=0){MY[i]={...nr,id:MY[i].id};saveMy();ALLING=null}}
      igPool();igRender();render();playSfx('success');toast(`'${nr.name}' — 메뉴추천 레시피 형식으로 정리했어요`)}
    catch(x){playSfx('error');toast(x instanceof TypeError?'인터넷 연결을 확인해 주세요':errText(x))}finally{btnLoading(so,false)}return}});
document.addEventListener('input',e=>{const b=e.target.closest&&e.target.closest('[data-hallbox]');if(!b||!/\}\s*`*\s*$/.test(b.value))return;try{const o=parseOut(b.value);if(o.error)return;hallSave(b.dataset.hallbox,o);playSfx('success');toast('조리 순서를 정리했어요');render()}catch(x){}});

/* ── 소셜 탭 글자 ── */
{const ph=document.querySelector('#pgInsta .phead .t-caption');if(ph)ph.textContent='인스타 · 유튜브 · 블로그 레시피를 모아 보고, 레시피는 메뉴추천에도 같은 모양으로 들어가요.';
  const qt=document.querySelector('#igQuick .ig-qt .t-caption');if(qt)qt.textContent='인스타 · 유튜브 · 블로그 주소나 게시물 캡션 아무거나';
  const pa=$('#igPaste');if(pa)pa.placeholder='예) https://blog.naver.com/아이디/글번호  (블로그 레시피 글)\nhttps://www.youtube.com/watch?v=…  (유튜브 영상·채널)\nhttps://www.instagram.com/요리계정/ 또는 인스타 캡션 붙여 넣기';
  const go=$('#igGo');if(go)go.textContent='가져오기';const rm=$('#igRecMore');if(rm)rm.textContent='소셜 탭 ›';const t=$('#igT');if(t)t.textContent='팔로우 · 가져온 레시피'}
/* 앞에서 이미 만들어 둔 소셜 레시피 목록도 새 형식으로 다시 */
IG_POOLSIG='';igPool();

/* ── 인스타 표지 사진: 피드에 사진이 안 온 글(릴스·캐러셀)은 게시물 페이지를 읽기 도우미로 읽어 대표 사진을 가져와요 (v94)
   찾은 사진은 igThumbRun이 이 폰에 작은 사진으로 저장해 둬서, 인스타 사진 주소가 만료돼도 계속 보여요.
   내 레시피로 저장해 둔 글도 사진이 없으면 같이 채워요. */
const IG_CV2='fridge-chef-ig-cover2';
async function socIgCover(url){const u=String(url||'').split('?')[0];let img='';
  try{const r=await fetch('https://r.jina.ai/'+u);if(r.ok){const t=await r.text();const m=[...t.matchAll(/!\[[^\]]*\]\((https:\/\/[^)\s]*(?:cdninstagram\.com|fbcdn\.net)[^)\s]*)\)/g)].map(x=>x[1]).find(x=>/scontent|fbcdn/i.test(x)&&!/static\.cdninstagram|rsrc\.php|\/rsrc\/|s150x150|s320x320|profile|_s\.jpg/i.test(x));if(m)img=m}}catch(e){}
  if(!img){try{const h=String(await igFetch(u));const m=h.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)/i)||h.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image/i);if(m)img=m[1].replace(/&amp;/g,'&')}catch(e){}}
  return igIsImg(img)?img:''}
igCoverFind=async function(){const tried=igJ(IG_CV2,{})||{};let n=0,ch=0;
  for(const p of igPosts().sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,IG_TH_MAX)){if(igIsImg(p.img)||!/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\//i.test(p.url||''))continue;if(Date.now()-(tried[p.id]||0)<6*3600e3)continue;if(++n>12)break;
    tried[p.id]=Date.now();const u=await socIgCover(p.url);
    if(u){const P=igPosts(),o=P.find(x=>x.id===p.id);if(o){o.img=u;igW(IGK.p,P);ch++;if(o.saved){const i=MY.findIndex(x=>x.id===o.saved);if(i>=0&&!MY[i].img){MY[i]={...MY[i],img:u};saveMy();ALLING=null}}}}}
  igW(IG_CV2,tried);if(ch){IG_POOLSIG='';igPool();typeof igRender==='function'&&igRender();typeof render==='function'&&render()}return ch};
/* 내 레시피로 저장된 인스타 레시피 중 사진 없는 것: 원문 글 사진으로 채우기 */
(function(){const P=igPosts();let c=0;MY.forEach((r,i)=>{if(r.img||!r.src)return;const p=P.find(x=>x.url&&x.url===r.src&&igIsImg(x.img));if(p){MY[i]={...r,img:p.img};c++}});if(c){saveMy();ALLING=null;render()}})();
setTimeout(()=>{try{igThumbRun()}catch(e){}},2500);

/* ── 소셜 레시피를 영상으로 보기 (v95) ──
   · 유튜브: youtube-nocookie 임베드 · 인스타: 게시물 공식 임베드(instagram.com/p|reel/코드/embed) — 앱이 영상 파일을 받아 오지 않고 원래 자리에서 재생해요.
   · 카드에는 ▶ 표시만, 상세 화면에서 사진을 누르면(또는 「▶ 영상으로 보기」) 그 자리에서 영상이 재생돼요. 데이터를 아끼려고 누를 때만 불러와요. */
function socVideo(r){const s=String(r&&r.src||'');const v=typeof ytVid==='function'?ytVid(s):'';
  if(v&&/youtu/i.test(s))return {kind:'yt',tall:/\/shorts\//i.test(s),url:`https://www.youtube-nocookie.com/embed/${v}?playsinline=1&rel=0&autoplay=1`,label:'유튜브'};
  const m=s.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]{5,})/i);
  if(m)return {kind:'ig',tall:true,reel:m[1]!=='p',url:`https://www.instagram.com/${m[1]==='p'?'p':'reel'}/${m[2]}/embed/`,label:'인스타'};return null}
{const _card=card;card=function(e){let h=_card.apply(this,arguments);const r=e&&e.r,v=r&&(r.ig||r.from||/instagram|youtu/i.test(r.src||''))&&socVideo(r);
  if(v&&(v.kind==='yt'||v.reel))h=h.replace('</figure>','<span class="rph-play" aria-label="영상">▶</span></figure>');return h}}
{const _rdv=renderDetail;renderDetail=function(e){_rdv.apply(this,arguments);const r=e&&e.r,v=r&&socVideo(r),d=$('#detail');if(!v||!d)return;const f=d.querySelector('.rph-detail');if(!f)return;
  f.classList.add('soc-vf');f.insertAdjacentHTML('beforeend',`<button type="button" class="soc-vbtn" data-socvid="1" aria-label="${v.label} 영상으로 보기">▶</button>`);
  const m=d.querySelector('.dh .meta');m&&m.insertAdjacentHTML('beforeend',`<button type="button" class="pill soc-vpill" data-socvid="1">▶ ${v.kind==='yt'||v.reel?'영상으로 보기':'게시물로 보기'}</button>`)}}
document.addEventListener('click',e=>{const b=e.target.closest('#detail [data-socvid],#detail .soc-vf');if(!b||e.target.closest('.rph-edit'))return;const r=findR(st.sel),v=r&&socVideo(r),f=$('#detail .rph-detail');if(!v||!f)return;
  playSfx('select');f.outerHTML=`<div class="soc-video${v.tall?' is-tall':''}${v.kind==='ig'?' is-ig':''}"><iframe src="${esc(v.url)}" title="${esc(r.name)} ${v.label} 영상" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  document.querySelectorAll('#detail [data-socvid]').forEach(x=>x.remove())});
