/* ── 숨은 이스터에그: 블로그 초안 작성기 (음식 스티커 5번 연타) ──
   · 트리거: 음식 스티커 컬렉션의 스티커를 짧게 5번 연달아 누르면 열려요 (2~4번째는 통통·반짝, easter.js ④와 이어져요). 부모님 모드에서는 안 열려요.
   · 양식: 「외식 맛집 방문기」(기본) / 「집밥 양식」 → 톤 칩 · 입력 칸 · 찍어야 할 사진 5컷 · 본문 구조가 같이 바뀌어요.
   · 문체: '드르륵의자' 블로그(담백한 ~했습니다/~했어요/~더라구요 기록체 + 짧은 한 줄 드립 + 착석 후기/오늘의 해먹는 밥 + 한 줄 평 + 해시태그).
     「말투 메모」 칸에 내 글 문장을 붙여 넣으면, 짧은 문장을 골라 드립 자리에 함께 섞어요.
   · 가게 정보: 카카오맵에서 이름이 정확히 맞는 한 곳일 때만 자동으로 채워요 (아래 blogFind 참고)
   · 사진: 칸마다 여러 장(최대 10장, 촬영을 여러 번 · 앨범에서 여러 장 골라 넣기 · ‹로 순서 바꾸기). 슬롯마다 촬영 / 앨범 / 붙여넣기(Ctrl+V). 긴 변 900px JPEG로 줄여 저장. 스티커 사진은 대표 음식 컷 슬롯에 자동으로 들어가요.
   · 본문의 [사진 1: …] ~ [사진 5: …] 자리에 순서대로 맞춰 놓아요. 복사 · .md/.txt 저장 · 사진 저장 · 초안 저장/불러오기.
   · 저장: 'fridge-chef-blog' = {cur:지금 초안, saved:[최근 5개]} */

/* ── 드르륵의자 문체 상수 ── */
const BLOG_STYLE={
  intro:{visit:['이번에는 {where}에 있는 {shop}에 다녀왔습니다.','이번에는 {where} 근처 {shop}에 다녀왔습니다.'],
    home:['이번 해먹는 밥은 {menu}입니다.']},
  hookVisit:{base:['{menu1} 생각이 나서 다녀왔습니다.','메뉴 고민을 하기 싫을 때는 아는 맛이 최고입니다.','오늘의 목적지는 {shop}입니다.'],
    value:['요즘 밖에서 메뉴 두세 가지를 주문하면 생각보다 가격이 꽤 나오잖아요.','지갑도 배도 둘 다 챙기고 싶은 날이었습니다.','오늘도 점심값 방어에 나섰습니다.'],
    mood:['오래된 가게 특유의 분위기가 먼저 반겨주는 곳이었습니다.','문 열고 들어가는 순간부터 분위기가 마음에 들었습니다.','이런 곳은 맛도 맛이지만 분위기를 먹으러 가는 거죠.']},
  drip:['전체적으로 무난하게 맛있었습니다.','맛있는거 옆에 맛있는거~','{menu1ga} 빠지면 조금 섭섭하죠.','메뉴 고민을 하기 싫을 때는 다 시키면 됩니다.','이제 먹어도 돼?','접시 하나에 맛있는 것들의 정상회담이 열렸습니다.','뭐 어쩌라고. 맛있는데.'],
  dripHome:['오늘도 점심값 방어에 나섰습니다.','오늘도 과거의 저에게 감사하며 먹겠습니다.','{menu1ga} 빠지면 조금 섭섭하잖아요.','화려하진 않아도 이런 한 끼가 든든하더라구요.','냉장고 속 재료들도 오늘 드디어 빛을 봤습니다.'],
  close:{visit:'🪑 착석 후기',home:'🪑 오늘의 해먹는 밥'},
  tags:{visit:['#내돈내산','#드르륵의자'],home:['#해먹는밥','#집밥기록','#자취요리','#드르륵의자']}
};
const BLOG_TONES={visit:[['base','드르륵의자 기본 후기'],['value','가성비·회식/모임 톤'],['mood','분위기·노포 탐방 톤']],
  home:[['base','드르륵의자 해먹는 밥'],['prep','직장인 밀프랩·도시락 톤'],['special','특별한 날 집밥 톤']]};
const BLOG_SHOTS={visit:[['매장 전경·분위기','매장 외관/내부와 테이블·분위기 한 컷'],['매장 정보·메뉴판','가게 입구/위치 안내와 메뉴판·진열 컷'],['상차림·메인 세팅','주문한 메뉴와 기본찬·곁들임이 담긴 컷'],['조리/메인 근접샷','불판/그릇 위 대표 메뉴 비주얼·식감 클로즈업'],['한입·곁들임/마무리','젓가락/숟가락 한 입 샷, 곁들임(찌개/술/리필 등) 또는 마무리 컷']],
  home:[['완성 한 상·도시락','차려낸 밥상 전체 컷 또는 밀프랩 도시락 용기 컷'],['재료·손질 컷','오늘 꺼낸 재료·고기/채소·양념 손질 전후 컷'],['조리 과정 1','팬/냄비에서 볶거나 끓이는 조리 현장 컷'],['조리 과정 2','함께 곁들이는 반찬/국/찌개 또는 마무리 조리 컷'],['한 젓가락·마무리','플레이팅/한 입 샷 또는 식사 마무리 컷']]};
const BLOG_FOOD_SLOT={visit:2,home:0};// 스티커 사진이 들어갈 대표 음식 컷 (0부터)
const BLOG_SAMPLE={shop:'고양꼬치 역삼본점',where:'역삼역',addr:'서울 강남구 테헤란로33길 23, 1층',walk:'역삼역 8번 출구에서 약 408m',hours:'월~금 17:00~익일 03:00\n토 17:00~24:00 · 일 17:00~23:00',tel:'0507-1477-0590',tips:'예약 · 단체 이용 가능',menus:'양꼬치 2인분\n연태고량주, 맥주',best:'양꼬치',taste:'겉은 바삭, 속은 촉촉'};

const BLOG_KEY='fridge-chef-blog';
const BLOG_MAXPH=10;/* 한 칸에 넣을 수 있는 사진 수 */
const bPhN=a=>(Array.isArray(a)?a:[]).concat([[],[],[],[],[]]).slice(0,5).map(x=>Array.isArray(x)?x.filter(Boolean).slice(0,BLOG_MAXPH):(x?[x]:[]));
const bPh=i=>(BLOG.photos[i]=Array.isArray(BLOG.photos[i])?BLOG.photos[i]:(BLOG.photos[i]?[BLOG.photos[i]]:[]));
const blogNew=()=>({mode:'visit',tone:'base',f:{},photos:[[],[],[],[],[]],title:'',body:'',tags:'',memo:'',ts:Date.now()});
let BLOG=(()=>{const d=lsJ(BLOG_KEY,{});return d&&d.cur&&typeof d.cur==='object'?{...blogNew(),...d.cur,photos:bPhN(d.cur.photos)}:blogNew()})();
let BLOG_SLOT=0;
function blogStore(){const d=lsJ(BLOG_KEY,{})||{};d.cur=BLOG;try{localStorage.setItem(BLOG_KEY,JSON.stringify(d));return true}catch(e){d.cur={...BLOG,photos:[[],[],[],[],[]]};try{localStorage.setItem(BLOG_KEY,JSON.stringify(d))}catch(x){}toast('폰 저장 공간이 부족해 사진은 이 화면에서만 기억해요');return false}}

/* ── 글 조립 ── */
const bp=(a)=>a[Math.floor(Math.random()*a.length)];
// 받침에 맞춰 조사 붙이기 (을/를 · 은/는 · 이/가 · 으로/로)
const bJong=w=>{const c=String(w||'').trim().slice(-1).charCodeAt(0);return c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:/[0-9]$/.test(w)?[1,1,0,1,0,0,1,1,1,0][+String(w).slice(-1)]:0};
const josa=(w,a,b)=>w+(bJong(w)?a:b);const euro=w=>w+(bJong(w)&&bJong(w)!==8?'으로':'로');
const BLOG_TASTE={바삭:'바삭함',촉촉:'촉촉함',쫄깃:'쫄깃함',부드러:'부드러움',담백:'담백함',진한:'진한 맛',고소:'고소함',달달:'달달함',매콤:'매콤함',칼칼:'칼칼함',얼큰:'얼큰함',깔끔:'깔끔함',육즙:'육즙',불향:'불향',쫀득:'쫀득함',탱글:'탱글함'};
const bfill=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]||'');
const blines=t=>String(t||'').split(/\n|(?<!\d),|,(?!\d{3})|·/).map(x=>x.trim()).filter(Boolean);
function blogMemoLines(){return String(BLOG.memo||'').split(/[\n.!?]+/).map(x=>x.trim()).filter(x=>x.length>=6&&x.length<=40&&/[다요~죠]$|[ㅋㅎ]{2}/.test(x)).slice(0,30).map(x=>/[.~!?]$/.test(x)?x:x+'.')}
function blogDrip(home,v){const own=blogMemoLines();const pool=[...(home?BLOG_STYLE.dripHome:BLOG_STYLE.drip),...own,...own];return bfill(bp(pool),v)}
const bTag=s=>'#'+String(s||'').replace(/[^\w가-힣]/g,'');
function blogPhotoLine(i){const S=BLOG_SHOTS[BLOG.mode][i];return `[사진 ${i+1}: ${S[0]}]`}
function blogFridge(){const have=[...st.ing].filter(x=>!(typeof dleft==='function'&&dleft(x)<0));
  const rescue=have.map(x=>({x,d:typeof ageDays==='function'?ageDays(x):null,n:typeof dleft==='function'?dleft(x):null})).filter(o=>(o.d!=null&&o.d>=5)||(o.n!=null&&o.n<=2)).map(o=>o.x);
  return {have,rescue}}
function blogRecipe(menu){if(!menu)return null;const k=menu.replace(/\s/g,'');return ALL().find(r=>r.name.replace(/\s/g,'')===k)||ALL().find(r=>k.includes(r.name.replace(/\s/g,''))||r.name.replace(/\s/g,'').includes(k))||null}
function blogBuild(){const F=BLOG.f,home=BLOG.mode==='home',tone=BLOG.tone;
  if(!home){const shop=(F.shop||'').trim()||'이번 가게',where=(F.where||'').trim()||'동네',M=blines(F.menus),m1=(F.best||'').trim()||(M[0]||'대표 메뉴').replace(/\s*\d.*$/,'');
    const v={shop,where,menu1:m1,menu1ga:josa(m1,'이','가')};const L=[];
    L.push(bfill(bp(BLOG_STYLE.hookVisit[tone]||BLOG_STYLE.hookVisit.base),v));L.push(bfill(bp(BLOG_STYLE.intro.visit),v));
    if(F.when)L.push(`${F.when.replace(/[.\s]+$/,'')}에 방문했는데요.`);
    if(M.length){const ms=M.slice(0,3).join(', ')+(M.length>3?' 등':'');L.push(`이날은 ${josa(ms,'을','를')} 주문했습니다.`)}
    L.push(F.feel?F.feel.replace(/\s*$/,'').replace(/([^.!~])$/,'$1.'):tone==='value'?'가격 대비 만족스럽게 먹고 왔습니다.':tone==='mood'?'분위기까지 같이 즐기고 온 한 끼였습니다.':'전체적으로 무난하게 맛있게 먹고 왔습니다.');
    L.push('',blogPhotoLine(0),'',`📍 ${shop} 매장 정보`);
    if(F.addr)L.push(`📍 ${F.addr}`);if(F.walk)L.push(`🚇 ${F.walk}`);blines(F.hours).forEach(h=>L.push(`⏰ ${h}`));if(F.tel)L.push(`☎️ ${F.tel}`);if(F.tips)L.push(F.tips.replace(/([^.])$/,'$1 가능합니다.').replace(/가능 가능합니다/,'가능합니다'));
    L.push('','*내돈내산*','',blogPhotoLine(1),'','이날 주문한 메뉴');M.forEach(x=>L.push(x));
    L.push(tone==='value'?'가성비를 생각해서 메인 위주로 골랐습니다.':tone==='mood'?'이 집 분위기에 어울리는 메뉴로 골라봤습니다.':'먹고 싶은 메뉴 위주로 골랐습니다.');
    L.push('',blogPhotoLine(2),'',`🍽 ${m1}`,blogDrip(false,v),`주문한 ${m1}입니다.`,F.taste?`${F.taste.replace(/[.\s]+$/,'')} 포인트가 살아 있어서 계속 손이 가더라구요.`:'전체적으로 무난하게 맛있었습니다.');
    L.push('',blogPhotoLine(3),'',blogDrip(false,v));
    L.push('',blogPhotoLine(4),'',M[1]?`함께 주문한 ${M[1].replace(/\s*\d.*$/,'')}도 잘 어울렸어요.`:'마무리까지 깔끔하게 먹고 왔습니다.');
    L.push('','방문 포인트');if(F.walk)L.push(`매장은 ${F.walk.replace(/에서/,'에서')} 거리에 있습니다.`);if(F.tips){const tp=F.tips.replace(/[.\s]+$/,'');L.push(/가능$/.test(tp)?`${tp}하니 모임으로 방문해도 좋겠습니다.`:`${tp} 참고해 주세요.`)}if(F.hours)L.push('영업시간은 방문 전에 한 번 확인해 주세요.');
    L.push('',BLOG_STYLE.close.visit,`이번 ${shop} 방문은 ${tone==='value'?'가성비 측면에서 만족스러웠습니다.':tone==='mood'?'분위기까지 만족스러웠습니다.':'전체적으로 만족스러웠습니다.'}`,`${m1}${M[1]?`에 ${M[1].replace(/\s*\d.*$/,'')}까지`:''} 편하게 즐기고 왔어요.`,`${where} 주변에서 ${tone==='value'?'가성비 좋은 회식·모임 장소':tone==='mood'?'분위기 좋은 곳':'한 끼 할 곳'}찾고 있다면 방문 후보로 참고해 보셔도 좋겠습니다.`.replace(/(장소|곳|끼)찾고/,(m,a)=>josa(a,'을','를')+' 찾고'));
    L.push('','한 줄 평',F.one||(tone==='value'?`가격은 가볍게, ${m1}는 든든하게 즐긴 ${where}의 한 끼.`:tone==='mood'?`분위기 한 스푼, ${m1} 한 접시로 완성된 ${where}의 저녁.`:`${m1} 한 접시로 편하게 즐기고 온 ${where}의 한 끼.`));
    const tags=[bTag(shop.split(' ')[0]),bTag(shop),bTag(where+'맛집'),bTag(where.replace(/역$/,'')+'맛집'),...M.slice(0,3).map(x=>bTag(x.replace(/\s*\d.*$/,''))),tone==='value'?'#가성비맛집':tone==='mood'?'#노포맛집':'#'+where.replace(/역$/,'')+'저녁',...BLOG_STYLE.tags.visit];
    return {body:L.join('\n').replace(/\n{3,}/g,'\n\n'),tags:[...new Set(tags.filter(t=>t.length>1))].join(' '),
      titles:[`${where} 맛집 ${shop} ${m1} 내돈내산 후기`,`${where} ${m1} ${tone==='value'?'가성비':tone==='mood'?'노포 감성':'맛집'} ${shop} ${M[1]?M[1].replace(/\s*\d.*$/,'')+'까지 ':''}솔직 후기`,`${shop} ${F.when?F.when+' ':''}${m1} 다녀온 기록 | ${where}`]}}
  // 집밥
  const M=blines(F.menus),m1=M[0]||'오늘의 집밥',all=M.join(', ')||m1,v={menu:all,menu1:m1,menu1ga:josa(m1,'이','가')},R=blogRecipe(m1),FR=blogFridge();
  // 사용 재료: 직접 적은 것 → 연결된 레시피 재료 중 냉장고에 있는 것 → 메뉴 이름에 들어간 냉장고 재료
  const inName=FR.have.filter(x=>M.join(' ').includes(x));const use=blines(F.ings).length?blines(F.ings):[...new Set([...inName,...(R?[...R.req,...R.opt].flatMap(g=>g.split('|')).filter(x=>FR.have.includes(x)):[])])].slice(0,8);const L=[];
  L.push(bfill(BLOG_STYLE.intro.home[0],v));
  L.push(tone==='prep'?'매번 밖에서 점심을 사 먹기보다는 이렇게 도시락을 준비해서 가져가고 있습니다.':tone==='special'?`이번 밥상은 ${josa(F.why||'특별한 날','을','를')} 기념해서 차렸습니다.`:`냉장고에 있던 재료로 한 끼를 차려봤어요.`);
  if(F.why&&tone!=='special')L.push(F.why.replace(/([^.!~])$/,'$1.'));L.push(blogDrip(true,v));
  L.push('',blogPhotoLine(0),'',`🍳 ${m1}`);
  L.push(R?`${josa(m1,'은','는')} ${R.time}분 정도 걸리는 메뉴라 ${tone==='prep'?'도시락으로 준비하기 좋더라구요.':'부담 없이 만들 수 있었습니다.'}`:`${euro(m1)} ${tone==='prep'?'도시락을 준비했습니다.':'한 끼를 준비했습니다.'}`);
  L.push('',blogPhotoLine(1),'',use.length?`오늘 꺼낸 재료는 ${use.join(', ')}입니다.`:'냉장고에 있던 재료들을 꺼냈습니다.');
  if(FR.rescue.length)L.push(`냉장고에서 기다리던 ${FR.rescue.slice(0,3).join(', ')}도 이번에 구출했어요.`);
  L.push('',blogPhotoLine(2),'');const S=R&&R.steps&&R.steps.length?R.steps.slice(0,3):[];
  if(S.length){S.forEach((s,i)=>L.push(`${i+1}. ${s}`));if(S.some(s=>/큰술|작은술|컵|스푼/.test(s)))L.push('계량은 밥숟가락이랑 종이컵으로 대충 맞췄는데 생각보다 잘 맞더라구요.')}else L.push('팬에서 재료를 볶아가며 간을 맞췄어요.');
  L.push('',blogPhotoLine(3),'',M[1]?`곁들임으로 ${M.slice(1).join(', ')}도 함께 만들었습니다.`:'마무리 간은 마지막에 한 번 더 봐줬어요.');
  L.push('',blogPhotoLine(4),'',tone==='prep'?'오늘도 과거의 저에게 감사하며 먹겠습니다.':blogDrip(true,v));
  L.push('',BLOG_STYLE.close.home,`${all}.`,tone==='prep'?'한 가지 메뉴로 간편하게 점심을 해결할 수 있는 도시락을 준비해 봤습니다.':tone==='special'?'직접 만들어 기념하는 밥상도 나름의 의미가 있는 것 같아요.':'화려하진 않아도 든든한 한 끼였습니다.','이번에도 소소한 집밥 기록을 남겨봅니다.');
  L.push('','한 줄 평',F.one||(tone==='prep'?'오늘도 점심값은 아끼고 위장은 든든하게.':tone==='special'?'특별한 날, 밥상도 한층 더 든든하게.':`냉장고는 가볍게, 밥상은 든든하게.`));
  const tags=['#해먹는밥',...M.slice(0,3).map(bTag),...use.slice(0,2).map(x=>bTag(x+'요리')),...(tone==='prep'?['#밀프랩','#밀프랩도시락','#직장인도시락']:tone==='special'?['#특별한날','#집밥일기']:['#집밥','#냉장고털기']),...BLOG_STYLE.tags.home];
  return {body:L.join('\n').replace(/\n{3,}/g,'\n\n'),tags:[...new Set(tags.filter(t=>t.length>1))].join(' '),
    titles:tone==='prep'?[`직장인 밀프랩 도시락 ${euro(m1)} 준비한 점심 해먹는 밥`,`${m1} 밀프랩 도시락 | 오늘도 점심값 방어`,`${use.length?use.slice(0,2).join(' ')+' 활용 ':''}${m1} 도시락 해먹는 밥`]
      :tone==='special'?[`${F.why||'특별한 날'} 기념 집밥 ${all}까지 해먹는 밥`,`${F.why||'특별한 날'} 밥상 ${m1} 해먹는 밥`,`${all} 차린 ${F.why||'특별한 날'} 집밥 기록`]
      :[`냉장고 털기 ${m1} 해먹는 밥`,`${use.length?euro(use.slice(0,2).join(' '))+' 만든 ':''}${m1} 집밥 기록`,`${all}까지 차린 오늘의 해먹는 밥`]}}

/* ── 다른 블로그 후기에서 가게 정보 뽑기 ── */
function blogExtract(t){t=String(t||'');const o={};
  const ad=t.match(/(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)[^\n]{3,40}?(로|길|동)\s?\d+[^\n]{0,20}/);if(ad)o.addr=ad[0].replace(/[📍\s]+$/,'').trim();
  const wk=t.match(/[가-힣A-Za-z·]+역\s*\d+번\s*출구에서\s*(약\s*)?\d+\s*m/);if(wk)o.walk=wk[0];
  const H=[...t.matchAll(/(?:⏰\s*)?((?:매일|평일|주말|월|화|수|목|금|토|일)[~\-·, ]*[^\n]{0,14}?\d{1,2}:\d{2}\s*[~\-]\s*(?:익일\s*)?\d{1,2}:\d{2})/g)].map(m=>m[1].trim());if(/24시간/.test(t))H.unshift('24시간 영업');if(/라스트\s*오더[^\n]{0,12}\d{1,2}:\d{2}/.test(t))H.push(t.match(/라스트\s*오더[^\n]{0,12}\d{1,2}:\d{2}/)[0]);if(H.length)o.hours=[...new Set(H)].slice(0,4).join('\n');
  const tel=t.match(/0\d{1,4}-\d{3,4}-\d{4}/);if(tel)o.tel=tel[0];
  const tips=['예약','주차','단체','포장','배달','콜키지','룸'].filter(k=>new RegExp(k+'[^\\n]{0,6}(가능|됨|OK|있)').test(t));if(tips.length)o.tips=tips.join(' · ')+' 가능';
  const best=t.match(/(?:대표|인기|시그니처|추천)\s*메뉴[^\n:：]*[:：]?\s*([^\n]{2,30})/);if(best)o.best=best[1].replace(/[.!,].*$/,'').trim();
  const TW=Object.keys(BLOG_TASTE).filter(k=>t.includes(k));if(TW.length)o.taste=TW.slice(0,3).map(k=>BLOG_TASTE[k]).join(' · ');
  return o}
/* ── 가게 정보 자동으로 채우기: 정확할 때만 (v81) ──
   · 카카오맵 장소 검색에서 상호명이 정확히 맞는 가게가 '딱 하나'일 때만 채워요 (여러 곳이면 고르게 해요, 없으면 아무것도 안 채워요).
   · 그 가게의 카카오맵 장소 페이지에서 가게·카카오가 등록한 정보만 읽어요:
     도로명 주소 · 출구정보(○○역 n번 출구에서 m, 도보 n분) · 요일별 영업시간·브레이크타임·라스트오더 · 전화 · 시설정보(예약·주차·단체석…) · 메뉴와 가격(골라 넣기)
   · 'AI 요약'(kanana)·블로그 후기 문장은 정확하다고 볼 수 없어서 쓰지 않아요.
   · 브라우저(아이폰)는 카카오맵을 바로 못 읽어서 읽기 도우미(r.jina.ai)를 거쳐요. 앱(APK)은 검색을 직접 읽어요.
   · 자동으로 채운 칸은 가게를 바꾸면 새 가게 정보로 바뀌고, 내가 직접 고친 칸은 그대로 둬요. */
const bNorm=s=>String(s||'').replace(/[\s()\[\]·.\-_,]/g,'').toLowerCase();
const BLOG_PF=['addr','walk','hours','tel','tips'];/* 가게 정보 칸(자동으로 바뀔 수 있는 칸) */
async function bGet(u,h,ms){const c=new AbortController(),tm=setTimeout(()=>c.abort(),ms||25000);try{const r=await fetch(u,{signal:c.signal,headers:h||{}});if(!r.ok)throw new Error('HTTP '+r.status);return await r.text()}finally{clearTimeout(tm)}}
const bJina=(u,fresh)=>bGet('https://r.jina.ai/'+u,fresh?{'X-No-Cache':'true','X-Timeout':'20'}:{},fresh?35000:20000);
async function bKakao(q){const u=`https://search.map.kakao.com/mapsearch/map.daum?q=${encodeURIComponent(q)}&msFlag=A&sort=0`;let t='';
  const tries=[];if(typeof window.__IG_FETCH==='function'||(window.FridgeBridge&&typeof window.FridgeBridge.fetchText==='function'))tries.push(()=>igFetch(u));tries.push(()=>bJina(u),()=>bJina(u,true),()=>new Promise(r=>setTimeout(r,1500)).then(()=>bJina(u)));
  for(const f of tries){try{t=String(await f());if(t.includes('"place"'))break}catch(e){}}
  if(!t.includes('"place"'))throw new Error('못 읽었어요');const j=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));
  return (Array.isArray(j.place)?j.place:[]).map(p=>({id:String(p.confirmid||''),name:String(p.name||''),road:String(p.new_address||''),jibun:String(p.address||''),tel:String(p.tel||''),
    park:p.addinfo_parking==='Y',book:p.addinfo_appointment==='Y',cat:[p.cate_name_depth2,p.cate_name_depth3].filter(Boolean).join(',')})).filter(p=>p.name&&p.id)}
/* 카카오맵 장소 페이지(읽기 도우미가 글로 바꿔 준 것)에서 섹션별로 읽기 */
function bSec(L,h){const i=L.findIndex(x=>x.replace(/^#+\s*/,'')===h&&/^#{4,}/.test(x));if(i<0)return null;const o=[];for(let k=i+1;k<L.length&&!/^#{3,}\s/.test(L[k]);k++)if(!/^\[?수정제안\]?$|^펼치기$|^접기$/.test(L[k]))o.push(L[k]);return o}
const BLOG_DAYS='월화수목금토일';
function bHoursFmt(sec){const D=[];for(let k=0;k<sec.length;k++){const m=sec[k].match(/^([월화수목금토일])\(\d{1,2}\/\d{1,2}\)$/);if(m&&sec[k+1]!=null)D.push({d:m[1],v:sec[k+1].trim()})}
  if(!D.length){const top=sec.find(x=>/24시간 영업/.test(x));return top?'24시간 영업':''}
  const f=v=>{if(/휴무|정기휴일|휴일/.test(v)&&!/\d{1,2}:\d{2}/.test(v))return '휴무';const R=[...v.matchAll(/(\d{1,2}:\d{2})\s*~\s*(\d{1,2}:\d{2})(\s*브레이크타임)?/g)],lo=[...v.matchAll(/(\d{1,2}:\d{2})\s*라스트오더/g)].map(m=>m[1]);
    const open=R.filter(m=>!m[3]).map(m=>m[1]==='00:00'&&m[2]==='24:00'?'24시간':`${m[1]}~${m[2]}`),br=R.filter(m=>m[3]).map(m=>`${m[1]}~${m[2]}`);
    return [open.join(', ')||v,br.length?`브레이크타임 ${br.join(', ')}`:'',lo.length?`라스트오더 ${lo.join(', ')}`:''].filter(Boolean).join(' · ')};
  D.sort((a,b)=>BLOG_DAYS.indexOf(a.d)-BLOG_DAYS.indexOf(b.d));const G=[];for(const x of D){const v=f(x.v),g=G[G.length-1];if(g&&g.v===v&&BLOG_DAYS.indexOf(x.d)===BLOG_DAYS.indexOf(g.e)+1)g.e=x.d;else G.push({s:x.d,e:x.d,v})}
  if(G.length===1&&D.length===7)return G[0].v==='24시간'?'24시간 영업':`매일 ${G[0].v}`;return G.map(g=>`${g.s===g.e?g.s:g.s+'~'+g.e} ${g.v}`).join('\n')}
function bParsePlace(md){const t=String(md||'').replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\]\([^)]*\)/g,']'),L=t.split('\n').map(x=>x.trim()).filter(Boolean),o={};
  const hs=bSec(L,'영업정보');if(hs){const h=bHoursFmt(hs);if(h)o.hours=h}
  const ad=bSec(L,'주소');if(ad){const ex=ad.join(' ').match(/출구정보\s*\d*\s*(?:[^\s]*선\s+|신분당\s+|공항철도\s+)?([가-힣A-Za-z0-9]+역\s*\d+번\s*출구)에서\s*([\d.,]+\s*k?m)\s*도보\s*(\d+분)/);if(ex)o.walk=`${ex[1]}에서 ${ex[2].replace(/\s+/g,'')} (도보 ${ex[3]})`}
  const tl=bSec(L,'전화');if(tl){const m=tl.join(' ').match(/(0\d{1,3}-\d{3,4}-\d{4}|1\d{3}-\d{4})/);if(m)o.tel=m[1]}
  const fa=bSec(L,'시설정보');if(fa){o.fac=fa.map(x=>x.replace(/^[*\-]\s*/,'').trim()).filter(x=>x&&x.length<=10&&!/[\[\]]/.test(x))}
  const mi=L.findIndex(x=>/메뉴 목록/.test(x));if(mi>=0){o.menu=[];for(let k=mi+1;k<L.length&&!/^\[메뉴|^#{3,}/.test(L[k]);k++){const m=L[k].match(/\*\*(.+?)\*\*\s*([\d,]+원|변동)?/);if(m)o.menu.push((m[1].replace(/\s*\(([^)]*)\)\s*/g,' $1 ').trim()+(m[2]?' '+m[2]:'')).replace(/\s+/g,' '))}o.menu=o.menu.slice(0,12)}
  if(!/장소|영업정보|주소/.test(t))throw new Error('빈 페이지');return o}
async function bPlace(id){const u=`https://place.map.kakao.com/${id}`;let last;for(const fresh of [false,true]){try{const o=bParsePlace(await bJina(u,fresh));if(o.hours||o.walk||o.tel||o.menu)return o;last=o}catch(e){}}return last||null}
let BLOG_PICK=[],BLOG_BUSY=0,BLOG_PICKWHY='';
function bSplit(n){const T=String(n||'').trim().split(/\s+/);if(T.length>1&&/점$/.test(T[T.length-1]))return {brand:T.slice(0,-1).join(''),branch:T[T.length-1]};return {brand:T.join(''),branch:''}}
function bAuto(){const F=BLOG.f;if(!F._auto||typeof F._auto!=='object')F._auto={};return F._auto}
function bClearAuto(){const F=BLOG.f,A=bAuto();for(const k of Object.keys(A))if(String(F[k]||'')===String(A[k]))F[k]='';const PM=Array.isArray(F.placeMenu)?F.placeMenu:[];if(PM.length&&F.menus)F.menus=String(F.menus).split('\n').filter(x=>!PM.includes(x.trim())).join('\n');F._auto={};F.placeId='';F.placeName='';F.placeMenu=[];F.placeMenuSrc='';F.placeMenuRepr=[];F.nv=null;F.kkFac=[];F.cat='';F.placeMenuDesc={}}
function bPut(o){const F=BLOG.f,A=bAuto(),got=[];for(const k of Object.keys(o)){if(!o[k])continue;const cur=String(F[k]||'').trim();if(!cur||cur===String(A[k]||'').trim()){F[k]=o[k];A[k]=o[k];got.push(k)}}return got}
const BLOG_FN={addr:'주소',walk:'역 출구 거리',hours:'영업시간',tel:'전화',tips:'시설 정보'};
async function blogFind(quiet){const F=BLOG.f,shop=(F.shop||'').trim();if(!shop){if(!quiet)toast('상호명을 먼저 적어 주세요');return}
  const my=++BLOG_BUSY,b=$('#blgFind');btnLoading(b,true);blogNote('카카오맵에서 찾는 중이에요…');let L=[];
  try{L=await bKakao(shop)}catch(e){if(my!==BLOG_BUSY)return;btnLoading(b,false);blogNote('');if(!quiet){playSfx('error');toast('지금은 카카오맵을 읽지 못했어요. 잠시 뒤 다시 눌러 주세요')}return}
  if(my!==BLOG_BUSY)return;const Q=bNorm(shop),where=(F.where||'').replace(/역$/,'').trim(),me=bSplit(shop),reg=me.branch.replace(/(직영|본|분|지)?점$/,'');
  const inArea=(p,w)=>!!w&&(p.road+' '+p.jibun+' '+p.name).includes(w);
  let C=L.filter(p=>bNorm(p.name)===Q);/* 1) 이름이 똑같은 곳 */
  const B=L.filter(p=>bNorm(bSplit(p.name).brand)===bNorm(me.brand));/* 같은 상호(지점명만 다를 수 있음) */
  if(!C.length)C=me.branch?B.filter(p=>bNorm(bSplit(p.name).branch)===bNorm(me.branch)||(reg&&inArea(p,reg))):B;/* 2) 지점명은 달라도 그 동네에 있는 같은 상호 (예: 역삼본점 ↔ 역삼동의 본점) */
  if(C.length>1&&where){const N=C.filter(p=>inArea(p,where));if(N.length)C=N}/* 동네로 좁히기 */
  btnLoading(b,false);BLOG_PICK=C.slice(0,6);BLOG_PICKWHY='';
  if(!C.length){blogNote('');const S=(B.length?B:L).slice(0,4);
    if(S.length){BLOG_PICK=S;BLOG_PICKWHY='near';playSfx('tap');blogPickPaint();if(!quiet)toast('이름이 정확히 맞는 가게가 없어서 채우지 않았어요. 아래에 다녀온 곳이 있으면 골라 주세요');return}
    if(!quiet){playSfx('error');toast('이름이 정확히 맞는 가게를 찾지 못해서 아무것도 채우지 않았어요')}blogPickPaint();return}
  if(C.length>1){playSfx('tap');blogPickPaint();if(!quiet)toast('같은 이름의 가게가 여러 곳이에요. 다녀온 곳을 골라 주세요');return}
  await blogUsePlace(C[0],quiet)}
/* ── 네이버 플레이스: 같은 가게(주소 일치)일 때만 편의시설·전화·등록 메뉴를 가져와요 ── */
const bAddrKey=s=>{const m=String(s||'').match(/([가-힣A-Za-z0-9.]+(?:로|길))\s*(\d+(?:-\d+)?)/);return m?bNorm(m[1]+m[2]):''};
const bJibunKey=s=>{const m=String(s||'').match(/([가-힣0-9]+(?:동|리|가))\s*(\d+(?:-\d+)?)/);return m?bNorm(m[1]+m[2]):''};
function bApollo(html){const t=String(html||''),k=t.indexOf('__APOLLO_STATE__');if(k<0)return null;const i=t.indexOf('{',k);let d=0,j=i,q=false,e=false;
  for(;j<t.length;j++){const c=t[j];if(q){if(e)e=false;else if(c==='\\')e=true;else if(c==='"')q=false;continue}if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'){d--;if(!d)break}}
  try{return JSON.parse(t.slice(i,j+1))}catch(x){return null}}
async function bNvState(kind,id){for(const h of [{'X-Return-Format':'html'},{'X-Return-Format':'html','X-No-Cache':'true'}]){try{const S=bApollo(await bGet(`https://r.jina.ai/https://m.place.naver.com/${kind}/${id}/menu/list`,h,25000));
  const V=S?Object.values(S):[],base=V.find(v=>v&&v.__typename==='PlaceDetailBase'&&String(v.id)===String(id))||V.find(v=>v&&v.__typename==='PlaceDetailBase');if(!base)continue;
  const seen=new Set(),menu=[];for(const v of V){if(!v||v.__typename!=='PlaceMenuItem'||!v.name)continue;const pr=v.price&&v.price.displayText?String(v.price.displayText):'';const m=(String(v.name).trim()+(pr?' '+pr:'')).replace(/\s+/g,' ');if(seen.has(m))continue;seen.add(m);menu.push({m,r:Array.isArray(v.badges)&&v.badges.includes('repr'),d:String(v.description||'').replace(/\s+/g,' ').trim().slice(0,90)})}
  menu.sort((x,y)=>(y.r?1:0)-(x.r?1:0));/* 대표 메뉴 먼저 */
  return {id:String(id),kind,name:String(base.name||''),road:String(base.roadAddress||''),jibun:String(base.address||''),tel:String(base.phone||base.virtualPhone||''),cat:String(base.category||''),conv:Array.isArray(base.conveniences)?base.conveniences.map(String):[],menu}}catch(x){}}return null}
async function bNaver(pl,shop){const Bs=[...new Set([bSplit(shop).brand,bSplit(pl.name).brand].map(bNorm).filter(Boolean))],kr=bAddrKey(pl.road),kj=bJibunKey(pl.jibun),tried=new Set();
  for(const q of [...new Set([shop,pl.name].map(x=>String(x||'').trim()).filter(Boolean))]){let md='';
    for(const fresh of [false,true]){try{md=await bJina(`https://m.place.naver.com/restaurant/list?query=${encodeURIComponent(q)}`,fresh);if(/entry=ple/.test(md))break}catch(x){}}
    const C=[];for(const m of md.matchAll(/\[([^\]]{1,80})\]\(https:\/\/m\.place\.naver\.com\/(restaurant|place|cafe)\/(\d+)\?entry=ple[^)]*\)/g)){const tx=bNorm(m[1]);if(!tx||tried.has(m[3])||C.some(c=>c.id===m[3]))continue;if(Bs.some(b=>tx.startsWith(b)))C.push({kind:m[2],id:m[3]})}
    for(const c of C.slice(0,3)){tried.add(c.id);const st=await bNvState(c.kind,c.id);if(!st)continue;
      if((kr&&bAddrKey(st.road)===kr)||(kj&&bJibunKey(st.jibun)===kj))return st}}/* 주소가 같은 곳만 같은 가게로 봐요 */
  return null}
const BLOG_FAC_OK=/예약|주차|발렛|단체|룸|포장|배달|콜키지\s*무료|무선|와이파이|유아|반려|대관|키즈/,BLOG_FAC_NO=/부과|불가|없음|유료|화장실|간편결제|결제/;
const bFac=L=>(L||[]).map(x=>String(x).replace(/\s*가능$/,'').replace(/^단체 이용$/,'단체 이용').trim()).filter(x=>x&&!BLOG_FAC_NO.test(x)&&BLOG_FAC_OK.test(x));
async function blogUsePlace(pl,quiet){const F=BLOG.f,my=++BLOG_BUSY;
  if(F.placeId&&F.placeId!==pl.id)bClearAuto();
  const typed=F.shop;
  if(bNorm(F.shop)!==bNorm(pl.name)&&(!bSplit(F.shop).branch||BLOG_PICKWHY==='near'))F.shop=pl.name;/* 지점명을 안 적었거나 비슷한 가게를 골랐으면 카카오맵 이름으로 (적어 둔 지점명은 그대로) */
  F.placeId=pl.id;F.placeName=pl.name;BLOG_PICK=[];BLOG_PICKWHY='';F.nv=null;F.kkFac=[];F.placeMenu=[];F.placeMenuSrc='';F.placeMenuRepr=[];F.placeMenuDesc={};
  const tp=[pl.book?'예약':'',pl.park?'주차':''].filter(Boolean);
  let got=bPut({addr:pl.road,tel:pl.tel,tips:tp.length?tp.join(' · ')+' 가능':''});blogStore();blogRender();blogNote('카카오맵·네이버 플레이스에서 영업시간·편의시설·메뉴를 읽는 중이에요…');
  const [d,nv]=await Promise.all([bPlace(pl.id),bNaver(pl,typed||pl.name).catch(()=>null)]);if(my!==BLOG_BUSY)return;
  F.kkFac=d?bFac(d.fac):[];
  if(nv)F.nv={id:nv.id,kind:nv.kind,name:nv.name,fac:bFac(nv.conv)};F.cat=(nv&&nv.cat)||pl.cat||'';
  const ORD=['예약','주차','발렛','단체석','프라이빗룸','룸','대관','포장','배달'],tips=[...new Set([...tp,...F.kkFac,...(nv?F.nv.fac:[])].map(x=>x==='단체 이용'?'단체석':x==='무선 인터넷'?'와이파이':x))].sort((x,y)=>{const i=ORD.findIndex(o=>x.includes(o)),j=ORD.findIndex(o=>y.includes(o));return (i<0?99:i)-(j<0?99:j)});
  got=got.concat(bPut({walk:d&&d.walk,hours:d&&d.hours,tel:(d&&d.tel)||(nv&&nv.tel)||'',tips:tips.length?tips.join(' · ')+' 가능':''}));
  if(nv&&nv.menu.length){F.placeMenu=nv.menu.map(x=>x.m);F.placeMenuRepr=nv.menu.filter(x=>x.r).map(x=>x.m);F.placeMenuDesc=Object.fromEntries(nv.menu.filter(x=>x.d).map(x=>[x.m,x.d]));F.placeMenuSrc='naver'}
  else if(d&&d.menu&&d.menu.length){F.placeMenu=d.menu;F.placeMenuSrc='kakao'}
  got=[...new Set(got)];blogStore();blogRender();blogNote('');
  playSfx(got.length?'success':'tap');const src=nv?'카카오맵·네이버':'카카오맵';
  toast(got.length?`${src} 「${pl.name}」 정보로 ${josa(got.map(k=>BLOG_FN[k]).join(', '),'을','를')} 채웠어요`:d||nv?`「${pl.name}」을 찾았어요. 이미 적어 둔 칸은 그대로 뒀어요`:`「${pl.name}」 주소는 찾았는데 상세 정보는 지금 못 읽었어요. 다시 눌러 보세요`)}
function blogNote(m){const n=$('#blgFindNote');if(n){n.textContent=m;n.hidden=!m}}
function blogPickPaint(){const box=$('#blgPickList');if(!box)return;const F=BLOG.f,M=Array.isArray(F.placeMenu)?F.placeMenu:[],R=Array.isArray(F.placeMenuRepr)?F.placeMenuRepr:[],my=blines(F.menus),nv=F.nv;
  if(BLOG_PICK.length>1||(BLOG_PICKWHY==='near'&&BLOG_PICK.length)){box.innerHTML=`<p class="t-caption">${BLOG_PICKWHY==='near'?'이름이 딱 맞는 곳은 없어요. 혹시 이 중에 다녀온 곳이 있나요? 고르면 그 가게 정보로 채워요':'같은 이름이 여러 곳이에요. 다녀온 곳을 골라 주세요'}</p>${BLOG_PICK.map((p,i)=>`<button type="button" class="chip" data-bplace="${i}"><b>${esc(p.name)}</b> <span>${esc(p.road||p.jibun)}</span></button>`).join('')}`;return}
  if(!F.placeId){box.innerHTML='';return}
  const nvUrl=nv?`https://map.naver.com/p/entry/place/${esc(nv.id)}`:`https://map.naver.com/p/search/${encodeURIComponent(F.placeName||F.shop||'')}`;
  const facs=[(F.kkFac||[]).length?`카카오맵: ${esc(F.kkFac.join(' · '))}`:'',nv&&nv.fac.length?`네이버: ${esc(nv.fac.join(' · '))}`:''].filter(Boolean);
  const chip=(m,i)=>`<button type="button" class="chip${my.includes(m)?' on':''}" data-bmenu="${i}">${R.includes(m)?'★ ':''}${esc(m)}</button>`;
  box.innerHTML=`<p class="t-caption">✓ 카카오맵 「${esc(F.placeName||'')}」${nv?` · 네이버 플레이스 「${esc(nv.name)}」`:''} 기준 · 영업시간·편의시설은 바뀔 수 있어요</p>
    <div class="blg-links"><a class="btn--text" href="https://place.map.kakao.com/${esc(F.placeId)}" target="_blank" rel="noopener">카카오맵에서 확인 ↗</a><a class="btn--text" href="${nvUrl}" target="_blank" rel="noopener">네이버지도에서 확인 ↗</a></div>
    ${facs.length?`<p class="t-caption blg-facs">주차·예약 등 편의시설 (가게가 등록한 정보) — ${facs.join(' / ')}</p>`:''}
    ${M.length?`<p class="t-caption">${F.placeMenuSrc==='naver'?`네이버 플레이스에 가게가 등록한 메뉴 ${M.length}개`:`카카오맵에 등록된 메뉴 ${M.length}개 (네이버에서 못 찾아 카카오맵 기준)`} · 먹은 메뉴를 눌러 넣어요${R.length?' · ★ 대표 메뉴':''}</p>
    <div class="blg-menus">${M.slice(0,12).map(chip).join('')}</div>${M.length>12?`<details class="blg-more"><summary class="t-caption">메뉴 ${M.length-12}개 더 보기</summary><div class="blg-menus">${M.slice(12).map((m,k)=>chip(m,k+12)).join('')}</div></details>`:''}`:''}`}
function blogMerge(o){for(const k of Object.keys(o))if(!String(BLOG.f[k]||'').trim())BLOG.f[k]=o[k];blogStore();blogRender()}

/* ── 사진: 줄여서 저장 ── */
function blogShrink(src,max=900){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.8))};im.onerror=no;im.src=src})}
async function blogAddPhotos(i,srcs){const A=bPh(i);let n=0,bad=0,full=0;for(const src of srcs){if(A.length>=BLOG_MAXPH){full++;continue}try{A.push(await blogShrink(src));n++}catch(e){bad++}}
  if(n){blogStore();playSfx('success');blogRender();const s=document.querySelector(`#blgShots [data-bslot="${i}"]`);s&&fxPop(s)}
  if(full)toast(`한 칸에는 사진을 ${BLOG_MAXPH}장까지 넣을 수 있어요`);else if(bad){playSfx('error');toast(n?`${bad}장은 열지 못했어요`:'사진을 열지 못했어요')}else if(n>1)toast(`사진 ${n}장을 넣었어요`)}
const blogSetPhoto=(i,src)=>blogAddPhotos(i,[src]);
const blogFileURL=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});

/* ── 화면 ── */
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="blogOv"><div class="modal blog-ed" role="dialog" aria-modal="true" aria-labelledby="blgT">
  <div class="blg-top"><h2 id="blgT" class="t-title">비밀 블로그 초안 작성기</h2><button type="button" class="btn--text" data-blgx aria-label="닫기">닫기</button></div>
  <div class="blg-chips" id="blgModes" role="group" aria-label="양식"><button type="button" class="chip" data-bmode="visit">외식 맛집 방문기</button><button type="button" class="chip" data-bmode="home">집밥 양식</button></div>
  <div class="blg-chips blg-tones" id="blgTones" role="group" aria-label="톤"></div>
  <div class="blg-form" id="blgForm"></div>
  <h3 class="blg-h">찍어야 할 사진 5컷 <span class="t-caption">슬롯을 고르고 촬영 · 앨범 · 붙여넣기(Ctrl+V)</span></h3>
  <ol class="blg-shots" id="blgShots"></ol>
  <input type="file" id="blgCam" accept="image/*" capture="environment" hidden><input type="file" id="blgPick" accept="image/*" multiple hidden>
  <details class="blg-memo"><summary class="t-caption">말투 메모 (내 블로그 문장을 붙여 넣으면 함께 섞어요)</summary><textarea id="blgMemo" rows="4" maxlength="3000" placeholder="예) 오늘도 점심값 방어에 나섰습니다."></textarea></details>
  <div class="blg-acts"><button type="button" class="chat-send" id="blgMake">초안 만들기</button><button type="button" class="chip" id="blgSave">초안 저장</button><button type="button" class="chip" id="blgLoad">불러오기</button><button type="button" class="btn--text" id="blgReset">새로 쓰기</button></div>
  <div class="blg-out" id="blgOut" hidden>
    <h3 class="blg-h">제목 추천</h3><div class="blg-titles" id="blgTitles"></div>
    <input type="text" id="blgTitle" maxlength="80" aria-label="제목">
    <h3 class="blg-h">본문 <span class="t-caption">[사진 n] 자리에 사진이 순서대로 들어가요</span></h3><textarea id="blgBody" rows="16" aria-label="본문"></textarea>
    <h3 class="blg-h">해시태그</h3><textarea id="blgTags" rows="3" aria-label="해시태그"></textarea>
    <div class="blg-prev" id="blgPrev"></div>
    <div class="blg-acts"><button type="button" class="chat-send" id="blgCopy">블로그용 복사</button><button type="button" class="chip" data-bdl="md">.md 저장</button><button type="button" class="chip" data-bdl="txt">.txt 저장</button><button type="button" class="chip" id="blgPhotos">사진 저장</button></div>
  </div></div></div>`);
function blogFieldsHTML(){const F=BLOG.f,v=k=>esc(F[k]||'');
  if(BLOG.mode==='visit')return `<div class="blg-grid"><label>상호명<input data-bf="shop" value="${v('shop')}" placeholder="예: 힘내라정육식당 역삼점"></label><label>동네 · 역<input data-bf="where" value="${v('where')}" placeholder="예: 역삼역"></label>
    <label>방문 상황<input data-bf="when" value="${v('when')}" placeholder="예: 평일 점심, 둘이 저녁"></label><label>대표 메뉴<input data-bf="best" value="${v('best')}" placeholder="예: 투쁠등심"></label></div>
    <label>이날 주문한 메뉴 (한 줄에 하나)<textarea data-bf="menus" rows="3" placeholder="투쁠등심 460g&#10;된장찌개">${v('menus')}</textarea></label>
    <div class="blg-find"><button type="button" class="chip" id="blgFind">가게 정보 자동으로 채우기</button><button type="button" class="btn--text" id="blgSample">샘플로 채워 보기</button></div>
    <p class="t-caption blg-note">카카오맵에서 이름이 정확히 맞는 가게일 때만 채워요. 상호명·동네를 적으면 자동으로 찾아요.</p><p class="t-caption blg-note" id="blgFindNote" hidden></p><div class="blg-pick" id="blgPickList"></div>
    <details class="blg-paste"><summary class="t-caption">직접 채우기: 후기 글을 붙여 넣어 정보 뽑기 (붙여 넣은 글 기준이라 꼭 확인해 주세요)</summary><textarea id="blgPaste" rows="4" placeholder="다른 블로그 후기 글을 통째로 붙여 넣으면 주소·역 거리·영업시간·전화·예약/주차·맛 포인트를 뽑아 채워요"></textarea><button type="button" class="chip" id="blgExtract">정보 뽑기</button></details>
    <div class="blg-card"><b>📍 매장 정보</b><label>주소<input data-bf="addr" value="${v('addr')}"></label><label>역 거리<input data-bf="walk" value="${v('walk')}" placeholder="역삼역 8번 출구에서 461m"></label>
      <label>영업시간<textarea data-bf="hours" rows="2">${v('hours')}</textarea></label><label>전화<input data-bf="tel" value="${v('tel')}"></label><label>예약·주차<input data-bf="tips" value="${v('tips')}" placeholder="예약 · 주차 가능"></label><label>맛·식감 포인트<input data-bf="taste" value="${v('taste')}" placeholder="바삭 · 육즙"></label></div>
    <label>내 감상 (선택)<input data-bf="feel" value="${v('feel')}" placeholder="비워 두면 담백한 기본 문장으로"></label><label>한 줄 평 (선택)<input data-bf="one" value="${v('one')}"></label>`;
  const FR=blogFridge();
  return `<label>오늘 만든 메뉴 (한 줄에 하나)<textarea data-bf="menus" rows="3" placeholder="훈제오리 마늘볶음밥&#10;미역국">${v('menus')}</textarea></label>
    <label>계기 · 이야기 (선택)<input data-bf="why" value="${v('why')}" placeholder="${BLOG.tone==='special'?'예: 생일':'예: 냉장고 정리하는 날'}"></label>
    <label>사용 재료 (비워 두면 냉장고 재료)<input data-bf="ings" value="${v('ings')}" placeholder="${esc(FR.have.slice(0,6).join(', '))}"></label>
    <p class="t-caption blg-fr">🧊 냉장고 ${FR.have.length}개${FR.rescue.length?` · 구출할 재료: ${esc(FR.rescue.slice(0,4).join(', '))}`:''}${blogRecipe(blines(BLOG.f.menus)[0])?` · 연결된 레시피: ${esc(blogRecipe(blines(BLOG.f.menus)[0]).name)}`:''}</p>
    <label>한 줄 평 (선택)<input data-bf="one" value="${v('one')}"></label>`}
function blogRender(){const ov=$('#blogOv');if(!ov)return;
  ov.querySelectorAll('[data-bmode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bmode===BLOG.mode)));
  $('#blgTones').innerHTML=BLOG_TONES[BLOG.mode].map(([k,n])=>`<button type="button" class="chip" data-btone="${k}" aria-pressed="${k===BLOG.tone}">${n}</button>`).join('');
  const fo=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.bf;$('#blgForm').innerHTML=blogFieldsHTML();if(fo){const e=$(`#blgForm [data-bf="${fo}"]`);e&&e.focus()}
  $('#blgShots').innerHTML=BLOG_SHOTS[BLOG.mode].map(([t,d],i)=>`<li class="blg-shot${i===BLOG_SLOT?' on':''}" data-bslot="${i}" tabindex="0"><div class="bs-ph">${bPh(i).length?`<img src="${bPh(i)[0]}" alt="사진 ${i+1}">${bPh(i).length>1?`<em>${bPh(i).length}장</em>`:''}`:`<span>${i+1}</span>`}</div>
    <div class="bs-b"><b>[${esc(t)}]</b><span class="t-caption">${esc(d)}</span><span class="bs-acts"><button type="button" class="chip" data-bcam="${i}">📷 ${bPh(i).length?'더 찍기':'촬영'}</button><button type="button" class="chip" data-bpick="${i}">앨범${bPh(i).length?'에서 더':''}</button>${bPh(i).length>1?`<button type="button" class="btn--text" data-bdelall="${i}">모두 지우기</button>`:''}</span></div>${bPh(i).length?`<div class="bs-strip">${bPh(i).map((p,j)=>`<span class="bs-th"><img src="${p}" alt="사진 ${i+1}-${j+1}"><button type="button" data-bdel="${i}-${j}" aria-label="사진 ${i+1}-${j+1} 지우기">✕</button>${j?`<button type="button" class="bs-l" data-bleft="${i}-${j}" aria-label="앞으로">‹</button>`:''}</span>`).join('')}</div>`:''}</li>`).join('');
  blogPickPaint();
  $('#blgMemo').value=BLOG.memo||'';
  $('#blgTitles').innerHTML=(BLOG.titles||[]).map((t,i)=>`<button type="button" class="chip" data-btitle="${i}">${esc(t)}</button>`).join('');
  const has=!!BLOG.body;$('#blgOut').hidden=!has;if(has){$('#blgTitle').value=BLOG.title||'';if(document.activeElement!==$('#blgBody'))$('#blgBody').value=BLOG.body;if(document.activeElement!==$('#blgTags'))$('#blgTags').value=BLOG.tags||'';blogPrev()}}
function blogPrev(){const body=$('#blgBody').value;$('#blgPrev').innerHTML=body.split('\n').map(l=>{const m=l.match(/^\[사진 (\d): ([^\]]+)\]$/);if(m){const P=bPh(+m[1]-1);return P.length?P.map((p,j)=>`<img src="${p}" alt="사진 ${m[1]}-${j+1}">`).join(''):`<p class="bp-miss">📷 사진 ${m[1]} · ${esc(m[2])} (아직 없어요)</p>`}return l?`<p>${esc(l)}</p>`:'<br>'}).join('')}
function blogOpen(stk){if(document.documentElement.dataset.ui==='big')return;
  if(stk){const s=stkList().find(x=>x.id===stk);if(s){const slot=BLOG_FOOD_SLOT[BLOG.mode];if(!bPh(slot).length)blogSetPhoto(slot,s.img);if(s.name&&!blines(BLOG.f.menus).length)BLOG.f.menus=s.name}}
  blogStore();blogRender();$('#blogOv').classList.add('on');document.body.style.overflow='hidden';playSfx('purr');toast('비밀 에디터 소환! 블로그 초안 작성기가 열렸어요');fxPop($('#blogOv .modal'))}
function blogClose(){$('#blogOv').classList.remove('on');document.body.style.overflow='';blogStore()}
function blogFull(){return `${BLOG.title}\n\n${BLOG.body}\n\n${BLOG.tags}`.trim()}
function blogDownload(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const blogSafe=s=>String(s||'블로그 초안').replace(/[^\w가-힣 ._-]/g,'').trim().slice(0,40)||'블로그 초안';

$('#blogOv').addEventListener('click',async e=>{const T=e.target;
  if(T===$('#blogOv')||T.closest('[data-blgx]')){blogClose();return}
  const md=T.closest('[data-bmode]');if(md){if(md.dataset.bmode!==BLOG.mode){const old=BLOG.mode,fs=bPh(BLOG_FOOD_SLOT[old]);BLOG.mode=md.dataset.bmode;BLOG.tone='base';
      if(fs.length&&!bPh(BLOG_FOOD_SLOT[BLOG.mode]).length){BLOG.photos[BLOG_FOOD_SLOT[BLOG.mode]]=fs;BLOG.photos[BLOG_FOOD_SLOT[old]]=[]}BLOG.body='';blogStore();playSfx('select');blogRender()}return}
  const tn=T.closest('[data-btone]');if(tn){BLOG.tone=tn.dataset.btone;blogStore();playSfx('select');blogRender();return}
  const sl=T.closest('[data-bslot]');if(sl)BLOG_SLOT=+sl.dataset.bslot;
  const cm=T.closest('[data-bcam]');if(cm){BLOG_SLOT=+cm.dataset.bcam;playSfx('tap');$('#blgCam').click();return}
  const pk=T.closest('[data-bpick]');if(pk){BLOG_SLOT=+pk.dataset.bpick;playSfx('tap');$('#blgPick').click();return}
  const dl=T.closest('[data-bdel]');if(dl){const [a,b]=dl.dataset.bdel.split('-').map(Number);bPh(a).splice(b,1);blogStore();playSfx('reject');blogRender();return}
  const da=T.closest('[data-bdelall]');if(da){BLOG.photos[+da.dataset.bdelall]=[];blogStore();playSfx('reject');blogRender();return}
  const lf=T.closest('[data-bleft]');if(lf){const [a,b]=lf.dataset.bleft.split('-').map(Number),A=bPh(a);if(b>0){[A[b-1],A[b]]=[A[b],A[b-1]];blogStore();playSfx('tap');blogRender()}return}
  if(sl){document.querySelectorAll('#blgShots .blg-shot').forEach(x=>x.classList.toggle('on',x===sl));return}
  if(T.closest('#blgFind')){blogFind();return}
  const bm=T.closest('[data-bmenu]');if(bm){const m=(BLOG.f.placeMenu||[])[+bm.dataset.bmenu];if(m){const cur=String(BLOG.f.menus||''),L=blines(cur);if(L.includes(m))BLOG.f.menus=cur.split('\n').filter(x=>x.trim()!==m).join('\n');else BLOG.f.menus=(cur.trim()?cur.replace(/\s+$/,'')+'\n':'')+m;playSfx('select');blogStore();blogRender()}return}
  const pc=T.closest('[data-bplace]');if(pc){const pl=BLOG_PICK[+pc.dataset.bplace];if(pl){playSfx('select');blogUsePlace(pl)}return}
  if(T.closest('#blgSample')){blogMerge(BLOG_SAMPLE);{const A=bAuto();for(const k of Object.keys(BLOG_SAMPLE))if(k!=='shop'&&BLOG.f[k]===BLOG_SAMPLE[k])A[k]=BLOG_SAMPLE[k]}blogStore();playSfx('select');toast('샘플 가게로 채웠어요. 내 가게 정보로 바꿔 주세요');return}
  if(T.closest('#blgExtract')){const o=blogExtract($('#blgPaste').value);const n=Object.keys(o).length;if(!n){fxShake($('#blgPaste'));playSfx('error');toast('가게 정보를 찾지 못했어요');return}blogMerge(o);playSfx('success');toast(`가게 정보 ${n}개를 채웠어요`);return}
  if(T.closest('#blgMake')){const r=blogBuild();BLOG.body=r.body;BLOG.tags=r.tags;BLOG.titles=r.titles;BLOG.title=BLOG.title&&!r.titles.includes(BLOG.title)?BLOG.title:r.titles[0];blogStore();blogRender();
    $('#blgTitles').innerHTML=r.titles.map((t,i)=>`<button type="button" class="chip" data-btitle="${i}">${esc(t)}</button>`).join('');playSfx('success');fxPop($('#blgOut'));$('#blgOut').scrollIntoView({block:'start',behavior:'smooth'});return}
  const tt=T.closest('[data-btitle]');if(tt){BLOG.title=(BLOG.titles||[])[+tt.dataset.btitle]||'';$('#blgTitle').value=BLOG.title;blogStore();playSfx('select');fxPop(tt);return}
  if(T.closest('#blgCopy')){BLOG.body=$('#blgBody').value;BLOG.tags=$('#blgTags').value;BLOG.title=$('#blgTitle').value;blogStore();try{await copyText(blogFull());playSfx('copy');toast('복사했어요! 블로그 글쓰기에 붙여 넣고 [사진 n] 자리에 사진을 넣어 주세요');fxPop(T.closest('#blgCopy'))}catch(x){playSfx('error');toast('복사하지 못했어요')}return}
  const dw=T.closest('[data-bdl]');if(dw){const md2=dw.dataset.bdl==='md';const body=$('#blgBody').value.replace(/^\[사진 (\d): ([^\]]+)\]$/gm,(m,n,t)=>{if(!md2)return m;const k=bPh(+n-1).length;return k>1?Array.from({length:k},(_,j)=>`![사진 ${n}-${j+1} · ${t}](사진${n}-${j+1}.jpg)`).join('\n'):`![사진 ${n} · ${t}](사진${n}.jpg)`});
    blogDownload(`${blogSafe($('#blgTitle').value)}.${md2?'md':'txt'}`,md2?`# ${$('#blgTitle').value}\n\n${body}\n\n${$('#blgTags').value}\n`:`${$('#blgTitle').value}\n\n${body}\n\n${$('#blgTags').value}\n`,md2?'text/markdown':'text/plain');playSfx('copy');fxPop(dw);return}
  if(T.closest('#blgPhotos')){const L=[];BLOG.photos.forEach((_,i)=>{const P=bPh(i);P.forEach((p,j)=>L.push([p,i,P.length>1?`사진${i+1}-${j+1}`:`사진${i+1}`]))});if(!L.length){toast('넣은 사진이 없어요');return}
    for(const [p,i,nm] of L){if(window.FridgeBridge||typeof stkSaveImage!=='function'){await stkSaveImage(p,nm)}else{const a=document.createElement('a');a.href=p;a.download=`${nm}_${BLOG_SHOTS[BLOG.mode][i][0].replace(/[^\w가-힣]/g,'')}.jpg`;document.body.appendChild(a);a.click();a.remove()}await new Promise(r=>setTimeout(r,250))}
    playSfx('copy');toast(`사진 ${L.length}장을 순서대로 저장했어요`);return}
  if(T.closest('#blgSave')){const d=lsJ(BLOG_KEY,{})||{};const S=Array.isArray(d.saved)?d.saved:[];BLOG.ts=Date.now();S.unshift({...BLOG,id:Date.now().toString(36)});d.saved=S.slice(0,5);d.cur=BLOG;
    try{localStorage.setItem(BLOG_KEY,JSON.stringify(d));playSfx('success');toast('초안을 저장했어요 (최근 5개까지)')}catch(x){d.saved=S.slice(0,5).map(s=>({...s,photos:[[],[],[],[],[]]}));try{localStorage.setItem(BLOG_KEY,JSON.stringify(d))}catch(y){}playSfx('error');toast('저장 공간이 부족해 사진은 빼고 저장했어요')}fxPop(T.closest('#blgSave'));return}
  if(T.closest('#blgLoad')){const S=(lsJ(BLOG_KEY,{})||{}).saved||[];if(!S.length){toast('저장한 초안이 없어요');return}const box=$('#blgLoadList')||(()=>{T.closest('.blg-acts').insertAdjacentHTML('afterend','<ul class="blg-loads" id="blgLoadList"></ul>');return $('#blgLoadList')})();
    box.innerHTML=S.map((s,i)=>`<li><button type="button" class="btn--text" data-bload="${i}">${esc(s.title||blines(s.f&&s.f.menus)[0]||(s.f&&s.f.shop)||'제목 없는 초안')} <span class="t-caption">${new Date(s.ts).toLocaleDateString('ko-KR')} · ${s.mode==='home'?'집밥':'외식'}</span></button></li>`).join('');playSfx('tap');return}
  const ld=T.closest('[data-bload]');if(ld){const s=((lsJ(BLOG_KEY,{})||{}).saved||[])[+ld.dataset.bload];if(s){BLOG={...blogNew(),...s,photos:bPhN(s.photos)};blogStore();const l=$('#blgLoadList');l&&l.remove();blogRender();if(BLOG.titles)$('#blgTitles').innerHTML=BLOG.titles.map((t,i)=>`<button type="button" class="chip" data-btitle="${i}">${esc(t)}</button>`).join('');playSfx('success');toast('초안을 불러왔어요')}return}
  if(T.closest('#blgReset')){if(BLOG.body&&!confirm('지금 초안을 지우고 새로 쓸까요?'))return;BLOG=blogNew();blogStore();blogRender();playSfx('reject')}});
$('#blogOv').addEventListener('input',e=>{const f=e.target.dataset&&e.target.dataset.bf;if(f){BLOG.f[f]=e.target.value;clearTimeout(window.__blgT);window.__blgT=setTimeout(blogStore,400);return}
  if(e.target.id==='blgMemo'){BLOG.memo=e.target.value;blogStore();return}
  if(e.target.id==='blgBody'){BLOG.body=e.target.value;blogPrev();clearTimeout(window.__blgT);window.__blgT=setTimeout(blogStore,400);return}
  if(e.target.id==='blgTags'||e.target.id==='blgTitle'){BLOG.tags=$('#blgTags').value;BLOG.title=$('#blgTitle').value;blogStore()}});
$('#blogOv').addEventListener('change',e=>{const bf=e.target.dataset&&e.target.dataset.bf;if(BLOG.mode==='visit'&&(bf==='shop'||bf==='where')&&(BLOG.f.shop||'').trim()){if(bf==='shop'&&(BLOG.f.placeId||Object.keys(bAuto()).length))bClearAuto();clearTimeout(window.__blgF);window.__blgF=setTimeout(()=>blogFind(true),300)}if(e.target.dataset&&e.target.dataset.bf==='menus'&&BLOG.mode==='home')blogRender()});
for(const id of ['#blgCam','#blgPick'])$(id).addEventListener('change',async e=>{const F=[...(e.target.files||[])].filter(f=>/^image\//.test(f.type)||!f.type);e.target.value='';if(!F.length)return;const U=[];for(const f of F){try{U.push(await blogFileURL(f))}catch(x){}}blogAddPhotos(BLOG_SLOT,U)});
document.addEventListener('paste',async e=>{if(!$('#blogOv').classList.contains('on'))return;const I=[...(e.clipboardData&&e.clipboardData.items||[])].filter(x=>/^image\//.test(x.type));if(!I.length)return;e.preventDefault();
  const U=[];for(const it of I){try{U.push(await blogFileURL(it.getAsFile()))}catch(x){}}blogAddPhotos(BLOG_SLOT,U)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#blogOv').classList.contains('on'))blogClose()});
