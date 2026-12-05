/* 냉털 셰프 — 파티 미니홈피 (5패널)
   ┌ 홈      : 지금 보는 방 주인의 아바타 · TODAY 한마디 · 상태 · 말풍선 / 최근 글 / 미니룸(아바타 1명 + 말풍선)
   ├ 식단일정 : 주간 식단표 + 약속·계획(날짜별 등록·삭제)
   ├ 게시물   : 사진 인증 · 메모 — 지금 보는 방 기준으로 따로
   ├ 방명록   : 지금 보는 방의 한 줄 방명록 (이 폰 localStorage, 방ID별)
   └ 설정     : 함께 쓰기(초대·나가기) · 미니룸 꾸미기(ChatGPT 프롬프트 복사 · 배경 올리기 · 기본 흰 방)
   파티룸은 파티원 모두가 함께 쓰는 방 하나(파티 문서 room). 누구든 꾸미면 모두에게 같이 바뀌어요.
   홈 프로필은 항상 '나', 미니룸에는 파티원 캐릭터가 한 명씩 서요. */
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
const roomKey=()=>PARTY.id||'me';
const okRoom=v=>typeof v==='string'&&v.length<200000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
function roomSrc(){if(VISIT)return VROOM&&okRoom(VROOM.bg)?VROOM.bg:ROOM_DEFAULT;const v=PARTY.id?PARTY.room:ls('fridge-chef-room');return okRoom(v)?v:ROOM_DEFAULT}
const roomSrcFor=()=>roomSrc();
/* ── 파티룸 구경 · 접속코드 · 친구 ──
   내 파티룸은 내 접속코드(NAENG-XXXX)로 Firebase rooms/{코드} 에 올려 둬요(캐릭터·말풍선·TODAY·소개·방 배경·최근 글).
   친구가 그 코드를 입력하면 친구 폰에서도 내 방이 보이고, 방명록(rooms/{코드}/guest)에 글을 남길 수 있어요.
   친구 목록: localStorage 'fridge-chef-friends' = [{code,name}] · VISIT = 구경 중인 코드('' = 내 파티룸) */
let VISIT='',VROOM=null,VGUEST=[],MYGUEST=null,unVisit=null,unVisitG=null,unMyG=null,roomBusy=false;
const CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const normCode=v=>String(v||'').toUpperCase().replace(/\s+/g,'-').replace(/[^A-Z0-9-]/g,'').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,16);
const newCode=()=>'NAENG-'+Array.from({length:4},()=>CODE_CH[Math.floor(Math.random()*CODE_CH.length)]).join('');
function myCode(){let c=ls('fridge-chef-mycode');if(!c||!/^[A-Z0-9-]{3,16}$/.test(c)){c=newCode();ls('fridge-chef-mycode',c)}return c}
const friends=()=>lsJ('fridge-chef-friends',[]).filter(f=>f&&f.code);
const isFriend=c=>friends().some(f=>f.code===c);
function friendAdd(code,name){const L=friends().filter(f=>f.code!==code);L.push({code,name:String(name||code).slice(0,14)});ls('fridge-chef-friends',JSON.stringify(L.slice(-30)))}
function friendDel(code){ls('fridge-chef-friends',JSON.stringify(friends().filter(f=>f.code!==code)))}
async function roomBE(){try{const be=await backend();return be&&be.roomGet?be:null}catch(e){return null}}
const visitRoom=()=>VISIT&&VROOM?VROOM:null;
const visitKey=i=>'v:'+i;
const okAva=v=>typeof v==='string'&&v.length<130000&&/^data:image\/(png|jpeg|webp);base64,/.test(v);
function people_(){const V=visitRoom();if(V)return [{u:visitKey(0),n:String(V.nick||'방 주인').slice(0,10),a:okAva(V.ava)?{img:V.ava}:{}}];
return PARTY.id?Object.entries(PARTY.names||{}).map(([u,n])=>({u,n:String(n).slice(0,10),a:avaOf(u)})):[{u:'me',n:NICK||'나',a:MYAVA}]}
const owner_=()=>people_().find(p=>p.u===mhSel);
const isMine=()=>!VISIT&&mhSel===myKey();
function pget(field,u,local){if(PARTY.id){const m=PARTY[field]||{};return m[u]}return lsJ(local,null)}
function todayOf(u){const V=visitRoom();if(V){const t=(V.today&&typeof V.today==='object')?V.today:{};return {m:MOODS.includes(t.m)?t.m:'',t:String(t.t||'').slice(0,30)}}
const t=pget('today',u,'fridge-chef-today')||{};return {m:MOODS.includes(t.m)?t.m:'',t:String(t.t||'').slice(0,30)}}
const bubbleOf=u=>{const V=visitRoom();if(V)return String(V.bubble||'').slice(0,24);return bubbleOf0(u)};
const bubbleOf0=u=>String(PARTY.id?((PARTY.bubble||{})[u]||''):(ls('fridge-chef-bubble')||'')).slice(0,24);
const introOf=()=>VISIT?String((VROOM||{}).intro||'').slice(0,60):String((PARTY.id?PARTY.intro:ls('fridge-chef-intro'))||'').slice(0,60);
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
  sub.innerHTML=[['home','홈','tParty'],['plan','식단일정','cal'],['post','게시물','photo'],['wish','위시','heart'],['guest','방명록','chat'],['set','설정','tChar']]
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
  // 위시리스트
  mk('pWish',`<section class="mh-wish"><p class="t-caption">먹고 싶은 음식을 담아 두면 파티원끼리 함께 보고, 지금 냉장고 재료로 얼마나 되는지 알려줘요.</p>
      <form class="chat-in" id="wishForm"><input type="text" maxlength="30" placeholder="먹고 싶은 음식 (예: 김치찌개, 마라탕)" aria-label="먹고 싶은 음식"><button type="submit" class="chat-send">담기</button></form>
      <div class="wish-quick" id="wishQuick"></div><div id="wishTop"></div><div class="wish-groups" id="wishList"></div></section>`);
  // 방명록
  mk('pGuest',`<p class="t-caption" id="gbRoom"></p><form class="chat-in" id="gbForm"><input type="text" id="gbName" maxlength="10" placeholder="이름" aria-label="작성자" class="gb-name"><input type="text" id="gbText" maxlength="60" placeholder="한 줄 방명록" aria-label="방명록"><button type="submit" class="chat-send">남기기</button></form><ul class="mh-gb" id="gbList"></ul>`);
  // 설정
  mk('pSet',`<section class="mh-setroom" id="mhPartyBox"><h3 class="t-title">함께 쓰기</h3></section>
    <section class="mh-deco"><h3 class="t-title">미니룸 꾸미기</h3><p class="t-caption" id="decoNote">원하는 특징만 적고 복사해서 ChatGPT에 붙여넣으면, 싸이월드 미니룸 스타일은 그대로 지킨 배경을 만들어 줘요.</p>
      <div class="mh-roomprev"><img id="roomPrev" alt="지금 방 배경"></div>
      <div class="mh-feat">${ROOM_FEAT.map(([k,l,ex])=>`<label><span class="t-caption">${l}</span><input type="text" id="rf-${k}" maxlength="80" placeholder="예: ${ex}"></label>`).join('')}</div>
      <div class="row"><button type="button" class="btn btn--primary" id="roomCopy">특징 넣어 프롬프트 복사</button><a class="btn" id="roomGpt" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT 열기 ↗</a></div>
      <details class="mh-prompt"><summary class="t-caption">복사될 프롬프트 보기</summary><pre class="prompt" id="roomPrompt"></pre></details>
      <input type="file" id="roomFile" accept="image/*" hidden>
      <div class="row"><button type="button" class="btn" id="roomPick">방 이미지 올리기</button><button type="button" class="btn--text" id="roomReset">기본 흰 방으로</button></div></section>`);
  // 채팅·옛 사진 피드는 탭에서 빼고 숨겨 둬요(코드 보존)
  ['#pPhoto','#pChat'].forEach(q=>{const e=$(q);if(e){e.hidden=true;e.classList.add('mh-retired');main.appendChild(e)}});
  $('#mhPartyBox').appendChild($('#party'));pview='';$('#roomPrompt').textContent=ROOM_PROMPT;$('#pSet .mh-feat').addEventListener('input',()=>{$('#roomPrompt').textContent=roomPromptFilled()})})();

/* ── 홈: 미니룸(방 주인 1명 + 말풍선) ── */
renderTown=function(){const me=VISIT?visitKey(0):myKey();const P=people_();mhSel=me;pview='';const n=P.length;const V=visitRoom();
  const gap=n<=1?0:Math.min(18,64/(n-1));
  const slots=P.map((p,i)=>{const x=50+(i-(n-1)/2)*gap+(n===1?9:0);const y=30+((i%2)?6:0);const bub=bubbleOf(p.u);
    return `<button type="button" class="slot${p.u===me?' on':''}" data-pview="${esc(p.u)}" style="--x:${x.toFixed(1)}%;--y:${y}%;z-index:${20+(i%2?0:1)}" aria-label="${esc(p.n)}${p.u===me?' (나) 말풍선 바꾸기':''}">${AVATAR.svg(p.a,96,p.n)}<span class="name">${esc(p.n)}</span>${bub?`<span class="mr-bub">${esc(bub)}</span>`:''}</button>`}).join('');
  const fr=gbList().slice().sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,2);
  $('#townRows').innerHTML=`<p class="mh-rt"><b>Mini Room</b><span class="t-caption">${V?esc(V.name||V.nick+'네 파티룸'):(PARTY.id?'우리 파티룸 · '+n+'명':'내 파티룸')}</span></p>
    <div class="mroom${n>1?' is-multi':''}"><img class="mroom-bg" src="${roomSrc()}" alt="" aria-hidden="true">${slots}</div>
    <p class="mr-foot t-caption">${V?'<button type="button" class="btn--text" data-visit="">• 내 파티룸으로</button><button type="button" class="btn--text" data-gosub="guest">• 방명록 남기기</button>':'<button type="button" class="btn--text" data-mhedit="bubble">• 말풍선 달기</button><button type="button" class="btn--text" data-gosub="set">• 방 꾸미기</button>'}<span class="mr-cnt">${V?'코드 '+esc(VISIT):(PARTY.id?'파티원 '+n+'명':'혼자 쓰는 중')}</span></p>
    <section class="mh-ilchon"><p class="mh-sh"><b>일촌평</b><button type="button" class="btn--text" data-gosub="guest">더보기</button></p>${fr.length?`<ul>${fr.map(g=>`<li><span class="mh-tx">${esc(g.text)}</span><span class="t-caption">(${esc(String(g.name||'').slice(0,8))})</span></li>`).join('')}</ul>`:'<p class="t-caption">아직 일촌평이 없어요.</p>'}</section>`;
  renderProfile();renderRecent();renderVisitBar();const rp=$('#roomPrev');if(rp)rp.src=roomSrc()};
$('#townRows').addEventListener('click',e=>{const g=e.target.closest('[data-gosub]');if(g){e.stopPropagation();setSub(g.dataset.gosub);return}
  if(e.target.closest('[data-pview]')){e.stopPropagation();if(!VISIT&&e.target.closest('[data-pview]').dataset.pview===myKey()){mhEdit='bubble';renderProfile();const i=$('#mhProf .mh-edit input');i&&i.focus()}}},true);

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
function roomPosts(){if(VISIT){const V=VROOM||{};return (Array.isArray(V.posts)?V.posts:[]).slice(0,10).map((p,i)=>({id:'s'+i,uid:'v',kind:p.kind==='photo'?'photo':'note',name:String(p.name||'').slice(0,12),text:String(p.text||'').slice(0,200),img:'',ts:+p.ts||Date.now()}))}
  if(!PARTY.id)return localPosts();
  return POSTS.filter(p=>/^rm:/.test(p.day||'')||(p.kind==='photo'&&!/^\d{4}-/.test(p.day||''))||p.day==='guestbook')}
function schedules(){if(!PARTY.id)return localNotes();return POSTS.filter(p=>p.kind==='note'&&/^\d{4}-\d{2}-\d{2}$/.test(p.day||''))}
const gbKey=()=>VISIT?'fridge-chef-gb:room:'+VISIT:'fridge-chef-gb:'+roomKey();
const gbServer=()=>VISIT?!!VROOM:Array.isArray(MYGUEST);
const gbList=()=>VISIT?(VROOM?VGUEST:lsJ(gbKey(),[])).filter(x=>x&&x.text):(Array.isArray(MYGUEST)?MYGUEST:lsJ(gbKey(),[]).filter(x=>x&&x.text));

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
function renderPosts(){const o=owner_();const me=myKey();$('#mhPostForm').hidden=!!VISIT;const all=roomPosts().slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
  
  $('#mhPhPick').hidden=mhKind!=='photo';$('#mhPhPrev').hidden=mhKind!=='photo'||!mhImg;
  const now=new Date(),y=now.getFullYear(),m=now.getMonth(),last=new Date(y,m+1,0).getDate(),tk=ymd(now);const has=new Set(all.map(p=>dayKey(p.ts)));
  const sel=postDay||tk;const sd=new Date(sel+'T00:00:00');
  const L=postDay?all.filter(p=>dayKey(p.ts)===postDay):all;
  $('#mhFeed').innerHTML=`<div class="cy-cal"><div class="cy-d"><b>${String(sd.getMonth()+1).padStart(2,'0')}.${String(sd.getDate()).padStart(2,'0')}</b><span>${WDE[sd.getDay()]}</span></div>
      <div class="cy-days"><p class="t-caption">${y}.${String(m+1).padStart(2,'0')}</p><div>${Array.from({length:last},(_,i)=>{const k=`${y}-${String(m+1).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`;
        return `<button type="button" data-pday="${k}" class="${k===tk?'is-today ':''}${has.has(k)?'has ':''}" aria-pressed="${postDay===k}">${i+1}</button>`}).join('')}</div></div></div>
    <p class="t-caption cy-note">${postDay?`${dLabel(postDay)} 게시물 ${L.length}개 · <button type="button" class="btn--text" data-pday="">전체 보기</button>`:`${PARTY.id?'우리 파티룸 ':''}게시물 ${all.length}개`}</p>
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
  const post={kind:mhKind==='photo'?'photo':'note',day:roomTag('party'),text:t,img:mhKind==='photo'?mhImg:''};const b=e.submitter||$('#mhPostForm .chat-send');btnLoading(b,true);
  try{if(PARTY.id){const be=await backend();await be.addPost(PARTY.id,post)}
    else{const L=localPosts();L.unshift({...post,id:Date.now().toString(36),uid:'me',name:NICK||'나',ts:Date.now()});let keep=L.slice(0,30);let s=JSON.stringify(keep);while(s.length>3500000&&keep.length>1){keep=keep.slice(0,-1);s=JSON.stringify(keep)}ls('fridge-chef-posts',s)}
    i.value='';mhImg='';$('#mhPhPrev').hidden=true;$('#mhPhPrev').innerHTML='';$('#mhPhT').textContent='사진 고르기';playSfx('success');toast('게시물을 올렸어요');renderPosts();renderRecent()}
  catch(x){playSfx('error');toast('올리지 못했어요')}finally{btnLoading(b,false)}});
$('#mhFeed').addEventListener('click',async e=>{const d=e.target.closest('[data-pdel]');if(!d)return;if(d.dataset.arm!=='1'){d.dataset.arm='1';d.textContent='지울까요?';setTimeout(()=>{if(d.isConnected){d.dataset.arm='';d.textContent='삭제'}},3000);return}
  if(PARTY.id){try{const be=await backend();await be.delPost(PARTY.id,d.dataset.pdel)}catch(x){toast('지우지 못했어요')}}else{ls('fridge-chef-posts',JSON.stringify(localPosts().filter(x=>x.id!==d.dataset.pdel)));renderPosts();renderRecent()}playSfx('reject')});

/* ── 방명록: 지금 보는 방ID별로 이 폰에 저장 ── */
function renderGuest(){const o=owner_();const V=visitRoom();$('#gbRoom').textContent=`${V?(V.name||'친구 파티룸')+' ('+VISIT+')':'내 파티룸 ('+myCode()+')'} 방명록${gbServer()?' · 친구들과 함께 봐요':' · 이 폰에 저장돼요'}`;
  if(!$('#gbName').value)$('#gbName').value=NICK||'';
  const L=gbList().slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
  $('#gbList').innerHTML=L.length?L.map((g,i)=>`<li class="gb"><p class="gb-h"><span>No.${L.length-i}</span><b>${esc(String(g.name||'익명').slice(0,10))}</b><span class="t-caption">(${cyDate(g.ts)})</span>${(!gbServer()||!g.uid||g.uid===myUid()||!VISIT)?`<button type="button" class="btn--text" data-gbdel="${esc(g.id)}" aria-label="방명록 지우기">삭제</button>`:''}</p><p class="gb-t">${esc(g.text)}</p></li>`).join('')
    :'<li class="t-caption">첫 방명록을 남겨 주세요!</li>'}
$('#gbForm').addEventListener('submit',async e=>{e.preventDefault();const i=$('#gbText');const t=i.value.replace(/\s+/g,' ').trim().slice(0,60);if(!t){fxShake(i);playSfx('error');return}
  const name=($('#gbName').value.trim()||NICK||'익명').slice(0,10);const code=VISIT||myCode();i.value='';
  if(gbServer()){try{const be=await roomBE();await be.addGuest(code,name,t);playSfx('success');toast('방명록을 남겼어요')}catch(x){i.value=t;playSfx('error');toast('남기지 못했어요. 인터넷 연결을 확인해 주세요')}return}
  const L=lsJ(gbKey(),[]);L.unshift({id:Date.now().toString(36),name,text:t,ts:Date.now()});ls(gbKey(),JSON.stringify(L.slice(0,100)));
  playSfx('success');renderGuest();renderRecent();const f=$('#gbList .gb');f&&fxPop(f)});
$('#gbList').addEventListener('click',async e=>{const b=e.target.closest('[data-gbdel]');if(!b)return;const id=b.dataset.gbdel;
  if(gbServer()){try{const be=await roomBE();await be.delGuest(VISIT||myCode(),id);playSfx('reject')}catch(x){toast('지우지 못했어요')}return}
  ls(gbKey(),JSON.stringify(lsJ(gbKey(),[]).filter(x=>x.id!==id)));playSfx('reject');renderGuest();renderRecent()});

/* ── 설정: 파티룸 전환 · 미니룸 꾸미기 ── */
function renderRooms(){['#roomPick','#roomReset','#roomCopy'].forEach(q=>{const b=$(q);if(b)b.disabled=!!VISIT&&q!=='#roomCopy'});if(VISIT){const n=$('#decoNote');if(n)n.textContent='지금은 다른 파티룸을 구경 중이에요. 배경을 바꾸려면 「← 내 파티룸」으로 돌아가 주세요.';const rp=$('#roomPrev');if(rp)rp.src=roomSrc();return}const n=$('#decoNote');if(n)n.textContent=PARTY.id?'원하는 특징만 적고 복사해서 ChatGPT에 붙여넣으면, 싸이월드 미니룸 스타일은 그대로 지킨 배경을 만들어 줘요. 올린 방은 파티원 모두에게 같이 바뀌어요.':'원하는 특징만 적고 복사해서 ChatGPT에 붙여넣으면, 싸이월드 미니룸 스타일은 그대로 지킨 배경을 만들어 줘요. 받은 이미지를 올리면 방 배경이 바로 바뀌어요.';
  const rp=$('#roomPrev');if(rp)rp.src=roomSrc();if(typeof renderParty==='function'&&!partyUI){partyUI='open';renderParty()}}
function roomShrink(file){return new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=no;fr.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{
  for(const [W,type,q] of [[480,'image/png'],[480,'image/jpeg',.86],[360,'image/jpeg',.82],[320,'image/jpeg',.72]]){const k=Math.min(1,W/im.width);const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
    const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,c.width,c.height);const d=c.toDataURL(type,q);if(d.length<150000)return ok(d)}no(new Error('big'))};im.src=fr.result};fr.readAsDataURL(file)})}
$('#roomPick').onclick=()=>{if(!VISIT)$('#roomFile').click()};
$('#roomFile').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const b=$('#roomPick');btnLoading(b,true);
  try{const d=await roomShrink(f);if(PARTY.id){PARTY.room=d;await partySet([[['room'],d]],'파티룸 배경을 바꿨어요. 모두에게 같이 보여요')}else{ls('fridge-chef-room',d);playSfx('success');toast('방 배경을 바꿨어요')}renderTown()}
  catch(x){fxShake(b);toast('이미지를 읽지 못했어요. 다른 PNG로 해 보세요')}finally{btnLoading(b,false)}});
$('#roomReset').onclick=async()=>{if(PARTY.id){PARTY.room='';await partySet([[['room'],undefined]],'기본 흰 방으로 돌아갔어요')}else{ls('fridge-chef-room',null);playSfx('reject');toast('기본 흰 방으로 돌아갔어요')}renderTown()};
$('#roomCopy').onclick=async()=>{const t=roomPromptFilled();$('#roomPrompt').textContent=t;const ok=await copyText(t);if(ok){playSfx('copy');toast('특징을 넣은 미니룸 프롬프트를 복사했어요')}else{fxShake($('#roomCopy'));toast('복사가 막혀 있어요. 프롬프트 보기에서 길게 눌러 복사해 주세요')}};
$('#roomGpt').addEventListener('click',()=>{copyText(roomPromptFilled());playSfx('copy');toast('프롬프트를 복사했어요. ChatGPT에 붙여넣어 주세요')});

/* ── 패널 전환 ── */
const PANES={home:'#pHome',plan:'#pPlan',post:'#pPost',wish:'#pWish',guest:'#pGuest',set:'#pSet'};
setSub=function(k){if(!PANES[k])k='home';pSub=k;document.querySelectorAll('#pSub [data-sub]').forEach(b=>b.setAttribute('aria-selected',b.dataset.sub===k));
  for(const [n,q] of Object.entries(PANES)){const el=$(q);if(el)el.hidden=n!==k}['#pPhoto','#pChat'].forEach(q=>{const el=$(q);if(el)el.hidden=true});
  if(k==='home')renderTown();if(k==='plan'){render();renderSchedule()}if(k==='post')renderPosts();if(k==='wish')renderWish();if(k==='guest')renderGuest();if(k==='set')renderRooms();
  const t=document.querySelector(`#pSub [data-sub="${k}"]`);t&&fxPop(t);const m=$('#mhMain');m&&fxPop(m)};
// 글이 새로 들어오면(파티 실시간) 지금 패널도 갱신
const _rdtM=renderDayTalk;renderDayTalk=function(){_rdtM.apply(this,arguments);try{renderRecent();if(pSub==='plan')renderSchedule();if(pSub==='post')renderPosts()}catch(e){}};
// '함께 쓰기' 버튼(냉장고 화면)을 누르면 파티 미니홈피 → 설정 패널로
{const pb=$('#partyBtn');if(pb)pb.addEventListener('click',()=>{setTimeout(()=>{if(TAB!=='party'&&location.hash!=='#all')go('party');setSub('set')},0)})}
// 초대 링크로 들어오면 '함께 쓰기'(가입 폼)가 있는 설정 패널부터 보여줘요
if(new URLSearchParams(location.search).get('party')||(typeof joinPid!=='undefined'&&joinPid))pSub='set';

/* ── 파티룸 구경 줄: 내 접속코드 복사 · 코드로 입장 · 친구 ── */
const myUid=()=>{try{return BE&&BE.uid||''}catch(e){return ''}};
(function(){const bar=document.createElement('section');bar.className='mh-visit';bar.id='mhVisit';bar.setAttribute('aria-label','파티룸 구경');
  const body=$('#pgParty .mh-body');body.parentNode.insertBefore(bar,body);
  bar.addEventListener('click',async e=>{const v=e.target.closest('[data-visit]');if(v){goRoom(v.dataset.visit);return}
    if(e.target.closest('#codeCopy')){const b=$('#codeCopy');const ok=await copyText(myCode());if(ok){playSfx('copy');fxPop(b);b.textContent='복사됨 ✓';setTimeout(()=>{if(b.isConnected)b.textContent='복사'},1500);toast(`내 접속코드 ${myCode()} 를 복사했어요`)}else{fxShake(b);toast('복사가 막혀 있어요. 코드를 길게 눌러 복사해 주세요')}return}
    if(e.target.closest('#friendAdd')&&VROOM){friendAdd(VISIT,VROOM.name||(VROOM.nick+'네 파티룸'));playSfx('success');fxPop(e.target.closest('#friendAdd'));toast('친구로 추가했어요. 위 칩에서 바로 놀러 갈 수 있어요');renderVisitBar();return}
    if(e.target.closest('#friendDel')){friendDel(VISIT);playSfx('reject');toast('친구 목록에서 뺐어요');renderVisitBar()}});
  bar.addEventListener('submit',e=>{e.preventDefault();const i=$('#codeIn');const c=normCode(i.value);if(c.length<3){fxShake(i);playSfx('error');toast('접속코드를 3자 이상 입력해 주세요');return}
    i.value='';goRoom(c===myCode()?'':c)})})();
function renderVisitBar(){const bar=$('#mhVisit');if(!bar)return;const F=friends();const V=visitRoom();
  bar.innerHTML=`<p class="mh-sh"><b>파티룸 구경</b>${VISIT?`<button type="button" class="btn--text" data-visit="">← 내 파티룸</button>`:''}</p>
    ${VISIT?`<p class="mv-now"><span class="mv-tag">${roomBusy?'여는 중':'구경 중'}</span><b>${esc(V?(V.name||V.nick+'네 파티룸'):VISIT)}</b><span class="t-caption">코드 ${esc(VISIT)}</span>${V?(isFriend(VISIT)?'<button type="button" class="btn--text" id="friendDel">친구 ✓ (빼기)</button>':'<button type="button" class="chip mv-add" id="friendAdd">+ 친구 추가</button>'):''}</p>`:''}
    <div class="mv-rooms" role="group" aria-label="내 방과 친구 파티룸"><button type="button" class="chip" data-visit="" aria-pressed="${!VISIT}">내 파티룸</button>${F.map(f=>`<button type="button" class="chip" data-visit="${esc(f.code)}" aria-pressed="${VISIT===f.code}">${esc(f.name)}</button>`).join('')}${F.length?'':'<span class="t-caption">친구 코드로 들어가서 「친구 추가」를 누르면 여기에 생겨요</span>'}</div>
    <div class="mv-code"><span class="t-caption">내 접속코드</span><b class="mv-my">${esc(myCode())}</b><button type="button" class="btn" id="codeCopy">복사</button></div>
    <form class="mv-enter"><input type="text" id="codeIn" maxlength="16" placeholder="친구에게 받은 접속코드" aria-label="접속코드" autocapitalize="characters"><button type="submit" class="chat-send">입장하기</button></form>`}
function stopVisit(){[unVisit,unVisitG].forEach(f=>{try{f&&f()}catch(e){}});unVisit=unVisitG=null;VROOM=null;VGUEST=[]}
function repaintRoom(){renderTown();if(pSub==='post')renderPosts();if(pSub==='guest')renderGuest();if(pSub==='set')renderRooms()}
async function goRoom(code){code=code?normCode(code):'';stopVisit();postDay='';mhEdit='';
  if(!code){VISIT='';roomBusy=false;playSfx('select');repaintRoom();const m=$('#mhMain');m&&fxPop(m);toast('내 파티룸으로 돌아왔어요');return}
  const be=await roomBE();if(!be){playSfx('error');toast('친구 파티룸은 인터넷(Firebase)이 연결되어 있어야 볼 수 있어요');return}
  VISIT=code;roomBusy=true;renderVisitBar();
  let first=true;
  unVisit=be.watchRoom(code,d=>{if(VISIT!==code)return;roomBusy=false;
      if(!d){if(first){VISIT='';stopVisit();playSfx('error');toast(`코드 ${code} 의 파티룸을 찾지 못했어요. 코드를 다시 확인해 주세요`);repaintRoom()}return}
      VROOM=d;if(first){first=false;playSfx('select');toast(`${d.name||d.nick+'네 파티룸'}에 놀러 왔어요`);const m=$('#mhMain');m&&fxPop(m)}
      if(isFriend(code)&&d.name)friendAdd(code,d.name);repaintRoom()},
    ()=>{roomBusy=false;VISIT='';stopVisit();playSfx('error');toast('파티룸을 열지 못했어요. Firebase 규칙(rooms)을 확인해 주세요');repaintRoom()});
  unVisitG=be.watchGuest(code,L=>{if(VISIT!==code)return;VGUEST=L;if(pSub==='guest')renderGuest();renderRecent()},()=>{})}

/* ── 내 파티룸을 내 코드로 올려 두기 (바뀔 때만, 1.5초 모아서) ── */
let pubTimer=0,pubSig='',codeChecked=false;
async function ensureMyCode(be){if(codeChecked)return myCode();for(let i=0;i<5;i++){const c=myCode();try{const d=await be.roomGet(c);if(!d||d.owner===be.uid){codeChecked=true;return c}}catch(e){return c}ls('fridge-chef-mycode',newCode())}codeChecked=true;return myCode()}
function myRoomData(){const me=myKey();const t=todayOf(me);const v=PARTY.id?PARTY.room:ls('fridge-chef-room');
  const posts=(PARTY.id?roomPosts():localPosts()).slice().sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,10).map(p=>({kind:p.kind==='photo'?'photo':'note',name:String(p.name||'').slice(0,12),text:String(p.text||(p.kind==='photo'?'사진을 올렸어요':'')).slice(0,200),ts:p.ts||Date.now()}));
  return {name:(typeof fridgeName==='function'?fridgeName():(NICK||'나')+'네 파티룸').slice(0,20),nick:String(NICK||'나').slice(0,10),ava:okAva(MYAVA&&MYAVA.img)?MYAVA.img:'',bg:okRoom(v)?v:'',
    today:{m:t.m,t:t.t},bubble:bubbleOf0(me),st:(typeof myStatus==='function'?myStatus():'')||'',intro:String((PARTY.id?PARTY.intro:ls('fridge-chef-intro'))||'').slice(0,60),posts}}
function publishMyRoom(){clearTimeout(pubTimer);pubTimer=setTimeout(async()=>{const be=await roomBE();if(!be)return;const code=await ensureMyCode(be);const d=myRoomData();const sig=JSON.stringify(d);if(sig===pubSig)return;
  try{await be.roomPut(code,d);pubSig=sig;startMyGuest(be,code)}catch(e){/* 규칙이 아직 없으면 조용히 넘어가요 */}},1500)}
function startMyGuest(be,code){if(unMyG)return;try{unMyG=be.watchGuest(code,L=>{MYGUEST=L;if(!VISIT){if(pSub==='guest')renderGuest();renderRecent()}},()=>{MYGUEST=null})}catch(e){}}
const _rtPub=renderTown;renderTown=function(){_rtPub.apply(this,arguments);if(!VISIT)publishMyRoom()};

/* ── 위시리스트: 파티원마다 먹고 싶은 음식 ──
   파티 중이면 파티 문서 wish.{uid} = [{id,t,r(레시피 id),l:[좋아요 uid],d(먹었음),ts}] (최대 20개) · 혼자면 이 폰
   같은 레시피를 여러 명이 담거나 '나도'를 누르면 맨 위 '같이 먹고 싶은 메뉴'에 모여요. */
const WISH_MAX=20;
function wishOf(u){const w=PARTY.id?(PARTY.wish||{})[u]:(u==='me'?lsJ('fridge-chef-wish',[]):[]);return Array.isArray(w)?w.filter(x=>x&&x.t&&x.id).slice(0,WISH_MAX):[]}
async function wishSave(u,list){list=list.slice(0,WISH_MAX);if(PARTY.id){(PARTY.wish=PARTY.wish||{})[u]=list;try{const be=await backend();await be.setFields(PARTY.id,[[['wish',u],list]])}catch(e){playSfx('error');toast('저장하지 못했어요. 인터넷 연결을 확인해 주세요')}}else ls('fridge-chef-wish',JSON.stringify(list));renderWish()}
const wnorm=x=>String(x||'').replace(/\s+/g,'').toLowerCase();
function wishRecipe(t){const k=wnorm(t);if(k.length<2)return null;let part=null;for(const r of ALL()){const rn=wnorm(r.name);if(rn===k)return r;if(!part&&rn.length>=2&&(rn.includes(k)||k.includes(rn)))part=r}return part}
function wishPct(r){try{const e=ev(r),tot=r.req.length;return tot?Math.round((tot-e.reqMiss.length)/tot*100):100}catch(e){return null}}
function wishPeople(){if(VISIT)return [];return PARTY.id?Object.entries(PARTY.names||{}).map(([u,n])=>({u,n:String(n).slice(0,10),a:avaOf(u)})):[{u:'me',n:NICK||'나',a:MYAVA}]}
function renderWish(){const L=$('#wishList');if(!L)return;const me=PARTY.id?me_():'me';
  if(VISIT){$('#wishForm').hidden=true;$('#wishQuick').innerHTML='';$('#wishTop').innerHTML='';L.innerHTML='<p class="t-caption">위시리스트는 같은 파티원끼리만 볼 수 있어요. 「← 내 파티룸」으로 돌아가면 보여요.</p>';return}
  $('#wishForm').hidden=false;const P=wishPeople();const mine=wishOf(me);
  // 즐겨찾기 메뉴 빠른 담기
  const has=new Set(mine.map(w=>w.r||wnorm(w.t)));const favs=[...FAV].map(id=>findR(id)).filter(r=>r&&!has.has(r.id)).slice(0,6);
  $('#wishQuick').innerHTML=favs.length?`<span class="t-caption">★ 즐겨찾기에서 담기</span>${favs.map(r=>`<button type="button" class="chip" data-wquick="${esc(r.id)}">+ ${esc(r.name)}</button>`).join('')}`:'';
  // 같이 먹고 싶은 메뉴: 같은 음식을 2명 이상이 원하는 것
  const tally={};for(const p of P)for(const w of wishOf(p.u)){if(w.d)continue;const rr=w.r||(wishRecipe(w.t)||{}).id||'';const k=rr||wnorm(w.t);const o=tally[k]=tally[k]||{t:w.t,r:rr,who:new Set()};o.who.add(p.n);(w.l||[]).forEach(u=>{const q=P.find(x=>x.u===u);if(q)o.who.add(q.n)})}
  const top=Object.values(tally).filter(o=>o.who.size>=2).sort((a,b)=>b.who.size-a.who.size).slice(0,5);
  $('#wishTop').innerHTML=top.length?`<p class="mh-sh"><b>같이 먹고 싶은 메뉴</b></p><ul class="wish-top">${top.map(o=>{const r=o.r&&findR(o.r);const pc=r?wishPct(r):null;
      return `<li><b>${esc(o.t)}</b><span class="t-caption">${[...o.who].map(esc).join(' · ')} (${o.who.size}명)</span>${r?`<button type="button" class="pill mt" style="--p:${pc}%" data-wopen="${esc(r.id)}">재료 ${pc}%</button>`:''}</li>`}).join('')}</ul>`:'';
  L.innerHTML=P.map(p=>{const W=wishOf(p.u).map(w=>w.r?w:{...w,r:(wishRecipe(w.t)||{}).id||''});const own=p.u===me;
    return `<section class="wish-g"><p class="wish-h">${AVATAR.svg(p.a,28,p.n)}<b>${esc(p.n)}${own&&p.n!=='나'?' <span class="t-caption">(나)</span>':''}</b><span class="t-caption">${W.filter(w=>!w.d).length}개</span></p>
      ${W.length?`<ul class="wish-ul">${W.map(w=>{const r=w.r&&findR(w.r);const pc=r?wishPct(r):null;const likes=(w.l||[]).length;const iLike=(w.l||[]).includes(me);
        return `<li class="wi${w.d?' is-done':''}"><span class="wi-t">${esc(w.t)}</span>
          ${r?`<button type="button" class="pill mt" style="--p:${pc}%" data-wopen="${esc(r.id)}" aria-label="${esc(r.name)} 레시피 보기">재료 ${pc}%</button>`:''}
          <span class="wi-b">${own?`<button type="button" class="btn--text" data-wdone="${esc(w.id)}">${w.d?'다시 담기':'먹었어요 ✓'}</button><button type="button" class="btn--text" data-wdel="${esc(w.id)}">삭제</button>${likes?`<span class="t-caption">♥ ${likes}</span>`:''}`
            :`<button type="button" class="chip wi-like" data-wlike="${esc(p.u)}|${esc(w.id)}" aria-pressed="${iLike}">♥ 나도${likes?' '+likes:''}</button>`}</span></li>`}).join('')}</ul>`
      :`<p class="t-caption">${own?'아직 담은 음식이 없어요. 위에서 먹고 싶은 음식을 담아 보세요.':'아직 담은 음식이 없어요.'}</p>`}</section>`}).join('')}
async function wishAdd(t,rid){const me=PARTY.id?me_():'me';t=String(t||'').replace(/\s+/g,' ').trim().slice(0,30);if(!t)return false;const r=rid?findR(rid):wishRecipe(t);
  const W=wishOf(me);const key=r?r.id:wnorm(t);if(W.some(w=>(w.r||wnorm(w.t))===key&&!w.d)){toast('이미 담겨 있어요');return false}
  if(W.length>=WISH_MAX){toast(`위시는 ${WISH_MAX}개까지 담을 수 있어요`);return false}
  W.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,4),t:r&&rid?r.name:t,r:r?r.id:'',l:[],d:false,ts:Date.now()});await wishSave(me,W);playSfx('success');
  toast(r?`'${r.name}' 레시피와 연결했어요`:'위시에 담았어요');return true}
$('#wishForm').addEventListener('submit',async e=>{e.preventDefault();const i=e.target.querySelector('input');const t=i.value;if(!t.trim()){fxShake(i);playSfx('error');return}if(await wishAdd(t))i.value='';const f=$('#wishList .wi');f&&fxPop(f)});
$('#pWish').addEventListener('click',async e=>{const me=PARTY.id?me_():'me';
  const q=e.target.closest('[data-wquick]');if(q){await wishAdd(findR(q.dataset.wquick).name,q.dataset.wquick);return}
  const o=e.target.closest('[data-wopen]');if(o){go('recipe');st.sel=o.dataset.wopen;render();setTimeout(()=>{const d=$('#detail');d&&d.scrollIntoView({block:'start'})},60);return}
  const d=e.target.closest('[data-wdone]');if(d){const W=wishOf(me);const w=W.find(x=>x.id===d.dataset.wdone);if(w){w.d=!w.d;await wishSave(me,W);playSfx(w.d?'success':'tap');if(w.d)toast('먹었어요! 맛있었길 바라요')}return}
  const x=e.target.closest('[data-wdel]');if(x){await wishSave(me,wishOf(me).filter(w=>w.id!==x.dataset.wdel));playSfx('reject');return}
  const l=e.target.closest('[data-wlike]');if(l){const [u,id]=l.dataset.wlike.split('|');const W=wishOf(u);const w=W.find(z=>z.id===id);if(!w)return;const set=new Set(w.l||[]);set.has(me)?set.delete(me):set.add(me);w.l=[...set].slice(0,20);
    fxPop(l);await wishSave(u,W);playSfx('select')}});
// 파티 문서가 바뀌면(실시간) 위시도 갱신
const _rpW=renderParty;renderParty=function(){_rpW.apply(this,arguments);if(pSub==='wish')renderWish()};
