/* 냉털 셰프 — 핵심 로직 (냉장고 · 레시피 추천 · 식단 · 파티 동기화 · 내 캐릭터)
   블록으로 감싸지 않아 다른 js 파일들이 같은 이름(st, PARTY, PLAN, render…)을 그대로 씁니다. */
const BASIC=['소금','설탕','간장','식용유','후추'];
const CATS=[
['단백질',['계란','두부','순두부','돼지고기','삼겹살','돼지갈비','소고기','다진고기','닭고기','닭가슴살','닭다리살','스팸','참치캔','소시지','베이컨','어묵','맛살','새우','오징어','멸치','진미채']],
['채소',['양파','대파','마늘','감자','고구마','당근','애호박','양배추','배추','버섯','콩나물','숙주','브로콜리','청양고추','파프리카','가지','토마토','오이','무','깻잎','부추','시금치','상추']],
['냉장·가공',['김치','치즈','모짜렐라','우유','버터','떡','냉동만두','옥수수캔','김','단무지']],
['밥·면·빵',['밥','라면','소면','파스타면','우동면','당면','식빵','또띠아','밀가루']],
['양념',['고추장','고춧가루','된장','쌈장','굴소스','케첩','마요네즈','카레가루','들깨가루','참기름','식초','깨']]];
const TOOLS={pan:'프라이팬',pot:'냄비',micro:'전자레인지',air:'에어프라이어'};
const SUB={삼겹살:'돼지고기 아무 부위',소고기:'돼지고기(맛은 달라짐)',닭고기:'닭다리살·닭가슴살',깻잎:'상추·생략 가능',부추:'대파·쪽파',숙주:'콩나물',배추:'양배추',쌈장:'된장+고추장 1:1',카레가루:'고체 카레',대파:'양파·쪽파',양파:'대파·양배추',돼지고기:'스팸·참치캔·다진고기',다진고기:'돼지고기 잘게 다지기·참치캔',고추장:'고춧가루+간장+설탕',고춧가루:'고추장 소량·청양고추',굴소스:'간장+설탕 약간',모짜렐라:'슬라이스 치즈',치즈:'모짜렐라',버터:'식용유+소금 한 꼬집',우유:'물+슬라이스 치즈 1장',케첩:'토마토+설탕',마요네즈:'생략 가능(담백해짐)',파스타면:'소면·우동면',소면:'라면사리·파스타면',우동면:'라면사리',밀가루:'부침가루·튀김가루',마늘:'마늘가루·생략',닭가슴살:'닭다리살·두부',닭다리살:'닭가슴살',떡:'어묵·라면사리',어묵:'소시지·스팸',참기름:'들기름·생략',식빵:'또띠아',또띠아:'식빵',새우:'오징어·소시지',두부:'계란',버섯:'애호박·양배추',콩나물:'숙주',토마토:'케첩 1큰술',된장:'고추장 소량(맛은 달라짐)',청양고추:'고춧가루·후추',당근:'생략 가능',김:'생략 가능',무:'양파(단맛 대체)',깨:'생략 가능',식초:'김치국물·레몬즙',계란:'두부(스크램블 대용)',밥:'햇반·식빵',스팸:'소시지·햄',참치캔:'스팸·닭가슴살',감자:'고구마',오이:'양배추'};
// [id,이름,분,난이도,도구,필수,선택,태그,포인트,단계,팁,{keep,pair}]
const R=[
['egg-rice','계란볶음밥',10,'하',['pan'],['밥','계란'],['대파','스팸','당근'],['quick'],'파기름+계란만으로 고소한 한 끼, 냉털의 정석',['대파를 송송 썰어 식용유에 볶아 파기름을 낸다(없으면 생략)','계란 2개를 넣고 스크램블하듯 반쯤 익힌다','밥 1공기를 넣고 주걱으로 누르며 볶는다','간장 1/2큰술을 팬 가장자리에 둘러 향을 내고 소금·후추로 간'],'찬밥이나 전자레인지로 수분을 날린 밥을 쓰면 질척이지 않아요',{}],
['kimchi-rice','김치볶음밥',15,'하',['pan'],['밥','김치'],['스팸|참치캔','계란','대파','고춧가루'],['quick'],'시어진 김치 처리에 최고, 계란후라이 얹으면 완성',['대파(또는 양파)를 식용유에 볶아 향을 낸다','잘게 썬 김치 1컵과 설탕 1/2작은술을 넣고 3분 볶는다','스팸·참치가 있으면 함께 볶고 밥을 넣어 고루 섞는다','간장 1작은술로 간하고 계란후라이를 얹는다'],'김치를 먼저 충분히 볶아야 신맛이 날아가고 감칠맛이 살아요',{}],
['spam-mayo','스팸마요 덮밥',15,'하',['pan'],['밥','스팸','계란'],['마요네즈','김','양파'],['quick','meal'],'짭짤한 스팸+부드러운 계란, 도시락으로도 OK',['스팸을 깍둑썰어 기름 없이 노릇하게 굽는다','간장1:설탕1:물2 큰술을 넣고 졸인다','계란은 스크램블로 익힌다','밥 위에 계란·스팸·김가루를 올리고 마요네즈를 뿌린다'],'스팸은 끓는 물에 한 번 데치면 짠맛이 줄어요',{keep:'냉장 2일 (마요는 먹기 직전에)'}],
['tuna-mayo','참치마요 덮밥',7,'하',[],['밥','참치캔','마요네즈'],['김','양파','계란'],['quick','meal'],'불 없이 5분, 자취생 최애 조합',['참치캔 기름을 꼭 짠다','마요네즈 1.5큰술, 간장 1/2작은술, 후추를 섞는다','따뜻한 밥 위에 올리고 김가루를 뿌린다'],'다진 양파를 찬물에 담갔다 넣으면 느끼함이 확 줄어요',{keep:'냉장 2일'}],
['kimchi-jjigae','김치찌개',25,'중',['pot'],['김치','돼지고기|참치캔|스팸'],['두부','대파','양파','고춧가루'],['drink'],'익은 김치 하나로 국물 걱정 끝',['냄비에 식용유를 두르고 고기(또는 스팸)와 김치를 5분 볶는다','물 400ml와 김치국물을 붓고 15분 끓인다','두부·양파를 넣고 5분 더 끓인다','간장이나 소금으로 간하고 대파를 올린다'],'싱거우면 김치국물을, 너무 시면 설탕 한 꼬집을 넣어요',{pair:'소주'}],
['doenjang','된장찌개',20,'하',['pot'],['된장','두부|애호박|감자'],['양파','버섯','청양고추','대파','마늘'],[],'있는 채소 다 넣어도 되는 만능 국물',['물 400ml에 된장 1.5큰술을 풀어 끓인다','감자·애호박·양파 등 단단한 재료부터 넣는다','두부·버섯을 넣고 5분 더 끓인다','청양고추·대파로 마무리'],'된장은 오래 끓이면 텁텁해지니 간은 마지막에 조절해요',{}],
['egg-roll','계란말이',10,'중',['pan'],['계란'],['대파','당근','치즈','김'],['quick','drink','meal'],'자투리 채소 다져 넣으면 반찬·안주 겸용',['계란 3개에 소금 한 꼬집, 다진 채소를 넣고 푼다','약불 팬에 기름을 얇게 두르고 1/3을 부어 반쯤 익으면 만다','남은 계란물을 나눠 부으며 계속 만다','한 김 식힌 뒤 썬다'],'불은 무조건 약불, 키친타월로 기름을 얇게 펴야 매끈해요',{keep:'냉장 3일',pair:'소주·막걸리'}],
['tofu-jorim','두부조림',20,'중',['pan'],['두부'],['고춧가루','대파','양파'],['meal'],'밥도둑 밑반찬, 밀프랩 단골',['두부를 1cm 두께로 썰어 소금을 뿌리고 물기를 뺀다','기름 두른 팬에 양면을 노릇하게 굽는다','간장3·물5·설탕1·고춧가루1큰술과 다진 대파를 섞어 붓는다','중약불에서 양념이 자작해질 때까지 졸인다'],'두부를 충분히 구워야 졸일 때 부서지지 않아요',{keep:'냉장 4일'}],
['jeyuk','제육볶음',20,'중',['pan'],['돼지고기','고추장'],['양파','대파','양배추','고춧가루','마늘'],['meal','drink'],'고추장만 있으면 고깃집 맛',['고추장2·간장1·설탕1·고춧가루1큰술, 다진 마늘로 양념을 만든다','돼지고기에 양념을 버무려 10분 둔다(생략 가능)','센불에 고기를 볶다가 양파·양배추를 넣는다','대파를 넣고 1분 더 볶아 마무리'],'설탕을 먼저 고기에 버무리면 더 부드러워요',{keep:'냉장 3일 / 양념 상태로 냉동 2주',pair:'소주'}],
['chicken-thigh','간장 닭다리살 구이',25,'하',['air'],['닭다리살'],['마늘','대파'],['meal','drink'],'에어프라이어에 넣고 기다리면 끝',['닭다리살에 간장2·설탕1큰술, 다진 마늘, 후추를 버무린다','껍질이 위로 오게 넣고 180℃에서 15분','뒤집어서 200℃로 7~8분 더 굽는다'],'껍질 쪽에 칼집을 내면 기름이 빠져 더 바삭해요',{keep:'냉장 3일',pair:'맥주'}],
['chicken-veg','닭가슴살 채소볶음',20,'하',['pan'],['닭가슴살','양파|브로콜리|애호박|버섯|양배추'],['마늘','굴소스','당근'],['meal'],'단백질+채소 한 번에, 소분하기 좋은 밀프랩',['닭가슴살을 한입 크기로 썰어 소금·후추로 밑간','마늘을 볶아 향을 내고 닭을 익힌다','단단한 채소부터 넣어 볶는다','간장 1큰술(굴소스가 있으면 1/2큰술 추가)로 간'],'결 반대로 썰고 너무 오래 볶지 않아야 퍽퍽하지 않아요',{keep:'냉장 4일 / 냉동 2주'}],
['chicken-steak','닭가슴살 스테이크',20,'하',['air'],['닭가슴살'],['마늘','브로콜리','감자'],['meal'],'양념만 바르고 구우면 촉촉한 다이어트 메인',['닭가슴살 두꺼운 부분을 칼로 펴 두께를 맞춘다','식용유·소금·후추·다진 마늘을 바른다','180℃ 12분, 뒤집어 5분 굽고 5분 휴지'],'굽기 전 우유에 10분 재우면 잡내 없이 촉촉해요',{keep:'냉장 4일'}],
['potato-jorim','감자조림',25,'하',['pan'],['감자'],['양파','당근','깨'],['meal'],'단짠 밑반찬, 일주일 반찬통 채우기',['감자를 깍둑썰어 찬물에 헹궈 전분을 뺀다','기름에 감자를 겉이 투명해질 때까지 볶는다','간장3·설탕1.5큰술, 물 150ml를 넣고 뚜껑 덮어 10분','국물이 줄면 양파·당근을 넣고 윤기 나게 졸인다'],'설탕은 처음에, 간장은 나눠 넣으면 색이 예뻐요',{keep:'냉장 5일'}],
['wedge','에어프라이어 웨지감자',25,'하',['air'],['감자'],['치즈','버터','마요네즈','케첩'],['drink'],'겉바속촉, 맥주 안주 0순위',['감자를 웨지 모양으로 썰어 물에 10분 담갔다 물기를 닦는다','식용유 1큰술, 소금·후추에 버무린다','200℃ 15분, 흔들어 섞고 5~8분 더'],'물기를 완전히 닦아야 바삭해요. 케첩+마요 1:1 디핑 추천',{pair:'맥주'}],
['sweetpotato','에어프라이어 군고구마',40,'하',['air'],['고구마'],['버터','치즈'],['meal'],'간식·다이어트 탄수화물로 만능',['고구마를 씻어 물기를 대충 닦는다','200℃ 20분 → 뒤집어 15~20분','젓가락이 쑥 들어가면 완성'],'크기가 비슷한 것끼리 같이 구워야 고르게 익어요',{keep:'냉장 4일 / 냉동 1개월'}],
['soya','소시지 야채볶음',15,'하',['pan'],['소시지','케첩'],['양파','당근','양배추','대파'],['quick','drink','meal'],'케첩 단짠으로 밥반찬·맥주안주 동시 해결',['소시지에 칼집을 내고 끓는 물에 1분 데친다','양파·당근을 볶다가 소시지를 넣는다','케첩2·간장1/2·설탕1/2큰술을 넣어 섞는다'],'고추장 1작은술을 넣으면 매콤한 어른 버전',{keep:'냉장 3일',pair:'맥주'}],
['fishcake','어묵볶음',10,'하',['pan'],['어묵'],['양파','당근','고춧가루','대파'],['quick','meal'],'10분 완성 국민 밑반찬',['어묵을 썰어 뜨거운 물에 헹궈 기름기를 뺀다','양파와 함께 볶다가 간장1·설탕1/2큰술, 물 2큰술을 넣는다','국물이 졸아들면 불을 끄고 참기름 약간'],'고춧가루 1작은술을 기름에 먼저 볶으면 매콤 버전',{keep:'냉장 5일'}],
['fishcake-soup','어묵탕',20,'하',['pot'],['어묵'],['무','대파','청양고추'],['drink'],'뜨끈한 국물 안주, 추운 날 특효',['물 600ml에 무(있으면)를 넣고 10분 끓인다','어묵을 넣고 간장 1큰술과 소금으로 간','대파·청양고추를 넣고 3분 더'],'다시마나 멸치가 있으면 함께 우리면 국물이 훨씬 깊어져요',{pair:'소주·사케'}],
['bean-soup','콩나물국',15,'하',['pot'],['콩나물'],['대파','마늘','청양고추'],['quick'],'해장·속풀이 기본 국',['물 700ml와 콩나물을 넣고 뚜껑을 덮어 끓인다','끓고 5분 뒤 다진 마늘·소금으로 간','대파·청양고추를 넣고 1분'],'뚜껑은 처음부터 덮거나 아예 열고 끓여야 비린내가 안 나요',{}],
['bean-muchim','콩나물무침',10,'하',['pot'],['콩나물'],['대파','고춧가루','참기름','마늘'],['meal','quick'],'데쳐서 무치면 끝나는 밑반찬',['끓는 물에 소금 약간, 콩나물을 넣고 뚜껑 덮어 4분 데친다','찬물에 헹구지 말고 펼쳐 식힌다','소금·다진 마늘·대파·참기름(매콤하게는 고춧가루)으로 무친다'],'데친 물은 버리지 말고 국으로 활용하세요',{keep:'냉장 3일'}],
['kimchi-jeon','김치전',20,'하',['pan'],['김치','밀가루'],['청양고추','양파','참치캔','돼지고기'],['drink'],'비 오는 날 막걸리 짝꿍',['김치 1컵을 잘게 썰고 김치국물 2큰술을 준비','밀가루 5큰술, 물 5큰술, 김치국물을 섞어 반죽','기름을 넉넉히 두른 팬에 얇게 펴 중불로 굽는다','가장자리가 바삭해지면 뒤집어 2분'],'반죽에 얼음물을 쓰고 기름을 아끼지 않아야 바삭해요',{pair:'막걸리'}],
['tofu-kimchi','두부김치',20,'하',['pan','pot'],['두부','김치'],['돼지고기','대파','양파','참기름'],['drink'],'데친 두부+볶음김치, 대표 소주 안주',['두부를 통째로 끓는 물에 3분 데친다','김치(와 돼지고기)를 설탕 1작은술 넣고 볶는다','참기름을 두르고 대파를 넣어 마무리','두부를 썰어 김치와 함께 담는다'],'두부는 데치는 대신 노릇하게 구워도 맛있어요',{pair:'소주·막걸리'}],
['tteokbokki','떡볶이',20,'중',['pan'],['떡','고추장'],['어묵','대파','계란','고춧가루','양배추'],['drink'],'고추장+설탕 기본 비율만 알면 분식집 맛',['물 400ml에 고추장2·고춧가루1·설탕2·간장1큰술을 푼다','끓으면 떡과 어묵을 넣는다','중불에서 저어가며 8~10분 졸인다','대파를 넣고 농도를 맞춘다'],'떡이 딱딱하면 미지근한 물에 10분 불려 쓰세요',{pair:'맥주'}],
['ramen','업그레이드 라면',7,'하',['pot'],['라면'],['계란','대파','치즈','김치','콩나물'],['quick'],'냉장고 자투리로 라면 레벨업',['물 550ml에 수프를 먼저 넣고 끓인다','면과 콩나물·김치를 넣는다','1분 남기고 계란을 넣고 휘젓지 않는다','불을 끄고 대파·치즈를 올린다'],'수프를 먼저 넣으면 끓는점이 올라가 면발이 탱탱해요',{}],
['bibim','비빔국수',15,'하',['pot'],['소면','고추장'],['김치','오이','계란','참기름','식초'],['drink'],'새콤달콤, 야식으로도 딱',['고추장2·설탕1·식초1.5·간장1/2큰술, 참기름으로 양념장','소면을 3~4분 삶아 찬물에 바락바락 헹군다','양념과 썬 김치·오이를 넣고 비빈다'],'식초가 없으면 김치국물로 새콤함을 내도 돼요',{pair:'막걸리'}],
['aglio','알리오 올리오',20,'중',['pot','pan'],['파스타면','마늘'],['청양고추','베이컨','브로콜리'],['drink'],'마늘+면만으로 완성되는 근사한 한 접시',['소금 넣은 물에 면을 표기시간보다 1분 덜 삶고 면수 1컵을 남긴다','식용유(올리브유)를 넉넉히 두르고 편마늘을 약불로 노릇하게','청양고추·베이컨을 넣고 면과 면수 반 컵을 넣는다','팬을 흔들어 유화시키고 소금·후추로 간'],'면수를 넣고 흔드는 과정이 핵심, 기름이 뽀얗게 섞여야 해요',{pair:'와인·맥주'}],
['cream','우유 크림파스타',25,'중',['pot','pan'],['파스타면','우유'],['베이컨','버섯','양파','치즈','버터'],[],'생크림 없이 우유+치즈로 꾸덕하게',['면을 표기시간보다 2분 덜 삶는다','버터(식용유)에 양파·베이컨·버섯을 볶는다','우유 300ml를 붓고 슬라이스 치즈 1장을 녹인다','면을 넣고 소스가 꾸덕해질 때까지 졸이고 소금·후추'],'우유는 센불에 끓이면 분리되니 중약불로 졸여요',{}],
['toast','길거리 토스트',10,'하',['pan'],['식빵','계란'],['양배추','치즈','케첩','스팸'],['quick'],'설탕+케첩 단짠 추억의 맛',['계란 2개에 채썬 양배추와 소금을 섞는다','식빵을 굽고, 계란물을 식빵 크기로 부쳐 익힌다','식빵에 계란·치즈를 올리고 설탕 살짝, 케첩을 뿌린다'],'양배추가 많을수록 폭신하고 맛있어요',{}],
['pizza','또띠아 피자',12,'하',['air|pan'],['또띠아','모짜렐라|치즈'],['케첩','소시지','양파','버섯','옥수수캔'],['drink','quick'],'도우 대신 또띠아, 10분 피자',['또띠아에 케첩(+설탕 약간)을 얇게 바른다','토핑을 올리고 치즈를 덮는다','에어프라이어 180℃ 7~8분 (팬이면 뚜껑 덮고 약불 6분)'],'또띠아를 두 장 겹치면 바닥이 눅눅해지지 않아요',{pair:'맥주'}],
['mandu','바삭 군만두',12,'하',['air|pan'],['냉동만두'],['식초','고춧가루'],['drink','quick'],'해동 없이 바로, 바삭한 안주',['냉동만두에 식용유를 바르거나 뿌린다','에어프라이어 180℃ 8분, 뒤집어 4~5분 (팬이면 물 3큰술 넣고 뚜껑 덮어 굽기)','간장1·식초1큰술, 고춧가루 약간으로 초간장'],'기름을 꼭 발라야 하얗게 마르지 않고 바삭해요',{pair:'맥주·고량주'}],
['corn','콘치즈',12,'하',['air|pan'],['옥수수캔','모짜렐라|치즈','마요네즈'],['양파','버터'],['drink','quick'],'술집 서비스 안주 그대로',['옥수수 물기를 빼고 마요네즈2·설탕1큰술, 다진 양파와 섞는다','내열 용기나 팬에 담고 치즈를 덮는다','에어프라이어 180℃ 8분 (팬이면 뚜껑 덮고 약불)'],'바닥에 버터를 조금 깔면 풍미가 확 살아요',{pair:'소주·맥주'}],
['egg-steam','전자레인지 계란찜',7,'하',['micro'],['계란'],['대파','우유','당근'],['quick'],'불 없이 3분, 폭신한 계란찜',['계란 2개에 물(또는 우유) 100ml, 소금 한 꼬집을 넣고 곱게 푼다','대파를 넣고 랩을 씌워 구멍을 낸다','전자레인지 1분 30초 → 저어주고 1분'],'중간에 한 번 저어주면 넘치지 않고 고르게 익어요',{}],
['mushroom','버섯 버터구이',10,'하',['pan'],['버섯','버터'],['마늘','베이컨'],['drink','quick'],'버터+간장 향, 와인·맥주 둘 다 OK',['버섯을 먹기 좋게 찢는다','팬에 버섯을 기름 없이 굽다가 버터를 넣는다','간장 1작은술과 후추로 마무리'],'버섯은 씻지 말고 키친타월로 닦아야 물이 안 생겨요',{pair:'와인·맥주'}],
['gambas','감바스',15,'중',['pan'],['새우','마늘'],['청양고추','버섯','식빵','브로콜리'],['drink'],'마늘기름에 새우, 빵 찍어 먹는 와인 안주',['식용유(올리브유)를 1cm 높이로 붓고 편마늘을 약불로 익힌다','청양고추·새우·버섯을 넣고 소금으로 간','새우가 붉어지면 불을 끄고 구운 식빵을 곁들인다'],'불이 세면 마늘이 금방 타니 끝까지 약~중불 유지',{pair:'와인'}],
['tomato-egg','토마토 계란볶음',10,'하',['pan'],['토마토','계란'],['대파'],['quick'],'새콤달콤 중국 가정식, 밥 위에 올려도 굿',['계란 2개를 스크램블로 반만 익혀 덜어둔다','대파를 볶다가 토마토 웨지와 설탕 1/2작은술을 넣는다','토마토가 무르면 계란을 넣고 소금으로 간'],'토마토가 덜 익었으면 케첩 1큰술로 감칠맛을 보충해요',{}],
['soboro','소보로 덮밥',15,'하',['pan'],['다진고기','밥'],['계란','양파','당근'],['meal'],'간장고기+포슬 계란, 도시락 소분 최적',['다진고기에 간장2·설탕1큰술, 후추를 넣고 물기 없이 볶는다','계란은 설탕 약간 넣고 젓가락 여러 개로 저어 포슬하게','밥 위에 고기와 계란을 반반 올린다'],'양파·당근을 잘게 다져 같이 볶으면 채소도 해결',{keep:'냉장 3일 / 고기만 냉동 2주'}],
['mayak','마약계란',20,'하',['pot'],['계란'],['대파','양파','청양고추','깨'],['meal'],'한 번 만들면 일주일 든든한 반찬',['계란을 끓는 물에 7분 삶아 찬물에 식히고 깐다','간장6·물6·설탕3큰술에 다진 대파·양파·청양고추를 섞는다','계란을 담가 냉장고에서 반나절 이상 재운다'],'7분이면 반숙, 9분이면 완숙. 소분 용기에 담아 보관하세요',{keep:'냉장 5일'}],
['cucumber','오이무침',10,'하',[],['오이'],['고춧가루','양파','참기름','식초'],['meal','drink','quick'],'불 안 쓰는 아삭한 곁들임',['오이를 어슷썰어 소금 1작은술에 10분 절인다','물기를 꼭 짠다','고춧가루·설탕·식초·참기름으로 무친다'],'절이지 않으면 물이 생겨 금방 싱거워져요',{keep:'냉장 2일',pair:'막걸리'}],
['udon','간장 볶음우동',15,'하',['pan'],['우동면'],['양배추','양파','어묵','소시지','굴소스'],['drink'],'자투리 채소 털기 좋은 한 그릇',['우동면을 끓는 물에 30초 풀어 건진다','양배추·양파·어묵을 볶는다','면을 넣고 간장1.5·설탕1/2큰술(굴소스 1/2큰술)로 볶는다'],'굴소스가 없으면 간장+설탕 비율로도 충분해요',{pair:'맥주'}],
['lgw-spam-sundubu','이건우 스팸 순두부찌개',20,'하',['pot'],['스팸','순두부','대파','애호박','양파','계란','고춧가루','굴소스'],['청양고추','마늘'],['drink'],'으깬 스팸을 바짝 볶아 낸 고추기름으로 진하게',['스팸 200g은 반은 얇게 썰고 반은 으깬다. 애호박 1/3개·양파 1/2개는 깍둑썰고, 대파 1대·청양고추 2개는 송송 썬다','냄비에 식용유 3바퀴를 두르고 으깬 스팸을 짙은 갈색이 될 때까지 노릇하게 볶는다','다진 마늘 1큰술, 대파, 청양고추, 설탕 1/2큰술을 넣고 볶는다','불을 끄고 고춧가루 3큰술을 넣어 잔열로 2분 볶아 고추기름을 낸다','재료를 한쪽으로 밀고 빈 곳에 진간장 3큰술을 부어 끓인 뒤 굴소스 2큰술을 넣고 섞는다','물 300ml, 애호박, 양파를 넣고 뚜껑을 덮어 5분 끓인다','순두부 1팩을 큼직하게 나눠 넣고 얇게 썬 스팸, 통후추(약 1작은술)를 넣어 한 번 더 끓인다','달걀 2개와 대파를 올리고 잠시 더 끓이면 완성'],'고춧가루는 불을 끄고 넣어야 타지 않아요. 순두부와 채소에서 물이 나오니 물은 300ml만, 달걀이 들어가니 국물은 살짝 간간하게',{pair:'소주'}],
['lgw-bulgogi','이건우 소불고기',40,'하',['pan'],['소고기','양파','대파','버섯'],['마늘','참기름','물엿'],['meal'],'300g 기준 2인분, 생일상 메인 반찬',['불고기용 소고기 300g에 설탕 1큰술+2작은술과 물엿 1큰술을 먼저 넣고 가볍게 버무린다','매실액 1.5작은술, 다진마늘 1큰술+1작은술, 진간장 4큰술, 후추, 참기름 일부를 넣고 30분 재운다','양파 1/2개, 대파 1/2대, 팽이버섯·느타리버섯 1/2팩씩을 먹기 좋게 손질한다','달군 팬에 재운 고기와 채소를 넣고 센불에서 볶는다','맛을 보고 싱거우면 진간장을 최대 1큰술 더 넣고, 수분을 날리며 볶은 뒤 남은 참기름으로 마무리한다'],'간장은 처음부터 다 넣지 말고 4큰술부터. 센불에서 볶아야 물이 덜 생겨요. 매실액이 없으면 생략하고 물엿을 조금 더',{keep:'양념 재운 상태로 냉장 2일'}],
['lgw-miyeokguk','이건우 소고기 미역국',45,'하',['pot'],['미역','소고기'],['참기름'],[],'다진마늘 없이 깔끔하게 끓이는 2인분, 생일상 국물',['마른 미역 10g을 찬물에 20분 불린 뒤 헹궈 먹기 좋게 자른다','냄비에 참기름 1큰술과 소고기 국거리 100g을 넣고 겉면이 익을 때까지 볶는다','불린 미역과 국간장 1큰술을 넣고 3분 더 볶는다','물 700ml를 붓고 센불에서 끓인다','끓어오르면 중약불로 줄여 25분 끓인다','마지막에 소금으로 간을 맞추면 완성'],'미역을 충분히 볶아야 깊은 맛이 나요. 한 번 식혔다가 다시 데우면 더 맛있어요',{keep:'냉장 3일'}],
['lgw-doenjang','이건우 된장찌개',35,'하',['pot'],['된장','감자','양파','애호박','두부','대파'],['멸치','마늘','청양고추'],[],'애호박·두부 기본 2인분, 고추장 없이 구수하게',['감자 1/2개, 양파 1/4개, 애호박 1/3개, 두부 150g, 대파 1/2대, 청양고추 1개를 썬다','냄비에 멸치 육수 500ml를 붓고 된장 1½큰술을 덩어리 없이 푼다','감자를 넣고 센불에서 끓어오를 때까지 끓인다','중불로 낮추고 5분 끓인다','양파와 다진 마늘 1작은술을 넣고 감자에 포크가 쉽게 들어갈 때까지 3분 끓인다','애호박을 넣고 3분 끓인다','맛을 보고 싱거우면 된장을 ½큰술 이내로 더 풀고, 짜면 물을 50ml까지 조금씩 넣는다','두부를 넣고 부서지지 않게 2~3분 끓인다','대파와 청양고추를 넣고 불을 끈 뒤 밥과 함께 낸다'],'된장은 제품마다 짠맛이 달라 1½큰술부터 시작해요. 멸치 육수 대신 물이나 쌀뜨물도 괜찮고, 청양고추를 빼면 맵지 않아요',{}],
['lgw-bacon-garlic','이건우 베이컨마늘볶음밥',10,'하',['pan'],['베이컨','밥','계란','양파','대파'],['마늘','깨'],['quick'],'',[],'',{src:'https://www.10000recipe.com/recipe/6864335'}]
].map(a=>({id:a[0],name:a[1],time:a[2],diff:a[3],tools:a[4],req:a[5],opt:a[6],tags:a[7],point:a[8],steps:a[9],tip:a[10],...a[11]}));

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TAGS={meal:'밀프랩·반찬',drink:'술안주',quick:'15분 이내 간편식'};
const PRE1=['계란','밥','김치','라면','대파','양파','스팸','참치캔','고추장','두부'];
const PRE2=['닭가슴살','계란','브로콜리','양파','고구마','감자','두부','다진고기','밥','마늘','당근'];
const KNOWN=new Set(CATS.flatMap(c=>c[1]));
// 만개의레시피 명예의 전당 (hall.js): [id,이름,원제목,분,난이도,도구,필수,선택,태그,후기수]
const HALL=(Array.isArray(window.HALL)?window.HALL:[]).map(a=>({id:'h'+a[0],name:a[1],point:a[2],time:a[3],diff:a[4],tools:a[5],req:a[6],opt:a[7],tags:a[8],rev:a[9],steps:[],tip:'',src:'https://m.10000recipe.com/recipe/'+a[0],hall:true}));
const ALIAS={달걀:'계란',계란후라이:'계란',쇠고기:'소고기',스파게티:'파스타면',파스타:'파스타면',햇반:'밥',쌀밥:'밥',대파:'대파',파:'대파',돼지:'돼지고기',삼겹:'삼겹살',닭:'닭고기',치킨:'닭고기',오뎅:'어묵',소세지:'소시지',스팸햄:'스팸',참치:'참치캔',모짜:'모짜렐라',모차렐라:'모짜렐라',고추가루:'고춧가루',마요:'마요네즈',케찹:'케첩',쥬키니:'애호박',호박:'애호박',새송이:'버섯',팽이:'버섯',표고:'버섯',양송이:'버섯',느타리:'버섯',청량고추:'청양고추',계란물:'계란'};
const canon=q=>ALIAS[q]||q;

// 내 레시피: 저장된 값은 형태를 검사해 안전하게 정리
const str=(v,n)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,n);
/* 재료 이름 다듬기: '소금 한꼬집'→소금, '중력밀가루 듬뿍'→중력밀가루, '식용유or올리브유'→식용유|올리브유, '준비'·'양념' 같은 머리말은 버려요 */
const ING_AMT=/(\d|½|¼|¾|⅓|⅔|약간|적당량|적당히|조금|소량|듬뿍|넉넉히|넉넉하게|많이|살짝|톡톡|솔솔|취향껏|기호에\s*따라|한\s*(줌|꼬집|컵|큰술|작은술|스푼|숟가락|국자|주먹|바퀴|봉|팩|모|개)|두\s*(꼬집|줌|큰술|스푼|숟가락)|세\s*(꼬집|줌)|반\s*(개|컵|모|봉|큰술|스푼)|꼬집)/;
const ING_SECT=/^(준비|준비물|양념|양념장|양념재료|소스|소스재료|재료|주재료|부재료|기본재료|필수|필수재료|선택|선택재료|기본|육수|토핑|고명|드레싱|반죽|밑간|기타|옵션|베이스|인분|계량|재료준비|도딱|딱|준비완료)$/;
const ING_FREE=/^(물|얼음|찬물|냉수|뜨거운물|따뜻한물|끓는물|미지근한물|생수|정수물)$/;// 물은 늘 있다고 봐요
/* v179 재료는 명사만: 조사(을·를·은·는·에…) · 부사(살짝·잘게…) · 동사/형용사(넣고·볶아·다진·삶은…)는 빼요.
   '다진마늘'·'묵은지'처럼 그 자체가 재료 이름인 건 그대로 두고, '김치를'→김치, '다진 돼지고기'→돼지고기, '고기를 넣고'→고기 */
const ING_WL=['다진마늘','다진파','다진고기','다진소고기','다진돼지고기','묵은지','깐마늘','꽃게','대게','홍게','망고','표고','표고버섯','다시다','사이다','소다','치킨','마가린','와인','라면','냉면','쫄면','당면','소면','우동면','짜장면','오이','팽이','팽이버섯','새송이','새송이버섯','차돌박이','연어','장어','문어','오징어','고등어','감자','유자','피자','가지','모짜렐라','콜라','삶은계란','구운김','볶은깨','볶음김치','생크림','휘핑크림','다진양파','튀김가루','부침가루','빵가루','찹쌀가루','고춧가루','쪽파','부추','숭어','농어','은어','전어','민어','청어','방어','광어','잉어','붕어','상어','홍어','날치알','명란','명태','동태','코다리','황태','북어','먹태','파프리카','도라지','미나리','고사리','시래기','우거지','호박','애호박','단호박','양배추','배추','상추','깻잎','시금치','콩나물','숙주','청경채','쑥갓','고구마','토마토','방울토마토','바나나','사과','배','포도','아보카도','레몬','라임'];
let ING_KEEP=null;const ingKeep=w=>(ING_KEEP||(ING_KEEP=new Set([...KNOWN,...BASIC,...Object.keys(ALIAS),...Object.values(ALIAS),...ING_WL]))).has(w);
const ING_ADV=/^(약간|살짝|잘게|곱게|듬뿍|충분히|적당히|조금|많이|넉넉히|미리|바로|같이|함께|따로|먼저|다시|또|계속|대충|골고루|얇게|굵게|크게|작게|잘|푹|꼭|좀|더|덜|다|모두|전부|송송|어슷|어슷하게|듬성듬성|큼직하게|큼직큼직|각각|그냥|대략|아주|너무|진짜|정말|완전|한번|반|각|및|또는|그리고|혹은|등|기타|취향|기호|선택|필수|생략|생략가능|가능|없으면|있으면|대신|추가|여분|남은|넣을|넣는|만큼|정도|분량|기준|인분용|용)$/;
const ING_PRT_ALL=/(에서|으로|이랑|하고|까지|부터|처럼|보다|에게|한테|이나|이든|을|를|은|는|에)$/,ING_PRT_KNOWN=/(이|가|도|만|과|와|로|의|에|랑|나)$/;
const ING_PRED=/(있|없|같은|좋은|하다|한다|해요|하고|하면|해서|하게|하는|한|할|된|되는|돼서|돼|다|요|고|서|으면|며|니|게|히|지만|도록|려고|세요|던|진|친|운|썬|깐|아|어|여|워|라서|어서|아서|여서|쳐|져|켜|혀|겨|려|춰|궈|봐)$/;
/* v181: 단위 조각(g · ml · T · 분 · 도 · 컵 · 큰술 …)은 재료 이름이 아니에요 */
const ING_UNITW=/^(g|kg|mg|ml|l|cc|T|t|Ts|ts|tbsp|tsp|oz|lb|cm|mm|분|초|도|시간|개|컵|큰술|작은술|스푼|숟가락|인분|약|봉지|줌|꼬집|팩|토막|조각|조회수?|구독자?|구독|좋아요|댓글|공유|저장|팔로워|팔로잉|시청|조리시간|소요시간|난이도|분량|영상|채널)$/i;
const ING_LEADAMT=/^\s*(약\s*)?[\d½¼¾⅓⅔⅛.,\/~\-]+\s*(kg|g|mg|ml|l|cc|T|t|컵|큰술|작은술|스푼|숟가락|개|인분|봉지|봉|대|줌|장|모|팩|쪽|알|토막|마리|조각)?\s*/i;
function ingWord(w){if(!w)return {n:''};if(ingKeep(w))return {n:w};if(ING_ADV.test(w)||ING_UNITW.test(w))return {n:'',adv:1};
  let x=w,m,obj=0,loc=0;if((m=x.match(ING_PRT_ALL))&&x.length>m[0].length+(m[0]==='에'?1:0)){obj=/^(을|를)$/.test(m[0]);loc=/^(에|에서|으로|에게|한테)$/.test(m[0]);x=x.slice(0,-m[0].length);if(ingKeep(x))return {n:x,prt:1,obj,loc}}
  else if((m=x.match(ING_PRT_KNOWN))&&ingKeep(x.slice(0,-m[0].length)))return {n:x.slice(0,-m[0].length),prt:1};
  if(ING_ADV.test(x))return {n:'',adv:1};if(!ingKeep(x)&&ING_PRED.test(x))return {n:'',pred:1};if(x.length<2&&!ingKeep(x)&&x!==w)return {n:'',pred:1};return {n:x,prt:x!==w,obj,loc}}
/* v184: 재료 칸에 절대 들어가면 안 되는 말 — 주소(서울시 영등포구 양평동) · 블로그 화면 말(민원 · 공유 · 댓글 · 이웃) · 가전 · 도구 */
const ING_ADDR=/(특별시|광역시|특별자치|[가-힣]{1,4}시[가-힣]{1,4}(구|군)|[가-힣]{1,4}(구|군)[가-힣]{1,5}(동|읍|면|리|로|길)$|^(서울|부산|대구시|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)(시|도|특별|광역)?[가-힣]*(구|군|동|읍)$|^[가-힣]{1,4}(동|읍)$|^(경기|강원|충청|충청북|충청남|전라|전라북|전라남|경상|경상북|경상남|제주|충북|충남|전북|전남|경북|경남)도$)/;
const ING_JUNK=/^(재료|주재료|부재료|메인재료|양념재료|소스재료|도우재료|토핑재료|민원|공유|댓글|이웃|이웃추가|블로그|검색|메뉴|카테고리|프로필|구독|공감|스크랩|신고|목록|본문|이전|다음|전체|글쓰기|방문|일상|후기|리뷰|협찬|광고|체험단|내돈내산|가전|주방가전|생활가전|가전제품|에어프라이어|전자레인지|오븐|냄비|프라이팬|후라이팬|팬|웍|믹서기|믹서|블렌더|밥솥|전기밥솥|인덕션|가스레인지|식기세척기|냉장고|김치냉장고|토스터|커피머신|도마|칼|그릇|접시|볼|국자|주걱|집게|뒤집개|키친타월|랩|호일|종이호일|지퍼백|용기|밀폐용기|숟가락|젓가락|계량컵|계량스푼|체망|채반|뚝배기|매장|가게|식당|주소|장소|지도|전화|영업시간)$/;
const ING_OKADDR=new Set(['대구','동태','동치미','동그랑땡','우동','볶음우동','냉우동','유부우동']);
/* v199: '소금만드는방법' · '만드는법' · '레시피' 같은 말은 재료가 아니에요(앞에 붙은 재료 이름만 남겨요) */
const ING_HOWTO=/(만드는\s*방?법|만들기|만드는|요리\s*방?법|조리\s*방?법|조리\s*순서|레시피|방법|순서)$/;
function ingNoun(s){let v=ingNoun0(s);if(!v)return v;if(/만드|만들|방법|레시피|조리순서/.test(v.replace(/\s+/g,''))){const z=v.replace(/\s+/g,'').replace(ING_HOWTO,'').replace(/(만드|만들|방법|레시피|조리순서).*$/,'');if(!z||z.length<1||!/[가-힣]/.test(z))return '';v=z}const k=v.replace(/\s+/g,'');if(ING_JUNK.test(k)||(!ING_OKADDR.has(k)&&!ingKeep(k)&&ING_ADDR.test(k)))return '';return v}
function ingNoun0(s){const W=String(s||'').replace(ING_LEADAMT,'').replace(/[^가-힣A-Za-z\s]/g,' ').split(/\s+/).filter(Boolean);if(!W.length)return '';const whole=W.join('');if(ingKeep(whole))return whole;
  const R=W.map(ingWord),N=R.filter(r=>r.n).map(r=>r.n),verb=R.some(r=>r.pred)||R.filter(r=>r.prt).length>1;
  if(!N.length)return '';
  if(verb){const k=N.filter(ingKeep);if(k.length)return k[k.length-1];const o=R.filter(r=>r.n&&r.obj);if(o.length===1)return o[0].n;const f=R.filter(r=>r.n&&!r.loc&&!r.prt);return f.length===1?f[0].n:''}
  if(N.length===1)return N[0];
  return N.join('')}
function ingClean(x){let s=String(x||'').replace(/\([^)]*\)/g,' ').trim();const k=s.search(ING_AMT);if(k>0)s=s.slice(0,k);{const h=s.search(/[가-힣]/);if(h>=0)s=s.slice(0,h)+s.slice(h).replace(/[A-Za-z][A-Za-z'’-]*/g,' ')}/* v117: '감자Potatoes'·'닭다리살 Chicken thigh'처럼 한글 뒤 영어 번역은 빼요 */s=ingNoun(s);s=s.replace(/[^가-힣A-Za-z]/g,'');if(!s||s.length>12||ING_SECT.test(s))return '';return canon(s)}
/* v182: 같은 글자는 한 번만 다듬어요(순수 함수라 결과를 기억) */{const _ic=ingClean,M=new Map();ingClean=function(x){const k=String(x??'');let v=M.get(k);if(v===undefined){v=_ic(k);if(M.size>8000)M.clear();M.set(k,v)}return v}}
const ingAlts=g=>String(g).split(/\||\s+or\s+|(?<=[가-힣])or(?=[가-힣])|또는|(?<=[가-힣])\/(?=[가-힣])/i);
const ingList=v=>(Array.isArray(v)?v:[]).map(g=>[...new Set(ingAlts(g).map(x=>ingClean(str(x,24))).filter(Boolean))].join('|')).filter(Boolean).slice(0,30);
function norm(o,i){
  if(!o||typeof o!=='object')return null;
  const r={id:/^my-[\w-]{1,40}$/.test(o.id)?o.id:'my-'+Date.now().toString(36)+i,mine:true,
    name:str(o.name,40),time:Math.min(240,Math.max(1,Math.round(+o.time)||15)),diff:['하','중','상'].includes(o.diff)?o.diff:'하',
    tools:(Array.isArray(o.tools)?o.tools:[]).filter(t=>TOOLS[t]),req:ingList(o.req),opt:ingList(o.opt),
    tags:(Array.isArray(o.tags)?o.tags:[]).filter(t=>TAGS[t]),point:str(o.point,80),
    steps:(Array.isArray(o.steps)?o.steps:[]).map(s=>str(s,200)).filter(Boolean).slice(0,15),tip:str(o.tip,140),keep:str(o.keep,40),pair:str(o.pair,40)};
  // 인스타 등에서 가져온 레시피: 원문 주소(https)와 계정 이름을 함께 기억
  if(/^https:\/\/[^\s"'<>]{4,300}$/.test(String(o.src||'')))r.src=String(o.src);if(/^https:\/\/[^\s"'<>]{4,2500}$/.test(String(o.img||'')))r.img=String(o.img);const fr=str(o.from,30).replace(/[^\w.]/g,'');if(fr)r.from=fr;
  const am=str(o.amt,300);if(am)r.amt=am;/* v180: 재료 원문 쌍 [냉장고 매칭용 이름(matchingName), 화면 표시용 원문(displayText)] */
  if(Array.isArray(o.ingd)){const D=o.ingd.filter(x=>Array.isArray(x)&&x.length===2).map(x=>[str(x[0],40),str(x[1],40)]).filter(x=>x[0]&&x[1]).slice(0,30);if(D.length)r.ingd=D}/* 소셜 레시피의 분량(재료 칸에만 보여요) */
  return r.name&&r.req.length&&r.steps.length?r:null;
}
let MY=[];
try{MY=(JSON.parse(localStorage.getItem('fridge-chef-my')||'[]')||[]).map(norm).filter(Boolean)}catch(e){MY=[]}
const saveMy=()=>{try{localStorage.setItem('fridge-chef-my',JSON.stringify(MY))}catch(e){}};
let IGR=[];// 인스타 피드에서 읽은 레시피(insta.js가 채워요)
const ALL=()=>[...MY,...R,...HALL,...IGR];
const extraIngs=()=>[...new Set(MY.flatMap(r=>[...r.req,...r.opt]).flatMap(g=>g.split('|')))].filter(x=>!KNOWN.has(x)&&!BASIC.includes(x));
let ALLING=null;
const allIngs=()=>ALLING||(ALLING=(()=>{const c=new Map();for(const r of ALL())for(const g of [...r.req,...r.opt])for(const x of g.split('|'))if(!BASIC.includes(x))c.set(x,(c.get(x)||0)+1);for(const x of KNOWN)c.set(x,(c.get(x)||0)+1000);return [...c.entries()].sort((a,b)=>b[1]-a[1]).map(e=>e[0])})());

let st={ing:new Set(PRE1),exp:{},added:{},qty:{},loc:{},view:'all',mode:'all',time:30,tools:new Set(Object.keys(TOOLS)),diff:new Set(['하','중','상']),sel:null};
let FAV=new Set();try{FAV=new Set((JSON.parse(localStorage.getItem('fridge-chef-fav')||'[]')||[]).filter(x=>typeof x==='string').slice(0,2000))}catch(e){}
const saveFav=()=>{partyDirty();try{localStorage.setItem('fridge-chef-fav',JSON.stringify([...FAV]))}catch(e){}};
try{const s=JSON.parse(localStorage.getItem('fridge-chef')||'null');if(s){st.ing=new Set(s.ing);st.exp=(s.exp&&typeof s.exp==='object')?s.exp:{};st.added=(s.added&&typeof s.added==='object')?s.added:{};st.qty=(s.qty&&typeof s.qty==='object')?s.qty:{};st.loc=(s.loc&&typeof s.loc==='object')?s.loc:{};st.mode=s.mode==='meal'?'side':(s.mode||'all');st.time=s.time||30;st.tools=new Set(s.tools);st.diff=new Set(s.diff)}}catch(e){}
const save=()=>{partyDirty();try{localStorage.setItem('fridge-chef',JSON.stringify({ing:[...st.ing],exp:st.exp,added:st.added,qty:st.qty,loc:st.loc,mode:st.mode,time:st.time,tools:[...st.tools],diff:[...st.diff]}))}catch(e){}};

const okIng=x=>st.ing.has(x)&&!(dleft(x)<0);
const has=g=>g.split('|').some(x=>okIng(x)||BASIC.includes(x)||ING_FREE.test(x));
const nm=g=>g.split('|').join(' 또는 ');
function ev(r){
  const reqMiss=r.req.filter(g=>!has(g));
  const used=[...new Set([...r.req,...r.opt].flatMap(g=>g.split('|')).filter(x=>okIng(x)))];
  const optMiss=r.opt.filter(g=>!has(g));
  return {r,reqMiss,used,optMiss,urg:used.filter(x=>URG.has(x)).length};
}
const toolOk=r=>r.tools.every(t=>t.split('|').some(x=>st.tools.has(x)));
const toolTxt=r=>r.tools.length?r.tools.map(t=>t.split('|').map(x=>TOOLS[x]).join('/')).join('+'):'불 필요';
const timeOk=r=>st.time>=45||r.time<=st.time;
let FULL_ONLY=false;try{FULL_ONLY=localStorage.getItem('fridge-chef-full')==='1'}catch(e){}
/* 반찬 · 밀프랩 나누기: 이름과 'meal' 태그로 판단해요
   반찬 = 볶음·무침·조림·나물·장아찌·전·김치·계란말이처럼 밥과 곁들이는 것 (볶음밥·떡볶이·국·찌개 같은 한 그릇 요리는 빼요)
   밀프랩 = 미리 만들어 소분해 두는 한 끼 (덮밥·도시락·닭가슴살·카레·주먹밥·샐러드…) + 'meal' 태그인데 반찬이 아닌 것 */
const SIDE_RE=/(볶음|무침|조림|나물|장아찌|절임|김치|겉절이|깍두기|부침|전$|동그랑땡|장조림|젓갈|멸치|진미채|계란말이|계란찜|마약계란|잡채|피클|냉채|숙주|콩자반|쌈장|불고기|오이소박이|두부구이|구이$)/;
const MAIN_RE=/(밥$|덮밥|볶음밥|비빔밥|김밥|면$|국수|우동|라면|파스타|떡볶이|찌개|국$|탕$|전골|죽$|스프|수프|피자|토스트|샌드위치)/;
const PREP_RE=/(도시락|밀프랩|덮밥|주먹밥|김밥|유부초밥|카레|짜장|닭가슴살|오트밀|오버나이트|브리또|부리또|또띠아|랩$|샐러드|포케|소보로|미트볼|스테이크|고구마|단호박|컵밥|볶음밥|에그|머핀|닭다리살)/;
const recSide=r=>{const n=String(r.name||'');return SIDE_RE.test(n)&&!MAIN_RE.test(n)};
const recPrep=r=>{const n=String(r.name||'');return (PREP_RE.test(n)||((r.tags||[]).includes('meal')&&!recSide(r)))&&!/(찌개|국$|탕$|라면|떡볶이)/.test(n)};
const modeOk=r=>st.mode==='all'||(st.mode==='fav'?(FAV.has(r.id)||favBy(r.id).length>0):st.mode==='side'?recSide(r):st.mode==='prep'?recPrep(r):r.tags.includes(st.mode));
// ---- 유통기한 ----
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dleft=x=>{const v=st.exp[x];if(!v||!/^\d{4}-\d{2}-\d{2}$/.test(v))return null;const t=new Date(v+'T00:00:00');return Math.round((t-today())/864e5)};
const ddTxt=n=>n<0?'지남':n===0?'D-day':'D-'+n;
const ddCls=n=>n<0?'over':n<=2?'soon':'';
const urgSet=()=>new Set([...st.ing].filter(x=>{const n=dleft(x);return n!==null&&n>=0&&n<=3}));
let URG=new Set(),lastAdded=new Set(),openIt=null;
function addIngs(list){const out=[];for(const x0 of list){const x=String(x0).trim().slice(0,20);if(!x||BASIC.includes(x))continue;if(!st.ing.has(x)){st.ing.add(x);st.added[x]=ymd(today());lastAdded.add(x);out.push(x)}}ALLING=null;return out}
function removeIng(x){st.ing.delete(x);delete st.exp[x];delete st.added[x];delete st.qty[x];delete st.loc[x];if(openIt===x)openIt=null}

const chipHtml=x=>`<label class="chip"><input type="checkbox" value="${esc(x)}" ${st.ing.has(x)?'checked':''}>${esc(x)}</label>`;
const qNow=()=>$('#q').value.replace(/\s+/g,'').trim();
const ZONES=[['p','단백질','var(--red)'],['c','냉장·가공','var(--ply)'],['g','밥·면·빵','var(--yel)'],['v','채소칸','var(--grn)']];
const zoneOf=x=>{const i=CATS.findIndex(c=>c[1].includes(x));return ['p','v','c','g','d'][i]||'c'};
const zColor={p:'var(--red)',c:'var(--ply)',g:'var(--yel)',v:'var(--grn)',d:'var(--blu)'};
function renderCats(){
  const q=qNow();
  if(q){
    const toks=q.split(/[,，、]+/).map(x=>x.trim()).filter(Boolean);const last=toks[toks.length-1]||'';const c=canon(last);
    const hit=last?allIngs().filter(x=>x.includes(last)||x.includes(c)||(c!==last&&c.includes(x))).slice(0,24):[];
    const exact=allIngs().includes(c);
    $('#sugg').innerHTML=last?`<div class="cat extra"><h3>'${esc(last)}' 눌러서 넣기</h3><div class="row">${hit.map(chipHtml).join('')}${exact||!c||hit.length?'':`<button type="button" class="chip addnew" data-add="${esc(c)}">${esc(c)} 새 재료로 넣기</button>`}</div></div>`:'';
  }else $('#sugg').innerHTML='';
  const ex=extraIngs();
  const mine=[...st.ing].filter(x=>!KNOWN.has(x)&&!ex.includes(x));
  const cats=[...CATS,...(ex.length?[['내 레시피 재료',ex]]:[]),...(mine.length?[['내가 넣은 재료',mine]]:[])];
  $('#cats').innerHTML=cats.map(([c,list])=>`<div class="cat${c==='내가 넣은 재료'||c==='내 레시피 재료'?' extra':''}"><h3>${esc(c)}</h3><div class="row">${list.map(chipHtml).join('')}</div></div>`).join('')+
    `<p class="small" style="margin:14px 0 0">목록에 없는 재료는 위 칸에 입력해서 넣을 수 있어요. (명예의 전당 재료 ${allIngs().length}가지)</p>`;
  $('#cnt').textContent=`${st.ing.size}개`;
  renderFridge();
}
// 보관 위치: c=냉장 f=냉동 r=실온 (안 정하면 냉장)
const LOCS=[['c','냉장','❄'],['f','냉동','🧊'],['r','실온','🌡']];const locOf=x=>st.loc[x]||'c';
const viewOk=x=>{const v=st.view||'all';if(v==='all')return true;if(v==='soon'){const n=dleft(x);return n!==null&&n<=3}return locOf(x)===v};
// ④ 방치 기간: 넣은 날(st.added)로부터 지난 날수 → 짧은 위트 라벨
function ageDays(x){const a=st.added[x];if(!a)return null;const d=Math.floor((new Date(ymd(new Date()))-new Date(a))/864e5);return isFinite(d)?d:null}
function ageTag(x){if(!st.exp[x])return '';/* 유통기한을 적은 재료에만 */const d=ageDays(x);if(d===null||d<3)return '';const [c,t]=d>=14?['a3','고대 유물 발굴 직전']:d>=7?['a2','냉장고 속 화석 주의']:['a1','슬슬 털 때 됨'];return `<small class="age ${c}" title="넣은 지 ${d}일">${t} · ${d}일</small>`}
const STAR_PX=['....X....','...XXX...','XXXXXXXXX','.XXXXXXX.','..XXXXX..','..XX.XX..','.XX...XX.'];
function starSvg(on){const H=STAR_PX.length,W=9;let o='',f='';const at=(x,y)=>y>=0&&y<H&&x>=0&&x<W&&STAR_PX[y][x]==='X';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(at(x,y)){const edge=!at(x-1,y)||!at(x+1,y)||!at(x,y-1)||!at(x,y+1);(edge?(o+=`M${x} ${y}h1v1h-1z`):(f+=`M${x} ${y}h1v1h-1z`))}
  return `<svg class="star-px${on?' is-on':''}" viewBox="0 0 ${W} ${H}" aria-hidden="true" shape-rendering="crispEdges"><path class="st-o" d="${o}"/><path class="st-f" d="${f}"/></svg>`}
function itemHtml(x){const n=dleft(x);const z=zoneOf(x);const q=st.qty[x]>1?`<i class="q">×${st.qty[x]}</i>`:'';const lo=locOf(x)!=='c'?`<i class="lo lo-${locOf(x)}">${locOf(x)==='f'?'냉동':'실온'}</i>`:'';return `<button type="button" class="it${lastAdded.has(x)?' drop':''}${openIt===x?' on':''}" data-it="${esc(x)}" style="--c:${zColor[z]}" aria-label="${esc(x)}${n===null?'':', 유통기한 '+ddTxt(n)} 편집"><span>${esc(x)}</span>${q}${lo}${ageTag(x)}${n===null?'':`<em class="dd ${ddCls(n)}">${ddTxt(n)}</em>`}</button>`}
function renderFridge(){
  const all=[...st.ing];const cnt=k=>all.filter(x=>k==='all'||(k==='soon'?(n=>n!==null&&n<=3)(dleft(x)):locOf(x)===k)).length;
  $('#fview').innerHTML=[['all','전체'],['c','냉장'],['f','냉동'],['r','실온'],['soon','임박']].map(([k,n])=>`<button type="button" data-view="${k}" aria-pressed="${(st.view||'all')===k}">${n} ${cnt(k)}</button>`).join('');
  const items=all.filter(viewOk);
  const sortF=(a,b)=>{const x=dleft(a),y=dleft(b);return (x===null?999:x)-(y===null?999:y)};
  const by=z=>items.filter(x=>zoneOf(x)===z).sort(sortF);
  const shelf=([z,label,col])=>{const l=by(z);return `<div class="shelf${z==='v'?' drawer':''}" style="--c:${col}"><span class="sl">${label}</span><div class="items">${l.length?l.map(itemHtml).join(''):'<span class="empty-s">비어 있음</span>'}</div></div>`};
  const door=by('d');
  $('#fridge').innerHTML=`<div class="fr" role="group" aria-label="냉장고 안 재료 ${items.length}개"><div class="fr-top"><span>Fridge · ${items.length}${PARTY.id&&PARTY.members?` · 👥 ${PARTY.members}명`:''}</span><i aria-hidden="true"></i></div>
    <div class="fr-main">${ZONES.map(shelf).join('')}</div>
    <div class="fr-door" style="--c:var(--blu)"><span class="sl">양념</span><div class="items">${door.length?door.map(itemHtml).join(''):'<span class="empty-s">비어 있음</span>'}</div></div></div>
    <div class="fr-feet" aria-hidden="true"><i></i><i></i></div>`;
  lastAdded.clear();
  // 임박 알림
  const warn=items.map(x=>[x,dleft(x)]).filter(([,n])=>n!==null&&n<=3).sort((a,b)=>a[1]-b[1]);
  const over=warn.filter(w=>w[1]<0);
  $('#alert').innerHTML=warn.length?`<div class="alert${over.length?' bad':''}"><b>${over.length?'EXPIRED':'SOON'}</b><span>${warn.map(([x,n])=>`${esc(x)} ${ddTxt(n)}`).join(' · ')}${warn.length>over.length?' — 이 재료를 쓰는 메뉴를 먼저 추천해요.':' — 지난 재료는 추천에서 뺐어요. 상태를 확인하고 꺼내 주세요.'}</span></div>`:'';
  renderIed();
}
function renderIed(){
  const box=$('#ied');
  if(!openIt||!st.ing.has(openIt)){box.hidden=true;box.innerHTML='';return}
  const x=openIt,n=dleft(x),a=st.added[x];
  box.hidden=false;
  box.innerHTML=`<div class="h"><b>${esc(x)}</b><span class="small">${a?'넣은 날 '+esc(a.slice(5).replace('-','.')):''}${n===null?'':' · '+ddTxt(n)}</span></div>
    <div class="qrow"><span class="lbl2">수량</span><button type="button" class="ghost" data-qty="-1" aria-label="수량 줄이기">−</button><b class="qv">${st.qty[x]||1}</b><button type="button" class="ghost" data-qty="1" aria-label="수량 늘리기">＋</button></div>
    <div class="qrow"><span class="lbl2">보관</span>${LOCS.map(([k,n])=>`<button type="button" class="ghost lb" data-loc="${k}" aria-pressed="${locOf(x)===k}">${n}</button>`).join('')}</div>
    <label class="fld">유통기한<input type="date" id="iedDate" value="${esc(st.exp[x]||'')}"></label>
    <div class="row">${[1,3,7,14].map(d=>`<button type="button" class="ghost" data-plus="${d}">+${d}일</button>`).join('')}<button type="button" class="ghost" data-clr="1">기한 지우기</button></div>
    <div class="row"><button type="button" class="btn2 del" data-out="1">꺼내기</button><button type="button" class="btn2" data-close="1">닫기</button></div>`;
}
function renderFilters(){
  $('#tools').innerHTML=Object.entries(TOOLS).map(([k,v])=>`<label class="tool"><input type="checkbox" data-tool="${k}" ${st.tools.has(k)?'checked':''}>${v}</label>`).join('');
  $('#diffs').innerHTML=['하','중','상'].map(d=>`<label class="tool"><input type="checkbox" data-diff="${d}" ${st.diff.has(d)?'checked':''}>${d}</label>`).join('');
  $('#time').value=st.time;$('#tv').textContent=st.time>=45?'제한 없음':`${st.time}분 이내`;
  document.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===st.mode));
}
const ingRow=(lab,arr,cls)=>arr.length?`<div class="ing"><span class="lab">${lab}</span>${arr.map(x=>`<span class="i ${cls}${cls==='own'&&URG.has(x)?' urg':''}">${esc(x)}</span>`).join('')}</div>`:'';
const subTxt=arr=>arr.flatMap(g=>g.split('|')).filter(x=>SUB[x]).slice(0,3).map(x=>`${x} → ${SUB[x]}`).join(' · ');

function card(e,kind,top){
  const r=e.r;
  const extra=(st.mode==='prep'||st.mode==='side')&&r.keep?`<span class="pill">보관 ${esc(r.keep.split(' / ')[0])}</span>`:st.mode==='drink'&&r.pair?`<span class="pill">${esc(r.pair)}</span>`:'';
  const miss=kind==='ready'
    ?ingRow('추가 필요',['없음'],'opt')+ingRow('있으면 더 좋음',e.optMiss.map(nm).slice(0,4),'opt')
    :ingRow('추가 필요',e.reqMiss.map(nm),'opt')+ingRow('있으면 더 좋음',(e.optMiss||[]).map(nm).slice(0,4),'opt');/* v217: 모든 카드 같은 모양 — 회색 상자 없이 글씨로 */
  const sub=kind==='up'?subTxt(e.reqMiss):'';
  const fv=FAV.has(r.id);
  const tot=r.req.length,pct=tot?Math.round((tot-e.reqMiss.length)/tot*100):100;
  return `<div class="card${st.sel===r.id?' sel':''}" data-id="${esc(r.id)}" role="button" tabindex="0" aria-label="${esc(r.name)} 상세 보기">
    ${typeof rphotoHTML==='function'?rphotoHTML(r,'card'):''}<div class="cbody"><button type="button" class="fav" data-fav="${esc(r.id)}" aria-pressed="${fv}" aria-label="${esc(r.name)} 즐겨찾기${fv?' 해제':''}">${starSvg(fv)}</button>
    <div class="meta"><span class="pill mt" style="--p:${pct}%">재료 ${pct}%</span>${top?'<span class="pill hot">대표 추천</span>':''}${e.urg?'<span class="pill urg">임박 재료 사용</span>':''}${(fb=>fb.length?`<span class="pill pf">★ ${esc(fb.join('·'))}</span>`:'')(favBy(r.id))}${r.mine?'<span class="pill my">내 레시피</span>':''}${r.ig?`<span class="pill ig">${typeof socKind==='function'?socKind(r):/youtu/i.test(r.src||'')?'유튜브':'인스타'}</span>`:''}${r.hall?'<span class="pill hall">명예의 전당</span>':''}<span class="pill">${r.time}분</span><span class="pill">난이도 ${r.diff}</span><span class="pill">${toolTxt(r)}</span>${extra}</div>
    <h3>${esc(r.name)}</h3>${r.point?`<p class="pt">${esc(r.point)}</p>`:''}</div><div class="cmore">
    ${ingRow('보유 재료',e.used,'own')}${miss}
    ${sub?`<p class="subt"><b>대체 팁</b> ${esc(sub)}</p>`:''}
  </div></div>`;
}

let note='',rdN=24,srN=12;
// ---- 일주일 식단 ----
const WD='일월화수목금토';
const days7=()=>Array.from({length:7},(_,i)=>{const d=today();d.setDate(d.getDate()+i);return d});
let PLAN={};try{PLAN=JSON.parse(localStorage.getItem('fridge-chef-plan')||'{}')||{}}catch(e){PLAN={}}
(()=>{const t=ymd(today());for(const k of Object.keys(PLAN)){if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||k<t||!Array.isArray(PLAN[k]))delete PLAN[k];else PLAN[k]=PLAN[k].filter(x=>typeof x==='string').slice(0,3)}})();
const savePlan=()=>{partyDirty();try{localStorage.setItem('fridge-chef-plan',JSON.stringify(PLAN))}catch(e){}};
let planPick=false,lastRec=[];
const planRid=x=>String(x).split('@')[0];const planMeal=x=>String(x).split('@')[1]||'';
const MEALS=[['b','아침'],['l','점심'],['d','저녁'],['s','간식']];const mealName=m=>(MEALS.find(x=>x[0]===m)||['',''])[1];
const findR=id=>{id=planRid(id);return ALL().find(x=>x.id===id)};
/* 식단표에 직접 쓴 메뉴: 't:메뉴이름@끼니' (레시피가 없어도 그 날짜에 바로 적어요) */
const planIsTxt=x=>String(x).startsWith('t:');const planTxt=x=>String(x).slice(2).split('@')[0];
let planMealSel='d';
function addPlan(k,id,meal){const v=meal?id+'@'+meal:id;PLAN[k]=PLAN[k]||[];if(PLAN[k].includes(v))return 'dup';if(PLAN[k].length>=6)return 'full';PLAN[k].push(v);const o=MEALS.map(m=>m[0]);PLAN[k].sort((a,b)=>o.indexOf(planMeal(a)||'z')-o.indexOf(planMeal(b)||'z'));savePlan();return 'ok'}
function planDayHTML(k,d,i){const ids=(PLAN[k]||[]).filter(x=>planIsTxt(x)||findR(x));
    const row=id=>{const tx=planIsTxt(id),r=tx?null:findR(id),e=r?ev(r):null,ml=mealName(planMeal(id)),name=tx?planTxt(id):r.name;
      return `<div class="pm ${tx?'memo':e.reqMiss.length?'need':'ok'}"><button type="button" class="po" data-pedit="${esc(k)}|${esc(id)}" title="${tx?'눌러서 고치기':e.reqMiss.length?'부족: '+esc(e.reqMiss.map(nm).join(', '))+' · 눌러서 고치기':'지금 재료로 가능 · 눌러서 고치기'}">${ml?`<span class="ml ml-${planMeal(id)}">${ml}</span>`:''}<span class="pn">${esc(name)}</span></button><button type="button" class="px" data-unplan="${esc(k)}|${esc(id)}" aria-label="${esc(name)} 식단에서 빼기">✕</button></div>`};
    return `<div class="day${i?'':' today'}"><button type="button" class="dl" data-padd="${k}" aria-label="${d.getMonth()+1}월 ${d.getDate()}일에 메뉴 쓰기">${WD[d.getDay()]}${i===0?' · 오늘':i===1?' · 내일':''}<b>${d.getMonth()+1}.${d.getDate()}</b></button>
      <div class="pis">${ids.map(row).join('')}${ids.length?'':`<button type="button" class="pe" data-padd="${k}">비어 있음</button>`}</div></div>`}
function renderPlan(){
  const ds=days7(),t=ymd(today());
  $('#plan').innerHTML=ds.map((d,i)=>planDayHTML(ymd(d),d,i)).join('');
  const need=new Map();
  for(const d of ds){for(const id of (PLAN[ymd(d)]||[])){const r=findR(id);if(!r)continue;for(const g of ev(r).reqMiss){const n=nm(g);need.set(n,(need.get(n)||0)+1)}}}
  $('#shop').innerHTML=need.size?`<b>이번 주 장볼 재료</b> ${[...need.keys()].map(esc).join(', ')}`:'';
}
function fillPlan(){
  const used=new Set(Object.values(PLAN).flat().map(planRid));
  const cand=lastRec.filter(e=>!used.has(e.r.id));let n=0;
  for(const d of days7()){const k=ymd(d);if((PLAN[k]||[]).length)continue;const e=cand.shift();if(!e)break;PLAN[k]=[e.r.id+'@d'];n++}
  savePlan();return n;
}
// ---- 다양하게 추천: 같은 이름은 하나만, 종류는 번갈아, 하루마다/버튼으로 섞기 ----
let seed=(()=>{const d=today();return d.getFullYear()*1000+d.getMonth()*40+d.getDate()})();
const rnd=k=>{let h=2166136261^seed;for(const ch of String(k)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return ((h>>>0)%10000)/10000};
const nameKey=r=>r.name.replace(/^이건우\s*/,'').replace(/[\s·()]/g,'');
const DISHK=/(볶음밥|덮밥|비빔밥|김밥|주먹밥|찌개|짜글이|전골|국밥|국|탕|볶음|조림|장조림|무침|겉절이|김치|장아찌|구이|전|부침개|찜|떡볶이|국수|면|파스타|우동|토스트|샌드위치|카레|죽|스테이크|강정|치킨|샐러드|말이)$/;
const kindOf=r=>{const n=nameKey(r);const m=n.match(DISHK);return m?m[1]:n};
const isSocR=r=>!!(r&&(r.ig||/instagram\.com|instagr\.am|youtu/i.test(r.src||'')));/* 인스타·유튜브 레시피는 앞에 몰리지 않게 다른 메뉴와 섞어요 */
const prio=r=>r.mine&&!isSocR(r)?3:String(r.id).startsWith('lgw-')?2:r.hall?0:1;
function diversify(list){
  // 같은 이름은 하나만
  const best=new Map();
  for(const e of list){const k=nameKey(e.r);const o=best.get(k);
    if(!o||prio(e.r)>prio(o.r)||(prio(e.r)===prio(o.r)&&(e.r.rev||0)>(o.r.rev||0)))best.set(k,e)}
  const uniq=list.filter(e=>best.get(nameKey(e.r))===e);
  // 같은 단계(임박재료·보유재료 수) 안에서는 인기와 그날의 무작위를 섞어 순서 결정
  const sc=e=>e.urg*100+e.used.length*3-e.reqMiss.length*12+Math.log10((e.r.rev||0)+10)*1.5+rnd(e.r.id)*9+(e.r.mine&&!isSocR(e.r)?4:0);
  uniq.sort((a,b)=>sc(b)-sc(a));
  // 종류별로 번갈아 배치
  const out=[],used=new Map();
  const pool=[...uniq];
  while(pool.length){
    let bi=0,bs=-1e9;
    for(let i=0;i<Math.min(pool.length,30);i++){const k=kindOf(pool[i].r);const v=sc(pool[i])-(used.get(k)||0)*14;if(v>bs){bs=v;bi=i}}
    const e=pool.splice(bi,1)[0];out.push(e);const k=kindOf(e.r);used.set(k,(used.get(k)||0)+1);
  }
  return out;
}
const rqNow=()=>$('#rq').value.trim();
function renderSearch(){
  const q=rqNow(),box=$('#srch');
  if(!q){box.hidden=true;return}
  const toks=q.split(/[\s,]+/).filter(Boolean).map(t=>[t,canon(t)]);
  const nm0=r=>r.name.replace(/\s+/g,'');
  const hay=r=>nm0(r)+' '+[...r.req,...r.opt].join(' ')+' '+(r.point||'');
  const m=r=>{const h=hay(r);return toks.every(([t,c])=>h.includes(t)||h.includes(c))};
  const nameHit=r=>toks.every(([t,c])=>nm0(r).includes(t)||nm0(r).includes(c));
  const list=ALL().filter(r=>m(r)&&toolOk(r)&&st.diff.has(r.diff)&&modeOk(r)).map(ev).filter(e=>!FULL_ONLY||!e.reqMiss.length).sort((a,b)=>(nameHit(b.r)-nameHit(a.r))||a.reqMiss.length-b.reqMiss.length||b.used.length-a.used.length||(b.r.rev||0)-(a.r.rev||0));
  box.hidden=false;
  $('#srt').textContent=`'${q}' 검색 결과 ${list.length}개`;
  $('#srs').textContent=list.length?'메뉴 이름이 맞는 것부터, 내 냉장고 재료로 만들기 쉬운 순서예요.':'찾는 메뉴가 없어요. 다른 이름이나 재료로 검색해 보세요.';
  $('#srg').innerHTML=list.slice(0,srN).map(e=>card(e,e.reqMiss.length?'up':'ready',false)).join('');
  $('#srmore').hidden=list.length<=srN;
}
// 인스타 레시피는 메뉴추천 맨 위 「팔로우한 계정 레시피」 칸(insta.js)에 따로 모아 보여 줘요. 아래 목록에선 재료 기준 그대로
const igFront=a=>a;
function render(){
  URG=urgSet();
  const fm=st.mode==='fav';
  const pool=ALL().filter(r=>(fm||timeOk(r))&&toolOk(r)&&st.diff.has(r.diff)&&modeOk(r)&&(fm||typeof rpHas!=='function'||rpHas(r))).map(ev);/* 사진 없는 메뉴는 일단 숨겨요(즐겨찾기는 그대로) */
  const ready=igFront(diversify(pool.filter(e=>!e.reqMiss.length&&(fm||e.used.length))));
  const up=FULL_ONLY?[]:igFront(diversify(pool.filter(e=>fm?e.reqMiss.length>=1:(e.reqMiss.length>=1&&e.reqMiss.length<=2&&e.used.length)))).slice(0,fm?200:12);
  {const fo=$('#fullOnly');if(fo)fo.setAttribute('aria-pressed',FULL_ONLY);const us=$('#up');const sec=us&&us.closest('.sec');if(sec)sec.hidden=FULL_ONLY}
  $('#h1t').textContent={all:'바로 만들 수 있는 요리',side:'바로 만들 수 있는 반찬',prep:'바로 만들 수 있는 밀프랩',drink:'바로 만들 수 있는 술안주',fav:PARTY.id?'우리 파티 즐겨찾기 · 바로 만들 수 있어요':'즐겨찾기 · 바로 만들 수 있어요'}[st.mode];
  $('#h2t').textContent=fm?'즐겨찾기 · 재료가 더 필요해요':'조금만 더하면 업그레이드';
  $('#h2s').textContent=fm?'장보기 전에 확인해 보세요. 없는 재료가 적은 순서예요.':'필수 재료 1~2가지만 추가하면 되는 메뉴예요. 유통기한 임박 재료를 쓰는 메뉴가 먼저 나와요.';
  $('#favn').textContent=FAV.size?String(FAV.size):'';
  $('#h1s').textContent=ready.length?`냉장고 재료 ${st.ing.size}개와 기본 양념만으로 완성되는 메뉴 ${ready.length}가지. ${URG.size?'임박 재료를 쓰는 메뉴부터, ':''}같은 메뉴는 하나만, 종류를 섞어서 보여드려요.`:'';
  $('#rdmore').hidden=ready.length<=rdN;
  $('#ready').innerHTML=ready.length?ready.slice(0,rdN).map((e,i)=>card(e,'ready',i===0)).join(''):
    `<div class="empty">${fm?(FAV.size?'즐겨찾기한 메뉴 중 지금 재료로 바로 되는 건 없어요. 아래에서 필요한 재료를 확인해 보세요.':'아직 즐겨찾기한 메뉴가 없어요. 메뉴 카드 오른쪽 위 ☆를 누르면 여기에 모여요.'):st.ing.size?'지금 조건으로 바로 되는 메뉴가 없어요. <b>계란</b>이나 <b>밥</b>만 있어도 볶음밥·스크램블·계란찜 같은 기본 베이스가 열려요. 시간이나 도구 필터를 넓혀 보는 것도 방법이에요.':'냉장고가 비어 있어요. 위 칸에 재료를 넣어 주세요. 가진 재료를 쉼표로 한 번에 넣거나 📷 사진으로 넣을 수 있어요.'}</div>`;
  $('#up').innerHTML=up.length?up.map(e=>card(e,'up',false)).join(''):(fm?'<div class="empty">해당하는 즐겨찾기 메뉴가 없어요.</div>':'<div class="empty">추가 재료 1~2가지로 열리는 메뉴가 아직 없어요.</div>');
  lastRec=[...ready,...up];
  renderPlan();
  renderSearch();
  const shown=[...ready,...up];
  let cur=shown.find(e=>e.r.id===st.sel);
  if(!cur){const r=ALL().find(x=>x.id===st.sel);cur=r?ev(r):shown[0];st.sel=cur?.r.id||null}
  renderDetail(cur);
  $('#mycnt').textContent=note||(MY.length?`내 레시피 ${MY.length}개가 함께 추천돼요.`:'자주 해 먹는 메뉴를 추가하면 함께 추천해 드려요.');
  note='';
  $('#cnt').textContent=`${st.ing.size}개`;
  save();
}
function renderDetail(e){
  const d=$('#detail');
  if(!e){d.innerHTML='<div class="db"><p class="small">메뉴 카드를 누르면 상세 레시피가 여기에 떠요.</p></div>';return}
  const r=e.r;
  const need=e.reqMiss.length?`<div class="box"><b>먼저 준비할 재료</b>${esc(e.reqMiss.map(nm).join(', '))}${subTxt(e.reqMiss)?`<br><span class="small">대체: ${esc(subTxt(e.reqMiss))}</span>`:''}</div>`:'';
  const hidden=r.mine&&!(timeOk(r)&&toolOk(r)&&st.diff.has(r.diff)&&modeOk(r))?'<div class="box"><b>참고</b>지금 필터(시간·도구·난이도·모드) 조건에는 맞지 않아 추천 목록에는 안 보이는 메뉴예요.</div>':'';
  d.innerHTML=`<div class="dh">${typeof rphotoHTML==='function'?rphotoHTML(r,'detail'):''}<div class="meta" style="margin-bottom:6px">${r.mine?'<span class="pill my">내 레시피</span>':''}${r.ig?`<span class="pill ig">${typeof socKind==='function'?socKind(r):/youtu/i.test(r.src||'')?'유튜브':'인스타'}</span>`:''}${r.hall?'<span class="pill hall">명예의 전당</span>':''}<span class="pill">${r.time}분</span><span class="pill">난이도 ${r.diff}</span><span class="pill">${toolTxt(r)}</span></div><h2>${esc(r.name)}</h2>${r.point?`<p style="margin:4px 0 0">${esc(r.point)}</p>`:''}<button type="button" class="favbig" data-fav="${esc(r.id)}" aria-pressed="${FAV.has(r.id)}">${starSvg(FAV.has(r.id))}<span>${FAV.has(r.id)?'즐겨찾기됨':'즐겨찾기'}</span></button><button type="button" class="planbtn" data-planopen="1">📅 식단에 넣기</button>${planPick?`<div class="pick7 meals">${MEALS.map(([m,n])=>`<button type="button" data-planmeal="${m}" aria-pressed="${planMealSel===m}">${n}</button>`).join('')}</div><div class="pick7">${days7().map((d,i)=>`<button type="button" data-planday="${ymd(d)}">${i===0?'오늘':i===1?'내일':WD[d.getDay()]} ${d.getMonth()+1}.${d.getDate()}</button>`).join('')}</div>`:''}</div>
  <div class="db"><div><h3 class="t-title" style="margin-bottom:8px">조리 순서</h3>${r.src&&!r.steps.length?`<a class="srcbtn" href="${esc(r.src)}" target="_blank" rel="noopener"><span>만개의레시피에서 조리 순서 보기</span><span aria-hidden="true">↗</span></a><p class="srcnote">만개의레시피${r.hall?' 명예의 전당':''} 레시피예요. 조리 순서와 사진의 저작권은 원문 작성자에게 있어요.${r.rev?` 후기 ${r.rev.toLocaleString()}개.`:''}</p>`:''}<ol class="steps">${r.steps.map(s=>`<li><span>${esc(s)}</span></li>`).join('')}</ol>${r.ig?`<button type="button" class="btn2 ig-keep" data-igkeep="${esc(r.igp)}">내 레시피로 저장</button>`:''}${(r.mine||r.ig)&&r.src?`<a class="srcbtn ig-src" href="${esc(r.src)}" target="_blank" rel="noopener"><span>${r.from?esc(typeof igWho==='function'?igWho(r.from):'@'+r.from)+' ':''}원문 게시물 보기</span><span aria-hidden="true">↗</span></a>`:''}
    ${r.mine?`<div class="btns" style="justify-content:flex-start;margin-top:16px"><button class="btn2" data-act="edit" data-id="${esc(r.id)}">수정</button><button class="btn2 del" data-act="del" data-id="${esc(r.id)}">삭제</button></div>`:''}</div>
  <div style="display:grid;gap:10px;align-content:start">
    ${hidden}
    ${r.tip?`<div class="box tipbox"><b>실패 줄이는 팁</b>${esc(r.tip)}</div>`:''}
    ${need}
    <div class="box"><b>재료</b>필수: ${esc(r.req.map(nm).join(', '))}<br>선택: ${esc(r.opt.map(nm).join(', ')||'없음')}<br><span class="small">기본 양념(소금·설탕·간장·식용유·후추) 사용</span></div>
    ${r.keep?`<div class="box"><b>밀프랩 보관</b>${esc(r.keep)}<br><span class="small">완전히 식힌 뒤 1회분씩 밀폐용기에 소분하세요.</span></div>`:''}
    ${r.pair?`<div class="box"><b>어울리는 술</b>${esc(r.pair)}</div>`:''}
  </div></div>`;
}

// ---- 레시피 추가/수정 폼 ----
let editId=null,lastFocus=null,formSrc=null;
let cookPick=false;
$('#f-tools').innerHTML=Object.entries(TOOLS).map(([k,v])=>`<label class="tool"><input type="checkbox" value="${k}">${v}</label>`).join('');
$('#f-tags').innerHTML=Object.entries(TAGS).map(([k,v])=>`<label class="tool"><input type="checkbox" value="${k}">${v}</label>`).join('');
const parseIng=s=>s.split(/[,，、\n]/).map(t=>t.replace(/\|/g,'').split('/').map(x=>x.trim()).filter(Boolean).join('|')).filter(Boolean);
const setChecks=(sel,vals)=>document.querySelectorAll(sel+' input').forEach(i=>i.checked=vals.includes(i.value));
function openForm(r){
  editId=r?r.id:null;formSrc=null;lastFocus=document.activeElement;
  $('#mt').textContent=r?'내 레시피 수정':'내 레시피 추가';
  $('#f-name').value=r?r.name:'';$('#f-time').value=r?r.time:15;$('#f-diff').value=r?r.diff:'하';
  setChecks('#f-tools',r?r.tools:['pan']);setChecks('#f-tags',r?r.tags:(st.mode==='prep'||st.mode==='side'?['meal']:st.mode==='all'||st.mode==='fav'?[]:[st.mode]));
  $('#f-req').value=r?r.req.map(g=>g.split('|').join('/')).join(', '):'';
  $('#f-opt').value=r?r.opt.map(g=>g.split('|').join('/')).join(', '):'';
  $('#f-point').value=r?r.point:'';$('#f-steps').value=r?r.steps.join('\n'):'';$('#f-tip').value=r?r.tip:'';
  $('#f-keep').value=r?r.keep:'';$('#f-pair').value=r?r.pair:'';$('#f-err').textContent='';
  $('#i-url').value='';$('#i-paste').value='';imsg('');keyState();$('#i-keybox').open=false;$('#i-freebox').open=false;$('#i-manual').open=false;
  $('#ov').classList.add('on');document.body.style.overflow='hidden';(r?$('#f-name'):$('#i-url')).focus();
}
function closeForm(){$('#ov').classList.remove('on');document.body.style.overflow='';lastFocus&&lastFocus.focus&&lastFocus.focus()}
$('#addBtn').onclick=()=>openForm(null);
$('#f-cancel').onclick=closeForm;
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeForm()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#ov').classList.contains('on'))closeForm()});
$('#form').addEventListener('submit',e=>{
  e.preventDefault();
  const raw={id:editId||'my-'+Date.now().toString(36),name:$('#f-name').value,time:$('#f-time').value,diff:$('#f-diff').value,
    tools:[...document.querySelectorAll('#f-tools input:checked')].map(i=>i.value),tags:[...document.querySelectorAll('#f-tags input:checked')].map(i=>i.value),
    req:parseIng($('#f-req').value),opt:parseIng($('#f-opt').value),point:$('#f-point').value,steps:$('#f-steps').value.split('\n'),
    tip:$('#f-tip').value,keep:$('#f-keep').value,pair:$('#f-pair').value};
  {const o=formSrc||MY.find(x=>x.id===editId)||{};if(o.src)raw.src=o.src;if(o.from)raw.from=o.from;if(o.img)raw.img=o.img}
  const miss=[!str(raw.name,40)&&'메뉴 이름',!raw.req.length&&'필수 재료',!raw.steps.some(s=>s.trim())&&'조리 순서'].filter(Boolean);
  if(miss.length){$('#f-err').textContent=`${miss.join(', ')}을(를) 입력해 주세요.`;return}
  const r=norm(raw,0);
  const i=MY.findIndex(x=>x.id===r.id);
  i>=0?MY[i]=r:MY.unshift(r);
  saveMy();ALLING=null;st.sel=r.id;closeForm();
  note=`'${r.name}' 레시피를 ${i>=0?'수정':'저장'}했어요.`;
  renderCats();render();
  $('#detail').scrollIntoView({block:'start'});
});
let delArm=null;
$('#detail').addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const r=MY.find(x=>x.id===b.dataset.id);if(!r)return;
  if(b.dataset.act==='edit')return openForm(r);
  if(delArm!==r.id){delArm=r.id;b.textContent='한 번 더 누르면 삭제';setTimeout(()=>{if(delArm===r.id){delArm=null;b.isConnected&&(b.textContent='삭제')}},4000);return}
  delArm=null;MY=MY.filter(x=>x.id!==r.id);saveMy();ALLING=null;st.sel=null;note=`'${r.name}' 레시피를 삭제했어요.`;renderCats();render();
});


// ---- 주소로 레시피 가져오기 (Claude) ----
const KEY='fridge-chef-key';
const getKey=()=>{try{return localStorage.getItem(KEY)||''}catch(e){return ''}};
const imsg=(t,c)=>{const m=$('#i-msg');m.className='msg'+(c?' '+c:'');m.innerHTML=t};
const keyState=()=>{$('#i-key').value='';$('#i-key').placeholder=getKey()?'저장됨 (바꾸려면 새 키 입력)':'sk-ant-...';$('#i-keydel').hidden=!getKey()};
const validUrl=u=>{try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.href:''}catch(e){return ''}};
function buildPrompt(url,forApp){
  return `다음 주소의 요리 레시피 페이지를 읽고, 내 요리 앱에 넣을 수 있게 정리해 줘.
주소: ${url}

아래 형식의 JSON 하나로만 답해${forApp?'. 다른 설명 없이 코드 블록 하나로만 줘':''}.
{"name":"메뉴 이름(짧게)","time":조리시간(분, 숫자),"diff":"하|중|상","tools":["pan","pot","micro","air" 중 필요한 것],"req":["필수 재료"],"opt":["있으면 좋은 재료"],"tags":["meal","drink","quick" 중 해당하는 것],"point":"한 줄 포인트(30자 이내)","steps":["조리 순서 한 단계씩(분량 포함, 짧고 명확하게)"],"tip":"실패 줄이는 팁 한 문장","keep":"보관 기간(예: 냉장 3일, 없으면 빈칸)","pair":"어울리는 술(없으면 빈칸)"}

규칙:
- 재료 이름에는 분량을 빼고, 분량은 조리 순서에 넣어.
- 소금·설탕·간장·식용유·후추는 기본 양념이라 재료 목록에서 빼.
- 재료 이름은 가능하면 이 목록의 표기를 그대로 써: ${[...KNOWN].join(', ')}
- 둘 중 하나면 되는 재료는 "돼지고기|스팸"처럼 | 로 묶어.
- tools: pan=프라이팬, pot=냄비, micro=전자레인지, air=에어프라이어. 불이 필요 없으면 빈 배열.
- tags: meal=밀프랩·반찬, drink=술안주, quick=15분 이내 간편식.
- 조리 순서는 최대 10단계로 줄여서 정리해.
- 페이지를 읽을 수 없거나 레시피가 아니면 {"error":"이유"} 만 답해.`;
}
function parseOut(t){
  const a=t.indexOf('{'),b=t.lastIndexOf('}');
  if(a<0||b<=a)throw new Error('형식');
  return JSON.parse(t.slice(a,b+1));
}
function fillForm(o){
  if(o&&o.error)throw new Error('ERR:'+o.error);
  const r=norm({...o,id:editId||undefined,steps:Array.isArray(o.steps)?o.steps:[]},0);
  if(!r)throw new Error('형식');
  $('#f-name').value=r.name;$('#f-time').value=r.time;$('#f-diff').value=r.diff;
  setChecks('#f-tools',r.tools);setChecks('#f-tags',r.tags);
  $('#f-req').value=r.req.map(g=>g.split('|').join('/')).join(', ');
  $('#f-opt').value=r.opt.map(g=>g.split('|').join('/')).join(', ');
  $('#f-point').value=r.point;$('#f-steps').value=r.steps.join('\n');$('#f-tip').value=r.tip;
  $('#f-keep').value=r.keep;$('#f-pair').value=r.pair;$('#f-err').textContent='';
  return r;
}
async function callClaude(url){
  const key=getKey();
  const messages=[{role:'user',content:buildPrompt(url,false)}];
  for(let turn=0;turn<4;turn++){
    const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',
      headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:'claude-haiku-5-5',max_tokens:4000,messages,
        tools:[{type:'web_fetch_20250910',name:'web_fetch',max_uses:3,max_content_tokens:30000}]})});
    const data=await res.json().catch(()=>({}));
    if(!res.ok){
      const m=(data.error&&data.error.message)||'';
      if(res.status===401)throw new Error('ERR:API 키가 올바르지 않아요. 키를 다시 확인해 주세요.');
      if(res.status===429)throw new Error('ERR:요청이 많아요. 잠시 뒤 다시 시도해 주세요.');
      if(/credit|balance/i.test(m))throw new Error('ERR:API 크레딧이 부족해요. console.anthropic.com 에서 충전해 주세요.');
      throw new Error('ERR:Claude 연결 오류 ('+res.status+') '+m.slice(0,120));
    }
    if(data.stop_reason==='pause_turn'){messages.push({role:'assistant',content:data.content});continue}
    const text=(data.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n');
    return parseOut(text);
  }
  throw new Error('ERR:시간이 너무 오래 걸렸어요. 다시 시도해 주세요.');
}
const errText=e=>String(e&&e.message||'').startsWith('ERR:')?String(e.message).slice(4):'결과를 읽지 못했어요. 다시 시도하거나 다른 주소로 해 보세요.';
$('#i-go').onclick=async()=>{
  const url=validUrl($('#i-url').value.trim());
  if(!url){imsg('http로 시작하는 레시피 주소를 넣어 주세요.','bad');return}
  if(!getKey()){imsg('API 키가 아직 없어요. 아래에서 키를 저장하거나, <b>키 없이 무료로</b> 방법을 써 주세요.','bad');$('#i-keybox').open=true;return}
  const b=$('#i-go');b.disabled=true;imsg('<span class="spin"></span>Claude가 레시피를 읽는 중… (10~30초)');
  try{const r=fillForm(await callClaude(url));imsg(`'${esc(r.name)}' 내용을 채웠어요. 확인하고 아래 <b>저장</b>을 누르세요.`,'ok')}
  catch(e){imsg(esc(e instanceof TypeError?'인터넷 연결을 확인해 주세요.':errText(e)),'bad')}
  finally{b.disabled=false}
};
$('#i-keysave').onclick=()=>{
  const k=$('#i-key').value.trim();
  if(!/^sk-ant-[\w-]{10,}$/.test(k)){imsg('키 형식이 달라요. sk-ant- 로 시작하는 키를 넣어 주세요.','bad');return}
  try{localStorage.setItem(KEY,k)}catch(e){}
  keyState();$('#i-keybox').open=false;imsg('키를 저장했어요. 이제 주소를 넣고 가져오기를 누르세요.','ok');
};
$('#i-keydel').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}keyState();imsg('저장된 키를 지웠어요.')};
$('#i-open').addEventListener('click',e=>{
  const url=validUrl($('#i-url').value.trim());
  if(!url){e.preventDefault();imsg('먼저 위 칸에 레시피 주소를 넣어 주세요.','bad');return}
  const p=buildPrompt(url,true);
  e.currentTarget.href='https://claude.ai/new?q='+encodeURIComponent(p);
  const ta=$('#i-paste');const keep=ta.value;ta.value=p;ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}ta.value=keep;
  if(!ok){try{navigator.clipboard.writeText(p)}catch(x){}}
  imsg('Claude가 열려요. 요청 문장이 비어 있으면 붙여넣기 하세요(이미 복사됨). 답변의 코드를 <b>복사</b>한 뒤 돌아와서 ③ 버튼을 누르세요.');
});

async function readClip(){
  try{if(window.FridgeBridge&&FridgeBridge.readClipboard){const t=FridgeBridge.readClipboard();if(t)return t}}catch(e){}
  if(navigator.clipboard&&navigator.clipboard.readText)return await navigator.clipboard.readText();
  throw new Error('NOCLIP');
}
$('#i-clip').onclick=async()=>{
  let t='';
  try{t=await readClip()}catch(e){
    $('#i-manual').open=true;imsg('복사한 내용을 자동으로 읽지 못했어요. 아래 칸에 길게 눌러 붙여넣고 채우기를 눌러 주세요.','bad');$('#i-paste').focus();return}
  if(!t||t.indexOf('{')<0){imsg('복사된 내용에 레시피 코드가 없어요. Claude 답변의 코드 블록에서 <b>복사</b>를 누른 뒤 다시 눌러 주세요.','bad');return}
  try{const r=fillForm(parseOut(t));imsg(`'${esc(r.name)}' 내용을 채웠어요. 확인하고 아래 <b>저장</b>을 누르세요.`,'ok');$('#f-name').scrollIntoView({block:'center'})}
  catch(e){imsg(esc(errText(e)),'bad')}
};
$('#i-fill').onclick=()=>{
  try{const r=fillForm(parseOut($('#i-paste').value));$('#i-paste').value='';imsg(`'${esc(r.name)}' 내용을 채웠어요. 확인하고 아래 <b>저장</b>을 누르세요.`,'ok')}
  catch(e){imsg(esc(errText(e)),'bad')}
};

// ---- 사진으로 재료·유통기한 넣기 ----
let phItems=[];
const phBox=()=>$('#photo');
function photoPrompt(forApp){
  return `이 사진은 냉장고 속이나 식재료(포장 포함) 사진이야. 보이는 식재료를 찾아서 JSON 하나로만 답해${forApp?'. 다른 설명 없이 코드 블록 하나로만 줘':''}.
오늘 날짜: ${ymd(today())}
{"items":[{"name":"재료 이름(짧게, 예: 두부)","exp":"YYYY-MM-DD 또는 null"}]}
규칙:
- 포장에 유통기한·소비기한 날짜가 보이면 exp에 넣어. 연도가 없으면 오늘 이후 가장 가까운 날짜로. 날짜가 안 보이면 null로 두고 추측하지 마.
- 제조일자는 유통기한이 아니야. 헷갈리면 null.
- 재료 이름은 가능하면 이 표기를 그대로 써: ${CATS.flatMap(c=>c[1]).join(', ')}
- 소금·설탕·간장·식용유·후추와 음식이 아닌 물건은 빼. 최대 20개.
- 식재료가 안 보이면 {"items":[]}`;
}
function shrink(file){return new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=()=>no(new Error('read'));fr.onload=()=>{const im=new Image();im.onerror=()=>no(new Error('img'));im.onload=()=>{const M=1568,k=Math.min(1,M/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.85))};im.src=fr.result};fr.readAsDataURL(file)})}
function phRender(thumb,msg,cls){
  const b=phBox();b.hidden=false;
  const list=phItems.length?`<div class="ph-list">${phItems.map((it,i)=>`<div class="ph-row"><input type="checkbox" data-pi="${i}" ${it.on?'checked':''} aria-label="${esc(it.name)} 넣기"><input type="text" data-pn="${i}" value="${esc(it.name)}" maxlength="20" aria-label="재료 이름"><input type="date" data-pd="${i}" value="${esc(it.exp||'')}" aria-label="유통기한"></div>`).join('')}</div>
    <div class="row"><button type="button" class="go" id="phAdd" style="border:1px solid var(--ink)">냉장고에 넣기</button><button type="button" class="btn2" id="phCancel">취소</button></div>`:'';
  b.innerHTML=`<div class="ph-top">${thumb?`<img src="${thumb}" alt="">`:''}<p class="ph-msg ${cls||''}">${msg}</p></div>${list}
    ${phItems.length?'':`<div class="ph-free">API 키가 없으면 무료로: <a href="https://claude.ai/new" target="_blank" rel="noopener" id="phOpen">Claude 앱 열기 ↗</a>에서 같은 사진을 올리고 답을 복사한 뒤 <button type="button" class="ghost" id="phClip" style="min-height:32px">복사한 결과로 채우기</button><div class="row" style="margin-top:8px"><button type="button" class="btn2" id="phCancel">닫기</button></div></div>`}`;
}
function phFromJson(o){
  const arr=(o&&Array.isArray(o.items))?o.items:[];
  phItems=arr.slice(0,20).map(x=>({name:resolveIng(String(x&&x.name||'').replace(/\s+/g,'').slice(0,20)),exp:/^\d{4}-\d{2}-\d{2}$/.test(x&&x.exp)?x.exp:'',on:true})).filter(x=>x.name&&!BASIC.includes(x.name));
  const nExp=phItems.filter(x=>x.exp).length;
  return phItems.length?`재료 ${phItems.length}개${nExp?`, 유통기한 ${nExp}개`:''}를 찾았어요. 확인하고 고친 뒤 넣어 주세요.`:'사진에서 식재료를 찾지 못했어요. 더 가까이, 밝게 찍어 보세요.';
}
let phThumb='';
$('#camIn').addEventListener('change',async e=>{
  const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  phItems=[];
  try{phThumb=await shrink(f)}catch(x){phRender('','사진을 열지 못했어요. 다른 사진으로 해 보세요.','bad');return}
  if(!getKey()){phRender(phThumb,'사진 인식에는 Claude가 필요해요. <b>+ 내 레시피 추가</b> 화면의 API 키 설정에 키를 넣거나, 아래 무료 방법을 써 주세요.');return}
  phRender(phThumb,'<span class="spin"></span>Claude가 사진을 읽는 중… (5~20초)');
  try{
    const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',
      headers:{'content-type':'application/json','x-api-key':getKey(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:'claude-haiku-5-5',max_tokens:1500,messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:phThumb.split(',')[1]}},{type:'text',text:photoPrompt(false)}]}]})});
    const data=await res.json().catch(()=>({}));
    if(!res.ok){const m=(data.error&&data.error.message)||'';throw new Error('ERR:'+(res.status===401?'API 키가 올바르지 않아요.':/credit|balance/i.test(m)?'API 크레딧이 부족해요.':'Claude 연결 오류 ('+res.status+')'))}
    const text=(data.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n');
    const msg=phFromJson(parseOut(text));phRender(phThumb,msg,phItems.length?'':'bad');
  }catch(x){phItems=[];phRender(phThumb,esc(x instanceof TypeError?'인터넷 연결을 확인해 주세요.':errText(x)),'bad')}
});
phBox().addEventListener('click',async e=>{
  const t=e.target;
  if(t.id==='phCancel'){phItems=[];phBox().hidden=true;phBox().innerHTML='';return}
  if(t.id==='phOpen'){const p=photoPrompt(true);t.href='https://claude.ai/new?q='+encodeURIComponent(p);try{navigator.clipboard.writeText(p)}catch(x){}return}
  if(t.id==='phClip'){let txt='';try{txt=await readClip()}catch(x){}
    try{const msg=phFromJson(parseOut(txt));phRender(phThumb,msg,phItems.length?'':'bad')}catch(x){phRender(phThumb,'복사된 내용에서 결과를 찾지 못했어요. Claude 답변의 코드 블록에서 복사를 누른 뒤 다시 눌러 주세요.','bad')}return}
  if(t.id==='phAdd'){
    const sel=phItems.filter(x=>x.on&&x.name);
    if(!sel.length){phRender(phThumb,'넣을 재료를 하나 이상 체크해 주세요.','bad');return}
    const a=addIngs(sel.map(x=>x.name));sel.forEach(x=>{if(x.exp)st.exp[x.name]=x.exp});
    $('#putmsg').textContent=`사진에서 ${sel.length}개를 넣었어요${sel.some(x=>x.exp)?' (유통기한 포함)':''}.`;
    phItems=[];phBox().hidden=true;phBox().innerHTML='';renderCats();render();return}
});
phBox().addEventListener('change',e=>{const t=e.target;
  if(t.dataset.pi!==undefined)phItems[+t.dataset.pi].on=t.checked;
  if(t.dataset.pd!==undefined)phItems[+t.dataset.pd].exp=/^\d{4}-\d{2}-\d{2}$/.test(t.value)?t.value:'';});
phBox().addEventListener('input',e=>{const t=e.target;if(t.dataset.pn!==undefined)phItems[+t.dataset.pn].name=t.value.trim().slice(0,20)});


// ---- 내 캐릭터 ----
if(!window.AVATAR)window.AVATAR={ITEMS:[],SLOTS:[],SKIN:[],EYEC:[],DEFAULT:{},OPTIONAL:{},count:0,clean:o=>({...(o||{})}),svg:()=>'',random:()=>({})};
let MYAVA=null;try{MYAVA=AVATAR.clean(JSON.parse(localStorage.getItem('fridge-chef-avatar')||'null'))}catch(e){MYAVA=AVATAR.clean(null)}
const saveAva=()=>{partyDirty();try{localStorage.setItem('fridge-chef-avatar',JSON.stringify(MYAVA))}catch(e){}};
// ---- 함께 쓰기(파티): Firebase로 냉장고·식단 실시간 공유 ----
const PCFG=window.FIREBASE_CONFIG;
const APP_URL=window.APP_URL||'';
let PARTY={id:null,name:'',members:0,names:{},favs:{},avatars:{}};
try{const o=JSON.parse(localStorage.getItem('fridge-chef-party')||'null');if(o&&/^[A-Za-z0-9]{16,40}$/.test(o.id))PARTY={...PARTY,id:o.id,name:String(o.name||'').slice(0,30)}}catch(e){}
function favBy(id){if(!PARTY.id||!PARTY.favs)return [];const me=BE&&BE.uid;const out=[];for(const [u,list] of Object.entries(PARTY.favs)){if(u===me||!PARTY.names[u]||!Array.isArray(list))continue;if(list.includes(id))out.push(String(PARTY.names[u]).slice(0,8))}return out}
const saveParty=()=>{try{localStorage.setItem('fridge-chef-party',JSON.stringify(PARTY.id?{id:PARTY.id,name:PARTY.name}:null))}catch(e){}};
let NICK='';try{NICK=localStorage.getItem('fridge-chef-nick')||''}catch(e){}
let BE=null,R0=null,unsub=null,applying=false,pushT=null,partyUI='',joinPid='',leaveArm=false;
const newId=()=>{const c='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';const a=new Uint32Array(22);crypto.getRandomValues(a);return [...a].map(x=>c[x%c.length]).join('')};
const pidFrom=t=>{let s=String(t||'');try{s=decodeURIComponent(s.replace(/%(?![0-9A-Fa-f]{2})/g,'%25'))}catch(e){}s=s.replace(/[\u200b-\u200d\ufeff]/g,'');const m=s.match(/[?&#]party=([A-Za-z0-9]{16,40})/)||s.trim().match(/^([A-Za-z0-9]{16,40})$/);return m?m[1]:''};
const inviteUrl=()=>APP_URL+(APP_URL.includes('?')?'&':'?')+'party='+PARTY.id;
async function fbBackend(){
  const B='https://www.gstatic.com/firebasejs/13.3.0/';
  const [{initializeApp},A,F]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
  const app=initializeApp(PCFG);const auth=A.getAuth(app);
  /* v109: 아이디로 로그인해 둔 기기는 그 아이디 그대로, 아니면 예전처럼 익명으로 시작해요 */
  const user=await (async()=>{try{if(auth.authStateReady)await auth.authStateReady()}catch(e){}if(auth.currentUser)return auth.currentUser;
    return await new Promise((ok,no)=>{const un=A.onAuthStateChanged(auth,u=>{if(u){un();ok(u)}});A.signInAnonymously(auth).catch(no)})})();
  const db=F.getFirestore(app);const ref=pid=>F.doc(db,'parties',pid);const uid=user.uid;
  return {uid,
    create:(pid,d)=>F.setDoc(ref(pid),{...d,members:[uid],names:{[uid]:NICK},updatedAt:F.serverTimestamp(),updatedBy:uid}),
    join:pid=>F.updateDoc(ref(pid),{members:F.arrayUnion(uid),['names.'+uid]:NICK}),
    // v206 방장(가장 먼저 들어온 사람)이 파티원 내보내기 · 다시 들어올 수 있게 풀기
    kick:(pid,u,nm)=>F.updateDoc(ref(pid),{members:F.arrayRemove(u),['names.'+u]:F.deleteField(),['favs.'+u]:F.deleteField(),['avatars.'+u]:F.deleteField(),['status.'+u]:F.deleteField(),['today.'+u]:F.deleteField(),['bubble.'+u]:F.deleteField(),['wish.'+u]:F.deleteField(),['kicked.'+u]:String(nm||'멤버').slice(0,12),updatedBy:uid}),
    unkick:(pid,u)=>F.updateDoc(ref(pid),{['kicked.'+u]:F.deleteField(),updatedBy:uid}),
    /* v424 파티 안에서 내 이름 바꾸기 */
    setMyName:pid=>F.updateDoc(ref(pid),{['names.'+uid]:String(NICK||'멤버').slice(0,12)}),
    leave:pid=>F.updateDoc(ref(pid),{members:F.arrayRemove(uid),['names.'+uid]:F.deleteField(),['favs.'+uid]:F.deleteField(),['avatars.'+uid]:F.deleteField()}),
    /* v209: 폰에 아직 받아 둔 내용이 없을 때 오는 '빈 임시 결과'(fromCache)는 무시 — 진짜 서버 답을 기다려요(파티가 없어진 걸로 오해해 끊기던 문제) */
    watch:(pid,cb,err)=>F.onSnapshot(ref(pid),{includeMetadataChanges:false},sn=>{if(sn.metadata.hasPendingWrites)return;if(!sn.exists()&&sn.metadata.fromCache)return;window.__PSYNC=Date.now();cb(sn.exists()?sn.data():null)},e=>{window.__PERR=String(e&&(e.code||e.message)||'오류');err&&err(e)}),
    addIng:(pid,a)=>F.updateDoc(ref(pid),{ing:F.arrayUnion(...a),updatedBy:uid}),
    delIng:(pid,a)=>F.updateDoc(ref(pid),{ing:F.arrayRemove(...a),updatedBy:uid}),
    send:(pid,m)=>F.addDoc(F.collection(db,'parties',pid,'msgs'),{uid,name:NICK||'멤버',text:String(m.text||'').slice(0,300),img:m.img||'',ts:F.serverTimestamp()}),
    watchChat:(pid,cb,err)=>F.onSnapshot(F.query(F.collection(db,'parties',pid,'msgs'),F.orderBy('ts','desc'),F.limit(80)),qs=>cb(qs.docs.map(d=>{const v=d.data();return {id:d.id,uid:v.uid,name:v.name,text:v.text,img:v.img,rc:typeof v.rc==='string'?v.rc:'',ts:v.ts&&v.ts.toMillis?v.ts.toMillis():Date.now()}}).reverse()),err),
    addPost:(pid,p)=>F.addDoc(F.collection(db,'parties',pid,'posts'),{uid,name:NICK||'멤버',kind:p.kind==='photo'?'photo':p.kind==='recipe'?'recipe':'note',day:/^\d{4}-\d{2}-\d{2}$/.test(p.day||'')||p.day==='guestbook'||/^rm:[A-Za-z0-9_-]{1,7}$/.test(p.day||'')?p.day:'',text:String(p.text||'').slice(0,200),img:p.img||'',...(p.kind==='recipe'&&typeof p.rc==='string'?{rc:p.rc.slice(0,4000)}:{}),ts:F.serverTimestamp()}),
    delPost:(pid,id)=>F.deleteDoc(F.doc(db,'parties',pid,'posts',id)),
    // 모두의 갤러리: 사람들이 만든 캐릭터·미니룸 배경 (모든 사용자가 볼 수 있어요)
    galWatch:(cb,err)=>F.onSnapshot(F.query(F.collection(db,'gallery'),F.orderBy('ts','desc'),F.limit(150)),qs=>cb(qs.docs.map(d=>{const v=d.data();return {id:d.id,uid:v.uid,nick:v.nick,kind:v.kind,img:v.img,code:v.code||'',likes:Array.isArray(v.likes)?v.likes:[],buys:Array.isArray(v.buys)?v.buys:[],price:Number.isInteger(v.price)?v.price:null,ts:v.ts&&v.ts.toMillis?v.ts.toMillis():Date.now()}})),err),
    galAdd:d=>F.addDoc(F.collection(db,'gallery'),{uid,nick:String(d.nick||'').slice(0,10),kind:['room','furn','wall','floor','pet'].includes(d.kind)?d.kind:'char',img:d.img,code:String(d.code||'').slice(0,12),likes:[],...(Number.isInteger(d.price)?{price:Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,d.price))}:{}),ts:F.serverTimestamp()}),
    galDel:id=>F.deleteDoc(F.doc(db,'gallery',id)),
    /* v331 자유시장 접속자: 시장을 보고 있는 동안만 mkhere/{uid} 에 있어요 (나가면 지워요) */
    /* v358 자유시장 가판대: mkstall/{uid} = {uid,nick,title,isOpen,soc,rcp,ts} (내 것만 써요 · 모두 볼 수 있어요) */
    /* v419 주간 주식왕: 한 주에 한 사람 한 장(문서 = uid_주시작일) */
    stkRankPut:d=>F.setDoc(F.doc(db,'stkrank',uid+'_'+d.wk),{uid,nick:String(d.nick||'익명').slice(0,10),wk:String(d.wk),pct:Math.round((+d.pct||0)*100)/100,pl:Math.round(+d.pl||0),base:Math.max(0,Math.round(+d.base||0)),...(Array.isArray(d.hold)?{hold:d.hold.slice(0,30).map(h=>({s:String(h.s||'').slice(0,20),q:Math.round((+h.q||0)*100)/100,a:Math.round((+h.a||0)*100)/100}))}:{}),ts:F.serverTimestamp()}),
    stkRankList:wk=>F.getDocs(F.query(F.collection(db,'stkrank'),F.where('wk','==',String(wk)),F.limit(300))).then(qs=>qs.docs.map(d=>{const v=d.data();return {uid:String(v.uid||''),nick:String(v.nick||'익명'),pct:+v.pct||0,pl:+v.pl||0,base:+v.base||0,hold:Array.isArray(v.hold)?v.hold:null}})),
    mkStallPut:d=>F.setDoc(F.doc(db,'mkstall',uid),{uid,nick:String(d.nick||'').slice(0,10),title:String(d.title||'').slice(0,12),isOpen:!!d.isOpen,soc:Array.isArray(d.soc)?d.soc.slice(0,12):[],rcp:d.rcp&&typeof d.rcp==='object'?d.rcp:{},...(typeof d.ava==='string'&&d.ava.length<=90000&&/^data:image\//.test(d.ava)?{ava:d.ava}:{}),ts:F.serverTimestamp()}),
    mkStallWatch:(cb,err)=>F.onSnapshot(F.query(F.collection(db,'mkstall'),F.limit(200)),qs=>cb(qs.docs.map(d=>({id:d.id,...d.data()}))),err),
    mkHere:d=>F.setDoc(F.doc(db,'mkhere',uid),{uid,nick:String(d.nick||'').slice(0,10),ava:typeof d.ava==='string'&&d.ava.length<=80000?d.ava:'',ts:F.serverTimestamp()}),
    mkHereBeat:()=>F.setDoc(F.doc(db,'mkhere',uid),{ts:F.serverTimestamp()},{merge:true}),
    mkHereMove:d=>F.setDoc(F.doc(db,'mkhere',uid),{...(Number.isFinite(d.px)?{px:Math.max(0,Math.min(1,Math.round(d.px*1000)/1000))}:{}),...(Number.isInteger(d.pf)&&d.pf>=0&&d.pf<40?{pf:d.pf}:{}),...(typeof d.say==='string'?{say:d.say.slice(0,40),st:Date.now()}:{}),ts:F.serverTimestamp()},{merge:true}),
    mkHereDel:()=>F.deleteDoc(F.doc(db,'mkhere',uid)),
    /* v443 감옥: 파티 재판(parties/{파티}/trials) · 감옥 광장(jailhere/{uid}) */
    trialAdd:(pid,d)=>F.addDoc(F.collection(db,'parties',pid,'trials'),{by:uid,byNick:String(d.byNick||'').slice(0,10),who:String(d.who||''),whoNick:String(d.whoNick||'').slice(0,10),reason:String(d.reason||'').slice(0,30),t:Math.floor(+d.t||Date.now()),end:Math.floor(+d.end),votes:{}}),
    trialVote:(pid,tid,v)=>F.updateDoc(F.doc(db,'parties',pid,'trials',tid),{['votes.'+uid]:v==='g'?'g':'n'}),
    trialDel:(pid,tid)=>F.deleteDoc(F.doc(db,'parties',pid,'trials',tid)),
    trialWatch:(pid,cb,err)=>F.onSnapshot(F.query(F.collection(db,'parties',pid,'trials'),F.orderBy('t','desc'),F.limit(30)),qs=>cb(qs.docs.map(d=>{const v=d.data();return {id:d.id,by:String(v.by||''),byNick:String(v.byNick||''),who:String(v.who||''),whoNick:String(v.whoNick||''),reason:String(v.reason||''),t:+v.t||0,end:+v.end||0,votes:v.votes&&typeof v.votes==='object'?v.votes:{}}})),err),
    jailHere:d=>F.setDoc(F.doc(db,'jailhere',uid),{uid,nick:String(d.nick||'').slice(0,10),ava:typeof d.ava==='string'&&d.ava.length<=80000?d.ava:'',until:Math.floor(+d.until||0),ts:F.serverTimestamp()}),
    jailHereSay:t=>F.setDoc(F.doc(db,'jailhere',uid),{say:String(t||'').slice(0,40),st:Date.now(),ts:F.serverTimestamp()},{merge:true}),
    jailHereBeat:()=>F.setDoc(F.doc(db,'jailhere',uid),{ts:F.serverTimestamp()},{merge:true}),
    jailHereDel:()=>F.deleteDoc(F.doc(db,'jailhere',uid)),
    jailHereWatch:(cb,err)=>F.onSnapshot(F.query(F.collection(db,'jailhere'),F.where('ts','>',new Date(Date.now()-120000)),F.limit(40)),qs=>cb(qs.docs.map(d=>{const v=d.data();return {uid:String(v.uid||d.id),nick:String(v.nick||'').slice(0,10),ava:typeof v.ava==='string'?v.ava:'',until:+v.until||0,say:typeof v.say==='string'?v.say.slice(0,40):'',st:typeof v.st==='number'?v.st:0}})),err),
    mkHereWatch:(cb,err)=>F.onSnapshot(F.query(F.collection(db,'mkhere'),F.where('ts','>',new Date(Date.now()-120000)),F.limit(40)),qs=>cb(qs.docs.map(d=>{const v=d.data();return {uid:String(v.uid||d.id),nick:String(v.nick||'').slice(0,10),ava:typeof v.ava==='string'?v.ava:'',px:typeof v.px==='number'?v.px:null,pf:Number.isInteger(v.pf)&&v.pf>=0&&v.pf<40?v.pf:null,say:typeof v.say==='string'?v.say.slice(0,40):'',st:typeof v.st==='number'?v.st:0,ts:v.ts&&v.ts.toMillis?v.ts.toMillis():Date.now()}})),err),
    galSetPrice:(id,p)=>F.updateDoc(F.doc(db,'gallery',id),{price:Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.round(+p)||0))}),
    /* v175 모든 사용자 공용: 링크별 정리된 레시피(links) · 정리 부탁(asks) */
    linkGet:async lid=>{const d=await F.getDoc(F.doc(db,'links',lid));return d.exists()?d.data():null},
    /* v180: 출처 · 신뢰도 등급(q)을 함께 기록하고, 불완전한(partial) 결과는 공용 보관함에 올리지 않아요 */
    linkSet:(lid,d)=>{const src=['claude','user'].includes(d.src)?d.src:'rule',q=d.q||(src==='claude'?'claude':src==='user'?'user':'rule_verified');if(!['claude','ai','rule_verified','user'].includes(q))return Promise.resolve(false);
      return F.setDoc(F.doc(db,'links',lid),{k:String(d.k||'').slice(0,200),url:String(d.url||'').slice(0,600),rx:String(d.rx||'').slice(0,8000),name:String(d.name||'').slice(0,40),src,q,uid,ts:Date.now()})},
    linkWatch:(lid,cb,err)=>F.onSnapshot(F.doc(db,'links',lid),d=>cb(d.exists()?d.data():null),err),
    askAdd:(lid,d)=>F.setDoc(F.doc(db,'asks',lid),{k:String(d.k||'').slice(0,200),url:String(d.url||'').slice(0,600),cap:String(d.cap||'').slice(0,3000),img:String(d.img||'').slice(0,1500),uid,ts:Date.now(),tries:0}),
    askWatch:(cb,err)=>F.onSnapshot(F.query(F.collection(db,'asks'),F.orderBy('ts','asc'),F.limit(15)),qs=>cb(qs.docs.map(d=>({...d.data(),id:d.id}))),err),
    askFail:(lid,d,e)=>F.setDoc(F.doc(db,'asks',lid),{k:String(d.k||'').slice(0,200),url:String(d.url||'').slice(0,600),cap:String(d.cap||'').slice(0,3000),img:String(d.img||'').slice(0,1500),uid:d.uid||uid,ts:+d.ts||Date.now(),tries:(+d.tries||0)+1,fail:1,err:String(e||'').slice(0,80)}),
    askDel:lid=>F.deleteDoc(F.doc(db,'asks',lid)),
    galLike:(id,on)=>F.updateDoc(F.doc(db,'gallery',id),{likes:on?F.arrayUnion(uid):F.arrayRemove(uid)}),
    galBuy:id=>F.updateDoc(F.doc(db,'gallery',id),{buys:F.arrayUnion(uid)}),
    /* v409 한 사람이 올린 갤러리(최근 150개 밖으로 밀려난 가판대 물건도 보이게) */
    galByUid:u=>F.getDocs(F.query(F.collection(db,'gallery'),F.where('uid','==',String(u)),F.limit(12))).then(qs=>qs.docs.map(d=>{const v=d.data();return {id:d.id,uid:v.uid,nick:v.nick,kind:v.kind,img:v.img,code:v.code||'',likes:Array.isArray(v.likes)?v.likes:[],buys:Array.isArray(v.buys)?v.buys:[],price:Number.isInteger(v.price)?v.price:null,ts:v.ts&&v.ts.toMillis?v.ts.toMillis():0}})),
    galMine:()=>F.getDocs(F.query(F.collection(db,'gallery'),F.where('uid','==',uid))).then(qs=>qs.docs.map(d=>{const v=d.data();return {id:d.id,uid:v.uid,kind:v.kind,buys:Array.isArray(v.buys)?v.buys:[],price:Number.isInteger(v.price)?v.price:null}})),
    /* v275 쪽지함: 선물 · 일촌 신청 (받는 사람만 읽고 지워요) */
    inboxSend:(to,d)=>F.addDoc(F.collection(db,'inbox',to,'msgs'),{from:uid,nick:String(d.nick||'').slice(0,10),code:String(d.code||'').slice(0,16),kind:['gift','ilchon','ilchon_ok','sale','msg'].includes(d.kind)?d.kind:'ilchon',gid:String(d.gid||'').slice(0,40),gk:['room','char','rc'].includes(d.gk)?d.gk:'',...(d.text?{text:String(d.text).slice(0,200)}:{}),...(Number.isInteger(d.amt)?{amt:Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,d.amt))}:{}),ts:F.serverTimestamp()}),
    inboxWatch:(cb,err)=>F.onSnapshot(F.query(F.collection(db,'inbox',uid,'msgs'),F.orderBy('ts','desc'),F.limit(50)),qs=>cb(qs.docs.map(d=>{const v=d.data();return {id:d.id,from:String(v.from||''),nick:String(v.nick||''),code:String(v.code||''),kind:String(v.kind||''),gid:String(v.gid||''),gk:String(v.gk||''),text:String(v.text||''),amt:Number.isInteger(v.amt)?v.amt:0,ts:v.ts&&v.ts.toMillis?v.ts.toMillis():Date.now()}})),err),
    inboxDel:id=>F.deleteDoc(F.doc(db,'inbox',uid,'msgs',id)),
    watchPosts:(pid,cb,err)=>F.onSnapshot(F.query(F.collection(db,'parties',pid,'posts'),F.orderBy('ts','desc'),F.limit(60)),qs=>cb(qs.docs.map(d=>{const v=d.data();return {id:d.id,uid:v.uid,name:v.name,kind:v.kind,day:v.day,text:v.text,img:v.img,...(typeof v.rc==='string'&&v.rc?{rc:v.rc}:{}),ts:v.ts&&v.ts.toMillis?v.ts.toMillis():Date.now()}})),err),
    addComment:(pid,post,text)=>F.addDoc(F.collection(db,'parties',pid,'posts',post,'comments'),{uid,name:NICK||'멤버',text:String(text).slice(0,200),ts:F.serverTimestamp()}),
    watchComments:(pid,post,cb,err)=>F.onSnapshot(F.query(F.collection(db,'parties',pid,'posts',post,'comments'),F.orderBy('ts','asc'),F.limit(100)),qs=>cb(qs.docs.map(d=>{const v=d.data();return {id:d.id,uid:v.uid,name:v.name,text:v.text,ts:v.ts&&v.ts.toMillis?v.ts.toMillis():Date.now()}})),err),
    // 접속코드 파티룸 (rooms/{코드}): 주인만 고치고, 로그인한 누구나 구경 · 방명록(guest) 쓰기
    // 지금 같은 미니홈피에 들어와 있는 사람 (rooms/{코드}/here/{uid}): 위치·점프만 작게 주고받아요
    hereWatch:(code,cb,err)=>F.onSnapshot(F.query(F.collection(db,'rooms',code,'here'),F.orderBy('ts','desc'),F.limit(30)),qs=>cb(qs.docs.map(d=>{const v=d.data();return {uid:d.id,nick:String(v.nick||''),from:typeof v.from==='string'?v.from:'',x:+v.x||50,y:+v.y||20,j:+v.j||0,ts:v.ts&&v.ts.toMillis?v.ts.toMillis():Date.now()}})),err),
    herePut:(code,d)=>F.setDoc(F.doc(db,'rooms',code,'here',uid),{nick:String(d.nick||'').slice(0,10),from:/^[A-Z0-9-]{3,16}$/.test(d.from||'')?d.from:'',x:Math.round((+d.x||50)*10)/10,y:Math.round((+d.y||20)*10)/10,j:Math.max(0,Math.floor(+d.j||0)),ts:F.serverTimestamp()}),
    hereDel:code=>F.deleteDoc(F.doc(db,'rooms',code,'here',uid)),
    // v205 파티 초대 코드 (pcodes/{6자리}): 파티원만 만들고, 로그인한 사람은 코드 하나로만 열어 볼 수 있어요(목록 보기 불가)
    pcodeGet:code=>F.getDoc(F.doc(db,'pcodes',code)).then(x=>x.exists()?x.data():null),
    pcodePut:(code,pid)=>F.setDoc(F.doc(db,'pcodes',code),{pid,owner:uid,exp:Date.now()+14*864e5}),
    roomGet:code=>F.getDoc(F.doc(db,'rooms',code)).then(x=>x.exists()?x.data():null),
    roomPut:(code,d)=>F.setDoc(F.doc(db,'rooms',code),{...d,pub:!!d.pub,owner:uid,updatedAt:F.serverTimestamp()}),
    // 랜덤 미니홈피: 공개(pub:true)한 방만 (이름·닉네임만 가져와요)
    roomList:()=>F.getDocs(F.query(F.collection(db,'rooms'),F.where('pub','==',true),F.limit(100))).then(qs=>qs.docs.map(d=>{const v=d.data();return {code:d.id,name:String(v.name||'').slice(0,20),nick:String(v.nick||'').slice(0,10),owner:String(v.owner||''),ava:typeof v.ava==='string'&&v.ava.length<130000?v.ava:'',rcp:v.rcp&&typeof v.rcp==='object'?v.rcp:{},soc:Array.isArray(v.soc)?v.soc.filter(x=>typeof x==='string').slice(0,40):[]}})),
    watchRoom:(code,cb,err)=>F.onSnapshot(F.doc(db,'rooms',code),x=>cb(x.exists()?x.data():null),err),
    watchGuest:(code,cb,err)=>F.onSnapshot(F.query(F.collection(db,'rooms',code,'guest'),F.orderBy('ts','desc'),F.limit(100)),qs=>cb(qs.docs.map(d=>{const v=d.data();return {id:d.id,uid:v.uid,name:v.name,text:v.text,from:typeof v.from==='string'?v.from:'',ts:v.ts&&v.ts.toMillis?v.ts.toMillis():Date.now()}})),err),
    // from: 남긴 사람의 파티룸 접속코드(이름을 누르면 그 사람 미니홈피로)
    addGuest:(code,name,text,from)=>F.addDoc(F.collection(db,'rooms',code,'guest'),{uid,name:String(name||'익명').slice(0,10),text:String(text).slice(0,60),...(/^[A-Z0-9-]{3,16}$/.test(from||'')?{from}:{}),ts:F.serverTimestamp()}),
    delGuest:(code,id)=>F.deleteDoc(F.doc(db,'rooms',code,'guest',id)),
    // 음식 스티커 보드 (boards/{id}/stk): 로그인한 누구나 보고, 파티원(혼자면 나)만 붙이고 지워요
    stkBoardMake:(bid,pid)=>F.setDoc(F.doc(db,'boards',bid),pid?{pid,owner:uid}:{owner:uid}),
    /* v437 파티 스티커는 파티 문서 아래(parties/{파티}/stk)에 올려요 — 파티원이면 누구나 붙이고 보고 지울 수 있어요.
       (예전 보드(boards)는 처음 만든 사람 기준이라, 파티원 한 명의 스티커가 서버에서 막혀 그 폰에만 보이는 일이 있었어요)
       · 보드에도 같이 올려 둬서(실패해도 괜찮아요) 놀러 온 친구도 볼 수 있어요 · 규칙을 아직 안 올렸으면 예전 보드로 해요 */
    stkWatch:(bid,cb,err)=>{const mapR=qs=>qs.docs.map(d=>{const v=d.data();return {id:d.id,img:String(v.img||''),name:String(v.name||''),day:String(v.day||''),ts:+v.ts||0,uid:String(v.uid||'')}});
      const board=()=>F.onSnapshot(F.query(F.collection(db,'boards',bid,'stk'),F.orderBy('ts','desc'),F.limit(60)),qs=>cb(mapR(qs)),err);
      const pid=(window.STKP_MAP||{})[bid];if(!pid||(window.STKP_BAD||{})[pid])return board();let un=null,alive=true;
      un=F.onSnapshot(F.query(F.collection(db,'parties',pid,'stk'),F.orderBy('ts','desc'),F.limit(60)),qs=>{try{const f='fridge-chef-stkp1:'+pid;if(!localStorage.getItem(f)){localStorage.removeItem('fridge-chef-stksync:'+pid);localStorage.setItem(f,'1')}}catch(e){}cb(mapR(qs))},
        e=>{if(/permission/i.test(String(e&&(e.code||e.message)||''))&&alive){(window.STKP_BAD=window.STKP_BAD||{})[pid]=1;try{un&&un()}catch(x){}un=board()}else err&&err(e)});
      return ()=>{alive=false;try{un&&un()}catch(e){}}},
    stkPut:async(bid,s)=>{const d={img:s.img,name:String(s.name||'').slice(0,20),day:s.day,ts:Math.floor(+s.ts||Date.now()),uid};const pid=(window.STKP_MAP||{})[bid];
      if(pid&&!(window.STKP_BAD||{})[pid]){try{await F.setDoc(F.doc(db,'parties',pid,'stk',s.id),d);F.setDoc(F.doc(db,'boards',bid,'stk',s.id),d).catch(()=>{});return}catch(e){if(!/permission/i.test(String(e&&(e.code||e.message)||'')))throw e;(window.STKP_BAD=window.STKP_BAD||{})[pid]=1}}
      return F.setDoc(F.doc(db,'boards',bid,'stk',s.id),d)},
    stkBoardList:bid=>F.getDocs(F.query(F.collection(db,'boards',bid,'stk'),F.orderBy('ts','desc'),F.limit(60))).then(qs=>qs.docs.map(d=>({id:d.id,name:String(d.data().name||'')}))),
    stkDel:async(bid,id)=>{const pid=(window.STKP_MAP||{})[bid];if(pid&&!(window.STKP_BAD||{})[pid]){await F.deleteDoc(F.doc(db,'parties',pid,'stk',id));F.deleteDoc(F.doc(db,'boards',bid,'stk',id)).catch(()=>{});return}
      return F.deleteDoc(F.doc(db,'boards',bid,'stk',id))},
    // 소셜 팔로우 레시피 함께 보기 (parties/{pid}/soc): 파티원만 보고 올리고 지워요
    socWatch:(pid,cb,err)=>F.onSnapshot(F.collection(db,'parties',pid,'soc'),{includeMetadataChanges:true},qs=>cb(qs.docs.map(d=>({...d.data(),id:d.id})),qs.metadata.fromCache),err),
    socPut:(pid,id,d)=>F.setDoc(F.doc(db,'parties',pid,'soc',id),{...d,uid,by:String(NICK||'멤버').slice(0,12),ts:Date.now()}),
    socDel:(pid,id)=>F.deleteDoc(F.doc(db,'parties',pid,'soc',id)),
    // 소셜 공유(soc)는 '냉장고·식단을 바꿨어요' 알림이 뜨지 않게 updatedBy 없이 고쳐요
    // 파티 문서를 보되, 내가 올린 게 서버에 저장된 순간도 받아요(소셜 공유가 '올라갔는지' 알 수 있게)
    watchSoc:(pid,cb,err)=>F.onSnapshot(ref(pid),{includeMetadataChanges:true},sn=>{if(sn.metadata.hasPendingWrites)return;cb(sn.exists()?sn.data():null,sn.metadata.fromCache)},err),
    // 아이디(폰·컴퓨터 같이 쓰기): 이메일 형식 아이디 + 비밀번호 · 내 데이터는 users/{uid}/data/{키}
    acct:()=>{const u=auth.currentUser;return {uid:u&&u.uid,anon:!u||u.isAnonymous,email:u&&u.email||''}},
    acctCreate:(email,pw)=>A.linkWithCredential(auth.currentUser,A.EmailAuthProvider.credential(email,pw)),
    acctLogin:(email,pw)=>A.signInWithEmailAndPassword(auth,email,pw),
    acctLogout:()=>A.signOut(auth),
    udList:()=>F.getDocs(F.collection(db,'users',auth.currentUser.uid,'data')).then(qs=>qs.docs.map(d=>({id:d.id,...d.data()}))),
    udPut:(id,o)=>F.setDoc(F.doc(db,'users',auth.currentUser.uid,'data',id),o),
    socFields:(pid,pairs)=>{const args=[];for(const [path,val] of pairs){args.push(new F.FieldPath(...path),val===undefined?F.deleteField():val)}return F.updateDoc(ref(pid),...args)},
    setFields:(pid,pairs)=>{const args=[];for(const [path,val] of pairs){args.push(new F.FieldPath(...path),val===undefined?F.deleteField():val)}args.push('updatedBy',uid,'updatedAt',F.serverTimestamp());return F.updateDoc(ref(pid),...args)}};
}
async function backend(){if(BE)return BE;BE=await (window.__PARTY_BACKEND?window.__PARTY_BACKEND():fbBackend());return BE}
const planWin=()=>{const o={},t=ymd(today());Object.keys(PLAN).sort().filter(k=>k>=t).slice(0,45).forEach(k=>{if(PLAN[k]&&PLAN[k].length)o[k]=PLAN[k]});return o};
function applyRemote(d){try{return applyRemote0(d)}catch(e){applying=false;try{renderParty()}catch(x){}}}
function applyRemote0(d){
  if(!d){partyMsg('파티를 찾을 수 없어요. 파티가 없어졌거나 내보내졌어요.');stopParty(true);return}
  applying=true;
  const prevBy=R0&&R0.updatedBy;
  R0={favs:d.favs&&typeof d.favs==='object'?d.favs:{},ing:Array.isArray(d.ing)?d.ing.slice(0,300):[],exp:d.exp&&typeof d.exp==='object'?d.exp:{},added:d.added&&typeof d.added==='object'?d.added:{},qty:d.qty&&typeof d.qty==='object'?d.qty:{},loc:d.loc&&typeof d.loc==='object'?d.loc:{},plan:d.plan&&typeof d.plan==='object'?d.plan:{},updatedBy:d.updatedBy};
  st.ing=new Set(R0.ing.map(x=>String(x).slice(0,20)));st.exp={...R0.exp};st.added={...R0.added};st.qty={...R0.qty};st.loc={...R0.loc};
  const t=ymd(today());PLAN={};for(const [k,v] of Object.entries(R0.plan)){if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&k>=t&&Array.isArray(v))PLAN[k]=v.filter(x=>typeof x==='string').slice(0,6)}
  PARTY.favs=R0.favs;PARTY.avatars=d.avatars&&typeof d.avatars==='object'?d.avatars:{};R0.avatars=PARTY.avatars;PARTY.name=String(d.name||'').slice(0,30);PARTY.names=d.names&&typeof d.names==='object'?d.names:{};PARTY.status=d.status&&typeof d.status==='object'?d.status:{};PARTY.today=d.today&&typeof d.today==='object'?d.today:{};PARTY.intro=String(d.intro||'').slice(0,60);PARTY.room=typeof d.room==='string'?d.room:'';PARTY.rooms=d.rooms&&typeof d.rooms==='object'?d.rooms:{};PARTY.bubble=d.bubble&&typeof d.bubble==='object'?d.bubble:{};PARTY.wish=d.wish&&typeof d.wish==='object'?d.wish:{};PARTY.members=Array.isArray(d.members)?d.members.length:0;PARTY.mem=Array.isArray(d.members)?d.members.slice(0,20):[];PARTY.kicked=d.kicked&&typeof d.kicked==='object'?d.kicked:{};
  if(BE&&d.updatedBy&&d.updatedBy!==BE.uid&&prevBy!==undefined&&$('#putmsg')){const who=PARTY.names[d.updatedBy];$('#putmsg').textContent=`${who?String(who).slice(0,12)+'님이':'다른 멤버가'} 냉장고·식단을 바꿨어요.`}
  try{localStorage.setItem('fridge-chef-plan',JSON.stringify(PLAN))}catch(e){}
  /* v204: 화면 그리기에서 오류가 나도 파티 화면은 꼭 그리고, 공유 저장이 멈추지 않게 */
  try{renderCats()}catch(e){}try{render()}catch(e){}try{renderParty()}catch(e){}
  applying=false;
}
function partyDirty(){if(applying||!PARTY.id||!R0||!BE)return;clearTimeout(pushT);pushT=setTimeout(pushNow,400)}
async function pushNow(){
  if(!PARTY.id||!R0||!BE)return;const pid=PARTY.id;
  try{
    const loc=[...st.ing];const add=loc.filter(x=>!R0.ing.includes(x));const del=R0.ing.filter(x=>!st.ing.has(x));
    const pairs=[];
    for(const [f,obj] of [['exp',st.exp],['added',st.added],['qty',st.qty],['loc',st.loc]]){const ro=R0[f]||{};for(const k of new Set([...Object.keys(ro),...Object.keys(obj)])){if(ro[k]!==obj[k])pairs.push([[f,k],obj[k]])}}
    const pw=planWin(),rp=R0.plan||{};for(const k of new Set([...Object.keys(rp),...Object.keys(pw)])){if(k<ymd(today()))continue;if(JSON.stringify(rp[k]||[])!==JSON.stringify(pw[k]||[]))pairs.push([['plan',k],pw[k]&&pw[k].length?pw[k]:undefined])}
    const myA=AVATAR.clean(MYAVA),rA=(R0.avatars||{})[BE.uid];if(JSON.stringify(myA)!==JSON.stringify(rA||null))pairs.push([['avatars',BE.uid],myA]);
    const myF=[...FAV].slice(0,200),rF=(R0.favs||{})[BE.uid]||[];if(JSON.stringify(myF)!==JSON.stringify(rF))pairs.push([['favs',BE.uid],myF]);
    if(add.length){await BE.addIng(pid,add);R0.ing=[...R0.ing,...add]}
    if(del.length){await BE.delIng(pid,del);R0.ing=R0.ing.filter(x=>!del.includes(x))}
    if(pairs.length){await BE.setFields(pid,pairs);for(const [[f,k],v] of pairs){R0[f]=R0[f]||{};if(v===undefined)delete R0[f][k];else R0[f][k]=v}}
  }catch(e){partyMsg('공유 저장에 실패했어요. 인터넷 연결을 확인해 주세요.')}
}
function startWatch(){if(unsub)unsub();let tries=0;const go=()=>{unsub=BE.watch(PARTY.id,applyRemote,e=>{const c=String(e&&(e.code||e.message)||'');
    if(/permission/.test(c)&&tries<2&&PARTY.id){tries++;/* 막 참여했을 때 권한이 늦게 반영되는 경우: 자기 자신을 다시 멤버로 넣고 다시 연결 · 다시 넣기도 막히면 방장이 내보낸 것 */BE.join(PARTY.id).then(()=>setTimeout(go,1500),x=>{if(/permission/.test(String(x&&(x.code||x.message)||''))){stopParty(false);partyUI='open';partyMsg('방장이 파티에서 내보냈어요. 냉장고는 지금 상태 그대로 내 것으로 남아요.');try{$('#putmsg').textContent='방장이 파티에서 내보냈어요.'}catch(e){}}else setTimeout(go,1500)});return}
    partyMsg('파티에 연결하지 못했어요'+(c?` (${esc(c.slice(0,40))})`:'')+'. 인터넷 연결을 확인하고 앱을 다시 열어 주세요.')})};go()}
function stopParty(keep){if(unsub)unsub();unsub=null;R0=null;PARTY={id:null,name:'',members:0,names:{},favs:{},avatars:{}};saveParty();if(!keep)partyUI='';renderCats();renderParty()}
let pmsg='';const partyMsg=t=>{pmsg=t;renderParty()};
async function ensureNick(){if(!NICK){NICK=($('#pnick')&&$('#pnick').value.trim().slice(0,12))||'멤버'+Math.floor(Math.random()*90+10)}try{localStorage.setItem('fridge-chef-nick',NICK)}catch(e){}}
async function createParty(){
  await ensureNick();partyMsg('<span class="spin"></span>파티를 만드는 중…');
  try{await backend();const pid=newId();
    const pname=(typeof fridgeLocalName==='function'&&fridgeLocalName())||`${NICK}네 냉장고`;
    await BE.create(pid,{name:pname,avatars:{[BE.uid]:AVATAR.clean(MYAVA)},favs:{[BE.uid]:[...FAV].slice(0,200)},ing:[...st.ing],exp:st.exp,added:st.added,qty:st.qty,loc:st.loc,plan:planWin(),v:2});
    PARTY.id=pid;PARTY.name=pname;saveParty();pmsg='파티를 만들었어요. 카카오톡으로 초대해 보세요!';startWatch();
  }catch(e){BE=null;partyMsg(PCFG?'파티를 만들지 못했어요. 인터넷 연결이나 Firebase 설정을 확인해 주세요.':'공유 서버(Firebase)가 아직 연결되지 않았어요.')}
}
async function joinParty(pid,merge){
  await ensureNick();partyMsg('<span class="spin"></span>파티에 참여하는 중…');
  const mine={ing:[...st.ing],exp:{...st.exp},added:{...st.added}};
  try{await backend();await BE.join(pid);PARTY.id=pid;saveParty();joinPid='';
    try{history.replaceState(null,'',location.pathname)}catch(e){}
    /* v204: 첫 내용을 받으면 (합치기 →) 저장 → 계속 보기. 받지 못하거나 오류가 나도 계속 보기는 꼭 시작하고, 이유를 보여 줘요 */
    let done=false,off=null;const fin=()=>{if(done)return;done=true;try{off&&off()}catch(e){}pushNow().catch(()=>{}).then(()=>startWatch());try{renderParty()}catch(e){}};
    off=BE.watch(pid,d=>{if(done)return;try{if(!d)return;applyRemote(d);if(merge&&mine.ing.length){mine.ing.forEach(x=>st.ing.add(x));for(const k of mine.ing){if(mine.exp[k]&&!st.exp[k])st.exp[k]=mine.exp[k];if(mine.added[k]&&!st.added[k])st.added[k]=mine.added[k]}try{renderCats();render()}catch(e){}}}catch(e){}fin()},e=>{fin()});
    setTimeout(()=>{if(!done)fin()},6000);
    pmsg='파티에 참여했어요. 이제 같은 냉장고와 식단을 함께 봐요.';try{renderParty()}catch(e){}
  }catch(e){BE=BE&&BE.uid?BE:null;partyMsg('참여하지 못했어요. 초대 링크가 맞는지 확인해 주세요.')}
}
async function shareInvite(){
  const url=inviteUrl();const text=`냉털 셰프 '${PARTY.name}' 파티에 초대해요! 같이 냉장고랑 식단을 관리해요 👉 ${url}`;
  try{if(window.FridgeBridge&&FridgeBridge.share){FridgeBridge.share(text);return}}catch(e){}
  if(navigator.share){try{await navigator.share({title:'냉털 셰프 파티 초대',text,url});return}catch(e){if(e&&e.name==='AbortError')return}}
  copyInvite();
}
function copyInvite(){const url=inviteUrl();let ok=false;try{const t=document.createElement('textarea');t.value=url;document.body.appendChild(t);t.select();ok=document.execCommand('copy');t.remove()}catch(e){}if(!ok){try{navigator.clipboard.writeText(url);ok=true}catch(e){}}partyMsg(ok?'초대 링크를 복사했어요. 카카오톡 대화방에 붙여넣으세요.':'링크: '+esc(url))}
let pview='';
function viewCard(u,me){const a=AVATAR.clean(u===me?MYAVA:(PARTY.avatars||{})[u]);const nm=esc(String(PARTY.names[u]||'').slice(0,12));
  const list=a.img?'<li><b>직접 만든 픽셀 캐릭터</b></li>':AVATAR.SLOTS.map(([k,lab])=>{const it=a[k]&&AVATAR.BYID.get(a[k]);return it?`<li>${AVATAR.part(a,k,34,lab+' '+it.name)}<b>${esc(it.name)}</b></li>`:''}).join('');
  return `<div class="pview"><div class="pv-ava">${AVATAR.svg(a,170,nm+' 캐릭터')}</div><div><p class="pv-t">${nm}${u===me?' (나)':''}님의 캐릭터</p><ul class="pv-l">${list}</ul>${u===me?'<button type="button" class="ghost" data-pava="1">내 캐릭터 바꾸기</button>':''}<button type="button" class="btn2" data-pview="">접기</button></div></div>`}
function renderParty(){
  const b=$('#party');const btn=$('#partyBtn');btn.classList.toggle('on',!!PARTY.id);btn.textContent=PARTY.id?`👥 ${PARTY.members||''}명 공유 중`:'👥 함께 쓰기';
  if(!partyUI){b.hidden=true;b.innerHTML='';return}
  b.hidden=false;
  const msg=pmsg?`<p class="small" style="margin:0;color:var(--ink)">${pmsg}</p>`:'';
  if(!PCFG){b.innerHTML=`<h3>함께 쓰기</h3><p class="small" style="margin:0">가족·친구를 초대해 냉장고와 일주일 식단을 같이 관리하는 기능이에요. 아직 공유 서버(Firebase)가 연결되지 않았어요. 앱을 만든 분이 설정하면 바로 쓸 수 있어요.</p><div style="display:flex;gap:12px;align-items:end">${AVATAR.svg(MYAVA,62,'내 캐릭터')}<button type="button" class="ghost" data-pava="1">내 캐릭터 바꾸기</button></div><button type="button" class="btn2" data-pclose="1">닫기</button>`;return}
  if(PARTY.id){
    const me=BE&&BE.uid;const names=Object.entries(PARTY.names||{});
    b.innerHTML=`<h3>${esc(PARTY.name||'우리 냉장고')}</h3><div class="mem">${names.map(([u,n])=>`<button type="button" class="mm${u===me?' me':''}${pview===u?' on':''}" data-pview="${esc(u)}" aria-pressed="${pview===u}">${AVATAR.svg(u===me?MYAVA:(PARTY.avatars||{})[u],62,esc(String(n).slice(0,12))+' 캐릭터')}${esc(String(n).slice(0,12))}${u===me?' (나)':''}</button>`).join('')||'<span>연결 중…</span>'}</div>
      ${pview&&PARTY.names[pview]?viewCard(pview,me):''}
      <div class="fldr pname"><input type="text" id="pnick2" maxlength="12" value="${esc(NICK)}" placeholder="내 이름" aria-label="내 이름"><button type="button" class="go" data-pname="1">이름 저장</button></div>
      ${msg}<div class="row"><button type="button" class="go2 kakao" data-pshare="1">카카오톡으로 초대</button><button type="button" class="ghost" data-pcopy="1">링크 복사</button><button type="button" class="ghost" data-pava="1">내 캐릭터 코디</button></div>
      <p class="small" style="margin:0">냉장고 재료·유통기한·일주일 식단을 함께 써요. 서로의 즐겨찾기도 ★ 즐겨찾기에서 볼 수 있어요. 내 레시피는 각자 따로예요.</p>
      <div class="row"><button type="button" class="btn2 del" data-pleave="1">${leaveArm?'한 번 더 누르면 나가요':'파티 나가기'}</button><button type="button" class="btn2" data-pclose="1">닫기</button></div>`;return}
  b.innerHTML=`<h3>${joinPid?'파티 초대를 받았어요':'함께 쓰기'}</h3>
    <div style="display:flex;gap:12px;align-items:end">${AVATAR.svg(MYAVA,62,'내 캐릭터')}<button type="button" class="ghost" data-pava="1">내 캐릭터 코디</button></div>
    <label class="fld">내 이름<input type="text" id="pnick" maxlength="12" value="${esc(NICK)}" placeholder="예: 건우"></label>
    ${joinPid?`<label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="pmerge" checked> 지금 내 냉장고 재료도 파티 냉장고에 합치기</label><div class="row"><button type="button" class="go2" data-pjoin="${esc(joinPid)}">파티 참여하기</button><button type="button" class="btn2" data-pclose="1">나중에</button></div>`
    :`<button type="button" class="go2" data-pcreate="1">새 파티 만들기</button>
      <div class="fldr"><input type="text" id="pcode" placeholder="받은 초대 링크 붙여넣기"><button type="button" class="go" data-pjoincode="1">참여</button></div>
      <p class="small" style="margin:0">파티를 만들면 지금 냉장고와 식단이 공유 냉장고가 돼요. 초대 링크를 받은 사람만 들어올 수 있어요.</p>`}
    ${msg}`;
}
$('#partyBtn').onclick=()=>{partyUI=partyUI?'':'open';pmsg='';leaveArm=false;renderParty();if(partyUI)$('#party').scrollIntoView({block:'nearest'})};
$('#party').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.pava){go('char');return}
  if(t.dataset.pname){const v=($('#pnick2')&&$('#pnick2').value||'').trim().slice(0,12);if(!v){partyMsg('이름을 적어 주세요.');return}const oldN=NICK;NICK=v;try{localStorage.setItem('fridge-chef-nick',NICK)}catch(x){}try{typeof fnameFollowNick==='function'&&fnameFollowNick(oldN)}catch(x){}
    (async()=>{try{await backend();if(PARTY.id){await BE.setMyName(PARTY.id);PARTY.names=PARTY.names||{};if(BE.uid)PARTY.names[BE.uid]=NICK}pmsg='이름을 바꿨어요.';}catch(x){pmsg='이름을 저장하지 못했어요. 인터넷 연결을 확인해 주세요.'}renderParty();try{playSfx('success')}catch(x){}})();return}
  if(t.dataset.pview!==undefined){pview=pview===t.dataset.pview?'':t.dataset.pview;renderParty();return}
  if(t.dataset.pclose){partyUI='';joinPid='';pview='';renderParty();return}
  if(t.dataset.pcreate){createParty();return}
  if(t.dataset.pshare){shareInvite();return}
  if(t.dataset.pcopy){copyInvite();return}
  if(t.dataset.pjoin){joinParty(t.dataset.pjoin,$('#pmerge')?$('#pmerge').checked:true);return}
  if(t.dataset.pjoincode){const pid=pidFrom($('#pcode').value);if(!pid){partyMsg('초대 링크를 확인해 주세요.');return}joinPid=pid;renderParty();return}
  if(t.dataset.pleave){if(!leaveArm){leaveArm=true;renderParty();return}const pid=PARTY.id;leaveArm=false;(async()=>{try{await backend();await BE.leave(pid)}catch(x){}stopParty(false);$('#putmsg').textContent='파티에서 나왔어요. 냉장고는 지금 상태 그대로 내 것으로 남아요.'})();return}
});
$('#party').addEventListener('input',e=>{if(e.target.id==='pnick'){NICK=e.target.value.trim().slice(0,12);try{localStorage.setItem('fridge-chef-nick',NICK)}catch(x){}}});
(async()=>{
  const inv=pidFrom(location.search);
  if(inv&&inv!==PARTY.id){joinPid=inv;partyUI='open';renderParty();return}
  if(PARTY.id&&PCFG){try{await backend();startWatch()}catch(e){pmsg='공유 냉장고에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.'}}
  renderParty();
})();
// ---- 백업 ----
function copyText(t){
  const ta=$('#bk');ta.value=t;
  const msg=ok=>$('#bkmsg').textContent=ok?'백업 코드를 복사했어요. 다른 기기의 이 칸에 붙여넣고 불러오기를 누르세요.':'아래 칸의 코드를 길게 눌러 직접 복사해 주세요.';
  ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}
  if(ok)return msg(true);
  msg(false);
  try{navigator.clipboard.writeText(t).then(()=>msg(true),()=>{})}catch(e){}
}
$('#exp').onclick=()=>{if(!MY.length&&!FAV.size){$('#bkmsg').textContent='아직 추가한 레시피나 즐겨찾기가 없어요.';return}copyText(JSON.stringify({app:'fridge-chef',v:2,recipes:MY,fav:[...FAV]}))};
$('#imp').onclick=()=>{
  let list;
  let favIn=[];try{const o=JSON.parse($('#bk').value.trim());list=(Array.isArray(o)?o:o.recipes||[]).map(norm).filter(Boolean);favIn=(o&&Array.isArray(o.fav)?o.fav:[]).filter(x=>typeof x==='string'&&x.length<60).slice(0,2000)}catch(e){list=null}
  if(favIn.length){favIn.forEach(x=>FAV.add(x));saveFav()}
  if(list&&!list.length&&favIn.length){$('#bkmsg').textContent=`즐겨찾기 ${favIn.length}개를 불러왔어요.`;render();return}
  if(!list||!list.length){$('#bkmsg').textContent='코드를 읽지 못했어요. 백업 코드 전체를 붙여넣었는지 확인해 주세요.';return}
  let n=0;list.forEach(r=>{const i=MY.findIndex(x=>x.id===r.id);if(i>=0)MY[i]=r;else{MY.push(r);n++}});
  saveMy();$('#bkmsg').textContent=`${list.length}개 불러옴 (새 레시피 ${n}개).`;renderCats();render();
};

const onChip=e=>{const t=e.target;if(t.type!=='checkbox')return;if(t.checked){const a=addIngs([t.value]);if(a.length)$('#putmsg').textContent=`${a.join(', ')} 냉장고에 넣었어요.`}else removeIng(t.value);renderCats();render()};
$('#cats').addEventListener('change',onChip);$('#sugg').addEventListener('change',onChip);
function resolveIng(t){const c=canon(t);const all=allIngs();if(all.includes(c))return c;const pre=all.find(x=>x.startsWith(c));return pre||c}
function putNow(){
  const raw=$('#q').value.split(/[,，、\n]+|\s{1,}/).map(x=>x.trim()).filter(Boolean);
  if(!raw.length){$('#putmsg').textContent='넣을 재료를 입력해 주세요. 여러 개는 쉼표나 띄어쓰기로 구분해요.';return}
  const names=[...new Set(raw.map(resolveIng))];
  const a=addIngs(names);
  $('#q').value='';
  $('#putmsg').textContent=a.length?`${a.join(', ')} 냉장고에 넣었어요. 추천이 바로 바뀌었어요.`:'이미 냉장고에 있는 재료예요.';
  renderCats();render();
}
const onQ=()=>{renderCats()};
const onRQ=()=>{srN=12;render()};
['input','keyup','compositionupdate','compositionend','search'].forEach(t=>$('#rq').addEventListener(t,()=>{clearTimeout(window.__rqt);window.__rqt=setTimeout(onRQ,150)}));
$('#rq').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();onRQ();e.target.blur();$('#srch').scrollIntoView({block:'start'})}});
['input','keyup','compositionupdate','compositionend','search'].forEach(t=>$('#q').addEventListener(t,()=>{clearTimeout(window.__qt);window.__qt=setTimeout(onQ,120)}));
$('#q').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;e.preventDefault();setTimeout(putNow,0)});
$('#putBtn').onclick=putNow;
$('#rdmore').onclick=()=>{rdN+=24;render()};
$('#planFill').onclick=()=>{const n=fillPlan();note=n?`빈 날 ${n}일을 추천 메뉴로 채웠어요.`:'채울 빈 날이 없거나 추천할 메뉴가 없어요.';render();$('#planSec').scrollIntoView({block:'nearest'})};
$('#plan').addEventListener('click',e=>{const o=e.target.closest('[data-open]');const x=e.target.closest('[data-unplan]');
  if(x){const [k,id]=x.dataset.unplan.split('|');PLAN[k]=(PLAN[k]||[]).filter(v=>v!==id);if(!PLAN[k].length)delete PLAN[k];savePlan();render();return}
  if(o){st.sel=o.dataset.open;planPick=false;render();$('#detail').scrollIntoView({block:'start'})}});
$('#detail').addEventListener('click',e=>{const a=e.target.closest('[data-planopen]');const b=e.target.closest('[data-planday]');const m=e.target.closest('[data-planmeal]');
  if(m){planMealSel=m.dataset.planmeal;render();return}
  if(a){planPick=!planPick;render();return}
  if(b&&st.sel){const r=findR(st.sel);const res=addPlan(b.dataset.planday,st.sel,planMealSel);const d=new Date(b.dataset.planday+'T00:00:00');
    note=res==='ok'?`${r?r.name:''}을(를) ${d.getMonth()+1}.${d.getDate()} ${mealName(planMealSel)} 식단에 넣었어요.`:res==='dup'?'이미 그날 식단에 있어요.':'하루에 6개까지 넣을 수 있어요.';planPick=false;render()}});
$('#shuf').onclick=()=>{seed=(seed*7+13)%1000003;rdN=24;st.sel=null;render();$('#ready').scrollIntoView({block:'nearest'})};
$('#srmore').onclick=()=>{srN+=12;render()};
$('#sugg').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const a=addIngs([b.dataset.add]);$('#putmsg').textContent=a.length?`${a.join(', ')} 냉장고에 넣었어요.`:'';$('#q').value='';renderCats();render()});
$('#fview').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(!b)return;st.view=b.dataset.view;renderFridge()});
$('#fridge').addEventListener('click',e=>{const b=e.target.closest('[data-it]');if(!b)return;openIt=openIt===b.dataset.it?null:b.dataset.it;renderFridge();if(openIt)$('#ied').scrollIntoView({block:'nearest'})});
$('#ied').addEventListener('click',e=>{const x=openIt;if(!x)return;const b=e.target.closest('button');if(!b)return;
  if(b.dataset.qty){const v=Math.max(1,Math.min(99,(st.qty[x]||1)+ +b.dataset.qty));if(v>1)st.qty[x]=v;else delete st.qty[x]}
  else if(b.dataset.loc){if(b.dataset.loc==='c')delete st.loc[x];else st.loc[x]=b.dataset.loc}
  else if(b.dataset.plus){const d=today();d.setDate(d.getDate()+ +b.dataset.plus);st.exp[x]=ymd(d)}
  else if(b.dataset.clr)delete st.exp[x];
  else if(b.dataset.out){removeIng(x);$('#putmsg').textContent=`${x} 꺼냈어요.`;renderCats()}
  else if(b.dataset.close)openIt=null;
  renderFridge();render()});
$('#ied').addEventListener('change',e=>{if(e.target.id!=='iedDate'||!openIt)return;const v=e.target.value;if(/^\d{4}-\d{2}-\d{2}$/.test(v))st.exp[openIt]=v;else delete st.exp[openIt];renderFridge();render()});
let clrArm=false;
$('#clear').onclick=()=>{const b=$('#clear');if(!clrArm){clrArm=true;b.textContent='한 번 더 누르면 비워요';setTimeout(()=>{clrArm=false;b.textContent='냉장고 비우기'},4000);return}
  clrArm=false;b.textContent='냉장고 비우기';[...st.ing].forEach(removeIng);$('#putmsg').textContent='냉장고를 비웠어요.';renderCats();render()};
$('#time').addEventListener('input',e=>{st.time=+e.target.value;$('#tv').textContent=st.time>=45?'제한 없음':`${st.time}분 이내`;render()});
$('#tools').addEventListener('change',e=>{const k=e.target.dataset.tool;e.target.checked?st.tools.add(k):st.tools.delete(k);render()});
$('#diffs').addEventListener('change',e=>{const k=e.target.dataset.diff;e.target.checked?st.diff.add(k):st.diff.delete(k);render()});
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{st.mode=b.dataset.mode;renderFilters();render()});
const toggleFav=id=>{FAV.has(id)?FAV.delete(id):FAV.add(id);saveFav();note=FAV.has(id)?'즐겨찾기에 담았어요.':'즐겨찾기에서 뺐어요.';render()};
document.querySelector('.res').addEventListener('keydown',e=>{const c=e.target.closest('.card');if(!c||e.target!==c||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();c.click()});
document.querySelector('.res').addEventListener('click',e=>{const f=e.target.closest('[data-fav]');if(f){e.stopPropagation();toggleFav(f.dataset.fav);return}const c=e.target.closest('.card[data-id]');if(!c||e.target.closest('.rtools,button:not(.card),input,select,label'))return;st.sel=c.dataset.id;planPick=false;cookPick=false;render();$('#detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})});


/* ── 식단표: 메뉴를 누르면 그 자리에서 바로 고치기 · 빈 날(또는 날짜)을 누르면 그 자리에서 쓰기 ── */
function planEditHTML(k,old){const m=old?planMeal(old):'d',tx=old?(planIsTxt(old)?planTxt(old):(findR(old)||{}).name||''):'';const rid=old&&!planIsTxt(old)?planRid(old):'';
  return `<form class="pwf" data-pwk="${k}" data-pwold="${esc(old||'')}"><div class="pwm" role="group" aria-label="끼니">${MEALS.map(([v,n])=>`<button type="button" class="chip" data-pwm="${v}" aria-pressed="${v===(m||'d')}">${n}</button>`).join('')}</div>
    <input type="text" maxlength="30" value="${esc(tx)}" placeholder="메뉴 이름 (예: 김치찌개, 외식)" aria-label="메뉴 이름" enterkeyhint="done">
    <div class="pwb"><button type="submit" class="chat-send">저장</button><button type="button" class="btn--text" data-pwx>취소</button>${rid?`<button type="button" class="btn--text" data-open="${esc(rid)}">레시피 보기</button>`:''}</div></form>`}
function planEditClose(){document.querySelectorAll('.pl-scope .pwf').forEach(f=>{const h=f.previousElementSibling;if(h&&h.dataset.pwhid)h.hidden=false;f.remove()})}
document.addEventListener('click',e=>{
  const ed=e.target.closest('.pl-scope [data-pedit]'),ad=e.target.closest('.pl-scope [data-padd]');
  if(ed||ad){e.preventDefault();e.stopPropagation();planEditClose();playSfx('tap');
    if(ed){const [k,...rest]=ed.dataset.pedit.split('|'),id=rest.join('|'),pm=ed.closest('.pm');pm.hidden=true;pm.dataset.pwhid='1';pm.insertAdjacentHTML('afterend',planEditHTML(k,id))}
    else{const k=ad.dataset.padd,box=ad.closest('.day').querySelector('.pis'),pe=box.querySelector('.pe');if(pe){pe.hidden=true;pe.dataset.pwhid='1';pe.insertAdjacentHTML('afterend',planEditHTML(k,''))}else box.insertAdjacentHTML('beforeend',planEditHTML(k,''))}
    const i=document.querySelector('.pl-scope .pwf input');if(i){i.focus();i.select()}return}
  const m=e.target.closest('.pl-scope [data-pwm]');if(m){m.parentNode.querySelectorAll('[data-pwm]').forEach(b=>b.setAttribute('aria-pressed',String(b===m)));playSfx('select');return}
  if(e.target.closest('.pl-scope [data-pwx]')){planEditClose();return}},true);
document.addEventListener('submit',e=>{const f=e.target.closest('.pl-scope .pwf');if(!f)return;e.preventDefault();const k=f.dataset.pwk,old=f.dataset.pwold,i=f.querySelector('input');
  const t=i.value.replace(/[@|]/g,' ').replace(/\s+/g,' ').trim().slice(0,30),mm=(f.querySelector('[data-pwm][aria-pressed="true"]')||{dataset:{}}).dataset.pwm||'';
  const L=PLAN[k]=PLAN[k]||[],at=old?L.indexOf(old):-1;
  if(!t){if(at>=0){L.splice(at,1);if(!L.length)delete PLAN[k];savePlan();playSfx('reject');renderPlan();typeof mcalRender==='function'&&mcalRender()}else planEditClose();return}
  const r=old&&!planIsTxt(old)?findR(old):null;const base=r&&r.name===t?planRid(old):'t:'+t;const v=mm?base+'@'+mm:base;
  if(L.includes(v)&&v!==old){playSfx('tap');toast('이미 적혀 있어요');return}
  if(at>=0)L[at]=v;else{if(L.length>=6){playSfx('error');toast('하루에 6개까지 적을 수 있어요');return}L.push(v)}
  const o=MEALS.map(x=>x[0]);L.sort((a,b)=>o.indexOf(planMeal(a)||'z')-o.indexOf(planMeal(b)||'z'));savePlan();playSfx('success');renderPlan();typeof mcalRender==='function'&&mcalRender()});
