/* 냉털 셰프 — 캐릭터 만들기
   앱 안에서 그림을 만들지 않아요. 고정 프롬프트를 복사해 ChatGPT에서 만들고,
   받은 PNG를 올리면 배경을 지우고(투명) 도트 크기로 줄여 '내 캐릭터'로 저장해요.
   저장된 캐릭터는 MYAVA = {img:'data:image/png;base64,…'} 로 파티 문서(avatars)에 함께 올라가요. */
/* 메이플스토리 스타일 도트 캐릭터 고정 프롬프트 (사용자 제공 원문 그대로).
   마지막 [여기에 원하는 특징 입력] 자리만 '원하는 특징' 칸에 적은 글로 바꿔서 복사해요. */
const CHAR_PROMPT=`너는 사진·애니·게임 속 인물을 메이플스토리(MapleStory) 플레이어 아바타 스프라이트로 바꿔 주는 픽셀 아트 디자이너야.

[작업]
1. 대상의 대표 특징을 먼저 정리해 줘. 대상은 내가 첨부한 사진이고, 사진이 없으면 지금까지 나와 나눈 대화를 바탕으로 상상한 내 모습이야.
 - 헤어스타일 / 머리색 / 눈 색 / 대표 의상 / 액세서리 / 들고 있는 물건 / 상징 요소 / 대표 색
2. 이 특징을 그대로 살리면서 메이플스토리 플레이어 캐릭터의 아바타 구조로 다시 설계해 줘.
3. 결과물은 흔한 픽셀 아트가 아니라, 실제 메이플스토리 게임 속 플레이어 캐릭터 스프라이트처럼 보여야 해.

[비율 · 시점]
- 머리+헤어가 전체 키의 60~65%, 몸통 15~18%, 다리 20~25% (약 2~2.3등신)
- 35~45도 쿼터뷰, 두 눈이 모두 보이게, 평면 2D 스프라이트

[얼굴]
- 눈은 얼굴 아래쪽에, 두 눈 사이는 넓게, 가로로 넓적한 눈과 큰 눈동자 + 하이라이트
- 코는 거의 생략, 입은 아주 작게, 볼에 살짝 홍조, 목은 생략(머리가 몸통에 바로 붙게)

[헤어 · 몸]
- 헤어가 캐릭터 정체성의 핵심: 머리보다 훨씬 큰 볼륨, 실루엣 위주, 가닥 표현은 최소화, 윗부분에 하이라이트
- 아주 작은 몸통, 짧은 팔과 다리, 단순한 몸통형 다리, 관절 표현은 최소화

[장비 레이어]
- 헤어 / 모자 / 얼굴 장식 / 상의 / 하의 / 신발 / 망토 / 무기(소품) 구조를 지켜서, 장비만 바꿔도 개성이 살아나게

[포즈]
- 기본 대기 자세(Idle Standing Pose), 캐릭터 선택창에 서 있는 느낌
- 점프·전투·액션 포즈 금지

[픽셀 렌더링]
- 32~64px 게임 스프라이트를 크게 확대한 느낌 (고해상도·초정밀 픽셀 아트 금지)
- 큼직한 픽셀 블록, 격자에 맞춘 도트, 깔끔한 1px 외곽선, 적은 색 수, 단색 명암(최소한의 음영)
- 디더링·부드러운 그라데이션·에어브러시 금지

[출력 조건]
- 1080×1080 정사각형, 순수 흰색 배경(#FFFFFF)
- 캐릭터 1명만, 전신이 보이게, 가운데 배치, 캐릭터 키는 캔버스 높이의 약 75%, 잘림 없음
- 다른 인물·동물·배경·바닥·소품 배치·글자·로고·워터마크·UI 없음

[금지 스타일]
- 포켓몬, 테라리아, 스타듀 밸리, 라그나로크, JRPG 전투 스프라이트, 옥토패스 트래블러 스타일
- 서양 카툰, 디즈니, 실사, 반실사, 3D 렌더
- 일러스트, 컨셉아트, 스플래시 아트, 포스터, 배경화면, 애니 일러스트, 디지털 페인팅, 시네마틱 조명

[사용자 입력 반영 영역]
- 참고 특징/헤어/의상/소품(예: 단발머리, 후드티, 안경, 앞치마, 요리도구 등): [여기에 원하는 특징 입력]

Make the subject an authentic MapleStory player avatar sprite. It must look like a real in-game MapleStory character, not a generic pixel art character.`;
const CHAR_SLOT='[여기에 원하는 특징 입력]';
function charPromptFilled(){const el=$('#charFeat');const v=el?el.value.replace(/\s+/g,' ').trim().slice(0,120):'';return v?CHAR_PROMPT.replace(CHAR_SLOT,v):CHAR_PROMPT}
let charDraft='';
$('#charPrompt').textContent=CHAR_PROMPT;
$('#charFeat').addEventListener('input',()=>{$('#charPrompt').textContent=charPromptFilled()});
// 프롬프트가 길어 주소에 다 못 실으면 ChatGPT만 열고, 누를 때 클립보드로 복사해 둬요
{const u='https://chatgpt.com/?q='+encodeURIComponent(CHAR_PROMPT);$('#openGpt').href=u.length<6000?u:'https://chatgpt.com/'}
async function copyText(t){try{if(window.FridgeBridge&&FridgeBridge.copy){FridgeBridge.copy(t);return true}}catch(e){}
  try{await navigator.clipboard.writeText(t);return true}catch(e){}
  const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();return ok}
$('#copyPrompt').onclick=async()=>{const b=$('#copyPrompt');const t=charPromptFilled();$('#charPrompt').textContent=t;const ok=await copyText(t);
  if(ok){playSfx('copy');toast('프롬프트를 복사했어요. ChatGPT에 붙여넣어 주세요!');b.textContent='복사됨 ✓';setTimeout(()=>b.textContent='프롬프트 복사',1800)}
  else{fxShake(b);toast('복사가 막혀 있어요. 프롬프트 글을 길게 눌러 복사해 주세요')}};
$('#openGpt').addEventListener('click',()=>{copyText(charPromptFilled());playSfx('copy');toast('프롬프트를 복사하고 ChatGPT를 열어요')});
// 올린 이미지 → 테두리에서 이어진 배경색을 투명하게 → 캐릭터만 잘라 → 최대 160px 높이로(도트 유지, 색은 원본 그대로)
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
  const cw=x1-x0+1,ch=y1-y0+1;let H=Math.min(160,ch),out='';
  for(const hh of [H,140,120,96,80,64]){const k=hh/ch;const o=document.createElement('canvas');o.width=Math.max(1,Math.round(cw*k));o.height=hh;const ox=o.getContext('2d');ox.imageSmoothingEnabled=false;ox.drawImage(c,x0,y0,cw,ch,0,0,o.width,o.height);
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
