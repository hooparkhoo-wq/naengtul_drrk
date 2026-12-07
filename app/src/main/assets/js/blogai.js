/* ── 블로그 초안: 사진 보고 Claude가 쓰기 (v88) ──
   · 넣은 사진(칸 순서대로, 최대 15장)과 입력 칸 · 카카오맵/네이버 등록 정보 · 가게 등록 메뉴를 Claude에 보내
     ① 사진마다 무엇이 찍혔는지(등록 메뉴 이름으로) ② 먹은 메뉴 ③ 제목 5개 ④ 길고 다양한 본문 ⑤ 해시태그 25~30개를 받아요.
   · 키: '내 레시피 추가'와 같은 Claude API 키(fridge-chef-key, 이 기기에만 저장)를 써요. 여기서도 넣을 수 있어요.
   · 키가 없으면: 프롬프트를 복사해 Claude 앱을 열고, 사진을 직접 첨부해 보낸 뒤 답을 복사해 와서 채워요.
   · 사실(가격·영업시간·주소·편의시설)은 넘겨준 정보에 있는 것만 쓰게 하고, 메뉴 이름은 등록 메뉴에서만 고르게 해요.
   · 사진 촬영 시각(EXIF): 사진을 넣으면 찍은 날짜·시간대로 '방문 시점' 칸을 채워요(비어 있을 때만). */
const BAI_MODEL='claude-sonnet-5-5';
/* ── EXIF 촬영 시각 ── */
function bExifDate(src){try{const m=String(src||'').match(/^data:image\/jpe?g;base64,(.*)$/);if(!m)return null;const c=m[1].slice(0,262144);const b=atob(c.length%4?c.slice(0,c.length-c.length%4):c);
  const u=i=>b.charCodeAt(i)&255;if(u(0)!==0xFF||u(1)!==0xD8)return null;let o=2;
  while(o<b.length-4){if(u(o)!==0xFF)return null;const mk=u(o+1),len=u(o+2)<<8|u(o+3);
    if(mk===0xE1&&b.slice(o+4,o+10)==='Exif\0\0'){const t=o+10,le=b.slice(t,t+2)==='II',r16=i=>le?u(i)|u(i+1)<<8:u(i)<<8|u(i+1),r32=i=>le?(u(i)|u(i+1)<<8|u(i+2)<<16|u(i+3)<<24)>>>0:(u(i)<<24|u(i+1)<<16|u(i+2)<<8|u(i+3))>>>0;
      const ifd=(off,want)=>{const n=r16(t+off),R={};for(let k=0;k<n;k++){const e=t+off+2+k*12,tag=r16(e);if(want.includes(tag))R[tag]={type:r16(e+2),cnt:r32(e+4),val:r32(e+8)}}return R};
      const str=x=>x?b.slice(t+x.val,t+x.val+19):'';const I0=ifd(r32(t+4),[0x8769,0x0132]);let s='';
      if(I0[0x8769]){const E=ifd(I0[0x8769].val,[0x9003,0x9004]);s=str(E[0x9003])||str(E[0x9004])}if(!s)s=str(I0[0x0132]);
      const d=s.match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/);return d?new Date(+d[1],+d[2]-1,+d[3],+d[4],+d[5]):null}
    if(mk===0xDA)return null;o+=2+len}}catch(e){}return null}
function bWhenText(d){const h=d.getHours(),slot=h<5?'늦은 밤':h<10?'아침':h<15?'점심':h<17?'오후':h<22?'저녁':'늦은 밤';return `${d.getMonth()+1}월 ${d.getDate()}일(${'일월화수목금토'[d.getDay()]}) ${slot}`}
(function(){const A0=blogAddPhotos;blogAddPhotos=async function(i,srcs){let best=null;for(const s of srcs||[]){const d=bExifDate(s);if(d&&!isNaN(d)&&(!best||d<best))best=d}
  await A0.call(this,i,srcs);
  if(best){const F=BLOG.f,cur=String(F.when||'').trim();if(!cur||cur===F._whenAuto){const w=bWhenText(best);F.when=w;F._whenAuto=w;blogStore();blogRender();toast(`사진 찍은 시각으로 방문 시점을 ${euro(w)} 채웠어요`)}}}})();

/* ── Claude에 보낼 내용 ── */
const BAI_FORMS={record:'기록형(도입→정보→주문→사진별 이야기→마무리)',summary:'요약 먼저(맨 앞에 ✔ 한눈에 보기 목록, 끝에 👍 좋았던 점/✋ 참고할 점)',timeline:'시간순(🚶 도착 → 🧾 주문 → 🔥 첫 입 → 😋 먹는 중 → 🍶 마무리 소제목)',menu:'메뉴별(① ② ③ 메뉴마다 소제목과 짧은 리뷰)',recipe:'레시피 카드(📝 재료 / 👩‍🍳 만드는 법 / 💡 팁)',diary:'일기형(냉장고를 여는 순간부터 먹기까지 하루 일기처럼)'};
function bAIPhotos(){const L=[];BLOG.photos.forEach((_,i)=>bPh(i).forEach((p,j)=>L.push({n:`${i+1}-${j+1}`,slot:i,label:BLOG_SHOTS[BLOG.mode][i][0],src:p})));return L.slice(0,15)}
function bAIPrompt(forApp){const F=BLOG.f,home=BLOG.mode==='home',tone=(BLOG_TONES[BLOG.mode].find(x=>x[0]===BLOG.tone)||BLOG_TONES[BLOG.mode][0])[1];
  const forms=(home?['record','recipe','diary','summary']:['record','summary','timeline','menu']);let fk=BLOG.form&&BLOG.form!=='auto'?BLOG.form:forms[Math.floor(Math.random()*forms.length)];if(!forms.includes(fk))fk='record';
  const P=bAIPhotos(),cnt=BLOG_SHOTS[BLOG.mode].map((s,i)=>`사진 ${i+1} (${s[0]}): ${bPh(i).length}장${bPh(i).length?` → ${bPh(i).map((_,j)=>`[사진 ${i+1}-${j+1}]`).join(' ')}`:''}`).join('\n');
  const reg=(Array.isArray(F.placeMenu)?F.placeMenu:[]).slice(0,40).map(m=>`- ${m}${F.placeMenuDesc&&F.placeMenuDesc[m]?` — ${F.placeMenuDesc[m]}`:''}`).join('\n');
  const kv=(k,n)=>String(F[k]||'').trim()?`${n}: ${String(F[k]).trim().replace(/\n/g,' / ')}`:'';
  const facts=home?[kv('menus','메뉴'),kv('why','계기'),kv('ings','재료'),kv('one','한 줄 평')]
    :[kv('shop','상호'),kv('where','동네·역'),kv('when','방문 시점'),kv('addr','주소'),kv('walk','역에서'),kv('hours','영업시간'),kv('tel','전화'),kv('tips','편의시설'),kv('menus','먹은 메뉴'),kv('best','제일 맛있던 메뉴'),kv('taste','맛 표현'),kv('feel','느낌'),kv('one','한 줄 평')];
  let extra='';if(home){const FR=blogFridge(),R=blogRecipe(blines(F.menus)[0]);extra=`냉장고에 있는 재료: ${FR.have.slice(0,30).join(', ')||'없음'}${FR.rescue.length?`\n오래돼서 구출한 재료: ${FR.rescue.slice(0,6).join(', ')}`:''}${R?`\n연결된 레시피(${R.name}, 약 ${R.time}분): ${(R.steps||[]).slice(0,8).join(' / ')}`:''}`}
  const memo=blogMemoLines().slice(0,15);
  return `너는 네이버 블로그 '드르륵의자'의 글을 대신 써 주는 작가야. ${forApp?'내가 첨부한 사진들(아래 순서대로 첨부했어)':'첨부한 사진들'}과 아래 정보를 보고 ${home?'집밥 기록':'맛집 방문 후기'} 블로그 초안을 써 줘.

[사진 순서]
${cnt}
${forApp?'(첨부 순서가 위 [사진 n-m] 순서와 같아)':'(각 사진 앞에 [사진 n-m] 표시가 붙어 있어)'}

[정보] — 카카오맵·네이버 플레이스에 가게가 등록한 정보와 내가 적은 정보라 정확해
${facts.filter(Boolean).join('\n')||'(적은 정보 없음)'}
${reg?`\n[가게가 등록한 메뉴] (이름 — 가게 설명)\n${reg}`:''}
${extra?`\n${extra}`:''}

[문체 — 드르륵의자]
- 담백한 기록체: ~했습니다 / ~했어요 / ~더라구요를 섞어 써. 과장된 광고 말투, 느낌표 남발, 이모지 남발은 하지 마.
- 문단 사이에 짧은 한 줄 드립을 2~3번 넣어 (예: "맛있는거 옆에 맛있는거~", "이건 못 참지.", "뭐 어쩌라고. 맛있는데.").
${memo.length?`- 내 글에서 뽑은 문장들이야. 이 말투를 따라 해: ${memo.map(x=>`"${x}"`).join(' ')}`:''}
- 톤: ${tone}. 형식: ${BAI_FORMS[fk]}.
- 구성: ${home?'도입 → [사진 1] 완성 컷 → 재료 → 조리 과정 → 곁들임 → 🪑 오늘의 해먹는 밥 → 한 줄 평':'도입 → 📍 매장 정보(📍주소 🚇역에서 ⏰영업시간 ☎️전화 ✔편의시설 — 정보에 있는 줄만) → *내돈내산* → 주문한 메뉴 목록 → 사진별 이야기 → 방문 포인트 → 🪑 착석 후기 → 한 줄 평'}

[규칙]
1. 먼저 사진마다 무엇이 찍혔는지 파악해. 음식은 [가게가 등록한 메뉴] 이름 중 가장 맞는 것으로 부르고, 확실하지 않으면 "~로 보이는"이라고 쓰거나 일반 이름(고기, 전골, 국물 요리 등)으로 써. 목록에 없는 메뉴 이름을 지어내지 마.
2. 먹은 메뉴 칸이 비어 있으면 사진에서 확실히 보이는 메뉴만 menus에 넣어(등록 메뉴 이름 그대로).
3. 가격·영업시간·주소·전화·주차·예약 같은 사실은 위 [정보]와 [가게가 등록한 메뉴]에 있는 것만 써. 없는 사실은 쓰지 마.
4. 맛과 모습은 사진에서 실제로 보이는 것(색, 윤기, 두께, 굽기, 김, 양, 담음새, 곁들임, 그릇, 조명·자리 분위기)과 내가 적은 정보를 근거로 구체적으로 묘사해. "무난했다", "괜찮았다", "만족스러웠다", "맛있었다"만으로 끝나는 뻔한 문장은 쓰지 마. 같은 표현·같은 문장 시작을 반복하지 마.
5. 본문은 ${home?'1800~2600':'2200~3200'}자 정도로 길게 써. 본문에 "[사진 1: ${BLOG_SHOTS[BLOG.mode][0][0]}]"처럼 [사진 n: 라벨] 줄을 1부터 5까지 순서대로 한 번씩 넣고, 그 아래에 그 칸 사진 내용을 2~4문장으로 써. 한 칸에 사진이 여러 장이면 장마다 다른 점을 짚어 줘. 사진이 없는 칸도 [사진 n: 라벨] 줄은 남기고 짧게 써.
6. 제목 5개는 서로 다른 스타일로(검색용 키워드형, 감성형, 질문형 등). 해시태그는 #으로 시작하는 25~30개(가게·동네·역·메뉴·상황·${home?'재료·요리':'업종'}·#드르륵의자 포함).

${forApp?'답은 아래 JSON 하나만 코드 블록으로 줘':'답은 아래 JSON 하나로만 해. 다른 말은 쓰지 마'}.
{"photos":[{"n":"1-1","what":"사진에 보이는 것(25자 이내)","menu":"등록 메뉴 이름 또는 빈 문자열"}],"menus":["먹은 메뉴"],"titles":["제목1","제목2","제목3","제목4","제목5"],"body":"본문(줄바꿈은 \\n)","tags":["#태그"]}`}

/* ── 결과 채우기 ── */
function bAIApply(o){if(!o||typeof o!=='object')throw new Error('형식');if(o.error)throw new Error('ERR:'+o.error);
  let body=String(o.body||'').replace(/\r/g,'').trim();if(body.length<200)throw new Error('ERR:본문이 너무 짧게 왔어요. 다시 시도해 주세요.');
  /* [사진 1-2], [사진 1: …] 같은 표시를 칸마다 한 줄([사진 n: 라벨])로 맞추고, 같은 줄에 붙은 설명은 다음 줄로 */
  {const seen=new Set(),out=[];for(const l of body.split('\n')){const m=l.trim().match(/^\[사진\s*(\d)(?:\s*-\s*\d+)?(?:\s*[:·]\s*[^\]]*)?\]\s*(.*)$/);
    if(!m||+m[1]<1||+m[1]>5){out.push(l);continue}if(!seen.has(m[1])){seen.add(m[1]);out.push(blogPhotoLine(+m[1]-1))}if(m[2].trim())out.push(m[2].trim())}body=out.join('\n')}
  if(typeof bwPhotoFix==='function')body=bwPhotoFix(body);
  const F=BLOG.f,reg=Array.isArray(F.placeMenu)?F.placeMenu:[];
  if(!blines(F.menus).length&&Array.isArray(o.menus)){const pick=[];o.menus.forEach(x=>{const k=bwClean(String(x));const hit=reg.find(m=>bwClean(m)===k)||reg.find(m=>bwClean(m).replace(/\s/g,'')===k.replace(/\s/g,''));if(hit&&!pick.includes(hit))pick.push(hit)});if(pick.length){F.menus=pick.join('\n')}}
  const titles=(Array.isArray(o.titles)?o.titles:[]).map(x=>String(x).trim()).filter(Boolean).slice(0,5);
  const tags=[...new Set((Array.isArray(o.tags)?o.tags:String(o.tags||'').split(/\s+/)).map(x=>'#'+String(x).replace(/^#+/,'').replace(/[^\w가-힣]/g,'')).filter(x=>x.length>2))].slice(0,30);
  BLOG.body=body;if(titles.length){BLOG.titles=titles;BLOG.title=titles[0]}if(tags.length)BLOG.tags=tags.join(' ');
  BLOG.aiPhotos=(Array.isArray(o.photos)?o.photos:[]).map(p=>({n:String(p.n||''),what:String(p.what||'').slice(0,40),menu:String(p.menu||'')})).filter(p=>/^\d-\d+$/.test(p.n));
  BLOG.formUsed='claude';blogStore();blogRender();const out=$('#blgOut');out&&out.scrollIntoView({behavior:'smooth',block:'start'})}
async function bAICall(){const P=bAIPhotos(),content=[];P.forEach(p=>{const m=String(p.src).match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);if(!m)return;content.push({type:'text',text:`[사진 ${p.n}] ${p.label}`},{type:'image',source:{type:'base64',media_type:m[1],data:m[2]}})});
  content.push({type:'text',text:bAIPrompt(false)});
  const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':getKey(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
    body:JSON.stringify({model:BAI_MODEL,max_tokens:8000,messages:[{role:'user',content}]})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok){const m=(data.error&&data.error.message)||'';if(res.status===401)throw new Error('ERR:API 키가 올바르지 않아요. 키를 다시 확인해 주세요.');if(res.status===429)throw new Error('ERR:요청이 많아요. 잠시 뒤 다시 시도해 주세요.');if(/credit|balance/i.test(m))throw new Error('ERR:API 크레딧이 부족해요. console.anthropic.com 에서 충전해 주세요.');if(res.status===413||/too large|size/i.test(m))throw new Error('ERR:사진 용량이 너무 커요. 사진 수를 줄여 주세요.');throw new Error('ERR:Claude 연결 오류 ('+res.status+') '+m.slice(0,100))}
  const text=(data.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n');return parseOut(text)}
function bAIMsg(t,c){const m=$('#blgAIMsg');if(m){m.className='t-caption blg-aimsg'+(c?' '+c:'');m.innerHTML=t}}
function bAIState(){const k=$('#blgAIKey');if(k){k.value='';k.placeholder=getKey()?'저장됨 (바꾸려면 새 키 입력)':'sk-ant-...'}const d=$('#blgAIKeyDel');if(d)d.hidden=!getKey();
  const n=bAIPhotos().length,b=$('#blgAIMake');if(b)b.textContent=`📸 사진 ${n?n+'장 ':''}보고 Claude가 쓰기`}

/* ── 화면 ── */
(function(){const ov=$('#blogOv');if(!ov)return;const acts=$('#blgMake')&&$('#blgMake').closest('.blg-acts');if(!acts)return;
  const box=document.createElement('div');box.className='blg-ai';box.id='blgAI';
  box.innerHTML=`<button type="button" class="chat-send" id="blgAIMake">📸 사진 보고 Claude가 쓰기</button>
    <p class="t-caption">사진에 찍힌 음식·장면과 먹은 메뉴를 알아보고, 가게 등록 정보에 맞춰 길게 써 줘요. 아래 「초안 만들기」는 사진 없이 바로 만드는 간단 버전이에요.</p>
    <p class="t-caption blg-aimsg" id="blgAIMsg" role="status"></p>
    <details class="blg-aikey"><summary class="t-caption">Claude API 키 설정 ('내 레시피 추가'와 같은 키)</summary>
      <p class="t-caption">console.anthropic.com 에서 받은 키(sk-ant-…)를 넣으세요. 키는 이 기기에만 저장되고, 글 한 번에 소액의 API 요금이 나와요.</p>
      <div class="blg-airow"><input type="password" id="blgAIKey" placeholder="sk-ant-..." autocomplete="off" aria-label="Claude API 키"><button type="button" class="chip" id="blgAIKeySave">저장</button><button type="button" class="btn--text" id="blgAIKeyDel">지우기</button></div></details>
    <details class="blg-aifree"><summary class="t-caption">키 없이 무료로: Claude 앱에서 쓰기</summary>
      <p class="t-caption">① 아래 버튼을 누르면 부탁할 글이 복사되고 Claude가 열려요. ② 붙여 넣고, 넣은 사진을 <b>칸 순서대로</b> 첨부해 보내요. ③ 답의 코드 블록에서 복사를 누르고 돌아와 ④를 눌러요.</p>
      <div class="blg-airow"><a class="chip" id="blgAIOpen" href="https://claude.ai/new" target="_blank" rel="noopener">① 복사하고 Claude 열기 ↗</a><button type="button" class="chip" id="blgAIPaste">④ 복사한 답으로 채우기</button></div>
      <textarea id="blgAIPasteBox" rows="4" hidden placeholder="여기에 Claude 답을 붙여 넣어 주세요"></textarea></details>`;
  acts.parentNode.insertBefore(box,acts);
  const R0=blogRender;blogRender=function(){R0.apply(this,arguments);bAIState();
    /* Claude가 본 사진 내용 */
    const A=Array.isArray(BLOG.aiPhotos)?BLOG.aiPhotos:[];document.querySelectorAll('#blgShots .blg-shot').forEach((li,i)=>{let el=li.querySelector('.bs-ai');const mine=A.filter(p=>p.n.startsWith((i+1)+'-')&&bPh(i)[+p.n.split('-')[1]-1]);
      if(!mine.length){el&&el.remove();return}if(!el){el=document.createElement('p');el.className='t-caption bs-ai';li.appendChild(el)}
      el.textContent='🔎 '+mine.map(p=>`${p.n}: ${p.what}${p.menu&&!p.what.includes(p.menu)?` (${p.menu})`:''}`).join(' · ')})};
  bAIState();
  ov.addEventListener('click',async e=>{const T=e.target;
    if(T.closest('#blgAIMake')){const b=T.closest('#blgAIMake');
      if(!bAIPhotos().length){playSfx('error');bAIMsg('사진을 먼저 넣어 주세요. 사진을 보고 메뉴와 장면을 알아봐요.','bad');return}
      if(!getKey()){playSfx('tap');bAIMsg('Claude API 키가 필요해요. 아래 「키 설정」에 넣거나, 「키 없이 무료로」 방법을 써 주세요.','bad');const d=$('#blogOv .blg-aikey');d&&(d.open=true);return}
      btnLoading(b,true);bAIMsg(`<span class="spin"></span>Claude가 사진 ${bAIPhotos().length}장을 보고 글을 쓰는 중이에요… (30초~1분)`);
      try{bAIApply(await bAICall());playSfx('success');bAIMsg('✓ 사진을 보고 쓴 초안이에요. 사진 칸 아래 🔎에서 Claude가 본 내용을 확인하고, 다르면 본문을 고쳐 주세요.','ok');toast('Claude가 사진을 보고 초안을 썼어요')}
      catch(x){playSfx('error');bAIMsg(esc(x instanceof TypeError?'인터넷 연결을 확인해 주세요.':errText(x)),'bad')}finally{btnLoading(b,false)}return}
    if(T.closest('#blgAIKeySave')){const v=$('#blgAIKey').value.trim();if(!/^sk-ant-/.test(v)){playSfx('error');bAIMsg('sk-ant- 로 시작하는 키를 넣어 주세요.','bad');return}try{localStorage.setItem('fridge-chef-key',v)}catch(x){}playSfx('success');bAIState();bAIMsg('키를 저장했어요.','ok');return}
    if(T.closest('#blgAIKeyDel')){try{localStorage.removeItem('fridge-chef-key')}catch(x){}playSfx('reject');bAIState();bAIMsg('저장된 키를 지웠어요.');return}
    if(T.closest('#blgAIOpen')){const p=bAIPrompt(true);const a=T.closest('#blgAIOpen');a.href='https://claude.ai/new'+(p.length<6000?'?q='+encodeURIComponent(p):'');try{navigator.clipboard.writeText(p)}catch(x){}bAIMsg('부탁할 글을 복사했어요. Claude에 붙여 넣고 사진을 칸 순서대로 첨부해 보내 주세요.','ok');return}
    if(T.closest('#blgAIPaste')){const box=$('#blgAIPasteBox');let t='';try{t=await navigator.clipboard.readText()}catch(x){}
      if(!t&&box.hidden){box.hidden=false;box.focus();bAIMsg('복사한 답을 아래 칸에 붙여 넣으면 바로 채워요.');return}
      t=t||box.value;try{bAIApply(parseOut(t));box.value='';box.hidden=true;playSfx('success');bAIMsg('✓ Claude 답으로 채웠어요.','ok')}catch(x){playSfx('error');bAIMsg(esc(errText(x)==='결과를 읽지 못했어요. 다시 시도하거나 다른 주소로 해 보세요.'?'답을 읽지 못했어요. 코드 블록 전체를 복사했는지 확인해 주세요.':errText(x)),'bad')}return}});
  ov.addEventListener('input',e=>{if(e.target.id==='blgAIPasteBox'&&/\}\s*`*\s*$/.test(e.target.value)){try{bAIApply(parseOut(e.target.value));e.target.value='';e.target.hidden=true;playSfx('success');bAIMsg('✓ Claude 답으로 채웠어요.','ok')}catch(x){}}});
})();
