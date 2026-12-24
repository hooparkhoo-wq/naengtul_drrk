/* ── v443 감옥 (파밍 › 감옥) ──
   · 재판(v444 모두): 자유시장에 있는 사람(지금 시장 · 가판대 주인)을 목록에서 골라 죄목과 함께 재판에 올려요
     → 기한(10분 · 30분 · 1시간) 안에 누구나 유죄/무죄 한 표
     → 기한이 끝났을 때 유죄가 무죄보다 많으면(다수결) 1시간 동안 수감 · 피고는 투표할 수 없어요
   · 수감 중: 자유시장에 내 캐릭터가 안 보이고 · 시장 채팅 · 가판대 열기를 못 해요 · 남은 형기가 초 단위로 줄어요
   · 감옥 광장: 지금 수감 중인 사람들(모든 파티)이 보여요 · 감옥 채팅은 수감자끼리만(시장 채팅과 따로)
   · 배경 그림은 나중에 img/jail/bg.jpg 로 넣어요(그 전엔 회색 칸) */
(function(){
const JL_K='fridge-chef-jail',JL_SEEN='fridge-chef-jailseen',JAIL_MS=3600000;
const big=()=>document.documentElement.dataset.ui==='big';
const J={trials:[],un:null,pid:'',mk:[],mkUn:null,mkOn:false,st:[],stUn:null,hereUn:null,hereOn:false,here:[],log:[],seen:{},beat:0,form:{who:'',reason:'',dur:30},busy:false,chars:{},raf:0};
const jlJ=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
const myUid=()=>(typeof BE!=='undefined'&&BE&&BE.uid)||(typeof GAL_UID!=='undefined'?GAL_UID:'')||'';
const myNick=()=>String(typeof NICK!=='undefined'&&NICK||'나').slice(0,10);
const myAva=()=>(typeof MYAVA==='object'&&MYAVA&&MYAVA.img)||'img/default-char.png';
function jailSt(){const v=jlJ(JL_K,{});return {until:+v.until||0,reason:String(v.reason||''),tid:String(v.tid||'')}}
function jailOn(){return Date.now()<jailSt().until}
function jailLeft(){return Math.max(0,jailSt().until-Date.now())}
const hms=ms=>{const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return [h,m,x].map(v=>String(v).padStart(2,'0')).join(':')};
const ms2=ms=>{const s=Math.ceil(ms/1000),m=Math.floor(s/60),x=s%60;return m>=60?`${Math.floor(m/60)}시간 ${m%60}분`:m>0?`${m}분 ${x}초`:`${x}초`};
const tally=t=>{let g=0,n=0;for(const [u,v] of Object.entries(t.votes||{})){if(u===t.who)continue;if(v==='g')g++;else if(v==='n')n++}return {g,n}};
const guilty=t=>{const {g,n}=tally(t);return g>n&&g>=1};
/* 재판 결과로 수감 정하기(이 폰에 적어 둬서 파티를 나가도 형기는 그대로) */
function jailCheck(){const me=myUid();if(!me)return;const now=Date.now(),seen=jlJ(JL_SEEN,{});let st=jailSt(),ch=false;
  for(const t of J.trials){if(t.who!==me)continue;
    if(now<t.end&&!seen['o'+t.id]){seen['o'+t.id]=1;ch=true;toast(`⚖️ ${t.byNick||'누군가'}님이 나를 재판에 올렸어요 · 죄목: ${t.reason||'없음'}`)}
    if(now>=t.end&&guilty(t)){const until=t.end+JAIL_MS;if(until>now&&until>st.until&&!seen['j'+t.id]){seen['j'+t.id]=1;ch=true;st={until,reason:t.reason,tid:t.id};localStorage.setItem(JL_K,JSON.stringify(st));try{playSfx('error')}catch(e){}toast(`유죄! ${hms(until-now)} 동안 감옥에 갇혀요`)}}}
  if(ch)try{const ks=Object.keys(seen);if(ks.length>200)ks.slice(0,ks.length-200).forEach(k=>delete seen[k]);localStorage.setItem(JL_SEEN,JSON.stringify(seen))}catch(e){}}
/* 파티 재판 듣기 */
async function trialSync(){if(J.un||J.unBusy)return;J.unBusy=true;try{const be=await backend();if(!be||typeof be.trialWatch!=='function')return;J.un=be.trialWatch(L=>{J.trials=L||[];J.err=0;jailCheck();jlPaint(true)},()=>{J.err=1;J.un=null;jlPaint(true)})}catch(e){}finally{J.unBusy=false}}
/* 재판에 올릴 사람: 지금 자유시장에 있는 사람 + 가판대 주인 */
async function mkSync(){const sec=document.getElementById('cfJail');const show=!!(sec&&!sec.hidden&&sec.offsetParent!==null&&document.visibilityState==='visible');
  if(show&&!J.mkOn){J.mkOn=true;try{const be=await backend();if(!J.mkOn||!be||typeof be.mkHereWatch!=='function')return;J.mkUn=be.mkHereWatch(L=>{J.mk=L||[];jlPaint(true)},()=>{J.mk=[]});/* v445 가판대를 연 사람 모두 */if(typeof be.mkStallWatch==='function')J.stUn=be.mkStallWatch(L=>{J.st=(L||[]).filter(d=>d&&d.isOpen&&d.uid);jlPaint(true)},()=>{J.st=[]})}catch(e){}}
  else if(!show&&J.mkOn){J.mkOn=false;try{J.mkUn&&J.mkUn()}catch(e){}try{J.stUn&&J.stUn()}catch(e){}J.mkUn=null;J.stUn=null}}
function people(){const me=myUid(),by=new Map();for(const p of J.mk){if(!p||!p.uid||p.uid===me)continue;by.set(p.uid,{uid:p.uid,nick:p.nick||'익명',ava:p.ava||'',here:true})}
  for(const d of J.st){if(d.uid===me)continue;const o=by.get(d.uid);const sn=String(d.title||'').slice(0,12);if(o){o.stall=true;o.sname=o.sname||sn;if(!o.ava&&d.ava)o.ava=d.ava}else by.set(d.uid,{uid:d.uid,nick:String(d.nick||'익명').slice(0,10),ava:d.ava||'',stall:true,sname:sn})}
  try{for(const g of (typeof GAL!=='undefined'?GAL:[])){if(!g||!g.uid||g.uid===me)continue;const o=by.get(g.uid);if(o){o.stall=true;if(!o.ava&&g.kind==='char')o.ava=g.img}else by.set(g.uid,{uid:g.uid,nick:String(g.nick||'익명').slice(0,10),ava:g.kind==='char'?g.img:'',stall:true})}}catch(e){}
  return [...by.values()].sort((a,b)=>(b.here?2:0)+(b.stall?1:0)-(a.here?2:0)-(a.stall?1:0))}
/* 감옥 광장(수감자 표시 · 감옥 채팅) */
async function hereSync(){const sec=document.getElementById('cfJail');const show=!!(sec&&!sec.hidden&&sec.offsetParent!==null&&document.visibilityState==='visible');
  if(show&&!J.hereOn){J.hereOn=true;try{const be=await backend();if(!J.hereOn||!be||typeof be.jailHereWatch!=='function')return;J.be=be;if(jailOn())be.jailHere({nick:myNick(),ava:myAva(),until:jailSt().until}).catch(()=>{});
      J.beat=setInterval(()=>{if(jailOn())be.jailHereBeat().catch(()=>{})},45000);
      const sub=()=>{try{J.hereUn&&J.hereUn()}catch(e){}try{J.hereUn=be.jailHereWatch(L=>{J.here=L||[];hereApply()},()=>{J.here=[];hereApply()})}catch(e){}};sub();J.re=setInterval(sub,60000)}catch(e){}}
  else if(!show&&J.hereOn){J.hereOn=false;clearInterval(J.beat);clearInterval(J.re);try{J.hereUn&&J.hereUn()}catch(e){}J.hereUn=null;try{J.be&&jailOn()&&J.be.jailHereDel().catch(()=>{})}catch(e){}}}
function prisoners(){const now=Date.now(),me=myUid();const L=J.here.filter(p=>p.until>now&&p.uid!==me);if(jailOn())L.unshift({uid:'me',nick:myNick(),ava:myAva(),until:jailSt().until,me:true});return L}
function hereApply(){const me=myUid();for(const p of J.here){if(!p.uid||p.uid===me||!p.st)continue;if(J.seen[p.uid]!==p.st){const first=J.seen[p.uid]===undefined;J.seen[p.uid]=p.st;
    if(p.say&&(Date.now()-p.st<60000||!first)){if(Date.now()-p.st<60000)bubble(p.uid,p.say);if(jailOn())logAdd(p.nick||'익명',p.say,false)}}}
  sceneChars()}
function logAdd(nick,text,me){J.log.push({nick,text,me});J.log=J.log.slice(-40);const L=document.querySelector('#cfJail .jl-log');if(L){L.innerHTML=logHTML();L.scrollTop=L.scrollHeight}}
const logHTML=()=>J.log.map(m=>`<p class="${m.me?'me':''}"><b>${esc(m.nick)}</b>${esc(m.text)}</p>`).join('')||'<p class="jl-empty">아직 조용해요</p>';
const BUB={};
function bubble(id,text){BUB[id]={text,until:Date.now()+7000};const el=document.querySelector(`#cfJail .jl-c[data-cid="${CSS.escape(id)}"]`);if(!el)return;let b=el.querySelector('.jl-bub');if(!b){b=document.createElement('span');b.className='jl-bub';el.prepend(b)}
  b.textContent=text;b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('on'),7000)}
/* 광장 캐릭터: 바닥에서 천천히 왔다 갔다 */
function sceneChars(){const lay=document.querySelector('#cfJail .jl-chars');if(!lay)return;const L=prisoners(),have=new Set();
  L.forEach(p=>{have.add(p.uid);let el=lay.querySelector(`[data-cid="${CSS.escape(p.uid)}"]`);if(!el){el=document.createElement('span');el.className='jl-c'+(p.me?' is-me':'');el.dataset.cid=p.uid;el.innerHTML='<span class="jl-nm"><i>수감</i><b></b></span><img alt="" draggable="false">';lay.appendChild(el);
      J.chars[p.uid]={x:8+Math.random()*80,tx:null,wait:Math.random()*2,face:1}}
    const b=el.querySelector('.jl-nm b');if(b.textContent!==p.nick)b.textContent=p.nick;const im=el.querySelector('img');if(im.getAttribute('src')!==p.ava)im.setAttribute('src',p.ava||'img/default-char.png')});
  [...lay.children].forEach(el=>{if(!have.has(el.dataset.cid)){el.remove();delete J.chars[el.dataset.cid]}});
  const now=Date.now();for(const [id,v] of Object.entries(BUB)){if(v.until<now){delete BUB[id];continue}const el=lay.querySelector(`[data-cid="${CSS.escape(id)}"]`);if(el&&!el.querySelector('.jl-bub.on')){let b=el.querySelector('.jl-bub');if(!b){b=document.createElement('span');b.className='jl-bub';el.prepend(b)}b.textContent=v.text;b.classList.add('on');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('on'),v.until-now)}}
  const em=document.querySelector('#cfJail .jl-none');if(em)em.hidden=L.length>0;loop()}
function loop(){if(J.raf)return;let last=performance.now();const tick=t=>{J.raf=0;const lay=document.querySelector('#cfJail .jl-chars');if(!lay||!lay.offsetParent||document.hidden)return;const dt=Math.min(.05,(t-last)/1000);last=t;
    for(const [id,c] of Object.entries(J.chars)){if(c.tx==null){c.wait-=dt;if(c.wait<=0)c.tx=6+Math.random()*82}else{const d=c.tx-c.x;if(Math.abs(d)<.5){c.tx=null;c.wait=1.5+Math.random()*3}else{const s=Math.sign(d);c.x+=s*7*dt;c.face=s}}
      const el=lay.querySelector(`[data-cid="${CSS.escape(id)}"]`);if(el){el.style.left=c.x.toFixed(2)+'%';el.classList.toggle('flip',c.face<0)}}
    J.raf=requestAnimationFrame(tick)};J.raf=requestAnimationFrame(tick)}
/* 그리기 */
function memOpts(){const me=myUid(),N=(typeof PARTY!=='undefined'&&PARTY.names)||{};return Object.entries(N).filter(([u])=>u&&u!==me).map(([u,n])=>[u,String(n||'파티원').slice(0,10)])}
function trialHTML(t){const now=Date.now(),me=myUid(),{g,n}=tally(t),open=now<t.end,my=(t.votes||{})[me],isWho=t.who===me;
  const res=open?'':guilty(t)?'<em class="jl-res g">유죄 · 1시간 수감</em>':'<em class="jl-res n">무죄</em>';
  return `<li class="jl-t${open?' is-open':''}"><div class="jl-tt"><b>${esc(t.whoNick||'파티원')}</b><span>${esc(t.reason||'죄목 없음')}</span></div>
    <p class="jl-tm">${esc(t.byNick||'파티원')}님이 열었어요 · ${open?`<u data-jlend="${t.end}">${ms2(t.end-now)}</u> 남음`:'재판 끝'}</p>
    <div class="jl-tv"><span class="jl-g">유죄 ${g}</span><span class="jl-n">무죄 ${n}</span>${res}
      ${open&&!isWho?`<span class="jl-vb"><button type="button" class="${my==='g'?'on':''}" data-jlv="g" data-jlt="${esc(t.id)}">유죄</button><button type="button" class="${my==='n'?'on':''}" data-jlv="n" data-jlt="${esc(t.id)}">무죄</button></span>`:open&&isWho?'<span class="jl-me">피고는 투표할 수 없어요</span>':''}
      ${open&&t.by===me?`<button type="button" class="jl-del" data-jldel="${esc(t.id)}">취소</button>`:''}</div></li>`}
function jlPaint(soft){const sec=document.getElementById('cfJail');if(!sec||sec.hidden)return;const on=jailOn(),st=jailSt(),pid=(typeof PARTY!=='undefined'&&PARTY.id)||'';
  if(soft&&sec.querySelector('.jl-scene')){const tl=sec.querySelector('.jl-tl');if(tl)tl.innerHTML=trList();const pl=sec.querySelector('.jl-pl');if(pl&&!(document.activeElement&&pl.contains(document.activeElement)))pl.innerHTML=plList();sceneChars();return}
  sec.innerHTML=`<div class="jl-card jl-sq"><div class="jl-scene"><div class="jl-chars"></div><p class="jl-none">지금 갇힌 사람이 없어요</p></div>
      ${on?`<div class="jl-chat"><div class="jl-log" aria-live="polite">${logHTML()}</div><form class="jl-f" autocomplete="off"><input type="text" id="jlIn" maxlength="40" placeholder="감옥 채팅" enterkeyhint="send" aria-label="감옥 채팅"><button type="submit" class="jl-go">보내기</button></form></div>`:''}</div>
    ${on?`<div class="jl-card jl-me-card"><p class="jl-h">${pxi('tJail')}<b>수감 중</b><span>죄목: ${esc(st.reason||'없음')}</span></p><p class="jl-left"><b data-jlleft>${hms(jailLeft())}</b><small>남은 형기</small></p><p class="jl-note">수감 중에는 자유시장에 내 캐릭터가 안 보이고, 시장 채팅 · 가판대를 쓸 수 없어요</p></div>`:''}
    <div class="jl-card"><p class="jl-h">${pxi('tJail')}<b>재판에 올리기</b></p>${on?'<p class="jl-note">수감 중에는 재판을 열 수 없어요</p>':`<ul class="jl-pl">${plList()}</ul>`}</div>
    <div class="jl-card"><p class="jl-h">${pxi('tJail')}<b>재판</b></p><ul class="jl-tl">${trList()}</ul></div>`;
  sceneChars()}
/* v446 사람 고르기: 접었다 펴는 목록 · 고르면 접히고 죄목 칸이 나와요 */
function plList(){const P=people(),now=Date.now(),sel=P.find(p=>p.uid===J.form.who)||null;if(J.form.who&&!sel&&!J.form.whoNick)J.form.who='';
  const row=(p,btn)=>`<b>${esc(p.nick)}</b><span class="jl-ptag">${p.here?'<i class="h">지금 시장</i>':''}${p.stall?`<i>${p.sname?esc(p.sname):'가판대'}</i>`:''}</span>${btn||''}`;
  const head=`<li class="jl-sel"><button type="button" class="jl-selb${J.plOpen?' on':''}" data-jlopen aria-expanded="${!!J.plOpen}">${sel?row(sel):J.form.who?`<b>${esc(J.form.whoNick||'익명')}</b>`:`<span class="jl-ph">재판에 올릴 사람 고르기 (${P.length}명)</span>`}<span class="jl-cv" aria-hidden="true">▾</span></button></li>`;
  const list=J.plOpen?(P.length?P.slice(0,80).map(p=>{const busy=J.trials.some(t=>t.who===p.uid&&now<t.end);return `<li class="jl-p"><button type="button" class="jl-pr${p.uid===J.form.who?' on':''}"${busy?' disabled':` data-jlpick="${esc(p.uid)}" data-jlnick="${esc(p.nick)}"`}>${row(p,busy?'<span class="jl-pb">재판 중</span>':'')}</button></li>`}).join(''):'<li class="jl-note">지금 자유시장에 아무도 없어요</li>'):'';
  const form=!J.plOpen&&J.form.who?`<li><form class="jl-new" autocomplete="off"><div class="jl-row"><span>죄목</span><input type="text" id="jlWhy" maxlength="30" placeholder="예: 가판대 가격 폭리" value="${esc(J.form.reason)}"></div>
        <div class="jl-row"><span>투표 기한</span><span class="jl-dur">${[[10,'10분'],[30,'30분'],[60,'1시간']].map(([v,l])=>`<button type="button" data-jldur="${v}" class="${J.form.dur===v?'on':''}">${l}</button>`).join('')}</span></div>
        <button type="submit" class="jl-open"${J.busy?' disabled':''}>재판 열기</button></form></li>`:'';
  return head+(J.plOpen?`<li class="jl-drop"><ul>${list}</ul></li>`:'')+form}
function trList(){const L=J.trials.slice(0,15);return L.length?L.map(trialHTML).join(''):`<li class="jl-note">${J.err?'재판을 불러오지 못했어요 · Firebase 규칙을 새로 게시해 주세요':'아직 열린 재판이 없어요'}</li>`}
/* 1초마다: 남은 시간 · 기한 끝난 재판 결과 */
setInterval(()=>{const sec=document.getElementById('cfJail');if(sec&&!sec.hidden&&!document.hidden){const b=sec.querySelector('[data-jlleft]');if(b){const l=jailLeft();if(l<=0){jlPaint()}else b.textContent=hms(l)}
    sec.querySelectorAll('[data-jlend]').forEach(u=>{const l=+u.dataset.jlend-Date.now();if(l<=0){jailCheck();jlPaint(true)}else u.textContent=ms2(l)})}
  else if(J.trials.some(t=>t.who===myUid()&&Date.now()>=t.end&&Date.now()<t.end+2000))jailCheck();
  try{const ban=document.getElementById('mkJailBan');if(ban){const l=jailLeft();if(l>0){const u=ban.querySelector('u');if(u)u.textContent=hms(l)}else ban.remove()}}catch(e){}},1000);
setInterval(()=>{trialSync();hereSync();mkSync();if(J.trials.length)jailCheck()},3000);document.addEventListener('visibilitychange',()=>{hereSync();mkSync()});
/* 누르기 */
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('#cfJail [data-jlv],#cfJail [data-jldur],#cfJail [data-jldel],#cfJail [data-jlpick],#cfJail [data-jlopen],[data-jlgo]');if(!t)return;e.preventDefault();
  if(t.dataset.jlgo!==undefined){try{shopTab('jail')}catch(x){}return}
  if(t.dataset.jlopen!==undefined){const w=document.getElementById('jlWhy');if(w)J.form.reason=w.value;J.plOpen=!J.plOpen;try{playSfx('tap')}catch(x){}jlPaint();return}
  if(t.dataset.jlpick){const w=document.getElementById('jlWhy');if(w)J.form.reason=w.value;J.form.who=t.dataset.jlpick;J.form.whoNick=t.dataset.jlnick||'';J.plOpen=false;try{playSfx('tap')}catch(x){}jlPaint();if(J.form.who)setTimeout(()=>{const i=document.getElementById('jlWhy');i&&i.focus()},50);return}
  if(t.dataset.jldur){J.form.dur=+t.dataset.jldur;const w=document.getElementById('jlWhy');if(w)J.form.reason=w.value;try{playSfx('tap')}catch(x){}jlPaint();return}
  if(t.dataset.jlv){const tid=t.dataset.jlt;try{const be=await backend();await be.trialVote(tid,t.dataset.jlv);try{playSfx('select')}catch(x){}}catch(x){toast('투표하지 못했어요 · 기한이 지났거나 Firebase 규칙을 확인해 주세요')}return}
  if(t.dataset.jldel){try{const be=await backend();await be.trialDel(t.dataset.jldel);toast('재판을 취소했어요')}catch(x){toast('취소하지 못했어요')}return}},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='jlWhy')J.form.reason=e.target.value});
document.addEventListener('submit',async e=>{const f=e.target;if(f.closest&&f.closest('#cfJail .jl-new')){e.preventDefault();if(J.busy)return;const who=J.form.who||'',why=((document.getElementById('jlWhy')||{}).value||'').trim().slice(0,30);
    if(!who){toast('피고를 골라 주세요');return}if(!why){toast('죄목을 적어 주세요');return}if(J.trials.some(t=>t.who===who&&Date.now()<t.end)){toast('이 사람은 이미 재판 중이에요');return}if(J.trials.filter(t=>t.by===myUid()&&Date.now()<t.end).length>=3){toast('재판은 한 번에 3개까지 열 수 있어요');return}
    J.busy=true;jlPaint();try{const be=await backend();const now=Date.now();const nm=J.form.whoNick||'익명';
      await be.trialAdd({byNick:myNick(),who,whoNick:String(nm).slice(0,10),reason:why,t:now,end:now+J.form.dur*60000});J.form.reason='';J.form.who='';try{playSfx('success')}catch(x){}toast('재판을 열었어요 · 기한 안에 사람들이 투표해요')}
    catch(x){try{playSfx('error')}catch(y){}toast('재판을 열지 못했어요 · Firebase 규칙을 새로 게시했는지 확인해 주세요')}J.busy=false;jlPaint();return}
  if(f.closest&&f.closest('#cfJail .jl-f')){e.preventDefault();if(!jailOn()){toast('수감자만 감옥 채팅을 할 수 있어요');return}const i=document.getElementById('jlIn');const tx=(i&&i.value||'').replace(/\s+/g,' ').trim().slice(0,40);if(!tx)return;i.value='';
    bubble('me',tx);logAdd(myNick(),tx,true);try{playSfx('tap')}catch(x){}try{const be=J.be||await backend();be.jailHereSay(tx).catch(()=>{})}catch(x){}}},true);
/* 파밍 오른쪽 탭에 「감옥」 */
Object.assign(PXM,{tJail:['............','KKKKKKKKKKKK','K.K..K..K.KK','K.K..K..K.KK','K.K..K..K.KK','KKKKKKKKKKKK','K.K..K..K.KK','K.K..K..K.KK','K.K..K..K.KK','KKKKKKKKKKKK','............','............']});
(function mount(){const pg=document.getElementById('pgCoin'),tabs=pg&&pg.querySelector('.shop-tabs');if(!tabs)return;
  if(!tabs.querySelector('[data-shopt=jail]')){const b=document.createElement('button');b.type='button';b.className='chip jl-tab';b.setAttribute('role','tab');b.dataset.shopt='jail';b.innerHTML=`${pxi('tJail')}<span class="cf-rl">감옥</span>`;const m=tabs.querySelector('[data-shopt=lotto]')||tabs.querySelector('[data-shopt=mkt]');m?m.after(b):tabs.appendChild(b)}
  if(!document.getElementById('cfJail')){const sec=document.createElement('section');sec.id='cfJail';sec.className='shop-pane';sec.hidden=true;(pg.querySelector('.cf-main')||pg).appendChild(sec)}})();
{const _st=shopTab;shopTab=function(t){const r=_st.apply(this,arguments);try{const sec=document.getElementById('cfJail');if(sec){sec.hidden=SHOP_T!=='jail';if(SHOP_T==='jail'){['#cfShop','#cfMis','#cfMkt','#cfStk','#cfWork','#cfLotto'].forEach(q=>{const x=document.querySelector(q);if(x)x.hidden=true});trialSync();jlPaint();setTimeout(()=>{hereSync();mkSync()},0)}}}catch(e){}return r}}
window.jailOn=jailOn;window.jailLeft=jailLeft;window.jailSt=jailSt;window.jlPaint=jlPaint;window.jailHms=hms;
const st=document.createElement('style');st.textContent=`
#cfJail{display:flex;flex-direction:column;gap:12px}#cfJail .jl-sq{padding:8px!important}#cfJail[hidden]{display:none!important}
html[data-ui=big] #pgCoin [data-shopt=jail],html[data-ui=big] #cfJail,html[data-ui=big] #mkJailBan{display:none!important}
html body #cfJail,html body #cfJail *{font-family:"Pretendard",-apple-system,"Apple SD Gothic Neo",sans-serif!important;letter-spacing:-.01em}
.jl-card{background:#fff;border:1px solid #EDEDED;border-radius:16px;padding:14px 12px}
html body #cfJail .jl-h{display:flex!important;align-items:center;justify-content:flex-start!important;gap:6px;margin:0 0 10px!important;padding:0!important;font-size:13px;text-align:left!important}html body #cfJail .jl-h b{flex:0 0 auto}html body #cfJail .jl-h>span:last-child{margin-left:auto!important}html body #cfJail .jl-h>.pxi{margin:0!important}.jl-h .pxi{width:15px;height:15px;color:#555}.jl-h b{font-weight:800}.jl-h>span:last-child{font-size:11px;font-weight:600;color:#888}
.jl-me-card{background:#2A2D36;border-color:#2A2D36;color:#fff}.jl-me-card .jl-h .pxi{color:#fff}.jl-me-card .jl-h>span:last-child{color:#bbb}
.jl-left{display:flex;align-items:baseline;gap:8px;margin:0 0 6px}.jl-left b{font-size:30px;font-weight:800;font-variant-numeric:tabular-nums;color:#FFD84D}.jl-left small{font-size:11px;color:#bbb}
.jl-note{margin:0;font-size:11.5px;color:#888;line-height:1.5}.jl-me-card .jl-note{color:#bbb}
.jl-scene{position:relative;aspect-ratio:3/2;border-radius:12px;overflow:hidden;background:#8E9298 url(img/jail/bg.jpg?v2) center/cover no-repeat}
.jl-none{position:absolute;left:0;right:0;top:44%;margin:0;text-align:center;font-size:12px;color:rgba(255,255,255,.85)}
.jl-chars{position:absolute;inset:0}
.jl-c{position:absolute;bottom:14px;width:60px;margin-left:-30px;display:flex;flex-direction:column;align-items:center;transition:none}
.jl-c img{width:52px;height:auto;image-rendering:pixelated;filter:drop-shadow(0 2px 1px rgba(0,0,0,.25))}.jl-c.flip img{transform:scaleX(-1)}
.jl-nm{display:flex;align-items:center;gap:2px;order:3;margin-top:1px;padding:1px 5px;border-radius:4px;background:rgba(0,0,0,.6);color:#fff;font-size:9.5px!important;line-height:1.35;white-space:nowrap}
.jl-nm i{font-style:normal;padding:0 3px;border-radius:3px;background:#E5484D;color:#fff;font-size:8.5px!important}.jl-nm b{font-weight:600}
.jl-bub{position:absolute;bottom:100%;left:50%;transform:translate(-50%,-2px);max-width:120px;width:max-content;padding:3px 6px;border:1px solid #222;border-radius:3px;background:#fff;color:#111;font-size:10px!important;line-height:1.35;word-break:keep-all;opacity:0;pointer-events:none;transition:opacity .2s;z-index:3}
.jl-bub.on{opacity:1}.jl-bub::after{content:"";position:absolute;left:50%;top:100%;margin-left:-4px;border:4px solid transparent;border-top-color:#222}
.jl-chat{margin-top:8px;border-radius:10px;overflow:hidden;background:#2A2D36}
.jl-log{height:110px;overflow:auto;padding:6px 8px;font-size:11px;line-height:1.5;color:#ddd}.jl-log b{color:#fff;font-weight:600}.jl-log b::after{content:" : "}.jl-log p{margin:0;word-break:break-all}.jl-log p.me,.jl-log p.me b{color:#FFF6A8}.jl-empty{color:rgba(255,255,255,.45)}
.jl-f{display:flex;gap:4px;padding:4px;background:rgba(0,0,0,.3)}
html body #cfJail .jl-f input{flex:1;min-width:0;height:28px!important;min-height:0!important;padding:2px 8px!important;border-radius:6px!important;border:0!important;box-shadow:none!important;background:rgba(255,255,255,.92)!important;color:#111!important;font-size:12px!important}
html body #cfJail .jl-go{height:28px;min-height:0!important;padding:0 10px!important;border:0!important;border-radius:6px!important;background:#FFD84D!important;color:#111!important;box-shadow:none!important;font-size:12px!important;font-weight:700}
.jl-new{display:flex;flex-direction:column;gap:6px}.jl-row{display:flex;align-items:center;gap:6px}.jl-row>span:first-child{flex:0 0 50px;font-size:11px!important;color:#666}
html body #cfJail .jl-row select,html body #cfJail .jl-row input{flex:1;min-width:0;height:28px!important;min-height:0!important;padding:2px 8px!important;border:1px solid #E5E5E5!important;border-radius:7px!important;background:#fff!important;box-shadow:none!important;font-size:12px!important}
.jl-dur{display:flex;gap:4px;flex:1}html body #cfJail .jl-dur button{flex:1;min-height:0!important;height:26px;padding:0!important;border:1px solid #E5E5E5!important;border-radius:7px!important;background:#fff!important;box-shadow:none!important;font-size:11px!important;color:#666}
html body #cfJail .jl-dur button.on{border-color:#2A2D36!important;background:#2A2D36!important;color:#fff!important;font-weight:700}
html body #cfJail .jl-open{height:30px;min-height:0!important;border:0!important;border-radius:8px!important;background:#2A2D36!important;color:#fff!important;box-shadow:none!important;font-size:12px!important;font-weight:700}
.jl-tl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.jl-t{padding:10px;border:1px solid #F0F0F0;border-radius:12px;background:#FAFAFA}.jl-t.is-open{background:#fff;border-color:#E5E5E5}
.jl-tt{display:flex;align-items:baseline;gap:6px}.jl-tt b{font-size:13px;font-weight:800}.jl-tt span{font-size:12px;color:#444;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.jl-tm{margin:3px 0 6px;font-size:11px;color:#999}.jl-tm u{text-decoration:none;color:#E5484D;font-weight:700;font-variant-numeric:tabular-nums}
.jl-tv{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px}.jl-g{color:#E5484D;font-weight:700}.jl-n{color:#1A5FD0;font-weight:700}
.jl-res{font-style:normal;padding:1px 6px;border-radius:5px;font-size:11px;font-weight:700}.jl-res.g{background:#FDECEC;color:#E5484D}.jl-res.n{background:#EAF1FD;color:#1A5FD0}
.jl-vb{display:flex;gap:4px;margin-left:auto}.jl-vb button,.jl-del{min-height:0!important;height:26px;padding:0 10px!important;border:1px solid #E5E5E5!important;border-radius:7px!important;background:#fff!important;box-shadow:none!important;font-size:11.5px!important;color:#555}
.jl-vb button[data-jlv=g].on{background:#E5484D!important;border-color:#E5484D!important;color:#fff!important}.jl-vb button[data-jlv=n].on{background:#1A5FD0!important;border-color:#1A5FD0!important;color:#fff!important}
.jl-del{margin-left:4px;color:#999}.jl-me{margin-left:auto;font-size:11px;color:#999}
html body #cfJail .jl-pl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
html body #cfJail .jl-selb{display:flex;align-items:center;gap:6px;width:100%;min-height:0!important;height:28px;padding:0 9px!important;border:1px solid #E5E5E5!important;border-radius:8px!important;background:#fff!important;box-shadow:none!important;text-align:left;color:#111}
html body #cfJail .jl-selb.on{border-color:#2A2D36!important}.jl-ph{font-size:11px!important;color:#888}.jl-cv{margin-left:auto;font-size:9px!important;color:#888;transition:transform .2s}.jl-selb.on .jl-cv{transform:rotate(180deg)}
.jl-drop ul{list-style:none;margin:0;padding:2px;max-height:200px;overflow:auto;border:1px solid #EDEDED;border-radius:8px;background:#fff;display:flex;flex-direction:column;gap:2px}
.jl-p{border:0;padding:0;background:none}
html body #cfJail .jl-pr{display:flex;align-items:center;gap:6px;width:100%;min-height:0!important;height:26px;padding:0 8px!important;border:0!important;border-radius:9px!important;background:none!important;box-shadow:none!important;text-align:left;color:#111}
html body #cfJail .jl-pr.on,html body #cfJail .jl-pr:active{background:#F3F3F3!important}html body #cfJail .jl-pr:disabled{opacity:.55}.jl-pa{flex:0 0 34px;width:34px;height:34px;border-radius:8px;background:#F3F3F3;overflow:hidden;display:flex;align-items:flex-end;justify-content:center}.jl-pa img{width:34px;height:auto;image-rendering:pixelated}
.jl-pr>b{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40%}
.jl-ptag{display:flex;gap:3px}.jl-ptag i{font-style:normal;padding:0 4px;border-radius:4px;background:#F3F3F3;color:#888;font-size:9.5px!important;font-weight:600;line-height:1.5}.jl-ptag i.h{background:#EAF7EE;color:#1E8E4E}
.jl-pb{margin-left:auto;font-size:11px;color:#E5484D;font-weight:700}#cfJail .jl-pl .jl-new{margin-top:2px}
.jl-selb>b,.jl-pr>b{font-size:11px!important;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:45%}
#mkJailBan{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:8px 10px;border-radius:10px;background:#2A2D36;color:#fff;font-size:12px}
#mkJailBan u{text-decoration:none;color:#FFD84D;font-weight:700;font-variant-numeric:tabular-nums}#mkJailBan button{margin-left:auto;min-height:0!important;height:26px;padding:0 10px!important;border:0!important;border-radius:7px!important;background:#FFD84D!important;color:#111!important;font-size:11.5px!important;font-weight:700}`;document.head.appendChild(st);
})();
