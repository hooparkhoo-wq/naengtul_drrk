/* ── v193 유튜브 자막 읽기 (AI 없이) ──
   영상 설명란에 레시피가 없으면, 영상의 자막(직접 단 자막 · 자동 생성 자막)을 가져와 문장으로 나눈 뒤
   기존 규칙(재료 이름 · 조리 동사 문장)으로 레시피를 찾아요. 한국어 자막을 먼저, 없으면 다른 언어 자막을 써요.
   · 영상을 붙여 넣을 때: 바로 자막까지 확인
   · 팔로우한 채널의 영상 중 레시피로 못 읽은 것: 한가할 때 한 편씩(앱을 열 때마다 최대 6편)
   화면에 그려진 글자(자막이 아닌 영상 속 글씨)는 영상 그림을 받아 올 수 없어서 읽지 못해요. */
const YTC_TRY='fridge-chef-ytcap-try';
function ytcTracks(html){const s=String(html||'');const i=s.indexOf('"captionTracks":');if(i<0)return [];const end=s.indexOf('"audioTracks"',i)>0?s.indexOf('"audioTracks"',i):i+20000;const seg=s.slice(i,end);const out=[];
  for(const ch of seg.split('{"baseUrl":"').slice(1)){const b=ch.match(/^((?:[^"\\]|\\.)*)"/);if(!b)continue;const base=ytUnesc(b[1]).replace(/\\u0026/g,'&');const lang=(ch.match(/"languageCode":"([\w-]+)"/)||[])[1]||'';out.push({base,lang,asr:/"kind":"asr"/.test(ch.split('{"baseUrl"')[0])})}
  return out.filter(t=>/timedtext/.test(t.base))}
function ytcText(t){t=String(t||'').trim();if(!t)return '';const L=[];
  if(/^[\[{]/.test(t)||/"events"\s*:/.test(t)){try{const j=JSON.parse(t.slice(t.indexOf('{')));for(const e of j.events||[]){const s=(e.segs||[]).map(x=>x.utf8||'').join('').replace(/\s+/g,' ').trim();if(s&&s!=='\n')L.push(s)}}catch(e){}}
  if(!L.length)for(const m of t.matchAll(/<(?:text|p)\b[^>]*>([\s\S]*?)<\/(?:text|p)>/g)){const s=m[1].replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();if(s)L.push(s)}
  if(!L.length)return '';
  /* 자막 조각을 이어 붙여 문장으로(…요 · …다 · …죠 · …니다 에서 끊기) */
  const joined=L.join(' ').replace(/\[(음악|박수|웃음|Music|Applause)\]/gi,' ').replace(/\s+/g,' ');
  return joined.split(/(?<=(?:요|다|죠|니다|세요|어요|아요|해요|네요|구요|고요)[.!?~]?)\s+/).map(x=>x.trim()).filter(x=>x.length>=4).join('\n').slice(0,6000)}
async function ytcGet(u){const c=[u+'&fmt=json3',u];for(const x of c){
    for(const via of [x=>fetch(x).then(r=>r.ok?r.text():''),x=>fetch('https://r.jina.ai/'+x,{headers:{'X-Return-Format':'text'}}).then(r=>r.ok?r.text():''),x=>fetch('https://api.allorigins.win/raw?url='+encodeURIComponent(x)).then(r=>r.ok?r.text():''),x=>fetch('https://corsproxy.io/?url='+encodeURIComponent(x)).then(r=>r.ok?r.text():'')]){
      try{const t=await via(x);const tx=ytcText(t);if(tx.length>=30)return tx}catch(e){}}}return ''}
async function ytTranscript(vid,html){try{if(!html)html=String(await igFetch(`https://www.youtube.com/watch?v=${vid}`))}catch(e){return ''}
  const T=ytcTracks(html);if(!T.length)return '';const ord=t=>(t.lang.startsWith('ko')?0:10)+(t.asr?1:0);T.sort((a,b)=>ord(a)-ord(b));
  for(const t of T.slice(0,3)){const tx=await ytcGet(t.base);if(tx)return tx}return ''}
/* 설명란만으로 레시피가 되는지 */
function ytcHasRecipe(cap){try{const o=socParse({id:'ytc-tmp',a:'me',url:'',cap:String(cap||''),img:''});return !!(o&&o.r)}catch(e){return false}}
/* 자막 문장 중 조리 동작이 있는 문장은 「1. 2. 3.」 순서로 붙여서, 문장이 잘게 쪼개지지 않게 해요 */
function ytcSteps(tx){let n=0;return String(tx).split('\n').map(l=>{const t=l.replace(/^(자\s*)?(먼저|그다음에?|그리고|이제|여기에|그\s*다음|마지막으로|다음으로)\s*/,'').trim();
    if(t.length>=6&&SOC_VERB.test(t)&&!/(구독|좋아요|알림|댓글|채널|영상|안녕하세요)/.test(t)&&!/(볼게요|보겠습니다|해\s*볼게요)$/.test(t))return `${++n}. ${t}`;return l}).join('\n')}
const ytcWrap=tx=>'\n\n[영상 자막에서 읽은 내용]\n'+ytcSteps(tx);
/* 영상을 붙여 넣을 때: 설명란에 레시피가 없으면 자막까지 */
{const _yvi=ytVideoInfo;ytVideoInfo=async function(vid){const o=await _yvi.apply(this,arguments);try{if(o&&!ytcHasRecipe((o.title||'')+'\n'+(o.desc||''))){try{igMsg('설명란에 레시피가 없어서 영상 자막을 읽는 중…',1)}catch(e){}
      const tx=await ytTranscript(vid);if(tx)return {...o,desc:(o.desc||'')+ytcWrap(tx),cap:1}}}catch(e){}return o}}
/* 팔로우한 채널 영상 중 레시피로 못 읽은 것: 한가할 때 한 편씩 */
let YTC_RUN=false,YTC_N=0;
async function ytcRun(){if(YTC_RUN||navigator.onLine===false)return;YTC_RUN=true;const T=igJ(YTC_TRY,{})||{};let got=0;
  try{const L=igPosts().filter(p=>/youtu/.test(p.url||'')&&!p.rx&&!/\[영상 자막에서 읽은 내용\]/.test(p.cap||'')&&!(Date.now()-(T[p.id]||0)<3*864e5)).filter(p=>{try{return !igRecipe(p).r}catch(e){return false}}).sort((a,b)=>(b.ts||0)-(a.ts||0));
    for(const p of L){if(YTC_N>=6)break;const vid=(String(p.url).match(/(?:[?&]v=|youtu\.be\/|\/shorts\/)([\w-]{11})/)||[])[1];if(!vid)continue;
      T[p.id]=Date.now();YTC_N++;try{localStorage.setItem(YTC_TRY,JSON.stringify(T))}catch(e){}
      const tx=await ytTranscript(vid);if(tx){igPatch(p.id,{cap:(String(p.cap||'').replace(/\n*…더 보기\s*$/,'')+ytcWrap(tx)).slice(0,8000),full:1});IG_POOLSIG='';got++}
      await new Promise(r=>setTimeout(r,2000))}}finally{YTC_RUN=false}
  if(got){try{igPool();igRender();render()}catch(e){}}}
setTimeout(()=>pgIdle(ytcRun),9000);
{const _ck6=igCheck;igCheck=async function(){const r=await _ck6.apply(this,arguments);setTimeout(ytcRun,4000);return r}}
