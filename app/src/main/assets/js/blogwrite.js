/* ── 블로그 초안 글쓰기 v87: 형식 여러 가지 · 같은 말 반복 없이 · 해시태그 넉넉하게 ──
   · blogdraft.js 다음에 불러와서 blogBuild()를 바꿔 끼워요 (입력 칸 · 사진 칸 · 저장은 그대로).
   · 글 형식 칩: 자동(누를 때마다 다른 형식) / 기록형 / 요약 먼저 / 시간순 / 메뉴별 (집밥: 기록형 / 레시피 카드 / 일기형 / 요약 먼저)
   · 문장 고르기(bW): 같은 문장 두 번 안 쓰기 · 연달아 같은 말로 시작 안 하기 · '무난/만족/든든…' 같은 말은 한 번만 쓰기.
   · 템플릿 표기: {키} = 값, {키|을} = 값 + 받침에 맞는 조사(을/를 · 은/는 · 이/가 · 과/와 · 로/으로 · 이라/라)
     값이 비어 있는 키가 들어간 문장은 고르지 않아요 (예: 동네를 안 적으면 동네가 들어간 문장은 빼요).
   · 해시태그: 가게 · 동네/역/구 · 업종 · 메뉴 · 상황(회식·주차·심야…) · 톤 · 기본 태그를 모아 최대 30개. */
const BW_JOSA={을:['을','를'],은:['은','는'],이:['이','가'],과:['과','와'],이라:['이라','라'],이에요:['이에요','예요']};
function bwFill(t,v){return t.replace(/\{(\w+)(?:\|([가-힣]+))?\}/g,(m,k,j)=>{const w=String(v[k]==null?'':v[k]);if(!j)return w;if(j==='로')return euro(w);const o=BW_JOSA[j];return o?josa(w,o[0],o[1]):w+j})}
const bwNeeds=(t,v)=>[...t.matchAll(/\{(\w+)/g)].every(m=>String(v[m[1]]==null?'':v[m[1]]).trim());
const BW_WATCH=['무난','만족','편하게','든든','깔끔','맛있었','좋았','골랐','주문했','다녀왔','손이 가','생각이 나','기대','분위기','추천'];
function bW(v){const used=new Set(),heads=[],cnt={};const n=s=>s.replace(/[\s.,!~?]/g,'');
  const ok=s=>!used.has(n(s))&&!heads.slice(-2).includes(n(s).slice(0,4))&&!BW_WATCH.some(w=>s.includes(w)&&cnt[w]>=1);
  const take=s=>{used.add(n(s));heads.push(n(s).slice(0,4));BW_WATCH.forEach(w=>{if(s.includes(w))cnt[w]=(cnt[w]||0)+1});return s};
  const raw=new Set();
  return {p(arr){const T0=(arr||[]).filter(t=>bwNeeds(t,v)),T=T0.filter(t=>!raw.has(t)).length?T0.filter(t=>!raw.has(t)):T0,A=T.map(t=>[t,bwFill(t,v)]);if(!A.length)return '';const B=A.filter(x=>ok(x[1])),C=B.length?B:A.filter(x=>!used.has(n(x[1]))),D=C.length?C:A;const c=D[Math.floor(Math.random()*D.length)];raw.add(c[0]);return take(c[1])},
    t:s=>take(s),v}}
const bwClean=x=>String(x||'').replace(/\s*\d[\d,]*\s*(원|g|인분|개|ml|잔|병).*$/,'').replace(/\s*\(.*?\)\s*/g,' ').trim();
const bwShuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ── 외식 문장 묶음 ── */
const BW_V={
  hook:{base:['{m1} 생각이 나서 다녀왔습니다.','메뉴 고민을 하기 싫을 때는 아는 맛이 최고입니다.','오늘의 목적지는 {shop}입니다.','요즘 유독 {m1|이} 당기더라구요.','퇴근길에 문득 {m1|이} 떠올라서 발걸음을 옮겼습니다.','지나갈 때마다 궁금했던 곳을 드디어 가봤어요.','배는 고프고 메뉴 고민은 하기 싫은 날이었습니다.','오늘은 고민 없이 {m1|로} 정했습니다.'],
    value:['요즘 밖에서 메뉴 두세 가지를 주문하면 생각보다 가격이 꽤 나오잖아요.','지갑도 배도 둘 다 챙기고 싶은 날이었습니다.','오늘도 점심값 방어에 나섰습니다.','맛도 양도 가격도 다 챙기고 싶은 날이었어요.','여럿이 모이면 결국 가격표부터 보게 되더라구요.','회식 장소 고르는 게 은근히 제일 어렵습니다.'],
    mood:['오래된 가게 특유의 분위기가 먼저 반겨주는 곳이었습니다.','문 열고 들어가는 순간부터 공기가 달랐어요.','이런 곳은 맛도 맛이지만 그 공간을 먹으러 가는 거죠.','간판부터 세월이 느껴지는 곳이었습니다.','조명 하나까지 감성이 한몫하는 곳이었어요.','오래 앉아 있고 싶어지는 공간이었습니다.']},
  intro:['이번에는 {where}에 있는 {shop}에 다녀왔습니다.','이번에는 {where} 근처 {shop}에 들렀어요.','{where} 쪽에 볼일이 있어서 {shop}에 들렀습니다.','오늘 기록할 곳은 {where}의 {shop}입니다.','{where}에서 이름은 자주 들었던 {shop}, 이번에 처음 가봤어요.','이번 기록은 {shop}입니다.','{shop}에 다녀온 이야기입니다.'],
  when:['{when}에 방문했어요.','{when} 방문 기록입니다.','{when}에 다녀온 후기입니다.'],
  order:['이날은 {ms|을} 주문했습니다.','주문한 메뉴는 {ms}입니다.','고민 끝에 {ms|로} 정했어요.','{ms|을} 시켜봤습니다.','테이블에 오른 메뉴는 {ms}.'],
  feel:{base:['결론부터 말하면 또 갈 의향 있습니다.','한 끼 잘 먹고 나온 날이었어요.','기대한 만큼 딱 맛있게 먹고 왔습니다.','배도 마음도 넉넉하게 채우고 왔어요.'],
    value:['가격 대비 만족도가 높았습니다.','계산서를 보고 한 번 더 웃은 집이었어요.','이 정도 구성이면 가성비는 확실합니다.'],
    mood:['공간이 주는 맛까지 같이 챙긴 한 끼였습니다.','음식도 공간도 오래 기억에 남을 것 같아요.','분위기에 반하고 맛에 한 번 더 반했습니다.']},
  info:['📌 {shop} 매장 정보','📌 {shop} 기본 정보','📌 찾아가는 길 · 영업 정보'],
  menuHead:['이날 주문한 메뉴','🧾 주문 내역','오늘의 주문'],
  why:{base:['먹고 싶은 메뉴 위주로 골랐습니다.','처음이라 대표 메뉴 위주로 담았어요.','제일 많이 찾는다는 메뉴부터 시켜봤어요.'],
    value:['가성비를 생각해서 메인 위주로 골랐습니다.','여럿이 나눠 먹기 좋은 메뉴로 맞췄어요.','양 많은 메뉴 위주로 담아봤습니다.'],
    mood:['이 집 분위기에 어울리는 메뉴로 골라봤습니다.','오래된 집의 시그니처부터 먼저 맛봤어요.','공간에 어울리는 한 상으로 맞춰봤습니다.']},
  dish:['주문한 {m1}입니다.','드디어 나온 {m1}.','{m1} 등장입니다.','기다리던 {m1|이} 나왔습니다.','오늘의 주인공, {m1}.'],
  taste:['{taste}, 이 한 줄로 설명이 끝나는 맛이었습니다.','먹어보니 {taste}, 딱 기대하던 그 맛이었어요.','{taste} 조합이라 젓가락이 쉬지를 않더라구요.','{taste} 포인트가 살아 있어서 계속 손이 가더라구요.'],
  plain:['간이 과하지 않아서 계속 들어가는 맛이었습니다.','첫 입부터 생각한 맛이 정확히 나왔어요.','양도 넉넉해서 보는 것만으로 배가 불렀습니다.','재료 맛이 살아 있는 쪽이었어요.','자극적이지 않은데 자꾸 생각나는 맛입니다.'],
  close3:['가까이서 보면 더 맛있어 보이는 비주얼.','이 부분이 오늘의 하이라이트였습니다.','사진으로 다 안 담기는 게 아쉬울 정도였어요.','윤기부터 남다른 한 접시.'],
  side:['함께 주문한 {m2}도 잘 어울렸어요.','{m2|은} 곁들이기 딱 좋았습니다.','사이드로 시킨 {m2}도 존재감이 확실했어요.','{m2}까지 같이 먹으니 조합이 완성됐습니다.'],
  end:['마무리까지 알차게 먹고 나왔습니다.','한 그릇 싹 비우고 나왔어요.','빈 접시가 오늘의 후기를 대신합니다.','마지막 한 입까지 아쉬운 맛이었어요.'],
  pointHead:['방문 포인트','✔ 가기 전에 알아두면 좋은 점','✔ 참고하면 좋은 점'],
  walk:['매장은 {walk} 거리에 있습니다.','{walk} 거리라 찾아가기 어렵지 않아요.','{walk}, 걸어서 금방이에요.'],
  sit:{base:['다음에는 다른 메뉴도 꼭 먹어보고 싶어요.','이 근처에 오면 다시 생각날 것 같은 집입니다.','혼자 가도, 둘이 가도 괜찮은 곳이었어요.'],
    value:['모임 장소 고민될 때 다시 찾을 것 같아요.','여럿이 가면 더 이득인 집입니다.','이 가격에 이 구성이면 또 오게 되겠더라구요.'],
    mood:['비 오는 날 다시 오고 싶은 곳입니다.','천천히 오래 머물다 가기 좋은 집이에요.','사진 찍기에도 좋은 공간이었어요.']},
  rec:{base:['{area} 주변에서 한 끼 할 곳을 찾는다면 후보로 넣어 보셔도 좋겠습니다.','{area}에서 {m1} 생각날 때 참고해 보세요.','{area} 근처라면 한 번쯤 들러볼 만합니다.'],
    value:['{area} 주변 가성비 좋은 회식·모임 장소를 찾는다면 참고해 보세요.','{area}에서 부담 없이 배부르게 먹고 싶을 때 떠올려 보세요.'],
    mood:['{area}에서 분위기 좋은 곳을 찾는다면 참고해 보세요.','{area}의 오래된 맛집을 좋아한다면 한 번 가보셔도 좋겠습니다.']},
  one:{base:['{m1} 한 접시로 기분까지 채운 {area}의 한 끼.','아는 맛이 제일 무섭다는 걸 다시 느낀 {shop}.','다음 방문 메뉴까지 정해두고 나온 집.','배부름 지수 MAX, {area}의 든든한 한 끼.'],
    value:['가격은 가볍게, {m1|은} 넉넉하게 즐긴 {area}의 한 끼.','지갑은 가볍게, 배는 무겁게 나온 {shop}.','회식 장소 고민 끝, {area}의 가성비 한 상.'],
    mood:['분위기 한 스푼, {m1} 한 접시로 완성된 {area}의 저녁.','시간이 천천히 흐르는 집, {shop}.','공간까지 맛있었던 {area}의 노포 한 끼.']}
};
/* 대표 드립(드르륵의자 말투) — 메모 칸 문장도 섞여요 */
const BW_DRIP=['맛있는거 옆에 맛있는거~','{m1|이} 빠지면 조금 섭섭하죠.','메뉴 고민을 하기 싫을 때는 다 시키면 됩니다.','이제 먹어도 돼?','접시 하나에 맛있는 것들의 정상회담이 열렸습니다.','뭐 어쩌라고. 맛있는데.','일단 한 입 먹고 생각하겠습니다.','사진 찍는 동안 참느라 혼났습니다.','이건 못 참지.','오늘 다이어트는 내일의 저에게 맡기겠습니다.'];
const BW_DRIPHOME=['오늘도 점심값 방어에 나섰습니다.','오늘도 과거의 저에게 감사하며 먹겠습니다.','{m1|이} 빠지면 조금 섭섭하잖아요.','화려하진 않아도 이런 한 끼가 힘이 되더라구요.','냉장고 속 재료들도 오늘 드디어 빛을 봤습니다.','설거지는 미래의 제가 하겠습니다.','사 먹는 맛 부럽지 않은 집밥 완성.','이 맛에 귀찮아도 해 먹습니다.'];

function bwFacts(F){const tips=String(F.tips||''),hours=String(F.hours||'');return {group:/단체|룸|대관/.test(tips),room:/룸/.test(tips),book:/예약/.test(tips),park:/주차|발렛/.test(tips),take:/포장/.test(tips),pet:/반려/.test(tips),
  h24:/24시간/.test(hours),brk:/브레이크/.test(hours),late:/~0[1-6]:\d\d|~24:00|익일/.test(hours.replace(/\s/g,'')),lunch:/점심/.test(F.when||''),dinner:/저녁|퇴근/.test(F.when||'')}}
function bwPoints(w,F,X){const L=[];if(F.walk)L.push(w.p(BW_V.walk));
  const T=[];if(X.group)T.push(X.room?'단체석·룸이 있어서 모임 장소로도 괜찮아 보였습니다.':'단체석이 있어서 모임 장소로도 괜찮아 보였습니다.');if(X.book)T.push('예약이 되니 붐비는 시간대라면 미리 예약하는 걸 추천해요.');if(X.park)T.push('주차가 가능해서 차를 가져가도 부담이 덜합니다.');if(X.take)T.push('포장도 돼서 집에서 즐기기에도 좋겠어요.');if(X.pet)T.push('반려동물 동반도 가능하다고 해요.');
  L.push(...T.slice(0,3).map(w.t));
  if(X.h24)L.push(w.t('24시간 영업이라 늦은 시간에도 걱정이 없어요.'));else if(X.late)L.push(w.t('늦게까지 영업해서 2차 장소로도 좋겠더라구요.'));
  if(X.brk)L.push(w.t('브레이크타임이 있으니 시간 맞춰 가시는 걸 추천해요.'));else if(F.hours&&!X.h24)L.push(w.t('영업시간은 바뀔 수 있으니 방문 전에 한 번 확인해 주세요.'));
  return L.slice(0,4)}
function bwInfo(w,F,shop){const L=[w.p(BW_V.info)];if(F.addr)L.push(`📍 ${F.addr}`);if(F.walk)L.push(`🚇 ${F.walk}`);blines(F.hours).forEach(h=>L.push(`⏰ ${h}`));if(F.tel)L.push(`☎️ ${F.tel}`);
  if(F.tips)L.push(`✔ ${F.tips.replace(/\s*가능$/,'')}${/가능$/.test(F.tips)?' 가능':''}`);return L}

/* ── 외식 글 ── */
function bwVisit(form){const F=BLOG.f,tone=BLOG.tone||'base',M=blines(F.menus),MN=M.map(bwClean).filter(Boolean);
  const shop=(F.shop||'').trim()||'이번 가게',where=(F.where||'').trim(),gu=(String(F.addr||'').match(/([가-힣]+)구\s/)||[])[1]||'',area=where||(gu?gu+'구':null);
  const m1=(F.best||'').trim()||MN[0]||'대표 메뉴',m2=MN.find(x=>x!==m1)||'',ms=(MN.slice(0,3).join(', ')+(MN.length>3?' 등':''));
  const v={shop,where,area,m1,m2,ms:M.length?ms:null,when:(F.when||'').replace(/[.\s]+$/,''),taste:(F.taste||'').replace(/[.\s]+$/,''),walk:F.walk||''};
  const w=bW(v),X=bwFacts(F),own=blogMemoLines(),dripPool=[...BW_DRIP,...own,...own];
  const hook=()=>w.p(BW_V.hook[tone]||BW_V.hook.base),intro=()=>w.p(BW_V.intro),feel=()=>F.feel?w.t(F.feel.trim().replace(/([^.!~?])$/,'$1.')):w.p(BW_V.feel[tone]||BW_V.feel.base);
  const tasteLine=()=>v.taste?w.p(BW_V.taste):w.p(BW_V.plain),drip=()=>w.p(dripPool),ph=i=>blogPhotoLine(i);
  const DS=F.placeMenuDesc||{},regM=Array.isArray(F.placeMenu)?F.placeMenu:[],descOf=m=>{const k=regM.find(x=>bwClean(x)===m);return k&&DS[k]?DS[k]:''};
  const desc=m=>{const d=descOf(m);if(!d)return null;const vv=w.v,old=vv.desc;vv.desc=d.replace(/[.\s]+$/,'');const s=w.p(['가게 메뉴 설명에는 "{desc}"라고 적혀 있더라구요.','메뉴판 설명을 보니 "{desc}"라고 하네요.','가게 소개로는 "{desc}". 직접 먹어보니 이해가 갔어요.']);vv.desc=old;return s};
  v.nmenu=regM.length>=5?String(regM.length):'';
  const p1=()=>w.p(['가게 앞에서 한 컷 남기고 들어갔습니다.','들어가기 전에 외관부터 담아봤어요.','자리에 앉자마자 가게 안부터 한 바퀴 둘러봤습니다.','도착하자마자 사진부터 찍는 건 이제 습관입니다.']);
  const p2=()=>w.p(['메뉴판부터 꼼꼼히 훑어봤어요.','메뉴는 총 {nmenu}가지라 고르는 재미가 있었습니다.','메뉴판 앞에서 한참 고민했습니다.','처음 온 곳이라 메뉴판 구경부터 했어요.']);
  const closeBlock=()=>{const L=['',BLOG_STYLE.close.visit];L.push(w.p(BW_V.sit[tone]||BW_V.sit.base));L.push(w.p(BW_V.rec[tone]||BW_V.rec.base));L.push('','한 줄 평',F.one?F.one.trim():w.p(BW_V.one[tone]||BW_V.one.base));return L};
  const L=[];
  if(form==='summary'){
    L.push(intro(),'','✔ 한눈에 보기');if(MN.length)L.push(`· 주문: ${ms}`);L.push(`· 맛 포인트: ${v.taste||(m2?`${m1}, ${m2}`:m1)}`);if(F.walk)L.push(`· 위치: ${F.walk}`);
    const who=[X.group?'회식·모임':null,X.late||X.h24?'늦은 시간 2차':null,tone==='mood'?'분위기 좋아하는 분':null,X.park?'차로 오는 분':null,!X.group&&!X.late?'가볍게 한 끼':''].filter(Boolean);L.push(`· 이런 분께: ${who.slice(0,2).join(', ')}`);
    L.push('',ph(0),'',hook(),v.when?w.p(BW_V.when):null,feel());
    L.push('',...bwInfo(w,F,shop),'','*내돈내산*','',ph(1),'',w.p(BW_V.menuHead),...M,w.p(BW_V.why[tone]||BW_V.why.base));
    L.push('',ph(2),'',`🍽 ${m1}`,w.p(BW_V.dish),desc(m1),tasteLine(),'',ph(3),'',drip(),w.p(BW_V.close3),'',ph(4),'',m2?w.p(BW_V.side):w.p(BW_V.end),m2?desc(m2):null);
    const good=[v.taste?`${v.taste}`:null,X.group?'단체석':null,X.book?'예약 가능':null,X.park?'주차 가능':null,X.h24?'24시간 영업':X.late?'늦게까지 영업':''].filter(Boolean),note=[X.brk?'브레이크타임 확인 필요':null,!X.park&&F.addr?'주차는 미리 확인':'' ,'인기 시간대 대기 가능'].filter(Boolean);
    L.push('','👍 좋았던 점',...(good.length?good:[m1]).slice(0,3).map(x=>`· ${x}`),'','✋ 참고할 점',...note.slice(0,2).map(x=>`· ${x}`));
  }else if(form==='timeline'){
    L.push(hook(),intro(),v.when?w.p(BW_V.when):null);
    L.push('','🚶 도착',ph(0),'',w.p(BW_V.feel.mood.concat(['가게 앞에 도착하니 벌써 맛있는 냄새가 났습니다.','생각보다 찾기 쉬운 위치였어요.','입구부터 사람들이 꽤 있더라구요.'])));
    L.push('','🧾 주문',ph(1),'',p2(),M.length?w.p(BW_V.order):null,w.p(BW_V.why[tone]||BW_V.why.base));
    L.push('','🔥 첫 입',ph(2),'',w.p(BW_V.dish),desc(m1),tasteLine());
    L.push('','😋 먹는 중',ph(3),'',drip(),w.p(BW_V.close3));
    L.push('','🍶 마무리',ph(4),'',m2?w.p(BW_V.side):w.p(BW_V.end),m2?desc(m2):null,feel());
    L.push('',...bwInfo(w,F,shop),'','*내돈내산*');
  }else if(form==='menu'){
    L.push(hook(),intro(),v.when?w.p(BW_V.when):null,feel(),'',ph(0),'',...bwInfo(w,F,shop),'','*내돈내산*','',ph(1),'',w.p(BW_V.menuHead),...M,w.p(BW_V.why[tone]||BW_V.why.base));
    const D=[m1,...MN.filter(x=>x!==m1)].slice(0,3),N=['①','②','③'],per=[[2,3],[4],[]];
    D.forEach((d,i)=>{const vv=Object.assign(w.v,{m1:d});L.push('',`${N[i]} ${d}`);per[i].forEach(k=>L.push(ph(k),''));
      L.push(i===0?w.p(BW_V.dish):w.p(['{m1|은} 곁들이기 좋은 메뉴였어요.','{m1}도 빼놓을 수 없죠.','다음으로 맛본 건 {m1}.','{m1|은} 생각보다 더 인상적이었습니다.','{m1|은} 조연이 아니라 또 하나의 주연이었어요.']),i===0?tasteLine():w.p(BW_V.plain));L.push(desc(d));if(i===0)L.push(drip());
      L.push('→ '+w.p(['재주문 의사 있음','다음에도 시킬 메뉴','처음이면 꼭 드셔보세요','함께 먹으면 더 좋은 메뉴','술안주로 강력 추천','나눠 먹기 좋은 메뉴']));vv.m1=m1});
    if(D.length<2)L.push('',ph(4),'',w.p(BW_V.end));
  }else{/* record: 기본 기록형 */
    L.push(hook(),intro(),v.when?w.p(BW_V.when):null,M.length?w.p(BW_V.order):null,feel());
    L.push('',ph(0),'',p1(),'',...bwInfo(w,F,shop),'','*내돈내산*','',ph(1),'',p2(),'',w.p(BW_V.menuHead),...M,w.p(BW_V.why[tone]||BW_V.why.base));
    L.push('',ph(2),'',`🍽 ${m1}`,drip(),w.p(BW_V.dish),desc(m1),tasteLine(),'',ph(3),'',drip(),w.p(BW_V.close3),w.p(BW_V.plain),'',ph(4),'',m2?w.p(BW_V.side):w.p(BW_V.end),m2?desc(m2):null,m2?w.p(BW_V.end):null);
  }
  const P=bwPoints(w,F,X);if(P.length)L.push('',w.p(BW_V.pointHead),...P);
  L.push(...closeBlock());
  /* 사진 1~5가 빠짐없이 순서대로 들어갔는지 확인 */
  const body=bwPhotoFix(L.filter(x=>x!=null).filter((x,i,a)=>x!==''||a[i-1]!=='').join('\n'));
  return {body:body.replace(/\n{3,}/g,'\n\n').trim(),tags:bwTagsVisit(F,{shop,where,gu,MN,m1,tone,X}),titles:bwTitlesVisit({shop,where:where||area,m1,m2,tone,when:v.when,X})}}

function bwPhotoFix(body){const L=body.split('\n');const has=new Set(L.map(l=>(l.match(/^\[사진 (\d):/)||[])[1]).filter(Boolean));
  const miss=[1,2,3,4,5].filter(n=>!has.has(String(n)));if(!miss.length)return body;
  const k=L.findIndex(l=>/^🪑/.test(l));const add=miss.flatMap(n=>[blogPhotoLine(n-1),'']);if(k>0)L.splice(k,0,...add,'');else L.push('',...add);return L.join('\n')}

/* ── 해시태그 ── */
const BW_CAT={육류:'고기집',고기:'고기집',소고기:'소고기',돼지고기:'삼겹살',양꼬치:'양꼬치',육회:'육회',곱창:'곱창',막창:'막창',한식:'한식',일식:'일식',중식:'중식',양식:'양식',이탈리아:'파스타',초밥:'초밥',스시:'스시',돈까스:'돈까스',돈가스:'돈까스',라멘:'라멘',국밥:'국밥',카페:'카페',디저트:'디저트',베이커리:'빵집',술집:'술집',이자카야:'이자카야',포차:'포차',호프:'호프',치킨:'치킨',피자:'피자',햄버거:'수제버거',분식:'분식',족발:'족발',보쌈:'보쌈',해물:'해산물',생선회:'횟집',회:'횟집',쌀국수:'쌀국수',베트남:'베트남음식',태국:'태국음식',인도:'인도커리',마라:'마라탕',샤브:'샤브샤브',냉면:'냉면',칼국수:'칼국수'};
const bwCats=c=>{const o=[];String(c||'').split(/[,>/·]/).map(x=>x.trim()).forEach(x=>{for(const k of Object.keys(BW_CAT))if(x.includes(k)&&!o.includes(BW_CAT[k]))o.push(BW_CAT[k])});return o.slice(0,2)};
function bwTagsVisit(F,o){const t=s=>bTag(s),A=String(o.where||'').replace(/역$/,''),S=String(o.shop),brand=bSplit(S).brand,cats=bwCats(F.cat),dong=(String(F.addr||'').match(/([가-힣]+동)\b/)||[])[1]||'';
  const L=[t(S),brand!==S.replace(/\s/g,'')?t(brand):''];
  if(A){L.push(t(A+'맛집'));if(/역$/.test(o.where||''))L.push(t(o.where+'맛집'));cats.forEach(c=>L.push(t(A+c)))}
  if(o.gu){L.push(t(o.gu+'맛집'),t(o.gu+'구맛집'))}if(dong)L.push(t(dong+'맛집'));
  cats.forEach(c=>L.push(t(c),/집$/.test(c)?'':t(c+'맛집')));
  o.MN.slice(0,6).forEach((m,i)=>{L.push(t(m));if(i<2){L.push(t(m+'맛집'));if(A)L.push(t(A+m))}});
  const X=o.X;if(X.group)L.push('#회식장소','#단체모임');if(X.room)L.push('#룸식당');if(X.park)L.push('#주차가능');if(X.book)L.push('#예약가능');if(X.h24)L.push('#24시간식당');else if(X.late)L.push('#심야식당','#2차장소');
  if(X.lunch)L.push('#점심맛집','#직장인점심');if(X.dinner)L.push('#저녁맛집','#퇴근후한잔');
  L.push(...(o.tone==='value'?['#가성비맛집','#회식맛집','#가성비']:o.tone==='mood'?['#노포','#노포맛집','#분위기맛집','#감성맛집']:['#맛집추천','#찐맛집']));
  L.push('#맛집탐방','#맛스타그램','#먹스타그램','#내돈내산','#내돈내산후기','#드르륵의자');
  return [...new Set(L.filter(x=>x&&x.length>2))].slice(0,30).join(' ')}
function bwTitlesVisit(o){const W=o.where?o.where+' ':null,K=o.tone==='value'?'가성비':o.tone==='mood'?'노포 감성':'맛집',T=[
  o.where?`${W}맛집 ${o.shop} ${o.m1} 내돈내산 후기`:`${o.shop} ${o.m1} 내돈내산 후기`,`${W}${o.m1} ${K} ${o.shop}${o.m2?` ${o.m2}까지`:''} 솔직 후기`,`${o.shop} ${o.when?o.when+' ':''}${o.m1} 다녀온 기록${o.where?' | '+o.where:''}`,
  `${o.m1} 생각날 때 가는 ${W}${o.shop}`,`${W}${o.X.group?'회식·모임 장소':o.X.late?'2차 장소':o.m1+' 맛집'} 추천 ${o.shop} 방문기`,`[${o.where||'맛집'}] ${o.shop} | ${o.m1}${o.m2?' · '+o.m2:''} 착석 후기`];
  const prev=BLOG.title||BW_PREVT;const S=bwShuffle(T).filter(x=>x!==prev);BW_PREVT=S[0];return S.slice(0,5)}
let BW_PREVT='';

/* ── 집밥 글 ── */
function bwHome(form){const F=BLOG.f,tone=BLOG.tone||'base',M=blines(F.menus),m1=M[0]||'오늘의 집밥',all=M.join(', ')||m1,R=blogRecipe(m1),FR=blogFridge();
  const inName=FR.have.filter(x=>M.join(' ').includes(x));const use=blines(F.ings).length?blines(F.ings):[...new Set([...inName,...(R?[...R.req,...R.opt].flatMap(g=>g.split('|')).filter(x=>FR.have.includes(x)):[])])].slice(0,8);
  const why=(F.why||'').trim(),v={m1,all,why,use:use.join(', '),rescue:FR.rescue.slice(0,3).join(', '),time:R?String(R.time):null,m2:M[1]||''};const w=bW(v),own=blogMemoLines(),drip=()=>w.p([...BW_DRIPHOME,...own,...own]),ph=i=>blogPhotoLine(i);
  const S=R&&R.steps&&R.steps.length?R.steps.slice(0,form==='recipe'?6:3):[];
  const open={base:['이번 해먹는 밥은 {m1}입니다.','오늘의 해먹는 밥, {m1}.','냉장고를 열었더니 {m1|이} 보였습니다.','오늘은 {m1|로} 한 끼를 차려봤어요.'],prep:['이번 주 밀프랩 도시락은 {m1}입니다.','매번 점심을 사 먹기보다는 이렇게 도시락을 준비하고 있어요.','오늘도 점심값 방어용 {m1} 도시락.'],special:['오늘은 {why|을} 기념해서 {m1|을} 차렸습니다.','{why}, 그냥 넘어가기 아쉬워서 밥상에 힘을 줬어요.','특별한 날엔 역시 직접 차린 한 상이죠.']}[tone]||[];
  const L=[];const tline=()=>v.time?w.p(['{m1|은} {time}분 정도면 완성되는 메뉴예요.','조리 시간은 {time}분 정도, 생각보다 금방입니다.','{time}분이면 충분한 메뉴라 부담이 없어요.']):null;
  const useLine=()=>use.length?w.p(['오늘 꺼낸 재료는 {use}입니다.','준비한 재료: {use}.','{use}, 오늘은 이 재료들이 출동했습니다.']):w.t('냉장고에 있던 재료들을 꺼냈습니다.');
  const rescueLine=()=>v.rescue?w.p(['냉장고에서 기다리던 {rescue}도 이번에 구출했어요.','유통기한이 다가오던 {rescue|을} 해결했습니다.']):null;
  const closeL=()=>['',BLOG_STYLE.close.home,`${all}.`,w.p(tone==='prep'?['한 가지 메뉴로 간편하게 점심을 해결할 수 있는 도시락이었습니다.','이번 주 점심도 이걸로 든든하게.','도시락 뚜껑 열 때가 제일 기대돼요.']:tone==='special'?['직접 만들어 기념하는 밥상도 나름의 의미가 있는 것 같아요.','함께 먹은 사람들 반응이 오늘의 별점입니다.']:['화려하진 않아도 든든한 한 끼였습니다.','이렇게 한 끼 해결하면 괜히 뿌듯하더라구요.','다음에는 재료를 조금 바꿔서 또 만들어 볼 생각이에요.']),w.p(['이번에도 소소한 집밥 기록을 남겨봅니다.','오늘의 기록 끝.','다음 해먹는 밥도 기대해 주세요.']),'','한 줄 평',F.one?F.one.trim():w.p(tone==='prep'?['오늘도 점심값은 아끼고 위장은 든든하게.','미래의 나를 위한 최고의 투자, 도시락.']:tone==='special'?['특별한 날, 밥상도 한층 더 든든하게.','기념일은 역시 집밥으로 완성.']:['냉장고는 가볍게, 밥상은 든든하게.','냉장고 털어서 차린 오늘의 일등 밥상.','있는 재료로 만든 없던 맛.'])];
  if(form==='recipe'){L.push(w.p(open),why&&tone!=='special'?w.t(why.replace(/([^.!~])$/,'$1.')):null,tline(),'',ph(0),'','📝 재료',...(use.length?use.map(x=>`· ${x}`):['· 냉장고 속 재료']),'',ph(1),'',rescueLine(),'','👩‍🍳 만드는 법',ph(2),'');
    if(S.length)S.forEach((s,i)=>L.push(`${i+1}. ${s}`));else L.push('1. (만든 순서를 적어 주세요)','2. ','3. ');
    L.push('',ph(3),'','💡 팁',w.p(['계량은 밥숟가락이랑 종이컵으로 대충 맞춰도 충분해요.','간은 마지막에 한 번 더 보는 게 포인트.','불 조절만 신경 쓰면 실패할 일 없는 메뉴예요.']),'',ph(4),'',drip());
  }else if(form==='diary'){L.push(w.p(['퇴근하고 냉장고 문을 열었습니다.','오늘 저녁은 뭐 먹지, 고민하다가 냉장고부터 열었어요.','배달 앱을 켰다가 다시 끄고 냉장고 앞에 섰습니다.']),'',ph(0),'',w.p(['완성작부터 먼저 보여드리면 이렇습니다.','결과물 먼저 공개합니다.','오늘의 한 상, 먼저 보고 가실게요.']),'',ph(1),'',useLine(),rescueLine(),w.p(open),why&&tone!=='special'?w.t(why.replace(/([^.!~])$/,'$1.')):null,tline(),'',ph(2),'',S.length?w.t(`${S[0].replace(/([^.])$/,'$1.')}`):w.t('재료를 볶아가며 간을 맞췄어요.'),drip(),'',ph(3),'',M[1]?w.p(['곁들임으로 {m2}도 함께 만들었습니다.','{m2}까지 곁들이니 한 상이 됐어요.']):w.p(['마무리 간은 마지막에 한 번 더 봐줬어요.','불을 끄기 직전에 한 번 더 맛을 봤습니다.']),'',ph(4),'',w.p(['완성!','짜잔, 오늘의 한 상.','드디어 완성된 오늘의 밥상.']),drip());
  }else if(form==='summary'){L.push(w.p(open),'','✔ 오늘의 한 상',`· 메뉴: ${all}`,use.length?`· 재료: ${use.join(', ')}`:null,v.time?`· 시간: 약 ${v.time}분`:null,v.rescue?`· 구출한 재료: ${v.rescue}`:null,'',ph(0),'',why&&tone!=='special'?w.t(why.replace(/([^.!~])$/,'$1.')):null,drip(),'',ph(1),'',useLine(),'',ph(2),'');
    if(S.length)S.forEach((s,i)=>L.push(`${i+1}. ${s}`));else L.push(w.t('팬에서 재료를 볶아가며 간을 맞췄어요.'));L.push('',ph(3),'',M[1]?w.p(['곁들임으로 {m2}도 함께 만들었습니다.']):w.t('마무리 간은 마지막에 한 번 더 봐줬어요.'),'',ph(4),'',drip());
  }else{L.push(w.p(open),tone==='special'?null:w.p(['냉장고에 있던 재료로 한 끼를 차려봤어요.','있는 재료로 뚝딱 만들어 봤습니다.']),why&&tone!=='special'?w.t(why.replace(/([^.!~])$/,'$1.')):null,drip(),'',ph(0),'',`🍳 ${m1}`,tline()||w.t(tone==='prep'?`${euro(m1)} 도시락을 준비했습니다.`:`${euro(m1)} 한 끼를 준비했습니다.`),'',ph(1),'',useLine(),rescueLine(),'',ph(2),'');
    if(S.length){S.forEach((s,i)=>L.push(`${i+1}. ${s}`));if(S.some(s=>/큰술|작은술|컵|스푼/.test(s)))L.push(w.t('계량은 밥숟가락이랑 종이컵으로 대충 맞췄는데 생각보다 잘 맞더라구요.'))}else L.push(w.t('팬에서 재료를 볶아가며 간을 맞췄어요.'));
    L.push('',ph(3),'',M[1]?w.p(['곁들임으로 {m2}도 함께 만들었습니다.','{m2}까지 곁들이니 한 상이 됐어요.']):w.t('마무리 간은 마지막에 한 번 더 봐줬어요.'),'',ph(4),'',drip())}
  L.push(...closeL());
  const body=bwPhotoFix(L.filter(x=>x!=null).filter((x,i,a)=>x!==''||a[i-1]!=='').join('\n'));
  const tg=['#해먹는밥','#집밥','#집밥기록','#오늘뭐먹지',...M.slice(0,4).map(bTag),bTag(m1+'만들기'),bTag(m1+'레시피'),...use.slice(0,4).map(x=>bTag(x+'요리')),use[0]?bTag(use[0]+'레시피'):null,
    ...(tone==='prep'?['#밀프랩','#밀프랩도시락','#직장인도시락',bTag(m1+'도시락'),'#도시락메뉴','#점심도시락','#도시락싸기','#직장인점심']:tone==='special'?['#특별한날','#집밥일기','#홈파티','#기념일상차림','#홈쿡']:['#냉장고털기','#냉장고파먹기','#자취요리','#간단요리','#혼밥']),
    ...use.slice(0,3).map(bTag),...(v.rescue?['#냉파','#식재료구출']:[]),M.length>1?'#한상차림':'#한그릇요리','#집밥메뉴','#오늘의요리','#요리일기','#요리스타그램','#집밥스타그램','#먹스타그램','#홈쿡','#드르륵의자'];
  const tags=[...new Set(tg.filter(x=>x&&x.length>2))].slice(0,30).join(' ');
  const U=use.slice(0,2).join(' ');const T=tone==='prep'?[`직장인 밀프랩 도시락 ${euro(m1)} 준비한 점심 해먹는 밥`,`${m1} 밀프랩 도시락 | 오늘도 점심값 방어`,`${U?U+' 활용 ':''}${m1} 도시락 해먹는 밥`,`일주일 점심 걱정 끝, ${m1} 도시락 만들기`,`${m1} 도시락 레시피 | 직장인 밀프랩 기록`]
    :tone==='special'?[`${why||'특별한 날'} 기념 집밥 ${all}까지 해먹는 밥`,`${why||'특별한 날'} 밥상 ${m1} 해먹는 밥`,`${all} 차린 ${why||'특별한 날'} 집밥 기록`,`${why||'특별한 날'}엔 집밥, ${m1} 한 상 차리기`]
    :[`냉장고 털기 ${m1} 해먹는 밥`,`${U?euro(U)+' 만든 ':''}${m1} 집밥 기록`,`${all}까지 차린 오늘의 해먹는 밥`,`${v.time?v.time+'분 완성 ':''}${m1} 만들기 | 자취 요리`,`있는 재료로 뚝딱, ${m1} 레시피`];
  return {body:body.replace(/\n{3,}/g,'\n\n').trim(),tags,titles:(()=>{const S=bwShuffle(T).filter(x=>x!==BW_PREVT);BW_PREVT=S[0];return S})()}}

/* ── 글 형식 칩 ── */
const BW_FORMS={visit:[['auto','자동(매번 다르게)'],['record','기록형'],['summary','요약 먼저'],['timeline','시간순'],['menu','메뉴별']],home:[['auto','자동(매번 다르게)'],['record','기록형'],['recipe','레시피 카드'],['diary','일기형'],['summary','요약 먼저']]};
let BW_LAST='';
function blogBuild(){if(BLOG.title&&(BLOG.titles||[]).includes(BLOG.title)){BW_PREVT=BLOG.title;BLOG.title=''}/* 자동 제목은 다시 쓸 때 새 제목으로 */
  const home=BLOG.mode==='home',L=BW_FORMS[home?'home':'visit'].map(x=>x[0]).filter(x=>x!=='auto');let f=BLOG.form&&L.includes(BLOG.form)?BLOG.form:'auto';
  if(f==='auto'){const c=L.filter(x=>x!==BW_LAST);f=c[Math.floor(Math.random()*c.length)]}BW_LAST=f;BLOG.formUsed=f;
  return home?bwHome(f):bwVisit(f)}
(function(){const R0=blogRender;blogRender=function(){R0.apply(this,arguments);const tn=document.getElementById('blgTones');if(!tn)return;let fx=document.getElementById('blgForms');
  if(!fx){fx=document.createElement('div');fx.id='blgForms';fx.className='blg-chips blg-forms';fx.setAttribute('role','group');fx.setAttribute('aria-label','글 형식');tn.insertAdjacentElement('afterend',fx)}
  const cur=BLOG.form||'auto';fx.innerHTML='<span class="t-caption">글 형식</span>'+BW_FORMS[BLOG.mode==='home'?'home':'visit'].map(([k,n])=>`<button type="button" class="chip" data-bform="${k}" aria-pressed="${k===cur}">${n}</button>`).join('');
  const mk=document.getElementById('blgMake');if(mk)mk.textContent=BLOG.body?'다른 버전으로 다시 쓰기':'초안 만들기'};
  document.getElementById('blogOv').addEventListener('click',e=>{const b=e.target.closest('[data-bform]');if(!b)return;BLOG.form=b.dataset.bform;blogStore();playSfx('select');blogRender()})})();
