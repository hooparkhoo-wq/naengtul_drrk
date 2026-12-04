/* 냉털 셰프 — 캐릭터 만들기
   앱 안에서 그림을 만들지 않아요. 고정 프롬프트를 복사해 ChatGPT에서 만들고,
   받은 PNG를 올리면 배경을 지우고(투명) 도트 크기로 줄여 '내 캐릭터'로 저장해요.
   저장된 캐릭터는 MYAVA = {img:'data:image/png;base64,…'} 로 파티 문서(avatars)에 함께 올라가요. */
/* 싸이월드 레트로 도트 고정 프롬프트 (사용자 제공 원문 그대로) */
const CHAR_PROMPT=`**STRICT ORIGINAL CYWORLD STYLE / EXTREMELY LOW-RESOLUTION PIXEL ART / RECTANGULAR PIXEL EYES / SIMPLE 2D SPRITE / ABSOLUTE OUTFIT PRESERVATION / TRANSPARENT PNG**

## 0. 사진이 없을 때 — 대화 내용으로 상상해서 만들기
첨부된 인물 사진이 없다면, 지금까지 나와 나눈 대화에서 알 수 있는 정보(성별·나이대·헤어스타일과 머리색·안경 여부·자주 입는 옷 스타일·좋아하는 색·취미·직업·분위기·성격)를 바탕으로 '나'를 상상해서 캐릭터를 만든다.
- 대화에서 알 수 없는 부분은 무난하고 자연스럽게 채운다
- 만들기 전에 질문하지 말고 바로 이미지를 만든다
- 아래의 모든 스타일 규칙(싸이월드 도트, 직사각형 눈, 2.5~3등신, 투명 배경)은 사진이 있을 때와 똑같이 지킨다
사진이 첨부되어 있으면 사진을 최우선으로 하고, 대화 내용은 참고만 한다.

## 1. 최우선 — 원본 싸이월드 그림체 재현
사용자가 첨부한 인물 사진을 2000년대 초반 한국 싸이월드 미니홈피에서 사용하던 클래식 도트 캐릭터로 변환한다.
싸이월드 도트 캐릭터의 픽셀 크기, 얼굴 표현, 눈 모양, 신체 비율, 색상 수, 외곽선 두께를 최우선으로 재현한다.
현대적인 픽셀 아트, 고해상도 게임 캐릭터, 애니메이션풍 SD 캐릭터로 재해석하지 않는다.
**목표는 예쁘고 정교한 픽셀 일러스트가 아니라, 실제 2000년대 싸이월드에서 사용했을 법한 투박하고 단순한 저해상도 도트 캐릭터다.**

## 2. 눈 모양 — ABSOLUTE RECTANGULAR EYE LOCK
눈은 반드시 원본 싸이월드 캐릭터처럼 매우 단순한 검은색 직사각형 픽셀로 표현한다.
- 작고 세로로 긴 직사각형 눈
- 각 눈은 검은색 픽셀 블록 1~2개로 구성
- 양쪽 눈은 단순하고 대칭적인 형태
- 둥근 눈 금지
- 커다란 애니메이션 눈 금지
- 홍채와 동공의 세부 묘사 금지
- 눈동자 하이라이트 금지
- 반짝이는 눈 금지
- 속눈썹 및 아이라인 금지
- 눈꺼풀과 눈 주변 음영 금지

눈은 얼굴에서 작은 면적만 차지해야 한다.

**The eyes must be tiny, flat, solid-black vertical rectangular pixel blocks. No anime eyes, no iris, no pupils, no eyelashes, no eye highlights, no rounded shapes.**

## 3. 얼굴 — EXTREME FACIAL SIMPLIFICATION
얼굴은 최소한의 픽셀만 사용하여 표현한다.
- 단순하고 둥근 픽셀 얼굴형
- 작은 직사각형 눈 2개
- 작은 분홍색 픽셀 볼터치
- 단순한 작은 입
- 코는 생략하거나 픽셀 하나로 표현
- 피부 명암은 최대 2단계
- 얼굴의 입체적인 음영 금지
- 섬세한 이목구비 묘사 금지

입은 원본 싸이월드 캐릭터처럼 작은 네모 모양의 귀여운 입으로 표현한다.
인물의 실제 얼굴 특징은 헤어스타일, 얼굴 윤곽, 안경 등 핵심적인 요소로 구분되도록 한다.

## 4. 픽셀 크기 — EXTREMELY LOW RESOLUTION
실제 2000년대 초반 저해상도 게임 스프라이트처럼 표현한다.
- 크고 선명한 정사각형 픽셀
- 눈에 띄는 계단형 외곽선
- 제한된 색상 팔레트
- 단순한 2D 평면 그래픽
- 색상별 명암은 2~3단계만 사용
- 디테일을 과감하게 생략
- 픽셀 경계는 날카롭고 선명하게 유지

캐릭터 자체를 약 80~120픽셀 높이의 저해상도 스프라이트로 먼저 디자인한 뒤, nearest-neighbor 방식으로 확대하여 픽셀의 각진 형태를 그대로 유지한다.
작은 픽셀을 수천 개 사용하여 사실적인 질감을 표현하지 않는다.

**Prioritize authentic coarse pixel blocks over detailed pixel illustration.**

## 5. 헤어스타일 — SIMPLE PIXEL HAIR
원본 사진의 머리 길이, 색상, 앞머리 방향, 가르마와 전체적인 헤어 실루엣을 유지한다.
머리카락은 큰 픽셀 덩어리로 단순화한다.
- 머리카락 한 올씩 묘사 금지
- 섬세한 머릿결 금지
- 반짝이는 광택 금지
- 복잡한 그라데이션 금지
- 머리카락 음영 최대 2~3단계

## 6. 의상 및 액세서리 보존
업로드한 사진 속 인물의 의상과 액세서리를 최대한 정확하게 유지한다.
재킷, 티셔츠, 바지, 치마, 신발, 가방, 안경 등 원본의 특징을 반영한다.
단, 모든 의상은 클래식 싸이월드 픽셀 아트 스타일로 극도로 단순화한다.
- 복잡한 주름 제거
- 사실적인 소재 질감 제거
- 금속 광택 제거
- 세밀한 패턴 제거
- 단순한 색상 블록으로 의상 표현

의상의 실루엣과 색상은 유지하되, 정교함보다 원본 싸이월드 그림체의 일관성을 우선한다.

## 7. 캐릭터 비율 및 포즈
머리가 크고 몸이 작은 클래식 싸이월드 SD 캐릭터 비율을 적용한다.
- 머리와 몸의 비율 약 1:2.5~1:3
- 정면을 바라보는 단순한 전신 캐릭터
- 작은 몸통과 짧고 단순한 팔다리
- 손은 작은 픽셀 블록으로 표현
- 신발은 단순하고 둥근 도트 형태
- 과도하게 긴 다리 금지
- 패션 일러스트처럼 늘씬한 비율 금지

원본 사진의 특징적인 손동작이나 가방을 멘 자세는 가능한 범위에서 유지한다.

## 8. 배경 — FULLY TRANSPARENT PNG
캐릭터만 남기고 배경을 완전히 제거한다.
- 실제 투명 알파 채널 적용
- 흰색 배경 금지
- 검은색 배경 금지
- 체크무늬 배경 금지
- 바닥 및 그림자 금지
- 배경 소품 금지
- 텍스트 및 워터마크 금지

캐릭터 전체가 잘리지 않도록 중앙에 배치한다.
최종 파일은 투명 배경 PNG로 출력한다.

## 9. NEGATIVE PROMPT — STRICT
Modern pixel art, high-resolution pixel illustration, detailed anime character, anime eyes, large round eyes, glossy eyes, detailed iris, pupils, eyelashes, eye highlights, realistic facial shading, detailed hair strands, smooth gradients, realistic fabric texture, glossy jacket, complex clothing folds, 3D character, semi-realistic chibi, Korean webtoon style, MapleStory character style, detailed RPG character, smooth anti-aliasing, soft pixels, long legs, fashion illustration proportions, white background, black background, checkerboard background, shadows, text, watermark.

## 10. FINAL STYLE ENFORCEMENT
**The final character must look like an authentic low-resolution Korean Cyworld mini-hompy pixel avatar from the early 2000s, NOT a modern detailed pixel-art character.**
**Eyes: tiny black vertical rectangles.**
**Face: extremely simplified.**
**Hair: chunky pixel clusters.**
**Clothing: flat colors with minimal shading.**
**Pixels: large, square, coarse, and clearly visible.**
**Background: truly transparent PNG.**
**The original Cyworld reference style takes priority over modern aesthetic improvements.**`;
let charDraft='';
$('#charPrompt').textContent=CHAR_PROMPT;
// 프롬프트가 길어 주소에 다 못 실으면 ChatGPT만 열고, 누를 때 클립보드로 복사해 둬요
{const u='https://chatgpt.com/?q='+encodeURIComponent(CHAR_PROMPT);$('#openGpt').href=u.length<6000?u:'https://chatgpt.com/'}
async function copyText(t){try{if(window.FridgeBridge&&FridgeBridge.copy){FridgeBridge.copy(t);return true}}catch(e){}
  try{await navigator.clipboard.writeText(t);return true}catch(e){}
  const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();return ok}
$('#copyPrompt').onclick=async()=>{const b=$('#copyPrompt');const ok=await copyText(CHAR_PROMPT);
  if(ok){playSfx('copy');toast('프롬프트를 복사했어요. ChatGPT에 붙여넣어 주세요!');b.textContent='복사됨 ✓';setTimeout(()=>b.textContent='프롬프트 복사',1800)}
  else{fxShake(b);toast('복사가 막혀 있어요. 프롬프트 글을 길게 눌러 복사해 주세요')}};
$('#openGpt').addEventListener('click',()=>{copyText(CHAR_PROMPT);playSfx('copy');toast('프롬프트를 복사하고 ChatGPT를 열어요')});
// 올린 이미지 → 테두리에서 이어진 배경색을 투명하게 → 캐릭터만 잘라 → 최대 120px 높이로(도트 유지)
function loadImgEl(src){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src})}
function readFile(f){return new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(f)})}
async function pixelize(file){
  const im=await loadImgEl(await readFile(file));const M=Math.min(1,512/Math.max(im.width,im.height));
  const w=Math.max(1,Math.round(im.width*M)),h=Math.max(1,Math.round(im.height*M));
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,w,h);
  const d=x.getImageData(0,0,w,h),a=d.data;
  // 투명 배경이 거의 없으면, 가장자리와 이어진 '배경과 비슷한 색'을 지워요
  let clear=0;for(let i=3;i<a.length;i+=4)if(a[i]<20)clear++;
  if(clear<w*h*.05){const bg=[a[0],a[1],a[2]];const near=i=>Math.abs(a[i]-bg[0])+Math.abs(a[i+1]-bg[1])+Math.abs(a[i+2]-bg[2])<60;
    const seen=new Uint8Array(w*h),q=[];const push=(X,Y)=>{if(X<0||Y<0||X>=w||Y>=h)return;const p=Y*w+X;if(seen[p])return;seen[p]=1;if(near(p*4)){a[p*4+3]=0;q.push(p)}};
    for(let X=0;X<w;X++){push(X,0);push(X,h-1)}for(let Y=0;Y<h;Y++){push(0,Y);push(w-1,Y)}
    while(q.length){const p=q.pop(),X=p%w,Y=(p-X)/w;push(X+1,Y);push(X-1,Y);push(X,Y+1);push(X,Y-1)}}
  let x0=w,y0=h,x1=-1,y1=-1;for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++)if(a[(Y*w+X)*4+3]>40){if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
  if(x1<0)throw new Error('empty');
  x.putImageData(d,0,0);
  const cw=x1-x0+1,ch=y1-y0+1;let H=Math.min(120,ch),out='';
  for(const hh of [H,96,80]){const k=hh/ch;const o=document.createElement('canvas');o.width=Math.max(1,Math.round(cw*k));o.height=hh;const ox=o.getContext('2d');ox.imageSmoothingEnabled=false;ox.drawImage(c,x0,y0,cw,ch,0,0,o.width,o.height);
    out=o.toDataURL('image/png');if(out.length<85000)break}
  return out}
$('#charPick').onclick=()=>$('#charFile').click();
$('#charFile').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const b=$('#charPick');btnLoading(b,true);
  try{charDraft=await pixelize(f);$('#charPrev').hidden=false;$('#charPrev').innerHTML=`<img src="${charDraft}" alt="올린 캐릭터 미리보기"><span class="t-caption">배경을 지우고 크기를 맞췄어요. 마음에 들면 저장하세요.</span>`;$('#charSave').disabled=false;fxPop($('#charPrev'))}
  catch(x){fxShake(b);toast('이미지를 읽지 못했어요. 다른 PNG로 해 보세요')}finally{btnLoading(b,false)}});
$('#charSave').onclick=()=>{if(!charDraft)return;MYAVA=AVATAR.clean({img:charDraft});if(!MYAVA.img){toast('이미지가 너무 커요. 더 작은 이미지로 해 보세요');return}
  saveAva();charDraft='';$('#charPrev').hidden=true;$('#charSave').disabled=true;renderChar();renderParty();playSfx('success');toast('내 캐릭터로 저장했어요!')};
$('#charReset').onclick=()=>{MYAVA=AVATAR.clean(null);saveAva();renderChar();renderParty();playSfx('reject');toast('기본 캐릭터로 돌아갔어요')};
function renderChar(){const mine=!!(MYAVA&&MYAVA.img);$('#charStage').innerHTML=AVATAR.svg(MYAVA,180,'내 캐릭터');
  $('#charKind').textContent=mine?'직접 만든 캐릭터':'기본 캐릭터';$('#charNote').textContent=mine?(PARTY.id?'파티원 화면에도 이 캐릭터가 보여요.':'파티에 들어가면 파티원 화면에도 보여요.'):'아직 직접 만든 캐릭터가 없어요. 아래 순서대로 만들어 보세요.';
  $('#charReset').hidden=!mine}
