/* ── 내 아이디: 폰 · 컴퓨터에서 같은 아이디로 (v109) ──
   · 설정 맨 위 「내 아이디」에서 아이디 + 비밀번호를 만들면, 지금 이 폰의 사용자(파티원 자격 포함)가 그 아이디가 돼요.
     (Firebase 익명 사용자에 이메일·비밀번호를 연결해서 uid가 그대로라, 파티 · 홈피 · 위시가 그대로 이어져요)
     아이디는 영문·숫자로 받아서 '{아이디}@naengtul-chef.app' 꼴로 Firebase에 저장해요(진짜 메일 주소가 아니라 메일은 가지 않아요).
   · 다른 기기(컴퓨터)에서 「로그인」하면 그 기기 내용이 아이디의 내용으로 바뀌고, 같은 파티원 · 같은 캐릭터 · 같은 내 레시피로 이어서 써요.
   · 기기끼리 맞추기: 이 폰의 앱 저장 칸(fridge-chef-…)을 Firebase users/{uid}/data/{칸}에 올려 두고,
     앱을 열거나 다시 돌아올 때 다른 기기에서 더 최근에 바뀐 칸이 있으면 받아서 한 번 새로 고쳐요. 바뀐 칸은 8초마다 올려요.
     칸마다 '마지막으로 바뀐 시각'으로 더 최근 것을 따라가요. 지운 칸도 지운 걸로 맞춰요.
   · 올리지 않는 칸: Claude API 키(비밀값), 사진·영상 임시 저장, 기기마다 따로인 맞추기 기록.
   · 필요한 것(한 번): Firebase 콘솔 → Authentication → 로그인 방법 → 「이메일/비밀번호」 사용 · Firestore 규칙에 users 규칙(같이 보낸 파일) */
const AC_META='fridge-chef-sync-meta',AC_DOM='naengtul-chef.app',AC_CH=80000,AC_MAXCH=60;
/* 기기마다 따로인 칸(임시 저장 · 맞추기 기록 · 큰 글씨 모드 · 타이머 · 음악 재생 상태)은 올리지 않아요 */
const AC_SKIP=/^fridge-chef-(key$|sync-|ig-thumb|ig-cover|soc-vid|stksync|stkdel|stkvc|stk-old|stk:room:|socsh|pshare|catstage|acct-|timers|mrpos|hallimg|musiclist|chatseen|ig-set|bigtext|ui$|bgm$|full$)/;
/* 자주 바뀌는 큰 칸(가져온 글 목록)은 아이디를 만들 때 · 로그인할 때 · 「지금 맞추기」 때만 맞춰요 (기기마다 피드를 따로 확인해서 계속 오락가락하지 않게) */
const AC_ONCE=/^fridge-chef-ig-posts$/;
const acKeys=()=>{const L=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^fridge-chef-/.test(k)&&!AC_SKIP.test(k))L.push(k)}}catch(e){}return L};
const acId=k=>encodeURIComponent(k).replace(/\./g,'%2E');
const acKeyOf=id=>{try{return decodeURIComponent(id)}catch(e){return ''}};
const acHash=v=>v==null?'-':String(v.length)+':'+igHash(v);
const acMeta=()=>lsJ(AC_META,{})||{};
const acMetaSave=m=>{try{localStorage.setItem(AC_META,JSON.stringify(m))}catch(e){}};
const acEmail=id=>`${String(id).toLowerCase()}@${AC_DOM}`;
const acIdOk=id=>/^[a-z0-9][a-z0-9_.]{3,19}$/i.test(String(id||''));
let ACC={be:null,on:false,busy:false,last:0,err:'',skipped:[]};

async function acBE(){if(!window.FIREBASE_CONFIG)return null;try{const be=await backend();return be&&be.acct?be:null}catch(e){return null}}
/* 바뀐 칸 올리기 (큰 칸은 8만 자씩 나눠서 '칸~0', '칸~1' … 문서로) */
function acPutTasks(be,k,v,h,ts){const T=[];if(v==null){T.push(be.udPut(acId(k),{v:null,h:'-',ts}));return T}
  if(v.length<=AC_CH){T.push(be.udPut(acId(k),{v,h,ts}));return T}
  const n=Math.ceil(v.length/AC_CH);if(n>AC_MAXCH)return null;for(let i=0;i<n;i++)T.push(be.udPut(acId(k)+'~'+i,{v:v.slice(i*AC_CH,(i+1)*AC_CH),h,ts,i}));T.push(be.udPut(acId(k),{v:'',h,ts,n}));return T}
async function acPush(full){if(!ACC.on||ACC.busy)return;ACC.busy=true;
  try{const be=ACC.be,m=acMeta(),now=Date.now(),keys=new Set(acKeys()),tasks=[],sk=[];
    for(const k of keys){if(AC_ONCE.test(k)&&!full)continue;const v=localStorage.getItem(k);if(v==null)continue;const h=acHash(v);if(m[k]&&m[k].h===h)continue;
      const T=acPutTasks(be,k,v,h,now);if(!T){sk.push(k);continue}m[k]={h,ts:now};tasks.push(...T)}
    for(const k of Object.keys(m)){if(keys.has(k)||m[k].h==='-')continue;m[k]={h:'-',ts:now};tasks.push(...acPutTasks(be,k,null,'-',now))}/* 지운 칸 */
    if(tasks.length){await Promise.all(tasks);acMetaSave(m)}ACC.skipped=sk;ACC.last=Date.now();ACC.err=''}
  catch(e){ACC.err=String(e&&(e.code||e.message)||'오류').slice(0,40)}finally{ACC.busy=false;acPaint()}}
/* 다른 기기에서 더 최근에 바뀐 칸 받기 → 바뀐 칸 수 */
async function acPull(o){o=o||{};const be=ACC.be,L=await be.udList(),m=acMeta();let ch=0;const parts={};
  for(const d of L){const j=d.id.lastIndexOf('~');if(j>0&&/^\d+$/.test(d.id.slice(j+1)))(parts[d.id.slice(0,j)]=parts[d.id.slice(0,j)]||[]).push(d)}
  for(const d of L){if(/~\d+$/.test(d.id))continue;const k=acKeyOf(d.id);if(!/^fridge-chef-/.test(k)||AC_SKIP.test(k))continue;if(AC_ONCE.test(k)&&!o.once)continue;
    const cur=localStorage.getItem(k),lh=acHash(cur);if(!o.force&&m[k]&&(m[k].ts||0)>=(d.ts||0))continue;/* v204: 이 기기에서 바꾸고 아직 못 올린 칸(예: 방금 파티 참여)은 덮어쓰지 않아요 → 다음에 이 기기 것을 올려요 */if(!o.force&&m[k]&&m[k].h!==lh&&lh!==d.h)continue;if(!o.force&&!m[k]&&k==='fridge-chef-party'&&cur&&cur!=='null')continue;if(lh===d.h){m[k]={h:d.h,ts:d.ts||0};continue}
    let v=d.v;if(d.n){const P=(parts[d.id]||[]).filter(x=>x.h===d.h).sort((a,b)=>a.i-b.i);if(P.length!==d.n)continue;v=P.map(x=>x.v).join('')}
    try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){continue}m[k]={h:d.h,ts:d.ts||0};ch++}
  acMetaSave(m);return ch}
async function acStart(){const be=await acBE();if(!be)return acPaint();ACC.be=be;const a=be.acct();ACC.on=!a.anon;acPaint();if(!ACC.on)return;
  try{const n=await acPull();if(n&&!sessionStorage.getItem('acReloaded')){sessionStorage.setItem('acReloaded','1');toast('다른 기기에서 바뀐 내용을 가져왔어요');setTimeout(()=>location.reload(),600);return}}catch(e){ACC.err=String(e&&(e.code||e.message)||'').slice(0,40)}
  sessionStorage.removeItem('acReloaded');acPush()}
setInterval(()=>{if(ACC.on&&!document.hidden)acPush()},8000);
document.addEventListener('visibilitychange',async()=>{if(!ACC.on)return;if(document.hidden){acPush();return}
  try{const typing=document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);if(typing)return;const n=await acPull();if(n){toast('다른 기기에서 바뀐 내용을 가져왔어요');setTimeout(()=>location.reload(),600)}}catch(e){}});
setTimeout(acStart,2500);

/* ── 설정 화면: 내 아이디 ── */
(function(){const top=document.querySelector('#setOv .set-top');if(!top)return;
  top.insertAdjacentHTML('afterend',`<section class="set-sec ac-sec" id="acSec" aria-labelledby="acT"><h3 id="acT">내 아이디 (폰 · 컴퓨터 같이 쓰기)</h3><div id="acBox"></div></section>`)})();
function acPaint(){const box=$('#acBox');if(!box)return;
  if(!window.FIREBASE_CONFIG){box.innerHTML='<p class="t-caption">공유 서버(Firebase)가 연결되지 않아 아이디를 쓸 수 없어요.</p>';return}
  if(!ACC.be){box.innerHTML='<p class="t-caption"><span class="spin"></span>확인 중…</p>';return}
  const a=ACC.be.acct();
  if(!a.anon){const id=String(a.email||'').replace('@'+AC_DOM,'');
    box.innerHTML=`<p class="ac-me">🔑 <b>${esc(id)}</b> 아이디로 쓰는 중</p><p class="t-caption">다른 기기에서 이 아이디로 로그인하면 같은 내용으로 이어서 써요. ${ACC.err?`⚠ 맞추기 오류(${esc(ACC.err)})`:ACC.last?`마지막으로 맞춘 시각 ${new Date(ACC.last).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})}`:'맞추는 중…'}${ACC.skipped.length?` · 너무 큰 칸 ${ACC.skipped.length}개는 이 기기에만 있어요`:''}</p>
      <div class="set-chips"><button type="button" class="chip" id="acSyncNow">↻ 지금 맞추기</button><button type="button" class="chip" id="acOut">로그아웃</button></div>`;return}
  box.innerHTML=`<p class="t-caption">아이디를 만들면 지금 이 기기 그대로(파티 · 캐릭터 · 내 레시피 · 소셜 팔로우 …) 다른 기기에서도 같은 아이디로 쓸 수 있어요.</p>
    <div class="ac-tabs set-chips" role="group"><button type="button" class="chip" data-acmode="new" aria-pressed="true">아이디 만들기 (이 기기 내용으로)</button><button type="button" class="chip" data-acmode="in" aria-pressed="false">이미 아이디가 있어요 · 로그인</button></div>
    <form class="ac-f" id="acForm" data-mode="new" autocomplete="on"><input type="text" id="acId" maxlength="20" placeholder="아이디 (영문·숫자 4~20자)" autocomplete="username" autocapitalize="off" spellcheck="false" aria-label="아이디">
      <input type="password" id="acPw" maxlength="64" placeholder="비밀번호 (6자 이상)" autocomplete="new-password" aria-label="비밀번호">
      <input type="password" id="acPw2" maxlength="64" placeholder="비밀번호 한 번 더" autocomplete="new-password" aria-label="비밀번호 확인">
      <button type="submit" class="chat-send" id="acGo">아이디 만들기</button><p class="t-caption" id="acMsg" role="status"></p></form>`}
const acMsg=(t,bad)=>{const m=$('#acMsg');if(m){m.className='t-caption'+(bad?' bad':'');m.innerHTML=t}};
const acErr=e=>{const c=String(e&&e.code||'');return c.includes('email-already-in-use')||c.includes('credential-already-in-use')?'이미 있는 아이디예요. 다른 아이디를 골라 주세요.':c.includes('operation-not-allowed')?'Firebase에서 「이메일/비밀번호」 로그인이 아직 꺼져 있어요. 안내대로 켜 주세요.':c.includes('wrong-password')||c.includes('invalid-credential')||c.includes('user-not-found')||c.includes('invalid-login')?'아이디나 비밀번호가 맞지 않아요.':c.includes('weak-password')?'비밀번호는 6자 이상으로 해 주세요.':c.includes('too-many-requests')?'잠시 뒤에 다시 해 주세요.':c.includes('network')?'인터넷 연결을 확인해 주세요.':c.includes('permission')?'Firebase 규칙을 새로 올려 주세요(users 규칙).':'잘 안 됐어요 ('+esc(c||String(e&&e.message||'').slice(0,40))+')'};
document.addEventListener('click',async e=>{const t=e.target;
  const md=t.closest('[data-acmode]');if(md){const f=$('#acForm');if(!f)return;const m=md.dataset.acmode;f.dataset.mode=m;document.querySelectorAll('[data-acmode]').forEach(b=>b.setAttribute('aria-pressed',String(b===md)));
    $('#acPw2').hidden=m!=='new';$('#acPw').setAttribute('autocomplete',m==='new'?'new-password':'current-password');$('#acGo').textContent=m==='new'?'아이디 만들기':'로그인';
    acMsg(m==='in'?'로그인하면 <b>이 기기의 지금 내용은 아이디의 내용으로 바뀌어요</b>.':'');playSfx('select');return}
  if(t.closest('#acSyncNow')){playSfx('tap');await acPush(true);try{const n=await acPull({once:true});if(n){toast('다른 기기에서 바뀐 내용을 가져왔어요');setTimeout(()=>location.reload(),600);return}}catch(x){}toast('맞췄어요');return}
  if(t.closest('#acOut')){const b=t.closest('#acOut');if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent='정말 로그아웃할까요? (한 번 더)';setTimeout(()=>{if(b.isConnected){b.dataset.arm='';b.textContent='로그아웃'}},4000);return}
    try{await acPush(true)}catch(x){}try{await ACC.be.acctLogout()}catch(x){}try{localStorage.removeItem(AC_META)}catch(x){}toast('로그아웃했어요. 이 기기는 새 사용자로 시작해요');setTimeout(()=>location.reload(),800)}});
document.addEventListener('submit',async e=>{const f=e.target.closest('#acForm');if(!f)return;e.preventDefault();const id=$('#acId').value.trim(),pw=$('#acPw').value,mode=f.dataset.mode;
  if(!acIdOk(id)){acMsg('아이디는 영문·숫자 4~20자로 적어 주세요 (밑줄 _ 과 점 . 도 돼요).',1);fxShake($('#acId'));return}
  if(pw.length<6){acMsg('비밀번호는 6자 이상으로 해 주세요.',1);fxShake($('#acPw'));return}
  if(mode==='new'&&pw!==$('#acPw2').value){acMsg('비밀번호 두 칸이 달라요.',1);fxShake($('#acPw2'));return}
  const go=$('#acGo');btnLoading(go,true);
  try{const be=ACC.be||await acBE();if(!be)throw new Error('공유 서버에 연결하지 못했어요');ACC.be=be;
    if(mode==='new'){await be.acctCreate(acEmail(id),pw);try{localStorage.removeItem(AC_META)}catch(x){}ACC.on=true;acMsg('아이디를 만들고 이 기기 내용을 올리는 중…');await acPush(true);playSfx('success');toast(`'${id}' 아이디를 만들었어요. 다른 기기에서 이 아이디로 로그인하세요`);acPaint()}
    else{await be.acctLogin(acEmail(id),pw);acMsg('<span class="spin"></span>아이디의 내용을 가져오는 중…');ACC.on=true;
      /* 이 기기 내용을 지우고 아이디 내용으로 */for(const k of acKeys())localStorage.removeItem(k);try{localStorage.removeItem(AC_META)}catch(x){}
      await acPull({force:true,once:true});playSfx('success');toast(`'${id}' 아이디로 로그인했어요`);setTimeout(()=>location.reload(),700)}}
  catch(x){playSfx('error');acMsg(acErr(x),1)}finally{btnLoading(go,false)}});
acPaint();
