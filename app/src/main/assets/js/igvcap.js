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
let IGV_LOCK=Promise.resolve();const igvUse=f=>{const p=IGV_LOCK.then(f,f);IGV_LOCK=p.catch(()=>{});return p};/* 글자 읽기 도구는 한 번에 한 일만 */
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
function igvBands(d,W,H,maxH){maxH=maxH||140;const row=new Uint16Array(H);for(let y=0;y<H;y++){let c=0;const o=y*W*4;for(let x=0;x<W;x++)if(d[o+x*4]===0)c++;row[y]=c}
  const B=[];let y=0;while(y<H){if(row[y]<3){y++;continue}let y1=y,gap=0,ink=0;while(y1<H&&gap<=6){if(row[y1]>=3){gap=0;ink+=row[y1]}else gap++;y1++}const top=y,bot=y1-gap;y=y1;const h=bot-top;if(h<8||h>maxH||ink<40)continue;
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
  const L=await igvUse(()=>igvOcrVideo(b,pc=>say&&say(`영상 속 자막을 읽는 중… ${pc}%`)));if(L.join('').length<30)return '';return igvToCap(L)}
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

/* ══ v199 썸네일 글씨로 요리 이름 정하기 ══
   인스타 레시피 썸네일(대표 사진)에는 '오이지 차지키' · '과메기 김밥' · '무조림 덮밥'처럼 요리 이름이 크게 쓰여 있는 경우가 많아요.
   대표 사진의 한글 글씨를 읽어(영어 글씨는 빼요), 캡션에도 나오는 말이거나 요리 이름 끝말(김밥 · 조림 · 덮밥 · 김치 …)로 끝나면 이름 후보로 써요.
   지금 이름이 이상하거나(튀김 · 2글자 이하 · 앞에 깨진 글자) 썸네일 이름이 더 자세하면(무조림 → 무조림 덮밥) 바꿔요.
   한가할 때 한 장씩(앱을 열 때마다 최대 10장), 새로 들어온 글은 먼저. 결과는 이 폰에 기억해요. */
const IGT_K='fridge-chef-thname';let IGT=null;const igtMap=()=>IGT||(IGT=igJ(IGT_K,{})||{});
function igtSave(){const T=igtMap();const ks=Object.keys(T);if(ks.length>600)ks.sort((a,b)=>T[a].t-T[b].t).slice(0,ks.length-600).forEach(k=>delete T[k]);try{localStorage.setItem(IGT_K,JSON.stringify(T))}catch(e){}}
const IGT_END=/(김밥|덮밥|비빔밥|볶음밥|주먹밥|솥밥|유부초밥|초밥|밥|조림|김치|물김치|깍두기|겉절이|장아찌|피클|국|탕|찌개|전골|볶음|무침|나물|전|부침개|튀김|구이|찜|샐러드|파스타|리조또|라면|국수|우동|냉면|쌀국수|떡볶이|카레|스튜|수프|스프|샌드위치|토스트|버거|피자|그라탕|오믈렛|덮죽|죽|케이크|쿠키|빵|소스|드레싱|딥|차지키|후무스|스테이크|강정|볶이|잡채|수육|보쌈|족발|만두|전병|떡|무스|푸딩|라떼|에이드|청|잼|절임|장|롤|말이|덮밥)$/;
async function igtImg(p){const u=String(p.img||'');const L=[];if(/^https:/.test(u)){L.push(`https://wsrv.nl/?url=${encodeURIComponent(u)}&w=1080&output=jpg&q=85`,u)}
  for(const x of L){try{const r=await fetch(x,{mode:'cors',referrerPolicy:'no-referrer'});if(!r.ok)continue;const b=await r.blob();if(!/^image\//.test(b.type||'')||b.size<3000)continue;const bm=await createImageBitmap(b);if(bm.width>=200)return bm}catch(e){}}
  try{const m=IMF_MEM&&IMF_MEM.get(imfKey(p));if(m&&m.d){const b=await (await fetch(m.d)).blob();return await createImageBitmap(b)}}catch(e){}return null}
async function igtRead(p){const bm=await igtImg(p);if(!bm)return null;const W=Math.min(1100,Math.max(800,bm.width)),H=Math.round(W*bm.height/bm.width);const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(bm,0,0,W,H);try{bm.close&&bm.close()}catch(e){}
  /* 흰 글씨(채도 낮고 밝은 픽셀)만 검게 남겨 글씨 띠를 찾고, 띠마다 한 줄로 읽어요. 못 찾으면 사진 전체를 흩어진 글씨 모드로 */
  const g=cv.getContext('2d',{willReadFrequently:true}),img=g.getImageData(0,0,W,H),d=img.data;let on=0;
  for(let i=0;i<d.length;i+=4){const mx=Math.max(d[i],d[i+1],d[i+2]),mn=Math.min(d[i],d[i+1],d[i+2]),l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;const k=l>200&&mx-mn<45;if(k)on++;const v=k?0:255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}
  const bands=on/(W*H)<0.25?igvBands(d,W,H,260):[];const mc=document.createElement('canvas');mc.width=W;mc.height=H;mc.getContext('2d').putImageData(img,0,0);
  const take=(t,c)=>{t=String(t||'').replace(/[^가-힣\s,]/g,' ').replace(/\s+/g,' ').trim();const ko=(t.match(/[가-힣]/g)||[]).length;return ko>=2&&(c||0)>=55?igvFix(t):''};
  return igvUse(async()=>{const w=await igvWorker();const out=[];try{
      if(bands.length){await w.setParameters({tessedit_pageseg_mode:'7'});const bc=document.createElement('canvas');
        for(const [x0,y0,x1,y1] of bands.slice(0,5)){bc.width=x1-x0;bc.height=y1-y0;const bg=bc.getContext('2d');bg.fillStyle='#fff';bg.fillRect(0,0,bc.width,bc.height);bg.drawImage(mc,x0,y0,x1-x0,y1-y0,0,0,bc.width,bc.height);
          const {data}=await w.recognize(bc);const t=take(data&&data.text,data&&data.confidence);if(t)out.push(t)}}
      if(!out.length){await w.setParameters({tessedit_pageseg_mode:'11'});const {data}=await w.recognize(cv);for(const ln of (data&&data.lines)||[]){const t=take(ln.text,ln.confidence);if(t)out.push(t)}}}
    catch(e){}finally{try{await w.setParameters({tessedit_pageseg_mode:'6'})}catch(e){}}return out})}
const igtBad=c=>{try{if(typeof HEAL_BADN!=='undefined'&&HEAL_BADN.test(c))return true}catch(e){}try{if(typeof pgIsHead==='function'&&pgIsHead(c))return true}catch(e){}return /^(오늘|이번|요즘|초간단|간단|자취|집밥|저녁|아침|점심|주말|다이어트)\s*(메뉴|요리|레시피)?$/.test(c)};
const igtZ=s=>String(s||'').replace(/[^가-힣]/g,'');
function igtPick(lines,p){const capz=igtZ(p.cap);const L=lines.map(x=>x.replace(/,/g,' ').replace(/\s+/g,' ').trim()).filter(x=>igtZ(x).length>=2);const C=[];
  for(let i=0;i<L.length;i++){C.push(L[i]);if(i+1<L.length)C.push(L[i]+' '+L[i+1]);if(i+2<L.length)C.push(L[i]+' '+L[i+1]+' '+L[i+2])}
  let best='',bs=0;for(const c0 of C){const c=c0.replace(/\s+/g,' ').trim(),z=igtZ(c);if(z.length<2||z.length>18)continue;try{if(igtBad(c))continue}catch(e){}if(/(곁들인|만들기|레시피|팔로우|저장|구독|좋아요|댓글)$/.test(c))continue;
    const inCap=capz.includes(z),end=IGT_END.test(c.split(' ').pop()||'')||IGT_END.test(z);if(!inCap&&!end)continue;const sc=(inCap?10:0)+(end?6:0)+Math.min(z.length,10)*0.3;if(sc>bs){bs=sc;best=c}}
  return best}
function igtBetter(T,N,cap){const t=igtZ(T),n=igtZ(N),capz=igtZ(cap);if(!t)return false;if(!n)return true;try{if(healBadName(N))return true}catch(e){}if(t===n)return false;if(n.length<=2)return true;
  if(t.includes(n))return true;if(n.includes(t)&&n.length-t.length<=2&&String(N).replace(/\s+/g,' ').trim().endsWith(String(T).trim()))return true;if(capz.includes(t)&&(!capz.includes(n)||t.length>n.length))return true;return false}
{const _rgT=igRecipe;igRecipe=function(p){const o=_rgT.apply(this,arguments);try{const x=p&&igtMap()[p.id];if(o&&o.r&&x&&x.n&&igtBetter(x.n,o.r.name,p.cap))return {...o,r:{...o.r,name:x.n}}}catch(e){}return o}}
let IGT_RUN=false,IGT_N=0;const IGT_Q=[];
async function igtRun(){if(IGT_RUN||navigator.onLine===false||document.hidden)return;IGT_RUN=true;let ch=0;
  try{const T=igtMap();const P=igPosts().filter(p=>/instagram\.com|instagr\.am/.test(p.url||'')&&igIsImg(p.img)&&!T[p.id]);const hasR=p=>{try{return !!igRecipe(p).r}catch(e){return false}};
    const L=[...IGT_Q.map(id=>P.find(p=>p.id===id)).filter(Boolean),...P.filter(hasR).sort((a,b)=>{const ba=igRecipe(a).r,bb=igRecipe(b).r;const bad=r=>{try{return healBadName(r.name)||igtZ(r.name).length<=3?1:0}catch(e){return 0}};return bad(bb)-bad(ba)||(b.ts||0)-(a.ts||0)})];IGT_Q.length=0;
    const seen=new Set();for(const p of L){if(seen.has(p.id))continue;seen.add(p.id);if(IGT_N>=10||document.hidden)break;IGT_N++;let lines=null;try{lines=await igtRead(p)}catch(e){}
      const n=lines?igtPick(lines,p):'';T[p.id]={n,t:Date.now()};igtSave();
      if(n){const P2=igPosts(),q=P2.find(x=>x.id===p.id);if(q&&q.saved){const i=MY.findIndex(m=>m.id===q.saved);if(i>=0&&igtBetter(n,MY[i].name,q.cap)){MY[i]={...MY[i],name:n};saveMy();ALLING=null}}ch++}
      await igvSleep(800)}}finally{IGT_RUN=false;if(!IGV_FORE&&!IGV_RUN)setTimeout(igvFree,20000)}
  if(ch){IG_POOLSIG='';try{igPool();igRender();if(typeof render==='function')render()}catch(e){}}}
{const _afT=igAfter;igAfter=function(added){const r=_afT.apply(this,arguments);try{if(Array.isArray(added))for(const p of added)if(p&&p.id)IGT_Q.push(p.id);if(added&&added.length)setTimeout(()=>pgIdle(igtRun),4000)}catch(e){}return r}}
setTimeout(()=>pgIdle(igtRun),20000);
/* v199: 재료 칸에 '소금만드는방법' · '만드는법' 같은 말이 붙지 않게(소셜 레시피 재료 이름 다듬기 마지막 단계) */
{const _snH=socIngName;socIngName=function(t){const v=_snH.apply(this,arguments);try{const z=String(v||'').replace(/\s+/g,'');if(/만드|만들|방법|레시피|조리순서/.test(z)){const k=z.replace(/(만드|만들|방법|레시피|조리순서).*$/,'');return k&&/[가-힣]/.test(k)?k:''}}catch(e){}return v}}
/* v199: '튀김에 찍어 먹어도 좋아요'처럼 곁들임으로만 나온 말이 이름이 되면, 캡션 첫 줄(짧은 제목)을 이름으로 */
function igtCtxOnly(name,cap){const z=igtZ(name);if(!z||z.length>6)return false;const c=String(cap||'');const re=new RegExp(z.split('').join('\\s*')+'(에|과|와|랑|이랑|이나|나)\\s*(찍|곁들|올려|함께|같이|싸|얹|비벼|넣어\\s*먹)','');if(!re.test(c))return false;
  const re2=new RegExp(z.split('').join('\\s*')+'\\s*(만들|레시피|만드는|완성)','');return !re2.test(c)}
function igtFirstLine(cap){const l=String(cap||'').split('\n').map(x=>x.replace(/[^가-힣A-Za-z0-9\s]/g,' ').replace(/\s+/g,' ').trim()).find(x=>x);if(!l)return '';const z=igtZ(l);if(z.length<2||z.length>16||/(요|다|죠|니다|세요)$/.test(l)||igtBad(l))return '';return l.replace(/[A-Za-z]+/g,' ').replace(/\s+/g,' ').trim()}
{const _rgC=igRecipe;igRecipe=function(p){const o=_rgC.apply(this,arguments);try{if(o&&o.r&&p&&p.cap&&!(igtMap()[p.id]||{}).n&&igtCtxOnly(o.r.name,p.cap)){const f=igtFirstLine(p.cap);if(f&&igtZ(f)!==igtZ(o.r.name))return {...o,r:{...o.r,name:f}}}}catch(e){}return o}}
