/* 냉털 셰프 — 파티 미니홈피 (5패널)
   ┌ 홈      : 지금 보는 방 주인의 아바타 · TODAY 한마디 · 상태 · 말풍선 / 최근 글 / 미니룸(아바타 1명 + 말풍선)
   ├ 식단일정 : 주간 식단표 + 약속·계획(날짜별 등록·삭제)
   ├ 게시물   : 사진 인증 · 메모 — 지금 보는 방 기준으로 따로
   ├ 방명록   : 지금 보는 방의 한 줄 방명록 (이 폰 localStorage, 방ID별)
   └ 설정     : 파티룸 전환 · 미니룸 꾸미기(ChatGPT 프롬프트 복사 · 배경 올리기 · 기본 흰 방)
   방ID: 혼자면 'me', 파티면 그 방 주인 uid. 파티 글에는 day:'rm:'+uid앞7자 로 방을 표시해요. */
const MOODS=['행복','신남','배부름','배고픔','졸림','피곤','설렘','꿀꿀'];
const ROOM_DEFAULT='img/room-default.png';
/* 미니룸 배경 고정 프롬프트 (사용자 제공 원문 그대로). [미니룸 특징] 4줄만 입력값으로 채워 복사해요 */
const ROOM_PROMPT=`너는 2000년대 초반 한국 싸이월드 미니홈피 미니룸 전용 픽셀 아트 생성기야.
아래 [고정 스타일 규칙]은 절대 바꾸지 말고 유지한 채, 내가 아래 [미니룸 특징]에 적어주는 내용만 반영해 2D 도트 미니룸 이미지를 만들어줘.

[고정 스타일 규칙 — 절대 변경 금지]
- 시점 및 공간: 싸이월드 미니룸 특유의 살짝 위에서 내려다보는 쿼터뷰/아이소메트릭 실내 공간으로, 벽면과 바닥 경계가 명확하게 보이게 구성
- 도트 스타일: 2000년대 초반 저해상도 픽셀 아트, 굵고 선명한 픽셀 블록과 계단형 경계, 제한된 팔레트, 색상별 2~3단계의 소박한 명암 표현 (3D 광택, 고해상도 질감, 과도한 디테일 금지)
- 아바타 자리 확보: 중앙~하단 바닥 영역에 도트 아바타들이 서 있을 공간을 넉넉히 비워 두고, 캐릭터가 묻히지 않도록 시선을 방해하는 과한 소품은 피할 것
- 클린 출력: 화면을 꽉 채우는 풀프레임 미니룸 배경으로 출력하며, 말풍선·텍스트·워터마크·UI 버튼·테두리 프레임은 넣지 말 것

[미니룸 특징 — 여기만 바꿔서 전달]
- 방 컨셉/공간: [예: 아늑한 자취방 / 야식 파티 거실 / 심플 화이트 스튜디오 / 미니 주방]
- 벽지/바닥/색감: [예: 흰색 벽지와 체크 바닥 / 따뜻한 우드톤 / 파스텔 민트]
- 조명/분위기: [예: 포근한 저녁 스탠드 조명 / 환한 낮 / 비 오는 날 감성]
- 가구/소품/냉털 요소: [예: 작은 밥상, 전골냄비, 소주잔, 창문, 화분, 책상, 조명]`;
const ROOM_FEAT=[['concept','방 컨셉/공간','아늑한 자취방'],['wall','벽지/바닥/색감','흰색 벽지와 체크 바닥'],['mood','조명/분위기','포근한 저녁 스탠드 조명'],['items','가구/소품/냉털 요소','작은 밥상, 전골냄비, 창문, 화분']];
function roomPromptFilled(){let t=ROOM_PROMPT;for(const [k,label] of ROOM_FEAT){const el=document.getElementById('rf-'+k);const v=el?el.value.replace(/\s+/g,' ').trim().slice(0,80):'';
  if(v)t=t.replace(new RegExp('^- '+label.replace(/[/]/g,'\\/')+': \\[예:[^\\]]*\\]','m'),'- '+label+': '+v)}return t}
pSub='home';let mhSel='',mhEdit='',mhKind='photo',mhImg='',moodDraft=null;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){return null}};
const lsJ=(k,d)=>{try{return JSON.parse(ls(k)||'null')??d}catch(e){return d}};
const myKey=()=>PARTY.id?me_():'me';
const roomTag=u=>'rm:'+String(u||'me').replace(/[^A-Za-z0-9_-]/g,'').slice(0,7);
const roomKey=()=>PARTY.id?PARTY.id+':'+mhSel:'me';
const okRoom=v=>typeof v==='string'&&v.length<200000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
function roomSrcFor(u){const v=PARTY.id?(PARTY.rooms||{})[u]:ls('fridge-chef-room');return okRoom(v)?v:ROOM_DEFAULT}
const roomSrc=()=>roomSrcFor(myKey());
function people_(){return PARTY.id?Object.entries(PARTY.names||{}).map(([u,n])=>({u,n:String(n).slice(0,10),a:avaOf(u)})):[{u:'me',n:NICK||'나',a:MYAVA}]}
const owner_=()=>people_().find(p=>p.u===mhSel);
const isMine=()=>mhSel===myKey();
function pget(field,u,local){if(PARTY.id){const m=PARTY[field]||{};return m[u]}return lsJ(local,null)}
function todayOf(u){const t=pget('today',u,'fridge-chef-today')||{};return {m:MOODS.includes(t.m)?t.m:'',t:String(t.t||'').slice(0,30)}}
const bubbleOf=u=>String(PARTY.id?((PARTY.bubble||{})[u]||''):(ls('fridge-chef-bubble')||'')).slice(0,24);
const introOf=()=>String((PARTY.id?PARTY.intro:ls('fridge-chef-intro'))||'').slice(0,60);
async function partySet(pairs,okMsg){try{const be=await backend();await be.setFields(PARTY.id,pairs);playSfx('success');okMsg&&toast(okMsg);return true}catch(e){playSfx('error');toast('저장하지 못했어요. 인터넷 연결을 확인해 주세요');return false}}
const WDK=['일','월','화','수','목','금','토'],WDE=['SUN','MON','TUE','WED','THU','FRI','SAT'];
const cyDate=ts=>{const d=new Date(ts||Date.now());return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} ${WDK[d.getDay()]} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
const dayKey=ts=>ymd(new Date(ts||Date.now()));
let postDay='';
const dLabel=k=>{const d=new Date(k+'T00:00:00');const t=ymd(new Date());const diff=Math.round((d-new Date(t+'T00:00:00'))/864e5);return `${diff===0?'오늘':diff===1?'내일':WD[d.getDay()]} ${d.getMonth()+1}.${d.getDate()}`};

/* ── 화면 뼈대 ── */
(function(){const pg=$('#pgParty'),sub=$('#pSub');
  const body=document.createElement('div');body.className='mh-body';const main=document.createElement('div');main.className='mh-main';main.id='mhMain';pg.insertBefore(body,sub);body.appendChild(main);
  sub.className='mh-rail';sub.setAttribute('aria-orientation','vertical');
  sub.innerHTML=[['home','홈','tParty'],['plan','식단일정','cal'],['post','게시물','photo'],['guest','방명록','chat'],['set','설정','tChar']]
    .map(([k,n,ic])=>`<button type="button" role="tab" data-sub="${k}" aria-selected="${k==='home'}">${pxi(ic)}<span>${n}</span></button>`).join('')+'<em class="dot" id="chatDot2" hidden></em>';
  body.appendChild(sub);
  const mk=(id,html)=>{const d=document.createElement('div');d.className='pane';d.id=id;d.hidden=id!=='pHome';d.innerHTML=html;main.appendChild(d);return d};
  // 홈
  const home=mk('pHome',`<section class="mh-prof" id="mhProf" aria-label="프로필"></section><section class="mh-recent" id="mhRecent"></section>`);home.appendChild($('#townRows'));
  // 식단일정: 기존 식단표 + 약속·계획
  main.appendChild($('#pPlan'));$('#pPlan').insertAdjacentHTML('afterbegin',`<section class="mh-sch"><h3 class="t-title">약속 · 계획</h3>
    <form class="mh-schf" id="schForm"><select id="schDay" aria-label="날짜"></select><input type="text" maxlength="60" placeholder="예: 토 저녁 7시 냉털 파티" aria-label="약속이나 계획"><button type="submit" class="chat-send">등록</button></form>
    <ul class="mh-list" id="schList"></ul></section>`);
  // 게시물
  mk('pPost',`<form class="mh-postf" id="mhPostForm"><div class="mh-kind" role="group" aria-label="글 종류"><button type="button" class="chip" data-kind="photo" aria-pressed="true">사진 인증</button><button type="button" class="chip" data-kind="memo" aria-pressed="false">메모</button></div>
      <input type="file" id="mhPh" accept="image/*" hidden><button type="button" class="upl-pick" id="mhPhPick"><span class="pxi" data-px="camera"></span><span id="mhPhT">사진 고르기</span></button><div class="upl-prev" id="mhPhPrev" hidden></div>
      <div class="chat-in"><input type="text" id="mhPostTx" maxlength="200" placeholder="한마디 (예: 냉털 김치찌개 성공!)" aria-label="게시물 내용"><button type="submit" class="chat-send">올리기</button></div></form>
    <div class="mh-feed" id="mhFeed"></div>`);
  // 방명록
  mk('pGuest',`<p class="t-caption" id="gbRoom"></p><form class="chat-in" id="gbForm"><input type="text" id="gbName" maxlength="10" placeholder="이름" aria-label="작성자" class="gb-name"><input type="text" id="gbText" maxlength="60" placeholder="한 줄 방명록" aria-label="방명록"><button type="submit" class="chat-send">남기기</button></form><ul class="mh-gb" id="gbList"></ul>`);
  // 설정
  mk('pSet',`<section class="mh-setroom"><h3 class="t-title">파티룸 전환</h3><nav class="mh-rooms" id="mhRooms" aria-label="파티룸 전환"></nav></section>
    <section class="mh-deco"><h3 class="t-title">미니룸 꾸미기</h3><p class="t-caption" id="decoNote">원하는 특징만 적고 복사해서 ChatGPT에 붙여넣으면, 싸이월드 미니룸 스타일은 그대로 지킨 배경을 만들어 줘요.</p>
      <div class="mh-roomprev"><img id="roomPrev" alt="지금 방 배경"></div>
      <div class="mh-feat">${ROOM_FEAT.map(([k,l,ex])=>`<label><span class="t-caption">${l}</span><input type="text" id="rf-${k}" maxlength="80" placeholder="예: ${ex}"></label>`).join('')}</div>
      <div class="row"><button type="button" class="btn btn--primary" id="roomCopy">특징 넣어 프롬프트 복사</button><a class="btn" id="roomGpt" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT 열기 ↗</a></div>
      <details class="mh-prompt"><summary class="t-caption">복사될 프롬프트 보기</summary><pre class="prompt" id="roomPrompt"></pre></details>
      <input type="file" id="roomFile" accept="image/*" hidden>
      <div class="row"><button type="button" class="btn" id="roomPick">방 이미지 올리기</button><button type="button" class="btn--text" id="roomReset">기본 흰 방으로</button></div></section>`);
  // 채팅·옛 사진 피드는 탭에서 빼고 숨겨 둬요(코드 보존)
  ['#pPhoto','#pChat'].forEach(q=>{const e=$(q);if(e){e.hidden=true;e.classList.add('mh-retired');main.appendChild(e)}});
  $('#roomPrompt').textContent=ROOM_PROMPT;$('#pSet .mh-feat').addEventListener('input',()=>{$('#roomPrompt').textContent=roomPromptFilled()})})();

/* ── 홈: 미니룸(방 주인 1명 + 말풍선) ── */
renderTown=function(){const me=myKey();const P=people_();if(!P.some(p=>p.u===mhSel))mhSel=me;const o=owner_();
  const bub=o?bubbleOf(o.u):'';
  const slot=o?`<button type="button" class="slot on" data-pview="${esc(o.u)}" aria-label="${esc(o.n)}">${AVATAR.svg(o.a,96,o.n)}<span class="name">${esc(o.n)}</span>${bub?`<span class="mr-bub">${esc(bub)}</span>`:''}</button>`:'';
  const fr=gbList().slice().sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,2);
  $('#townRows').innerHTML=`<p class="mh-rt"><b>Mini Room</b><span class="t-caption">${o&&o.u!==me?esc(o.n)+'네 방':'내 파티룸'}</span>${P.length>1?'<button type="button" class="btn--text mh-go-set" data-gosub="set">다른 방 구경</button>':''}</p>
    <div class="mroom"><img class="mroom-bg" src="${roomSrcFor(mhSel)}" alt="" aria-hidden="true">${slot}</div>
    <p class="mr-foot t-caption">${isMine()?'<button type="button" class="btn--text" data-mhedit="bubble">• 말풍선 달기</button><button type="button" class="btn--text" data-gosub="set">• 방 꾸미기</button>':'<span>• 구경 중</span>'}<span class="mr-cnt">파티룸 ${P.length}</span></p>
    <section class="mh-ilchon"><p class="mh-sh"><b>일촌평</b><button type="button" class="btn--text" data-gosub="guest">더보기</button></p>${fr.length?`<ul>${fr.map(g=>`<li><span class="mh-tx">${esc(g.text)}</span><span class="t-caption">(${esc(String(g.name||'').slice(0,8))})</span></li>`).join('')}</ul>`:'<p class="t-caption">아직 일촌평이 없어요.</p>'}</section>`;
  renderProfile();renderRecent();renderRooms();const rp=$('#roomPrev');if(rp)rp.src=roomSrcFor(mhSel)};
$('#townRows').addEventListener('click',e=>{const g=e.target.closest('[data-gosub]');if(g){e.stopPropagation();setSub(g.dataset.gosub);return}
  if(e.target.closest('[data-pview]')){e.stopPropagation();if(isMine()){mhEdit='bubble';renderProfile();const i=$('#mhProf .mh-edit input');i&&i.focus()}}},true);

/* ── 홈: 프로필 ── */
function renderProfile(){const box=$('#mhProf');if(!box)return;const o=owner_();if(!o)return;const mine=isMine(),t=todayOf(o.u),intro=introOf(),bub=bubbleOf(o.u);
  box.innerHTML=`<div class="mh-ava">${AVATAR.svg(o.a,96,o.n)}</div>
    <div class="mh-info">
      <p class="mh-today"><span class="t-caption">TODAY is..</span><b class="mh-mood${t.m?'':' is-empty'}">${t.m||'기분 미정'}</b></p>
      <p class="mh-name t-title">${esc(o.n)}${mine&&o.n!=='나'?' <span class="t-caption">(나)</span>':''}</p>
      <p class="mh-say">${t.t?`“${esc(t.t)}”`:`<span class="t-caption">${mine?'오늘의 한마디를 남겨 보세요':'아직 한마디가 없어요'}</span>`}</p>
      ${intro?`<p class="mh-intro t-caption">${esc(intro)}</p>`:''}
      ${mine?`<div class="mh-acts"><button type="button" class="btn--text" data-mhedit="today">기분·한마디</button><button type="button" class="btn--text" data-mhedit="bubble">말풍선${bub?' 수정':' 추가'}</button><button type="button" class="btn--text" data-mhedit="intro">소개글</button></div>`:''}
    </div>
    ${mhEdit==='today'&&mine?`<form class="mh-edit" data-mhform="today"><div class="mh-moods">${MOODS.map(m=>`<button type="button" class="chip" data-mood="${m}" aria-pressed="${t.m===m}">${m}</button>`).join('')}</div>
      <div class="chat-in"><input type="text" maxlength="30" value="${esc(t.t)}" placeholder="오늘의 한마디 (30자)" aria-label="오늘의 한마디"><button type="submit" class="chat-send">저장</button></div></form>`:''}
    ${mhEdit==='bubble'&&mine?`<form class="mh-edit" data-mhform="bubble"><div class="chat-in"><input type="text" maxlength="24" value="${esc(bub)}" placeholder="미니룸 말풍선 (24자, 비우면 삭제)" aria-label="말풍선"><button type="submit" class="chat-send">저장</button></div></form>`:''}
    ${mhEdit==='intro'&&mine?`<form class="mh-edit" data-mhform="intro"><div class="chat-in"><input type="text" maxlength="60" value="${esc(intro)}" placeholder="미니홈피 소개글 (60자)" aria-label="소개글"><button type="submit" class="chat-send">저장</button></div></form>`:''}`}
$('#pHome').addEventListener('click',e=>{const ed=e.target.closest('[data-mhedit]');if(ed){mhEdit=mhEdit===ed.dataset.mhedit?'':ed.dataset.mhedit;moodDraft=null;renderProfile();const i=$('#mhProf .mh-edit input[type=text]');i&&i.focus();playSfx('tap');return}
  const m=e.target.closest('[data-mood]');if(m){moodDraft=m.getAttribute('aria-pressed')==='true'?'':m.dataset.mood;$('#mhProf').querySelectorAll('[data-mood]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mood===moodDraft));return}
  const g=e.target.closest('#mhRecent [data-gosub]');if(g){setSub(g.dataset.gosub);playSfx('tap')}});
$('#pHome').addEventListener('submit',async e=>{const f=e.target.closest('[data-mhform]');if(!f)return;e.preventDefault();const v=f.querySelector('input[type=text]').value.replace(/\s+/g,' ').trim();const me=myKey();
  const k=f.dataset.mhform;
  if(k==='today'){const cur=todayOf(me);const val={m:moodDraft===null?cur.m:moodDraft,t:v.slice(0,30)};if(PARTY.id){(PARTY.today=PARTY.today||{})[me]=val;await partySet([[['today',me],val]],'오늘의 기분을 바꿨어요')}else{ls('fridge-chef-today',JSON.stringify(val));playSfx('success');toast('오늘의 기분을 바꿨어요')}}
  else if(k==='bubble'){const val=v.slice(0,24);if(PARTY.id){(PARTY.bubble=PARTY.bubble||{})[me]=val;await partySet([[['bubble',me],val||undefined]],val?'말풍선을 달았어요':'말풍선을 뗐어요')}else{ls('fridge-chef-bubble',val||null);playSfx('success');toast(val?'말풍선을 달았어요':'말풍선을 뗐어요')}}
  else{const val=v.slice(0,60);if(PARTY.id){PARTY.intro=val;await partySet([[['intro'],val]],'소개글을 바꿨어요')}else{ls('fridge-chef-intro',val||null);playSfx('success');toast('소개글을 바꿨어요')}}
  mhEdit='';renderTown();const b=$('.mroom .mr-bub');b&&fxPop(b)});

/* ── 데이터 모으기 ── */
const localPosts=()=>lsJ('fridge-chef-posts',[]).filter(p=>p&&p.id);
const localNotes=()=>lsJ('fridge-chef-notes',[]).filter(p=>p&&p.id);
function roomPosts(){const tag=roomTag(mhSel);
  if(!PARTY.id)return localPosts();
  return POSTS.filter(p=>p.day===tag||((p.kind==='photo'&&!/^rm:/.test(p.day||''))&&p.uid===mhSel)||(p.day==='guestbook'&&p.uid===mhSel))}
function schedules(){if(!PARTY.id)return localNotes();return POSTS.filter(p=>p.kind==='note'&&/^\d{4}-\d{2}-\d{2}$/.test(p.day||''))}
const gbKey=()=>'fridge-chef-gb:'+roomKey();
const gbList=()=>lsJ(gbKey(),[]).filter(x=>x&&x.text);

/* ── 홈: 최근 글 ── */
function renderRecent(){const box=$('#mhRecent');if(!box)return;const L=[];const today=ymd(new Date());
  const RP=roomPosts(),GB=gbList(),SC=schedules().filter(n=>n.day>=today);
  for(const p of RP)L.push({tab:'post',tag:p.kind==='photo'?'사진':'게시물',tx:p.text||'사진을 올렸어요',ts:p.ts});
  for(const g of GB)L.push({tab:'guest',tag:'방명록',tx:g.text,ts:g.ts});
  for(const n of SC)L.push({tab:'plan',tag:'일정',tx:`${dLabel(n.day)} ${n.text}`,ts:n.ts});
  L.sort((a,b)=>(b.ts||0)-(a.ts||0));const top=L.slice(0,4);
  const isNew=arr=>arr.some(x=>dayKey(x.ts)===today);
  const cnt=[['게시물','post',RP.filter(p=>p.kind!=='photo').length,RP.filter(p=>p.kind!=='photo')],['사진','post',RP.filter(p=>p.kind==='photo').length,RP.filter(p=>p.kind==='photo')],['방명록','guest',GB.length,GB],['일정','plan',SC.length,SC]];
  box.innerHTML=`<p class="mh-sh"><b>최근 게시물</b></p><div class="mh-rgrid">
    <ul class="mh-rec">${top.length?top.map(i=>`<li><button type="button" data-gosub="${i.tab}"><span class="mh-tag">${i.tag}</span><span class="mh-tx">${esc(String(i.tx||'').slice(0,40))}</span></button></li>`).join(''):'<li class="t-caption">아직 글이 없어요.</li>'}</ul>
    <dl class="mh-cnt">${cnt.map(([n,t,c,arr])=>`<div data-gosub="${t}" role="button" tabindex="0"><dt>${n}</dt><dd>${c}${isNew(arr)?'<i class="mh-new">N</i>':''}</dd></div>`).join('')}</dl></div>`}
$('#mhRecent').addEventListener('keydown',e=>{if(e.key==='Enter'){const g=e.target.closest('[data-gosub]');if(g)setSub(g.dataset.gosub)}});

/* ── 식단일정: 약속·계획 ── */
function renderSchedule(){const sel=$('#schDay');if(!sel)return;const keep=sel.value;sel.innerHTML=days7().map(d=>`<option value="${ymd(d)}">${dLabel(ymd(d))}</option>`).join('');if(keep)sel.value=keep;
  const today=ymd(new Date()),me=myKey();const L=schedules().filter(n=>n.day>=today).sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:(a.ts||0)-(b.ts||0));
  let last='';$('#schList').innerHTML=L.length?L.map(n=>{const h=n.day!==last?`<li class="mh-dh t-caption">${dLabel(n.day)}</li>`:'';last=n.day;
    return h+`<li class="mh-it"><span class="mh-tx">${esc(n.text)}</span><span class="t-caption">${esc(String(n.name||'').slice(0,8))}</span>${(!PARTY.id||n.uid===me)?`<button type="button" class="btn--text" data-schdel="${esc(n.id)}" aria-label="삭제">삭제</button>`:''}</li>`}).join('')
    :'<li class="t-caption">이번 주 약속·계획이 없어요. 위에서 등록해 보세요.</li>'}
$('#schForm').addEventListener('submit',async e=>{e.preventDefault();const i=e.target.querySelector('input');const t=i.value.replace(/\s+/g,' ').trim().slice(0,60);const day=$('#schDay').value;if(!t){fxShake(i);return}i.value='';
  if(PARTY.id){try{const be=await backend();await be.addPost(PARTY.id,{kind:'note',day,text:t});playSfx('success');toast('일정을 등록했어요')}catch(x){i.value=t;playSfx('error');toast('등록하지 못했어요')}}
  else{const L=localNotes();L.push({id:Date.now().toString(36),uid:'me',name:NICK||'나',day,text:t,ts:Date.now()});ls('fridge-chef-notes',JSON.stringify(L.slice(-100)));playSfx('success');toast('일정을 등록했어요');renderSchedule();renderRecent()}});
$('#schList').addEventListener('click',async e=>{const b=e.target.closest('[data-schdel]');if(!b)return;const id=b.dataset.schdel;
  if(PARTY.id){try{const be=await backend();await be.delPost(PARTY.id,id)}catch(x){toast('지우지 못했어요')}}else{ls('fridge-chef-notes',JSON.stringify(localNotes().filter(x=>x.id!==id)));renderSchedule();renderRecent()}playSfx('reject')});

/* ── 게시물: 지금 보는 방 기준 ── */
function renderPosts(){const o=owner_();const me=myKey();const all=roomPosts().slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
  $('#mhPostForm').querySelector('.chat-in input').placeholder=isMine()?'한마디 (예: 냉털 김치찌개 성공!)':`${o?o.n:''}네 방에 글 남기기`;
  $('#mhPhPick').hidden=mhKind!=='photo';$('#mhPhPrev').hidden=mhKind!=='photo'||!mhImg;
  const now=new Date(),y=now.getFullYear(),m=now.getMonth(),last=new Date(y,m+1,0).getDate(),tk=ymd(now);const has=new Set(all.map(p=>dayKey(p.ts)));
  const sel=postDay||tk;const sd=new Date(sel+'T00:00:00');
  const L=postDay?all.filter(p=>dayKey(p.ts)===postDay):all;
  $('#mhFeed').innerHTML=`<div class="cy-cal"><div class="cy-d"><b>${String(sd.getMonth()+1).padStart(2,'0')}.${String(sd.getDate()).padStart(2,'0')}</b><span>${WDE[sd.getDay()]}</span></div>
      <div class="cy-days"><p class="t-caption">${y}.${String(m+1).padStart(2,'0')}</p><div>${Array.from({length:last},(_,i)=>{const k=`${y}-${String(m+1).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`;
        return `<button type="button" data-pday="${k}" class="${k===tk?'is-today ':''}${has.has(k)?'has ':''}" aria-pressed="${postDay===k}">${i+1}</button>`}).join('')}</div></div></div>
    <p class="t-caption cy-note">${postDay?`${dLabel(postDay)} 게시물 ${L.length}개 · <button type="button" class="btn--text" data-pday="">전체 보기</button>`:`${o&&!isMine()?esc(o.n)+'네 방 ':''}게시물 ${all.length}개`}</p>
    ${L.length?L.map((p,i)=>`<article class="cy-post">
      <p class="cy-when">${cyDate(p.ts)}</p>
      ${safeImg(p.img)?`<img class="post-img" src="${p.img}" alt="${esc(p.text||'인증 사진')}" loading="lazy">`:''}${p.text?`<p class="cy-body">${esc(p.text)}</p>`:''}
      <p class="cy-meta t-caption">작성자 : ${esc(String(p.name||'').slice(0,12))} · ${p.kind==='photo'?'사진 인증':'메모'}</p>
      <p class="cy-foot"><span>No.${all.length-all.indexOf(p)}</span>${(!PARTY.id||p.uid===me)?`<button type="button" class="btn--text" data-pdel="${esc(p.id)}">삭제</button>`:''}</p></article>`).join('')
    :`<p class="t-caption cy-empty">${postDay?'이 날은 게시물이 없어요.':'아직 게시물이 없어요.'}</p>`}`}
$('#mhFeed').addEventListener('click',e=>{const d=e.target.closest('[data-pday]');if(!d)return;postDay=d.dataset.pday&&postDay!==d.dataset.pday?d.dataset.pday:'';playSfx('select');renderPosts()});
$('#mhPostForm').addEventListener('click',e=>{const k=e.target.closest('[data-kind]');if(!k)return;mhKind=k.dataset.kind;$('#mhPostForm').querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b===k));renderPosts()});
$('#mhPhPick').onclick=()=>$('#mhPh').click();
$('#mhPh').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  try{mhImg=await smallPhoto(f);$('#mhPhPrev').hidden=false;$('#mhPhPrev').innerHTML=`<img src="${mhImg}" alt="올릴 사진 미리보기">`;$('#mhPhT').textContent='다른 사진 고르기';fxPop($('#mhPhPrev'))}catch(x){toast('사진을 읽지 못했어요')}});
$('#mhPostForm').addEventListener('submit',async e=>{e.preventDefault();const i=$('#mhPostTx');const t=i.value.trim().slice(0,200);
  if(mhKind==='photo'&&!mhImg){fxShake($('#mhPhPick'));toast('사진을 먼저 골라 주세요');return}if(mhKind==='memo'&&!t){fxShake(i);return}
  const post={kind:mhKind==='photo'?'photo':'note',day:roomTag(mhSel),text:t,img:mhKind==='photo'?mhImg:''};const b=e.submitter||$('#mhPostForm .chat-send');btnLoading(b,true);
  try{if(PARTY.id){const be=await backend();await be.addPost(PARTY.id,post)}
    else{const L=localPosts();L.unshift({...post,id:Date.now().toString(36),uid:'me',name:NICK||'나',ts:Date.now()});let keep=L.slice(0,30);let s=JSON.stringify(keep);while(s.length>3500000&&keep.length>1){keep=keep.slice(0,-1);s=JSON.stringify(keep)}ls('fridge-chef-posts',s)}
    i.value='';mhImg='';$('#mhPhPrev').hidden=true;$('#mhPhPrev').innerHTML='';$('#mhPhT').textContent='사진 고르기';playSfx('success');toast('게시물을 올렸어요');renderPosts();renderRecent()}
  catch(x){playSfx('error');toast('올리지 못했어요')}finally{btnLoading(b,false)}});
$('#mhFeed').addEventListener('click',async e=>{const d=e.target.closest('[data-pdel]');if(!d)return;if(d.dataset.arm!=='1'){d.dataset.arm='1';d.textContent='지울까요?';setTimeout(()=>{if(d.isConnected){d.dataset.arm='';d.textContent='삭제'}},3000);return}
  if(PARTY.id){try{const be=await backend();await be.delPost(PARTY.id,d.dataset.pdel)}catch(x){toast('지우지 못했어요')}}else{ls('fridge-chef-posts',JSON.stringify(localPosts().filter(x=>x.id!==d.dataset.pdel)));renderPosts();renderRecent()}playSfx('reject')});

/* ── 방명록: 지금 보는 방ID별로 이 폰에 저장 ── */
function renderGuest(){const o=owner_();$('#gbRoom').textContent=`${o&&!isMine()?o.n+'네 방':'내 파티룸'} 방명록 · 이 폰에 저장돼요`;
  if(!$('#gbName').value)$('#gbName').value=NICK||'';
  const L=gbList().slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
  $('#gbList').innerHTML=L.length?L.map((g,i)=>`<li class="gb"><p class="gb-h"><span>No.${L.length-i}</span><b>${esc(String(g.name||'익명').slice(0,10))}</b><span class="t-caption">(${cyDate(g.ts)})</span><button type="button" class="btn--text" data-gbdel="${esc(g.id)}" aria-label="방명록 지우기">삭제</button></p><p class="gb-t">${esc(g.text)}</p></li>`).join('')
    :'<li class="t-caption">첫 방명록을 남겨 주세요!</li>'}
$('#gbForm').addEventListener('submit',e=>{e.preventDefault();const i=$('#gbText');const t=i.value.replace(/\s+/g,' ').trim().slice(0,60);if(!t){fxShake(i);playSfx('error');return}
  const name=($('#gbName').value.trim()||NICK||'익명').slice(0,10);const L=gbList();L.unshift({id:Date.now().toString(36),name,text:t,ts:Date.now()});ls(gbKey(),JSON.stringify(L.slice(0,100)));
  i.value='';playSfx('success');renderGuest();renderRecent();const f=$('#gbList .gb');f&&fxPop(f)});
$('#gbList').addEventListener('click',e=>{const b=e.target.closest('[data-gbdel]');if(!b)return;ls(gbKey(),JSON.stringify(gbList().filter(x=>x.id!==b.dataset.gbdel)));playSfx('reject');renderGuest();renderRecent()});

/* ── 설정: 파티룸 전환 · 미니룸 꾸미기 ── */
function renderRooms(){const bar=$('#mhRooms');if(!bar)return;const me=myKey();const P=people_();
  bar.innerHTML=P.map(p=>`<button type="button" class="chip" data-mhsel="${esc(p.u)}" aria-pressed="${p.u===mhSel}">${p.u===me?'내 파티룸':esc(p.n)+'네 방'}</button>`).join('')+(P.length<2?'<span class="t-caption">파티원을 초대하면 서로의 방을 구경할 수 있어요.</span>':'');
  const mine=isMine();['#roomPick','#roomReset'].forEach(q=>{const b=$(q);if(b)b.disabled=!mine});const n=$('#decoNote');if(n)n.textContent=mine?'원하는 특징만 적고 복사해서 ChatGPT에 붙여넣으면, 싸이월드 미니룸 스타일은 그대로 지킨 배경을 만들어 줘요. 받은 이미지를 올리면 이 방 배경이 바로 바뀌어요.':'다른 사람 방은 구경만 할 수 있어요. 꾸미려면 「내 파티룸」으로 바꿔 주세요.'}
$('#mhRooms').addEventListener('click',e=>{const b=e.target.closest('[data-mhsel]');if(!b)return;mhSel=b.dataset.mhsel;mhEdit='';playSfx('select');
  if(PARTY.id){pview=mhSel;renderParty()}else renderTown();const o=owner_();toast(`${o&&!isMine()?o.n+'네 방':'내 파티룸'}으로 왔어요`)});
function roomShrink(file){return new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=no;fr.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{
  for(const [W,type,q] of [[480,'image/png'],[480,'image/jpeg',.86],[360,'image/jpeg',.82],[320,'image/jpeg',.72]]){const k=Math.min(1,W/im.width);const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
    const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,c.width,c.height);const d=c.toDataURL(type,q);if(d.length<150000)return ok(d)}no(new Error('big'))};im.src=fr.result};fr.readAsDataURL(file)})}
$('#roomPick').onclick=()=>{if(isMine())$('#roomFile').click()};
$('#roomFile').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f||!isMine())return;const b=$('#roomPick');btnLoading(b,true);
  try{const d=await roomShrink(f);if(PARTY.id){(PARTY.rooms=PARTY.rooms||{})[me_()]=d;await partySet([[['rooms',me_()],d]],'방 배경을 바꿨어요')}else{ls('fridge-chef-room',d);playSfx('success');toast('방 배경을 바꿨어요')}renderTown()}
  catch(x){fxShake(b);toast('이미지를 읽지 못했어요. 다른 PNG로 해 보세요')}finally{btnLoading(b,false)}});
$('#roomReset').onclick=async()=>{if(!isMine())return;if(PARTY.id){if(PARTY.rooms)delete PARTY.rooms[me_()];await partySet([[['rooms',me_()],undefined]],'기본 흰 방으로 돌아갔어요')}else{ls('fridge-chef-room',null);playSfx('reject');toast('기본 흰 방으로 돌아갔어요')}renderTown()};
$('#roomCopy').onclick=async()=>{const t=roomPromptFilled();$('#roomPrompt').textContent=t;const ok=await copyText(t);if(ok){playSfx('copy');toast('특징을 넣은 미니룸 프롬프트를 복사했어요')}else{fxShake($('#roomCopy'));toast('복사가 막혀 있어요. 프롬프트 보기에서 길게 눌러 복사해 주세요')}};
$('#roomGpt').addEventListener('click',()=>{copyText(roomPromptFilled());playSfx('copy');toast('프롬프트를 복사했어요. ChatGPT에 붙여넣어 주세요')});

/* ── 패널 전환 ── */
const PANES={home:'#pHome',plan:'#pPlan',post:'#pPost',guest:'#pGuest',set:'#pSet'};
setSub=function(k){if(!PANES[k])k='home';pSub=k;document.querySelectorAll('#pSub [data-sub]').forEach(b=>b.setAttribute('aria-selected',b.dataset.sub===k));
  for(const [n,q] of Object.entries(PANES)){const el=$(q);if(el)el.hidden=n!==k}['#pPhoto','#pChat'].forEach(q=>{const el=$(q);if(el)el.hidden=true});
  if(k==='home')renderTown();if(k==='plan'){render();renderSchedule()}if(k==='post')renderPosts();if(k==='guest')renderGuest();if(k==='set')renderRooms();
  const t=document.querySelector(`#pSub [data-sub="${k}"]`);t&&fxPop(t);const m=$('#mhMain');m&&fxPop(m)};
// 글이 새로 들어오면(파티 실시간) 지금 패널도 갱신
const _rdtM=renderDayTalk;renderDayTalk=function(){_rdtM.apply(this,arguments);try{renderRecent();if(pSub==='plan')renderSchedule();if(pSub==='post')renderPosts()}catch(e){}};
