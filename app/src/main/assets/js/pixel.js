/* 냉털 셰프 — 도트 아이콘 (모두 직접 그린 오리지널 픽셀 아트) */
// ---- 픽셀 아이콘 (오리지널) ----
const PXC={K:'#111',Y:'#f5c518',O:'#c98a12',W:'#fff',G:'#8fdc6a',g:'#2e8b2e',B:'#8fc6f2',b:'#1f6fd1',R:'#e05555',S:'#e9d2ab',N:'#5a3416',L:'#d4d4d4',D:'#555',P:'#f2a3b8',T:'#cfeef5'};
const PXM={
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
function pxSvg(rows,size,title){const h=rows.length,w=rows[0].length;let r='';rows.forEach((row,y)=>{let x=0;while(x<w){const ch=row[x];if(ch==='.'){x++;continue}let j=x;while(j+1<w&&row[j+1]===ch)j++;r+=`<rect x="${x}" y="${y}" width="${j-x+1}" height="1" fill="${PXC[ch]}"/>`;x=j+1}});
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
 tShop:['............','...KKKKKK...','..K......K..','.KKKKKKKKKK.','.K........K.','.K..K..K..K.','.K........K.','.K........K.','.K........K.','.KKKKKKKKKK.','............','............'],
 tParty:['............','.KKKKKKKKKK.','.K.K....K.K.','.KKKKKKKKKK.','.K........K.','.K.KK..KK.K.','.K........K.','.K.KK..KK.K.','.K........K.','.KKKKKKKKKK.','............','............'],
 tFridge:['............','..KKKKKKKK..','..K......K..','..K....K.K..','..K......K..','..KKKKKKKK..','..K......K..','..K....K.K..','..K....K.K..','..K......K..','..KKKKKKKK..','............'],
 tRecipe:['............','.....KK.....','..KKKKKKKK..','............','.KKKKKKKKKK.','.K........K.','KK........KK','.K........K.','.K........K.','..KKKKKKKK..','............','............'],
 tMission:['............','.KKKKKKKKKK.','.K........K.','.K.KKKK...K.','.K........K.','.K.KKKKKK.K.','.K........K.','.K.KKK....K.','.K........K.','.KKKKKKKKKK.','............','............']
});
function pxPaint(root){(root||document).querySelectorAll('.pxi[data-px]').forEach(e=>{if(PXM[e.dataset.px]&&!e.firstChild)e.innerHTML=pxSvg(PXM[e.dataset.px])})}
pxPaint();
