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
async function igtImgFrom(x){try{const r=await fetch(x,{mode:'cors',referrerPolicy:'no-referrer'});if(!r.ok)return null;const b=await r.blob();if(!/^image\//.test(b.type||'')||b.size<3000)return null;const bm=await createImageBitmap(b);return bm.width>=200?bm:null}catch(e){return null}}
async function igtImg(p){const u=String(p.img||'');const L=[];if(/^https:/.test(u)){L.push(`https://wsrv.nl/?url=${encodeURIComponent(u)}&w=1080&output=jpg&q=85`,u,`https://i0.wp.com/${u.replace(/^https:\/\//,'').replace(/\?.*$/,'')}?w=1080`)}
  for(const x of L){const bm=await igtImgFrom(x);if(bm)return bm}
  /* 사진 주소가 만료됐으면 게시물에서 대표 사진을 새로 찾아요 */
  try{const sc=typeof igPostCode==='function'?igPostCode(p.url||''):'';if(sc&&typeof igPostFetch==='function'){const o=await igPostFetch(sc);if(o&&o.img){const bm=await igtImgFrom(`https://wsrv.nl/?url=${encodeURIComponent(o.img)}&w=1080&output=jpg&q=85`)||await igtImgFrom(o.img);if(bm)return bm}}}catch(e){}
  try{const m=IMF_MEM&&IMF_MEM.get(imfKey(p));if(m&&m.d){const b=await (await fetch(m.d)).blob();return await createImageBitmap(b)}}catch(e){}
  /* 화면에 보이는 그 사진으로 */try{const d=p.disp;if(d){const bm=/^data:/.test(d)?await createImageBitmap(await (await fetch(d)).blob()):(await igtImgFrom(`https://wsrv.nl/?url=${encodeURIComponent(d)}&w=1080&output=jpg&q=85`)||await igtImgFrom(d));if(bm)return bm}}catch(e){}return null}
/* 글씨 지도 3가지: ① 흰 글씨 + 바로 옆이 더 어두움(사진 위 흰 글씨) ② 밝고 채도 낮은 글씨 전체 ③ 진한 글씨(밝은 배경 위) */
function igtMaskOf(src,W,H,kind){const d=new Uint8ClampedArray(src),n=W*H,L=new Uint8Array(n),S=new Uint8Array(n);for(let i=0,j=0;i<n;i++,j+=4){L[i]=d[j]*.3+d[j+1]*.59+d[j+2]*.11;S[i]=Math.max(d[j],d[j+1],d[j+2])-Math.min(d[j],d[j+1],d[j+2])}
  let mean=null;if(kind===4){/* 주변 평균보다 확 밝은 픽셀(밝은 배경 위 흰 글씨) */const I=new Float64Array((W+1)*(H+1));for(let y=0;y<H;y++){let rs=0;for(let x=0;x<W;x++){rs+=L[y*W+x];I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+rs}}
    mean=new Uint8Array(n);const R=18;for(let y=0;y<H;y++){const y0=Math.max(0,y-R),y1=Math.min(H,y+R+1);for(let x=0;x<W;x++){const x0=Math.max(0,x-R),x1=Math.min(W,x+R+1);mean[y*W+x]=(I[y1*(W+1)+x1]-I[y0*(W+1)+x1]-I[y1*(W+1)+x0]+I[y0*(W+1)+x0])/((y1-y0)*(x1-x0))}}}
  let near=null;if(kind===1){const dk=new Uint8Array(n),t=new Uint8Array(n);for(let i=0;i<n;i++)dk[i]=L[i]<170?1:0;const R=3;
    for(let y=0;y<H;y++){let c=0;const o=y*W;for(let x=0;x<Math.min(W,R);x++)c+=dk[o+x];for(let x=0;x<W;x++){if(x+R<W)c+=dk[o+x+R];if(x-R-1>=0)c-=dk[o+x-R-1];t[o+x]=c>0?1:0}}
    for(let x=0;x<W;x++){let c=0;for(let y=0;y<Math.min(H,R);y++)c+=t[y*W+x];for(let y=0;y<H;y++){if(y+R<H)c+=t[(y+R)*W+x];if(y-R-1>=0)c-=t[(y-R-1)*W+x];dk[y*W+x]=c>0?1:0}}near=dk}
  let on=0;for(let i=0,j=0;i<n;i++,j+=4){const k=kind===5?(S[i]>=205&&Math.max(d[j],d[j+1],d[j+2])>=228):kind===4?(L[i]>=228&&S[i]<40&&L[i]-mean[i]>=14):kind===3?(L[i]<60&&S[i]<60):(L[i]>(kind===1?212:200)&&S[i]<(kind===1?50:45)&&(kind!==1||near[i]));if(k)on++;const v=k?0:255;d[j]=d[j+1]=d[j+2]=v;d[j+3]=255}
  return {d,frac:on/n}}
async function igtRead(p){const bm=await igtImg(p);if(!bm)throw new Error('img');const W=Math.min(1100,Math.max(800,bm.width)),H=Math.round(W*bm.height/bm.width);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(bm,0,0,W,H);try{bm.close&&bm.close()}catch(e){}
  const raw=g.getImageData(0,0,W,H).data;const jobs=[];
  for(const kind of [1,2,4,3,5]){/* v230: 5 = 주황 · 빨강 · 노랑처럼 선명한 색 글씨 */const m=igtMaskOf(raw,W,H,kind);if(m.frac<0.0008||m.frac>0.25)continue;const B=igvBands(m.d,W,H,260);if(!B.length)continue;const mc=document.createElement('canvas');mc.width=W;mc.height=H;mc.getContext('2d').putImageData(new ImageData(m.d,W,H),0,0);for(const b of B.slice(0,5))jobs.push([mc,b])}
  const take=(t,c)=>{t=String(t||'').replace(/[^가-힣\s,]/g,' ').replace(/\s+/g,' ').trim();const ko=(t.match(/[가-힣]/g)||[]).length;return ko>=2&&(c||0)>=45?igvFix(t):''};
  const w=await igvUse(()=>igvWorker());/* 도구를 못 받으면 여기서 실패(나중에 다시) */
  return igvUse(async()=>{const out=[];try{
      if(jobs.length){await w.setParameters({tessedit_pageseg_mode:'7'});const bc=document.createElement('canvas');
        for(const [mc,[x0,y0,x1,y1]] of jobs){const h=y1-y0,sc=Math.max(1,Math.min(3,90/h));bc.width=Math.round((x1-x0)*sc);bc.height=Math.round(h*sc);const bg=bc.getContext('2d');bg.fillStyle='#fff';bg.fillRect(0,0,bc.width,bc.height);bg.drawImage(mc,x0,y0,x1-x0,h,0,0,bc.width,bc.height);
          const {data}=await w.recognize(bc);const t=take(data&&data.text,data&&data.confidence);if(t){out.push(t);(out.H=out.H||{})[t]=Math.max((out.H||{})[t]||0,h*1100/W)}}}
      await w.setParameters({tessedit_pageseg_mode:'11'});const {data}=await w.recognize(cv);for(const ln of (data&&data.lines)||[]){const t=take(ln.text,ln.confidence);if(t){out.push(t);const bh=ln.bbox?(ln.bbox.y1-ln.bbox.y0)*1100/W:0;(out.H=out.H||{})[t]=Math.max((out.H||{})[t]||0,bh)}}}
    finally{try{await w.setParameters({tessedit_pageseg_mode:'6'})}catch(e){}}return out})}
const igtBad=c=>{try{if(typeof HEAL_BADN!=='undefined'&&HEAL_BADN.test(c))return true}catch(e){}try{if(typeof pgIsHead==='function'&&pgIsHead(c))return true}catch(e){}return /^(오늘|이번|요즘|초간단|간단|자취|집밥|저녁|아침|점심|주말|다이어트)\s*(메뉴|요리|레시피)?$/.test(c)};
const igtZ=s=>String(s||'').replace(/[^가-힣]/g,'');
/* 캡션 속 같은 말 찾기(글자 읽기 실수 한두 글자는 캡션 쪽 글자로 바로잡아요) */
function igtCapFix(c,capz){const z=igtZ(c);if(!z||!capz)return '';if(capz.includes(z))return c;const n=z.length,lim=n>=10?2:n>=3?1:0;if(!lim)return '';let best=null,bm=99;
  for(let i=0;i+n<=capz.length;i++){let m=0;for(let k=0;k<n&&m<=lim;k++)if(capz[i+k]!==z[k])m++;if(m<=lim&&m<bm){bm=m;best=capz.slice(i,i+n)}}
  if(!best)return '';let k=0;return c.replace(/[가-힣]/g,()=>best[k++]||'')}
function igtPick(lines,p){const capz=igtZ(p.cap);const L=[];for(const x0 of lines){const x=x0.replace(/,/g,' ').replace(/\s+/g,' ').trim();if(igtZ(x).length<2)continue;const j=L.findIndex(y=>igvSim(x,y)>=0.7);if(j<0)L.push(x);else if(igtZ(x).length>igtZ(L[j]).length)L[j]=x}const C=[];
  for(let i=0;i<L.length;i++){C.push(L[i]);if(i+1<L.length)C.push(L[i]+' '+L[i+1]);if(i+2<L.length)C.push(L[i]+' '+L[i+1]+' '+L[i+2])}
  let best='',bs=0;for(let c0 of C){const c=c0.replace(/\s+/g,' ').trim(),z=igtZ(c);if(z.length<2||z.length>18)continue;try{if(igtBad(c))continue}catch(e){}if(/(곁들인|만들기|레시피|팔로우|저장|구독|좋아요|댓글)$/.test(c))continue;
    {const fx=igtCapFix(c,capz);if(fx&&fx!==c){c0=fx}}const cc=c0.replace(/\s+/g,' ').trim();if(cc!==c){const z2=igtZ(cc);if(capz.includes(z2)){const sc=10+(IGT_END.test(cc.split(' ').pop()||'')?6:0)+Math.min(z2.length,10)*0.3;if(sc>bs){bs=sc;best=cc}continue}}
    const inCap=capz.includes(z),end=IGT_END.test(c.split(' ').pop()||'')||IGT_END.test(z);if(!inCap&&!end)continue;const sc=(inCap?10:0)+(end?6:0)+Math.min(z.length,10)*0.3;if(sc>bs){bs=sc;best=c}}
  return best}
function igtBetter(T,N,cap){const t=igtZ(T),n=igtZ(N),capz=igtZ(cap);if(!t)return false;if(!n)return true;try{if(healBadName(N))return true}catch(e){}if(t===n)return false;if(n.length<=2)return true;
  if(t.includes(n))return true;if(n.includes(t)&&n.length-t.length<=2&&String(N).replace(/\s+/g,' ').trim().endsWith(String(T).trim()))return true;if(capz.includes(t)&&(!capz.includes(n)||t.length>n.length))return true;return false}
{const _rgT=igRecipe;igRecipe=function(p){const o=_rgT.apply(this,arguments);try{const x=p&&igtMap()[p.id];if(o&&o.r&&x&&x.n&&igtBetter(x.n,o.r.name,p.cap))return {...o,r:{...o.r,name:x.n}}}catch(e){}return o}}
let IGT_RUN=false,IGT_N=0;const IGT_Q=[];
async function igtRun(){if(IGT_RUN||navigator.onLine===false||document.hidden)return;IGT_RUN=true;let ch=0;
  try{const T=igtMap();const P=igPosts().filter(p=>/instagram\.com|instagr\.am/.test(p.url||'')&&igIsImg(p.img)&&(!T[p.id]||(T[p.id].f&&Date.now()-T[p.id].t>(T[p.id].f>3?24:2)*3600e3)||(!T[p.id].L&&!T[p.id].n&&!T[p.id].v2)));/* 실패한 것은 2시간(여러 번이면 하루) 뒤 다시 · v199에서 못 읽은 것도 새 방법으로 한 번 더 */const hasR=p=>{try{return !!igRecipe(p).r}catch(e){return false}};
    const L=[...IGT_Q.map(id=>P.find(p=>p.id===id)).filter(Boolean),...P.filter(hasR).sort((a,b)=>{const ba=igRecipe(a).r,bb=igRecipe(b).r;const bad=r=>{try{return healBadName(r.name)||igtZ(r.name).length<=3?1:0}catch(e){return 0}};return bad(bb)-bad(ba)||(b.ts||0)-(a.ts||0)})];IGT_Q.length=0;
    const seen=new Set();for(const p of L){if(seen.has(p.id))continue;seen.add(p.id);if(IGT_N>=15||document.hidden)break;IGT_N++;let lines=null;try{lines=await igtRead(p)}catch(e){T[p.id]={n:'',t:Date.now(),f:(T[p.id]&&T[p.id].f||0)+1};igtSave();try{localStorage.setItem('fridge-chef-thname-err',String(e&&e.message||e).slice(0,80))}catch(x){}continue}
      const n=igtPick(lines,p,lines.H);T[p.id]={n,t:Date.now(),L:lines.slice(0,10),H:lines.H||{},v2:1,v3:1};igtSave();
      if(n){const P2=igPosts(),q=P2.find(x=>x.id===p.id);if(q&&q.saved){const i=MY.findIndex(m=>m.id===q.saved);if(i>=0&&igtBetter(n,MY[i].name,q.cap)){MY[i]={...MY[i],name:n};saveMy();ALLING=null}}ch++}
      await igvSleep(800)}}finally{IGT_RUN=false;if(!IGV_FORE&&!IGV_RUN)setTimeout(igvFree,20000)}
  if(ch){IG_POOLSIG='';try{igPool();igRender();if(typeof render==='function')render()}catch(e){}}}
{const _afT=igAfter;igAfter=function(added){const r=_afT.apply(this,arguments);try{if(Array.isArray(added))for(const p of added)if(p&&p.id)IGT_Q.push(p.id);if(added&&added.length)setTimeout(()=>pgIdle(igtRun),4000)}catch(e){}return r}}
setTimeout(()=>pgIdle(igtRun),9000);
/* 소셜 탭을 열 때도 한 번 */{const _goT=go;go=function(t){const r=_goT.apply(this,arguments);if(t==='insta')setTimeout(()=>pgIdle(igtRun),2500);return r}}
/* v199: 재료 칸에 '소금만드는방법' · '만드는법' 같은 말이 붙지 않게(소셜 레시피 재료 이름 다듬기 마지막 단계) */
{const _snH=socIngName;socIngName=function(t){const v=_snH.apply(this,arguments);try{const z=String(v||'').replace(/\s+/g,'');if(/만드|만들|방법|레시피|조리순서/.test(z)){const k=z.replace(/(만드|만들|방법|레시피|조리순서).*$/,'');return k&&/[가-힣]/.test(k)?k:''}}catch(e){}return v}}
/* v199: '튀김에 찍어 먹어도 좋아요'처럼 곁들임으로만 나온 말이 이름이 되면, 캡션 첫 줄(짧은 제목)을 이름으로 */
function igtCtxOnly(name,cap){const z=igtZ(name);if(!z||z.length>6)return false;const c=String(cap||'');const re=new RegExp(z.split('').join('\\s*')+'(에|과|와|랑|이랑|이나|나)\\s*(찍|곁들|올려|함께|같이|싸|얹|비벼|넣어\\s*먹)','');if(!re.test(c))return false;
  const re2=new RegExp(z.split('').join('\\s*')+'\\s*(만들|레시피|만드는|완성)','');return !re2.test(c)}
function igtFirstLine(cap){const l=String(cap||'').split('\n').map(x=>x.replace(/[^가-힣A-Za-z0-9\s]/g,' ').replace(/\s+/g,' ').trim()).find(x=>x);if(!l)return '';const z=igtZ(l);if(z.length<2||z.length>16||/(요|다|죠|니다|세요)$/.test(l)||igtBad(l))return '';return l.replace(/[A-Za-z]+/g,' ').replace(/\s+/g,' ').trim()}
{const _rgC=igRecipe;igRecipe=function(p){const o=_rgC.apply(this,arguments);try{if(o&&o.r&&p&&p.cap&&!(igtMap()[p.id]||{}).n&&igtCtxOnly(o.r.name,p.cap)){const f=igtFirstLine(p.cap);if(f&&igtZ(f)!==igtZ(o.r.name))return {...o,r:{...o.r,name:f}}}}catch(e){}return o}}
/* ══ v200 글씨를 못 읽어도 캡션만으로 고치는 이름 규칙 ══
   ① 앞에 붙은 깨진 한 글자 빼기: '쩨 과메기 김밥' → '과메기 김밥' (콩 · 무 · 김 · 떡 · 굴처럼 재료 한 글자는 그대로)
   ② 캡션에 이름 바로 뒤에 덮밥 · 김밥 · 정식 같은 말이 붙어 있으면 그 이름으로: '무조림' → '무조림 덮밥'
   ③ 이름이 '튀김' · '볶음' · '조림'처럼 조리법 한 단어뿐이면 캡션 첫 줄 제목으로 */
const IGT_ONE=/^(콩|무|김|떡|굴|게|꿀|배|쌀|소|닭|알|파|밥|귤|밤|잣|깨|쑥|팥|면|죽|빵|전|국|탕|햄|육|생|왕|미니|통|꼬마|대|새|참|흑|백|홍|청|황|녹|된|매|단|짠|순|찐|군|구운|튀긴|볶은|삶은|냉|온|핫)$/;
const IGT_GEN=/^(튀김|볶음|구이|무침|조림|찜|전|국|탕|찌개|요리|반찬|밥|면|덮밥|샐러드|소스|간식|안주|디저트)$/;
const IGT_TAIL='덮밥|김밥|비빔밥|볶음밥|주먹밥|솥밥|정식|샌드위치|파스타|국수|라면|덮죽|토스트|샐러드|우동|리조또|비빔면|쌈밥|한상|도시락';
function igtTextFix(name,cap){let n=String(name||'').replace(/\s+/g,' ').trim();if(!n)return '';const c=String(cap||'');let ch=false;
  const W=n.split(' ');if(W.length>=2&&/^[가-힣]$/.test(W[0])&&!IGT_ONE.test(W[0])&&igtZ(W.slice(1).join('')).length>=2){let ok=true;try{ok=!(typeof KNOWN!=='undefined'&&KNOWN.has(W[0]))}catch(e){}if(ok){n=W.slice(1).join(' ');ch=true}}
  if(IGT_GEN.test(igtZ(n))){const f=typeof igtFirstLine==='function'?igtFirstLine(c):'';if(f&&igtZ(f)!==igtZ(n)&&!IGT_GEN.test(igtZ(f))){n=f;ch=true}}
  try{const re=new RegExp(igtZ(n).split('').join('\\s*')+'\\s*('+IGT_TAIL+')(?![가-힣])');const m=c.match(re);if(m&&!new RegExp('('+IGT_TAIL+')$').test(igtZ(n))){n=n+' '+m[1];ch=true}}catch(e){}
  return ch?n:''}
{const _rgX=igRecipe;igRecipe=function(p){const o=_rgX.apply(this,arguments);try{if(o&&o.r&&p&&p.cap){const f=igtTextFix(o.r.name,p.cap);if(f&&f!==o.r.name)return {...o,r:{...o.r,name:f}}}}catch(e){}return o}}
{const _gb=igtBetter;igtBetter=function(T,N,cap){if(IGT_GEN.test(igtZ(N))&&igtZ(T)&&!IGT_GEN.test(igtZ(T)))return true;return _gb.apply(this,arguments)}}
/* 저장된 내 레시피(소셜에서 가져온 것)도 같은 규칙 + 썸네일 이름으로 한 번 고쳐요 */
function igtFixMy(){try{const P=igPosts(),T=igtMap();let m=0;for(const p of P){if(!p.saved)continue;const i=MY.findIndex(x=>x.id===p.saved);if(i<0)continue;const r=MY[i];let n=r.name;
    const x=T[p.id];if(x&&x.n&&igtBetter(x.n,n,p.cap))n=x.n;const f=igtTextFix(n,p.cap);if(f)n=f;if(n&&n!==r.name){MY[i]={...r,name:n};m++}}
  if(m){saveMy();ALLING=null;try{render();if(TAB==='insta')igRender()}catch(e){}}}catch(e){}}
setTimeout(()=>pgIdle(igtFixMy),8000);
{const _trX=igtRun;igtRun=async function(){const r=await _trX.apply(this,arguments);igtFixMy();return r}}
/* ══ v201 계정 팔로우로 들어온 글: 캡션 전체 다시 읽기 + 링크 여러 개 한 번에 ══
   계정 화면(퍼가기 화면)에서는 글마다 캡션이 앞부분만 보이는 경우가 있어서, 레시피로 못 읽은 글은
   게시물 하나짜리 화면을 따로 읽어 캡션 전체를 받아요(한 번에 8개씩, 1.5초 간격, 하루에 한 번만 다시).
   그래도 레시피가 없으면 영상 자막 읽기(위)로 넘어가요. 방금 팔로우한 계정이면 영상도 3편 더 읽어요. */
const IGD_K='fridge-chef-ig-deep';let IGD_RUN=false;
async function igDeepRun(only){if(IGD_RUN||navigator.onLine===false||typeof igPostFetch!=='function')return 0;IGD_RUN=true;let got=0;
  try{const D=igJ(IGD_K,{})||{};const need=p=>{if(!p||!/instagram\.com/.test(p.url||'')||/#\d+$/.test(p.id)||p.rx||p.full||Date.now()-(D[p.id]||0)<864e5)return false;try{return !igRecipe(p).r}catch(e){return false}};
    let L=igPosts().filter(need);if(only&&only.size)L=L.sort((a,b)=>(only.has(b.id)?1:0)-(only.has(a.id)?1:0)||(b.ts||0)-(a.ts||0));else L.sort((a,b)=>(b.ts||0)-(a.ts||0));
    for(const p of L.slice(0,8)){const sc=igPostCode(p.url);if(!sc)continue;D[p.id]=Date.now();igW(IGD_K,D);let o=null;try{o=await igPostFetch(sc)}catch(e){}
      if(o&&o.cap&&o.cap.length>String(p.cap||'').replace(/\n*…더 보기\s*$/,'').length+15){const q=igPatch(p.id,{cap:o.cap.slice(0,8000),full:1,...(!igIsImg(p.img)&&o.img?{img:o.img}:{})});if(q)delete q.__r;got++}
      await igvSleep(1500)}
    const ks=Object.keys(D);if(ks.length>800){ks.sort((a,b)=>D[a]-D[b]).slice(0,ks.length-800).forEach(k=>delete D[k]);igW(IGD_K,D)}}
  finally{IGD_RUN=false}
  if(got){IG_POOLSIG='';try{igPool();igRender();typeof render==='function'&&render()}catch(e){}}return got}
{const _afD=igAfter;igAfter=function(added,why){const r=_afD.apply(this,arguments);try{if(Array.isArray(added)&&added.length&&why!=='manual'){const ids=new Set(added.map(p=>p&&p.id));if(why==='test')IGV_N=Math.max(0,IGV_N-3);
      setTimeout(async()=>{const n=await igDeepRun(ids);if(n&&why==='test'){const h=(added[0]||{}).a;const rc=igPosts().filter(p=>p.a===h&&igRecipe(p).r).length;try{igMsg(`✓ <b>@${esc(h)}</b> 글 ${n}개는 캡션 전체를 다시 읽었어요 · 지금 레시피 <b>${rc}개</b>`,1)}catch(e){}}pgIdle(igvRun)},1500)}}catch(e){}return r}}
setTimeout(()=>pgIdle(()=>igDeepRun()),12000);
/* 게시물 링크 여러 개를 한 번에 붙여 넣으면 하나씩 차례로 가져와요(예전 레시피 글을 모아 넣을 때) */
{const _smM=igSmart;igSmart=async function(raw){const t=String(raw||''),U=[...new Set((t.match(/https?:\/\/[^\s<>"']+/g)||[]).filter(u=>igPostCode(u)).map(u=>igPostCode(u)))];
  if(U.length<2)return _smM.apply(this,arguments);let ok=0,fail=0,names=[];
  for(let i=0;i<U.length;i++){igMsg(`<span class="spin"></span> 게시물 ${i+1}/${U.length} 읽는 중…`,1);const before=igPosts().length;
    try{await _smM.call(this,`https://www.instagram.com/p/${U[i]}/`);const p=igPosts().find(x=>igPostCode(x.url)===U[i]);const r=p&&igRecipe(p).r;if(r){ok++;names.push(r.name)}else if(igPosts().length===before&&!p)fail++}catch(e){fail++}
    await igvSleep(1200)}
  $('#igPaste').value='';igMsg(`✓ 게시물 ${U.length}개 중 레시피 <b>${ok}개</b>를 가져왔어요${names.length?': '+names.slice(0,5).map(esc).join(', ')+(names.length>5?' …':''):''}${fail?` · ${fail}개는 읽지 못했어요`:''}`,1);igRender()}}
/* 팔로우 완료 안내에 '예전 글은 링크로' 한 줄 */
{const _efM=igEmbedFollow;igEmbedFollow=async function(h){const r=await _efM.apply(this,arguments);try{if(r){const el=$('#igQMsg');if(el&&!/예전 레시피/.test(el.textContent))el.insertAdjacentHTML('beforeend','<br><span class="muted" style="font-size:12px">인스타는 바깥에 최근 글 몇 개만 보여 줘요. 예전 레시피는 게시물 링크(…/p/… · …/reel/…)를 붙여 넣으면 가져와요 · 여러 개를 한 번에 붙여 넣어도 돼요.</span>')}}catch(e){}return r}}
/* ══ v201 핵심: 계정 화면에서 캡션이 잘려 레시피로 안 보이던 글 ══
   계정(퍼가기) 화면은 글마다 캡션 앞부분만 줘서, 재료 · 만드는 법이 잘린 글은 '레시피 아님'으로 버려졌어요(레시피 글만 남기는 규칙 때문에).
   이제 계정 화면을 받은 직후, 레시피로 안 읽히는 글은 게시물 하나짜리 화면에서 캡션 전체를 받아(한 번에 최대 12개, 0.8초 간격)
   이 폰에 기억해 두고(최대 500개), 계정 화면의 잘린 캡션 대신 전체 캡션으로 읽어요. 같은 글은 다시 받지 않아요(못 받았으면 하루 뒤 다시). */
const IGFC_K='fridge-chef-ig-fullcap';let IGFC_N=0;/* 앱을 열 때마다 최대 40개 */let IGFC=null;const igfcMap=()=>IGFC||(IGFC=igJ(IGFC_K,{})||{});
function igfcSave(){const M=igfcMap(),ks=Object.keys(M);if(ks.length>500)ks.sort((a,b)=>M[a].t-M[b].t).slice(0,ks.length-500).forEach(k=>delete M[k]);try{localStorage.setItem(IGFC_K,JSON.stringify(M))}catch(e){}}
const IGFC_RE=/\[!\[Image (\d+):\s?([\s\S]*?)\]\((https:\/\/[^)\s]*(?:cdninstagram\.com|fbcdn\.net)[^)\s]*)\)\]\(/g;
function igfcSc(img){const k=(String(img).match(/ig_cache_key=([^&]+)/)||[])[1];if(!k)return '';let id='';try{id=atob(decodeURIComponent(k).split('.')[0])}catch(e){}return /^\d{10,25}$/.test(id)?igShortcode(id):''}
function igfcIsRecipe(cap){try{return !!socParse({id:'t',a:'x',url:'',cap:igEmbNorm(String(cap||'')).slice(0,2200),img:''}).r}catch(e){return false}}
function igfcApply(t){const M=igfcMap();return String(t).replace(IGFC_RE,(all,n,cap,img)=>{const sc=igfcSc(img),f=sc&&M[sc];if(!f||!f.c||f.c.length<=cap.length)return all;return `[![Image ${n}: ${f.c.replace(/\]\(/g,'] (')}](${img})](`})}
{const _igFC=igFetch;igFetch=async function(url,log){const t=await _igFC.apply(this,arguments);try{if(!igIsEmbed(String(url||''))||!/\[!\[Image \d+:/.test(t)||typeof igPostFetch!=='function')return t;
    const M=igfcMap();let n=0;const seen=new Set();for(const m of String(t).matchAll(IGFC_RE)){const cap=m[2],sc=igfcSc(m[3]);if(!sc||seen.has(sc))continue;seen.add(sc);if(/profile picture/i.test(cap))continue;
      const f=M[sc];if(f&&(f.c||Date.now()-f.t<864e5))continue;if(igfcIsRecipe(cap))continue;if(n>=12||IGFC_N>=40)break;n++;IGFC_N++;
      try{const o=await igPostFetch(sc);M[sc]={c:o&&o.cap&&o.cap.length>cap.length?o.cap.slice(0,4000):'',t:Date.now()}}catch(e){M[sc]={c:'',t:Date.now()}}await igvSleep(800)}
    if(n)igfcSave();return t}catch(e){return t}}}
/* 계정 화면 글 목록을 만든 뒤, 캡션 전체를 받아 둔 글은 그 캡션(줄바꿈 그대로)으로 바꿔요 — 게시물 링크를 붙여 넣었을 때와 똑같이 읽혀요 */
{const _igPC=igParse;igParse=function(txt){const L=_igPC.apply(this,arguments);try{if(!Array.isArray(L)||!/\[!\[Image \d+:/.test(String(txt||'')))return L;const M=igfcMap();
  return L.map(it=>{if(!it||/#\d+$/.test(String(it.id||'')))return it;const sc=igPostCode(it.url||'');const f=sc&&M[sc];if(f&&f.c&&f.c.length>String(it.cap||'').length)return {...it,cap:f.c};return it})}catch(e){return L}}}

/* ══ v202 썸네일 이름을 우선해요 ══
   릴스 썸네일 위쪽 · 아래쪽의 큰 글씨('또띠아 고구마파이' · '야노시호 계란 레시피')가 보통 그 글의 요리 이름이에요.
   · 끝의 '레시피 · 만들기 · 황금레시피'는 떼고, 그런 말이 붙어 있던 줄은 제목으로 더 믿어요.
   · '단백질 25g 이상'처럼 숫자가 든 줄, 깨진 글자 줄은 빼요. 글씨가 클수록 제목일 가능성이 높아요.
   · 믿을 만한 썸네일 이름(캡션에 있음 · 제목 표시 · 요리 끝말 · 재료 이름이 든 말)이면 캡션으로 지은 이름보다 썸네일 이름을 써요.
     단, 지금 이름이 썸네일 이름을 품은 더 자세한 이름이면('김밥' → '과메기 김밥') 그대로 둬요. */
const IGT_END2=/(파이|타르트|와플|크레페|머핀|스콘|브라우니|쿠키|빵|롤|딥|볼|칩|바|요거트|그릭볼|오트밀|토르티야|또띠아롤|랩|부리또|타코|나초|그라탕|퀘사디아|스프레드|크림|무스|젤리|양갱|떡|라떼|스무디|에이드|수육|계란|달걀|장조림|마약계란|에그|오믈렛|프리타타)$/;
const IGT_TAIL_RE=/\s*(초간단|간단|황금|꿀맛|존맛|인생)?\s*(레시피|[레러래]\s?[시씨]\s?[피프퓌]?|만들기|만드는\s*법|요리법)\s*$/;
const igtTitleStrip=c=>String(c||'').replace(IGT_TAIL_RE,'').trim();
/* 사전에 있는 말로 덮이는 글자 비율(글자 읽기가 얼마나 그럴듯한지) */
function igvCover(s){const D=igvDict();let tot=0,cov=0;for(const t of String(s).match(/[가-힣]+/g)||[]){const ok=new Uint8Array(t.length);for(let L=Math.min(5,t.length);L>=2;L--)for(let i=0;i+L<=t.length;i++)if(D.set.has(t.slice(i,i+L)))for(let k=i;k<i+L;k++)ok[k]=1;tot+=t.length;for(const v of ok)cov+=v}return tot?cov/tot:0}
function igtLev(a,b){a=[...igtZ(a)];b=[...igtZ(b)];if(!a.length||!b.length)return 0;const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return 1-d[a.length][b.length]/Math.max(a.length,b.length)}
igtPick=function(lines,p,Hm){const capz=igtZ(p&&p.cap);const H=Hm||(lines&&lines.H)||{};const L=[];
  /* 같은 글씨를 여러 방법으로 읽은 결과끼리 묶고, 가장 여러 번 나온(같으면 사전에 맞는 말이 많은) 것을 골라요 */
  const G=[];for(const x0 of lines||[]){const x=igtTitleStrip(String(x0).replace(/,/g,' ').replace(/\s+/g,' ').trim())||String(x0).trim();if(igtZ(x).length<2)continue;const raw=String(x0).replace(/,/g,' ').replace(/\s+/g,' ').trim();const h=H[x0]||0;
    const g=G.find(y=>y.v.some(v=>igvSim(x,v.k)>=0.45||igtLev(x,v.k)>=0.45));if(g){const v=g.v.find(v=>igtZ(v.k)===igtZ(x));if(v){v.n++;if(raw.length>v.t.length)v.t=raw}else g.v.push({k:x,t:raw,n:1});g.h=Math.max(g.h,h)}else G.push({v:[{k:x,t:raw,n:1}],h})}
  const cf=v=>{const z=igtZ(v.k);return capz.includes(z)?3:!(p&&p.noFix)&&igtCapFix(v.k,capz)?2:0};for(const g of G){g.v.sort((a,b)=>(b.n+cf(b))-(a.n+cf(a))||igvCover(b.k)-igvCover(a.k)||b.k.length-a.k.length);L.push({t:g.v[0].t,h:g.h,n:g.v[0].n})}
  /* 자막 같은 문장 속 요리 이름 뽑기: '… 마라마요 치킨과 …' → '마라마요 치킨' */
  const DISH=/([가-힣]{2,8}\s?(?:치킨|라면|볶음라면|파스타|덮밥|김밥|볶음밥|비빔밥|떡볶이|샌드위치|토스트|샐러드|찌개|국수|우동|카레|스테이크|파이|피자|버거|전|볶음|조림|무침|구이|튀김|덮죽|오믈렛|계란|딥|소스|롤|빵|케이크))(?:과|와|을|를|이|가|랑|이랑|도|은|는)?(?=\s|$)/g;
  for(const l of L.slice()){if(igtZ(l.t).length<9)continue;for(const m of String(l.t).matchAll(DISH)){const d=m[1].trim();if(igtZ(d).length>=3&&!L.some(x=>igtZ(x.t)===igtZ(d)))L.push({t:d,h:l.h,ex:1,n:l.n})}}
  const C=[];for(let i=0;i<L.length;i++){C.push({t:L[i].t,h:L[i].h,ex:L[i].ex,n:L[i].n||1});if(L[i].ex)continue;if(i+1<L.length&&(!L[i].h||!L[i+1].h||Math.abs(L[i].h-L[i+1].h)<=L[i].h*0.35))C.push({t:L[i].t+' '+L[i+1].t,h:Math.min(L[i].h,L[i+1].h),n:Math.min(L[i].n||1,L[i+1].n||1)})}
  let best='',bs=0;for(const o of C){let c=o.t.replace(/\s+/g,' ').trim();if(/\d/.test(c))continue;const title=IGT_TAIL_RE.test(c)&&igtTitleStrip(c)!==c;c=igtTitleStrip(c);let z=igtZ(c);if(z.length<2||z.length>18)continue;
    try{if(igtBad(c))continue}catch(e){}if(/(곁들인|팔로우|저장|구독|좋아요|댓글|이상|이하|추천)$/.test(c))continue;
    let inCap=capz.includes(z);if(!inCap&&!(p&&p.noFix)){const fx=igtCapFix(c,capz);if(fx){c=fx;z=igtZ(c);inCap=true}}
    const last=c.split(' ').pop()||'',end=!!o.ex||IGT_END.test(last)||IGT_END.test(z)||IGT_END2.test(last)||IGT_END2.test(z);let ing=false;try{ing=igvHasIng(c)}catch(e){}const q=igvScore(c)/Math.max(1,z.length);
    const cov=igvCover(c);const strong=inCap||(title&&(ing||end||q>=0.4))||(end&&(ing||q>=0.5))||!!o.ex;if(!strong)continue;
    /* 글자 읽기를 믿을 만한가: 캡션에 있음 · 여러 번 같게 읽힘 · 사전 말로 대부분 덮임 · 문장 속 요리 이름 */if(!(inCap||(o.n||1)>=2||cov>=0.6||o.ex))continue;
    if(!/\s/.test(c)){const D=igvDict();for(let k=Math.min(4,z.length-2);k>=2;k--){const tail=z.slice(-k);if(D.set.has(tail)&&z.length-k>=2){c=z.slice(0,-k)+' '+tail;break}}if(!/\s/.test(c))for(let k=Math.min(4,z.length-2);k>=2;k--){const head=z.slice(0,k);if(D.set.has(head)&&z.length-k>=2){c=head+' '+z.slice(k);break}}}
    const sc=(inCap?10:0)+(end?6:0)+(title?5:0)+(ing?3:0)+Math.min(o.h||0,200)/20+Math.min(z.length,10)*0.3;if(sc>bs){bs=sc;best=c}}
  return best};
igtBetter=function(T,N,cap){const t=igtZ(T),n=igtZ(N);if(!t)return false;if(!n)return true;if(t===n)return false;
  if(n.includes(t)){const NN=String(N).replace(/\s+/g,' ').trim();return NN.endsWith(String(T).trim())&&n.length-t.length<=2}/* 앞에 깨진 글자만 붙은 경우만 */
  return true};
/* 예전에 읽어 둔 썸네일 글씨로 이름을 다시 골라요(다시 읽지 않아요) */
setTimeout(()=>pgIdle(()=>{try{const T=igtMap(),P=igPosts();let ch=0;for(const p of P){const x=T[p.id];if(!x||x.v3||!Array.isArray(x.L)||!x.L.length)continue;const n=igtPick(x.L,p,x.H||{});x.n=n;x.v3=1;ch++}
  if(ch){igtSave();IG_POOLSIG='';igtFixMy();try{igPool();igRender();typeof render==='function'&&render()}catch(e){}}}catch(e){}}),6000);
/* ══ v203 내 레시피(저장한 소셜 레시피)도 썸네일 글씨로 이름 정하기 ══
   소셜 글 목록은 최근 200개까지만 남아서, 예전에 저장한 레시피는 원래 글이 목록에서 빠져 있어요.
   그래서 글 목록이 아니라 내 레시피의 사진(·글 주소)으로 직접 썸네일을 읽어요(앱을 열 때마다 최대 15장, 실패하면 2시간 뒤 다시).
   글씨 읽기 도구를 받지 못하면 한 번 알려 드려요. */
const IGTM_K='fridge-chef-thname-my';let IGTM=null;const igtmMap=()=>IGTM||(IGTM=igJ(IGTM_K,{})||{});
function igtmSave(){const M=igtmMap(),ks=Object.keys(M);if(ks.length>600)ks.sort((a,b)=>M[a].t-M[b].t).slice(0,ks.length-600).forEach(k=>delete M[k]);try{localStorage.setItem(IGTM_K,JSON.stringify(M))}catch(e){}}
let IGTM_RUN=false,IGTM_N=0,IGT_WARN=false;
/* 인스타에서 저장한 레시피인지(글 주소가 비어 있어도 '@계정 인스타 레시피' 표시로 알아봐요) */
const igtIsIgR=r=>!!(r&&(r.ig||/instagram\.com|instagr\.am/.test(r.src||'')||/인스타 레시피$/.test(r.point||'')||(r.from&&!/youtu|blog/.test((r.src||'')+(r.point||'')))));
/* 지금 화면에 보이는 사진(폰에 저장된 작은 사진 포함) */
const igtDisp=r=>{try{const s=rpSrc(r);return s&&s.src&&/^(data:image|https:)/.test(s.src)?s.src:''}catch(e){return ''}};
function igtmPost(r){let p=null;try{p=r.src?clFind(r.src):null}catch(e){}if(p&&r.src&&clKey(p.url||p.id)!==clKey(r.src))p=null;const cap=p&&p.cap?p.cap:[r.name,...(r.req||[]),...(r.steps||[])].join('\n');
  return {id:'my:'+r.id,url:r.src||'',img:igIsImg(r.img)?r.img:(p&&p.img)||'',disp:igtDisp(r),cap,noFix:!(p&&p.cap)}}
async function igtRunMy(){if(IGTM_RUN||navigator.onLine===false||document.hidden)return;IGTM_RUN=true;let ch=0;
  try{const M=igtmMap();const L=MY.filter(r=>r&&igtIsIgR(r)&&!r.uname&&(igIsImg(r.img)||r.src||igtDisp(r))).filter(r=>{const x=M[r.id];return !x||(x.f&&Date.now()-x.t>(x.f>3?24:2)*3600e3)});
    const bad=r=>{try{return healBadName(r.name)||igtZ(r.name).length<=3||IGT_GEN.test(igtZ(r.name))?1:0}catch(e){return 0}};L.sort((a,b)=>bad(b)-bad(a));
    for(const r of L){if(IGTM_N>=15||document.hidden)break;IGTM_N++;const pp=igtmPost(r);let lines=null;
      try{lines=await igtRead(pp)}catch(e){M[r.id]={n:'',t:Date.now(),f:((M[r.id]||{}).f||0)+1,e:String(e&&e.message||e).slice(0,40)};igtmSave();
        if(!IGT_WARN&&!/img/.test(String(e&&e.message))){IGT_WARN=true;try{toast('썸네일 글씨 읽기 도구를 받지 못했어요 · 와이파이에서 앱을 다시 열어 주세요')}catch(x){}}continue}
      const n=igtPick(lines,pp,lines.H);M[r.id]={n,t:Date.now(),L:lines.slice(0,10)};igtmSave();
      if(n){const i=MY.findIndex(x=>x.id===r.id);if(i>=0&&igtBetter(n,MY[i].name,pp.cap)){MY[i]={...MY[i],name:n};ch++;saveMy();ALLING=null}}
      await igvSleep(600)}}
  finally{IGTM_RUN=false;if(!IGV_FORE&&!IGV_RUN&&!IGT_RUN)setTimeout(igvFree,20000)}
  if(ch){try{render();if(TAB==='insta')igRender()}catch(e){}}}
{const _trM=igtRun;igtRun=async function(){const r=await _trM.apply(this,arguments);await igtRunMy();return r}}
setTimeout(()=>pgIdle(igtRunMy),11000);
/* v209: 고친 개수 알림 + 레시피 화면의 「썸네일 글씨로 이름 다시 읽기」 버튼(읽은 글씨와 결과를 바로 보여 줘요) */
{const _trT=igtRunMy;igtRunMy=async function(){const before=MY.map(r=>r.name).join('|');const r=await _trT.apply(this,arguments);try{const ch=MY.filter((x,i)=>x.name!==before.split('|')[i]).length;if(ch)toast(`썸네일 글씨를 읽어 레시피 이름 ${ch}개를 고쳤어요`)}catch(e){}return r}}
async function igtManual(r){if(!r)return;const my=MY.findIndex(x=>x.id===r.id);const pp=my>=0?igtmPost(r):((r.igp?igPosts().find(p=>p.id===r.igp):clFind(r.src))||igtmPost(r));if(!pp){toast('원래 사진을 찾지 못했어요');return}
  toast('썸네일 글씨를 읽는 중… (처음에는 30초쯤 걸려요)');let L=null;try{L=await igtRead(pp)}catch(e){toast(`썸네일을 읽지 못했어요 (${String(e&&e.message||e).slice(0,30)})`);return}
  const n=igtPick(L,pp,L.H);const seen=L.slice(0,3).join(' / ')||'글씨 없음';
  if(!n){toast(`요리 이름을 찾지 못했어요 · 읽은 글씨: ${seen}`);return}
  if(my>=0){MY[my]={...MY[my],name:n};saveMy();ALLING=null;igtmMap()[r.id]={n,t:Date.now(),L:L.slice(0,10)};igtmSave()}else{igtMap()[pp.id]={n,t:Date.now(),L:L.slice(0,10),H:L.H||{},v2:1,v3:1};igtSave();IG_POOLSIG='';try{igPool()}catch(e){}}
  playSfx('success');toast(`이름을 「${n}」(으)로 바꿨어요`);try{render();if(TAB==='insta')igRender()}catch(e){}}
{const _rdT=renderDetail;renderDetail=function(e){_rdT.apply(this,arguments);try{const r=e&&e.r;const d=$('#detail');if(!d||!r||!igtIsIgR(r)||d.querySelector('.igt-btn'))return;
    const h=d.querySelector('h2,h3');if(!h)return;h.insertAdjacentHTML('afterend','<button type="button" class="btn--text igt-btn" style="font-size:12px;margin:2px 0 6px">🔤 썸네일 글씨로 이름 다시 읽기</button>');
    d.querySelector('.igt-btn').onclick=()=>igtManual(r)}catch(x){}}}
/* v209: 새 이름 고르기 규칙으로 예전에 읽어 둔 글씨를 다시 고르고, 예전에 실패한 것은 바로 다시 읽어요(한 번만) */
setTimeout(()=>pgIdle(()=>{try{const M=igtmMap();let ch=0;for(const [id,x] of Object.entries(M)){if(x.v4)continue;x.v4=1;if(x.f&&!x.L){delete M[id];continue}
    if(Array.isArray(x.L)&&x.L.length){const r=MY.find(y=>y.id===id);if(!r)continue;const pp=igtmPost(r);const n=igtPick(x.L,pp,{});x.n=n;if(n&&igtBetter(n,r.name,pp.cap)){const i=MY.indexOf(r);MY[i]={...r,name:n};ch++}}}
  igtmSave();const T=igtMap();for(const [id,x] of Object.entries(T)){if(x.v4)continue;x.v4=1;if(x.f&&!x.L)delete T[id];else if(Array.isArray(x.L)&&x.L.length){const p=igPosts().find(q=>q.id===id);if(p)x.n=igtPick(x.L,p,x.H||{})}}igtSave();
  if(ch){saveMy();ALLING=null;try{render();if(TAB==='insta')igRender()}catch(e){}}IG_POOLSIG='';try{igPool()}catch(e){}}catch(e){}}),5000);

/* v210 레시피 이름 직접 고치기: 레시피 화면 제목을 누르면 바꿀 수 있어요(✎). 직접 고친 이름은 자동 이름 고치기가 다시 바꾸지 않아요. */
const IGRN_K='fridge-chef-rename';const igrnMap=()=>igJ(IGRN_K,{})||{};
{const _rgR=igRecipe;igRecipe=function(p){const o=_rgR.apply(this,arguments);try{if(o&&o.r){const n=igrnMap()[o.r.id];if(n&&n!==o.r.name)return {...o,r:{...o.r,name:n,uname:true}}}}catch(e){}return o}}
function igrnEdit(r){const cur=String(r.name||'');const v=window.prompt('레시피 이름을 바꿔요',cur);if(v==null)return;const n=v.replace(/\s+/g,' ').trim().slice(0,30);if(!n||n===cur)return;
  const i=MY.findIndex(x=>x.id===r.id);if(i>=0){MY[i]={...MY[i],name:n,uname:true};saveMy()}else{const M=igrnMap();M[r.id]=n;try{localStorage.setItem(IGRN_K,JSON.stringify(M))}catch(e){}IG_POOLSIG='';try{igPool()}catch(e){}}
  ALLING=null;playSfx('success');toast(`이름을 「${n}」(으)로 바꿨어요`);try{render();if(TAB==='insta')igRender()}catch(e){}}
{const _rdR=renderDetail;renderDetail=function(e){_rdR.apply(this,arguments);try{const r=e&&e.r;const d=$('#detail');if(!d||!r||(!MY.some(x=>x.id===r.id)&&!isSocR(r)&&!igtIsIgR(r)))return;const h=d.querySelector('h2,h3');if(!h||h.dataset.rn)return;
    h.dataset.rn='1';h.style.cursor='pointer';h.title='눌러서 이름 바꾸기';h.insertAdjacentHTML('beforeend','<span aria-hidden="true" style="font-size:.6em;opacity:.5;margin-left:6px">✎</span>');h.addEventListener('click',()=>igrnEdit(r))}catch(x){}}}
/* ══ v211 언팔로우하면 정말 안 보이게 ══
   언팔로우한 계정을 기억해서(fridge-chef-ig-unf)
   · 소셜 목록에서 그 계정 글을 모두 숨겨요(내 레시피로 저장한 것도 소셜 목록에선 숨기고, 내 레시피 · 메뉴추천에는 그대로 남아요).
   · 파티 공유 · 아이디 맞추기 · 피드 확인으로 그 계정이나 글이 다시 들어와도 받지 않아요.
   · 그 계정 주소나 @아이디를 다시 넣어 팔로우하면 풀려요. 그 계정 게시물 링크를 직접 붙여 넣은 글은 보여요. */
const IGU_K='fridge-chef-ig-unf';const iguMap=()=>igJ(IGU_K,{})||{};const iguHas=h=>!!(h&&iguMap()[String(h).toLowerCase()]);
function iguSet(h,on){const M=iguMap();h=String(h).toLowerCase();if(on)M[h]=Date.now();else delete M[h];try{localStorage.setItem(IGU_K,JSON.stringify(M))}catch(e){}}
document.addEventListener('click',e=>{const u=e.target.closest&&e.target.closest('[data-igunf]');if(!u)return;iguSet(u.dataset.igunf,true);setTimeout(()=>{IG_POOLSIG='';try{igPool();igRender();render()}catch(x){}},50)},true);
{const _crU=igCardR;igCardR=function(p){if(p&&iguHas(p.a)&&p.via!=='manual')return null;return _crU.apply(this,arguments)}}
{const _plU=igPool;igPool=function(){const x=_plU.apply(this,arguments);try{if(Array.isArray(x)&&Object.keys(iguMap()).length){const P=new Map(igPosts().map(p=>[p.id,p]));return x.filter(r=>{const p=r&&r.igp&&P.get(r.igp);return !(p&&iguHas(p.a)&&p.via!=='manual')})}}catch(e){}return x}}
{const _mgU=igMerge;igMerge=function(h,items,first,via){if(iguHas(h)&&via!=='manual')return [];return _mgU.apply(this,arguments)}}
/* 다시 들어온 계정 · 글 정리(파티 공유 · 아이디 맞추기로) */
function iguClean(){try{const M=iguMap();if(!Object.keys(M).length)return;const A=igAccts(),A2=A.filter(a=>!M[a.h.toLowerCase()]);if(A2.length!==A.length)igW(IGK.a,A2);
  const P=igPosts(),P2=P.filter(p=>!M[String(p.a).toLowerCase()]||igIsSaved(p)||p.via==='manual');if(P2.length!==P.length){igW(IGK.p,P2);IG_POOLSIG=''}}catch(e){}}
setTimeout(iguClean,3000);setInterval(()=>{if(!document.hidden)iguClean()},30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(iguClean,1500)});
/* 다시 팔로우하면 풀어요(계정 주소 · @아이디를 넣었을 때) */
{const _smU=igSmart;igSmart=async function(raw){try{const t=String(raw||'').trim();if(!/\/(p|reel|reels|tv)\//.test(t)){const h=igHandle(t);if(h&&iguHas(h))iguSet(h,false)}}catch(e){}return _smU.apply(this,arguments)}}
/* v212: 언팔로우한 계정의 레시피는 내 레시피 · 메뉴추천에서도 빼요.
   지우지 않고 따로 보관해 두었다가(fridge-chef-my-unf), 그 계정을 다시 팔로우하면 내 레시피로 되돌려요. */
const IGUS_K='fridge-chef-my-unf';
const iguOf=r=>{if(!r)return '';if(r.from&&/^[\w.]{1,30}$/.test(r.from))return String(r.from).toLowerCase();const m=String(r.point||'').match(/^@([\w.]{1,30}) 인스타 레시피/);if(m)return m[1].toLowerCase();
  try{if(r.src){const p=clFind(r.src);if(p&&p.a&&clKey(p.url||p.id)===clKey(r.src))return String(p.a).toLowerCase()}}catch(e){}return ''};
function iguStash(){try{const M=iguMap();if(!Object.keys(M).length)return 0;const S=igJ(IGUS_K,{})||{};let n=0;const keep=[];
  for(const r of MY){const h=iguOf(r);if(h&&M[h]&&!r.uname&&!/^my-buy-/.test(r.id||'')){(S[h]=S[h]||[]).push(r);n++}else keep.push(r)}
  if(n){MY=keep;saveMy();ALLING=null;try{localStorage.setItem(IGUS_K,JSON.stringify(S))}catch(e){}IG_POOLSIG='';try{igPool();render();if(TAB==='insta')igRender()}catch(e){}}return n}catch(e){return 0}}
function iguRestore(h){try{h=String(h).toLowerCase();const S=igJ(IGUS_K,{})||{};const L=S[h];if(!Array.isArray(L)||!L.length)return 0;const have=new Set(MY.map(r=>r.id));const add=L.filter(r=>r&&!have.has(r.id)).map(r=>{try{return norm(r)}catch(e){return r}}).filter(Boolean);
  MY.unshift(...add);delete S[h];saveMy();ALLING=null;try{localStorage.setItem(IGUS_K,JSON.stringify(S))}catch(e){}return add.length}catch(e){return 0}}
document.addEventListener('click',e=>{const u=e.target.closest&&e.target.closest('[data-igunf]');if(!u)return;setTimeout(()=>{const n=iguStash();if(n)toast(`@${u.dataset.igunf} 레시피 ${n}개도 내 레시피 · 메뉴추천에서 뺐어요 (다시 팔로우하면 돌아와요)`)},120)},true);
{const _icS=iguClean;iguClean=function(){iguStash();return _icS.apply(this,arguments)}}
{const _isS=iguSet;iguSet=function(h,on){const r=_isS.apply(this,arguments);if(!on){const n=iguRestore(h);if(n)setTimeout(()=>{try{toast(`@${h} 레시피 ${n}개를 내 레시피로 되돌렸어요`);render()}catch(e){}},300)}return r}}
/* 메뉴추천 목록(IGR)에서도 언팔로우한 계정 글을 빼요 */
{const _plS=igPool;igPool=function(){const x=_plS.apply(this,arguments);try{const M=iguMap();if(Object.keys(M).length&&Array.isArray(IGR)){const P=new Map(igPosts().map(p=>[p.id,p]));const L=IGR.filter(r=>{const p=r&&r.igp&&P.get(r.igp);const h=p?String(p.a).toLowerCase():iguOf(r);return !(h&&M[h]&&!(p&&p.via==='manual'))});if(L.length!==IGR.length){IGR=L;ALLING=null}}}catch(e){}return x}}
{const _stS=iguStash;iguStash=function(){const n=_stS.apply(this,arguments);if(n){try{iguClean0()}catch(e){}IG_POOLSIG='';try{igPool();render()}catch(e){}}return n}}
function iguClean0(){const M=iguMap();const P=igPosts(),P2=P.filter(p=>!M[String(p.a).toLowerCase()]||igIsSaved(p)||p.via==='manual');if(P2.length!==P.length)igW(IGK.p,P2)}
/* v216 설정 → 「썸네일 이름 상태」: 몇 개를 읽었고 몇 개를 고쳤는지, 마지막 오류, 지금 다시 읽기(진행 상황 표시) */
(function(){const sec=document.getElementById('setRhide')||document.getElementById('setBackup');if(!sec)return;sec.insertAdjacentHTML('beforebegin','<section class="set-sec" id="setIgt" aria-labelledby="setIgtT"><h3 id="setIgtT">썸네일 이름 상태</h3><div id="igtBox" class="t-caption"></div><div class="set-chips"><button type="button" class="chip" id="igtNow">지금 다시 읽기</button><a class="chip" href="ocrdiag.html" target="_blank" rel="noopener">글자 읽기 점검</a></div></section>');igtPaintStat()})();
function igtPaintStat(msg){const b=document.getElementById('igtBox');if(!b)return;const M=igtmMap(),T=igtMap();const mv=Object.values(M),tv=Object.values(T);const read=mv.filter(x=>Array.isArray(x.L)).length+tv.filter(x=>Array.isArray(x.L)).length;
  const named=mv.filter(x=>x.n).length+tv.filter(x=>x.n).length;const fail=mv.filter(x=>x.f).length+tv.filter(x=>x.f).length;const err=(mv.find(x=>x.e)||{}).e||localStorage.getItem('fridge-chef-thname-err')||'';
  const cand=MY.filter(r=>r&&igtIsIgR(r)&&!r.uname).length;
  b.innerHTML=`${msg?`<b>${esc(msg)}</b><br>`:''}내 레시피 중 인스타 레시피 ${cand}개 · 썸네일을 읽은 것 ${read}개 · 이름을 찾은 것 ${named}개 · 못 읽은 것 ${fail}개${err?`<br>마지막 오류: ${esc(err)}`:''}`}
document.addEventListener('click',async e=>{if(!(e.target.closest&&e.target.closest('#igtNow')))return;const M=igtmMap();for(const k of Object.keys(M))delete M[k];igtmSave();IGTM_N=0;
  igtPaintStat('읽는 중… 처음에는 글자 자료를 받느라 30초~1분 걸려요');const t=setInterval(()=>igtPaintStat('읽는 중… '+Object.keys(igtmMap()).length+'개 확인함'),2000);
  try{await igtRunMy()}catch(x){}clearInterval(t);igtPaintStat('다 읽었어요')});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#setBtn,[data-go="settings"],.tab-set'))setTimeout(()=>igtPaintStat(),120)});
/* ══ v218 게시물 하나 = 레시피 하나 ══
   한 게시물을 여러 레시피(…#0 · #1 …)로 나누지 않아요. 소스 · 토핑 · 곁들임도 모두 한 레시피의 재료 · 순서로 들어가요.
   · 이미 나눠져 들어온 글은 앱을 켤 때 하나로 합쳐요(캡션 전체를 다시 받을 수 있으면 그걸로, 아니면 나눠진 글을 이어 붙여서).
   · 같은 게시물에서 내 레시피로 여러 개 저장된 것도 하나로 합쳐요(재료 · 순서는 모두 모아요). */
igEmbSplit=function(){return null};
function igOneMerge(){try{const P=igPosts();const G=new Map();for(const p of P){const m=String(p.id||'').match(/^(.*)#(\d+)$/);if(!m)continue;const L=G.get(m[1])||[];L.push({p,k:+m[2]});G.set(m[1],L)}
  if(!G.size)return 0;let n=0;const drop=new Set(),add=[];const FC=igfcMap();
  for(const [base,L0] of G){const L=L0.sort((a,b)=>a.k-b.k).map(x=>x.p);const f=L[0];const sc=igPostCode(f.url||'');const full=sc&&FC[sc]&&FC[sc].c;
    const T=L.map(p=>String(p.cap||'').split('\n')[0].trim()).filter(Boolean);const main=[...T].reverse().find(t=>!/(소스|드레싱|양념|마요|토핑|육수|장$|\+|크림$)/.test(t))||T[0]||'';
    const cap=full&&full.length>40?full:(main?main+'\n\n':'')+L.map(p=>String(p.cap||'').replace(/\n*…더 보기\s*$/,'')).join('\n\n');/* 이어 붙일 땐 소스 · 토핑이 아닌 마지막 요리 이름을 맨 앞에 */
    const sv=L.map(p=>p.saved).filter(Boolean);L.forEach(p=>drop.add(p.id));
    add.push({...f,id:base,cap:cap.slice(0,9000),img:f.img,ts:Math.max(...L.map(p=>p.ts||0)),saved:sv[0]||undefined,full:full?1:f.full,__one:1});n++;
    /* 같은 글에서 저장된 내 레시피 여러 개 → 하나로 */
    if(sv.length>=2){const I=sv.map(id=>MY.findIndex(r=>r.id===id)).filter(i=>i>=0);if(I.length>=2){const keep=MY[I[0]];const uniq=a=>[...new Set(a.filter(Boolean))];
        const merged={...keep,req:uniq(I.flatMap(i=>MY[i].req||[])),opt:uniq(I.flatMap(i=>MY[i].opt||[])).filter(x=>!I.some(i=>(MY[i].req||[]).includes(x))),steps:uniq(I.flatMap(i=>MY[i].steps||[])),time:Math.max(...I.map(i=>MY[i].time||0))||keep.time};
        const rm=new Set(I.slice(1).map(i=>MY[i].id));MY=MY.filter(r=>!rm.has(r.id));const j=MY.findIndex(r=>r.id===keep.id);if(j>=0)MY[j]=merged}}}
  igW(IGK.p,[...P.filter(p=>!drop.has(p.id)),...add]);
  /* 합친 글의 이름: 저장한 레시피는 합친 글을 다시 읽은 이름이 더 나으면 그걸로 */
  for(const p of add){if(!p.saved)continue;const i=MY.findIndex(r=>r.id===p.saved);if(i<0||MY[i].uname)continue;try{const r=igRecipe(p).r;if(r&&r.name&&!healBadName(r.name))MY[i]={...MY[i],name:r.name}}catch(e){}}
  saveMy();ALLING=null;IG_POOLSIG='';try{igPool();render();if(TAB==='insta')igRender()}catch(e){}
  /* 캡션 전체를 다시 받을 수 있으면 받아서 바꿔요(한 번에 6개, 천천히) */
  setTimeout(async()=>{let k=0;for(const p of add){if(p.full||k>=6)continue;const sc=igPostCode(p.url||'');if(!sc)continue;k++;try{const o=await igPostFetch(sc);if(o&&o.cap&&o.cap.length>40){const q=igPatch(p.id,{cap:o.cap.slice(0,8000),full:1});if(q)delete q.__r}}catch(e){}await igvSleep(1200)}
    if(k){IG_POOLSIG='';try{igPool();igRender()}catch(e){}}},4000);
  return n}catch(e){return 0}}
setTimeout(()=>pgIdle(igOneMerge),2500);
/* 글이 목록에서 빠졌어도: 같은 게시물 주소로 저장된 내 레시피가 여러 개면 하나로 합쳐요 */
/* 같은 게시물 알아보기: 글 주소(…#1 같은 꼬리는 떼고) → 원래 글 번호 → 같은 계정 + 같은 사진 */
function igOneKey(r){if(!r||r.uname)return '';const s=String(r.src||'').replace(/#\d+$/,'');if(/instagram\.com\/(p|reel|reels|tv)\//.test(s)){try{return 'u:'+clKey(s)}catch(e){return 'u:'+s}}
  if(r.igp)return 'g:'+String(r.igp).replace(/#\d+$/,'');const h=(typeof iguOf==='function'?iguOf(r):'')||String(r.from||'').toLowerCase();const im=String(r.img||'');if(h&&/^https?:/.test(im))return 'i:'+h+':'+imfImgId(im);
  try{const d=igtDisp(r);if(h&&d&&/^data:/.test(d))return 'd:'+h+':'+d.length+':'+d.slice(-48)}catch(e){}return ''}
function igOneMergeMy(){try{const G=new Map();for(const r of MY){if(!r||!igtIsIgR(r))continue;const k=igOneKey(r);if(!k)continue;const L=G.get(k)||[];L.push(r);G.set(k,L)}
  let n=0;const uniq=a=>[...new Set(a.filter(Boolean))];for(const L of G.values()){if(L.length<2)continue;const keep=L[0];
    const merged={...keep,req:uniq(L.flatMap(r=>r.req||[])),opt:uniq(L.flatMap(r=>r.opt||[])).filter(x=>!L.some(r=>(r.req||[]).includes(x))),steps:uniq(L.flatMap(r=>r.steps||[])),time:Math.max(...L.map(r=>r.time||0))||keep.time};
    const rm=new Set(L.slice(1).map(r=>r.id));MY=MY.filter(r=>!rm.has(r.id));const j=MY.findIndex(r=>r.id===keep.id);if(j>=0)MY[j]=merged;n++}
  if(n){saveMy();ALLING=null;try{render();if(TAB==='insta')igRender()}catch(e){}}return n}catch(e){return 0}}
setTimeout(()=>pgIdle(igOneMergeMy),3200);
/* 점검용: 주소 끝에 ?igtself=1 을 붙여 열면, 시험 사진으로 썸네일 이름 읽기 과정을 화면에 보여 줘요(내 레시피는 건드리지 않아요) */
if(/[?&]igtself=1/.test(location.search))setTimeout(async()=>{const box=document.createElement('pre');box.id='igtSelf';box.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:99999;background:#fff;border:2px solid #000;padding:10px;font:12px/1.4 monospace;white-space:pre-wrap;max-height:80vh;overflow:auto';document.body.appendChild(box);
  const log=m=>{box.textContent+=m+'\n'};const t0=Date.now();const tm=()=>((Date.now()-t0)/1000).toFixed(1)+'s';
  try{const src=new URL('img/ocrtest.jpg',location.href).href;const r={id:'selftest',name:'붕어빵',src:'',img:src,point:'@test 인스타 레시피',from:'test',req:['고구마','또띠아'],steps:['굽기'],opt:[]};
    log('1 igtIsIgR '+igtIsIgR(r));const pp=igtmPost(r);log('2 post img='+pp.img.slice(0,60)+' disp='+String(pp.disp).slice(0,40));
    let bm=null;try{bm=await igtImg(pp);log('3 image '+(bm?bm.width+'x'+bm.height:'null')+' '+tm())}catch(e){log('3 image ERR '+e)}
    try{const w=await igvUse(()=>igvWorker());log('4 worker ok '+tm())}catch(e){log('4 worker ERR '+(e&&e.message||e)+' '+tm());return}
    let L=null;try{L=await igtRead(pp);log('5 read '+JSON.stringify(L)+' '+tm())}catch(e){log('5 read ERR '+(e&&e.message||e));return}
    const n=igtPick(L,pp,L.H);log('6 pick → '+n);log('7 better('+n+', 붕어빵) = '+igtBetter(n,'붕어빵',pp.cap));log('DONE '+tm())}catch(e){log('ERR '+(e&&e.stack||e))}},4000);
/* ══ v221 이름 다듬기 · 다시 읽기 · 나뉜 글 막기 ══ */
/* ① 썸네일 사진: 지금 화면 카드에 실제로 보이는 사진(currentSrc)도 써요 */
function igtShownSrc(r){try{const id=String(r.id);for(const img of document.querySelectorAll('img')){const c=img.closest('[data-id],[data-sel],[data-rid]');if(!c)continue;const cid=c.dataset.id||c.dataset.sel||c.dataset.rid;if(cid===id&&img.currentSrc&&img.naturalWidth>=150)return img.currentSrc}}catch(e){}return ''}
{const _mpS=igtmPost;igtmPost=function(r){const p=_mpS.apply(this,arguments);try{const s=igtShownSrc(r);if(s&&!p.disp)p.disp=s;else if(s)p.disp2=s}catch(e){}return p}}
{const _imS=igtImg;igtImg=async function(p){const bm=await _imS.apply(this,arguments);if(bm)return bm;try{const d=p&&p.disp2;if(d){return /^data:/.test(d)?await createImageBitmap(await (await fetch(d)).blob()):(await igtImgFrom(`https://wsrv.nl/?url=${encodeURIComponent(d)}&w=1080&output=jpg&q=85`)||await igtImgFrom(d))}}catch(e){}return null}}
/* ② 예전 방식으로 읽다 실패했거나 이상하게 읽은 기록은 한 번 지우고 새로 읽어요 */
setTimeout(()=>{try{const M=igtmMap();let c=0;for(const [id,x] of Object.entries(M)){if(x.v5)continue;if(!x.n){delete M[id];c++}else x.v5=1}igtmSave();IGTM_N=0;if(c)setTimeout(()=>pgIdle(igtRunMy),6000)}catch(e){}},4500);
/* ③ 이름 다듬기: '오늘의 와이프를 위한 요리 굴파스타' → '굴파스타', '오늘의 포인트' 같은 말은 이름이 아니에요, '파스타면 파스타' → '크림 파스타'처럼 */
const IGN_PRE=/^(.{0,20}?(위한|반한|싶다면|싶을\s?때|때\s?먹는|하는\s?날|먹고|만에)\s*(요리|레시피|메뉴)?)\s+(?=[가-힣])/;
function igNameTidy(n,r){let s=String(n||'').replace(/\s+/g,' ').trim();if(!s)return s;const o=s;
  s=s.replace(/^오늘의\s?(와이프|남편|아이|가족|엄마|아빠)를?\s?위한\s?(요리|메뉴)?\s*/,'');for(let i=0;i<3;i++){const m=s.match(IGN_PRE);if(m&&s.length-m[0].length>=2)s=s.slice(m[0].length)}
  s=s.replace(/\s*(종결|끝판왕|인생|황금)\s*(레시피)?$/,'').replace(/\s*(레시피|만들기)$/,'').trim();
  const W=s.split(' ');if(W.length===2&&W[0]!==W[1]&&W[0].startsWith(W[1])){/* 파스타면 파스타 */const R=(r&&r.req||[]).join(' ');s=/(우유|생크림|크림)/.test(R)?'크림 '+W[1]:/토마토/.test(R)?'토마토 '+W[1]:/(굴|조개|바지락)/.test(R)?(R.match(/(굴|조개|바지락)/)[1])+' '+W[1]:W[1]}
  if(/^(오늘의?\s?)?(포인트|꿀팁|팁|메뉴|요리|레시피|한\s?끼|기록)$/.test(s.replace(/\s/g,''))||s.length<2)return '';return s===o?o:s}
{const _rgN2=igRecipe;igRecipe=function(p){const o=_rgN2.apply(this,arguments);try{if(o&&o.r&&!o.r.uname){const t=igNameTidy(o.r.name,o.r);if(t!==o.r.name){let n=t;if(!n){try{const f=igtFirstLine(p&&p.cap||'');n=igNameTidy(f,o.r)||pgGuessName(o.r)||''}catch(e){}}if(n&&n!==o.r.name)return {...o,r:{...o.r,name:n}}}}}catch(e){}return o}}
setTimeout(()=>pgIdle(()=>{try{let c=0;for(let i=0;i<MY.length;i++){const r=MY[i];if(!r||r.uname||!igtIsIgR(r))continue;const t=igNameTidy(r.name,r);if(t===r.name)continue;let n=t;if(!n){try{n=pgGuessName(r)||''}catch(e){}}if(n&&n!==r.name){MY[i]={...r,name:n};c++}}if(c){saveMy();ALLING=null;render()}}catch(e){}}),5000);
/* ④ 파티 공유 · 피드로 나뉜 글(…#1)이 다시 들어오면 바로 하나로 합쳐요 */
{const _mgO=igMerge;igMerge=function(h,items,first,via){const r=_mgO.apply(this,arguments);try{if(igPosts().some(p=>/#\d+$/.test(String(p.id||''))))setTimeout(()=>{igOneMerge();igOneMergeMy()},500)}catch(e){}return r}}
setInterval(()=>{try{if(!document.hidden&&igPosts().some(p=>/#\d+$/.test(String(p.id||'')))){igOneMerge();igOneMergeMy()}}catch(e){}},20000);
