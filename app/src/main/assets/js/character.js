/* 냉털 셰프 — 캐릭터 만들기
   앱 안에서 그림을 만들지 않아요. 고정 프롬프트를 복사해 ChatGPT에서 만들고,
   받은 PNG를 올리면 배경을 지우고(투명) 도트 크기로 줄여 '내 캐릭터'로 저장해요.
   저장된 캐릭터는 MYAVA = {img:'data:image/png;base64,…'} 로 파티 문서(avatars)에 함께 올라가요. */
/* 메이플스토리 스타일 도트 캐릭터 고정 프롬프트 (사용자 제공 원문 그대로).
   마지막 [여기에 원하는 특징 입력] 자리만 '원하는 특징' 칸에 적은 글로 바꿔서 복사해요. */
const CHAR_PROMPT=`사용자가 첨부한 인물 사진이나 특징을 2D 횡스크롤 온라인 게임 메이플스토리(MapleStory) 스타일의 클래식 도트 캐릭터 스프라이트로 변환해줘.

[고정 스타일 규칙 — 메이플스토리 도트 캐릭터 스타일]
- 비율 및 체형: 머리가 크고 몸통·팔다리가 짧은 2등신 SD 캐릭터 비율, 정면 또는 살짝 틀어진 2D 도트 스탠딩 포즈
- 눈 및 표정: 메이플스토리 특유의 큼직하고 선명한 도트 눈(동공·하이라이트 픽셀 표현)과 밝고 명랑한 표정, 작고 귀여운 입과 코 표현, 얼굴 명암은 단순한 2단계 톤으로 깔끔하게 처리
- 헤어 및 의상: 입력 사진의 헤어스타일·컬러·의상·안경/소품 특징을 반영하되, 굵고 깔끔한 다크/컬러 픽셀 외곽선과 2~3단계 도트 명암으로 아기자기한 게임 장비·코디 느낌으로 표현
- 도트 해상도 및 마감: 2D 픽셀 아트 스프라이트 특유의 날카로운 픽셀 경계와 계단형 라인을 유지하며(안티앨리어싱/3D 광택/실사 질감 금지), 전신이 잘리지 않게 중앙 배치하고 투명 배경 PNG(또는 깔끔한 단색 배경)로 출력할 것, 텍스트·말풍선·워터마크는 넣지 말 것

[사용자 입력 반영 영역]
- 참고 특징/헤어/의상/소품(예: 단발머리, 후드티, 안경, 앞치마, 요리도구 등): [여기에 원하는 특징 입력]`;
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
