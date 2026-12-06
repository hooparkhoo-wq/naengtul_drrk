/* ── 미니룸 고양이: 음식 스티커를 먹고 날씬 ↔ 뚱냥으로 변해요 ──
   · 품종 12종 (스프라이트: img/cats/{품종}-{자세}.png · 자세 sit 앉기 / walk 걷기 / happy 웃음 / chubby 통통 / fat 뚱냥) + 내 고양이 이미지 1장
     (사용자가 준 그림을 잘라 배경만 투명하게 만든 원본 색 그대로예요)
   · 최근 7일 동안 내 방에 붙인 음식 스티커 수(placedStickerCount)로 체형 단계가 정해져요. 7일이 지난 스티커는 안 세요
   · 친구가 내 홈피에 오면, 내가 올려 둔 rooms/{코드}.cat = '품종:단계:개수' (+ 내 이미지면 catImg)로 내 화면과 똑같은 고양이가 보여요
       0~1 날씬 · 2~4 보통 · 5~7 통통 · 8개 이상 뚱냥   (스티커를 지우면 바로 다시 날씬해져요)
   · 방마다(파티 id / 내 방 / 친구 코드) 마지막 체형을 'fridge-chef-catstage'에 기억해서, 바뀌면 리액션을 보여 줘요
   · 설정: 'fridge-chef-cat' = {on, breed, custom}. 품종은 내 홈피(rooms/{코드}.cat)에도 올라가서 놀러 온 사람에게도 보여요
   · 부모님 모드에는 미니룸·설정이 없어서 고양이도 쉬어요 */
const CAT_BREEDS=[['persian','페르시안친칠라'],['britishlh','브리티시롱헤어'],['savannah','사바나'],['selkirk','셀커크 렉스'],['amcurl','아메리칸컬'],['siberian','시베리안'],
  ['birman','버만'],['laperm','라펌'],['turkvan','터키시반'],['bengal','뱅갈'],['nfc','노르웨이숲'],['abyssinian','아비시니안']];
const CAT_NAME=Object.fromEntries(CAT_BREEDS);
const CAT_SIZE={"persian":{"sit":[76,63],"walk":[91,61],"happy":[73,59],"chubby":[68,61],"fat":[80,65]},"britishlh":{"sit":[76,64],"walk":[98,62],"happy":[73,62],"chubby":[68,65],"fat":[79,68]},"savannah":{"sit":[68,77],"walk":[87,75],"happy":[72,69],"chubby":[70,67],"fat":[77,70]},"selkirk":{"sit":[75,71],"walk":[97,70],"happy":[74,69],"chubby":[71,69],"fat":[75,70]},"amcurl":{"sit":[75,73],"walk":[91,71],"happy":[69,69],"chubby":[72,68],"fat":[78,69]},"siberian":{"sit":[82,75],"walk":[100,72],"happy":[73,72],"chubby":[71,72],"fat":[78,73]},"birman":{"sit":[88,73],"walk":[87,69],"happy":[75,67],"chubby":[65,65],"fat":[85,67]},"laperm":{"sit":[84,73],"walk":[98,68],"happy":[75,68],"chubby":[68,70],"fat":[80,72]},"turkvan":{"sit":[83,71],"walk":[89,70],"happy":[75,68],"chubby":[64,65],"fat":[83,68]},"bengal":{"sit":[68,74],"walk":[97,68],"happy":[66,69],"chubby":[66,68],"fat":[77,70]},"nfc":{"sit":[88,76],"walk":[97,73],"happy":[80,72],"chubby":[61,70],"fat":[87,74]},"abyssinian":{"sit":[69,67],"walk":[85,67],"happy":[64,67],"chubby":[62,66],"fat":[78,67]}};
const CAT_STAGES=[
  {k:'slim',n:'날씬',min:0,pose:'sit',walk:'walk',sx:.96,sy:1,spd:1.2},
  {k:'normal',n:'보통',min:2,pose:'sit',walk:'walk',sx:1.07,sy:1.04,spd:1},
  {k:'chubby',n:'통통',min:5,pose:'chubby',walk:'chubby',sx:1.06,sy:1.03,spd:.8},
  {k:'fat',n:'뚱냥',min:8,pose:'fat',walk:'fat',sx:1.1,sy:1.06,spd:.55}];
const CAT_LINES={slim:['산책 중!','배고프다냥…','스티커 더 줘냥','오늘은 뭐 먹냥?'],normal:['냥냥!','산책 중!','맛있는 냄새 난다냥','스티커 더 줘냥'],
  chubby:['배불러냥...','조금만 더 먹을래냥','통통해도 귀엽지냥?','낮잠 자고 싶다냥'],fat:['배불러냥...','움직이기 힘들다냥','다이어트는 내일부터냥','뒤뚱뒤뚱~']};
SFX.meow=()=>{tone(740,0,.09,'square',.045,980);tone(980,.09,.16,'square',.04,620)};
SFX.purr=()=>{tone(392,0,.08,'square',.04,523);tone(523,.08,.08,'square',.04,659);tone(659,.16,.14,'square',.045,784)};
const CAT_KEY='fridge-chef-cat',CAT_STK='fridge-chef-catstage';
function catCfg(){const c=lsJ(CAT_KEY,null)||{};return {small:typeof c.small==='string'?c.small:'',on:c.on!==false,breed:(CAT_NAME[c.breed]||c.breed==='custom')?c.breed:'persian',custom:typeof c.custom==='string'&&/^data:image\/(png|webp);base64,/.test(c.custom)?c.custom:''}}
function catSave(c){try{localStorage.setItem(CAT_KEY,JSON.stringify(c))}catch(e){toast('폰 저장 공간이 부족해요');return false}typeof publishMyRoom==='function'&&publishMyRoom();return true}
// 내 이미지 고양이는 친구에게 보낼 작은 판(≤6만 자)을 따로 만들어 둬요
function catShrink(src,max){return new Promise(ok=>{const im=new Image();im.onload=()=>{let m=max,d='';for(let i=0;i<4;i++){const k=Math.min(1,m/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*k));cv.height=Math.max(1,Math.round(im.height*k));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);d=cv.toDataURL('image/webp',.85);if(!/^data:image\/webp/.test(d))d=cv.toDataURL('image/png');if(d.length<=60000)break;m=Math.round(m*.75)}ok(d.length<=60000?d:'')};im.onerror=()=>ok('');im.src=src})}
async function catSmallFix(){const c=lsJ(CAT_KEY,null);if(!c||!c.custom||c.small)return;const sm=await catShrink(c.custom,110);if(sm){c.small=sm;catSave(c)}}
// 내 홈피에 올리는 값: 고른 적이 있을 때만 (내 이미지는 너무 커서, 놀러 온 사람에게는 기본 고양이로 보여요)
function catPub(){const c=catCfg();if(!c.on)return 'none';const m=catMine(),b=c.breed==='custom'&&!catPubImg()?'persian':c.breed;return `${b}:${m.st}:${Math.min(m.n,999)}`}
function catPubImg(){const c=catCfg(),r=lsJ(CAT_KEY,null)||{};return c.on&&c.breed==='custom'&&typeof r.small==='string'&&/^data:image\/(png|webp);base64,/.test(r.small)&&r.small.length<=60000?r.small:''}
// 지금 보고 있는 방의 고양이: 친구 방이면 그 친구가 고른 품종
function catHere(){if(VISIT){const V=visitRoom();const raw=V&&typeof V.cat==='string'?V.cat:'';if(raw==='none')return null;const [b,st,n]=raw.split(':');
    const img=b==='custom'&&typeof V.catImg==='string'&&/^data:image\/(png|webp);base64,/.test(V.catImg)?V.catImg:'';const N=Math.max(0,Math.min(999,parseInt(n,10)||0));
    return {breed:CAT_NAME[b]?b:img?'custom':'persian',custom:img,n:N,st:/^[0-3]$/.test(st||'')?+st:catStageOf(N)}}
  const c=catCfg();return c.on?{breed:c.breed,custom:c.breed==='custom'?c.custom:''}:null}
const catRoomKey=()=>VISIT?'room:'+VISIT:roomKey();
const CAT_DAYS=7;
function catRecent(L){const from=Date.now()-CAT_DAYS*864e5,d0=new Date(from);const day0=`${d0.getFullYear()}-${String(d0.getMonth()+1).padStart(2,'0')}-${String(d0.getDate()).padStart(2,'0')}`;
  return (Array.isArray(L)?L:[]).filter(x=>x&&x.id&&(+x.ts?+x.ts>=from:String(x.day||'')>=day0)).length}
// 내 방 기준(친구 방을 구경 중이어도): 최근 7일 스티커 수와 단계
function catMine(){const n=catRecent(lsJ('fridge-chef-stk:'+roomKey(),[]));return {n,st:catStageOf(n)}}
const placedStickerCount=()=>catMine().n;
// 지금 보이는 고양이의 수·단계: 친구 방이면 그 친구가 올린 값, 내 방이면 내 값
function catNow(){const h=VISIT?catHere():null;if(h&&h.n!=null)return {n:h.n,st:h.st};return VISIT?{n:0,st:0}:catMine()}
const catStageOf=n=>{let s=0;CAT_STAGES.forEach((t,i)=>{if(n>=t.min)s=i});return s};
const catSrc=(h,pose)=>h.custom||`img/cats/${h.breed}-${pose}.png`;
const catH=(h,pose)=>h.custom?66:((CAT_SIZE[h.breed]||{})[pose]||[0,66])[1];
const catBig=()=>document.documentElement.dataset.ui==='big';
const catCalm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const CAT={x:28,y:14,f:1,from:null,to:null,t0:0,dur:0,tm:0,mode:'idle',pend:'',hp:0,bt:0,room:''};
const C_X=[16,84],C_Y=[5,30];
function catPos(){if(CAT.to&&CAT.dur){const k=Math.min(1,(Date.now()-CAT.t0)/CAT.dur);return {x:CAT.from.x+(CAT.to.x-CAT.from.x)*k,y:CAT.from.y+(CAT.to.y-CAT.from.y)*k}}return {x:CAT.x,y:CAT.y}}
const catEl=()=>document.querySelector('#townRows .mroom .mr-cat');
const catPose=st=>CAT.hp>Date.now()&&st<2?'happy':CAT.to?CAT_STAGES[st].walk:CAT_STAGES[st].pose;
function catHTML(h,st){const S=CAT_STAGES[st],n=catNow().n;
  return `<button type="button" class="mr-cat st-${S.k}" aria-label="${esc(h.custom?'내 고양이':CAT_NAME[h.breed])} · ${S.n} (최근 7일 음식 스티커 ${n}개). 누르면 말해요"><span class="cat-hop"><span class="cat-body"><img src="${catSrc(h,catPose(st))}" alt="" draggable="false"></span></span><span class="cat-badge">🍙 ${n} · ${S.n}</span></button>`}
function catDraw(){const room=document.querySelector('#townRows .mroom');let el=catEl();const h=catBig()?null:catHere();
  if(!room||!h){el&&el.remove();return}
  const {n,st}=catNow(),S=CAT_STAGES[st],pose=catPose(st);
  if(CAT.room!==catRoomKey()){CAT.room=catRoomKey();CAT.x=20+Math.random()*25;CAT.y=8+Math.random()*14;CAT.to=null}
  if(!el){room.insertAdjacentHTML('beforeend',catHTML(h,st));el=catEl()}
  else{const img=el.querySelector('img'),src=catSrc(h,pose);if(img.getAttribute('src')!==src)img.setAttribute('src',src);
    el.classList.remove('st-slim','st-normal','st-chubby','st-fat');el.classList.add('st-'+S.k);el.querySelector('.cat-badge').textContent=`🍙 ${n} · ${S.n}`}
  el.style.setProperty('--ch',(catH(h,pose)/66).toFixed(3));el.style.setProperty('--sx',S.sx);el.style.setProperty('--sy',S.sy);el.style.setProperty('--cf',CAT.f);
  el.classList.toggle('walk',!!CAT.to);el.classList.toggle('rest',CAT.mode==='rest');el.classList.toggle('show-badge',CAT.bt>Date.now());
  const p=catPos();el.style.transition='none';el.style.setProperty('--cx',p.x.toFixed(2)+'%');el.style.setProperty('--cy',p.y.toFixed(2)+'%');
  if(CAT.to){const left=Math.max(0,CAT.t0+CAT.dur-Date.now());void el.offsetWidth;el.style.transition=`left ${left}ms linear,bottom ${left}ms linear`;el.style.setProperty('--cx',CAT.to.x+'%');el.style.setProperty('--cy',CAT.to.y+'%')}
  if(CAT.pend&&el.offsetParent){const d=CAT.pend;CAT.pend='';setTimeout(()=>catReact(d),250)}}
// 자율 배회: 걷기 · 쉬기 · 두리번
function catNext(wait){clearTimeout(CAT.tm);CAT.tm=setTimeout(catStep,wait)}
function catStep(){const el=catEl();
  if(CAT.to){CAT.x=CAT.to.x;CAT.y=CAT.to.y;CAT.to=null}
  if(!el||document.hidden||catCalm()||!el.offsetParent){CAT.mode='idle';el&&catDraw();catNext(3000);return}
  const S=CAT_STAGES[catNow().st],r=Math.random();
  if(r<.22){CAT.mode='look';catDraw();let k=0;const flip=()=>{if(CAT.mode!=='look')return;CAT.f*=-1;const e=catEl();e&&e.style.setProperty('--cf',CAT.f);if(++k<3)setTimeout(flip,450)};setTimeout(flip,300);catNext(1700);return}
  if(r<.4){CAT.mode='rest';catDraw();catNext(2500+Math.random()*3500);return}
  CAT.mode='walk';const tx=Math.max(C_X[0],Math.min(C_X[1],CAT.x+(Math.random()-.5)*60)),ty=Math.max(C_Y[0],Math.min(C_Y[1],CAT.y+(Math.random()-.5)*18));
  const d=Math.hypot(tx-CAT.x,ty-CAT.y);if(d<3){catNext(800);return}
  CAT.f=tx>CAT.x?-1:1;// 그림이 왼쪽을 보고 있어서, 오른쪽으로 갈 땐 뒤집어요
  CAT.from={x:CAT.x,y:CAT.y};CAT.to={x:+tx.toFixed(1),y:+ty.toFixed(1)};CAT.t0=Date.now();CAT.dur=Math.round(d/(7*S.spd)*1000);catDraw();
  catNext(CAT.dur+600+Math.random()*1800)}
// 리액션: 말풍선 + 하트·음표 + 효과음
function catSay(t,fx){const el=catEl();if(!el)return;el.querySelectorAll('.cat-bub,.cat-fx').forEach(x=>x.remove());const px=catPos().x;el.insertAdjacentHTML('beforeend',`<span class="cat-bub${px<28?' is-l':px>72?' is-r':''}">${esc(t)}</span>`);/* 벽 가까이선 말풍선이 안쪽으로 */
  if(fx)for(let i=0;i<4;i++)el.insertAdjacentHTML('beforeend',`<span class="cat-fx" aria-hidden="true" style="--dx:${(i-1.5)*14}px;--dl:${i*.12}s">${fx[i%fx.length]}</span>`);
  clearTimeout(CAT.bubT);CAT.bubT=setTimeout(()=>{const e=catEl();e&&e.querySelectorAll('.cat-bub,.cat-fx').forEach(x=>x.remove())},2300)}
function catReact(dir){const st=catNow().st,S=CAT_STAGES[st];CAT.bt=Date.now()+2800;catDraw();const el=catEl();if(!el)return;
  el.classList.remove('cat-boing');void el.offsetWidth;el.classList.add('cat-boing');
  if(dir==='up'){playSfx('purr');catSay(['','냠냠! 복실복실해졌다냥','배가 동글동글해졌다냥','뚱냥이 됐다냥!'][st]||'냠냠!',['♥','♪'])}else{playSfx('success');catSay(['날씬해졌다냥!','조금 가벼워졌다냥','살짝 빠졌다냥',''][st]||'가벼워졌다냥',['✦','♪'])}
  setTimeout(()=>{const e=catEl();e&&e.classList.remove('cat-boing');catDraw()},2900)}
function catTap(){const st=catNow().st,L=CAT_LINES[CAT_STAGES[st].k];
  playSfx('meow');CAT.hp=Date.now()+1300;CAT.bt=Date.now()+2300;catDraw();
  const e=catEl();if(e){e.classList.remove('cat-jump');void e.offsetWidth;e.classList.add('cat-jump');setTimeout(()=>{const x=catEl();x&&x.classList.remove('cat-jump')},700)}
  catSay(L[Math.floor(Math.random()*L.length)],st>=2?['♥']:['♪']);setTimeout(catDraw,1350)}
// 스티커 수가 바뀌면 체형 다시 계산 (방마다 기억)
function catSync(){const {st}=catNow(),k=catRoomKey(),M=lsJ(CAT_STK,{})||{};const was=M[k];const mine=catMine();if(mine.n!==CAT.pubN){CAT.pubN=mine.n;typeof publishMyRoom==='function'&&publishMyRoom()}
  if(was!==st){M[k]=st;try{localStorage.setItem(CAT_STK,JSON.stringify(M))}catch(e){}if(was!=null&&catHere()&&!catBig())CAT.pend=st>was?'up':'down'}
  catDraw();catSetPaint()}
document.addEventListener('click',e=>{const c=e.target.closest('#townRows .mr-cat');if(!c)return;e.stopPropagation();catTap()},true);
const _rtCat=renderTown;renderTown=function(){_rtCat.apply(this,arguments);catSync()};
if(typeof stkStore==='function'){const _ssCat=stkStore;stkStore=function(){const r=_ssCat.apply(this,arguments);setTimeout(catSync,0);return r}}
if(typeof renderStk==='function'){const _rsCat=renderStk;renderStk=function(){_rsCat.apply(this,arguments);catSync()}}
const _ssubCat=setSub;setSub=function(){const r=_ssubCat.apply(this,arguments);setTimeout(catSync,60);return r};
addEventListener('storage',e=>{if(e.key&&e.key.startsWith('fridge-chef-stk:'))catSync()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)catDraw()});

/* ── 설정(파티 › 설정): 미니룸 고양이 고르기 ── */
{const pk=document.querySelector('#roomPick'),anchor=(pk&&pk.closest('section'))||$('#pSet');
  anchor.insertAdjacentHTML(anchor.id==='pSet'?'beforeend':'afterend',`<section class="cat-set" id="catSet"><h3 class="t-title">미니룸 고양이</h3>
    <p class="t-caption" id="catNow"></p>
    <label class="cat-on"><input type="checkbox" id="catOn"> 미니룸에 고양이 두기</label>
    <div class="cat-grid" role="radiogroup" aria-label="고양이 품종">${CAT_BREEDS.map(([k,n])=>`<button type="button" role="radio" data-cat="${k}"><img src="img/cats/${k}-sit.png" alt="" loading="lazy"><span>${n}</span></button>`).join('')}
      <button type="button" role="radio" data-cat="custom"><span class="cat-up" id="catCustomImg">＋</span><span>내 고양이</span></button></div>
    <div class="row"><button type="button" class="btn--text" id="catUp">내 고양이 이미지 올리기</button><button type="button" class="btn--text" id="catUpDel" hidden>내 이미지 지우기</button><input type="file" id="catFile" accept="image/*" hidden></div>
    <p class="t-caption cat-rule">최근 7일 동안 붙인 음식 스티커 0~1개 <b>날씬</b> · 2~4개 <b>보통</b> · 5~7개 <b>통통</b> · 8개 이상 <b>뚱냥</b><br>7일이 지난 스티커는 빠지고, 스티커를 지워도 다시 날씬해져요. 놀러 온 친구 화면에도 내 화면과 똑같은 고양이가 보여요.</p></section>`)}
function catSetPaint(){const box=$('#catSet');if(!box)return;const c=catCfg(),{n,st}=catMine(),S=CAT_STAGES[st];
  $('#catOn').checked=c.on;box.classList.toggle('is-off',!c.on);
  box.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.cat===c.breed)));
  $('#catCustomImg').innerHTML=c.custom?`<img src="${c.custom}" alt="">`:'＋';$('#catUpDel').hidden=!c.custom;
  $('#catNow').textContent=`최근 7일 동안 붙인 음식 스티커 ${n}개 · 지금 ${S.n} 체형이에요`}
$('#catSet').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');
  if(b){const c=catCfg();if(b.dataset.cat==='custom'&&!c.custom){playSfx('tap');$('#catFile').click();return}c.breed=b.dataset.cat;c.on=true;if(!catSave(c))return;playSfx('select');fxPop(b);
    catSetPaint();CAT.hp=Date.now()+1200;catDraw();toast(`${b.dataset.cat==='custom'?'내 고양이':CAT_NAME[c.breed]}가 미니룸에 왔어요`);return}
  if(e.target.closest('#catUp')){playSfx('tap');$('#catFile').click();return}
  if(e.target.closest('#catUpDel')){const c=catCfg();c.custom='';if(c.breed==='custom')c.breed='persian';catSave(c);playSfx('reject');catSetPaint();catDraw()}});
$('#catOn').addEventListener('change',e=>{const c=catCfg();c.on=e.target.checked;catSave(c);playSfx(c.on?'select':'reject');catSetPaint();catDraw()});
$('#catFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const fr=new FileReader();
  fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,160/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*k));cv.height=Math.max(1,Math.round(im.height*k));
      cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);let d=cv.toDataURL('image/png');if(d.length>150000)d=cv.toDataURL('image/webp',.9);
      if(d.length>150000||!/^data:image\/(png|webp)/.test(d)){playSfx('error');toast('이미지가 너무 커요. 더 작은 이미지로 해 보세요');return}
      const c=catCfg();c.custom=d;c.breed='custom';c.on=true;c.small='';if(!catSave(c))return;catSmallFix();playSfx('success');toast('내 고양이를 미니룸에 데려왔어요 (배경이 투명한 PNG면 더 예뻐요)');catSetPaint();catDraw()};
    im.onerror=()=>{playSfx('error');toast('이미지를 열지 못했어요')};im.src=fr.result};fr.readAsDataURL(f)});
catSetPaint();catSync();catNext(1200);catSmallFix();
setInterval(()=>{if(!document.hidden)catSync()},30*60*1000);// 7일이 지나 빠지는 스티커도 반영
