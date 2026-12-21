/* ── 캐릭터 나눠서 만들기 · 고양이 → 펫 (v381) ──
   ① 꾸미기 › 캐릭터 안에 「얼굴 · 머리 · 옷 · 잡화」를 따로 만드는 칸
      · 칸마다: 특징 적기 → 프롬프트 복사 → ChatGPT → 이미지 올리기(배경은 앱이 지워요)
      · 미리보기에서 부품을 끌어서 자리 맞추기 · 크기 · 뒤집기 · 빼기
      · 「지금 캐릭터 위에 입히기」를 켜면 지금 내 캐릭터를 바탕으로 깔고 그 위에 얹어요
      · 「내 캐릭터로 저장」 → 한 장으로 합쳐서 지금 캐릭터 저장과 같은 길로 저장(파티 · 미니룸에 그대로)
      · 부품은 이 폰에 'fridge-chef-charparts'로 남아요
   ② 미니룸 고양이 칸을 「펫」으로: 어떤 동물이든 ChatGPT 프롬프트로 만들어 「내 펫」으로 올려요 */
(function(){
/* ── 고정 격자 · 기준점 (v384) ──
   · 모든 부품은 같은 128×128 도트 격자(GPT 1024px 그림 = 도트 1칸 8px) 위에 「전신 캐릭터가 서 있는 자리」 그대로 그려 받아요
   · 올리면: 가운데 정사각형 → 128칸으로 최근접(nearest) 축소 → 가장자리 흰색 · 체커 배경 지우기 → 반투명 제거(알파 0/255)
   · 머리(헤어)는 얼굴 자리 타원을 항상 비워요 · 얼굴은 「표정만 입히기」로 얼굴형(피부 · 외곽)을 빼고 눈 · 입 · 볼만 얹을 수 있어요
   · 부품마다 offsetX · offsetY(도트 칸) · scale 을 따로 저장 → − + · 화살표 · 「크기 자동맞춤」 · 「위치 스냅」이 아래 기준점을 써요
   · API 호출은 하지 않아요(키를 앱에 넣을 수 없어서) → 프롬프트 복사 · 가이드 그림 저장 → ChatGPT → 올리기 */
const G=128,ANCHORS_V=1;
const ANCHORS={headCenter:[.50,.34],eyeLineY:.37,eyeX:[.39,.61],mouthY:.46,neckJoint:[.50,.56],feetBaselineY:.92,hairHole:{rx:.19,ry:.17},acc:{hairpin:[.68,.16],hat:[.50,.22],etc:[.50,.40]}};
const PARTS=[['face','얼굴','예: 졸린 눈, 발그레한 볼, 작은 입'],['hair','머리','예: 검은 긴 생머리와 일자 앞머리'],['body','옷','예: 흰 후드티와 연청 바지, 흰 운동화'],['prop','잡화','예: 분홍 리본 머리핀']];
const ORDER={body:1,face:2,hair:3,prop:4};
const PIVOT=k=>k==='body'?[ANCHORS.neckJoint[0]*G,ANCHORS.neckJoint[1]*G]:[ANCHORS.headCenter[0]*G,ANCHORS.headCenter[1]*G];
const K='fridge-chef-charparts2';
let CP={base:true,guide:true,items:[]};try{const o=JSON.parse(localStorage.getItem(K)||'null');if(o&&typeof o==='object')CP={base:o.base!==false,guide:o.guide!==false,items:Array.isArray(o.items)?o.items.filter(x=>x&&typeof x.src==='string'&&ORDER[x.k]).slice(0,8):[]}}catch(e){}
let T=0,TAB='face',FEAT={face:'',hair:'',body:'',prop:''},PAL='ref',PROPT='hairpin';
const save=()=>{clearTimeout(T);T=setTimeout(()=>{try{localStorage.setItem(K,JSON.stringify(CP))}catch(e){toast('폰 저장 공간이 부족해요 · 부품을 몇 개 빼 주세요')}},400)};
const vis=()=>typeof VISIT!=='undefined'&&!!VISIT;
const big=()=>document.documentElement.dataset.ui==='big';
const cur=()=>{const L=CP.items.filter(i=>i.k===TAB);return L[L.length-1]||null};
const f2=v=>v.toFixed(2);
/* ── 프롬프트 ── */
const PALS={ref:'레퍼런스 톤(옅은 핑크 · 크림 피부, 무채색 머리, 포인트 색 1~2개)',pastel:'파스텔 톤(부드러운 분홍 · 하늘 · 민트)',mono:'흑백 위주 + 포인트 색 1개'};
function lockHeader(){const A=ANCHORS;return `[고정 규칙 · 바꾸지 말 것]
- 1024×1024 정사각형 한 장, 128×128 도트 격자(도트 1칸 = 8×8px, 칸 경계에 딱 맞게)
- 안티에일리어싱 · 블러 · 번짐 · 드롭섀도 · 글자 · 테두리 · 워터마크 없음
- 레트로 2~3등신 SD 도트 캐릭터 그림체: 굵은 검정 1도트 외곽선, 옅은 핑크 · 크림 피부, 촘촘한 디더링과 2~3단계 명암
- 함께 넣은 그림(내 캐릭터 · 가이드)이 있으면 그 그림체 · 외곽선 · 피부톤 · 크기에 맞추고, 가이드의 선과 점은 그리지 않기
- 배경은 완전한 단색 흰색(#FFFFFF) 또는 투명
- 전신 캐릭터가 이 캔버스 가운데 서 있다고 생각하고 아래 자리에 맞춰 「이 부품만」 그리기 (캔버스 비율 좌표, 왼쪽 위 = 0,0)
  · 머리 중심 (${f2(A.headCenter[0])}, ${f2(A.headCenter[1])}) · 눈 높이 y ${f2(A.eyeLineY)} (눈 중심 x ${f2(A.eyeX[0])} / ${f2(A.eyeX[1])}) · 입 y ${f2(A.mouthY)}
  · 목 접합 (${f2(A.neckJoint[0])}, ${f2(A.neckJoint[1])}) · 발바닥 y ${f2(A.feetBaselineY)}
- 색: ${PALS[PAL]}`}
const SLOT={
  face:t=>`[이번 부품: 얼굴]
- 눈 · 눈썹 · 코 · 입 · 볼터치 · 턱선(얼굴 윤곽)만
- 머리카락 · 귀 장식 · 목 아래 몸 · 배경 그리지 않기
- 표정 · 얼굴 특징: ${t||'졸린 듯한 큰 눈, 발그레한 볼, 작은 입'}`,
  hair:t=>`[이번 부품: 머리(헤어)]
- 앞머리 · 옆머리 · 뒷머리만
- 머리 중심 (${f2(ANCHORS.headCenter[0])}, ${f2(ANCHORS.headCenter[1])}) 둘레 가로 반지름 ${ANCHORS.hairHole.rx} · 세로 반지름 ${ANCHORS.hairHole.ry} 타원(얼굴 자리)은 완전히 비워 두기
- 얼굴 · 몸 · 모자 그리지 않기
- 헤어 특징: ${t||'검은 긴 생머리, 일자 앞머리'}`,
  body:t=>`[이번 부품: 옷 입은 몸]
- 목 접합 (${f2(ANCHORS.neckJoint[0])}, ${f2(ANCHORS.neckJoint[1])}) 아래로 상의 · 팔 · 하의 · 신발만, 신발 바닥은 y ${f2(ANCHORS.feetBaselineY)}
- 머리 · 얼굴 · 머리 장식 그리지 않기
- 옷 특징: ${t||'흰 후드티, 연청 바지, 흰 운동화'}`,
  prop:t=>{const a=ANCHORS.acc[PROPT];const w={hairpin:'머리핀 · 리본처럼 머리 옆에 다는 것',hat:'모자 · 헤드셋처럼 머리 위에 쓰는 것',etc:'손에 들거나 몸에 거는 소품'}[PROPT];
    return `[이번 부품: 잡화]
- 소품 하나만(${w}), 중심을 (${f2(a[0])}, ${f2(a[1])}) 자리에
- 캐릭터 몸 · 얼굴 · 머리카락 그리지 않기
- 잡화: ${t||'분홍 리본 머리핀'}`}};
function buildFixedPartPrompt(k){const t=String(FEAT[k]||'').replace(/\s+/g,' ').trim().slice(0,60);return `레트로 SD 도트 캐릭터 꾸미기 부품을 그려줘.\n\n${lockHeader()}\n\n${SLOT[k](t)}`}
/* ── 그림 손질 ── */
const IMG={};const img=src=>src?(IMG[src]=IMG[src]||new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src})):Promise.resolve(null);
function readImg(f){return new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=no;fr.onload=()=>{const i=new Image();i.onerror=no;i.onload=()=>ok(i);i.src=fr.result};fr.readAsDataURL(f)})}
function postProcess(im,k){const s=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=G;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,G,G);const D=x.getImageData(0,0,G,G),d=D.data;
  let clear=0;for(let i=3;i<d.length;i+=4)if(d[i]<20)clear++;
  if(clear<G*G*.03){/* 흰색 · 체커 배경: 가장자리에서 이어진 밝은 무채색 + 모서리 색 지우기 */
    const ref=[[0,0],[G-1,0],[0,G-1],[G-1,G-1]].map(([X,Y])=>{const i=(Y*G+X)*4;return [d[i],d[i+1],d[i+2]]});
    const bgLike=i=>{const r=d[i],g=d[i+1],b=d[i+2];if(ref.some(c=>Math.abs(r-c[0])+Math.abs(g-c[1])+Math.abs(b-c[2])<48))return true;return Math.min(r,g,b)>218&&Math.max(r,g,b)-Math.min(r,g,b)<14};
    const seen=new Uint8Array(G*G),Q=[];for(let t=0;t<G;t++)Q.push(t,(G-1)*G+t,t*G,t*G+G-1);
    while(Q.length){const p=Q.pop();if(seen[p])continue;seen[p]=1;if(!bgLike(p*4))continue;d[p*4+3]=0;const X=p%G,Y=(p-X)/G;if(X>0)Q.push(p-1);if(X<G-1)Q.push(p+1);if(Y>0)Q.push(p-G);if(Y<G-1)Q.push(p+G)}}
  for(let i=3;i<d.length;i+=4)d[i]=d[i]<128?0:255;
  if(k==='hair'){const [cx,cy]=[ANCHORS.headCenter[0]*G,ANCHORS.headCenter[1]*G],rx=ANCHORS.hairHole.rx*G,ry=ANCHORS.hairHole.ry*G;
    for(let Y=0;Y<G;Y++)for(let X=0;X<G;X++){const u=(X+.5-cx)/rx,v=(Y+.5-cy)/ry;if(u*u+v*v<1)d[(Y*G+X)*4+3]=0}}
  x.putImageData(D,0,0);return c.toDataURL('image/png')}
/* 표정만(얼굴형 제외): 가장 많은 피부색 · 윤곽(바깥 타원 밖)을 빼고 눈 · 입 · 볼만 */
function exprOnly(cv){const x=cv.getContext('2d'),D=x.getImageData(0,0,G,G),d=D.data,cnt={};
  for(let i=0;i<d.length;i+=4)if(d[i+3]){const q=(d[i]>>4)+'_'+(d[i+1]>>4)+'_'+(d[i+2]>>4);cnt[q]=(cnt[q]||0)+1}
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(!top)return;const [r,g,b]=top[0].split('_').map(v=>(+v<<4)+8);
  const cx=.5*G,cy=(ANCHORS.eyeLineY+ANCHORS.mouthY)/2*G,rx=.2*G,ry=.1*G;
  for(let Y=0;Y<G;Y++)for(let X=0;X<G;X++){const i=(Y*G+X)*4;if(!d[i+3])continue;const u=(X+.5-cx)/rx,v=(Y+.5-cy)/ry;
    if(u*u+v*v>1||Math.abs(d[i]-r)+Math.abs(d[i+1]-g)+Math.abs(d[i+2]-b)<40)d[i+3]=0}x.putImageData(D,0,0)}
/* 1도트 검정 외곽선(옵션) */
function outline(cv){const x=cv.getContext('2d'),D=x.getImageData(0,0,G,G),d=D.data,o=new Uint8Array(G*G);
  for(let Y=0;Y<G;Y++)for(let X=0;X<G;X++){if(d[(Y*G+X)*4+3])continue;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X2=X+a,Y2=Y+b;if(X2<0||Y2<0||X2>=G||Y2>=G)continue;if(d[(Y2*G+X2)*4+3]){o[Y*G+X]=1;break}}}
  for(let p=0;p<G*G;p++)if(o[p]){d[p*4]=24;d[p*4+1]=20;d[p*4+2]=24;d[p*4+3]=255}x.putImageData(D,0,0)}
async function partCanvas(it){const im=await img(it.src);if(!im)return null;const c=document.createElement('canvas');c.width=c.height=G;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,G,G);
  if(it.k==='face'&&it.expr)exprOnly(c);if(it.ol)outline(c);return c}
function bbox(cv){const d=cv.getContext('2d').getImageData(0,0,G,G).data;let x0=G,y0=G,x1=-1,y1=-1;for(let Y=0;Y<G;Y++)for(let X=0;X<G;X++)if(d[(Y*G+X)*4+3]){if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}return x1<0?null:{x0,y0,x1:x1+1,y1:y1+1}}
const pivotOf=it=>it.k==='prop'?[(ANCHORS.acc[it.pt||'etc']||ANCHORS.acc.etc)[0]*G,(ANCHORS.acc[it.pt||'etc']||ANCHORS.acc.etc)[1]*G]:PIVOT(it.k);
/* 자리 맞춤 목표: 부품 bbox 의 기준 → 고정 기준점 */
function target(it,b){const H=ANCHORS;if(it.k==='face')return {w:.40*G,cx:.5*G,cy:(H.eyeLineY+H.mouthY)/2*G,ref:'c'};
  if(it.k==='hair')return {w:.64*G,cx:.5*G,top:.06*G,ref:'t'};
  if(it.k==='body')return {h:(H.feetBaselineY-H.neckJoint[1])*G,cx:.5*G,top:H.neckJoint[1]*G,ref:'t'};
  const a=H.acc[it.pt||'etc']||H.acc.etc;return {w:(it.pt==='hat'?.52:it.pt==='hairpin'?.16:.3)*G,cx:a[0]*G,cy:a[1]*G,ref:'c'}}
async function fit(it,withScale){const c=await partCanvas(it);if(!c)return;const b=bbox(c);if(!b)return;const t=target(it,b),P=pivotOf(it);
  if(withScale){const s=t.h?t.h/(b.y1-b.y0):t.w/(b.x1-b.x0);it.s=Math.max(.3,Math.min(3,+s.toFixed(2)))}
  const s=it.s||1,mx=P[0]+((b.x0+b.x1)/2-P[0])*s,top=P[1]+(b.y0-P[1])*s,my=P[1]+((b.y0+b.y1)/2-P[1])*s;
  it.ox=Math.round(t.cx-mx);it.oy=Math.round(t.ref==='t'?t.top-top:t.cy-my)}
async function compose(scale,withBase){const c=document.createElement('canvas');c.width=c.height=G*scale;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.scale(scale,scale);
  if(withBase){const bs=baseSrc();const bi=await img(bs);if(bi){const h=(ANCHORS.feetBaselineY-.04)*G,w=h*bi.width/bi.height;x.drawImage(bi,(G-w)/2,ANCHORS.feetBaselineY*G-h,w,h)}}
  for(const it of CP.items.slice().sort((a,b)=>ORDER[a.k]-ORDER[b.k])){const pc=await partCanvas(it);if(!pc)continue;const P=pivotOf(it),s=it.s||1;
    x.save();x.translate(P[0]+(it.ox||0),P[1]+(it.oy||0));x.scale(s,s);x.translate(-P[0],-P[1]);x.drawImage(pc,0,0);x.restore()}return c}
const baseSrc=()=>CP.base&&typeof MYAVA==='object'&&MYAVA&&typeof MYAVA.img==='string'&&MYAVA.img?MYAVA.img:'';
/* 가이드 그림(1024) : 기준선 · 얼굴 자리 · (있으면) 지금 내 캐릭터를 옅게 */
async function guideBlob(){const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,S,S);
  const bi=await img(MYAVA&&MYAVA.img||'');if(bi){x.globalAlpha=.28;x.imageSmoothingEnabled=false;const h=(ANCHORS.feetBaselineY-.04)*S,w=h*bi.width/bi.height;x.drawImage(bi,(S-w)/2,ANCHORS.feetBaselineY*S-h,w,h);x.globalAlpha=1}
  x.strokeStyle='#9EC5FF';x.lineWidth=4;const L=(y,col)=>{x.strokeStyle=col;x.beginPath();x.moveTo(0,y*S);x.lineTo(S,y*S);x.stroke()};
  L(ANCHORS.eyeLineY,'#9EC5FF');L(ANCHORS.mouthY,'#FFB3C7');L(ANCHORS.neckJoint[1],'#B8E07A');L(ANCHORS.feetBaselineY,'#C9A7FF');
  x.strokeStyle='#FFCF8A';x.setLineDash([16,12]);x.beginPath();x.ellipse(ANCHORS.headCenter[0]*S,ANCHORS.headCenter[1]*S,ANCHORS.hairHole.rx*S,ANCHORS.hairHole.ry*S,0,0,Math.PI*2);x.stroke();x.setLineDash([]);
  x.fillStyle='#9EC5FF';for(const ex of ANCHORS.eyeX){x.beginPath();x.arc(ex*S,ANCHORS.eyeLineY*S,10,0,Math.PI*2);x.fill()}
  return await new Promise(ok=>c.toBlob(ok,'image/png'))}
/* ── 화면 ── */
function html(){const P=PARTS.find(p=>p[0]===TAB),it=cur();
  return `<div class="rp-tabs" role="tablist">${PARTS.map(([k,l])=>`<button type="button" role="tab" data-cptab="${k}" aria-selected="${TAB===k}">${l}${CP.items.some(i=>i.k===k)?' ·':''}</button>`).join('')}</div>
  <div class="cp-stage2"><canvas class="cp-cv" width="${G*4}" height="${G*4}"></canvas>${CP.guide?`<svg class="cp-guide" viewBox="0 0 ${G} ${G}" aria-hidden="true"><line x1="0" x2="${G}" y1="${ANCHORS.eyeLineY*G}" y2="${ANCHORS.eyeLineY*G}"/><line class="n" x1="0" x2="${G}" y1="${ANCHORS.neckJoint[1]*G}" y2="${ANCHORS.neckJoint[1]*G}"/><line class="f" x1="0" x2="${G}" y1="${ANCHORS.feetBaselineY*G}" y2="${ANCHORS.feetBaselineY*G}"/></svg>`:''}</div>
  ${it?`<div class="rp-tool cp-tool"><button type="button" data-cpact="sm" aria-label="작게">−</button><button type="button" data-cpact="lg" aria-label="크게">+</button><button type="button" data-cpact="l" aria-label="왼쪽 1칸">←</button><button type="button" data-cpact="u" aria-label="위 1칸">↑</button><button type="button" data-cpact="d" aria-label="아래 1칸">↓</button><button type="button" data-cpact="r" aria-label="오른쪽 1칸">→</button></div>
  <div class="rp-tool cp-tool"><button type="button" data-cpact="fit">크기 자동맞춤</button><button type="button" data-cpact="snap">위치 스냅</button>${TAB==='face'?`<button type="button" data-cpact="expr" aria-pressed="${!!it.expr}">표정만 입히기</button>`:''}<button type="button" data-cpact="ol" aria-pressed="${!!it.ol}">외곽선</button><button type="button" data-cpact="del">빼기</button></div>`:''}
  ${TAB==='prop'?`<div class="rp-tool cp-tool" role="radiogroup">${[['hairpin','머리핀'],['hat','모자 · 헤드셋'],['etc','기타']].map(([k,l])=>`<button type="button" data-cppt="${k}" aria-pressed="${PROPT===k}">${l}</button>`).join('')}</div>`:''}
  <div class="cp-opts"><label><input type="checkbox" id="cpBase" ${CP.base?'checked':''}> 지금 캐릭터 위에</label><label><input type="checkbox" id="cpGuide" ${CP.guide?'checked':''}> 기준선</label>
    <select id="cpPal" aria-label="색">${Object.keys(PALS).map(k=>`<option value="${k}" ${PAL===k?'selected':''}>${{ref:'레퍼런스 톤',pastel:'파스텔',mono:'흑백+포인트'}[k]}</option>`).join('')}</select></div>
  <div class="cp-gen"><label class="rp-feat"><input type="text" id="cpFeat" maxlength="60" placeholder="${P[2]}"></label>
  <div class="row rp-row"><button type="button" class="btn btn--primary" data-cpcopy>프롬프트 복사</button><button type="button" class="btn" data-cpguide>가이드 그림 저장</button><a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT ↗</a></div></div>
  <div class="row rp-row"><button type="button" class="btn" data-cppick>${P[1]} 올리기</button></div>
  <div class="row rp-row"><button type="button" class="btn btn--primary rp-apply" data-cpsave ${CP.items.length?'':'disabled'}>내 캐릭터로 저장</button></div>
  <input type="file" id="cpFile" accept="image/*" hidden>`}
async function draw(){const cv=document.querySelector('#cpBox .cp-cv');if(!cv)return;const c=await compose(4,true);const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.drawImage(c,0,0)}
function paint(){const box=document.getElementById('cpBox');if(!box)return;box.innerHTML=html();const f=box.querySelector('#cpFeat');if(f){f.value=FEAT[TAB]||'';f.oninput=()=>{FEAT[TAB]=f.value}}
  if(vis())box.querySelectorAll('button,input,select').forEach(b=>{if(!b.matches('[data-cptab]'))b.disabled=true});draw()}
function mount(){const pc=document.getElementById('pgChar');if(pc&&!document.getElementById('cpBox')){pc.insertAdjacentHTML('beforeend',`<details class="rp-sec cp-sec"><summary><b>나눠서 만들기</b><span class="t-caption">얼굴 · 머리 · 옷 · 잡화</span></summary><div id="cpBox"></div></details>`);
  pc.querySelector('.cp-sec').addEventListener('toggle',e=>{if(e.target.open)paint()})}petMount()}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#cpBox [data-cptab],#cpBox [data-cpcopy],#cpBox [data-cpguide],#cpBox [data-cppick],#cpBox [data-cpsave],#cpBox [data-cpact],#cpBox [data-cppt]');if(!b)return;e.preventDefault();const D=b.dataset;
  if(D.cptab){TAB=D.cptab;try{playSfx('select')}catch(x){}paint();return}
  if(vis()||big())return;
  if(D.cpcopy!==undefined){if(await copyText(buildFixedPartPrompt(TAB))){try{playSfx('copy')}catch(x){}toast('프롬프트를 복사했어요 · 가이드 그림과 같이 ChatGPT에 넣어 주세요')}else toast('복사가 막혀 있어요');return}
  if(D.cpguide!==undefined){try{const bl=await guideBlob();const f=new File([bl],'char-guide.png',{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'캐릭터 가이드 그림'});return}catch(x){if(x&&x.name==='AbortError')return}}
      const u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download='char-guide.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('가이드 그림을 저장했어요')}catch(x){toast('저장이 막혔어요')}return}
  if(D.cppt){PROPT=D.cppt;const it=cur();if(it&&TAB==='prop'){it.pt=PROPT;await fit(it,true);save()}try{playSfx('select')}catch(x){}paint();return}
  if(D.cppick!==undefined){const f=document.getElementById('cpFile');f&&f.click();return}
  if(D.cpact){const it=cur();if(!it)return;const a=D.cpact;
    if(a==='sm')it.s=Math.max(.3,+((it.s||1)-.05).toFixed(2));else if(a==='lg')it.s=Math.min(3,+((it.s||1)+.05).toFixed(2));
    else if(a==='l')it.ox=(it.ox||0)-1;else if(a==='r')it.ox=(it.ox||0)+1;else if(a==='u')it.oy=(it.oy||0)-1;else if(a==='d')it.oy=(it.oy||0)+1;
    else if(a==='fit')await fit(it,true);else if(a==='snap')await fit(it,false);else if(a==='expr')it.expr=!it.expr;else if(a==='ol')it.ol=!it.ol;
    else if(a==='del')CP.items=CP.items.filter(i=>i!==it);
    save();try{playSfx('tap')}catch(x){}paint();return}
  if(D.cpsave!==undefined){try{btnLoading(b,true)}catch(x){}try{const c=await compose(1,true);const bb=bbox(c);if(!bb){toast('부품을 먼저 올려 주세요');return}
      const o=document.createElement('canvas');o.width=bb.x1-bb.x0;o.height=bb.y1-bb.y0;o.getContext('2d').drawImage(c,bb.x0,bb.y0,o.width,o.height,0,0,o.width,o.height);
      MYAVA=AVATAR.clean({img:o.toDataURL('image/png')});if(!MYAVA.img){toast('이미지가 너무 커요');return}
      saveAva();try{renderChar()}catch(x){}try{renderParty()}catch(x){}try{playSfx('success')}catch(x){}toast('내 캐릭터로 저장했어요!');CP.items=[];CP.base=true;save();paint()}
    catch(x){toast('저장하지 못했어요 · 다시 해 주세요')}finally{try{btnLoading(b,false)}catch(x){}}}
},true);
document.addEventListener('change',async e=>{const id=e.target.id;
  if(id==='cpBase'){CP.base=e.target.checked;save();draw();return}if(id==='cpGuide'){CP.guide=e.target.checked;save();paint();return}if(id==='cpPal'){PAL=e.target.value;return}
  if(id!=='cpFile')return;const f=e.target.files&&e.target.files[0];e.target.value='';if(!f||vis()||big())return;
  try{const u=postProcess(await readImg(f),TAB);if(TAB!=='prop')CP.items=CP.items.filter(i=>i.k!==TAB);const it={id:'c'+Date.now().toString(36),k:TAB,src:u,ox:0,oy:0,s:1,pt:TAB==='prop'?PROPT:undefined,av:ANCHORS_V};
    CP.items.push(it);if(CP.items.filter(i=>i.k==='prop').length>4){const a=CP.items.find(i=>i.k==='prop');CP.items=CP.items.filter(i=>i!==a)}
    const pc=await partCanvas(it);if(!pc||!bbox(pc)){CP.items=CP.items.filter(i=>i!==it);toast('모양을 찾지 못했어요 · 다른 그림으로 해 주세요');paint();return}
    await fit(it,false);save();try{playSfx('success')}catch(x){}paint()}catch(x){toast('이미지를 읽지 못했어요 · 다른 그림으로 해 주세요')}});
/* 공식시장 등 다른 곳에서 부품을 넣고 제작소 › 캐릭터 › 나눠서 만들기를 열어요 */
window.CPX={add:async(k,src)=>{if(!ORDER[k]||vis())return false;if(k!=='prop')CP.items=CP.items.filter(i=>i.k!==k);const it={id:'c'+Date.now().toString(36),k,src,ox:0,oy:0,s:1,av:ANCHORS_V};CP.items.push(it);await fit(it,false);save();TAB=k;
  try{go('party');setSub('deco');const d=document.getElementById('dcChar');if(d){d.open=true;d.dispatchEvent(new Event('toggle'))}mount();const c=document.querySelector('.cp-sec');if(c){c.open=true;paint();setTimeout(()=>c.scrollIntoView({block:'start',behavior:'smooth'}),250)}}catch(e){}return true}};
/* 미리보기에서 끌면 지금 탭 부품이 도트 칸 단위로 움직여요 */
let DRAG=null;
document.addEventListener('pointerdown',e=>{const st=e.target.closest&&e.target.closest('#cpBox .cp-stage2');if(!st||vis()||big())return;const it=cur();if(!it)return;e.preventDefault();DRAG={it,r:st.getBoundingClientRect(),sx:e.clientX,sy:e.clientY,ox:it.ox||0,oy:it.oy||0,t:0};try{st.setPointerCapture(e.pointerId)}catch(x){}},{passive:false});
document.addEventListener('pointermove',e=>{if(!DRAG)return;const k=G/DRAG.r.width;const ox=DRAG.ox+Math.round((e.clientX-DRAG.sx)*k),oy=DRAG.oy+Math.round((e.clientY-DRAG.sy)*k);if(ox===DRAG.it.ox&&oy===DRAG.it.oy)return;DRAG.it.ox=ox;DRAG.it.oy=oy;cancelAnimationFrame(DRAG.t);DRAG.t=requestAnimationFrame(draw)});
const up=()=>{if(!DRAG)return;DRAG=null;save()};document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
/* ── ② 펫 ── */
const PET_PROMPT=t=>`싸이월드 미니룸에 둘 반려동물(펫) 하나를 2000년대 초반 도트(픽셀 아트)로 그려줘.
- 동물 하나만, 바닥에 앉아 있는 귀여운 모습, 살짝 위에서 내려다본 쿼터뷰
- 굵고 선명한 도트, 색은 적게, 색마다 2~3단계 명암만
- 배경은 투명 PNG(안 되면 완전히 하얀 단색 배경), 바닥 · 그림자 · 글자 · 테두리 없이
- 동물: ${t||'하얀 말티즈 강아지'}`;
function petMount(){const cs=document.getElementById('catSet');if(cs&&!document.getElementById('petGpt')){const up=cs.querySelector('#catUp');const row=up&&up.closest('.row');
    const h=`<div id="petGpt" class="pet-gpt"><label class="rp-feat"><input type="text" id="petFeat" maxlength="60" placeholder="예: 하얀 말티즈 강아지 · 햄스터 · 앵무새"></label><div class="row rp-row"><button type="button" class="btn btn--primary" id="petCopy">펫 프롬프트 복사</button><a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT ↗</a></div></div>`;
    if(row)row.insertAdjacentHTML('beforebegin',h);else cs.insertAdjacentHTML('beforeend',h)}
  const rn=(el,a,b)=>{if(el&&el.textContent.includes(a))el.textContent=el.textContent.replace(a,b)};
  if(cs){const lab=cs.querySelector('.cat-on');if(lab)lab.childNodes.forEach(n=>{if(n.nodeType===3&&n.textContent.includes('고양이'))n.textContent=n.textContent.replace('고양이','펫')});
    rn(cs.querySelector('#catUp'),'내 고양이','내 펫');const cb=cs.querySelector('[data-cat=custom]>span:last-child');rn(cb,'내 고양이','내 펫');rn(cs.querySelector('h3'),'고양이','펫');
    const g=cs.querySelector('.cat-grid');if(g&&g.getAttribute('aria-label')==='고양이 품종')g.setAttribute('aria-label','펫 고르기')}
  const dc=document.querySelector('#dcCat .mh-char-t');if(dc){rn(dc.querySelector('.t-title'),'고양이','펫');const c=dc.querySelector('.t-caption');if(c)c.textContent='미니룸 펫 고르기 · ChatGPT로 만들기'}}
document.addEventListener('click',async e=>{if(!(e.target.closest&&e.target.closest('#petCopy')))return;e.preventDefault();const v=(document.getElementById('petFeat')||{}).value||'';
  if(await copyText(PET_PROMPT(v.replace(/\s+/g,' ').trim().slice(0,60)))){try{playSfx('copy')}catch(x){}toast('펫 프롬프트를 복사했어요 · 만든 그림은 「내 펫 이미지 올리기」로 올려 주세요')}else toast('복사가 막혀 있어요')},true);
mount();{const _rc=typeof renderChar==='function'?renderChar:null;if(_rc)renderChar=function(){const r=_rc.apply(this,arguments);try{mount()}catch(e){}return r}}
if(typeof catSetPaint==='function'){const _cs=catSetPaint;catSetPaint=function(){const r=_cs.apply(this,arguments);try{petMount()}catch(e){}return r}}
const st=document.createElement('style');st.textContent=`
.cp-sec{margin-top:16px}
html[data-ui=big] .cp-sec,html[data-ui=big] #petGpt{display:none!important}
.cp-stage2{position:relative;width:100%;max-width:256px;aspect-ratio:1;margin:0 auto;border-radius:12px;overflow:hidden;background:repeating-conic-gradient(#F6F6F6 0 25%,#fff 0 50%) 0 0/16px 16px;border:1px solid #EEE;touch-action:none}
.cp-cv{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.cp-guide{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.cp-guide line{stroke:#9EC5FF;stroke-width:.4;stroke-dasharray:2 1.5}.cp-guide line.n{stroke:#B8E07A}.cp-guide line.f{stroke:#C9A7FF}
.cp-tool button[aria-pressed=true]{background:var(--accent-point)!important;border-color:var(--accent-point)!important}
.cp-opts{display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:12px;color:#555}.cp-opts label{display:flex;align-items:center;gap:4px}.cp-opts select{font-size:12px;padding:4px 8px;border-radius:8px;border:1px solid #E6E6E6;background:#fff}
.cp-gen{display:flex;flex-direction:column;gap:8px}
.cp-stage{position:relative;aspect-ratio:3/4;width:100%;max-width:240px;margin:0 auto;border-radius:12px;overflow:hidden;background:repeating-conic-gradient(#F6F6F6 0 25%,#fff 0 50%) 0 0/20px 20px;border:1px solid #EEE;touch-action:none}
.cp-base{position:absolute;left:50%;bottom:2%;transform:translateX(-50%);height:92%;width:auto;max-width:92%;object-fit:contain;object-position:50% 100%;image-rendering:pixelated;opacity:.95;pointer-events:none}
.cp-base-on{display:flex;align-items:center;gap:6px;font-size:12px;color:#555}
.pet-gpt{display:flex;flex-direction:column;gap:8px;margin:10px 0}`;document.head.appendChild(st);
})();
