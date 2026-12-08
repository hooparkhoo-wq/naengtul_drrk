/* ── v173 링크를 못 읽으면 Claude가 직접 읽기 ──
   어떤 링크(인스타 게시물 · 유튜브 영상 · 블로그 글 등)를 붙여 넣었는데 레시피를 못 찾으면
   · Claude API 키가 있으면: 그 페이지를 통째로 찍은 화면(캡처) + 읽은 글 + 대표 사진을 Claude에게 보여 주고 레시피로 정리해 달라고 해요(자동).
   · 키가 없으면: 「Claude에게 읽어 달라고 하기(무료)」 → 링크와 부탁이 복사된 채로 Claude 앱이 열려요. 받은 답을 붙여 넣으면 채워져요.
   어느 글에나 똑같이 적용돼요(한 레시피만 고치는 게 아니라 링크를 받을 때마다). */
const CL_URL_RE=/https?:\/\/[^\s<>"']+/;
function clKey(u){u=String(u||'');let m=u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/)([\w-]{11})/);if(m)return 'yt:'+m[1];m=u.match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]{5,})/i);if(m)return 'ig:'+m[1];
  return 'u:'+u.replace(/[?#].*$/,'').replace(/\/+$/,'').replace(/^https?:\/\/(www\.|m\.)?/,'')}
function clFind(u){const k=clKey(u);return igPosts().filter(p=>clKey(p.url||p.id)===k||clKey(p.id)===k).sort((a,b)=>(b.rx?1:0)-(a.rx?1:0)||(b.cap||'').length-(a.cap||'').length)[0]||null}
/* 페이지 전체 캡처 주소(읽기 도우미가 실제 브라우저로 열어 찍어 줘요) */
async function clShot(u){for(const f of ['pageshot','screenshot']){try{const r=await fetch('https://r.jina.ai/'+u,{headers:{'X-Return-Format':f},cache:'no-store'});if(!r.ok)continue;
    const ct=r.headers.get('content-type')||'';if(/^image\//.test(ct)){const b=await r.blob();if(b.size>4.5e6)continue;const d=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result));fr.readAsDataURL(b)});
      const m=d.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);if(m)return {type:'image',source:{type:'base64',media_type:m[1],data:m[2]}}}
    const t=await r.text();const m=t.match(/https:\/\/[^\s"')\]]+\.(?:png|jpe?g|webp)(?:\?[^\s"')\]]*)?/i);if(m)return {type:'image',source:{type:'url',url:m[0]}}}catch(e){}}return null}
async function clPageText(u){try{const r=await fetch('https://r.jina.ai/'+u+(/youtu/.test(u)?(u.includes('?')?'&':'?')+'hl=ko&gl=KR':''),{headers:{'X-No-Cache':'true'},cache:'no-store'});if(r.ok)return (await r.text()).slice(0,12000)}catch(e){}return ''}
async function clClaude(u,p){const shot=await clShot(u);const page=await clPageText(u);const text=[p&&p.cap&&p.cap!=='x'?p.cap:'',page].filter(Boolean).join('\n\n---\n\n').slice(0,14000)||u;
  const I=[];if(shot)I.push(shot);if(p&&igIsImg(p.img)&&!igIsCdn(p.img))I.push({type:'image',source:{type:'url',url:p.img}});
  const ask=socPrompt(text,u,false)+'\n- 함께 보낸 화면 캡처(페이지 전체)와 사진에 보이는 재료 · 순서도 읽어서 써. 영상 페이지면 설명란 · 고정 댓글에 적힌 레시피를 찾아.';
  const call=c=>fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':getKey(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-haiku-5-5',max_tokens:2500,messages:[{role:'user',content:c}]})});
  let res=await call(I.length?[...I,{type:'text',text:ask}]:ask);if(!res.ok&&I.length&&res.status===400)res=await call(ask);
  const data=await res.json().catch(()=>({}));if(!res.ok){const m=(data.error&&data.error.message)||'';throw new Error('ERR:'+(res.status===401?'API 키가 올바르지 않아요.':/credit|balance/i.test(m)?'API 크레딧이 부족해요.':'Claude 연결 오류 ('+res.status+')'))}
  const o=parseOut((data.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n'));if(o&&o.error)throw new Error('ERR:'+o.error);return socRx(o)}
/* 글이 없으면(게시물을 아예 못 읽은 경우) 링크만 담은 글을 만들어 두고 거기에 레시피를 붙여요 */
function clEnsure(u){let p=clFind(u);if(p)return p;const id='link:'+clKey(u);igMerge('me',[{id,url:u,cap:u,img:'',ts:Date.now()}],false,'manual');return igPosts().find(x=>x.id===id)||clFind(u)}
function clFreePrompt(u,p){const t=p&&p.cap&&p.cap!=='x'&&p.cap!==u?p.cap:'';return `이 링크를 직접 열어서 읽어 줘: ${u}\n(영상이면 설명란 · 고정 댓글 · 자막, 사진이면 사진 속 글자까지 봐 줘. 링크를 못 열면 화면을 캡처해 보내 달라고 말해 줘.)\n\n`+socPrompt(t||'(링크 안의 글)',u,true)}
function clOffer(u,p,why){const m=$('#igQMsg');if(!m)return;const id=p?p.id:'';
  m.insertAdjacentHTML('beforeend',`<span class="cl-box"><br>${esc(why||'')}<details class="cl-more"><summary class="t-caption">기다리기 싫으면: Claude 앱에서 바로 정리하기</summary>
    <a class="chip" href="https://claude.ai/new" target="_blank" rel="noopener" data-clopen="${esc(u)}">① Claude에게 읽어 달라고 하기 (무료) ↗</a> <button type="button" class="chip" data-clpaste="${esc(id)}" data-clurl="${esc(u)}">② 받은 답 붙여 넣기</button>
    <textarea class="soc-pastebox" data-clbox="${esc(u)}" rows="3" hidden placeholder="Claude 답(코드 블록)을 여기에 붙여 넣어 주세요"></textarea></details></span>`)}
document.addEventListener('click',e=>{const op=e.target.closest('[data-clopen]');if(op){const u=op.dataset.clopen,pr=clFreePrompt(u,clFind(u));try{navigator.clipboard.writeText(pr)}catch(x){}const q=encodeURIComponent(pr);op.href=q.length<7000?'https://claude.ai/new?q='+q:'https://claude.ai/new';playSfx('tap');return}
  const ps=e.target.closest('[data-clpaste]');if(ps){const u=ps.dataset.clurl,box=document.querySelector(`[data-clbox="${CSS.escape(u)}"]`);if(box&&box.hidden){box.hidden=false;box.focus();return}
    const t=box?box.value:'';if(!t.trim())return;const p=clEnsure(u);if(p&&socFreeFill(p.id,t)){igMsg(`✓ Claude가 읽은 내용으로 레시피를 채웠어요.`,1);igRender()}}});
document.addEventListener('input',e=>{const b=e.target.closest&&e.target.closest('[data-clbox]');if(!b||!/\}\s*`*\s*$/.test(b.value))return;const p=clEnsure(b.dataset.clbox);if(p&&socFreeFill(p.id,b.value)){igMsg(`✓ Claude가 읽은 내용으로 레시피를 채웠어요.`,1);igRender()}});
{const _smC=igSmart;igSmart=async function(raw){const t=String(raw||'').trim(),urls=t.match(/https?:\/\/[^\s<>"']+/g)||[];const r=await _smC.apply(this,arguments);
  try{const u=urls[0];if(!u||!/instagram|instagr\.am|youtu|blog|naver|tistory|brunch|\.com|\.kr|\.net/i.test(u))return r;
    if(/instagram\.com\/[\w.]+\/?(\?|$)/i.test(u)&&!/\/(p|reel|reels|tv)\//i.test(u))return r;/* 계정 주소(팔로우)는 제외 */
    if(/youtube\.com\/(channel|@|c\/|user\/)/i.test(u))return r;/* 채널 주소는 제외 */
    const p=clFind(u);if(p&&igRecipe(p).r)return r;
    if(getKey()){igMsg('규칙으로는 레시피를 못 찾아서, Claude가 페이지를 직접 캡처해 읽는 중…',1);const pp=clEnsure(u);
      try{const rx=await clClaude(u,pp);const nr=socApplyRx(pp.id,rx);playSfx('success');igMsg(`✓ Claude가 링크를 직접 읽고 레시피로 정리했어요: <b>${esc(nr?nr.name:rx.name)}</b> (재료 ${rx.req.length}개)`,1);igRender()}
      catch(x){igMsg(`Claude도 레시피를 찾지 못했어요 (${esc(errText(x))}).`);clOffer(u,pp,'')}}
    else clOffer(u,p,'')}catch(e){}return r}}
