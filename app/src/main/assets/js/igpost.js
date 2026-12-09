/* ── v168 인스타 게시물 주소 하나만 붙여 넣어도 그 글을 가져와요 ──
   팔로우로는 인스타가 보여 주는 최근 글 6개 정도만 읽을 수 있어서, 예전 레시피 글은 못 가져왔어요.
   게시물(…/p/코드, …/reel/코드) 주소를 붙여 넣으면 그 게시물의 '퍼가기' 화면을 읽기 도우미(r.jina.ai)로 읽어서
   계정 이름 · 캡션 · 사진을 꺼내 레시피로 읽어요. 캡션을 같이 붙여 넣은 경우는 예전처럼 그 캡션을 써요. */
function igPostCode(u){const m=String(u||'').match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]{5,})/i);return m?m[1]:''}
function igPostEmbedParse(t,sc){t=String(t||'');if(!/Markdown Content/i.test(t))return null;
  const hm=t.match(/\[([\w.]{1,30})\]\(https:\/\/www\.instagram\.com\/\1\/\?utm_source=ig_embed/);const h=hm?hm[1].toLowerCase():'';
  let cap='';if(h){const key=`[${hm[1]}](https://www.instagram.com/${hm[1]}/?utm_source=ig_embed`;let i=t.lastIndexOf(key);
    if(i>=0){let s=t.slice(i+key.length);s=s.slice(s.indexOf(')')+1);const e=s.search(/\[View all|\[Add a comment|\[_Instagram_\]|\[더 보기|\[댓글/);if(e>=0)s=s.slice(0,e);
      cap=s.replace(/\[(#[^\]]+)\]\([^)]*\)/g,' $1').replace(/\[(@[^\]]+)\]\([^)]*\)/g,' $1').replace(/!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[ \t]+/g,' ').trim()}}
  const im=t.match(/!\[Image \d+:[^\]]*(?:post shared by|게시물)[^\]]*\]\((https:\/\/[^)\s]+)\)/i)||t.match(/!\[Image \d+:[^\]]*\]\((https:\/\/[^)\s]*t51\.(?:82787|71878|29350)-15[^)\s]*)\)/);
  return {h,cap,img:im?im[1]:'',sc}}
async function igPostFetch(sc){const u=`https://www.instagram.com/p/${sc}/embed/captioned/`;let last='';
  for(const hd of [{'X-No-Cache':'true'},{}]){try{const r=await fetch('https://r.jina.ai/'+u,{headers:hd,cache:'no-store'});if(r.ok){const t=await r.text();const o=igPostEmbedParse(t,sc);if(o&&o.cap)return o;last='캡션이 비어 있어요'}else last='HTTP '+r.status}catch(e){last=String(e&&e.message||e)}}
  throw new Error(last||'못 읽었어요')}
{const _smP=igSmart;igSmart=async function(raw){const t=String(raw||'').trim(),urls=t.match(/https?:\/\/[^\s<>"']+/g)||[],rest=t.replace(/https?:\/\/[^\s<>"']+/g,'').trim();
  const igu=urls.find(u=>/instagram\.com|instagr\.am/i.test(u)),sc=igu&&igPostCode(igu);
  if(!sc||rest.length>=20)return _smP.apply(this,arguments);
  igMsg('게시물을 읽는 중…',1);const go=$('#igGo');go&&(go.disabled=true);
  try{const o=await igPostFetch(sc);let h=o.h&&!IG_NOT_HANDLE.test(o.h)?o.h:'me';const url=`https://www.instagram.com/p/${sc}/`;
    if(h!=='me'&&!igAccts().some(a=>a.h===h)){const A=igAccts();if(A.length<IG_MAXA){A.push({h,feed:'',ok:0,err:''});igW(IGK.a,A)}}
    const ex=igPosts().find(p=>p.url===url||p.id===url);if(ex&&(ex.rx||String(ex.cap||'').length+20>=o.cap.length)){igMsg('이미 가져온 글이에요.',1);playSfx('tap');$('#igPaste').value='';igRender();return}
    const add=igMerge(h,[{id:url,url,cap:o.cap,img:o.img,ts:Date.now()}],false,'manual');$('#igPaste').value='';
    if(!add.length){igMsg('이미 가져온 글이에요.',1);playSfx('tap');return}
    const {r}=igRecipe(add[0]);igAfter(add,'manual');
    igMsg(r?`✓ <b>@${esc(h)}</b> 게시물을 레시피로 읽었어요: <b>${esc(r.name)}</b> (재료 ${r.req.length}개) → 메뉴추천에 들어갔어요.`:`✓ <b>@${esc(h)}</b> 게시물을 가져왔어요. 다만 캡션에 재료·만드는 법이 없어서 레시피로는 읽지 못했어요(「레시피가 아닌 글」에 있어요).`,1)}
  catch(e){igMsg(`✗ 게시물을 읽지 못했어요 (${esc(igErr(e))}). 비공개 계정이거나 인스타가 잠시 막았을 수 있어요. 게시물 캡션을 복사해서 주소와 함께 붙여 넣어 주세요.`);playSfx('error')}
  finally{go&&(go.disabled=false)}}}
/* ── v170 유튜브 영상 설명 읽기 보강 ──
   유튜브가 읽기 도우미를 로봇으로 보고 막거나(로그인 요구), 해외 서버라 제목 · 설명을 영어로 자동 번역해 보여 줘서
   설명란 레시피를 못 읽던 문제 → 한국어(hl=ko)로 다시 읽고, 화면 글(마크다운)에서 펼친 설명란을 꺼내요. */
function ytDescFromMd(t){t=String(t||'');const tm=t.match(/^Title:\s*(.+)$/m);let title=tm?tm[1].trim():'';
  const M=[...t.matchAll(/(\d{4}년 \d{1,2}월 \d{1,2}일)([\s\S]*?)(…\.\.\.더보기|\.\.\.더보기|…더보기|간략히 콘텐츠|## 챕터|$)/g)];let d=M.length?M[M.length-1][2]:'';const cut=M.length&&/더보기/.test(M[M.length-1][3]||'');
  d=d.replace(/\[(#[^\]]+)\]\([^)]*\)/g,' $1').replace(/\[\d{1,2}:\d{2}(?::\d{2})?\]\([^)]*\)\s*-\s*[^\[]*/g,' ').replace(/!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/🔻+[^🔻]*🔻+/g,' ').replace(/[ \t]+/g,' ').trim();
  if(cut&&d)d+='\n…더 보기';/* v180: 설명란이 잘린 채로 읽혔다는 표시(검사에서 「원문 확인 필요」) */const cm=t.match(/youtube\.com\/channel\/(UC[\w-]{22})\/(?:videos|about)/);return {title,desc:d,chan:cm?cm[1]:''}}
/* 한 줄로 이어진 설명을 줄로 나눠요: 「재료 스파게티면 80g 마늘 20개 …」 「조리방법 1. … 2. …」 */
function ytDescLines(d){d=String(d||'');if((d.match(/\n/g)||[]).length>=4)return d;
  d=d.replace(/\s*(재료|조리\s*방법|만드는\s*법|레시피|양념)\s*(?=[가-힣])/g,(m,h)=>`\n${h}\n`).replace(/\s+(\d{1,2})\.\s+(?=\S)/g,'\n$1. ');
  d=d.replace(/(\n재료\n)([\s\S]*?)(?=\n(?:조리\s*방법|만드는\s*법|\d{1,2}\.)|$)/,(m,h,b)=>h+b.replace(/(\d+(?:\.\d+)?\s*(?:g|kg|ml|L|개|숟갈|숟가락|큰술|작은술|스푼|컵|단|줌|꼬집|T|t|장|쪽|알)(?:\s*~\s*[^\s]+\s*(?:컵|반))?|약간|반\s*개|반개|양\s*조절|적당량|취향껏)\s+/g,'$1\n'));
  return d}
{const _yv=ytVideoInfo;ytVideoInfo=async function(vid){let o={title:'',desc:'',chan:'',name:''};try{o=await _yv.apply(this,arguments)}catch(e){}
  const han=s=>/[가-힣]/.test(s||'');
  if(!o.desc||(!han(o.desc)&&han(o.title))||(o.title&&!han(o.title))){
    for(const hd of [{'X-No-Cache':'true'},{}]){try{const r=await fetch('https://r.jina.ai/'+`https://www.youtube.com/watch?v=${vid}&hl=ko&gl=KR&persist_hl=1`,{headers:hd,cache:'no-store'});if(!r.ok)continue;
      const x=ytDescFromMd(await r.text());if(x.desc&&x.desc.length>20){o={...o,title:han(x.title)||!o.title?x.title:o.title,desc:x.desc,chan:o.chan||x.chan};break}}catch(e){}}}
  if(!o.name){try{const r=await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v='+vid)}&format=json`);if(r.ok){const j=await r.json();o={...o,name:String(j.author_name||''),title:o.title||String(j.title||'')}}}catch(e){}}
  if(o.desc)o.desc=ytDescLines(o.desc);return o}}
