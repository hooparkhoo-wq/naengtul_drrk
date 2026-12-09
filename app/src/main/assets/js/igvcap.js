/* ── v198 인스타 릴스 영상 속 자막 읽기 (AI 없이, 이 폰 안에서) ──
   캡션에 레시피가 없고 영상 안에 자막(화면 글씨)으로 재료 · 순서가 나오는 릴스를 위해:
   ① 릴스 페이지에 자막 파일(자동 자막 · 직접 단 자막)이 있으면 그 글을 먼저 써요.
   ② 없으면 영상을 받아 1~2초 간격으로 장면을 뽑고, 글자 읽기(OCR, tesseract.js · 한국어+영어)로 화면 속 자막을 읽어요.
      같은 자막이 이어지는 장면은 건너뛰고, 겹치는 줄은 하나로 합쳐요.
   ③ 읽은 줄 중 양이 붙은 줄(돼지고기 300g · 간장 2스푼)은 재료로, 조리 동작이 있는 줄은 1. 2. 3. 순서로 붙여
      기존 규칙(재료 이름 · 조리 문장)으로 레시피를 만들어요. 레시피가 되면 캡션 아래에 [영상 자막에서 읽은 내용]으로 붙여요.
   · 링크를 붙여 넣은 릴스: 바로 읽어요(화면에 진행 상황 표시).
   · 팔로우한 계정 글 중 레시피로 못 읽은 영상: 한가할 때 한 편씩(앱을 열 때마다 최대 3편, 화면을 끄면 멈춰요 · 발열 방지).
   · 같은 글은 3일 안에 다시 시도하지 않아요. */
const IGV_TRY='fridge-chef-igvcap-try',IGV_TJS='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
const IGV_MARK='[영상 자막에서 읽은 내용]';
let IGV_WP=null,IGV_RUN=false,IGV_N=0;const IGV_Q=[];
const igvSleep=ms=>new Promise(r=>setTimeout(r,ms));
function igvLoadTjs(){if(window.Tesseract)return Promise.resolve(window.Tesseract);return new Promise((ok,no)=>{const s=document.createElement('script');s.src=IGV_TJS;s.async=true;s.onload=()=>window.Tesseract?ok(window.Tesseract):no(new Error('tesseract'));s.onerror=()=>no(new Error('tesseract'));document.head.appendChild(s)})}
function igvWorker(){if(IGV_WP)return IGV_WP;IGV_WP=(async()=>{const T=await igvLoadTjs();const w=await T.createWorker(['kor','eng'],1,{logger:()=>{}});try{await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'})}catch(e){}return w})();
  IGV_WP.catch(()=>{IGV_WP=null});return IGV_WP}
async function igvFree(){const p=IGV_WP;IGV_WP=null;if(p){try{const w=await p;await w.terminate()}catch(e){}}}

/* ── ① 자막 파일 ── */
function igvSubUris(html){const t=String(html||'').replace(/\\+\//g,'/').replace(/\\+u0026/gi,'&').replace(/&amp;/g,'&');const out=[];
  for(const re of [/"video_subtitles_uri"\s*:\s*"(https:[^"]+)"/g,/"subtitles?_uri"\s*:\s*"(https:[^"]+)"/g,/"(?:caption|captions|subtitle|subtitles)_url"\s*:\s*"(https:[^"]+)"/g,/(https:\/\/[^"'\s<>]+?\.(?:vtt|srt)(?:\?[^"'\s<>]*)?)/g])
    for(const m of t.matchAll(re))out.push(m[1]);return [...new Set(out)].slice(0,3)}
function igvVtt(t){t=String(t||'');if(!/-->/.test(t))return [];const L=[];for(let l of t.split(/\r?\n/)){l=l.replace(/<[^>]+>/g,'').trim();if(!l||/-->/.test(l)||/^(WEBVTT|NOTE|STYLE|\d+)$/.test(l)||/^Kind:|^Language:/.test(l))continue;if(L[L.length-1]!==l)L.push(l)}return L}
async function igvGetText(u){for(const x of [u,'https://corsproxy.io/?url='+encodeURIComponent(u),'https://api.allorigins.win/raw?url='+encodeURIComponent(u)]){try{const r=await fetch(x,{referrerPolicy:'no-referrer'});if(r.ok){const t=await r.text();if(/-->/.test(t))return t}}catch(e){}}return ''}

/* ── ② 영상 받기 · 장면 뽑기 · 글자 읽기 ── */
async function igvBlob(u){for(const x of [u,'https://corsproxy.io/?url='+encodeURIComponent(u),'https://api.allorigins.win/raw?url='+encodeURIComponent(u)]){const c=new AbortController(),tm=setTimeout(()=>c.abort(),60000);
    try{const r=await fetch(x,{signal:c.signal,referrerPolicy:'no-referrer',mode:'cors'});if(!r.ok)continue;const b=await r.blob();if(b.size>60000&&b.size<80e6&&!/text|html|json/.test(b.type||''))return b}catch(e){}finally{clearTimeout(tm)}}return null}
function igvSeek(v,t){return new Promise(ok=>{let done=false;const f=()=>{if(done)return;done=true;v.removeEventListener('seeked',f);ok()};v.addEventListener('seeked',f);try{v.currentTime=t}catch(e){f()}setTimeout(f,4000)})}
/* 장면의 '밝은 글씨 + 진한 테두리' 모양 지도(자막이 바뀌었는지 보는 용도) */
function igvSig(g,W,H){const d=g.getImageData(0,0,W,H).data,gw=40,gh=64,s=new Uint8Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const i=((Math.floor((y+.5)*H/gh))*W+Math.floor((x+.5)*W/gw))*4;const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;s[y*gw+x]=l>215?1:l<40?2:0}return s}
function igvMSig(d,W,H){const gw=120,gh=Math.round(120*H/W),s=new Uint8Array(gw*gh);for(let y=0;y<H;y++){const gy=Math.floor(y*gh/H),o=y*W*4;for(let x=0;x<W;x++)if(d[o+x*4]===0)s[gy*gw+Math.floor(x*gw/W)]=1}return s}
function igvMDiff(a,b){let x=0,u=0;for(let i=0;i<a.length;i++){if(a[i]||b[i])u++;if(a[i]!==b[i])x++}return u?x/u:0}
const igvDiff=(a,b)=>{let n=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++;return n/a.length};
async function igvOcrVideo(blob,say){const url=URL.createObjectURL(blob);const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.setAttribute('playsinline','');v.setAttribute('muted','');v.crossOrigin='anonymous';v.src=url;
  const lines=[];try{await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(new Error('video'));setTimeout(()=>no(new Error('video')),25000);try{v.load()}catch(e){}});
    const dur=Math.min(v.duration||0,150);if(!dur||!v.videoWidth)return [];const W=Math.min(720,v.videoWidth),H=Math.round(W*v.videoHeight/v.videoWidth);
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});const bw=document.createElement('canvas');bw.width=W;bw.height=H;const bg=bw.getContext('2d');const oc=document.createElement('canvas');const w=await igvWorker();
    const step=dur>90?2.2:dur>45?1.6:1.2;let prev=null,k=0,shots=0;const total=Math.ceil(dur/step);
    for(let t=0.4;t<dur&&shots<60;t+=step){k++;if(document.hidden&&!IGV_FORE){await igvSleep(1500);if(document.hidden)break}
      await igvSeek(v,t);try{g.drawImage(v,0,0,W,H)}catch(e){break}
      /* 자막 글씨만 남기기: 밝은(흰 · 노란) 글씨는 검게, 나머지는 하얗게 → 글자 읽기가 훨씬 정확해요. 밝은 곳이 너무 넓으면(흰 상자 자막) 원래 장면으로 */
      const img=g.getImageData(0,0,W,H);const br=igvMask(img.data,W,H);const useM=br>0.0015&&br<0.2;if(useM)bg.putImageData(img,0,0);const bands=useM?igvBands(img.data,W,H):[];
      /* 자막 글씨 모양이 앞 장면과 거의 같으면(같은 자막) 건너뛰어요 */
      const sig=useM?igvMSig(img.data,W,H):igvSig(g,W,H);if(prev&&prev.length===sig.length&&(useM?igvMDiff(sig,prev)<0.18:igvDiff(sig,prev)<0.015))continue;prev=sig;if(useM&&!bands.length)continue;shots++;say&&say(Math.round(k/total*100));
      /* 한 장면의 여러 줄은 한 자막(줄바꿈된 문장)으로 이어요 */
      /* 글씨가 모인 띠만 잘라 2배로 키워 읽어요(작은 자막도 또렷하게 · 다른 곳 잡음은 빼요) */
      try{const F=[];const parts=bands.length?bands:[null];for(const bd of parts){let src=cv;if(bd){const [x0,y0,x1,y1]=bd;const sc=Math.min(2.5,Math.max(1,60/(y1-y0+1)*1.6));oc.width=Math.round((x1-x0)*sc);oc.height=Math.round((y1-y0)*sc);const og=oc.getContext('2d');og.fillStyle='#fff';og.fillRect(0,0,oc.width,oc.height);og.imageSmoothingEnabled=true;og.drawImage(bw,x0,y0,x1-x0,y1-y0,0,0,oc.width,oc.height);src=oc}
          const {data}=await w.recognize(src);for(const ln of (data&&data.lines)||[]){const tx=igvClean(ln.text);if(tx&&(ln.confidence||0)>=50)F.push(tx)}}if(F.length)lines.push(igvJoin(F))}catch(e){}
      await igvSleep(60)}}
  finally{try{v.removeAttribute('src');v.load()}catch(e){}URL.revokeObjectURL(url)}
  return igvDedupe(lines)}
/* 자막 글씨 고르기: 밝은 글씨 가운데 바로 옆에 진한 테두리 · 그림자 · 상자가 있는 것만 검게, 나머지는 하얗게(흰 접시 · 밝은 배경은 빠져요) */
function igvMask(d,W,H){const n=W*H,L=new Uint8Array(n),dk=new Uint8Array(n),t=new Uint8Array(n);for(let i=0,j=0;i<n;i++,j+=4)L[i]=d[j]*.3+d[j+1]*.59+d[j+2]*.11;
  for(let i=0;i<n;i++)dk[i]=L[i]<80?1:0;const R=3;
  for(let y=0;y<H;y++){let c=0;const o=y*W;for(let x=0;x<Math.min(W,R);x++)c+=dk[o+x];for(let x=0;x<W;x++){if(x+R<W)c+=dk[o+x+R];if(x-R-1>=0)c-=dk[o+x-R-1];t[o+x]=c>0?1:0}}
  for(let x=0;x<W;x++){let c=0;for(let y=0;y<Math.min(H,R);y++)c+=t[y*W+x];for(let y=0;y<H;y++){if(y+R<H)c+=t[(y+R)*W+x];if(y-R-1>=0)c-=t[(y-R-1)*W+x];dk[y*W+x]=c>0?1:0}}
  let on=0;for(let i=0,j=0;i<n;i++,j+=4){const k=L[i]>195&&dk[i];if(k)on++;const v=k?0:255;d[j]=d[j+1]=d[j+2]=v;d[j+3]=255}return on/n}
/* 검은 글씨가 모인 가로 띠(자막 줄) 찾기 */
function igvBands(d,W,H){const row=new Uint16Array(H);for(let y=0;y<H;y++){let c=0;const o=y*W*4;for(let x=0;x<W;x++)if(d[o+x*4]===0)c++;row[y]=c}
  const B=[];let y=0;while(y<H){if(row[y]<3){y++;continue}let y1=y,gap=0,ink=0;while(y1<H&&gap<=6){if(row[y1]>=3){gap=0;ink+=row[y1]}else gap++;y1++}const top=y,bot=y1-gap;y=y1;const h=bot-top;if(h<8||h>140||ink<40)continue;
    let x0=W,x1=0;for(let yy=top;yy<bot;yy++){const o=yy*W*4;for(let x=0;x<W;x++)if(d[o+x*4]===0){if(x<x0)x0=x;if(x>x1)x1=x}}if(x1-x0<12)continue;B.push([Math.max(0,x0-10),Math.max(0,top-8),Math.min(W,x1+10),Math.min(H,bot+8),ink])}
  return B.sort((a,b)=>b[4]-a[4]).slice(0,4).sort((a,b)=>a[1]-b[1]).map(b=>b.slice(0,4))}
function igvJoin(F){let s=F[0];for(let i=1;i<F.length;i++){const a=s,b=F[i];s=/[.!?~요다]$/.test(a)&&!IGV_AMT.test(b)?a+'\n'+b:a+' '+b}return s}
function igvClean(s){s=String(s||'').replace(/[|_=<>{}\[\]\\^`@#$*;:'"‘’“”«»]/g,' ').replace(/(^|[\s가-힣])(?!(?:ml|kg|cc|tbsp|tsp)(?![A-Za-z]))[A-Za-z]{2,}(?=$|[\s가-힣.,])/g,'$1 ').replace(/(\d{1,2}0)[89](?![\d.])/g,'$1g').replace(/\s+/g,' ').trim();if(s.length<2)return '';const ko=(s.match(/[가-힣]/g)||[]).length;
  if(ko<2&&!/\d\s*(g|kg|ml|l|큰술|작은술|스푼|숟가락|컵|개|T|t)(?![A-Za-z])/i.test(s))return '';/* 글자 대부분이 기호 · 깨진 글자면 버려요 */if(ko/s.replace(/\s/g,'').length<0.4&&!/\d/.test(s))return '';return s}
/* ── 글자 읽기 실수 고치기: 재료 이름 · 요리 말 사전에서 한 글자만 다른 말로 바로잡아요(양넘→양념, 앙파→양파) ── */
const IGV_COOK=['양념','고기','넣고','넣어','볶아','볶아주세요','볶고','끓여','끓이고','버무려','조물조물','주세요','센불','중불','약불','완성','참기름','들기름','다진마늘','다진파','앞다리살','뒷다리살','목살','삼겹살','올려','올리고','뿌려','섞어','섞고','재워','익으면','익혀','구워','데쳐','썰어','손질','준비','팬에','냄비에','그릇에','물기','한입','크기','송송','어슷','채썰어','깍둑','반개','한줌','꼬집','스푼','큰술','작은술','숟가락','종이컵','밥숟가락','설탕','간장','고춧가루','고추장','된장','소금','후추','식초','물엿','올리고당','맛술','굴소스','케찹','마요네즈'];
let IGV_DICT=null;function igvDict(){if(IGV_DICT)return IGV_DICT;const W=new Set(IGV_COOK);try{for(const x of KNOWN)W.add(x)}catch(e){}try{for(const x of BASIC)W.add(x)}catch(e){}try{allIngs().slice(0,1500).forEach(x=>W.add(x))}catch(e){}
  const words=[...W].filter(w=>/^[가-힣]{2,5}$/.test(w)),mask=new Map();for(const w of words)for(let i=0;i<w.length;i++){const k=w.slice(0,i)+'?'+w.slice(i+1);mask.set(k,mask.has(k)&&mask.get(k)!==w?'':w)}
  IGV_DICT={set:new Set(words),one:new Set([...W].filter(w=>/^[가-힣]$/.test(w))),mask};return IGV_DICT}
function igvFix(s){const D=igvDict();return String(s).replace(/[가-힣]{2,}/g,tok=>{const ch=[...tok],ok=new Uint8Array(ch.length);
    for(let L=5;L>=2;L--)for(let i=0;i+L<=ch.length;i++){const sub=ch.slice(i,i+L).join('');if(D.set.has(sub))for(let k=i;k<i+L;k++)ok[k]=1}
    for(let L=Math.min(5,ch.length);L>=3;L--)for(let i=0;i+L<=ch.length;i++){let cov=0;for(let k=i;k<i+L;k++)cov+=ok[k];if(cov>=L-0||cov>1)continue;const sub=ch.slice(i,i+L);
      for(let j=0;j<L;j++){const key=sub.slice(0,j).join('')+'?'+sub.slice(j+1).join('');const w=D.mask.get(key);if(w&&w.length===L){for(let k=0;k<L;k++){ch[i+k]=w[k];ok[i+k]=1}break}}}
    return ch.join('')})}
function igvScore(s){const D=igvDict();let n=0;for(const t of String(s).match(/[가-힣]{2,}/g)||[]){for(let L=Math.min(5,t.length);L>=2;L--){let f=false;for(let i=0;i+L<=t.length;i++)if(D.set.has(t.slice(i,i+L))){n+=L;f=true;break}if(f)break}}return n}
const igvBig=s=>{const z=s.replace(/(스푼|큰술|작은술|숟가락|반개|주세요|[\d\s.,])/g,''),B=new Set();for(let i=0;i<z.length-1;i++)B.add(z.slice(i,i+2));return B};
function igvSim(a,b){const A=igvBig(a),B=igvBig(b);if(!A.size||!B.size)return 0;let n=0;for(const x of A)if(B.has(x))n++;return n/Math.min(A.size,B.size)}
function igvDedupe(L0){const L=L0.map(igvFix),out=[];for(const s of L){let hit=-1;for(let j=Math.max(0,out.length-10);j<out.length;j++)if(igvSim(s,out[j])>=0.7){hit=j;break}
    if(hit<0)out.push(s);else{const a=igvScore(s),b=igvScore(out[hit]);if(a>b||(a===b&&s.length>out[hit].length))out[hit]=s}}return out}

/* ── ③ 읽은 줄 → 레시피 글 ── */
const IGV_AMT=/(\d+(?:\.\d+)?\s*(g|kg|ml|L|l|cc|큰술|작은술|스푼|숟가락|숟갈|컵|개|알|장|줌|꼬집|쪽|대|모|봉지|팩|캔|T|t|tbsp|tsp)(?![A-Za-z])|\d\/\d|약간|조금|적당량|(반|한|두|세|네)\s?(개|컵|큰술|작은술|스푼|숟가락|줌|꼬집|모|쪽|대|장|알|봉지|팩|캔))/i;
function igvHasIng(x){const D=igvDict();const t=x.replace(/[^가-힣\s]/g,' ');for(const w of t.split(/\s+/)){if(!w)continue;if(D.one.has(w))return true;for(let L=Math.min(5,w.length);L>=2;L--)for(let i=0;i+L<=w.length;i++){const sub=w.slice(i,i+L);if(D.set.has(sub)&&!IGV_COOK.includes(sub))return true;if(D.set.has(sub)&&/^(설탕|간장|고춧가루|고추장|된장|소금|후추|식초|물엿|올리고당|맛술|굴소스|케찹|마요네즈|참기름|들기름|다진마늘|다진파|앞다리살|뒷다리살|목살|삼겹살)$/.test(sub))return true}}return false}
function igvToCap(lines0){const lines=[];for(const l of lines0)for(const x of String(l).split('\n'))if(x.trim())lines.push(x.trim());const ing=[],rest=[];for(const l0 of lines){const l=IGV_AMT.test(l0)&&!(SOC_VERB&&SOC_VERB.test(l0))?l0.replace(/((?:\d+(?:\.\d+)?|반|한|두)\s*(?:g|kg|ml|L|cc|큰술|작은술|스푼|숟가락|컵|개|알|장|줌|꼬집|쪽|대|모|봉지|팩|캔|T|t))\s+(?=[가-힣])/gi,'$1\n'):l0;for(const x of l.split('\n')){const isV=SOC_VERB&&SOC_VERB.test(x);if(IGV_AMT.test(x)&&x.length<=40&&!(isV&&x.length>18)){if(igvHasIng(x))ing.push(x)}else if(isV&&igvScore(x)>=2)rest.push(x);else if((ing.length||rest.length)&&!isV&&x.length<=20&&igvHasIng(x)&&!/(요|다|죠)[.!~]?$/.test(x))ing.push(x)/* 양 없이 재료 이름만 나온 줄 */;else if(!rest.length&&!ing.length&&igvScore(x)>=2&&x.length<=30)rest.push(x)/* 맨 앞 제목 줄 */}}
  const steps=typeof ytcSteps==='function'?ytcSteps(rest.join('\n')):rest.join('\n');return '\n\n'+IGV_MARK+'\n'+(ing.length?'재료\n'+ing.join('\n')+'\n\n만드는 법\n':'')+steps}

/* ── 글 하나 읽기 ── */
let IGV_FORE=false;
function igvCode(p){return typeof socIgCode==='function'?socIgCode(p.url||p.id):((String(p.url||'').match(/\/(?:p|reel|reels|tv)\/([\w-]{5,})/)||[])[1]||'')}
function igvNeed(p){if(!p||!/instagram\.com|instagr\.am/.test(p.url||'')||String(p.cap||'').includes(IGV_MARK)||p.rx)return false;
  try{const o=igRecipe(p);if(!o.r)return true;if(typeof lfIsAuto==='function'&&lfIsAuto(p))return true;if(typeof pgQ==='function'&&['temp','partial','not'].includes(pgQ(p).q))return true}catch(e){return false}return false}
async function igvRead(p,say){const code=igvCode(p);if(!code)return '';let html='';
  try{const r=await fetch('https://r.jina.ai/https://www.instagram.com/reel/'+code+'/',{headers:{'X-Return-Format':'html'}});if(r.ok)html=await r.text()}catch(e){}
  /* ① 자막 파일 */for(const u of igvSubUris(html)){const L=igvVtt(await igvGetText(u));if(L.join('').length>=30)return igvToCap(L)}
  /* ② 화면 자막 */let mp4=typeof socPickMp4==='function'?socPickMp4(html):'';if(!mp4&&typeof socIgMp4==='function'){try{mp4=await socIgMp4(code)}catch(e){}}if(!mp4)return '';
  say&&say('영상을 받는 중…');const b=await igvBlob(mp4);if(!b)return '';say&&say('영상 속 자막을 읽는 중… (처음 한 번은 글자 읽기 도구를 받아요)');
  const L=await igvOcrVideo(b,pc=>say&&say(`영상 속 자막을 읽는 중… ${pc}%`));if(L.join('').length<30)return '';return igvToCap(L)}
async function igvApply(p,add){const base=String(p.cap||'').replace(/\n*…더 보기\s*$/,'');const cap=(base+add).slice(0,9000);
  const ok=typeof ytcHasRecipe==='function'?ytcHasRecipe(cap):true;if(!ok)return false;const q=igPatch(p.id,{cap,full:1});if(q)delete q.__r;
  try{const P=igPosts();const x=P.find(y=>y.id===p.id);if(x){delete x.__r;igW(IGK.p,P)}}catch(e){}IG_POOLSIG='';try{igPool();igRender();if(typeof render==='function')render()}catch(e){}return true}
function igvMarkTry(id){const T=igJ(IGV_TRY,{})||{};T[id]=Date.now();const ks=Object.keys(T);if(ks.length>400)ks.sort((a,b)=>T[a]-T[b]).slice(0,ks.length-400).forEach(k=>delete T[k]);try{localStorage.setItem(IGV_TRY,JSON.stringify(T))}catch(e){}}

/* 팔로우한 계정 글: 한가할 때 한 편씩 */
async function igvRun(){if(IGV_RUN||navigator.onLine===false||document.hidden)return;IGV_RUN=true;const T=igJ(IGV_TRY,{})||{};
  try{const L=igPosts().filter(p=>!(Date.now()-(T[p.id]||0)<3*864e5)).filter(igvNeed).sort((a,b)=>(b.ts||0)-(a.ts||0));
    for(const p of L){if(IGV_N>=3||document.hidden)break;IGV_N++;igvMarkTry(p.id);let add='';try{add=await igvRead(p)}catch(e){}if(add)await igvApply(p,add);await igvSleep(3000)}}
  finally{IGV_RUN=false;if(!IGV_FORE)setTimeout(igvFree,20000)}}
/* 붙여 넣은 릴스: 바로 */
async function igvNow(p){if(!p||IGV_FORE||!igvNeed(p))return;IGV_FORE=true;const say=m=>{try{igMsg(typeof m==='number'?`영상 속 자막을 읽는 중… ${m}%`:m,1)}catch(e){}};
  say('캡션에 레시피가 없어서 영상 자막을 확인하는 중…');igvMarkTry(p.id);let add='';try{add=await igvRead(p,say)}catch(e){}
  try{if(add&&await igvApply(p,add)){const r=igRecipe(igPosts().find(x=>x.id===p.id)||p).r;say(`✓ 영상 자막에서 레시피를 읽었어요${r?`: <b>${esc(r.name)}</b> (재료 ${r.req.length}개)`:''} → 메뉴추천에 들어갔어요.`);playSfx('success')}
    else say('영상에서 레시피 자막을 찾지 못했어요. 자막이 없거나 글씨가 작으면 못 읽을 수 있어요.')}catch(e){}finally{IGV_FORE=false;setTimeout(igvFree,20000)}}
{const _afV=igAfter;igAfter=function(added,why){const r=_afV.apply(this,arguments);try{if(Array.isArray(added)&&added.length){if(why==='manual'){const p=added.find(igvNeed);if(p)setTimeout(()=>igvNow(p),600)}else setTimeout(()=>pgIdle(igvRun),5000)}}catch(e){}return r}}
{const _ckV=igCheck;igCheck=async function(){const r=await _ckV.apply(this,arguments);setTimeout(()=>pgIdle(igvRun),8000);return r}}
setTimeout(()=>pgIdle(igvRun),15000);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!IGV_FORE&&!IGV_RUN)igvFree()});
/* 이미 가져온 릴스를 다시 붙여 넣어도(「이미 가져온 글이에요」) 레시피가 없으면 자막을 읽어요 */
{const _smV=igSmart;igSmart=async function(raw){const r=await _smV.apply(this,arguments);try{const sc=typeof igPostCode==='function'?igPostCode(String(raw||'')):'';if(sc){const p=igPosts().find(x=>igvCode(x)===sc&&igvNeed(x));if(p)setTimeout(()=>igvNow(p),700)}}catch(e){}return r}}
