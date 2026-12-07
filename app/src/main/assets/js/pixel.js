/* 냉털 셰프 — 도트 아이콘 (모두 직접 그린 오리지널 픽셀 아트) */
// ---- 픽셀 아이콘 (오리지널) ----
const PXC={K:'#111',Y:'#f5c518',O:'#c98a12',W:'#fff',G:'#8fdc6a',g:'#2e8b2e',B:'#8fc6f2',b:'#1f6fd1',R:'#e05555',S:'#e9d2ab',N:'#5a3416',L:'#d4d4d4',D:'#555',P:'#f2a3b8',T:'#cfeef5'};
const PXM={
 gear:['....KKKK....','.KK.KKKK.KK.','.KKKKKKKKKK.','..KKK..KKK..','KKKK....KKKK','KKK......KKK','KKK......KKK','KKKK....KKKK','..KKK..KKK..','.KKKKKKKKKK.','.KK.KKKK.KK.','....KKKK....'],
 tSocial:['............','.KKKKKKKKKK.','K..........K','K..KK..KK..K','K.KKKKKKKK.K','K.KKKKKKKK.K','K..KKKKKK..K','K...KKKK...K','K....KK....K','.K.KKKKKKKK.','.KK.........','.K..........'],
 tInsta:['............','..KKKKKKKK..','.K........K.','.K.....KK.K.','.K..KKK...K.','.K.K...K..K.','.K.K...K..K.','.K.K...K..K.','.K..KKK...K.','.K........K.','..KKKKKKKK..','............'],
 heart:['................','................','..KKKK....KKKK..','.KWWWWK..KWWWWK.','KWWWWWWKKWWWWWWK','KWWWWWWWWWWWWWWK','KWWWWWWWWWWWWWWK','KWWWWWWWWWWWWWWK','.KWWWWWWWWWWWWK.','..KWWWWWWWWWWK..','...KWWWWWWWWK...','....KWWWWWWK....','.....KWWWWK.....','......KWWK......','.......KK.......','................'],
 trophy:['................','..KKKKKKKKKKKK..','.KYYYYYYYYYYYOK.','KKYWYYYYYYYYYOKK','K.KYWYYYYYYYOK.K','K.KYYYYYYYYYOK.K','.KKYYYYYYYYYOKK.','...KYYYYYYYOK...','....KKYYYYKK....','......KYOK......','......KYOK......','.....KYYYOK.....','....KKKKKKKK....','....KOOOOOOK....','...KKKKKKKKKK...','................'],
 shirt:['................','....KKK..KKK....','..KKWWWKKWWWKK..','.KWWWWWWWWWWWWK.','KWWWWWWWWWWWWWWK','KWWKWWWWWWWWKWWK','.KK.KWWWWWWK.KK.','....KWWYYWWK....','....KWYYYYWK....','....KWWYYWWK....','....KWWWWWWK....','....KWWWWWWK....','....KKKKKKKK....','................','................','................'],
 coin:['................','.....KKKKKK.....','...KKYYYYYYKK...','..KYYWWYYYYYOK..','.KYWYYYYYYYYYOK.','.KYYYYKKKKYYYOK.','KYYYYKYYYYKYYYOK','KYYYYKYYYYYYYYOK','KYYYYKYYYYYYYYOK','KYYYYKYYYYKYYYOK','.KYYYYKKKKYYYOK.','.KYYYYYYYYYYOOK.','..KOYYYYYYOOOK..','...KKOOOOOOKK...','.....KKKKKK.....','................'],
 check:['........','......KK','.....KGK','KK..KGK.','KGKKGK..','.KGGK...','..KK....','........'],
 spark:['...D....','...D....','.D...D..','DD...DD.','.D...D..','...D....','...D....','........']
};
const SYM=[
 ['.KKKKKK.','.KWWWWK.','.KWWWDK.','.KKKKKK.','.KWWWWK.','.KWWWDK.','.KWWWWK.','.KKKKKK.'], // 냉장고
 ['........','.K.K.K..','..K.K.K.','KKKKKKKK','KWWWWWWK','KWWWWWWK','.KWWWWK.','..KKKK..'], // 냄비
 ['.....KK.','...KKGK.','..KGGGK.','.KGgGGK.','.KGGgGK.','.KGGGK..','KKKKK...','K.......']  // 잎
];
function pxSvg(rows,size,title){const h=rows.length,w=rows[0].length;let r='';rows.forEach((row,y)=>{let x=0;while(x<w){const ch=row[x];if(ch==='.'||!PXC[ch]){x++;continue}let j=x;while(j+1<w&&row[j+1]===ch)j++;r+=`<rect x="${x}" y="${y}" width="${j-x+1}" height="1" fill="${PXC[ch]}"/>`;x=j+1}});
  return `<svg viewBox="0 0 ${w} ${h}" ${title?`role="img" aria-label="${title}"`:'aria-hidden="true"'}>${r}</svg>`}
const pxi=(k,cls,t)=>`<span class="pxi${cls?' '+cls:''}">${pxSvg(PXM[k],0,t)}</span>`;
// 뱃지: 섹션별 틀(사각/원/방패) + 상징, 진행도에 따라 색
function badge(sec,done){const n=16,f=done?['G','g']:['L','D'][0]==='L'?['S','N']:0;const fill=done?'G':'S',edge=done?'g':'N';const g=[];
  for(let y=0;y<n;y++){let row='';for(let x=0;x<n;x++){const cx=x-7.5,cy=y-7.5;let inside,border;
    if(sec===0){const d=Math.abs(cx)+Math.abs(cy);inside=d<=8.2;border=d>6.9}
    else if(sec===1){const d=Math.hypot(cx,cy);inside=d<=7.6;border=d>6.3}
    else{inside=Math.abs(cx)<=6.6&&(cy<=2||Math.abs(cx)<=6.6-(cy-2)*1.25)&&cy>=-6.6;border=inside&&!(Math.abs(cx)<=5.4&&(cy<=1.6||Math.abs(cx)<=5.4-(cy-1.6)*1.25)&&cy>=-5.4)}
    row+=!inside?'.':border?'K':(y<6&&x<6?'W':fill)}g.push(row)}
  const s=SYM[sec];for(let y=0;y<8;y++)for(let x=0;x<8;x++){const ch=s[y][x];if(ch!=='.'){const r=g[y+4].split('');r[x+4]=ch;g[y+4]=r.join('')}}
  g[1]=g[1];return pxSvg(g)}


Object.assign(PXM,{
 house:['................','.......KK.......','......KRRK......','.....KRRRRK.....','....KRRRRRRK....','...KRRRRRRRRK...','..KKKKKKKKKKKK..','...KSSSSSSSSK...','...KSKKSSKKSK...','...KSKBKSKBSK...','...KSKKSSKKSK...','...KSSSKKSSSK...','...KSSSKNKSSK...','...KSSSKNKSSK...','..KKKKKKKKKKKK..','................'],
 fridge:['................','....KKKKKKKK....','....KTTTTTTK....','....KTTTTKTK....','....KTTTTKTK....','....KTTTTTTK....','....KKKKKKKK....','....KTTTTTTK....','....KTTTTKTK....','....KTTTTKTK....','....KTTTTKTK....','....KTTTTTTK....','....KTTTTTTK....','....KKKKKKKK....','.....K....K.....','................'],
 pot:['................','.......KK.......','......KYYK......','...KKKKKKKKKK...','..KDDDDDDDDDDK..','...KKKKKKKKKK...','KKKKLLLLLLLLKKKK','K..KLWLLLLLLK..K','...KLLLLLLLLK...','...KLLLLLLLLK...','...KLLLLLLLLK...','....KLLLLLLK....','.....KKKKKK.....','................','................','................'],
 cal:['................','...K......K.....','..KKKKKKKKKKKK..','..KRRRRRRRRRRK..','..KRRRRRRRRRRK..','..KKKKKKKKKKKK..','..KWWWWWWWWWWK..','..KWKWKWKWKWWK..','..KWWWWWWWWWWK..','..KWKWKWKWRWWK..','..KWWWWWWWWWWK..','..KWKWKWKWKWWK..','..KWWWWWWWWWWK..','..KKKKKKKKKKKK..','................','................'],
 scroll:['................','..KKKKKKKKKKKK..','.KSKSSSSSSSSKSK.','.KSKSSSSSSSSKSK.','.KSKSNNNNNNSKSK.','.KSKSSSSSSSSKSK.','.KSKSNNNNSSSKSK.','.KSKSSSSSSSSKSK.','.KSKSNNNNNNSKSK.','.KSKSSSSSSSSKSK.','.KSKSNNNSSSSKSK.','.KSKSSSSSSSSKSK.','.KSKSSSSSSSSKSK.','..KKKKKKKKKKKK..','................','................'],
 camera:['................','................','.....KKKKK......','..KKKKDDDKKKKK..','.KLLLLKKKLLLRK..','.KLLLKWWWKLLLK..','.KDDKWKKKWKDDK..','.KDDKWKBKWKDDK..','.KDDKWKKKWKDDK..','.KLLLKWWWKLLLK..','.KLLLLKKKLLLLK..','..KKKKKKKKKKK...','................','................','................','................'],
 boxG:['................','....KKKK..KKKK..','...KGGGKKKGGGK..','..KGGGKggKGGGK..','.KKKKKKggKKKKKK.','.KGGGGGKgGGGGgK.','.KGGGGGKgGGGGgK.','.KGGGGGKgGGGGgK.','.KGGGGGKgGGGGgK.','.KGGGGGKgGGGGgK.','.KGGGGGKgGGGGgK.','.KgggggKggggggK.','.KKKKKKKKKKKKKK.','................','................','................'],
 boxO:['................','....KKKK..KKKK..','...KPPPKKKPPPK..','..KPPPKRRKPPPK..','.KKKKKKRRKKKKKK.','.KPPPPPKRPPPPRK.','.KPPPPPKRPPPPRK.','.KPPPPPKRPPPPRK.','.KPPPPPKRPPPPRK.','.KPPPPPKRPPPPRK.','.KPPPPPKRPPPPRK.','.KRRRRRKRRRRRRK.','.KKKKKKKKKKKKKK.','................','................','................'],
 burst:['......RR........','..R..RWWR..R....','..RRRWRRWRRR....','..RWRRRRRRWR....','RRWRRRYYRRRWRR..','.RWRRYYYYRRRWR..','..RWRYYYYYRWR...','.RWRRYYYYRRWR...','RRWRRRYYRRRWRR..','..RWRRRRRRWR....','..RRRWRRWRRR....','..R..RWWR..R....','......RR........','................','................','................']
});

PXC.P='#e07a4a';PXC.M='#7fd6c2';PXC.m='#2f9c86';PXC.C='#fff3dc';PXC.w='#b9874f';PXC.n='#7a4f2a';
Object.assign(PXM,{
 bag:['................','.....KKKKKK.....','....K......K....','....K......K....','..KKKKKKKKKKKK..','..KMMMMMMMMMMK..','..KMWMMMMMMMMK..','..KMMMMKKMMMMK..','..KMMMKYYKMMMK..','..KMMMKYYKMMMK..','..KMMMMKKMMMMK..','..KMMMMMMMMMMK..','..KmmmmmmmmmmK..','..KKKKKKKKKKKK..','................','................'],
 // 꾸미기 아이템
 plant:['................','......K..K......','.....KGKKGK.....','....KGgKKgGK....','.....KGGGGK.....','...KKGgGGgGKK...','...KGGGGGGGGK...','....KKKggKKK....','......KggK......','....KKKKKKKK....','....KwwwwwwK....','....KwnnnnwK....','.....KwwwwK.....','.....KnnnnK.....','......KKKK......','................'],
 bench:['................','................','................','..KKKKKKKKKKKK..','..KwwwwwwwwwwK..','..KKKKKKKKKKKK..','..KwwwwwwwwwwK..','..KKKKKKKKKKKK..','...KD......DK...','KKKKKKKKKKKKKKKK','KwwwwwwwwwwwwwwK','KKKKKKKKKKKKKKKK','..KD........DK..','..KD........DK..','..KK........KK..','................'],
 lamp2:['......KKKK......','.....KYYYYK.....','....KYWYYYYK....','....KKKKKKKK....','......KDDK......','......KDDK......','......KDDK......','......KDDK......','......KDDK......','......KDDK......','......KDDK......','......KDDK......','.....KDDDDK.....','....KKKKKKKK....','................','................'],
 post:['................','...KKKKKKKKKK...','..KRRRRRRRRRRK..','..KRWWWWWWWRRK..','..KRWKKKKKWRRK..','..KRWWWWWWWRRK..','..KRRRRRRRRRRK..','..KRRRRRRRRRRK..','..KKKKKKKKKKKK..','......KDDK......','......KDDK......','......KDDK......','......KDDK......','....KKKKKKKK....','................','................'],
 flowers:['................','................','..KK......KK....','.KPPK....KYYK...','.KPYPK..KYRYK...','..KPK....KYK....','...K..KK..K.....','...K.KBBK.K..KK.','..KgKKBYBKKgKPPK','..KgK.KBK.KgKPYP','.KGgGKKgKKGgGKPK','.KGGGGGGGGGGGGK.','..KKKKKKKKKKKK..','................','................','................'],
 tent:['................','.......KK.......','......KMMK......','.....KMMMMK.....','....KMMKKMMK....','...KMMKmmKMMK...','..KMMKmmmmKMMK..','.KMMKmmmmmmKMMK.','KMMMKmmmmmmKMMMK','KKKKKKKKKKKKKKKK','................','................','................','................','................','................'],
 boost:['................','.......KK.......','......KYYK......','.....KYYYYK.....','....KKKYYKKK....','.......YYK......','......KYYK......','.....KYYYK......','....KYYYK.......','....KKKYYK......','......KYK.......','.....KYK........','.....KK.........','................','................','................'],
 chat:['................','..KKKKKKKKKKKK..','.KWWWWWWWWWWWWK.','.KWWKKWWKKWWWWK.','.KWWWWWWWWWWWWK.','.KWWKKKKKKWWWWK.','.KWWWWWWWWWWWWK.','..KKKWWKKKKKKK..','....KWK.........','....KK..........','................','................','................','................','................','................'],
 photo:['................','..KKKKKKKKKKKK..','..KBBBBBBBBBBK..','..KBBWWBBBBBBK..','..KBBWWBBBBBBK..','..KBBBBBBYYBBK..','..KBBBBBBYYBBK..','..KBBGGBBBBBBK..','..KGGGGGBBGGBK..','..KGGgGGGGGgGK..','..KKKKKKKKKKKK..','................','................','................','................','................']
});
// 미니멀 탭 아이콘 (12×12)
Object.assign(PXM,{
 tChar:['............','....KKKK....','...K....K...','...K.K.KK...','...K....K...','....KKKK....','..KKKKKKKK..','.K..K..K..K.','....K..K....','....KKKK....','....K..K....','...KK..KK...'],
 noteOn:['............','......KKKK..','......K..K..','......KKKK..','......K..K..','......K..K..','...KKKK..K..','..KKKKK..K..','..KKKK.KKK..','.......KKK..','............','............'],
 noteOff:['............','.K....KKKK..','..K...K..K..','...K..KKKK..','....K.K..K..','.....KK..K..','...KKKK..K..','..KKKKKK.K..','..KKKK.KKK..','.......KKKK.','...........K','............'],
 tShop:['............','...KKKKKK...','..K......K..','.KKKKKKKKKK.','.K........K.','.K..K..K..K.','.K........K.','.K........K.','.K........K.','.KKKKKKKKKK.','............','............'],
 tParty:['............','.KKKKKKKKKK.','.K.K....K.K.','.KKKKKKKKKK.','.K........K.','.K.KK..KK.K.','.K........K.','.K.KK..KK.K.','.K........K.','.KKKKKKKKKK.','............','............'],
 tFridge:['............','..KKKKKKKK..','..K......K..','..K....K.K..','..K......K..','..KKKKKKKK..','..K......K..','..K....K.K..','..K....K.K..','..K......K..','..KKKKKKKK..','............'],
 tRecipe:['............','.....KK.....','..KKKKKKKK..','............','.KKKKKKKKKK.','.K........K.','KK........KK','.K........K.','.K........K.','..KKKKKKKK..','............','............'],
 tMission:['............','.KKKKKKKKKK.','.K........K.','.K.KKKK...K.','.K........K.','.K.KKKKKK.K.','.K........K.','.K.KKK....K.','.K........K.','.KKKKKKKKKK.','............','............']
});
function pxPaint(root){(root||document).querySelectorAll('.pxi[data-px]').forEach(e=>{if(PXM[e.dataset.px]&&!e.firstChild)e.innerHTML=pxSvg(PXM[e.dataset.px])})}

// 무채색 모드: 아이콘은 검정 선(어두운 칸)만 남기고 밝은 칸은 비워요 — 바탕 노랑이 그대로 비쳐요
(function(){const dark=new Set(['K','D','N','g','b','R','O','m','n','w','H']);Object.keys(PXC).forEach(k=>{PXC[k]=dark.has(k)?'currentColor':''})})();
Object.assign(PXM,{
 sfxOn:['............','.....K......','....KK...K..','.KKKKK.K..K.','.K..KK..K.K.','.K..KK..K.K.','.K..KK..K.K.','.KKKKK.K..K.','....KK...K..','.....K......','............','............'],
 sfxOff:['............','.....K......','....KK......','.KKKKK.K..K.','.K..KK..KK..','.K..KK..KK..','.K..KK.K..K.','.KKKKK......','....KK......','.....K......','............','............']
});

/* ── 검정 픽셀 덩어리 (레퍼런스 아래쪽 같은 '땅 + 흩어진 도트') ──
   SVG를 한 번 만들어 CSS 변수로 넣어요 → CSS 어디서든 background:var(--px-ground) 로 사용.
   --px-ground : 가로로 이어지는 픽셀 땅 (120×12칸, 좌우가 자연스럽게 이어짐)
   --px-dither : 체크무늬 50% (빈 슬롯 실루엣) */
(function(){
  let s=20261204;const rnd=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
  const svg=(w,h,rects)=>'url("data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" preserveAspectRatio="none"><g fill="#0E0E0E">${rects}</g></svg>`)+'")';
  const r=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w||1}" height="${h||1}"/>`;
  // 땅
  const C=120,R=12;let g='';
  for(let x=0;x<C;x++){
    const t=x/C*Math.PI*2;
    const h=Math.max(2,Math.round(4+1.6*Math.sin(t*2)+1.2*Math.sin(t*5+1)+0.8*Math.sin(t*9+2)+(rnd()-.5)*1.6));
    g+=r(x,R-h,1,h);
    for(let y=R-h-1;y>=0;y--){const up=(R-h-y)/(R-h);if(rnd()<.42*Math.pow(1-up,2.2))g+=r(x,y)}
  }
  // 땅 위에 떠 있는 작은 덩어리 몇 개
  for(let i=0;i<7;i++){const x=Math.floor(rnd()*(C-3)),y=Math.floor(rnd()*4)+2;g+=r(x,y,2,1)+(rnd()<.5?r(x+1,y-1):'')}
  // (예전 도트 고리 자리) 아래 그림들의 모양이 그대로 나오도록 난수 순서만 맞춰 둬요
  for(let y=0;y<38;y++)for(let x=0;x<38;x++){const d=Math.hypot(x-18.5,y-18.5);if(d>=10.5&&d<=18.5)rnd()}
  const root=document.documentElement.style;
  root.setProperty('--px-ground',svg(C,R,g));
  root.setProperty('--px-dither',svg(2,2,r(0,0)+r(1,1)));
})();
/* --px-mass : 하단 블랙 매스용 두꺼운 픽셀 실루엣 (120×22칸, 아래 절반 이상이 꽉 찬 검정) */
(function(){
  let s=88120426;const rnd=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
  const C=120,R=22;let g='';const r=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w||1}" height="${h||1}"/>`;
  for(let x=0;x<C;x++){const t=x/C*Math.PI*2;
    const h=Math.max(6,Math.min(R-3,Math.round(11+2.6*Math.sin(t*2+.5)+1.8*Math.sin(t*6+1.3)+1.1*Math.sin(t*11)+(rnd()-.5)*2.4)));
    g+=r(x,R-h,1,h);
    for(let y=R-h-1;y>=0;y--){const up=(R-h-y)/(R-h);if(rnd()<.5*Math.pow(1-up,2))g+=r(x,y)}}
  for(let i=0;i<10;i++){const x=Math.floor(rnd()*(C-3)),y=Math.floor(rnd()*6)+1;g+=r(x,y,2+Math.floor(rnd()*2),1)}
  document.documentElement.style.setProperty('--px-mass','url("data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${C} ${R}" shape-rendering="crispEdges" preserveAspectRatio="none"><g fill="#0E0E0E">${g}</g></svg>`)+'")');
})();
/* --px-kitchen : 하단 '냉털 주방 선반' — 정돈된 조리도구·식재료 실루엣 한 줄 + 아래 검정 띠
   위 14칸: 노란 바탕(불투명) 위 검정 실루엣, 맨 윗줄은 점선 구분선 / 아래 14칸: 꽉 찬 검정
   → 글씨가 장식 사이로 비치지 않고 점선에서 깔끔하게 끊겨요 */
(function(){
  const S={
    fridge:['.#######.','#########','##.######','##.######','#########','.........','#########','##.######','##.######','##.######','#########','#########','.#.....#.'],
    pot:['.....##.....','...######...','..########..','############','.##########.','.##########.','..########..'],
    pan:['##########......','################','.########.......'],
    kettle:['....##.....','...####....','..######...','.########.#','##########.','.########..','.########..'],
    holder:['.#..#..#','.#..#.##','.#..#..#','.##.#..#','.##.##.#','..#..#.#','########','########','########','########','########','.######.'],
    carrot:['.#.#.','..#..','.###.','.###.','.###.','..##.','..##.','..#..','..#..'],
    egg:['.###.','#####','#####','#####','#####','.###.'],
    bottle:['.##.','.##.','.##.','####','####','#..#','#..#','####','####','####','####'],
    mug:['#####..','######.','#####.#','#####.#','######.','.###...']
  };
  const order=['fridge','pot','carrot','egg','egg','pan','bottle','mug','kettle','holder','egg','carrot'];
  const gaps=[6,5,3,1,6,5,4,6,6,5,3,7];
  const TOP=14,BAND=18,R=TOP+BAND;let x=3,g='';
  order.forEach((k,i)=>{const sp=S[k],h=sp.length,w=sp[0].length;sp.forEach((row,y)=>{for(let c=0;c<w;c++)if(row[c]==='#')g+=`<rect x="${x+c}" y="${TOP-h+y}" width="1" height="1"/>`});x+=w+gaps[i]});
  const W=x;let dots='';for(let c=0;c<W;c+=3)dots+=`<rect x="${c}" y="0" width="1" height="1"/>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${R}" shape-rendering="crispEdges" preserveAspectRatio="none"><rect width="${W}" height="${TOP}" fill="#EAE84E"/><g fill="#0E0E0E">${dots}${g}<rect y="${TOP}" width="${W}" height="${BAND}"/></g></svg>`;
  const st=document.documentElement.style;st.setProperty('--px-kitchen','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');st.setProperty('--px-kitchen-w',(W*4)+'px');
})();

/* ── 테마 연결: 위 픽셀 그림(SVG)은 CSS 변수를 못 읽어서, 지금 테마 색으로 다시 칠해요 ──
   잉크 #0E0E0E → --surface-sub, 노랑 #EAE84E → --bg-main
   html의 data-theme 값이 바뀌면(어디서 바꾸든) 자동으로 다시 칠해요. */
const PX_TPL={};
['--px-ground','--px-dither','--px-mass','--px-kitchen'].forEach(n=>{const v=document.documentElement.style.getPropertyValue(n);const m=v&&v.match(/^url\("data:image\/svg\+xml,(.*)"\)$/);if(m)PX_TPL[n]=decodeURIComponent(m[1])});
function pxRecolor(){const cs=getComputedStyle(document.documentElement);const ink=cs.getPropertyValue('--surface-sub').trim()||'#0E0E0E',bg=cs.getPropertyValue('--bg-main').trim()||'#EAE84E';
  for(const n in PX_TPL)document.documentElement.style.setProperty(n,'url("data:image/svg+xml,'+encodeURIComponent(PX_TPL[n].split('#0E0E0E').join(ink).split('#EAE84E').join(bg))+'")');
  const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.setAttribute('content',bg)}
pxRecolor();
new MutationObserver(pxRecolor).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
