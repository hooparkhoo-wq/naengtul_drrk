/* ── v185 함께 먹으면 좋은 레시피 — 요리 전문가의 페어링 · 상차림 원칙을 규칙 · 가중치 표로 (AI 호출 없음) ──
   메뉴마다 갈래(국물 · 밥 · 면 · 메인 · 반찬 · 분식) · 끼니 맥락(밥상 · 한 그릇 · 안주/야식 · 브런치) ·
   맛(매콤 · 기름짐 · 짠맛 · 개운함 · 담백) · 조리법(국물 · 불/기름 · 불 없이) · 식감(부드러움 · 아삭 · 쫄깃) · 주재료를 읽고,
   아래 PR_RULE 표의 원칙마다 점수를 더해요. 점수 + 냉장고 재료 매칭률 + 내 레시피 우선도를 합쳐 2~4개(부모님 모드 2개)를 골라
   가장 크게 작용한 원칙을 「이유 한 줄」로 보여 줘요. 맞는 짝이 모자라면 원칙을 조금씩 풀어서라도 2개는 채워요. */
const PR_CACHE=new Map(),PR_SEEN=new Map(),PR_MEMO=new Map();/* 다른 메뉴에서 이미 보여 준 추천은 조금 뒤로(같은 것만 반복되지 않게) */
const prSeenPen=(cid,bid)=>{const S=PR_SEEN.get(cid);if(!S)return 0;let n=0;for(const b of S)if(b!==bid)n++;return Math.min(8,n*2)};
const prDay=()=>new Date().toISOString().slice(0,10);
/* 메뉴추천 탭을 누르거나 다른 메뉴를 고를 때마다 새 조합(같은 화면을 다시 그릴 땐 그대로) */
let PR_TOKEN=Date.now()%100000,PR_LAST='';const PR_HK='fridge-chef-pair-hist';
const prHist=()=>{try{return JSON.parse(localStorage.getItem(PR_HK)||'[]')}catch(e){return []}};
function prPushHist(ids){try{const H=prHist().filter(x=>!ids.includes(x));localStorage.setItem(PR_HK,JSON.stringify([...ids,...H].slice(0,40)))}catch(e){}}
function prRand(seed){let h=2166136261;for(const ch of String(seed)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return ((h>>>0)%10000)/10000}}
const PR_MEAT=/(돼지고기|소고기|쇠고기|닭|오리|삼겹|목살|항정|차돌|우삼겹|불고기|갈비|스테이크|오징어|낙지|쭈꾸미|주꾸미|새우|연어|고등어|생선|베이컨|햄|스팸|소시지|소세지|차슈)/;
/* 주재료 묶음: 같은 묶음끼리는 겹친 조합이에요 */
const PR_FAM=[['계란',/(계란|달걀|메추리알|에그|오믈렛)/],['감자',/감자/],['어묵',/(어묵|오뎅)/],['두부',/(두부|순두부)/],['김치',/김치/],['콩나물',/콩나물/],['떡',/떡/],['돼지',/(돼지|삼겹|목살|항정|제육|스팸|햄|베이컨|소시지|소세지)/],['소',/(소고기|쇠고기|불고기|차돌|우삼겹|갈비|스테이크)/],['닭',/닭/],['해물',/(오징어|낙지|쭈꾸미|주꾸미|새우|조개|홍합|바지락)/],['생선',/(고등어|연어|생선|갈치|삼치|대구|동태|황태|북어)/],['면',/(면|국수|파스타|스파게티|우동|라면)/],['밥',/(밥|덮밥|비빔밥)/]];
function prInfo(r){const k=r.id;let c=PR_CACHE.get(k);if(c&&c.n===r.name)return c;
  const n=nameKey(r),req=(r.req||[]).join(' '),all=n+' '+req;let cat='';
  if(/(양념장|소스|드레싱|양념|육수|다대기|맛간장|맛술|시즈닝)$/.test(n))cat='sauce';
  else if(/(쿠키|케이크|케익|머핀|마들렌|스콘|푸딩|젤리|아이스크림|라떼|에이드|스무디|주스|식혜|수정과|차$|청$|잼$|빙수|타르트|브라우니|와플|팬케이크|티라미수|도넛|마카롱|파이$|양갱|약과|복숭아|샤인머스캣|딸기|무화과|과일|꿀$|요거트볼|그래놀라|후무스|딥$|콩포트|절임과일|맛탕|군고구마|군밤)/.test(n))cat='dessert';
  else if(/(볶음밥|덮밥|비빔밥|김밥|주먹밥|무스비|카레|커리|오므라이스|리조또|필라프|컵밥|솥밥|밥버거|밥|죽|부타동|규동|가츠동|돈부리)$/.test(n))cat='rice';
  else if(/(국수|파스타|스파게티|우동|라면|라볶이|냉면|쫄면|소바|올리오|짜장면|짬뽕|면)$/.test(n)||/파스타|스파게티/.test(n))cat='noodle';
  else if(/(찌개|짜글이|전골|국밥|국|탕|수프|스프|육개장|해장국)$/.test(n))cat='soup';
  else if(/(떡볶이|토스트|샌드위치|샌디치|피자|핫도그|만두|웨지감자|군고구마|버거|김말이|튀김|핫바|떡꼬치|콘치즈|강정|치킨|그라탕)$/.test(n))cat=PR_MEAT.test(all)&&/(강정|치킨)$/.test(n)?'main':'snack';
  else if(/(조림|장조림|무침|겉절이|김치|장아찌|나물|전|부침개|말이|샐러드|계란찜|달걀찜|마약계란|생채|냉채|피클|볶음)$/.test(n))cat=(/볶음$|전$/.test(n)&&PR_MEAT.test(all))?'main':'side';
  else if(/(구이|찜|스테이크|제육|불고기|갈비|수육|보쌈|까스|커틀릿|감바스|두부김치|족발|닭갈비|삼겹살)$/.test(n))cat='main';
  else cat=PR_MEAT.test(all)?'main':'side';
  const west=/(파스타|스파게티|올리오|크림|리조또|피클|라자냐|뇨끼|부르스케타|카프레제|코울슬로|웨지감자|매시|미트볼|빠네|라구|타코|부리또|퀘사디아|그라탕|감바스|피자|스테이크|샐러드|수프|스프|토스트|샌드위치|샌디치|버터|오믈렛|브런치|베이글|치아바타|포카치아|부라타|리코타|바게트|마스카포네|브리|잠봉|모르타델라|프로슈토|하몽|살라미|크루아상|크로와상|크로플|모닝빵|머핀|팬케이크|와플|프렌치|크림치즈|그릭|요거트|그래놀라|후무스|타르틴|파니니|버거|핫도그|베네딕트|샥슈카|키슈|프리타타|시저|페스토|바질|올리브|아보카도|파르메산|파마산|고르곤졸라|모짜렐라|모차렐라|피스타치오|브레드|빵$|타르트|쿠스쿠스|퀴노아|오트밀|포리지)/.test(n)||/(마스카포네|브리치즈|부라타|모르타델라|프로슈토|바질페스토|발사믹|올리브오일|크림치즈|리코타)/.test(all);
  c={n:r.name,cat,kind:kindOf(r),west,soupy:cat==='soup',
    spicy:/(김치찌개|김치찜|고추장|고춧가루|청양|매운|매콤|얼큰|칼칼|불닭|떡볶이|짬뽕|육개장|제육|닭볶음탕|닭도리탕|비빔|마라|낙지|쭈꾸미|주꾸미|닭갈비)/.test(all),
    oily:/(튀김|까스|치킨|강정|전$|부침|크림|마요|삼겹|항정|감바스|피자|콘치즈|만두|스팸|베이컨|치즈|버터|제육|보쌈|족발|갈비)/.test(all),
    salty:/(조림|장조림|장아찌|젓갈|간장게장|장$|짠지|무말랭이|멸치볶음|진미채)/.test(n),
    fresh:/(무침|겉절이|샐러드|오이|나물|생채|냉국|냉채|피클|양배추|무생채|초무침|레몬|상큼)/.test(n),
    mild:/(계란찜|달걀찜|계란말이|달걀말이|두부|감자|맑은|미역국|계란국|달걀국|콩나물국|뭇국|무국|죽|담백|고소|수프|스프|오믈렛|순두부)/.test(n)&&!/(얼큰|매운|매콤|짬뽕|김치)/.test(n),
    nofire:/(무침|겉절이|샐러드|생채|피클|냉채|냉국|장아찌|김치$|숙회|데침)/.test(n),
    fire:/(볶음|구이|전$|튀김|부침|까스|강정|치킨|스테이크|감바스|그라탕|피자)/.test(n),
    soft:/(찜|계란말이|달걀말이|두부|죽|국$|탕$|수프|스프|순두부|그라탕|오믈렛|으깬|매시)/.test(n),
    crunchy:/(오이|양배추|무생채|생채|피클|튀김|전$|바삭|숙주|콩나물무침|겉절이|강정|칩|샐러드|김말이|깍두기)/.test(n),
    chewy:/(떡|면$|국수|라면|우동|쫄면|어묵|오징어|쭈꾸미|주꾸미|진미채|파스타)/.test(n),
    drink:/(안주|족발|보쌈|감바스|파전|김치전|튀김|치킨|골뱅이|두부김치|닭발|곱창|노가리|오징어볶음|쭈꾸미|주꾸미|닭똥집|먹태)/.test(n)||((r.tags||[]).includes('drink')&&cat==='snack'),
    fam:PR_FAM.filter(([,re])=>re.test(n+' '+(r.req||[]).slice(0,2).join(' '))).map(([f])=>f)};
  /* v186 요리 단위 세부 특성: 조리법 · 맛의 결 · 주재료 묶음 */
  c.method=cat==='soup'?'soup':/(파스타|스파게티|올리오|국수|면$|우동|라면|쫄면|냉면|소바)/.test(n)?'noodle':/(피자|빵|토스트|샌드위치|샌디치|그라탕|라자냐|베이글|치아바타|포카치아|바게트|오븐|키쉬|머핀)/.test(n)?'bake':
    /(무침|겉절이|샐러드|생채|피클|냉채|나물|장아찌)$/.test(n)?'raw':/(전|튀김|부침개|까스|강정|치킨|커틀릿)$/.test(n)?'fry':/(구이|스테이크|오븐구이|바베큐)$/.test(n)?'grill':/(찜|수육|보쌈)$/.test(n)?'steam':/볶음$|볶음밥|제육|불고기|감바스/.test(n)?'stir':cat==='rice'?'rice':'other';
  c.creamy=/(크림|치즈|까르보|버터|리코타|부라타|모짜|그라탕|알프레도|로제)/.test(all);
  c.tomato=/(토마토|아라비아따|마리나라|볼로네제|로제|살사|미트소스)/.test(all);
  c.acid=/(피클|초무침|겉절이|무생채|생채|샐러드|레몬|식초|냉채|오이|양배추|라임|발사믹|새콤|상큼)/.test(all.replace(/요거트/,''));
  c.nutty=/(전$|부침|계란말이|달걀말이|계란찜|들기름|참기름|깨|고소|볶음$|감자|두부구이|버섯)/.test(n);
  c.clear=c.soupy&&!c.spicy&&!/(된장|짜글이|전골|크림|카레)/.test(n);
  c.grp=/(돼지|삼겹|목살|항정|제육|스팸|햄|베이컨|소시지|소세지|소고기|쇠고기|불고기|차돌|우삼겹|갈비|스테이크|닭)/.test(all)?'meat':/(오징어|낙지|쭈꾸미|주꾸미|새우|조개|홍합|바지락|게|고등어|연어|생선|갈치|삼치|명태|동태|황태|북어|멸치|어묵|참치)/.test(all)?'sea':
    /(계란|달걀|메추리알)/.test(n)?'egg':/(두부|순두부)/.test(n)?'tofu':/(밀가루|강력분|부침가루|빵|면|파스타|떡|만두피)/.test(all)?'flour':/(치즈|우유|크림|요거트)/.test(n)?'dairy':'veg';
  /* v194 미슐랭 매트릭스: 맛 5축 · 식감 · 온도 · 주재료 짝꿍 */
  c.rq=req;
  c.umami=/(버섯|표고|멸치|다시마|간장|된장|치즈|파마산|새우|조개|굴|게살|명란|가쓰오|노른자|고기육수|사골|앤초비|토마토)/.test(all);
  c.heat=c.spicy||/(고추|청양|후추|카레|칠리|페페론치노|와사비|겨자|마늘종)/.test(all);
  c.sweet=/(단호박|고구마|옥수수|견과|호두|아몬드|땅콩|잣|참기름|버터|꿀|밤|계란말이|달걀말이|계란찜|달걀찜|연근조림|콘)/.test(all);
  c.clean=/(오이|양배추|무$|무국|뭇국|콩나물|두부|맑은|냉국|샐러드|미역국|계란국|배추국|청경채|숙주)/.test(n);
  c.crispy=/(튀김|전$|까스|바삭|강정|칩|크리스피|치킨|부침|크로켓|탕수)/.test(n);
  c.fluffy=/(감자|고구마|밤|단호박|매시)/.test(n);
  c.cold=/(냉|샐러드|무침|겉절이|피클|냉채|생채|카프레제|콜드|장아찌|김치$)/.test(n);
  c.heavy=c.oily||c.creamy||c.method==='fry'||(c.method==='bake'&&/(치즈|피자)/.test(all));
  c.pg=/(돼지|삼겹|목살|항정|제육|보쌈|수육|족발|스팸|햄|베이컨|소시지|소세지)/.test(all)?'pork':/(소고기|쇠고기|불고기|차돌|우삼겹|갈비|스테이크|육전|장조림)/.test(all)?'beef':/(닭|치킨)/.test(all)?'chicken':
    /(오징어|낙지|쭈꾸미|주꾸미|새우|조개|홍합|바지락|굴|게|고등어|연어|생선|갈치|삼치|명태|동태|황태|북어|대구|전복|문어)/.test(all)?'sea':/(계란|달걀)/.test(n)?'egg':/(두부)/.test(n)?'tofu':/(감자|고구마|단호박)/.test(n)?'potato':/(버섯)/.test(n)?'mush':cat==='noodle'?'noodle':cat==='rice'?'rice':'veg';
  /* 끼니 맥락: 밥상 · 한 그릇(밥 · 면 · 분식) · 안주/야식 · 브런치 */
  c.ctx=west?'brunch':c.drink&&cat!=='soup'&&cat!=='rice'?'drink':(cat==='rice'||cat==='noodle'||cat==='snack')?'bowl':'table';
  PR_CACHE.set(k,c);return c}
/* 갈래끼리 기본 짝(상차림 구조) — 점수 ×10 */
const PR_W={soup:{main:3,side:1.4,rice:1,snack:1},rice:{soup:2.6,main:2,side:1.2,snack:1},noodle:{main:2.4,snack:2.2,soup:1.6,rice:1.4,side:1},
  main:{soup:2.6,main:1.2,snack:1.6,rice:1.2,noodle:1,side:1.2},side:{main:3,soup:1.4,rice:1,snack:1.4},snack:{main:2.2,snack:2,soup:2,rice:1,side:1}};/* v190: 밑반찬보다 메인 · 한 그릇 위주 */
/* 전문가 원칙 표: [이름, 조건(b=선택 메뉴, c=후보), 점수, 이유 한 줄] — 맞는 원칙의 점수를 모두 더하고, 이유는 가장 큰 것 */
/* 식재료 궁합 사전: 선택 메뉴의 주재료 → 잘 맞는 짝꿍 재료가 들어간 곁들임 */
const prJ=(w,a,b)=>{const c=String(w).charCodeAt(String(w).length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b};
const PR_PAIRMAP={pork:[/(김치|상추|쌈|새우젓|사과|부추|파채|겉절이|된장)/,'돼지고기'],beef:[/(버섯|무국|뭇국|무생채|배|미나리|시금치|배추)/,'소고기'],chicken:[/(감자|레몬|양배추|치즈|무$|쌈무)/,'닭고기'],
  sea:[/(레몬|버터|미나리|콩나물|쑥갓)/,'해산물'],egg:[/(토마토|치즈|시금치|버섯|햄|베이컨|부추)/,'계란'],tofu:[/(김치|버섯|돼지|애호박)/,'두부'],potato:[/(버터|치즈|베이컨|소시지|크림|로즈마리)/,'감자'],
  mush:[/(버터|소고기|크림|두부|들기름)/,'버섯'],noodle:[/(김치|단무지|오이|만두|김밥)/,'면'],rice:[/(국$|탕$|찌개|계란|김$|장아찌)/,'밥']};/* 이름에 짝꿍 재료가 드러난 요리만(파 · 양파 · 마늘처럼 어디에나 들어가는 재료는 빼요) */
const PR_RULE=[
  /* v194 미슐랭 페어링: 맛의 균형 · 식감 대비 · 조리법과 온도 */
  ['산미 ↔ 기름짐',(b,c)=>b.heavy&&c.acid&&!c.heavy,9,(b,c)=>c.crunchy||c.cold?['기름진 풍미를 산뜻한 산미와 아삭함으로 잡아 주는 곁들임','느끼함을 새콤 · 아삭하게 끊어 주는 한 접시']:['기름진 풍미를 산뜻한 산미로 끊어 주는 한 접시','묵직한 맛 사이에 산미로 쉼표를 찍어 주는 짝']],
  ['매운맛 ↔ 크리미 · 고소',(b,c)=>b.heat&&!c.heat&&(c.creamy||c.soft||c.sweet||c.mild),8,(b,c)=>c.soft||c.creamy?['매운 감칠맛 뒤에 부드러운 식감으로 균형을 맞추는 한 접시','얼얼한 매운맛을 부드럽게 눌러 주는 한 접시','매운 한 입 뒤에 입안을 포근하게 감싸는 짝']:['매콤함을 고소한 단맛으로 감싸 주는 곁들임','매운맛의 날을 고소함으로 둥글게 만드는 곁들임']],
  ['슴슴함 ↔ 감칠맛',(b,c)=>!b.umami&&!b.heat&&(b.mild||b.clean||b.method==='raw')&&c.umami,5,'슴슴한 맛에 감칠맛을 더해 깊이를 채워 주는 짝'],
  ['짠맛 · 매운맛 ↔ 단맛 · 고소함',(b,c)=>(b.salty||b.heat)&&c.sweet&&!c.salty,5,'짭짤 · 매콤한 맛을 고소한 단맛으로 감싸 주는 곁들임'],
  ['묵직함 ↔ 청량함',(b,c)=>b.heavy&&c.clean&&!c.heavy,6,'묵직한 한 상에 숨통을 틔워 주는 청량한 한 그릇'],
  ['바삭 ↔ 부드러움 · 아삭',(b,c)=>b.crispy&&(c.soft||c.creamy||c.crunchy)&&!c.crispy,5,(b,c)=>c.crunchy?'바삭함 뒤에 아삭함이 이어지는 식감의 리듬':'바삭함과 부드러움이 번갈아 오는 식감의 리듬'],
  ['쫄깃 ↔ 아삭 · 포슬',(b,c)=>b.chewy&&(c.crunchy||c.fluffy)&&!c.chewy,5,(b,c)=>c.fluffy?'쫄깃한 식감에 포슬한 대비를 더하는 짝':'쫄깃한 식감에 아삭한 대비를 더하는 짝'],
  ['진한 소스 ↔ 차가운 찬',(b,c)=>b.heavy&&(b.method==='noodle'||b.method==='bake'||b.method==='fry'||b.method==='stir')&&c.cold&&!c.heavy,5,'진한 소스 뒤에 가볍게 입안을 정리하는 차가운 곁들임'],
  ['식재료 궁합',(b,c)=>{const m=PR_PAIRMAP[b.pg];return !!m&&m[0].test(c.n)&&b.pg!==c.pg},4,(b,c)=>{const m=PR_PAIRMAP[b.pg];const w=(String(c.n).match(m[0])||[])[1]||'';return w?`${m[1]}${prJ(m[1],'과','와')} 궁합 좋은 ${w}${prJ(w,'을','를')} 살린 곁들임`:'주재료와 궁합이 좋은 곁들임'}],
  ['같은 맛 축 겹침',(b,c)=>(b.acid&&c.acid)||(b.heavy&&c.heavy),-4,''],
  ['매운맛 ↔ 부드러움',(b,c)=>b.spicy&&(c.mild||c.soft)&&!c.spicy,7,'매운맛을 달래 주는 부드러운 곁들임'],
  ['매운맛끼리 겹침',(b,c)=>b.spicy&&c.spicy,-7,''],
  ['기름짐 ↔ 개운함',(b,c)=>b.oily&&c.fresh,7,'느끼함을 잡아 주는 개운한 반찬'],
  ['기름짐 ↔ 맑은 국물',(b,c)=>b.oily&&c.soupy&&!c.spicy&&!c.oily,5,'기름진 맛을 씻어 주는 맑은 국물'],
  ['기름짐끼리 겹침',(b,c)=>b.oily&&c.oily,-6,''],
  ['짠맛 ↔ 슴슴함',(b,c)=>b.salty&&(c.fresh||c.mild||c.cat==='rice'||c.cat==='noodle')&&!c.salty,5,'짭짤한 맛을 중화하는 슴슴한 곁들임'],
  ['국물 ↔ 건더기',(b,c)=>b.soupy&&!c.soupy&&(c.fire||c.cat==='side'||c.cat==='main'),4,'국물과 곁들이기 좋은 건더기 반찬'],
  ['건더기 ↔ 국물',(b,c)=>!b.soupy&&c.soupy&&(b.cat==='main'||b.cat==='side'),4,'밥상에 함께 올리기 좋은 국물'],
  ['국물끼리 겹침',(b,c)=>b.soupy&&c.soupy,-20,''],
  ['불 · 기름 ↔ 불 없는 찬',(b,c)=>b.fire&&c.nofire,4,'불 없이 만들어 산뜻하게 곁들이는 찬'],
  ['한 그릇 ↔ 곁들임',(b,c)=>b.ctx==='bowl'&&(c.cat==='side'||c.soupy),3,'한 그릇 요리에 곁들이기 좋은 짝'],
  ['한 그릇 ↔ 맑은 국물',(b,c)=>(b.cat==='rice'||b.cat==='noodle')&&c.soupy&&!c.spicy,3,'한 그릇 요리와 잘 맞는 시원한 국물'],
  ['부드러움 ↔ 아삭함',(b,c)=>b.soft&&c.crunchy,3,'부드러운 맛에 아삭한 식감을 더해요'],
  ['쫄깃함 ↔ 바삭/부드러움',(b,c)=>b.chewy&&(c.crunchy||c.soft)&&!c.chewy,3,'쫄깃한 식감과 대비되는 곁들임'],
  ['같은 식감 겹침',(b,c)=>(b.soft&&c.soft&&!b.soupy&&!c.soupy)||(b.chewy&&c.chewy),-3,''],
  ['같은 주재료 겹침',(b,c)=>b.fam.some(f=>c.fam.includes(f)),-12,''],
  ['안주 ↔ 가벼운 곁들임',(b,c)=>b.ctx==='drink'&&(c.cat==='side'||c.cat==='snack')&&(c.fresh||(c.crunchy&&!c.oily)),5,'안주와 번갈아 먹기 좋은 가벼운 곁들임'],
  ['안주 ↔ 해장 국물',(b,c)=>b.ctx==='drink'&&c.soupy&&!c.oily,5,'술자리 끝에 좋은 해장 국물'],
  ['분식 짝꿍',(b,c)=>/떡볶이|라볶이/.test(b.n)&&/(어묵탕|어묵국|김밥|튀김|만두|순대|삶은\s*계란|주먹밥)$/.test(c.n),12,'떡볶이와 찰떡인 분식 짝꿍'],
  ['라면 짝꿍',(b,c)=>/라면/.test(b.n)&&/(김치|단무지|계란|주먹밥|김밥|만두)/.test(c.n),8,'라면과 늘 함께하는 곁들임'],
  ['브런치 ↔ 브런치',(b,c)=>b.ctx==='brunch'&&c.west,6,(b,c)=>c.soupy?'따뜻한 수프로 한 상을 부드럽게 채워 주는 짝':/(스테이크|미트볼|구이)/.test(c.n)?'든든한 메인으로 한 끼를 완성하는 짝':c.crispy||/(웨지|감자튀김|토스트|크로플|와플)/.test(c.n)?'바삭한 식감으로 리듬을 더하는 브런치 곁들임':(c.acid||c.fresh)?'상큼함으로 입안을 정리해 주는 곁들임':/(오믈렛|에그|계란|달걀|스크램블)/.test(c.n)?'부드러운 계란 요리로 브런치를 채우는 짝':c.heat?'은은한 매콤함으로 포인트를 주는 곁들임':'함께 차리기 좋은 브런치 구성'],
  ['같은 끼니 맥락',(b,c)=>b.ctx===c.ctx&&b.ctx!=='bowl',2,''],
  /* v189 */
  ['파스타 ↔ 양식 곁들임',(b,c)=>b.west&&b.method==='noodle'&&c.west&&(c.soupy||c.cat==='rice'||/(샌드위치|샌디치|토스트|빵|바게트|포카치아|치아바타|부르스케타|샐러드|피클|감바스|스테이크|미트볼|웨지감자|코울슬로|카프레제)/.test(c.n)),9,'파스타와 함께 차리기 좋은 양식 곁들임'],
  ['밥상 메인 ↔ 분식 어긋남',(b,c)=>b.ctx==='table'&&(b.cat==='main'||b.cat==='soup')&&c.cat==='snack'&&!c.west&&!/(만두|전$|김밥)/.test(c.n),-7,''],
  ['한 그릇끼리 겹침',(b,c)=>(b.cat==='noodle'||b.cat==='rice')&&(c.cat==='rice'||c.cat==='noodle')&&!(b.west&&c.west),-9,''],
  ['국물 면 ↔ 국물 겹침',(b,c)=>/(라면|우동|칼국수|국수|짬뽕|쌀국수|잔치국수|수제비)$/.test(b.n)&&!/비빔|볶음/.test(b.n)&&c.soupy,-16,''],
  ['반찬 ↔ 고기 메인',(b,c)=>b.cat==='side'&&c.cat==='main'&&c.grp==='meat',10,'밑반찬과 함께 차리는 고기 메인 반찬'],
  ['반찬 ↔ 해물 · 생선 메인',(b,c)=>b.cat==='side'&&c.cat==='main'&&c.grp==='sea',5,'밑반찬과 함께 차리는 든든한 메인'],
  ['밥상 ↔ 브런치 맥락 어긋남',(b,c)=>(b.ctx==='table'&&c.ctx==='brunch')||(b.ctx==='brunch'&&c.ctx==='table'&&c.method!=='raw'),-9,''],
  ['한 그릇 · 안주 ↔ 브런치 어긋남',(b,c)=>((b.ctx==='bowl'||b.ctx==='drink')&&!b.west&&c.ctx==='brunch')||(b.ctx==='brunch'&&(c.ctx==='bowl'||c.ctx==='drink')&&!c.west),-6,''],
  /* v186 요리별 세부 페어링 */
  ['크림 · 치즈 ↔ 상큼함',(b,c)=>b.creamy&&(c.acid||c.method==='raw')&&!c.creamy,9,'크림 · 치즈의 느끼함을 잡아 주는 상큼한 곁들임'],
  ['크림 · 치즈 ↔ 가벼운 수프',(b,c)=>b.creamy&&c.soupy&&!c.creamy&&!c.spicy,5,'진한 맛 뒤에 가볍게 떠먹는 수프'],
  ['크림끼리 겹침',(b,c)=>b.creamy&&c.creamy,-9,''],
  ['토마토 · 매운 면 ↔ 빵 · 계란 · 구이',(b,c)=>b.method==='noodle'&&(b.tomato||b.spicy)&&(c.method==='bake'||c.grp==='egg'||c.method==='grill')&&!c.spicy,8,'토마토 · 매콤한 소스와 어울리는 담백한 빵 · 계란 · 구이'],
  ['얼큰한 찌개 ↔ 고소한 전 · 계란 · 볶음',(b,c)=>b.soupy&&b.spicy&&(c.nutty||c.grp==='egg'||c.method==='fry'||c.method==='stir')&&!c.spicy,8,'얼큰한 국물에 곁들이는 고소한 반찬'],
  ['기름진 볶음 · 구이 ↔ 맑은 국 · 생채 · 무침',(b,c)=>(b.method==='stir'||b.method==='grill'||b.method==='fry')&&b.oily&&(c.clear||c.method==='raw'),8,'기름진 맛을 개운하게 씻어 주는 국 · 무침'],
  ['빵 · 오븐 ↔ 수프 · 샐러드',(b,c)=>b.method==='bake'&&(c.soupy&&!c.spicy||c.method==='raw'),6,'빵 · 오븐 요리에 곁들이는 수프 · 샐러드'],
  ['밀가루 ↔ 채소 · 단백질',(b,c)=>b.grp==='flour'&&(c.grp==='veg'||c.grp==='meat'||c.grp==='egg'||c.grp==='sea'),2,''],
  ['같은 주재료 묶음',(b,c)=>b.grp===c.grp&&b.grp!=='veg',-4,''],
  ['같은 조리법',(b,c)=>b.method===c.method&&b.method!=='other',-4,''],
  ['장맛 한식 ↔ 크림 양식',(b,c)=>(b.creamy&&/(된장|고추장|김치찌개|청국장|젓갈)/.test(c.n))||(c.creamy&&/(된장|고추장|김치찌개|청국장)/.test(b.n)),-8,'']];
/* 양식에도 무난한 곁들임(감자 · 계란 · 고구마 · 옥수수 — 간장 · 무침 · 국물 같은 한식 양념은 빼고) */
const prNeutral=(b,c)=>b.west&&/(계란|달걀|감자|고구마|오믈렛|옥수수)/.test(c.n)&&!/(무침|나물|김치|조림|장아찌|국$|찌개|탕$|마약|장$|간장|볶음$|전$|짜글이|말이|찜$|들기름|참기름|고추장|된장|김$)/.test(c.n);
const PR_STRUCT={soup:'국물과 함께 차리는 한 상',side:'밥상에 곁들이기 좋은 반찬',main:'국물과 어울리는 든든한 메인',rice:'국물과 함께 먹기 좋은 한 그릇',noodle:'곁들여 먹기 좋은 면 요리',snack:'함께 나눠 먹기 좋은 분식'};
function prScore(b,c,loose){const w=(PR_W[b.cat]||{})[c.cat]||(loose?.5:0);if(w<=0)return null;let s=w*10,why='',top=0;const hit=[];
  for(const [nm,f,pt,txt] of PR_RULE){let ok=false;try{ok=f(b,c)}catch(e){}if(!ok)continue;if(loose&&pt<0&&pt>-15)continue;s+=pt;hit.push(nm);if(txt&&pt>top){let t=txt;if(typeof t==='function'){try{t=t(b,c)}catch(e){t=''}}if(Array.isArray(t))t=t[(String(c.n).length+String(c.n).charCodeAt(0))%t.length];if(t){top=pt;why=t}}}
  return {s,why:why||(c.cat===b.cat?'함께 차리기 좋은 메뉴':c.cat==='main'&&b.cat==='side'?'반찬과 함께 차리는 든든한 메인':PR_STRUCT[c.cat]||'함께 먹기 좋은 메뉴'),hit}}
function prPairs(r,max){if(!r)return [];const b0=prInfo(r);if(b0.cat==='sauce')return [];const b=b0.cat==='dessert'?{...b0,cat:'snack'}:b0,bk=nameKey(r);
  const pass=loose=>{const out=[];for(const c of ALL()){try{if(!c||!c.name||c.id===r.id)continue;if(c.qa&&c.qa!=='ok')continue;const ci=prInfo(c);if(ci.cat==='dessert'||ci.cat==='sauce')continue;if(!loose&&ci.kind===b.kind&&ci.cat===b.cat)continue;/* 같은 종류라도 갈래가 다르면 OK(진미채볶음 ↔ 제육볶음) */if((b.west&&!ci.west&&!prNeutral(b,ci))||(!loose&&!b.west&&ci.west)||(loose&&!b.west&&ci.west&&b.cat!=='snack'))continue;/* v196: 양식(샌드위치 · 파스타 · 브런치)엔 한식 국 · 반찬을 채워 넣지도 않아요 *//* v189: 파스타엔 양식(스프 · 리조또 · 샌드위치 · 샐러드), 한식엔 한식 */
      const nk=nameKey(c);if(nk.includes(bk)||bk.includes(nk))continue;const sc=prScore(b,ci,loose);if(!sc||(!loose&&sc.s<12))continue;
      const soc=isSocR(c)||!!c.ig;const dw=ci.cat==='main'?8:(ci.cat==='snack'&&/(샌드위치|샌디치|토스트|버거|피자|핫도그|부리또|타코|퀘사디아|베이글|만두|김밥)/.test(ci.n))?7:ci.cat==='snack'?3:(ci.cat==='rice'||ci.cat==='noodle')?3:ci.cat==='side'?(/(피클|김치|장아찌|나물|무침|겉절이|생채|젓갈|조림)$/.test(ci.n)?-14:-9):0;/* 메인 반찬 · 샌드위치 우선, 밑반찬은 뒤로 */
      out.push({r:c,ci,soc,dw,why:sc.why,hit:sc.hit,s0:sc.s+dw,s:sc.s+dw+(soc?8:0)+(c.mine&&!soc?3:0)+(c.hall?0:1)+((c.steps||[]).length?1:-1)-prSeenPen(c.id,r.id)})}catch(e){}}return out};
  /* 갈래마다 상위 12개만 냉장고 재료와 비교 → 페어링 점수 + 재료 매칭 + 내 레시피 */
  const finish=out=>{out.sort((a,c)=>c.s-a.s);const per={},top=[];for(const x of out){per[x.ci.cat]=(per[x.ci.cat]||0)+1;if(per[x.ci.cat]<=12)top.push(x)}
    const seen=new Set(),fin=[];for(const x of top){const k=nameKey(x.r);if(seen.has(k))continue;seen.add(k);let e;try{e=ev(x.r)}catch(err){continue}
      const tot=x.r.req.length,pct=tot?Math.round((tot-e.reqMiss.length)/tot*100):100;let f=x.s+e.used.length*1.5-e.reqMiss.length*2.5+(e.reqMiss.length?0:5)+((x.r.time||30)<=20?1:0);
      if(typeof rpHas==='function'&&!rpHas(x.r)&&!x.r.mine)f-=3;fin.push({...x,e,pct,f})}
    return fin.sort((a,c)=>c.f-a.f)};
  const fin=finish(pass(false));
  /* 비슷한 것끼리 하나만 · 국물 · 밥 · 면은 하나씩 · 먼저 꼭 어울리는 갈래에서 하나씩 */
  const clash2=(x,P)=>P.some(y=>y.ci.kind===x.ci.kind||x.ci.fam.some(f=>y.ci.fam.includes(f)));
  const clash=(x,P)=>P.some(y=>y.ci.kind===x.ci.kind||x.ci.fam.some(f=>y.ci.fam.includes(f))||(['soup','rice','noodle'].includes(x.ci.cat)&&y.ci.cat===x.ci.cat));
  /* 상위 후보 안에서 날마다 돌려 가며(같은 2개만 고정되지 않게) */
  /* v194 회전: 상위 15개 안에서 점수 비례로 뽑고, 최근에 보여 준 것은 감점(바로 전일수록 크게) */
  const H=prHist(),hpen=id=>{const i=H.indexOf(id);return i<0?0:i<4?14:i<12?8:4};fin.forEach(x=>{x.f-=hpen(x.r.id)});fin.sort((a,c)=>c.f-a.f);
  const pool=fin.slice(0,15),rest=fin.slice(15);const rand=prRand(PR_TOKEN+'|'+r.id);
  for(const x of pool)x.f+=rand()*12;pool.sort((a,c)=>c.f-a.f);fin.length=0;fin.push(...pool,...rest);
  /* 소셜 레시피(팔로우 · 가져온 글)가 먼저, 모자랄 때만 기본 레시피로 */
  const hIdx=id=>{const i=H.indexOf(id);return i<0?99:i};const okSoc=x=>x.soc&&x.s0>=12&&hIdx(x.r.id)>=6;/* 방금 보여 준 소셜 레시피는 이번엔 쉬어요 *//* v190: 어울리는 소셜 레시피(팔로우 · 가져온 글)는 모두 먼저, 모자랄 때만 기본 레시피 */
  const socFirst=[...fin.filter(okSoc),...fin.filter(x=>!okSoc(x))];fin.length=0;fin.push(...socFirst);
  const W=PR_W[b.cat]||PR_W.snack,pick=[],used=new Set();
  /* v189: 밑반찬엔 고기 · 해물 메인을 먼저(최대 3개, 주재료가 다른 것으로) */
  if(b.cat==='side')for(const x of fin){if(pick.length>=Math.max(1,max-1))break;if(x.ci.cat==='main'&&(x.ci.grp==='meat'||x.ci.grp==='sea')&&!clash2(x,pick))pick.push(x)}
  const choose=(L,minS)=>{for(const x of L){if(pick.length>=max)break;if(!pick.includes(x)&&(W[x.ci.cat]||0)>=2&&!used.has(x.ci.cat)&&!clash(x,pick)){pick.push(x);used.add(x.ci.cat)}}
    for(const x of L){if(pick.length>=max)break;if(!pick.includes(x)&&!clash(x,pick)&&x.s>=minS)pick.push(x)}};
  choose(fin.filter(okSoc),12);/* ① 소셜 레시피에서 */
  choose(fin.filter(x=>!okSoc(x)&&x.dw>=0),15);/* ② 모자라면 기본 레시피의 메인 · 한 그릇 */
  choose(fin.filter(x=>!okSoc(x)&&!x.soc),15);/* ③ 그래도 모자라면 나머지 기본 레시피 */
  choose(fin.filter(x=>x.soc&&!okSoc(x)),12);/* ④ 최근에 보여 준 소셜 레시피 */
  /* 맞는 짝이 2개가 안 되면 원칙을 풀어서 채워요 */
  const need=Math.min(2,max);if(pick.length<need){for(const x of finish(pass(true))){if(pick.length>=need)break;if(!pick.some(y=>y.r.id===x.r.id)&&!clash(x,pick))pick.push(x)}}
  for(const x of pick){const S=PR_SEEN.get(x.r.id)||new Set();S.add(r.id);PR_SEEN.set(x.r.id,S)}if(PR_SEEN.size>600)PR_SEEN.clear();
  return pick.sort((a,c)=>(c.soc-a.soc)||(c.f-a.f))}
/* 같은 메뉴는 같은 날 · 같은 냉장고면 같은 추천(다시 그릴 때마다 바뀌지 않게) */
{const _pp=prPairs;prPairs=function(r,max){if(!r)return [];const k=r.id+'|'+max+'|'+PR_TOKEN+'|'+[...st.ing].length+'|'+ALL().length;const m=PR_MEMO.get(k);if(m)return m;const v=_pp.apply(this,arguments);if(PR_MEMO.size>300)PR_MEMO.clear();PR_MEMO.set(k,v);prPushHist(v.map(x=>x.r.id));return v}}
function prItem(x){const r=x.r;let ph=typeof rphotoHTML==='function'?rphotoHTML(r,'pair'):'';ph=ph.replace(/<button[^>]*class="(?:chip rph-edit|rph-cam)"[\s\S]*?<\/button>/g,'');
  return `<div class="pair-it" role="button" tabindex="0" data-pair="${esc(r.id)}" aria-label="${esc(r.name)} 레시피 보기 · ${esc(x.why)}">${ph}<b>${esc(r.name)}</b><span class="pair-why">${esc(x.why)}</span><span class="pair-m">재료 ${x.pct}% · ${r.time}분</span></div>`}
function prSection(r){const big=typeof bigOnNow==='function'&&bigOnNow();const L=prPairs(r,big?2:4);if(!L.length)return '';
  return `<section class="pair-sec${big?' pair-big':''}" aria-label="함께 먹으면 좋은 레시피"><h3 class="t-title">함께 먹으면 좋은 레시피</h3><div class="pair-list">${L.map(prItem).join('')}</div></section>`}
function prPaint(r){const d=$('#detail');if(!r||!d)return;d.querySelectorAll('.pair-sec').forEach(x=>x.remove());const html=prSection(r);if(!html)return;const db=d.querySelector('.db')||d;
  const boxes=[...db.querySelectorAll('.box')].filter(x=>/재료/.test((x.querySelector('b')||{}).textContent||''));const at=boxes[boxes.length-1];
  at?at.insertAdjacentHTML('afterend',html):db.insertAdjacentHTML('beforeend',html)}
{const _rdP=renderDetail;renderDetail=function(e){const id=e&&e.r&&e.r.id;if(id&&id!==PR_LAST){PR_LAST=id;PR_TOKEN++}_rdP.apply(this,arguments);try{prPaint(e&&e.r)}catch(x){try{console.warn('pairs',x)}catch(y){}}}}
/* 다른 코드가 상세 화면을 나중에 다시 그려 섹션이 사라지면 다시 붙여요 */
{const d=$('#detail');if(d&&window.MutationObserver){let t=null;new MutationObserver(()=>{if(t)return;t=setTimeout(()=>{t=null;try{if(!d.querySelector('.pair-sec')&&d.querySelector('.db')&&st.sel){const r=ALL().find(x=>x.id===st.sel);r&&prPaint(r)}}catch(e){}},300)}).observe(d,{childList:true})}}
function prOpen(id){if(!id)return;playSfx('tap');st.sel=id;try{planPick=false;cookPick=false}catch(e){}if(TAB!=='recipe'&&TAB!=='fridge'&&TAB!=='insta')go('recipe');else render();
  const d=$('#detail');d&&d.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}
document.addEventListener('click',e=>{const it=e.target.closest&&e.target.closest('[data-pair]');if(!it)return;e.preventDefault();e.stopPropagation();prOpen(it.dataset.pair)},true);
document.addEventListener('keydown',e=>{const it=e.target.closest&&e.target.closest('[data-pair]');if(!it||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();prOpen(it.dataset.pair)});

{const _goP=go;go=function(t){if(t==='recipe')PR_TOKEN++;return _goP.apply(this,arguments)}}/* 메뉴추천 탭을 누를 때마다 새로 */
/* v196: 양식 메뉴끼리는 '반찬 · 밑반찬 · 국' 같은 한식 밥상 말 대신 양식 말로 이유를 보여요 */
{const _psW=prScore;prScore=function(b,c){const o=_psW.apply(this,arguments);try{if(o&&b&&c&&b.west&&c.west&&/(반찬|밑반찬|밥상|국 · 무침|국물)/.test(o.why||''))
  o.why=c.soupy?'따뜻한 수프로 한 상을 부드럽게 채워 주는 짝':(c.acid||c.fresh)?'크림 · 치즈의 느끼함을 상큼하게 잡아 주는 곁들임':c.cat==='main'?'든든한 메인으로 한 끼를 완성하는 짝':'함께 차리기 좋은 브런치 구성'}catch(e){}return o}}
