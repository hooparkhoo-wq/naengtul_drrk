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

/* ── v154 소셜 레시피 필터: 메뉴추천 필터와 같은 모양 ──
   [전체 · 재료 100%만] 칩 한 줄 + 「⏱ 시간 · 난이도 · 종류   필터 ›」 접이식 (최대 조리시간 · 난이도 · 종류)
   · 'fridge-chef-ig-filter' = {ready, t(10~95, 95=시간 무관), d:[난이도], off:[끈 종류]} · 필터를 켜면 최근 30개 안에서 찾아요 */
const IGF_DIFF=['하','중','상'];
let IGF=(()=>{try{const o=JSON.parse(localStorage.getItem('fridge-chef-ig-filter')||'{}');return {ready:!!o.ready,t:Math.min(95,Math.max(10,+o.t||95)),d:Array.isArray(o.d)&&o.d.length?o.d.filter(x=>IGF_DIFF.includes(x)):[...IGF_DIFF],off:Array.isArray(o.off)?o.off.filter(x=>CUIS.includes(x)):[]}}catch(e){return {ready:false,t:95,d:[...IGF_DIFF],off:[]}}})();
let IGF_ON=false;const igfActive=()=>IGF.ready||IGF.t<95||IGF.d.length<3||IGF.off.length>0;
const igfSave=()=>{try{localStorage.setItem('fridge-chef-ig-filter',JSON.stringify(IGF))}catch(e){}};
function igfOk(r){if(!r)return false;if(IGF.off.length&&IGF.off.includes(cuisOf(r)))return false;if(IGF.t<95&&(+r.time||0)>IGF.t)return false;if(IGF.d.length<3&&!IGF.d.includes(r.diff))return false;
  if(IGF.ready){try{if(ev(r).reqMiss.length)return false}catch(e){return false}}return true}
function igfSum(){return `⏱ ${IGF.t>=95?'시간 무관':IGF.t+'분 이내'} · 난이도 ${IGF.d.join('·')} · ${IGF.off.length?CUIS.filter(k=>!IGF.off.includes(k)).join('·'):'종류 전부'}`}
function igfPaint(){const st0=$('#igStat');if(!st0)return;let f=$('#igTools');const old=$('#igFilt');old&&old.remove();
  if(!f){f=document.createElement('div');f.id='igTools';f.className='rtools ig-tools';st0.insertAdjacentElement('afterend',f);
    f.innerHTML=`<div class="modes"><button type="button" class="mode" data-igm="all">전체</button><button type="button" class="chip full-only" data-igm="ready">재료 100%만</button></div>
      <details class="rfold" id="igFold"><summary><span class="rf-sum" id="igfSum"></span><span class="rf-arr" aria-hidden="true">필터 ›</span></summary>
      <div class="filters"><label class="f">최대 조리시간 <span id="igTv" class="small"></span><input type="range" id="igTime" min="10" max="95" step="5"></label>
        <div><div style="font-weight:600;font-size:14px;margin-bottom:6px">난이도</div><div class="row" id="igDiffs">${IGF_DIFF.map(k=>`<label class="tool"><input type="checkbox" data-igd="${k}">${k}</label>`).join('')}</div></div>
        <div><div style="font-weight:600;font-size:14px;margin-bottom:6px">종류</div><div class="row" id="igCuis">${CUIS.map(k=>`<label class="tool"><input type="checkbox" data-igc="${k}">${k}</label>`).join('')}</div></div></div></details>`;
    f.addEventListener('click',e=>{const b=e.target.closest('[data-igm]');if(!b)return;IGF.ready=b.dataset.igm==='ready'?!IGF.ready:false;igfSave();playSfx('tap');igRender()});
    f.addEventListener('input',e=>{if(e.target.id==='igTime'){IGF.t=+e.target.value;$('#igTv').textContent=IGF.t>=95?'시간 무관':IGF.t+'분';$('#igfSum').textContent=igfSum()}});
    f.addEventListener('change',e=>{const t=e.target;if(t.id==='igTime'){igfSave();igRender();return}
      if(t.dataset.igd){const k=t.dataset.igd;IGF.d=t.checked?[...new Set([...IGF.d,k])]:IGF.d.filter(x=>x!==k);if(!IGF.d.length){IGF.d=[k];t.checked=true;playSfx('error');toast('난이도는 하나 이상 골라 주세요');return}}
      if(t.dataset.igc){const k=t.dataset.igc;IGF.off=t.checked?IGF.off.filter(x=>x!==k):[...new Set([...IGF.off,k])];if(IGF.off.length>=CUIS.length){IGF.off=IGF.off.filter(x=>x!==k);t.checked=true;playSfx('error');toast('종류는 하나 이상 골라 주세요');return}}
      igfSave();playSfx('tap');igRender()})}
  f.hidden=!igAccts().length&&!igPosts().length;
  const m=f.querySelectorAll('[data-igm]');m[0].classList.toggle('on',!IGF.ready);m[0].setAttribute('aria-pressed',!IGF.ready);m[1].setAttribute('aria-pressed',IGF.ready);
  const tm=$('#igTime');if(tm&&document.activeElement!==tm)tm.value=IGF.t;$('#igTv').textContent=IGF.t>=95?'시간 무관':IGF.t+'분';
  f.querySelectorAll('[data-igd]').forEach(i=>i.checked=IGF.d.includes(i.dataset.igd));f.querySelectorAll('[data-igc]').forEach(i=>i.checked=!IGF.off.includes(i.dataset.igc));
  $('#igfSum').textContent=igfSum()}
{const _cr=igCardR;igCardR=function(p){const r=_cr.apply(this,arguments);if(IGF_ON&&igfActive()&&!igfOk(r))return null;return r}}
{const _ir=igRender;igRender=function(){const m=IG_MORE;if(igfActive())IG_MORE=true;IGF_ON=true;let x;try{x=_ir.apply(this,arguments)}finally{IGF_ON=false;IG_MORE=m}
  try{igfPaint();const F=$('#igFeed');if(F){F.querySelector('.igf-none')&&F.querySelector('.igf-none').remove();if(igfActive()&&igPosts().length&&!F.querySelector('.ig-card'))F.insertAdjacentHTML('afterbegin','<p class="t-caption igf-none">이 조건에 맞는 소셜 레시피가 없어요.</p>')}}catch(e){}return x}}
try{igRender()}catch(e){}

/* ── v154 메뉴추천 순서: 재료가 많이 맞는 소셜 레시피를 앞으로 · 「다른 메뉴 추천」을 누르면 이미 본 메뉴는 뒤로, 비슷한 메뉴(이름 끝이 같은 것)는 이어서 안 나오게 ── */
const REC_SEEN=new Map();
const recTail=r=>String(r&&r.name||'').replace(/\s+/g,'').slice(-2);
{const _dv2=diversify;diversify=function(list){const out=_dv2.apply(this,arguments);if(st.mode==='fav'||!Array.isArray(out)||out.length<3)return out;
  const soc=e=>typeof isSocR==='function'&&isSocR(e.r);
  const sc=(e,i)=>-i+(soc(e)?5+Math.min(8,e.used.length*1.6)-e.reqMiss.length*3:0)-(REC_SEEN.get(e.r.id)||0)*30+rnd('x'+e.r.id)*6;
  const S=out.map((e,i)=>({e,s:sc(e,i)})).sort((a,b)=>b.s-a.s);const res=[],tails=new Map();
  while(S.length){let bi=0,bs=-1e9;for(let i=0;i<Math.min(S.length,20);i++){const v=S[i].s-(tails.get(recTail(S[i].e.r))||0)*9;if(v>bs){bs=v;bi=i}}const x=S.splice(bi,1)[0];res.push(x.e);const t=recTail(x.e.r);tails.set(t,(tails.get(t)||0)+1)}
  return res}}
document.addEventListener('click',e=>{if(!e.target.closest('#shuf'))return;document.querySelectorAll('#ready .card').forEach((c,i)=>{if(i>=6)return;const id=c.dataset.id||(c.querySelector('[data-id]')||{}).dataset?.id;if(id)REC_SEEN.set(id,(REC_SEEN.get(id)||0)+1)})},true);
