/* ── 캐릭터 나눠서 만들기 · 고양이 → 펫 (v381) ──
   ① 꾸미기 › 캐릭터 안에 「얼굴 · 머리 · 옷 · 잡화」를 따로 만드는 칸
      · 칸마다: 특징 적기 → 프롬프트 복사 → ChatGPT → 이미지 올리기(배경은 앱이 지워요)
      · 미리보기에서 부품을 끌어서 자리 맞추기 · 크기 · 뒤집기 · 빼기
      · 「지금 캐릭터 위에 입히기」를 켜면 지금 내 캐릭터를 바탕으로 깔고 그 위에 얹어요
      · 「내 캐릭터로 저장」 → 한 장으로 합쳐서 지금 캐릭터 저장과 같은 길로 저장(파티 · 미니룸에 그대로)
      · 부품은 이 폰에 'fridge-chef-charparts'로 남아요
   ② 미니룸 고양이 칸을 「펫」으로: 어떤 동물이든 ChatGPT 프롬프트로 만들어 「내 펫」으로 올려요 */
(function(){
const K='fridge-chef-charparts',W=600,H=800;
const PARTS=[['face','얼굴','예: 동그란 눈, 발그레한 볼'],['hair','머리','예: 갈색 단발 앞머리'],['cloth','옷','예: 노란 후드티와 청바지'],['acc','잡화','예: 빨간 리본 머리핀']];
const ORDER={base:0,cloth:1,face:2,hair:3,acc:4};
const DEF={face:{x:50,y:50,w:44},hair:{x:50,y:54,w:58},cloth:{x:50,y:96,w:56},acc:{x:50,y:40,w:28}};
let CP={base:true,items:[]};try{const o=JSON.parse(localStorage.getItem(K)||'null');if(o&&typeof o==='object')CP={base:o.base!==false,items:Array.isArray(o.items)?o.items.filter(x=>x&&typeof x.src==='string'&&ORDER[x.k]).slice(0,12):[]}}catch(e){}
let T=0,TAB='face',SEL=null,FEAT={face:'',hair:'',cloth:'',acc:''};
const save=()=>{clearTimeout(T);T=setTimeout(()=>{try{localStorage.setItem(K,JSON.stringify(CP))}catch(e){toast('폰 저장 공간이 부족해요 · 부품을 몇 개 빼 주세요')}},400)};
const vis=()=>typeof VISIT!=='undefined'&&!!VISIT;
const COMMON=`- 2000년대 초반 싸이월드 · 메이플 느낌의 SD(2~3등신) 도트 캐릭터용 부품
- 정면을 보는 모습, 굵고 선명한 도트, 색은 적게, 색마다 2~3단계 명암만
- 배경은 투명 PNG(안 되면 완전히 하얀 단색 배경), 그림자 · 글자 · 테두리 없이`;
const PROMPTS={
  face:t=>`도트 캐릭터의 「얼굴」 부품 하나만 그려줘.\n${COMMON}\n- 머리카락 · 몸 · 옷 없이 얼굴(피부 · 눈 · 코 · 입 · 귀)만\n- 얼굴 특징: ${t||'동그란 눈과 발그레한 볼'}`,
  hair:t=>`도트 캐릭터의 「머리(헤어)」 부품 하나만 그려줘.\n${COMMON}\n- 얼굴 · 몸 없이 머리카락(앞머리 · 옆머리 · 뒷머리)만, 얼굴이 들어갈 가운데는 비워 두기\n- 헤어 특징: ${t||'갈색 단발 앞머리'}`,
  cloth:t=>`도트 캐릭터의 「옷 입은 몸」 부품 하나만 그려줘.\n${COMMON}\n- 머리 · 얼굴 없이 목 아래 몸 전체(옷 입은 몸통 · 팔 · 다리 · 신발)\n- 옷 특징: ${t||'노란 후드티와 청바지, 흰 운동화'}`,
  acc:t=>`도트 캐릭터에 얹을 「잡화」 하나만 그려줘.\n${COMMON}\n- 캐릭터 없이 소품 하나만(모자 · 안경 · 가방 · 머리핀 · 목도리 같은 것)\n- 잡화: ${t||'빨간 리본 머리핀'}`};
const IMG={};const img=src=>src?(IMG[src]=IMG[src]||new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src})):Promise.resolve(null);
const baseSrc=()=>CP.base&&typeof MYAVA==='object'&&MYAVA&&typeof MYAVA.img==='string'&&MYAVA.img?MYAVA.img:'';
const sorted=()=>CP.items.slice().sort((a,b)=>ORDER[a.k]-ORDER[b.k]);
function html(){const P=PARTS.find(p=>p[0]===TAB);const has=CP.items.some(i=>i.k===TAB);const b=baseSrc();
  return `<div class="rp-tabs" role="tablist">${PARTS.map(([k,l])=>`<button type="button" role="tab" data-cptab="${k}" aria-selected="${TAB===k}">${l}</button>`).join('')}</div>
  <div class="cp-stage">${b?`<img class="cp-base" src="${b}" alt="" draggable="false">`:''}<div class="rp-items">${sorted().map(it=>`<img src="${it.src}" alt="" draggable="false" data-cpi="${it.id}" class="${SEL===it.id?'on':''}" style="left:${it.x}%;top:${it.y}%;width:${it.w}%;transform:translate(-50%,-100%)${it.f?' scaleX(-1)':''}">`).join('')}</div></div>
  ${SEL&&CP.items.some(i=>i.id===SEL)?`<div class="rp-tool"><button type="button" data-cpact="sm" aria-label="작게">−</button><button type="button" data-cpact="lg" aria-label="크게">+</button><button type="button" data-cpact="flip" aria-label="좌우 뒤집기">↔</button><button type="button" data-cpact="del" aria-label="빼기">빼기</button></div>`:''}
  <label class="cp-base-on"><input type="checkbox" id="cpBase" ${CP.base?'checked':''}> 지금 캐릭터 위에 입히기</label>
  <label class="rp-feat"><input type="text" id="cpFeat" maxlength="60" placeholder="${P[2]}"></label>
  <div class="row rp-row"><button type="button" class="btn btn--primary" data-cpcopy>프롬프트 복사</button><a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT ↗</a></div>
  <div class="row rp-row"><button type="button" class="btn" data-cppick>${P[1]} 올리기</button>${has?`<button type="button" class="btn--text" data-cpclr>${P[1]} 빼기</button>`:''}</div>
  <div class="row rp-row"><button type="button" class="btn btn--primary rp-apply" data-cpsave ${CP.items.length?'':'disabled'}>내 캐릭터로 저장</button></div>
  <input type="file" id="cpFile" accept="image/*" hidden>`}
function paint(){const box=document.getElementById('cpBox');if(!box)return;box.innerHTML=html();const f=box.querySelector('#cpFeat');if(f){f.value=FEAT[TAB]||'';f.oninput=()=>{FEAT[TAB]=f.value}}
  if(vis())box.querySelectorAll('button,input').forEach(b=>{if(!b.matches('[data-cptab],[data-cpcopy]'))b.disabled=true})}
function mount(){const pc=document.getElementById('pgChar');if(pc&&!document.getElementById('cpBox')){pc.insertAdjacentHTML('beforeend',`<details class="rp-sec cp-sec"><summary><b>나눠서 만들기</b><span class="t-caption">얼굴 · 머리 · 옷 · 잡화</span></summary><div id="cpBox"></div></details>`);
  pc.querySelector('.cp-sec').addEventListener('toggle',e=>{if(e.target.open)paint()})}petMount()}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#cpBox [data-cptab],#cpBox [data-cpcopy],#cpBox [data-cppick],#cpBox [data-cpclr],#cpBox [data-cpsave],#cpBox [data-cpact]');if(!b)return;e.preventDefault();const D=b.dataset;
  if(D.cptab){TAB=D.cptab;try{playSfx('select')}catch(x){}paint();return}
  if(D.cpcopy!==undefined){const t=PROMPTS[TAB](String(FEAT[TAB]||'').replace(/\s+/g,' ').trim().slice(0,60));if(await copyText(t)){try{playSfx('copy')}catch(x){}toast('프롬프트를 복사했어요 · ChatGPT에 붙여 넣어 주세요')}else toast('복사가 막혀 있어요');return}
  if(vis())return;
  if(D.cppick!==undefined){const f=document.getElementById('cpFile');f&&f.click();return}
  if(D.cpclr!==undefined){CP.items=CP.items.filter(i=>i.k!==TAB);SEL=null;save();try{playSfx('reject')}catch(x){}paint();return}
  if(D.cpact){const it=CP.items.find(i=>i.id===SEL);if(!it)return;if(D.cpact==='sm')it.w=Math.max(6,+(it.w/1.12).toFixed(2));else if(D.cpact==='lg')it.w=Math.min(100,+(it.w*1.12).toFixed(2));else if(D.cpact==='flip')it.f=!it.f;else if(D.cpact==='del'){CP.items=CP.items.filter(i=>i!==it);SEL=null}
    save();try{playSfx('tap')}catch(x){}paint();return}
  if(D.cpsave!==undefined){try{btnLoading(b,true)}catch(x){}try{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
      const bs=baseSrc();if(bs){const bi=await img(bs);if(bi){const k=Math.min(W/bi.width,H/bi.height)*.92,w=bi.width*k,h=bi.height*k;x.drawImage(bi,(W-w)/2,H-h-H*.02,w,h)}}
      for(const it of sorted()){const im=await img(it.src);if(!im)continue;const w=it.w/100*W,h=w*im.height/im.width;x.save();x.translate(it.x/100*W,it.y/100*H);if(it.f)x.scale(-1,1);x.drawImage(im,-w/2,-h,w,h);x.restore()}
      const d=x.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++)if(d[(Y*W+X)*4+3]>40){if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
      if(x1<0){toast('부품을 먼저 올려 주세요');return}const cw=x1-x0+1,ch=y1-y0+1;let out='';
      for(const hh of [160,140,120,96,80]){const k=Math.min(hh,ch)/ch,o=document.createElement('canvas');o.width=Math.max(1,Math.round(cw*k));o.height=Math.max(1,Math.round(ch*k));const ox=o.getContext('2d');ox.imageSmoothingQuality='high';ox.drawImage(c,x0,y0,cw,ch,0,0,o.width,o.height);out=o.toDataURL('image/png');if(out.length<85000)break}
      MYAVA=AVATAR.clean({img:out});if(!MYAVA.img){toast('이미지가 너무 커요 · 부품을 몇 개 빼 주세요');return}
      saveAva();try{renderChar()}catch(x){}try{renderParty()}catch(x){}try{playSfx('success')}catch(x){}toast('내 캐릭터로 저장했어요!');CP.items=[];CP.base=true;SEL=null;save();paint()}
    catch(x){toast('저장하지 못했어요 · 다시 해 주세요')}finally{try{btnLoading(b,false)}catch(x){}}}
},true);
document.addEventListener('change',async e=>{if(e.target.id==='cpBase'){CP.base=e.target.checked;save();paint();return}
  if(e.target.id!=='cpFile')return;const f=e.target.files&&e.target.files[0];e.target.value='';if(!f||vis()||!window.RPX)return;
  try{const u=RPX.itemFrom(await RPX.readImg(f));if(!u){toast('모양을 찾지 못했어요 · 다른 그림으로 해 주세요');return}
    if(TAB!=='acc')CP.items=CP.items.filter(i=>i.k!==TAB);const d=DEF[TAB];const it={id:'c'+Date.now().toString(36),k:TAB,src:u,x:d.x,y:d.y,w:d.w,f:false};CP.items.push(it);
    if(CP.items.filter(i=>i.k==='acc').length>6){const a=CP.items.find(i=>i.k==='acc');CP.items=CP.items.filter(i=>i!==a)}SEL=it.id;save();try{playSfx('success')}catch(x){}paint()}
  catch(x){toast('이미지를 읽지 못했어요 · 다른 그림으로 해 주세요')}});
let DRAG=null;
document.addEventListener('pointerdown',e=>{const st=e.target.closest&&e.target.closest('#cpBox .cp-stage');if(!st)return;const im=e.target.closest('[data-cpi]');
  if(!im){if(SEL){SEL=null;paint()}return}if(vis())return;e.preventDefault();const it=CP.items.find(i=>i.id===im.dataset.cpi);if(!it)return;
  DRAG={it,im,r:st.getBoundingClientRect(),sx:e.clientX,sy:e.clientY,x:it.x,y:it.y};try{im.setPointerCapture(e.pointerId)}catch(x){}
  if(SEL!==it.id){SEL=it.id;st.querySelectorAll('[data-cpi]').forEach(x=>x.classList.toggle('on',x===im))}},{passive:false});
document.addEventListener('pointermove',e=>{if(!DRAG)return;const {it,im,r}=DRAG;it.x=Math.max(0,Math.min(100,+(DRAG.x+(e.clientX-DRAG.sx)/r.width*100).toFixed(2)));it.y=Math.max(5,Math.min(110,+(DRAG.y+(e.clientY-DRAG.sy)/r.height*100).toFixed(2)));im.style.left=it.x+'%';im.style.top=it.y+'%'});
const up=()=>{if(!DRAG)return;DRAG=null;save();paint()};document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);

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
.cp-stage{position:relative;aspect-ratio:3/4;width:100%;max-width:240px;margin:0 auto;border-radius:12px;overflow:hidden;background:repeating-conic-gradient(#F6F6F6 0 25%,#fff 0 50%) 0 0/20px 20px;border:1px solid #EEE;touch-action:none}
.cp-base{position:absolute;left:50%;bottom:2%;transform:translateX(-50%);height:92%;width:auto;max-width:92%;object-fit:contain;object-position:50% 100%;image-rendering:pixelated;opacity:.95;pointer-events:none}
.cp-base-on{display:flex;align-items:center;gap:6px;font-size:12px;color:#555}
.pet-gpt{display:flex;flex-direction:column;gap:8px;margin:10px 0}`;document.head.appendChild(st);
})();
