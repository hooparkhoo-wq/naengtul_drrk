/* 냉털 셰프 — 미션 · 코인 · 요리 완료
   일간/주간 미션은 하루·한 주 횟수 제한이 있고, 도전 미션은 한 번만 깰 수 있어요. */
// ---- 미션 · 코인 ----
const CK='fridge-chef-coins';
let CO={};try{CO=JSON.parse(localStorage.getItem(CK)||'{}')||{}}catch(e){CO={}}
CO={coin:0,ready:{},boostUntil:0,decor:[],done:{},day:'',dc:{},wk:'',wc:{},seen:[],cooked:{},used:[],owned:[],cooks:0,wdisc:0,wcooks:0,pw:null,...CO};
const saveCo=()=>{try{localStorage.setItem(CK,JSON.stringify(CO))}catch(e){}};
const MSEC=[['냉장고 관리 미션','핵심 행동'],['요리 미션','가장 중요한 보상'],['절약 및 환경 미션','앱의 정체성과 연결']];
const MIS=[['first_fridge',0,'첫 냉장고 등록',30,'once'],['ing5',0,'식재료 5개 등록',20,'once'],['ing10',0,'식재료 10개 등록',30,'once'],['ing20',0,'식재료 20개 등록',50,'once'],
  ['new_ing',0,'새로운 식재료 등록',5,'day',10],['exp_in',0,'유통기한 입력',5,'day',5],['urg_reg',0,'유통기한 임박 식재료 등록',10,'day',3],['stock',0,'냉장고 재고 업데이트',10,'day',1],
  ['tidy',0,'냉장고 정리 완료 (지난 재료 정리)',20,'day',1],['empty',0,'냉장고 비우기 챌린지 완료',50,'week',1],
  ['first_rec',1,'첫 레시피 추천받기',10,'once'],['fav',1,'추천 레시피 저장',5,'day',5],['first_cook',1,'첫 요리 완성',50,'once'],['cook',1,'요리 완료 체크',20,'day',3],
  ['new_rec',1,'새로운 레시피 도전',15,'day',3],['new_used',1,'처음 사용하는 식재료로 요리',15,'day',3],['use3',1,'3가지 식재료 활용 요리',20,'day',2],['use5',1,'5가지 식재료 활용 요리',30,'day',2],
  ['leftover',1,'남은 재료로 요리 완성',25,'day',2],['photo',1,'직접 만든 요리 사진 등록',20,'day',1],
  ['use_urg',2,'유통기한 임박 재료 사용',20,'day',3],['save_waste',2,'버려질 뻔한 재료 활용',30,'day',2],['consume3',2,'냉장고 재료 3개 이상 소진',30,'day',2],
  ['plan3',2,'식단표 3일 이상 채우기',20,'week',1],['plan_cook',2,'식단대로 요리하기',25,'day',1],['no_exp',2,'유통기한 지난 재료 없는 날',10,'day',1],
  ['zero_waste',2,'일주일 동안 버린 재료 0개',50,'week',1],['reuse',2,'같은 재료로 또 요리하기',15,'day',1],['party',2,'함께 쓰기 파티 시작',30,'once'],['party2',2,'파티원과 냉장고 같이 쓰기',30,'once']];
const MI=Object.fromEntries(MIS.map(m=>[m[0],m]));
const MDESC={first_fridge:'냉장고에 첫 재료를 넣어요.',ing5:'냉장고에 재료 5개를 채워요.',ing10:'냉장고에 재료 10개를 채워요.',ing20:'냉장고에 재료 20개를 채워요.',new_ing:'처음 보는 재료를 냉장고에 넣어요.',exp_in:'재료에 유통기한을 적어요.',urg_reg:'3일 안에 끝나는 재료를 등록해요.',stock:'냉장고 재료를 넣거나 빼서 최신으로 맞춰요.',tidy:'유통기한 지난 재료를 모두 정리해요.',empty:'재료 5개 이상을 요리로 다 써서 냉장고를 비워요.',
 first_rec:'추천 메뉴를 처음 열어 봐요.',fav:'마음에 드는 레시피를 ★ 저장해요.',first_cook:'처음으로 \'다 만들었어요\'를 눌러요.',cook:'요리를 완성하고 체크해요.',new_rec:'한 번도 안 만든 레시피를 만들어요.',new_used:'처음 써 보는 재료로 요리해요.',use3:'냉장고 재료 3가지 이상으로 요리해요.',use5:'냉장고 재료 5가지 이상으로 요리해요.',leftover:'부족한 재료 없이 있는 것만으로 만들어요.',photo:'완성한 요리 사진을 남겨요.',
 use_urg:'3일 안에 끝나는 재료로 요리해요.',save_waste:'내일까지인 재료를 살려서 요리해요.',consume3:'요리하면서 재료 3개 이상을 다 써요.',plan3:'일주일 식단표를 3일 이상 채워요.',plan_cook:'오늘 식단에 넣은 메뉴를 만들어요.',no_exp:'유통기한 지난 재료 없이 하루를 시작해요.',zero_waste:'지난주에 버린 재료가 하나도 없어요.',reuse:'전에 썼던 재료로 또 요리해요.',party:'가족·친구와 냉장고를 같이 쓰기 시작해요.',party2:'파티원이 2명 이상 모여요.'};
function misProg(m){const [id,,,,type,cap]=m;const tgt={ing5:5,ing10:10,ing20:20}[id];if(type==='once'){if(CO.done[id])return 1;if(tgt)return Math.min(1,st.ing.size/tgt);if(id==='party2')return PARTY.id?.5:0;return 0}const bag=type==='day'?CO.dc:CO.wc;return Math.min(1,(bag[id]||0)/cap)}
const owns=it=>!!it&&(it.price===0||AVATAR.DEFAULT[it.slot]===it.id||CO.owned.includes(it.id));
const draftCost=()=>{if(!draft)return 0;let c=0;for(const [k] of AVATAR.SLOTS){const it=AVATAR.BYID.get(draft[k]);if(it&&!owns(it))c+=it.price}return c};
const wkKey=()=>{const d=today();const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return ymd(d)};
function roll(){const d=ymd(today());if(CO.day!==d){CO.day=d;CO.dc={}}const w=wkKey();if(CO.wk!==w){if(CO.wk)CO.pw={disc:CO.wdisc||0,cooks:CO.wcooks||0};CO.wk=w;CO.wc={};CO.wdisc=0;CO.wcooks=0}}
let toastQ=[],toastT=null;
function toast(t){toastQ.push(t);clearTimeout(toastT);const el=$('#coinToast');el.innerHTML=toastQ.slice(-3).map(t=>`<span class="pxi" style="width:18px;height:18px;vertical-align:-3px">${pxSvg(PXM.coin)}</span> ${esc(t)}`).join('<br>');el.classList.add('on');toastT=setTimeout(()=>{el.classList.remove('on');toastQ=[]},2600)}
// 미션을 끝내면 보상이 '받기 대기'에 쌓여요. 미션 탭에서 받기를 눌러야 코인이 들어와요.
function award(id){roll();const m=MI[id];if(!m)return 0;const [,,name,c,type,cap]=m;
  if(type==='once'){if(CO.done[id])return 0;CO.done[id]=1}
  else{const bag=type==='day'?CO.dc:CO.wc;if((bag[id]||0)>=cap)return 0;bag[id]=(bag[id]||0)+1}
  CO.ready[id]=(CO.ready[id]||0)+1;saveCo();toast(`미션 완료! ${name}`);renderCoin();return c}
const boostOn=()=>(CO.boostUntil||0)>Date.now();
function claim(id){const m=MI[id];const n=CO.ready[id]||0;if(!m||!n)return 0;const c=m[3]*n*(boostOn()?2:1);delete CO.ready[id];CO.coin+=c;saveCo();return c}
function claimAll(){let t=0;for(const id of Object.keys(CO.ready))t+=claim(id);if(t)toast(`+${t} 코인 받았어요`);renderCoin();return t}
const readyCnt=()=>Object.values(CO.ready).reduce((a,b)=>a+b,0);
function renderCoin(){const h=pxi('coin')+`<span>${CO.coin}</span>`;['#cloCoin','#shopCoin'].forEach(s=>{if($(s))$(s).innerHTML=h});if($('#misCoin'))$('#misCoin').innerHTML=pxi('coin')+CO.coin;
  const d=$('#misDot');if(d)d.hidden=!readyCnt();if(typeof TAB!=='undefined'&&TAB==='mission')renderMis();if(typeof TAB!=='undefined'&&TAB==='shop'&&typeof renderShop==='function')renderShop()}
function misState(m){const [id,,,,type,cap]=m;if(type==='once')return CO.done[id]?['완료',1]:['1회',0];const bag=type==='day'?CO.dc:CO.wc;const n=bag[id]||0;return [`${type==='day'?'오늘':'이번 주'} ${n}/${cap}`,n>=cap]}
let misView='day';
const MV=[['day','일간','day'],['week','주간','week'],['once','도전','once']];
function renderMis(){roll();$('#misCoin').innerHTML=pxi('coin')+CO.coin;const rc=readyCnt();
  const chips=`<div class="mchips">${MV.map(([k,n])=>{const c=MIS.filter(m=>m[4]===k&&CO.ready[m[0]]).length;return `<button type="button" data-mv="${k}" aria-pressed="${misView===k}">${n}${c?`<i>${c}</i>`:''}</button>`}).join('')}</div>`;
  const all=rc?`<button type="button" class="claimall" data-claimall="1">${pxi('coin')} 보상 ${rc}개 모두 받기${boostOn()?' (2배!)':''}</button>`:'';
  const boost=boostOn()?`<p class="boostnote">${pxi('boost')} 코인 2배 부스터 사용 중 · ${new Date(CO.boostUntil).getMonth()+1}.${new Date(CO.boostUntil).getDate()} ${String(new Date(CO.boostUntil).getHours()).padStart(2,'0')}시까지</p>`:'';
  $('#misList').innerHTML=chips+boost+all+MSEC.map(([t,tag],i)=>{const L=MIS.filter(m=>m[1]===i&&m[4]===misView);if(!L.length)return '';return `<div class="mis-sec2">${t}<em>${tag}</em></div>`+L.map(m=>{const [st_,done]=misState(m);const pr=misProg(m);const r=CO.ready[m[0]]||0;
    return `<div class="mcard${done?' done':''}${r?' ready':''}"><span class="pxi">${badge(i,done)}</span><div><b>${esc(m[2])}</b><p>${esc(MDESC[m[0]]||'')} <span class="rw">+${m[3]} · ${st_}</span></p><div class="bar"><i style="width:${Math.round(pr*100)}%"></i></div></div>${r?`<button type="button" class="claim" data-claim="${m[0]}">받기${r>1?' ×'+r:''}</button>`:`<span class="pxi mst">${pxSvg(done?PXM.check:PXM.spark)}</span>`}</div>`}).join('')}).join('')}
$('#misList').addEventListener('click',e=>{const v=e.target.closest('[data-mv]'),c=e.target.closest('[data-claim]'),a=e.target.closest('[data-claimall]');
  if(v){misView=v.dataset.mv;renderMis();return}
  if(c){const n=claim(c.dataset.claim);if(n)toast(`+${n} 코인 받았어요`);renderCoin();renderMis();return}
  if(a){claimAll();renderMis()}});
// 냉장고 변화 감지
const snap=()=>({ing:new Set(st.ing),exp:{...st.exp}});
let SNAP=snap(),cooking=false,favN=FAV.size;
const dl=v=>v&&/^\d{4}-\d{2}-\d{2}$/.test(v)?Math.round((new Date(v+'T00:00:00')-today())/864e5):null;
function coinTick(){
  if(applying){SNAP=snap();favN=FAV.size;return}
  const added=[...st.ing].filter(x=>!SNAP.ing.has(x)),removed=[...SNAP.ing].filter(x=>!st.ing.has(x));
  const expCh=Object.keys(st.exp).filter(k=>st.ing.has(k)&&st.exp[k]&&st.exp[k]!==SNAP.exp[k]);
  if(added.length){award('first_fridge');if(st.ing.size>=5)award('ing5');if(st.ing.size>=10)award('ing10');if(st.ing.size>=20)award('ing20');
    for(const x of added)if(!CO.seen.includes(x)){CO.seen.push(x);if(CO.seen.length>500)CO.seen.shift();award('new_ing')}}
  for(const k of expCh){award('exp_in');const n=dleft(k);if(n!==null&&n>=0&&n<=3)award('urg_reg')}
  if(removed.length&&!cooking){const bad=removed.filter(x=>{const n=dl(SNAP.exp[x]);return n!==null&&n<0});
    if(bad.length){roll();CO.wdisc=(CO.wdisc||0)+bad.length;saveCo();if(![...st.ing].some(x=>{const n=dleft(x);return n!==null&&n<0}))award('tidy')}}
  if(added.length||removed.length||expCh.length)award('stock');
  if(FAV.size>favN)award('fav');favN=FAV.size;
  if(st.sel)award('first_rec');
  if(Object.values(planWin()).filter(v=>v.length).length>=3)award('plan3');
  SNAP=snap();
}
const _render=render;render=function(){_render.apply(this,arguments);try{coinTick()}catch(e){}};
const _renderParty=renderParty;renderParty=function(){_renderParty.apply(this,arguments);try{if(PARTY.id)award('party');if(PARTY.id&&PARTY.members>=2)award('party2')}catch(e){}};
// 요리 완료
let cookPhoto=false;
function cookPanel(e){const u=e.used;return `<div class="cookp"><b>맛있게 만들었나요? 🪙 코인을 받아요</b>${u.length?`<span class="small">다 써서 냉장고에서 뺄 재료를 골라 주세요.</span><div class="cl">${u.map(x=>`<label><input type="checkbox" data-cuse="${esc(x)}">${esc(x)}</label>`).join('')}</div>`:'<span class="small">냉장고 재료를 쓰지 않은 메뉴예요.</span>'}
  <input type="file" accept="image/*" capture="environment" id="cookPh" hidden><button type="button" class="btn2" data-cph="1">${cookPhoto?'📷 사진 남김 ✓':'📷 요리 사진 남기기'}</button>
  <button type="button" class="add" data-cookdone="1">요리 완료!</button></div>`}
function cookDone(e,rm){
  roll();const r=e.r,used=e.used;
  const urg=used.filter(x=>{const n=dleft(x);return n!==null&&n<=3}),near=used.filter(x=>{const n=dleft(x);return n!==null&&n<=1});
  const firstUse=used.filter(x=>!CO.used.includes(x)),again=used.some(x=>CO.used.includes(x));
  const newRec=!CO.cooked[r.id],inPlan=(PLAN[ymd(today())]||[]).map(planRid).includes(r.id),before=st.ing.size;
  cooking=true;rm.forEach(removeIng);
  award('first_cook');award('cook');if(newRec)award('new_rec');if(firstUse.length)award('new_used');
  if(used.length>=3)award('use3');if(used.length>=5)award('use5');if(!e.reqMiss.length)award('leftover');
  if(urg.length)award('use_urg');if(near.length)award('save_waste');if(rm.length>=3)award('consume3');
  if(inPlan)award('plan_cook');if(again&&CO.cooks>0)award('reuse');if(before>=5&&st.ing.size===0)award('empty');
  CO.cooked[r.id]=(CO.cooked[r.id]||0)+1;for(const x of used)if(!CO.used.includes(x))CO.used.push(x);if(CO.used.length>500)CO.used=CO.used.slice(-500);
  CO.cooks++;CO.wcooks=(CO.wcooks||0)+1;saveCo();save();
  cookPick=false;cookPhoto=false;note=`${r.name} 완성! 수고했어요.${rm.length?` 다 쓴 재료 ${rm.length}개를 냉장고에서 뺐어요.`:''}`;
  renderCats();render();cooking=false;SNAP=snap();
}
$('#detail').addEventListener('click',ev_=>{const t=ev_.target;
  if(t.closest('[data-cookopen]')){cookPick=!cookPick;cookPhoto=false;render();return}
  if(t.closest('[data-cph]')){$('#cookPh').click();return}
  if(t.closest('[data-cookdone]')&&st.sel){const r=findR(st.sel);if(!r)return;const rm=[...document.querySelectorAll('[data-cuse]:checked')].map(i=>i.dataset.cuse).filter(x=>st.ing.has(x));cookDone(ev(r),rm)}});
$('#detail').addEventListener('change',ev_=>{if(ev_.target.id==='cookPh'&&ev_.target.files&&ev_.target.files[0]){cookPhoto=true;award('photo');const s=document.querySelector('[data-cph]');if(s)s.textContent='📷 사진 남김 ✓'}});
function coinBoot(){roll();
  if(CO.pw){if(CO.pw.cooks>0&&CO.pw.disc===0)award('zero_waste');CO.pw=null;saveCo()}
  if(st.ing.size>=3&&![...st.ing].some(x=>{const n=dleft(x);return n!==null&&n<0}))award('no_exp');
  SNAP=snap();favN=FAV.size;renderCoin()}
