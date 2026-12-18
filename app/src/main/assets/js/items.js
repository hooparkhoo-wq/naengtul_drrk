/* ── v246 냉장고 슬롯: 48종 도트 식재료 아이콘 (사용자가 준 시트 그대로, img/items/<키>.png) ──
   · itemKey(이름): 앞말(다진 · 냉동 · 생 …)을 떼고 동의어 표로 키를 찾아요. 정확히 같은 이름 → 끝이 같은 이름(2글자 이상) 순서.
   · 슬롯에는 아이콘 + 수량만. 이름 · 유통기한 D-N · 꺼내기 · 코인 보너스는 눌렀을 때 아래 편집 칸에서.
   · 표에 없는 재료와 부모님 모드는 지금 글자 칸 그대로예요. 그림은 image-rendering:pixelated로만 그려요. */
const ITEM_SYN={
 egg:'계란 달걀 메추리알 노른자 흰자 계란노른자 반숙란 구운계란',
 green_onion:'대파 쪽파 파 실파 송송파',
 onion:'양파 적양파 샬롯 양파채',
 garlic:'마늘 다진마늘 통마늘 깐마늘 마늘종',
 potato:'감자 알감자',
 sweet_potato:'고구마 호박고구마 밤고구마',
 carrot:'당근',
 tofu:'두부 순두부 연두부 부침두부',
 beef:'소고기 쇠고기 차돌박이 우삼겹 불고기 스테이크 등심 안심 양지 갈비 소갈비 채끝 홍두깨',
 pork_belly:'삼겹살 목살 돼지고기 돼지목살 대패삼겹살 앞다리살 항정살 수육 오겹살 돼지앞다리',
 chicken:'닭 닭고기 닭다리 닭가슴살 닭다리살 닭날개 닭봉 생닭 닭안심 닭정육',
 bacon:'베이컨',
 sausage:'소시지 소세지 비엔나 비엔나소시지 핫도그 프랑크소시지',
 ham:'햄 슬라이스햄 프로슈토 잠봉 하몽 샌드위치햄',
 ground_meat:'다짐육 다진고기 다진소고기 다진돼지고기 간고기 갈은고기',
 duck:'오리 오리고기 훈제오리',
 shrimp:'새우 칵테일새우 대하 새우살 냉동새우 깐새우',
 squid:'오징어 한치 주꾸미 쭈꾸미 낙지 갑오징어',
 salmon:'연어 회 생선 광어 고등어 갈치 대구 삼치 연어회 생선회',
 mussel:'홍합 조개 바지락 굴 모시조개 꼬막 가리비',
 crab_stick:'게맛살 맛살 크래미 게살',
 spam:'스팸 런천미트 통조림햄',
 tuna_can:'참치캔 참치 통조림 꽁치캔 고등어캔 참치통조림',
 fish_cake:'어묵 오뎅 어묵바 사각어묵',
 spinach:'시금치 청경채 나물 근대',
 cabbage:'양배추 배추 알배추',
 cucumber:'오이',
 mushroom:'버섯 표고 표고버섯 새송이 새송이버섯 느타리 느타리버섯 팽이 팽이버섯 양송이 양송이버섯',
 zucchini:'애호박 호박 주키니 쥬키니',
 perilla_leaf:'깻잎',
 lettuce:'상추 양상추 로메인 샐러드채소 쌈채소',
 broccoli:'브로콜리',
 soy_sauce:'간장 진간장 국간장 양조간장 맛간장 쯔유',
 jang_pot:'된장 쌈장 청국장',
 gochujang:'고추장',
 oil_bottle:'참기름 들기름 식용유 올리브유 올리브오일 기름 카놀라유 포도씨유',
 kimchi:'김치 깍두기 총각김치 묵은지 열무김치 배추김치',
 rice:'밥 쌀 햇반 찬밥 즉석밥 현미 잡곡',
 noodle:'국수 소면 라면 우동 면 칼국수 당면 냉면 쫄면 중면',
 pasta_dry:'파스타 스파게티 파스타면 펜네 링귀니 푸실리',
 cheese:'치즈 모짜렐라 모짜렐라치즈 체다 체다치즈 슬라이스치즈 파마산 크림치즈 피자치즈',
 milk:'우유 두유 생우유',
 butter:'버터 마가린',
 chili:'고추 청양고추 홍고추 풋고추 페퍼론치노 고춧가루 꽈리고추',
 gim:'김 김밥김 조미김 파래김 김가루',
 curry_powder:'카레 카레가루 고형카레 강황',
 flour:'밀가루 부침가루 튀김가루 전분 감자전분 빵가루 소금 설탕',
 sauce_bottle:'케첩 마요네즈 마요 소스 굴소스 핫소스 스리라차 돈까스소스 머스타드 칠리소스 데리야끼소스 바베큐소스'};
const ITEM_MAP=(()=>{const m=new Map();for(const [k,v] of Object.entries(ITEM_SYN))for(const w of v.split(' '))if(w&&!m.has(w))m.set(w,k);return m})();
const ITEM_LONG=[...ITEM_MAP.keys()].filter(w=>w.length>=2).sort((a,b)=>b.length-a.length);
const ITEM_PRE=/^(다진|냉동|생|채썬|깐|삶은|데친|구운|훈제|국산|수입|유기농|무농약|손질|슬라이스|통)\s*/;
const ITEM_CACHE=new Map();
function itemKey(name){const raw=String(name||'').replace(/\s+/g,'');if(!raw)return '';if(ITEM_CACHE.has(raw))return ITEM_CACHE.get(raw);
  let k=ITEM_MAP.get(raw)||'';if(!k){const s=raw.replace(ITEM_PRE,'');k=ITEM_MAP.get(s)||'';if(!k){for(const w of ITEM_LONG)if(s.endsWith(w)){k=ITEM_MAP.get(w);break}}}
  ITEM_CACHE.set(raw,k);return k}
const itemImg=k=>`img/items/${k}.png`;
const itemBig=()=>document.documentElement.dataset.ui==='big';
/* 슬롯: 아이콘 + 수량만 (표에 없는 재료 · 부모님 모드는 그대로) */
{const _ih=itemHtml;itemHtml=function(x){const h=_ih.apply(this,arguments);try{if(itemBig())return h;const k=itemKey(x);if(!k)return h;const q=st.qty[x]>1?`<i class="q it-q">×${st.qty[x]}</i>`:'';
    return h.replace(/^<button type="button" class="it/,'<button type="button" class="it it-ico').replace(/<span>[\s\S]*<\/button>$/,`<img class="it-img" src="${itemImg(k)}" alt="" loading="lazy" decoding="async">${q}</button>`)}catch(e){return h}}}
/* 편집 칸(눌렀을 때): 아이콘 · 이름 · D-N · 꺼내기 + 임박이면 코인 보너스 안내 */
{const _ri=renderIed;renderIed=function(){_ri.apply(this,arguments);try{const box=$('#ied');if(!box||box.hidden||!openIt)return;const k=itemKey(openIt),h=box.querySelector('.h');
    if(k&&h&&!itemBig()&&!h.querySelector('.it-img'))h.insertAdjacentHTML('afterbegin',`<img class="it-img ied-img" src="${itemImg(k)}" alt="" aria-hidden="true">`);
    const n=dleft(openIt);if(n!==null&&n>=0&&n<=3&&!itemBig()&&typeof coImg==='function'&&!box.querySelector('.ied-coin'))box.querySelector('.row:last-child')&&box.querySelector('.row:last-child').insertAdjacentHTML('beforebegin',`<p class="small ied-coin">${coImg()} 임박 재료예요 · 다 쓰고 「꺼내기」를 누르면 +5코인</p>`)}catch(e){}}}
(function(){const st=document.createElement('style');st.textContent=`
.it-img{width:36px;height:36px;object-fit:contain;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none;display:block}
.it.it-ico:active .it-img{transform:translateY(-2px)}
#ied .h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ied-img{width:32px;height:32px}
.ied-coin{display:flex;align-items:center;gap:4px;margin:6px 0 2px}`;document.head.appendChild(st)})();
try{renderFridge()}catch(e){}

/* ── v247 메이플 인벤토리처럼: 칸마다 네모 슬롯 · 수량은 왼쪽 아래 굵은 숫자 · 빈 슬롯으로 줄 맞추기 · 임박 재료는 왼쪽 위 작은 시계 점 ── */
const INV_S=44,INV_G=3;
function invFill(){try{if(itemBig())return;document.querySelectorAll('#fridge .items').forEach(box=>{box.querySelectorAll('.inv-empty,.empty-s').forEach(x=>x.remove());const n=box.querySelectorAll('.it').length,w=box.clientWidth||INV_S;
    const gt=getComputedStyle(box).gridTemplateColumns;const cols=Math.max(1,gt&&gt!=='none'?gt.split(' ').filter(Boolean).length:Math.floor((w+INV_G)/(INV_S+INV_G))),rows=Math.max(1,Math.ceil(n/cols)),need=rows*cols-n;if(need>0)box.insertAdjacentHTML('beforeend','<span class="inv-empty" aria-hidden="true"></span>'.repeat(need))})}catch(e){}}
{const _rfI=renderFridge;renderFridge=function(){const r=_rfI.apply(this,arguments);invFill();try{document.querySelectorAll('#fridge .it').forEach(b=>{const x=b.dataset.it;const n=dleft(x);b.classList.toggle('inv-soon',n!==null&&n<=3&&n>=0);b.classList.toggle('inv-over',n!==null&&n<0);if(!itemBig()){const q=b.querySelector('.q');if(q)q.textContent=q.textContent.replace(/^×/,'')}})}catch(e){}return r}}
let INV_RT=0;addEventListener('resize',()=>{clearTimeout(INV_RT);INV_RT=setTimeout(invFill,150)});
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #fridge .items{display:grid!important;grid-template-columns:repeat(auto-fill,${INV_S}px)!important;gap:${INV_G}px!important;align-content:start;justify-content:start}
html:not([data-ui=big]) #fridge .it,html:not([data-ui=big]) #fridge .inv-empty{position:relative;box-sizing:border-box;width:${INV_S}px;height:${INV_S}px;min-width:0;margin:0;padding:3px;border:0!important;border-radius:6px;background:#EEEEEE!important;box-shadow:inset 0 0 0 1px #E1E1E1!important;display:grid;place-items:center;overflow:hidden;color:#333;font-size:10px;line-height:1.15;text-align:center;transform:none}
html:not([data-ui=big]) #fridge .it>span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-all;font-size:10px;font-weight:700;letter-spacing:-.3px}
html:not([data-ui=big]) #fridge .it .dd,html:not([data-ui=big]) #fridge .it .lo,html:not([data-ui=big]) #fridge .it .age,html:not([data-ui=big]) #fridge .it [class*="age"]{display:none!important}
html:not([data-ui=big]) #fridge .it .it-img{width:36px;height:36px}
html:not([data-ui=big]) #fridge .items .it i.q{position:absolute!important;left:2px!important;right:auto!important;top:auto!important;bottom:0!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-style:normal!important;font-size:12px!important;font-weight:800!important;line-height:1.1!important;color:#fff!important;opacity:1!important;text-shadow:-1px 0 #333,1px 0 #333,0 -1px #333,0 1px #333,-1px -1px #333,1px 1px #333,-1px 1px #333,1px -1px #333}
html:not([data-ui=big]) #fridge .it.inv-soon::before,html:not([data-ui=big]) #fridge .it.inv-over::before{content:"";position:absolute;left:3px;top:3px;width:6px;height:6px;background:#F2A33A;box-shadow:0 0 0 1px #fff;image-rendering:pixelated}
html:not([data-ui=big]) #fridge .it.inv-over::before{background:#E5484D}
html:not([data-ui=big]) #fridge .it.on{box-shadow:inset 0 0 0 2px var(--accent-point,#38E8C6)!important;background:#F7F7F7!important}
html:not([data-ui=big]) #fridge .it:active{background:#E6E6E6!important}
html:not([data-ui=big]) #fridge .it.drop{animation:invDrop .3s steps(3) 1}
@keyframes invDrop{0%{transform:translateY(-6px)}100%{transform:translateY(0)}}`;document.head.appendChild(st)})();
setTimeout(()=>{try{renderFridge()}catch(e){}},50);
/* ── v248 모든 재료를 48종 그림 안에서 분류(글자 칸 없음) · 칸/아이콘 더 작게 · 필터 버튼 · FRIDGE · 「냉장고 채우기」 글자 숨김 ──
   순서: 동의어 표(itemKey) → 낱말 무리(ITEM_GUESS) → 과일·채소는 색 → 칸(단백질 · 냉장·가공 · 밥·면·빵 · 채소칸 · 양념) 기본 그림 */
const ITEM_GUESS=[
 [/(떡|곤약|가래떡)/,'fish_cake'],[/(빵|베이글|또띠아|토르티야|바게트|크루아상|반죽|만두피|만두|교자|춘권|시리얼|오트밀|그래놀라)/,'flour'],
 [/(요거트|요구르트|생크림|휘핑|연유|크림$|음료|주스|생수|탄산|커피|차$)/,'milk'],
 [/(문어|멸치|건새우|북어|황태|진미채|쥐포|노가리|먹태|오징어채)/,'squid'],[/(전복|소라|가리비|관자|멍게|해삼|우렁)/,'mussel'],[/(게$|꽃게|대게|킹크랩|랍스터)/,'shrimp'],[/(명란|날치알|연어알|성게|알$)/,'salmon'],
 [/(미역|다시마|파래|톳|매생이)/,'gim'],[/(칠면조)/,'duck'],[/(돼지|족발|보쌈|곱창|막창|순대|항정|등갈비)/,'pork_belly'],[/(양고기|램|소고기|육포|고기|육$)/,'beef'],[/(닭|치킨)/,'chicken'],
 [/(맛술|미림|식초|와인|청주|소주|맥주|꿀|물엿|올리고당|시럽|잼|액젓|까나리|참치액|매실|술$|청$)/,'oil_bottle'],
 [/(후추|깨|시나몬|계피|조미료|다시다|맛소금|스톡|육수|분말|가루$|견과|땅콩|아몬드|호두|잣|캐슈|피스타치오|콩$|팥|녹두)/,'curry_powder'],
 [/(마요|소스|드레싱|머스터드|머스타드|살사|페스토|스프레드|와사비|겨자)/,'sauce_bottle'],
 [/(콩나물|숙주|부추|미나리|달래|냉이|고사리|도라지|봄동|얼갈이|열무)/,'spinach'],[/(바질|파슬리|로즈마리|타임|민트|고수|루꼴라|케일|허브|쑥갓|치커리)/,'perilla_leaf'],
 [/(생강)/,'garlic'],[/(^무$|무우|연근|우엉|토란|콜라비|순무|비트|마$)/,'potato'],
 /* 과일 · 채소는 색으로 */
 [/(토마토|파프리카|피망|딸기|체리|사과|자두|석류|라즈베리|크랜베리|홍고추)/,'chili'],[/(아보카도|가지|오크라|아스파라거스|키위|라임|청포도|올리브|샤인머스캣|풋|그린)/,'zucchini'],
 [/(귤|오렌지|자몽|망고|감$|단호박|살구|복숭아|천도)/,'carrot'],[/(레몬|바나나|파인애플|옥수수|참외|유자|배$|멜론)/,'cheese'],[/(포도|블루베리|자색|적채|비트)/,'sweet_potato'],[/(수박|양배추)/,'cabbage'],
 [/(초콜릿|과자|아이스크림|젤리|사탕|디저트)/,'butter']];
const ITEM_ZONE={p:'beef',c:'tofu',g:'rice',v:'lettuce',d:'sauce_bottle'};
function itemKeyAll(x){const k=itemKey(x);if(k)return k;const s=String(x||'').replace(/\s+/g,'');for(const [re,kk] of ITEM_GUESS)if(re.test(s))return kk;let z='c';try{z=zoneOf(x)}catch(e){}return ITEM_ZONE[z]||'tofu'}
{const _ih2=itemHtml;itemHtml=function(x){const h=_ih2.apply(this,arguments);try{if(itemBig()||/it-ico/.test(h))return h;const k=itemKeyAll(x);const q=st.qty[x]>1?`<i class="q it-q">×${st.qty[x]}</i>`:'';
    return h.replace(/^<button type="button" class="it/,'<button type="button" class="it it-ico').replace(/<span>[\s\S]*<\/button>$/,`<img class="it-img" src="${itemImg(k)}" alt="" loading="lazy" decoding="async">${q}</button>`)}catch(e){return h}}}
{const _ri2=renderIed;renderIed=function(){_ri2.apply(this,arguments);try{const box=$('#ied'),h=box&&box.querySelector('.h');if(!h||itemBig()||!openIt||h.querySelector('.it-img'))return;h.insertAdjacentHTML('afterbegin',`<img class="it-img ied-img" src="${itemImg(itemKeyAll(openIt))}" alt="" aria-hidden="true">`)}catch(e){}}}
try{if(!itemBig())st.view='all'}catch(e){}
(function(){const st2=document.createElement('style');st2.textContent=`
html:not([data-ui=big]) #fview,html:not([data-ui=big]) #fridge .fr-top,html:not([data-ui=big]) .side>h2{display:none!important}
html:not([data-ui=big]) #fridge .items{grid-template-columns:repeat(auto-fill,34px)!important;gap:3px!important}
html:not([data-ui=big]) #fridge .it,html:not([data-ui=big]) #fridge .inv-empty{width:34px!important;height:34px!important;padding:2px!important;border-radius:5px!important}
html:not([data-ui=big]) #fridge .it .it-img{width:27px!important;height:27px!important}
html:not([data-ui=big]) #fridge .items .it i.q{font-size:10px!important;left:1px!important}
html:not([data-ui=big]) #fridge .it.inv-soon::before,html:not([data-ui=big]) #fridge .it.inv-over::before{width:5px;height:5px;left:2px;top:2px}`;document.head.appendChild(st2)})();
setTimeout(()=>{try{renderFridge()}catch(e){}},60);
/* ── v249 음식 아이콘을 누르면 메이플 아이템 정보창처럼 ──
   어두운 반투명 상자 · 가운데 흰 이름 · 주황 부제(D-N · 보관) · 왼쪽 아이콘 칸 + 오른쪽 주황 설명(바로 되는 메뉴 · 코인 보너스)
   · [수량] [보관] [유통기한] · 꺼내기/닫기. 버튼은 예전 편집 칸과 같은 data-* 라 기능은 그대로예요. 밖을 누르면 닫혀요.
   (부모님 모드는 예전 편집 칸 그대로) · 「재료 목록에서 골라 넣기」 · 「기본 양념은…」 글자 숨김 */
let IT_RECT=null,IT_OPENT=0;
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#fridge [data-it]');if(b)IT_RECT=b.getBoundingClientRect()},true);
function itTipRecipes(x){try{const L=(typeof lastRec!=='undefined'&&lastRec&&lastRec.length?lastRec:ALL().map(ev)).filter(e=>!e.reqMiss.length&&e.used.includes(x));return L.map(e=>e.r.name).filter((n,i,a)=>a.indexOf(n)===i)}catch(e){return []}}
{const _ri3=renderIed;renderIed=function(){_ri3.apply(this,arguments);try{const box=$('#ied');box.classList.remove('it-tip');if(itemBig()||!box||box.hidden||!openIt)return;const x=openIt,n=dleft(x),a=st.added[x],k=itemKeyAll(x);
    const locN=(LOCS.find(l=>l[0]===locOf(x))||[])[1]||'냉장',R=itTipRecipes(x);
    if(!box.classList.contains('it-tip-was')||box.dataset.it!==x){IT_OPENT=Date.now()}box.dataset.it=x;box.classList.add('it-tip','it-tip-was');
    box.innerHTML=`<p class="tt-name">${esc(x)}</p><p class="tt-sub">${n===null?'유통기한 없음':ddTxt(n)} · ${esc(locN)} 보관</p>${a?`<p class="tt-sub2">(넣은 날 ${esc(a.slice(5).replace('-','.'))})</p>`:''}
      <hr class="tt-hr"><div class="tt-main"><span class="tt-ico"><img class="it-img" src="${itemImg(k)}" alt=""></span><div class="tt-desc">
        <p>${R.length?`이 재료로 바로 만들 수 있는 메뉴 <b>${R.length}</b>개`:'지금 이 재료로 바로 되는 메뉴는 없어요'}</p>${R.length?`<p class="tt-dim">${R.slice(0,3).map(esc).join(' · ')}${R.length>3?' …':''}</p>`:''}
        ${n!==null&&n>=0&&n<=3&&typeof coImg==='function'?`<p>${coImg()} 다 쓰고 꺼내면 +5코인</p>`:''}${n!==null&&n<0?'<p class="tt-warn">유통기한이 지났어요</p>':''}</div></div>
      <hr class="tt-hr"><p class="tt-h">[수량]</p><div class="tt-row"><button type="button" class="tt-b" data-qty="-1" aria-label="수량 줄이기">−</button><b class="tt-v">${st.qty[x]||1}</b><button type="button" class="tt-b" data-qty="1" aria-label="수량 늘리기">＋</button></div>
      <p class="tt-h">[보관]</p><div class="tt-row">${LOCS.map(([kk,nn])=>`<button type="button" class="tt-b" data-loc="${kk}" aria-pressed="${locOf(x)===kk}">${nn}</button>`).join('')}</div>
      <p class="tt-h">[유통기한]</p><div class="tt-row"><input type="date" id="iedDate" class="tt-date" value="${esc(st.exp[x]||'')}" aria-label="유통기한">${[1,3,7].map(d=>`<button type="button" class="tt-b" data-plus="${d}">+${d}일</button>`).join('')}<button type="button" class="tt-b" data-clr="1">지우기</button></div>
      <div class="tt-row tt-end"><button type="button" class="tt-b tt-out" data-out="1">꺼내기</button><button type="button" class="tt-b" data-close="1">닫기</button></div>`;
    /* 누른 아이콘 근처에 띄워요(화면 밖으로 안 나가게) */const w=Math.min(300,innerWidth-24);box.style.width=w+'px';const r=IT_RECT;let left=r?r.left+r.width/2-w/2:(innerWidth-w)/2;left=Math.max(12,Math.min(innerWidth-w-12,left));box.style.left=left+'px';
    const top=r?r.bottom+6:120;box.style.top=Math.max(8,Math.min(innerHeight-box.offsetHeight-8,top))+'px';if(r&&r.bottom+6+box.offsetHeight>innerHeight-8&&r.top-6-box.offsetHeight>8)box.style.top=(r.top-6-box.offsetHeight)+'px'}catch(e){}}}
document.addEventListener('click',e=>{const box=$('#ied');if(!box||box.hidden||!box.classList.contains('it-tip'))return;if(box.contains(e.target)||(e.target.closest&&e.target.closest('#fridge [data-it]')))return;openIt=null;try{renderFridge()}catch(x){}},true);
addEventListener('scroll',()=>{if(Date.now()-IT_OPENT<700)return;const box=$('#ied');if(box&&!box.hidden&&box.classList.contains('it-tip')){openIt=null;try{renderFridge()}catch(x){}}},{passive:true});
(function(){const st3=document.createElement('style');st3.textContent=`
html:not([data-ui=big]) #pick,html:not([data-ui=big]) .side .basic{display:none!important}
#ied.it-tip{position:fixed!important;z-index:9990!important;display:block!important;margin:0!important;padding:10px 12px 12px!important;border-radius:8px!important;background:rgba(40,44,52,.95)!important;border:1px solid rgba(255,255,255,.28)!important;color:#fff!important;font-size:12.5px;line-height:1.5;box-shadow:none!important;clip-path:none!important;max-height:calc(100vh - 16px);overflow:auto}
#ied.it-tip *{color:inherit}
#ied.it-tip>*,#ied.it-tip>*+*{margin-top:0!important;margin-bottom:0!important}#ied.it-tip p{margin:0!important;line-height:1.45!important}#ied.it-tip .tt-hr{margin:7px 0!important}#ied.it-tip .tt-h{margin-top:6px!important}#ied.it-tip .tt-end{margin-top:10px!important}#ied.it-tip .tt-date{width:auto!important;max-width:140px;flex:none}
#ied.it-tip p{margin:0}
#ied.it-tip .tt-name{text-align:center;font-weight:800;font-size:15px;color:#fff!important}
#ied.it-tip .tt-sub,#ied.it-tip .tt-sub2{text-align:center;color:#F5B547!important}
#ied.it-tip .tt-hr{border:0;border-top:1px solid rgba(255,255,255,.22);margin:8px 0}
#ied.it-tip .tt-main{display:flex;gap:10px;align-items:flex-start}
#ied.it-tip .tt-ico{flex:none;width:60px;height:60px;display:grid;place-items:center;border-radius:4px;background:linear-gradient(#cfd4dc,#aeb5bf);box-shadow:inset 0 0 0 1px rgba(255,255,255,.5)}
#ied.it-tip .tt-ico .it-img{width:48px;height:48px;image-rendering:pixelated}
#ied.it-tip .tt-desc{color:#F5B547!important;display:grid;gap:3px}#ied.it-tip .tt-desc p{color:#F5B547!important}#ied.it-tip .tt-desc b{color:#fff!important}#ied.it-tip .tt-dim{color:#d9c08a!important;font-size:11.5px}#ied.it-tip .tt-warn{color:#ff8a8a!important}
#ied.it-tip .tt-h{color:#F5B547!important;margin-top:6px!important;font-size:12px}
#ied.it-tip .tt-row{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:3px}
#ied.it-tip .tt-b{appearance:none;border:1px solid rgba(255,255,255,.3)!important;background:rgba(255,255,255,.08)!important;color:#fff!important;box-shadow:none!important;border-radius:5px;padding:3px 8px;font:inherit;font-size:12px;cursor:pointer;line-height:1.4}
#ied.it-tip .tt-b[aria-pressed=true]{background:#F5B547!important;color:#222!important;border-color:#F5B547!important}
#ied.it-tip .tt-b:active{background:rgba(255,255,255,.22)}
#ied.it-tip .tt-v{min-width:22px;text-align:center}
#ied.it-tip .tt-date{background:rgba(255,255,255,.1)!important;color:#fff!important;border:1px solid rgba(255,255,255,.3)!important;border-radius:5px;padding:2px 6px;font:inherit;font-size:12px;color-scheme:dark}
#ied.it-tip .tt-end{justify-content:flex-end;margin-top:10px}#ied.it-tip .tt-out{border-color:#ff9a9a;color:#ffd0d0}`;document.head.appendChild(st3)})();
/* v254: 냉장고에서 재료를 누를 때 화면이 깜빡이지 않게 — 재료 · 날짜가 그대로면 냉장고 칸을 다시 그리지 않고, 고른 칸 표시와 정보 창만 바꿔요.
   (정보 창으로 화면을 움직이는 스크롤도 막아요) */
let IT_SIG='';
function itSig(){try{return JSON.stringify([[...st.ing],st.exp,st.qty,st.loc,st.added,st.view||'all',PARTY.id?PARTY.members:0,itemBig(),new Date().toDateString()])}catch(e){return String(Math.random())}}
{const _rfF=renderFridge;renderFridge=function(){const s=itSig(),fr=$('#fridge');
  if(s===IT_SIG&&fr&&fr.querySelector('.fr')){try{fr.querySelectorAll('.it[data-it]').forEach(b=>b.classList.toggle('on',b.dataset.it===openIt));renderIed();return}catch(e){}}
  IT_SIG=s;return _rfF.apply(this,arguments)}}
{const box=$('#ied');if(box){const _siv=box.scrollIntoView;box.scrollIntoView=function(){if(this.classList.contains('it-tip'))return;return _siv.apply(this,arguments)}}}
