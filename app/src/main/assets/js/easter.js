/* ── 이스터에그 4가지: 화면은 그대로, 눌렀을 때만 소소한 재미 ──
   ① 방치된 재료의 '조용한 항의' 말풍선   (냉장고 탭 · 방치 뱃지 붙은 재료)
   ② 미니룸 숨은 자리 연타 → 도트 파티클 + 고양이가 쳐다봐요
   ③ 음식 스티커 개수별 칭호 칩 (단계가 오르면 반짝 + 축하)
   ④ 음식 스티커 톡톡 → 통통 튀고 반짝 + 「이 메뉴 레시피 보기」
   누른 횟수·시간은 화면에만 잠깐 기억하고, 칭호 단계만 방마다 'fridge-chef-stktitle'에 저장해요. */
const EG_BIG=()=>document.documentElement.dataset.ui==='big';
const egPick=a=>a[Math.floor(Math.random()*a.length)];

/* ① 방치된 재료의 조용한 항의 */
const EG_GRUMBLE={
  base:['나 아직 여기 살아있어요...','오늘 저녁엔 꼭 써줄 거지...?','냉장고 구석에서 기다리는 중...','이쯤 되면 반가운 얼굴이지?','저 기억하시죠...?','문 열 때마다 설레는 중...'],
  old:['저 여기서 화석 되는 중이에요...','발굴되기 전에 꺼내 주세요...','냉장고 고인물 등극 직전...'],
  대파:['파송송 할 날만 기다려요...','라면에라도 넣어 주세요...'],양파:['울리지 않을게요, 써 주세요...','볶으면 달달해요, 진짜로...'],
  두부:['찌개 한 번만... 부탁해요...','물에 퉁퉁 불어 가는 중...'],스팸:['밥 한 공기만 있으면 돼요...','통조림이라 버티는 중...'],
  계란:['프라이 하나면 끝나요...','깨질 듯 말 듯 기다리는 중...'],김치:['볶음밥이면 딱인데...','시어 가는 중... 찌개 각?'],
  우유:['날짜 한 번만 봐 주세요...','시리얼이랑 친해지고 싶어요...']};
let EG_TAP={x:'',t:0,n:0};
function egGrumble(chip,x,days){const L=[...(EG_GRUMBLE[x]||[]),...(days>=7?EG_GRUMBLE.old:[]),...EG_GRUMBLE.base];
  document.querySelectorAll('.eg-bub').forEach(b=>b.remove());const r=chip.getBoundingClientRect();
  const b=document.createElement('div');b.className='eg-bub';b.textContent=egPick(L);b.setAttribute('role','status');document.body.appendChild(b);
  const w=b.offsetWidth,left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2));b.style.left=left+'px';b.style.top=Math.max(8,r.top-b.offsetHeight-8)+'px';
  b.style.setProperty('--ax',Math.max(12,Math.min(w-12,r.left+r.width/2-left))+'px');playSfx('meow');setTimeout(()=>b.classList.add('out'),1900);setTimeout(()=>b.remove(),2300)}
document.addEventListener('click',e=>{if(EG_BIG())return;const c=e.target.closest('.it[data-it]');if(!c||!c.querySelector('.age'))return;const x=c.dataset.it,now=Date.now();
  if(EG_TAP.x===x&&now-EG_TAP.t<1200)EG_TAP.n++;else EG_TAP={x,t:now,n:1};EG_TAP.t=now;
  if(EG_TAP.n>=2||Math.random()<.35){const d=typeof ageDays==='function'?ageDays(x)||0:0;setTimeout(()=>{const ch=document.querySelector(`.it[data-it="${CSS.escape(x)}"]`)||c;egGrumble(ch,x,d)},40)}},true);
addEventListener('scroll',()=>document.querySelectorAll('.eg-bub').forEach(b=>b.remove()),{passive:true});

/* ② 미니룸 숨은 자리 (방 크기에 대한 %: 왼쪽 위 벽 모서리 · 오른쪽 위 · 오른쪽 아래 바닥 구석) */
const EG_SPOTS=[{k:'lt',x:[0,17],y:[0,24]},{k:'rt',x:[83,100],y:[0,24]},{k:'rb',x:[83,100],y:[80,100]}];
const EG_CATLINE=['거기 뭐 있냥?','반짝인다냥!','킁킁...','뭐지뭐지냥?','나도 볼래냥!'];
let EG_SP={k:'',t:0,n:0};
function egBurst(room,px,py){for(let i=0;i<7;i++){const s=document.createElement('span');s.className='eg-pt';s.textContent=egPick(['★','♥','♪','✦']);
    const a=(-90+(i-3)*28)*Math.PI/180,d=26+Math.random()*22;s.style.left=px+'%';s.style.top=py+'%';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');
    s.style.setProperty('--c',egPick(['#ff6f91','#ffc94d','#7cd4ff','var(--accent-point)']));s.style.animationDelay=(i*25)+'ms';room.appendChild(s);setTimeout(()=>s.remove(),1000)}
  playSfx('purr')}
function egCatLook(px,py){if(typeof CAT==='undefined'||typeof catEl!=='function'||!catEl())return;const p=catPos();CAT.to=null;CAT.x=p.x;CAT.y=p.y;CAT.mode='look';
  CAT.f=px>p.x?-1:1;catDraw();setTimeout(()=>catSay(egPick(EG_CATLINE),['?','♪']),180);catNext(2800)}
document.addEventListener('pointerdown',e=>{const room=e.target.closest('#townRows .mroom');if(!room||e.target.closest('.slot,.mr-cat,button,a'))return;
  const R=room.getBoundingClientRect(),px=(e.clientX-R.left)/R.width*100,py=(e.clientY-R.top)/R.height*100;
  const sp=EG_SPOTS.find(s=>px>=s.x[0]&&px<=s.x[1]&&py>=s.y[0]&&py<=s.y[1]);if(!sp){EG_SP.n=0;return}const now=Date.now();
  if(EG_SP.k===sp.k&&now-EG_SP.t<900)EG_SP.n++;else EG_SP={k:sp.k,t:now,n:1};EG_SP.t=now;
  if(EG_SP.n>=3){EG_SP.n=0;egBurst(room,px,py);egCatLook(px,100-py)}},true);

/* ③ 음식 스티커 칭호 */
const EG_TITLES=[[0,'첫 요리 스티커를 붙여보세요'],[1,'집밥 기록 시작!'],[3,'오늘도 냉장고 털기 성공!'],[6,'자취방 요리 연구가'],[10,'야식 장인 등극']];
const egTitleLv=n=>{let l=0;EG_TITLES.forEach((t,i)=>{if(n>=t[0])l=i});return l};
function egTitlePaint(){const head=document.querySelector('#stkSec .stk-head');if(!head||typeof stkList!=='function')return;let el=$('#stkTitle');
  if(!el){head.insertAdjacentHTML('afterend','<p class="stk-title"><span class="chip eg-title" id="stkTitle"></span></p>');el=$('#stkTitle')}
  const n=stkList().length,lv=egTitleLv(n),txt=EG_TITLES[lv][1];if(el.textContent!==txt)el.textContent=txt;el.dataset.lv=lv;
  const k=typeof roomKey==='function'?roomKey():'me',M=lsJ('fridge-chef-stktitle',{})||{},was=M[k];
  if(was!==lv){M[k]=lv;try{localStorage.setItem('fridge-chef-stktitle',JSON.stringify(M))}catch(x){}
    if(was!=null&&lv>was){el.classList.remove('eg-shine');void el.offsetWidth;el.classList.add('eg-shine');playSfx('success');toast(`🎉 칭호 업! 「${txt}」`);setTimeout(()=>el.classList.remove('eg-shine'),1600)}}}
if(typeof renderStk==='function'){const _rsEg=renderStk;renderStk=function(){const r=_rsEg.apply(this,arguments);egTitlePaint();return r}}

/* ④ 음식 스티커 톡톡 → 통통 + 반짝 + 미니 말풍선 */
let EG_STK={id:'',t:0,n:0};
function egTipClose(){document.querySelectorAll('.eg-tip').forEach(t=>t.remove())}
document.addEventListener('click',e=>{
  const gr=e.target.closest('.eg-tip [data-egrec]'),view=e.target.closest('.eg-tip [data-egview]');
  if(gr){const q=gr.dataset.egrec;egTipClose();playSfx('select');go('recipe');const i=$('#rq');if(i){i.value=q;onRQ()}setTimeout(()=>{const s=$('#srch');s&&s.scrollIntoView({block:'start'})},80);return}
  if(view){const id=view.dataset.egview;egTipClose();playSfx('select');stkOpenView(id);return}
  const t=e.target.closest('#stkBoard [data-stk]');if(!t){if(!e.target.closest('.eg-tip'))egTipClose();return}
  e.preventDefault();e.stopImmediatePropagation();const id=t.dataset.stk,s=stkList().find(x=>x.id===id);if(!s)return;
  // 같은 스티커를 1.2초 간격 안으로 5번 연달아 누르면 숨은 블로그 초안 작성기 (부모님 모드 제외)
  const now2=Date.now();if(EG_STK.id===id&&now2-EG_STK.t<1200)EG_STK.n++;else EG_STK={id,t:now2,n:1};EG_STK.t=now2;
  if(EG_STK.n>=5&&!EG_BIG()&&typeof blogOpen==='function'){EG_STK.n=0;egTipClose();t.classList.remove('eg-boing');void t.offsetWidth;t.classList.add('eg-boing');blogOpen(id);return}
  if(EG_STK.n>=2){t.classList.add('eg-spark');setTimeout(()=>t.classList.remove('eg-spark'),600)}
  t.classList.remove('eg-boing');void t.offsetWidth;t.classList.add('eg-boing');setTimeout(()=>t.classList.remove('eg-boing'),700);playSfx('tap');
  const name=String(s.name||'').trim(),r=t.getBoundingClientRect();egTipClose();
  const tip=document.createElement('div');tip.className='eg-tip';tip.innerHTML=`${name?`<b>${esc(name)}</b>`:''}<button type="button" class="chip" data-egview="${esc(id)}">크게 보기</button>${name?`<button type="button" class="chip eg-go" data-egrec="${esc(name)}">이 메뉴 레시피 보기</button>`:''}`;
  document.body.appendChild(tip);const w=tip.offsetWidth;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';
  const top=r.top-tip.offsetHeight-8;tip.style.top=(top>8?top:r.bottom+8)+'px';clearTimeout(window.__egTip);window.__egTip=setTimeout(egTipClose,5000)},true);
addEventListener('scroll',egTipClose,{passive:true});
egTitlePaint();
