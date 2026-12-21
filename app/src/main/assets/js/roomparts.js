/* ── 미니룸 나눠서 만들기 (v381) ──
   꾸미기 › 미니룸 안에 「벽지 · 바닥 · 가구」를 따로 만드는 칸을 둬요.
   · 칸마다: 특징 적기 → 프롬프트 복사 → ChatGPT → 이미지 올리기
     - 벽지 · 바닥: 반복 무늬 한 장 → 앱이 방 모양(쿼터뷰)에 맞춰 비스듬히 깔아요
     - 가구: 하나씩 올려요(배경이 있으면 테두리 색을 지워 줘요) → 미리보기에서 끌어서 자리 옮기기 · 크기 · 뒤집기 · 맨 앞 · 빼기
   · 「미니룸에 적용」을 누르면 한 장으로 합쳐서 지금 방 배경과 같은 길(파티 · 놀러 온 사람에게 보이는 그대로)로 저장해요.
   · 만든 부분은 이 폰에 'fridge-chef-roomparts'로 남아서 다음에 이어서 고칠 수 있어요. */
(function(){
const RP_K='fridge-chef-roomparts',W=1040,H=520,C=[507,223],LF=[0,460],RF=[1040,480];
let RP={wall:'',floor:'',base:'',applied:'',items:[]};try{const o=JSON.parse(localStorage.getItem(RP_K)||'null');if(o&&typeof o==='object')RP={wall:'',floor:'',base:typeof o.base==='string'?o.base:'',applied:typeof o.applied==='string'?o.applied:'',items:Array.isArray(o.items)?o.items.filter(x=>x&&typeof x.src==='string').slice(0,16):[]}}catch(e){}
let RP_T=0,RP_TAB='wall',RP_SEL=null;
function rpSave(){clearTimeout(RP_T);RP_T=setTimeout(()=>{try{localStorage.setItem(RP_K,JSON.stringify(RP))}catch(e){toast('폰 저장 공간이 부족해요 · 가구를 몇 개 빼 주세요')}},400)}
const vis=()=>typeof VISIT!=='undefined'&&!!VISIT;
const PROMPTS={
  wall:t=>`싸이월드 미니룸에 쓸 2000년대 초반 도트(픽셀 아트) 벽지 무늬를 만들어줘.
- 정사각형 한 장, 위아래 · 좌우 끝이 자연스럽게 이어지는 반복 타일
- 정면에서 본 평평한 무늬만(원근 · 그림자 · 가구 · 창문 없이)
- 굵고 선명한 도트, 색은 적게, 색마다 2~3단계 명암만
- 글자 · 테두리 · 워터마크 없이 무늬가 그림 끝까지 꽉 차게
- 벽지 특징: ${t||'연한 크림색 바탕에 작은 꽃무늬'}`,
  floor:t=>`싸이월드 미니룸에 쓸 2000년대 초반 도트(픽셀 아트) 바닥 무늬를 만들어줘.
- 정사각형 한 장, 위아래 · 좌우 끝이 자연스럽게 이어지는 반복 타일
- 바로 위에서 내려다본 평평한 바닥 무늬만(원근 · 그림자 · 가구 없이)
- 굵고 선명한 도트, 색은 적게, 색마다 2~3단계 명암만
- 글자 · 테두리 · 워터마크 없이 무늬가 그림 끝까지 꽉 차게
- 바닥 특징: ${t||'따뜻한 나무 마루'}`,
  item:t=>`싸이월드 미니룸에 놓을 가구 하나를 2000년대 초반 도트(픽셀 아트)로 만들어줘.
- 살짝 위에서 내려다본 쿼터뷰(방 안쪽 모서리를 정면으로 보는 시점)
- 가구 딱 하나만, 바닥 · 벽 · 그림자 없이
- 배경은 투명 PNG(안 되면 완전히 하얀 단색 배경)
- 굵고 선명한 도트, 색은 적게, 색마다 2~3단계 명암만, 글자 · 테두리 없이
- 가구: ${t||'작은 나무 밥상'}`};
const TABS=[['wall','벽','예: 연한 크림색 바탕에 작은 꽃무늬'],['floor','바닥','예: 따뜻한 나무 마루'],['item','가구','예: 작은 나무 밥상']];
/* ── 그리기 ── */
const IMG={};function img(src){if(!src)return Promise.resolve(null);if(IMG[src])return IMG[src];return IMG[src]=new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src})}
function tileOf(im,px){const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,px,px);return c}
/* v390 벽지 · 바닥을 만들면 그 무늬로 방을 새로 깔고, 없으면 지금 미니룸 배경 위에 가구만 얹어요
   · 바탕은 가구를 얹기 전 배경(RP.base) — 다른 곳에서 배경을 바꾸면 그걸 새 바탕으로 써요 */
const sig=u=>typeof u==='string'?u.length+':'+u.slice(-48):'';
function baseSync(){let cur='';try{cur=roomSrc()}catch(e){}if(!cur)return;if(!RP.base||RP.applied!==sig(cur)&&RP.base!==cur){RP.base=cur;RP.applied='';rpSave()}}
async function drawBase(x){const bi=(RP.wall||RP.floor)?null:await img(RP.base||(()=>{try{return roomSrc()}catch(e){return ''}})());
  if(bi){const k=Math.max(W/bi.width,H/bi.height),w=bi.width*k,h=bi.height*k;x.drawImage(bi,(W-w)/2,(H-h)/2,w,h);return}
  const wall=await img(RP.wall),floor=await img(RP.floor);
  x.save();x.fillStyle='#F7F7F7';x.beginPath();x.moveTo(0,0);x.lineTo(C[0],0);x.lineTo(C[0],C[1]);x.lineTo(LF[0],LF[1]);x.closePath();x.fill();
  x.fillStyle='#FFFFFF';x.beginPath();x.moveTo(C[0],0);x.lineTo(W,0);x.lineTo(RF[0],RF[1]);x.lineTo(C[0],C[1]);x.closePath();x.fill();
  x.fillStyle='#FFFFFF';x.beginPath();x.moveTo(LF[0],LF[1]);x.lineTo(C[0],C[1]);x.lineTo(RF[0],RF[1]);x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.fill();x.restore();
  if(wall){const pat=x.createPattern(tileOf(wall,130),'repeat');
    /* 왼쪽 벽: 바닥선 기울기만큼 비스듬히 */
    x.save();x.beginPath();x.moveTo(0,0);x.lineTo(C[0],0);x.lineTo(C[0],C[1]);x.lineTo(LF[0],LF[1]);x.closePath();x.clip();
    x.translate(C[0],C[1]);x.transform(1,(LF[1]-C[1])/(LF[0]-C[0]),0,1,0,0);x.fillStyle=pat;x.fillRect(-1400,-1400,2800,2800);x.restore();
    x.save();x.beginPath();x.moveTo(0,0);x.lineTo(C[0],0);x.lineTo(C[0],C[1]);x.lineTo(LF[0],LF[1]);x.closePath();x.fillStyle='rgba(0,0,0,.06)';x.fill();x.restore();
    x.save();x.beginPath();x.moveTo(C[0],0);x.lineTo(W,0);x.lineTo(RF[0],RF[1]);x.lineTo(C[0],C[1]);x.closePath();x.clip();
    x.translate(C[0],C[1]);x.transform(1,(RF[1]-C[1])/(RF[0]-C[0]),0,1,0,0);x.fillStyle=pat;x.fillRect(-1400,-1400,2800,2800);x.restore()}
  if(floor){const pat=x.createPattern(tileOf(floor,96),'repeat');
    x.save();x.beginPath();x.moveTo(LF[0],LF[1]);x.lineTo(C[0],C[1]);x.lineTo(RF[0],RF[1]);x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.clip();
    const ux=RF[0]-C[0],uy=RF[1]-C[1],ul=Math.hypot(ux,uy),vx=LF[0]-C[0],vy=LF[1]-C[1],vl=Math.hypot(vx,vy);
    x.setTransform(ux/ul,uy/ul,vx/vl,vy/vl,C[0],C[1]);x.fillStyle=pat;x.fillRect(-3000,-3000,6000,6000);x.restore();x.setTransform(1,0,0,1,0,0)}
  x.save();x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=2;x.beginPath();x.moveTo(LF[0],LF[1]);x.lineTo(C[0],C[1]);x.lineTo(RF[0],RF[1]);x.moveTo(C[0],0);x.lineTo(C[0],C[1]);x.stroke();x.restore()}
async function drawItems(x){for(const it of RP.items){const im=await img(it.src);if(!im)continue;const w=it.w/100*W,h=w*im.height/im.width,cx=it.x/100*W,by=it.y/100*H;
  x.save();x.imageSmoothingEnabled=false;x.translate(cx,by);if(it.f)x.scale(-1,1);x.drawImage(im,-w/2,-h,w,h);x.restore()}}
/* ── 올린 그림 손질 ── */
function readImg(f){return new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=no;fr.onload=()=>{const i=new Image();i.onerror=no;i.onload=()=>ok(i);i.src=fr.result};fr.readAsDataURL(f)})}
function tileFrom(im){const s=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,160,160);return c.toDataURL('image/png')}
function itemFrom(im){let M=320;for(let tries=0;tries<3;tries++,M=Math.round(M*.78)){const k=Math.min(1,M/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*k)),h=Math.max(1,Math.round(im.height*k));
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,h);const D=x.getImageData(0,0,w,h),d=D.data;
  let clear=0;for(let i=3;i<d.length;i+=4)if(d[i]<20)clear++;
  if(clear<w*h*.02){/* 투명한 곳이 거의 없으면: 가장자리에서 이어진 배경색을 지워요 */
    const seen=new Uint8Array(w*h),Q=[];const ref=[];for(const [px,py] of [[0,0],[w-1,0],[0,h-1],[w-1,h-1]]){const i=(py*w+px)*4;ref.push([d[i],d[i+1],d[i+2]])}
    const near=i=>ref.some(r=>Math.abs(d[i]-r[0])+Math.abs(d[i+1]-r[1])+Math.abs(d[i+2]-r[2])<54);
    for(let px=0;px<w;px++){Q.push(px,(h-1)*w+px)}for(let py=0;py<h;py++){Q.push(py*w,py*w+w-1)}
    while(Q.length){const p=Q.pop();if(seen[p])continue;seen[p]=1;if(!near(p*4))continue;d[p*4+3]=0;const px=p%w,py=(p-px)/w;if(px>0)Q.push(p-1);if(px<w-1)Q.push(p+1);if(py>0)Q.push(p-w);if(py<h-1)Q.push(p+w)}
    x.putImageData(D,0,0)}
  let x0=w,y0=h,x1=-1,y1=-1;for(let py=0;py<h;py++)for(let px=0;px<w;px++)if(d[(py*w+px)*4+3]>20){if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py}
  if(x1<0)return null;const t=document.createElement('canvas');t.width=x1-x0+1;t.height=y1-y0+1;t.getContext('2d').drawImage(c,x0,y0,t.width,t.height,0,0,t.width,t.height);
  const u=t.toDataURL('image/png');if(u.length<140000||tries===2)return u}return null}
/* ── 화면 ── */
const esc2=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function html(){const T=TABS.find(t=>t[0]===RP_TAB);const has=RP_TAB==='item'?RP.items.length:RP[RP_TAB];
  return `<div class="rp-tabs" role="tablist">${TABS.map(([k,l])=>`<button type="button" role="tab" data-rptab="${k}" aria-selected="${RP_TAB===k}">${l}</button>`).join('')}</div>
  <div class="rp-stage"><canvas class="rp-bg" width="${W}" height="${H}"></canvas><div class="rp-items">${RP.items.map(it=>`<img src="${it.src}" alt="" draggable="false" data-rpi="${it.id}" class="${RP_SEL===it.id?'on':''}" style="left:${it.x}%;top:${it.y}%;width:${it.w}%;transform:translate(-50%,-100%)${it.f?' scaleX(-1)':''}">`).join('')}${(()=>{const it=RP.items.find(i=>i.id===RP_SEL);return it?`<span class="rp-rs" data-rprs aria-label="끌어서 크기 조절" style="left:${it.x+it.w/2}%;top:${it.y}%"></span>`:''})()}</div></div>
  ${RP_SEL&&RP.items.some(i=>i.id===RP_SEL)?`<div class="rp-tool"><button type="button" data-rpact="sm" aria-label="작게">−</button><button type="button" data-rpact="lg" aria-label="크게">+</button><button type="button" data-rpact="flip" aria-label="좌우 뒤집기">↔</button><button type="button" data-rpact="top" aria-label="맨 앞으로">맨 앞</button><button type="button" data-rpact="del" aria-label="빼기">빼기</button></div>`:''}
  <label class="rp-feat"><input type="text" id="rpFeat" maxlength="60" placeholder="${esc2(T[2])}"></label>
  <div class="row rp-row"><button type="button" class="btn btn--primary" data-rpcopy>프롬프트 복사</button><a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT ↗</a></div>
  <div class="row rp-row"><button type="button" class="btn" data-rppick>${RP_TAB==='item'?'가구 올리기':T[1]+' 올리기'}</button>${has?`<button type="button" class="btn--text" data-rpclr>${RP_TAB==='item'?'가구 모두 빼기':T[1]+' 지우기'}</button>`:''}</div>
  <div class="row rp-row"><button type="button" class="btn btn--primary rp-apply" data-rpapply>미니룸에 적용</button></div>
  <input type="file" id="rpFile" accept="image/*" hidden>`}
let RP_FEAT={wall:'',floor:'',item:''};
async function paint(){const box=document.getElementById('rpBox');if(!box)return;baseSync();box.innerHTML=html();const f=box.querySelector('#rpFeat');if(f){f.value=RP_FEAT[RP_TAB]||'';f.oninput=()=>{RP_FEAT[RP_TAB]=f.value}}
  const cv=box.querySelector('.rp-bg');if(cv)await drawBase(cv.getContext('2d'));
  box.querySelectorAll('button,input,a').forEach(b=>{if(vis()&&!b.matches('[data-rptab],[data-rpcopy],a'))b.disabled=true})}
function mount(){if(document.getElementById('rpBox'))return;const sec=document.querySelector('.mh-deco');if(!sec)return;
  sec.insertAdjacentHTML('beforeend',`<details class="rp-sec" open><summary><b>벽 · 바닥 · 가구 만들기</b></summary><div id="rpBox"></div></details>`);
  sec.querySelector('.rp-sec').addEventListener('toggle',e=>{if(e.target.open)paint()});paint()}
/* 클릭 */
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#rpBox [data-rptab],#rpBox [data-rpcopy],#rpBox [data-rppick],#rpBox [data-rpclr],#rpBox [data-rpapply],#rpBox [data-rpact]');if(!b)return;e.preventDefault();const D=b.dataset;
  if(D.rptab){RP_TAB=D.rptab;try{playSfx('select')}catch(x){}paint();return}
  if(D.rpcopy!==undefined){const t=PROMPTS[RP_TAB](String(RP_FEAT[RP_TAB]||'').replace(/\s+/g,' ').trim().slice(0,60));const ok=await copyText(t);if(ok){try{playSfx('copy')}catch(x){}toast('프롬프트를 복사했어요 · ChatGPT에 붙여 넣어 주세요')}else toast('복사가 막혀 있어요');return}
  if(vis())return;
  if(D.rppick!==undefined){const f=document.getElementById('rpFile');f&&f.click();return}
  if(D.rpclr!==undefined){if(RP_TAB==='item'){RP.items=[];RP_SEL=null}else RP[RP_TAB]='';rpSave();try{playSfx('reject')}catch(x){}paint();return}
  if(D.rpact){const it=RP.items.find(i=>i.id===RP_SEL);if(!it)return;
    if(D.rpact==='sm')it.w=Math.max(4,+(it.w/1.15).toFixed(2));else if(D.rpact==='lg')it.w=Math.min(60,+(it.w*1.15).toFixed(2));else if(D.rpact==='flip')it.f=!it.f;
    else if(D.rpact==='top'){RP.items=RP.items.filter(i=>i!==it);RP.items.push(it)}else if(D.rpact==='del'){RP.items=RP.items.filter(i=>i!==it);RP_SEL=null}
    rpSave();try{playSfx('tap')}catch(x){}paint();return}
  if(D.rpapply!==undefined){btnLoading&&btnLoading(b,true);try{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');await drawBase(x);await drawItems(x);
    let d='';for(const [w,type,q] of [[1040,'image/png'],[720,'image/png'],[720,'image/jpeg',.88],[560,'image/jpeg',.84],[480,'image/jpeg',.8]]){const s=document.createElement('canvas');s.width=w;s.height=w/2;const sx=s.getContext('2d');sx.imageSmoothingQuality='high';sx.drawImage(c,0,0,s.width,s.height);d=s.toDataURL(type,q);if(d.length<150000)break}
    if(d.length>=150000){toast('그림이 너무 커요 · 가구를 몇 개 빼 주세요');return}
    RP.applied=sig(d);rpSave();if(PARTY.id){PARTY.room=d;await partySet([[['room'],d]],'미니룸을 바꿨어요 · 파티원에게도 같이 보여요')}else{ls('fridge-chef-room',d);try{playSfx('success')}catch(x){}toast('미니룸을 바꿨어요')}
    try{renderTown()}catch(x){}try{const rp=document.getElementById('roomPrev');if(rp)rp.src=d}catch(x){}try{typeof decoIcons==='function'&&decoIcons()}catch(x){}}
    catch(x){toast('적용하지 못했어요 · 다시 해 주세요')}finally{btnLoading&&btnLoading(b,false)}}
},true);
document.addEventListener('change',async e=>{if(e.target.id!=='rpFile')return;const f=e.target.files&&e.target.files[0];e.target.value='';if(!f||vis())return;
  try{const im=await readImg(f);if(RP_TAB==='item'){const u=itemFrom(im);if(!u){toast('가구 모양을 찾지 못했어요 · 다른 그림으로 해 주세요');return}
      const it={id:'f'+Date.now().toString(36),src:u,x:50,y:72,w:18,f:false};RP.items.push(it);if(RP.items.length>16)RP.items.shift();RP_SEL=it.id}
    else RP[RP_TAB]=tileFrom(im);
    rpSave();try{playSfx('success')}catch(x){}paint()}catch(x){toast('이미지를 읽지 못했어요 · 다른 그림으로 해 주세요')}});
window.RPX={readImg,itemFrom};
/* 가구 크기: 오른쪽 아래 손잡이를 끌거나 두 손가락으로 벌리기 · 좁히기 */
let RS=null;const PTS=new Map();
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('#rpBox [data-rprs]');if(!h||vis())return;e.preventDefault();e.stopImmediatePropagation();const it=RP.items.find(i=>i.id===RP_SEL);if(!it)return;
  const st=h.closest('.rp-stage'),r=st.getBoundingClientRect();RS={it,r,cx:r.left+it.x/100*r.width,w0:it.w,d0:Math.max(8,Math.abs(e.clientX-(r.left+it.x/100*r.width)))};try{h.setPointerCapture(e.pointerId)}catch(x){}},{capture:true,passive:false});
document.addEventListener('pointermove',e=>{if(!RS)return;const {it,r}=RS;const d=Math.max(4,Math.abs(e.clientX-RS.cx));it.w=Math.max(4,Math.min(70,+(RS.w0*d/RS.d0).toFixed(2)));
  const im=document.querySelector(`#rpBox [data-rpi="${it.id}"]`);if(im)im.style.width=it.w+'%';const h=document.querySelector('#rpBox [data-rprs]');if(h)h.style.left=(it.x+it.w/2)+'%'});
const rsUp=()=>{if(!RS)return;RS=null;rpSave();paint()};document.addEventListener('pointerup',rsUp);document.addEventListener('pointercancel',rsUp);
/* 두 손가락 */
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!(e.target.closest&&e.target.closest('#rpBox .rp-stage')))return;PTS.set(e.pointerId,[e.clientX,e.clientY]);
  if(PTS.size===2){const it=RP.items.find(i=>i.id===RP_SEL);if(it){const [a,b]=[...PTS.values()];RS2={it,d0:Math.hypot(a[0]-b[0],a[1]-b[1])||1,w0:it.w};DRAG=null}}},true);
let RS2=null;
document.addEventListener('pointermove',e=>{if(!PTS.has(e.pointerId))return;PTS.set(e.pointerId,[e.clientX,e.clientY]);if(!RS2||PTS.size<2)return;const [a,b]=[...PTS.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);
  RS2.it.w=Math.max(4,Math.min(70,+(RS2.w0*d/RS2.d0).toFixed(2)));const im=document.querySelector(`#rpBox [data-rpi="${RS2.it.id}"]`);if(im)im.style.width=RS2.it.w+'%'},true);
const pUp=e=>{PTS.delete(e.pointerId);if(RS2&&PTS.size<2){RS2=null;rpSave();paint()}};document.addEventListener('pointerup',pUp,true);document.addEventListener('pointercancel',pUp,true);
/* 가구 끌기 */
let DRAG=null;
document.addEventListener('pointerdown',e=>{const im=e.target.closest&&e.target.closest('#rpBox [data-rpi]');const st=e.target.closest&&e.target.closest('#rpBox .rp-stage');if(!st)return;
  if(!im){if(RP_SEL){RP_SEL=null;paint()}return}if(vis())return;e.preventDefault();const id=im.dataset.rpi,it=RP.items.find(i=>i.id===id);if(!it)return;
  const r=st.getBoundingClientRect();DRAG={it,im,r,sx:e.clientX,sy:e.clientY,x:it.x,y:it.y,moved:false};try{im.setPointerCapture(e.pointerId)}catch(x){}
  if(RP_SEL!==id){RP_SEL=id;st.querySelectorAll('[data-rpi]').forEach(x=>x.classList.toggle('on',x===im))}},{passive:false});
document.addEventListener('pointermove',e=>{if(!DRAG||RS2)return;const {it,im,r}=DRAG;const dx=(e.clientX-DRAG.sx)/r.width*100,dy=(e.clientY-DRAG.sy)/r.height*100;if(Math.abs(dx)+Math.abs(dy)>.5)DRAG.moved=true;
  it.x=Math.max(0,Math.min(100,+(DRAG.x+dx).toFixed(2)));it.y=Math.max(8,Math.min(100,+(DRAG.y+dy).toFixed(2)));im.style.left=it.x+'%';im.style.top=it.y+'%'});
const up=()=>{if(!DRAG)return;DRAG=null;rpSave();paint()};document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
/* 꾸미기 › 미니룸 이 그려질 때 붙여요 */
mount();{const _rr=typeof renderRooms==='function'?renderRooms:null;if(_rr)renderRooms=function(){const r=_rr.apply(this,arguments);try{mount()}catch(e){}return r}}
const st=document.createElement('style');st.textContent=`
/* v391 한 장으로 통째 만드는 「프롬프트로 내 미니룸 만들기」는 숨기고 벽 · 바닥 · 가구 나눠 만들기만 */
#roomPr{display:none!important}
.rp-sec{margin-top:16px;border-top:1px solid #EFEFEF;padding-top:12px}
.rp-sec>summary{display:flex;align-items:baseline;gap:8px;cursor:pointer;list-style:none}.rp-sec>summary::-webkit-details-marker{display:none}
.rp-sec>summary b{font-size:13px}.rp-sec>summary::after{content:"›";margin-left:auto;color:#999;transition:transform .2s}.rp-sec[open]>summary::after{transform:rotate(90deg)}
#rpBox{display:flex;flex-direction:column;gap:10px;margin-top:10px}
.rp-tabs{display:flex;gap:6px}.rp-tabs button{flex:1;min-height:0!important;padding:7px 0!important;border-radius:999px!important;border:1px solid #E6E6E6!important;background:#fff!important;font-size:12px!important;box-shadow:none!important;color:#555}
.rp-tabs button[aria-selected=true]{background:var(--accent-point)!important;border-color:var(--accent-point)!important;color:var(--on-accent);font-weight:700}
.rp-stage{position:relative;aspect-ratio:2/1;border-radius:12px;overflow:hidden;background:#fff;border:1px solid #EEE;touch-action:none;max-width:480px}
.rp-bg{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.rp-items{position:absolute;inset:0}
.rp-items img{position:absolute;image-rendering:pixelated;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none;transform-origin:50% 100%}
.rp-items img.on{outline:2px dashed var(--accent-point);outline-offset:2px}
.rp-rs{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--accent-point);border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.25);touch-action:none;cursor:nwse-resize;z-index:2}
.rp-tool{display:flex;gap:6px;flex-wrap:wrap}.rp-tool button{min-height:0!important;padding:6px 12px!important;border-radius:999px!important;border:1px solid #E6E6E6!important;background:#fff!important;font-size:12px!important;box-shadow:none!important}
.rp-feat input{width:100%;box-sizing:border-box;font-size:13px;padding:9px 12px;border-radius:10px;border:1px solid #E6E6E6;background:#fff}
.rp-row{gap:8px;flex-wrap:wrap}.rp-apply{width:100%}`;document.head.appendChild(st);
})();
