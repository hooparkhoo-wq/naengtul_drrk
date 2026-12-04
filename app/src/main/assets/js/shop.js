/* 냉털 셰프 — 상점
   · 코디: 오늘의 추천(매일 바뀜) · 랜덤 박스 · 피팅룸
   · 꾸미기: 파티 마을(식단 일정 탭)에 놓는 소품
   · 부스트: 미션 보상 코인 2배 */
const DECOR=[['plant','작은 화분',80],['flowers','꽃밭',90],['post','우체통',100],['bench','나무 벤치',120],['lamp2','가로등',150],['tent','캠핑 텐트',200]];
const BOOSTS=[['b1','코인 2배 · 24시간',150,24],['b3','코인 2배 · 3일',380,72]];
let shopCat='wear',boxArm='',buyArm='';
const ownsDecor=k=>CO.decor&&CO.decor.includes(k);
const daySeed=()=>{const d=ymd(today());let h=7;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;return h};
function pickToday(){let h=daySeed();const rnd=()=>(h=(h*1103515245+12345)>>>0)/4294967296;const pool=AVATAR.ITEMS.filter(i=>!owns(i));const out=[];
  while(out.length<9&&pool.length){out.push(pool.splice(Math.floor(rnd()*pool.length),1)[0])}return out}
const pill=(p,arm)=>`<span class="ppill">${pxi('coin')}${arm?'한 번 더!':p}</span>`;
// 두 번 눌러야 사지는 버튼(실수로 코인 쓰는 것 방지)
function arm(key){if(buyArm===key){buyArm='';return true}buyArm=key;renderShop();setTimeout(()=>{if(buyArm===key){buyArm='';if(TAB==='shop')renderShop()}},3000);return false}
function renderShop(){renderCoinOnly();
  $('#shopCats').innerHTML=[['wear','코디'],['decor','꾸미기'],['boost','부스트']].map(([k,n])=>`<button type="button" data-cat="${k}" aria-pressed="${shopCat===k}">${n}</button>`).join('');
  const w=$('#shopWear'),d=$('#shopDecor'),b=$('#shopBoost');w.hidden=shopCat!=='wear';d.hidden=shopCat!=='decor';b.hidden=shopCat!=='boost';
  if(shopCat==='wear'){
    $('#boxes').innerHTML=[['boxG',60,'옷 랜덤 박스'],['boxO',120,'장식 랜덤 박스']].map(([k,p,n])=>`<button type="button" data-box="${k}" aria-label="${n} ${p}코인">${pxi(k)}<span class="bxn">${n}</span>${pill(p,buyArm===k)}</button>`).join('');
    const L=pickToday();$('#shopGrid').innerHTML=L.length?L.map(it=>`<button type="button" data-pick="${it.id}" aria-label="${esc(it.name)} 입어 보기">${it.price>=110?`<span class="burst">${pxSvg(PXM.burst)}</span>`:''}${AVATAR.svg({...MYAVA,[it.slot]:it.id},120,it.name)}<span class="nm">${esc(it.name)}</span>${pill(it.price)}</button>`).join(''):'<p class="small" style="grid-column:1/-1;text-align:center">모든 아이템을 모았어요!</p>'}
  if(shopCat==='decor')$('#decorGrid').innerHTML=DECOR.map(([k,n,p])=>`<button type="button" data-decor="${k}" aria-label="${n}">${pxi(k)}<span class="nm">${n}</span>${ownsDecor(k)?'<span class="ppill own">보유 · 마을에 있어요</span>':pill(p,buyArm==='d'+k)}</button>`).join('');
  if(shopCat==='boost')$('#boostGrid').innerHTML=`<p class="small">미션 보상을 받을 때 코인이 2배로 들어와요.${boostOn()?` 지금 사용 중 (${new Date(CO.boostUntil).getMonth()+1}.${new Date(CO.boostUntil).getDate()} ${String(new Date(CO.boostUntil).getHours()).padStart(2,'0')}시까지)`:''}</p>`+BOOSTS.map(([k,n,p])=>`<button type="button" class="boostrow" data-boost="${k}">${pxi('boost')}<span class="nm">${n}</span>${pill(p,buyArm==='b'+k)}</button>`).join('')}
function renderCoinOnly(){if($('#shopCoin'))$('#shopCoin').innerHTML=pxi('coin')+`<span>${CO.coin}</span>`}
function pay(p){if(CO.coin<p){toast(`코인이 ${p-CO.coin}개 모자라요`);return false}CO.coin-=p;saveCo();renderCoin();return true}
$('#pgShop').addEventListener('click',e=>{const t=e.target;const c=t.closest('[data-cat]'),p=t.closest('[data-pick]'),bx=t.closest('[data-box]'),dc=t.closest('[data-decor]'),bo=t.closest('[data-boost]');
  if(c){shopCat=c.dataset.cat;buyArm='';renderShop();return}
  if(t.closest('#fitBtn')){openClo();return}
  if(p){const it=AVATAR.BYID.get(p.dataset.pick);openClo();draft[it.slot]=it.id;cloTab=it.slot;renderClo();return}
  if(bx){const k=bx.dataset.box,price=k==='boxG'?60:120;const pool=AVATAR.ITEMS.filter(i=>!owns(i)&&(k==='boxO'?i.slot==='acc':i.slot!=='acc'));
    if(!pool.length){toast('이 박스의 아이템을 모두 모았어요');return}
    if(CO.coin<price){toast(`코인이 ${price-CO.coin}개 모자라요`);return}
    if(!arm(k))return;if(!pay(price))return;
    const it=pool[Math.floor(Math.random()*pool.length)];CO.owned.push(it.id);saveCo();toast(`${it.name} 획득!`);renderShop();openClo();draft[it.slot]=it.id;cloTab=it.slot;renderClo();return}
  if(dc){const k=dc.dataset.decor;if(ownsDecor(k)){go('party');return}const d=DECOR.find(x=>x[0]===k);
    if(CO.coin<d[2]){toast(`코인이 ${d[2]-CO.coin}개 모자라요`);return}if(!arm('d'+k))return;if(!pay(d[2]))return;
    CO.decor=[...(CO.decor||[]),k];saveCo();toast(`${d[1]}을(를) 마을에 놓았어요`);renderShop();return}
  if(bo){const b=BOOSTS.find(x=>x[0]===bo.dataset.boost);if(CO.coin<b[2]){toast(`코인이 ${b[2]-CO.coin}개 모자라요`);return}if(!arm('b'+b[0]))return;if(!pay(b[2]))return;
    CO.boostUntil=Math.max(Date.now(),CO.boostUntil||0)+b[3]*3600e3;saveCo();toast('코인 2배 부스터 시작!');renderShop()}});
