/* ── v148 메뉴추천 필터: 한식 · 양식 · 중식 · 일식 · 분식 · 기타 ──
   · 메뉴 이름(과 재료)으로 종류를 짐작해요. 모르면 한식으로 봐요.
   · 고른 종류만 「바로 만들 수 있는 요리」 · 「조금만 더하면」에 나와요(검색 · 즐겨찾기는 그대로).
   · 꺼 둔 종류는 'fridge-chef-cuis-off'에 기억해요.
   그리고 · 미니홈피 위 「우리 냉장고 마을」 · 소셜 탭 「팔로우 · 가져온 레시피」 글자는 숨기고,
          「영상 자동재생」 버튼은 아래 탭 ⚙ 설정 창으로 옮겨요. */
const CUIS=['한식','양식','중식','일식','분식','기타'];
const CUIS_RE=[
  ['분식',/(떡볶이|라볶이|김밥|순대|어묵|오뎅|쫄면|라면|핫도그|주먹밥|컵밥|떡꼬치|튀김$)/],
  ['중식',/(짜장|짬뽕|탕수육|마파|깐풍|유린기|고추잡채|꿔바로우|마라|훠궈|딤섬|양장피|팔보채|동파육|라조기|깐쇼|칠리새우|멘보샤|토마토달걀볶음|토달볶|중화)/],
  ['일식',/(초밥|스시|라멘|우동|돈부리|규동|부타동|텐동|가츠동|오야코동|사케동|카츠|돈까스|돈가스|소바|타코야끼|오코노미|야키소바|데리야끼|미소|낫토|오니기리|차슈|가라아게|규카츠|텐푸라|스키야키|샤브샤브|일본식|카레)/],
  ['기타',/(팟타이|쌀국수|분짜|나시고랭|똠양|반미|월남쌈|커리|난$|탄두리|타코|부리또|퀘사디아|케밥|후무스|팔라펠)/],
  ['양식',/(파스타|스파게티|리조또|그라탕|피자|스테이크|샐러드|샌드위치|샌디치|토스트|브런치|버거|오믈렛|수프|스프|크림|로제|알리오|카르보나라|라자냐|뇨끼|베이글|포카치아|바게트|치아바타|브루스케타|감바스|팬케이크|와플|키쉬|빠에야|프리타타|에그베네딕트|잠봉뵈르|라구|마카로니|맥앤치즈|미트볼|폭립|바베큐|bbq)/i]];
function cuisOf(r){const n=String(r&&r.name||'').replace(/\s+/g,'');for(const [k,re] of CUIS_RE)if(re.test(n))return k;return '한식'}
let CUIS_OFF=new Set((()=>{try{const a=JSON.parse(localStorage.getItem('fridge-chef-cuis-off')||'[]');return Array.isArray(a)?a.filter(x=>CUIS.includes(x)):[]}catch(e){return []}})());
const cuisOk=r=>!CUIS_OFF.size||!CUIS_OFF.has(cuisOf(r));
(function(){const D=$('#diffs');const box=D&&D.parentNode&&D.parentNode.parentNode;if(!box||$('#cuis'))return;
  const w=document.createElement('div');w.innerHTML='<div style="font-weight:600;font-size:14px;margin-bottom:6px">종류</div><div class="row" id="cuis"></div>';box.appendChild(w);cuisPaint();
  $('#cuis').addEventListener('change',e=>{const k=e.target.dataset.cuis;if(!k)return;e.target.checked?CUIS_OFF.delete(k):CUIS_OFF.add(k);if(CUIS_OFF.size>=CUIS.length){CUIS_OFF.delete(k);e.target.checked=true;playSfx('error');toast('종류는 하나 이상 골라 주세요');return}
    try{localStorage.setItem('fridge-chef-cuis-off',JSON.stringify([...CUIS_OFF]))}catch(x){}playSfx('tap');render()})})();
function cuisPaint(){const c=$('#cuis');if(c)c.innerHTML=CUIS.map(k=>`<label class="tool"><input type="checkbox" data-cuis="${k}" ${CUIS_OFF.has(k)?'':'checked'}>${k}</label>`).join('')}
{const _dv=diversify;diversify=function(list){return _dv.call(this,st.mode==='fav'?list:(list||[]).filter(e=>e&&e.r&&cuisOk(e.r)))}}
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{const s=$('#rfSum');if(s&&CUIS_OFF.size)s.textContent+=` · ${CUIS.filter(k=>!CUIS_OFF.has(k)).join('·')}`}catch(e){}return x}}

/* 영상 자동재생 → ⚙ 설정 창 */
(function(){const b=$('#socAP'),sh=document.querySelector('#setOv .set-sheet');if(!b||!sh||$('#setAPSec'))return;
  const sec=document.createElement('section');sec.className='set-sec';sec.id='setAPSec';sec.setAttribute('aria-labelledby','setAPT');
  sec.innerHTML='<h3 id="setAPT">소셜 영상 자동재생</h3><p class="t-caption">소셜 탭에서 인스타 · 유튜브 영상이 소리 없이 저절로 재생돼요.</p><div class="set-chips"></div>';
  const first=sh.querySelector('.set-sec');first?first.insertAdjacentElement('afterend',sec):sh.appendChild(sec);sec.querySelector('.set-chips').appendChild(b);b.classList.remove('soc-apbtn')})();
try{render()}catch(e){}

/* ── v151 소셜 레시피 필터: 종류(한식 · 양식 …) + 「재료 100%」 ──
   · 소셜 피드 위 한 줄 칩. 고른 조건에 맞는 레시피 카드만 보여요(필터를 켜면 최근 30개 안에서 찾아요).
   · 'fridge-chef-ig-filter' = {c:'전체'|종류, ready:true|false} */
let IGF=(()=>{try{const o=JSON.parse(localStorage.getItem('fridge-chef-ig-filter')||'{}');return {c:CUIS.includes(o.c)?o.c:'전체',ready:!!o.ready}}catch(e){return {c:'전체',ready:false}}})();
let IGF_ON=false;const igfActive=()=>IGF.c!=='전체'||IGF.ready;
function igfOk(r){if(!r)return false;if(IGF.c!=='전체'&&cuisOf(r)!==IGF.c)return false;if(IGF.ready){try{if(ev(r).reqMiss.length)return false}catch(e){return false}}return true}
function igfPaint(){const st0=$('#igStat');if(!st0)return;let f=$('#igFilt');if(!f){f=document.createElement('div');f.id='igFilt';f.className='ig-filt';st0.insertAdjacentElement('afterend',f)}
  f.hidden=!igAccts().length;f.innerHTML=['전체',...CUIS].map(k=>`<button type="button" class="mode${IGF.c===k?' on':''}" data-igfc="${k}" aria-pressed="${IGF.c===k}">${k}</button>`).join('')+`<button type="button" class="mode${IGF.ready?' on':''}" data-igfr aria-pressed="${IGF.ready}">재료 100%</button>`}
{const _cr=igCardR;igCardR=function(p){const r=_cr.apply(this,arguments);if(IGF_ON&&igfActive()&&!igfOk(r))return null;return r}}
{const _ir=igRender;igRender=function(){const m=IG_MORE;if(igfActive())IG_MORE=true;IGF_ON=true;let x;try{x=_ir.apply(this,arguments)}finally{IGF_ON=false;IG_MORE=m}
  try{igfPaint();const F=$('#igFeed');if(F){F.querySelector('.igf-none')&&F.querySelector('.igf-none').remove();if(igfActive()&&igPosts().length&&!F.querySelector('.ig-card'))F.insertAdjacentHTML('afterbegin','<p class="t-caption igf-none">이 조건에 맞는 소셜 레시피가 없어요.</p>')}}catch(e){}return x}}
document.addEventListener('click',e=>{const b=e.target.closest('#igFilt button');if(!b)return;if(b.dataset.igfc)IGF.c=b.dataset.igfc;else IGF.ready=!IGF.ready;
  try{localStorage.setItem('fridge-chef-ig-filter',JSON.stringify(IGF))}catch(x){}playSfx('tap');igRender()});
try{igRender()}catch(e){}
