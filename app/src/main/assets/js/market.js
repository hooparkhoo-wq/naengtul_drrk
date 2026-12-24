/* ── v315 자유시장(벼룩시장) 탭 ──
   상점 탭: [공식 상점 | 자유시장 | 미션]

   마크업
   #cfMkt
     .mk-top   「현재 N개의 가판대가 영업 중이에요!」 + 검색
     #mkPlaza  도트 광장 · 층(.mk-row)마다 가판대 2개 · 층 사이 구경꾼(.mk-walk)
               .mk-stall = 간판 말풍선(.mk-sign) + 텐트(.mk-tent: 지붕 .mk-awn · 주인 .mk-own · 진열대 .mk-cnt) + 이름(.mk-nm)
     #mkSheet  가판대를 누르면 아래에서 올라오는 카드 (대표 품목 3칸 · 대화/교환 · 상점 들어가기 · 상점 방문)
     .mk-fab   「내 노점상 열기 / 가판대 관리」 → #mkMyOv
   #mkShopOv  가판대 안 (전체 품목 · 사기)

   데이터
   Stall = {id, uid, nick, code, title, min, sample, items:[Item]}
   Item  = {tradeId, type:'char'|'room'|'rc'|'skin'|'pet', ref, name, img, price}
   myStall(localStorage 'fridge-chef-mystall', 0.6초 디바운스) = {isOpen, title, items:[{type, ref, price}]}

   · 다른 사람 가판대 = 모두의 갤러리에 올린 캐릭터·미니룸을 올린 사람별로 묶어요 (지금 Firebase 규칙 그대로)
   · 실제 가판대가 3개보다 적으면 「예시」 가판대 5개를 같이 보여 줘요 (살 수 없어요)
   · 팔 수 없는 것: 공식 BGM(공식 상점 전용) · 파티에서 확정된 고양이 → 등록 목록에 아예 없어요
   · 남의 홈피 구경 중: 사기 · 가판대 열기 막기 / 부모님 모드: 등록 · 관리 숨기고 구경 · 사기만
   · 한 품목은 거래(tradeId) 하나만 진행돼요 (두 번 눌러도 한 번만) */
(function(){
const MK_K='fridge-chef-mystall';
const MK_AWN=['#f4a7a7','#9fd0f0','#a8d89a','#f6d36b','#c9b6ef','#f5b98a','#8fd6c8','#f2a3c6'];
const MK_SAY=['구경중!','오 대박','흥정 가능?','이거 귀엽다','뭐 사지?'];
const MK_SAMPLE=[
  {nick:'냉털이',title:'김치찜 레시피 · 펫',kinds:['rc','pet'],min:50},
  {nick:'도트장인',title:'파스텔 미니룸',kinds:['room'],min:150},
  {nick:'집밥요정',title:'레시피 급처!',kinds:['rc'],min:30},
  {nick:'스킨곰',title:'도트 스킨 전문',kinds:['skin'],min:100},
  {nick:'냥집사',title:'냥이펫 분양',kinds:['pet'],min:120}];
let MK_Q='',MK_SEL='',MK_MORE=false;const MK_BUSY=new Set();
const vis=()=>typeof VISIT!=='undefined'&&!!VISIT;
const big=()=>typeof coBig==='function'&&coBig();
const kindNm={char:'캐릭터',room:'미니룸',rc:'레시피',skin:'스킨',pet:'펫',furn:'가구',wall:'벽지',floor:'바닥'};
const GK3=['furn','wall','floor'],gType=k=>k==='room'||k==='pet'||GK3.includes(k)?k:'char';
/* v440 한 사람만 살 수 있어요: 올린 사람 말고 누가 한 번 사면 「판매 완료」 */
const mkSoldG=g=>!!g&&(g.buys||[]).some(u=>u&&u!==g.uid);
const kindIc={char:'tChar',room:'house',rc:'tRecipe',skin:'spark',pet:'heart',furn:'bench',wall:'house',floor:'house'};
let MY_ST=null,MK_SAVET=0;
function myStall(){if(MY_ST)return MY_ST;try{const o=JSON.parse(localStorage.getItem(MK_K)||'null');MY_ST=o&&typeof o==='object'?{isOpen:!!o.isOpen,title:String(o.title||'').slice(0,20),items:Array.isArray(o.items)?o.items:[],t:+o.t||0}:{isOpen:false,title:'',items:[]}}catch(e){MY_ST={isOpen:false,title:'',items:[]}}return MY_ST}
function myStallSave(){clearTimeout(MK_SAVET);MK_SAVET=setTimeout(()=>{try{localStorage.setItem(MK_K,JSON.stringify(MY_ST))}catch(e){}},600)}
const tid=(type,ref)=>type+':'+String(ref).slice(0,60);
/* 다른 사람 가판대 */
function mkStalls(){const G=mkGalAll();const me=typeof GAL_UID!=='undefined'?GAL_UID:'';const by={};
  G.forEach(g=>{if(!g||!g.uid||g.uid===me||!g.img)return;const s=by[g.uid]||(by[g.uid]={id:'u:'+g.uid,uid:g.uid,nick:String(g.nick||'익명').slice(0,10),code:g.code||'',items:[],sample:false});
    if(!s.code&&g.code)s.code=g.code;s.items.push({tradeId:tid(g.kind,g.id),type:gType(g.kind),ref:g.id,name:kindNm[gType(g.kind)],img:g.img,price:galPrice(g),ts:+g.ts||0,buys:(g.buys||[]).length})});
  const L=Object.values(by).map(s=>{s.min=Math.min(...s.items.map(i=>i.price));const ks=[...new Set(s.items.map(i=>kindNm[i.type]))];s.title=`${s.nick}네 ${ks.join(' · ')}`;s.ava=(s.items.find(i=>i.type==='char')||{}).img||'';return s});
  return L.sort((a,b)=>b.items.length-a.items.length)}
function mkMine(){const S=myStall();if(!S.isOpen)return null;const it=[...mkMyItems(),...mkRcMine()].filter(i=>!S.items.some(x=>x.type===i.type&&x.ref===i.ref&&x.on===false));
  if(!it.length)return null;const ava=(typeof MYAVA==='object'&&MYAVA&&MYAVA.img)||'';return {id:'me',uid:'me',nick:String(typeof NICK!=='undefined'&&NICK||'나').slice(0,10),code:'',items:it,min:Math.min(...it.map(i=>i.price)),title:S.title||`${String(typeof NICK!=='undefined'&&NICK||'나').slice(0,8)}네 가판대`,ava,mine:true}}
/* 내가 팔 수 있는 것 (공식 BGM · 확정 고양이는 처음부터 빠져요) */
function mkMyItems(){const out=[];try{const me=typeof GAL_UID!=='undefined'?GAL_UID:'';mkGalAll().filter(g=>g&&g.uid===me&&g.img).forEach(g=>out.push({tradeId:tid(g.kind,g.id),type:gType(g.kind),ref:g.id,name:kindNm[gType(g.kind)],img:g.img,price:galPrice(g),ts:+g.ts||0,buys:(g.buys||[]).filter(u=>u&&u!==me).length}))}catch(e){}
  if(false)try{const S=typeof rcsGet==='function'?rcsGet():{};const pool=typeof rcmPool==='function'?rcmPool():[];const byK=Object.fromEntries(pool.map(r=>[rcsKey(r),r]));
    Object.keys(S).forEach(k=>{const r=byK[k];if(!r)return;let img=r.img||'';if(!img&&typeof imfPostOf==='function'){const p=imfPostOf(r);img=p&&p.img||''}out.push({tradeId:tid('rc',k),type:'rc',ref:k,name:r.name,img,price:+S[k]||0})})}catch(e){}
  return out}
function mkSamples(){return MK_SAMPLE.map((s,i)=>({id:'s'+i,uid:'',nick:s.nick,code:'',sample:true,title:`${s.nick}네 ${s.title}`,min:s.min,ava:'',items:s.kinds.map((k,j)=>({tradeId:'s'+i+j,type:k,ref:'',name:kindNm[k],img:'',price:s.min+j*30}))}))}
function mkAll(){const real=mkStalls();const m=mkMine();const L=[...(m?[m]:[]),...real];const n=real.length+(m?1:0);return {L,n}}
function mkFilter(L){const q=MK_Q.trim().toLowerCase();if(!q)return L;return L.filter(s=>(s.nick+' '+s.title+' '+s.items.map(i=>i.name+' '+kindNm[i.type]).join(' ')).toLowerCase().includes(q))}
/* 화면 */
function ava(s){return `<img src="${esc(s.ava||'img/default-char.png')}" alt="" loading="lazy">`}
const MK_CATS=typeof CAT_BREEDS!=='undefined'?CAT_BREEDS.map(x=>x[0]):['persian'];
function mkPet(s){const h=[...String(s.id)].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);return `<img class="mk-pet" src="img/cats/${MK_CATS[h%MK_CATS.length]}-sit.png" alt="" loading="lazy">`}
const MK_FLAG=['fcat','ffork','fchef','fpaw'];
/* v439 가판대 이름: 이용자가 정한 간판 이름(없으면 「○○네 가판대」) */
function mkStNm(s){const t=s.mine&&myStall().title?myStall().title:s.sign;return t?String(t):`${s.nick||''}네 가판대`}
function miniStall(s,i,cls){const nm=String(s.mine&&myStall().title?myStall().title:(s.sign||`${s.nick||''}네`));return `<span class="mk-st2 ${cls||''}"><span class="mk-st2-own">${ava(s)}</span><img class="mk-st2-img" src="img/market/stall.png" alt="" draggable="false"><span class="mk-st2-nm${nm.length>6?' is-long':''}">${esc(nm)}</span></span>`}
function miniStallOld(s,i,cls){const k=(i<0?0:i);const c=MK_AWN[k%MK_AWN.length];return `<span class="mk-tent ${cls||''}${k%2?' is-r':''}" style="--awn:${c}"><i class="mk-flag">${pxi(MK_FLAG[k%MK_FLAG.length])}</i><i class="mk-awn"></i><span class="mk-own">${ava(s)}</span>${mkPet(s)}<i class="mk-cnt"></i><i class="mk-crate"></i></span>`}
function stallHTML(s,i){return `<button type="button" class="mk-stall${s.mine?' is-mine':''}${s.closed?' is-closed':''}${s.sample?' is-sample':''}${MK_SEL===s.id?' on':''}" data-mkst="${esc(s.id)}" data-i="${i}" aria-label="${esc(s.title)} 가판대">
  ${miniStall(s,i)}</button>`}
function mkPaint(){const P=$('#cfMkt');if(!P||P.hidden)return;const {L,n}=mkAll();const F=mkFilter(L);const show=F.slice(0,40);/* v442 가판대를 다 보여요(아래로 층이 늘어나요) */
  const rows=[];for(let i=0;i<show.length;i+=2)rows.push(show.slice(i,i+2));
  const cnt=$('#mkCnt');const ban=$('#mkBan');if(ban)ban.innerHTML=`${pxi('horn')}<span>현재 <b>${n}</b>개의 유저 가판대가 영업 중이에요!</span><img class="mk-bcat" src="img/cats/persian-sit.png" alt="">`;if(cnt){const hn=mkHereList().length;cnt.innerHTML=`${pxi('pMem')}<b>${hn}</b>`;cnt.setAttribute('aria-label',`지금 시장을 보고 있는 사람 ${hn}명`)}
  const pl=$('#mkPlaza');if(!pl)return;
  const slots=[],rest=show;rows.length=0;for(let i=0;i<rest.length;i+=2)rows.push(rest.slice(i,i+2));
  const scene=`<div class="mk-topwrap"><img class="mk-bgtop" src="img/market/top.jpg" alt="" aria-hidden="true">${slots.map((st,k)=>`<div class="mk-slot s${k}">${stallHTML(st,k)}</div>`).join('')}${slots.length?`<span class="mk-say mk-say-top" aria-hidden="true">${MK_SAY[0]}</span>`:''}</div>`;
  const floor=(inner,ri,last)=>`<div class="mk-row mk-imgrow">${inner}</div>`;
  pl.innerHTML=scene+(rows.length?rows.map((r,ri)=>floor(`${stallHTML(r[0],ri*2)}<span class="mk-mid" aria-hidden="true">${mkWalkers(ri,rows.length)}</span>${r[1]?stallHTML(r[1],ri*2+1):'<span class="mk-stall is-empty" aria-hidden="true"></span>'}`,ri,ri===rows.length-1)).join(''):'')+(show.length?'':floor(`<p class="mk-empty">${MK_Q.trim()?'찾는 가판대가 없어요':'아직 열린 가판대가 없어요'}</p><span class="mk-mid mk-mid-empty" aria-hidden="true">${mkWalkers(0,1)}</span>`,0,false))+'<img class="mk-bgbot" src="img/market/bottom.jpg" alt="" aria-hidden="true">'+`
    ${false?`<button type="button" class="mk-more" data-mkmore>${MK_MORE?'접기':`가판대 더 보기 ${F.length-8}`}</button>`:''}`;
  const fab=$('#mkFab');if(fab){fab.hidden=big();fab.disabled=vis();fab.innerHTML=`${pxi('tent')}<span>${myStall().isOpen?'내 가판대 관리':'내 노점상 열기'}</span>`}
  mkSheetPaint()}
function mkFind(id){return mkAll().L.find(s=>s.id===id)}
function mkIl(s){return !!(s.code&&typeof friends==='function'&&friends().some(f=>f.code===s.code))}
function mkIdx(id){const {L}=mkAll();return Math.max(0,mkFilter(L).findIndex(s=>s.id===id))}
function mkSheetPaint(){const sh=$('#mkSheet');if(!sh)return;const s=MK_SEL&&mkFind(MK_SEL);if(!s){sh.hidden=true;return}sh.hidden=false;const il=mkIl(s);
  sh.innerHTML=`<div class="mks-top">${miniStall(s,mkIdx(s.id),'is-big')}<div class="mks-r"><div class="mks-h"><b>${pxi('star')} ${esc(mkStNm(s))}</b><button type="button" class="mks-x" data-mkx aria-label="닫기">✕</button></div>
    <p class="mks-who">판매자 : ${esc(s.nick)}${s.mine?' (나)':''}${il?` <span class="mks-sep">|</span> ${pxi('pMem')} 일촌`:''}${s.sample?' <span class="mks-sep">|</span> 예시':''}</p>
    <div class="mks-items">${s.items.map(i=>mkBuyCard(s,i)).join('')}</div></div></div>
  ${s.mine||s.sample||!s.uid?'':`<div class="mks-acts"><button type="button" class="mks-b" data-mkchat="${esc(s.id)}">${pxi('chat')} 대화/교환</button></div>`}`}
/* v330 가판대 카드에서 바로 사요 (상점 들어가기 · 가판대 관리 없음) */
function mkBuyCard(s,i){const g=(i.type==='char'||i.type==='room'||i.type==='pet'||GK3.includes(i.type))?(typeof GAL!=='undefined'?GAL:[]).find(x=>x.id===i.ref):null;const own=g&&typeof galOwned==='function'&&galOwned(g);
  const btn=s.sample?'<button type="button" class="mks-buy" disabled>예시</button>':s.mine?''
    :i.type==='rc'?`<button type="button" class="mks-buy is-buy" data-mkrcbuy="${esc(i.tradeId)}">${typeof rdHave==='function'&&i.r&&rdHave(i.r)?'보기':'구매'}</button>`
    :!own&&mkSoldG(g)?'<button type="button" class="mks-buy" disabled>판매 완료</button>':`<button type="button" class="mks-buy${own?'':' is-buy'}" data-mkbuy="${esc(i.ref)}" data-mktid="${esc(i.tradeId)}">${own?'쓰기':'구매'}</button>`;
  return `<span class="mks-it"><span class="mks-im">${i.img?`<img src="${esc(i.img)}" alt="" loading="lazy">`:pxi(kindIc[i.type]||'spark')}</span>${i.type==='rc'?`<span class="mks-in">${esc(i.name)}</span>`:''}<span class="mks-ip">${coImg()}${Number(i.price).toLocaleString('ko-KR')}</span>${btn}</span>`}
/* 가판대 안 */
let MKO_TAB='items',MKO_ID='';
function mkAgo(t){if(!t)return '';const m=Math.max(1,Math.round((Date.now()-t)/6e4));return m<60?`${m}분 전`:m<1440?`${Math.round(m/60)}시간 전`:`${Math.round(m/1440)}일 전`}
function mkShopOpen(id,tab){const s=mkFind(id);if(!s)return;MKO_ID=id;if(tab)MKO_TAB=tab;else if(!$('#mkShopOv').classList.contains('on'))MKO_TAB='items';const ov=$('#mkShopOv');const il=mkIl(s);
  const last=Math.max(0,...s.items.map(i=>i.ts||0)),first=Math.min(...s.items.map(i=>i.ts||Date.now())),sold=s.items.reduce((a,i)=>a+(i.buys||0),0);
  ov.querySelector('.mko-body').innerHTML=`<div class="mko-top">${miniStall(s,mkIdx(s.id),'is-big')}<div class="mko-r"><div class="mko-h"><b>${esc(mkStNm(s))} ${pxi('star')}</b><button type="button" class="mko-x" data-mkclose aria-label="닫기">✕</button></div>
      <p class="mks-who">판매자 : ${esc(s.nick)}${s.mine?' (나)':''}${il?` <span class="mks-sep">|</span> 일촌`:''}</p><p class="mko-say">${esc(s.title)}</p></div></div>
    <p class="mko-sec">판매 상품 (${s.items.length})</p>
    ${true?`<ul class="mko-l mko-grid">${s.items.map(i=>{const g=(i.type==='char'||i.type==='room'||i.type==='pet'||GK3.includes(i.type))?(typeof GAL!=='undefined'?GAL:[]).find(x=>x.id===i.ref):null;const own=g&&typeof galOwned==='function'&&galOwned(g);
      return `<li class="mko-card"><span class="mko-im">${i.img?`<img src="${esc(i.img)}" alt="" loading="lazy">`:pxi(kindIc[i.type]||'spark')}</span><span class="mko-n"><b>${esc(i.name)}</b><span class="mko-p">${coImg()}${Number(i.price).toLocaleString('ko-KR')}</span></span>
      ${s.sample?'<button type="button" class="mko-b" disabled>예시</button>':s.mine?'':i.type==='rc'?`<button type="button" class="mko-b is-buy" data-mkrcbuy="${esc(i.tradeId)}">${typeof rdHave==='function'&&i.r&&rdHave(i.r)?'보기':'구매하기'}</button>`:!own&&mkSoldG(g)?'<button type="button" class="mko-b" disabled>판매 완료</button>':`<button type="button" class="mko-b is-buy" data-mkbuy="${esc(i.ref)}" data-mktid="${esc(i.tradeId)}">${own?'쓰기':'구매하기'}</button>`}</li>`}).join('')}</ul>`
    :`<dl class="mko-info"><div><dt>판매자</dt><dd>${esc(s.nick)}${il?' (일촌)':''}</dd></div><div><dt>파는 물건</dt><dd>${s.items.length}개</dd></div>${s.sample?'':`<div><dt>팔린 횟수</dt><dd>${sold}번</dd></div><div><dt>처음 올린 날</dt><dd>${first&&isFinite(first)?new Date(first).toLocaleDateString('ko-KR'):'-'}</dd></div>`}</dl>`}
    ${s.sample?'<p class="mko-foot">예시 가판대예요 · 살 수 없어요</p>':`<p class="mko-foot">${pxi('clock')||''} 영업 중${last?` · 마지막 올림 ${mkAgo(last)}`:''}</p>`}`;
  ov.classList.add('on');try{playSfx('select')}catch(e){}}
/* 내 노점상 */
/* ── v330 내 노점상 관리 창 ──
   ShopManageModal(헤더·스크롤 목록·하단 고정 바) · ListingRow(행) · PriceEditControl(가격 고치기) · UploadActionBar(올리기)
   - 가격: 누르면 그 자리에서 고쳐요 (저장/취소) · 먼저 화면에 바꾸고, 실패하면 원래 가격으로 되돌려요
   - ⋯ 메뉴: 가격 수정 · 진열 숨기기/다시 진열 · 내리기(회수, 한 번 더 눌러 확정)
   - 간판: 1~12자 · 저장 버튼/입력 끝내면 저장 · 빈 값은 원래 이름으로 되돌려요 */
const PR_MIN=0,PR_MAX=Number.MAX_SAFE_INTEGER,TT_MAX=12,RC_MAX=12;
const MKM={edit:'',menu:'',arm:'',busy:{},cat:'char',upBusy:false,upPr:null,openAt:0,draft:null,ttMsg:'',ttErr:false};
const prOk=v=>/^\d{1,15}$/.test(String(v).trim())&&+v>=PR_MIN&&+v<=PR_MAX;
const rowKey=i=>i.type+'|'+i.ref;
const splitK=k=>{const p=k.indexOf('|');return [k.slice(0,p),k.slice(p+1)]};
const mkSfx=n=>{try{playSfx(n)}catch(e){}};
function mkRcPool(){return [...(Array.isArray(MY)?MY:[]),...(typeof IGR!=='undefined'&&Array.isArray(IGR)?IGR:[])]}
/* 내가 파는 소셜 레시피 */
function mkRcMine(){const out=[];try{const S=rcsGet(),seen=new Set();mkRcPool().forEach(r=>{if(!r||!rcsIsSoc(r))return;const k=rcsKey(r);if(!k||seen.has(k)||!(k in S))return;seen.add(k);
  out.push({tradeId:tid('rc',k),type:'rc',ref:k,name:String(r.name||'레시피'),img:'',price:Number.isInteger(+S[k])?+S[k]:CO_PRICE.rc,ts:0,buys:0})})}catch(e){}return out}
/* 올릴 수 있는 소셜 레시피 (아직 안 올린 것) */
function mkRcCand(){const out=[];try{const S=rcsGet(),seen=new Set();mkRcPool().forEach(r=>{if(!r||!rcsIsSoc(r)||/10000recipe/i.test(r.src||''))return;const k=rcsKey(r);
  if(!k||seen.has(k)||k in S||!r.req||!r.req.length||!r.steps||!r.steps.length)return;seen.add(k);out.push({k,name:String(r.name||'').slice(0,24)})})}catch(e){}return out}
function mkRows(){const S=myStall(),by={char:0,room:0};
  const g=mkMyItems().slice().sort((a,b)=>(a.ts||0)-(b.ts||0)).map(i=>({...i,no:++by[i.type]})).reverse();
  return [...g,...mkRcMine()].map(i=>({...i,on:!S.items.some(x=>x.type===i.type&&x.ref===i.ref&&x.on===false)}))}
const mkMd=ts=>{const d=new Date(ts);return `${d.getMonth()+1}.${d.getDate()}`};
const rowName=i=>i.type==='rc'?i.name:`${kindNm[i.type]} #${i.no}`;
function rowSub(i){if(i.type==='rc')return '소셜 레시피';const a=[];if(i.ts)a.push(mkMd(i.ts));a.push(i.buys?'판매 완료':'안 팔림');return a.join(' · ')}
function mkGalLoading(){const G=typeof GAL!=='undefined'&&Array.isArray(GAL)?GAL:[];const err=typeof GAL_ERR!=='undefined'&&GAL_ERR;return !G.length&&!err&&Date.now()-MKM.openAt<6000}

function PriceEditControl(i){const k=rowKey(i),busy=!!MKM.busy[k];
  if(MKM.edit===k)return `<form class="mkm-pe" data-mkpef="${esc(k)}" novalidate><label class="mkm-pr">${coImg()}<input type="number" inputmode="numeric" pattern="[0-9]*" min="${PR_MIN}" step="1" value="${i.price}" enterkeyhint="done" aria-label="${esc(rowName(i))} 새 가격"></label><button type="submit" class="mkm-btn is-buy">저장</button><button type="button" class="mkm-btn" data-mkpecancel>취소</button><p class="mkm-err" role="alert" hidden></p></form>`;
  return `<button type="button" class="mkm-prb" data-mkpe="${esc(k)}"${busy?' disabled':''} aria-label="가격 ${i.price}코인 · 눌러서 바꾸기">${coImg()}<b>${Number(i.price).toLocaleString('ko-KR')}</b>${busy?'<i class="mkm-spin" aria-hidden="true"></i>':'<i class="mkm-pen" aria-hidden="true"></i>'}</button>`}

function ListingRow(i){const k=rowKey(i),open=MKM.menu===k,arm=MKM.arm===k,busy=!!MKM.busy[k],ed=MKM.edit===k;
  return `<li class="mkm-row${i.on?'':' is-off'}${ed?' is-edit':''}">
    <span class="mko-im">${i.img?`<img src="${esc(i.img)}" alt="" loading="lazy">`:pxi(kindIc[i.type]||'spark')}</span>
    <span class="mkm-info"><b>${esc(rowName(i))}</b><em><span class="mkm-badge${i.on?' on':''}">${i.on?'진열 중':'숨김'}</span>${esc(rowSub(i))}</em></span>
    ${ed?'<span></span>':PriceEditControl(i)}
    <button type="button" class="mkm-kebab" data-mkmenu="${esc(k)}" aria-haspopup="menu" aria-expanded="${open}" aria-label="${esc(rowName(i))} 더보기"${busy?' disabled':''}><i></i></button>
    ${ed?PriceEditControl(i):''}
    ${open?`<div class="mkm-pop" role="menu"><button type="button" role="menuitem" data-mkpe="${esc(k)}">가격 수정</button><button type="button" role="menuitem" data-mkput="${esc(k)}">${i.on?'진열 숨기기':'다시 진열하기'}</button><button type="button" role="menuitem" class="is-del${arm?' is-arm':''}" data-mkrecall="${esc(k)}">${arm?'한 번 더 누르면 내려요':'내리기 (회수)'}</button></div>`:''}
  </li>`}
const SkelRow=()=>`<li class="mkm-row is-skel" aria-hidden="true"><span class="mko-im"></span><span class="mkm-info"><b></b><em></em></span><span class="mkm-sk"></span><span></span></li>`;

/* v399 스킨은 빼고 미니룸은 벽 · 바닥 · 가구로 나눠 팔아요(제작소 미니룸 보관함에서) */
const UP_CATS=[['char','캐릭터','tChar'],['wall','벽','house'],['floor','바닥','house'],['furn','가구','bench'],['rc','레시피','tRecipe'],['pet','펫','heart']];
const INVK=k=>['char','room','wall','floor','furn','pet'].includes(k),RPK=k=>['wall','floor','furn'].includes(k),RPNM={wall:'벽을',floor:'바닥을',furn:'가구를',room:'미니룸을',char:'캐릭터를',pet:'펫을'};
function UploadActionBar(){if(!UP_CATS.some(x=>x[0]===MKM.cat))MKM.cat='char';const c=MKM.cat,busy=MKM.upBusy,soon=false;
  const full=c==='rc'&&Object.keys(rcsGet()).length>=RC_MAX,cand=c==='rc'?mkRcCand():[];
  const def=c==='furn'?3000:(c==='wall'||c==='floor')?2000:c==='room'?CO_PRICE.room:c==='rc'?CO_PRICE.rc:CO_PRICE.char,pv=MKM.upPr!=null?MKM.upPr:def;
  const inv=INVK(c)?mkInv(c):[];const curImg=RPK(c)||c==='pet'?'':c==='room'?((typeof PARTY!=='undefined'&&PARTY.id)?PARTY.room:ls('fridge-chef-room')):((typeof MYAVA==='object'&&MYAVA&&MYAVA.img)||'');
  const okInv=inv.filter(g=>g.img!==curImg);const src=MKM.src&&okInv.some(g=>g.id===MKM.src)?MKM.src:(okInv[0]?okInv[0].id:'');MKM.src=src;
  const dis=busy||soon||(c==='rc'&&(full||!cand.length))||(INVK(c)&&!src)||!prOk(pv);
  const what=INVK(c)?(src?`보관함에서 고른 ${RPNM[c]} 팔아요 · 올리면 보관함에서 빠져요`:RPK(c)?`보관함에 ${kindNm[c]}가 없어요 · 제작소 › 미니룸에서 만들어 주세요`:c==='pet'?'팔 수 있는 펫이 없어요 · 꾸미기 › 펫에서 「내 펫」을 만들어 주세요':`보관함에 팔 수 있는 ${c==='room'?'미니룸이':'캐릭터가'} 없어요 · 지금 쓰는 건 팔 수 없어요`):c==='rc'?(full?'레시피는 12개까지 올릴 수 있어요':!cand.length?'올릴 소셜 레시피가 없어요 · 인스타·유튜브에서 가져온 레시피만 팔 수 있어요':''):soon?'펫 판매는 곧 열려요':c==='room'?'지금 내 미니룸 배경을 올려요 · 모두에게 공개돼요':'지금 내 캐릭터를 올려요 · 모두에게 공개돼요';
  return `<div class="mkm-bar">
    <div class="mkm-cats" role="radiogroup" aria-label="올릴 종류">${UP_CATS.map(([k,n,ic])=>{const s=false;return `<button type="button" role="radio" aria-checked="${c===k}" class="mkm-cat${c===k?' on':''}${s?' is-soon':''}" data-mkcat="${k}"${s?' aria-disabled="true"':''}>${pxi(ic)}<span>${n}</span></button>`}).join('')}</div>
    ${c==='rc'&&cand.length&&!full?`<select id="mkUpRc" class="mkm-sel" aria-label="올릴 레시피">${cand.map(x=>`<option value="${esc(x.k)}">${esc(x.name)}</option>`).join('')}</select>`:`<p class="mkm-what">${esc(what)}</p>`}
    ${inv.length?`<div class="mkm-src" role="radiogroup" aria-label="무엇을 올릴까요">${inv.map(g=>{const used=g.img===curImg;return `<button type="button" role="radio" class="mkm-srcb${src===g.id?' on':''}${used?' is-used':''}" aria-checked="${src===g.id}" data-mksrc="${esc(g.id)}"${used?' aria-disabled="true"':''}>${used?'<i class="mkm-used">사용 중</i>':''}<img src="${esc(g.img)}" alt="" loading="lazy"><span>${esc(g.made?'내가 만든':String(g.nick||'익명').slice(0,6))}</span></button>`}).join('')}</div>`:''}
    <div class="mkm-go"><label class="mkm-pr mkm-pr-up"><span>가격</span>${coImg()}<input id="mkUpPr" type="number" inputmode="numeric" pattern="[0-9]*" min="${PR_MIN}" step="1" value="${esc(pv)}" enterkeyhint="done" aria-label="올릴 가격" aria-describedby="mkUpErr"${soon?' disabled':''}></label>
      <button type="button" class="mkm-upb" data-mkupgo${dis?' disabled':''}>${busy?'<i class="mkm-spin" aria-hidden="true"></i> 올리는 중':`올리기`}</button></div>
    <p class="mkm-err" id="mkUpErr" role="alert"${prOk(pv)?' hidden':''}>가격은 0 이상 숫자로 적어 주세요</p></div>`}

function ShopManageModal(){const S=myStall(),rows=mkRows(),shown=rows.filter(i=>i.on).length,loading=mkGalLoading();
  const tt=MKM.draft!=null?MKM.draft:S.title,dirty=MKM.draft!=null&&MKM.draft.trim()!==S.title,empty=!tt.trim();
  let warn='';if(S.isOpen&&!shown&&!loading)warn='진열 중인 물건이 없어서 광장에 안 보여요';else if(S.isOpen&&rows.some(i=>i.type==='rc'&&i.on)&&typeof roomPub==='function'&&!roomPub())warn='pub';
  return `<div class="mkm-hd"><p class="mkm-top"><b aria-label="내 노점상">${pxi('tent')}</b><button type="button" class="mkm-x btn--text" data-mkclose>닫기</button></p>
    <div class="mkm-meta"><button type="button" role="switch" aria-checked="${S.isOpen}" class="mkm-sw${S.isOpen?' on':''}" data-mkopen><i aria-hidden="true"></i><span>${S.isOpen?'영업 중':'문 닫음'}</span></button>
      <form class="mkm-tt no-clr${MKM.ttErr?' is-err':''}" data-mktf novalidate><input id="mkTitle" maxlength="${TT_MAX}" placeholder="간판 이름" value="${esc(tt)}" enterkeyhint="done" autocomplete="off" aria-label="가판대 간판 이름" aria-describedby="mkTtHint"><span class="mkm-cnt">${[...tt].length}/${TT_MAX}</span><button type="submit" class="mkm-btn is-buy"${dirty&&!empty?'':' disabled'}>저장</button></form></div>
    <p class="mkm-hint${MKM.ttErr?' is-err':''}" id="mkTtHint" aria-live="polite">${esc(MKM.ttMsg||'간판에 보이는 이름이에요')}</p>
    ${warn==='pub'?`<p class="mkm-warn">레시피는 내 홈피를 공개해야 시장에 보여요<button type="button" class="mkm-btn" data-mkpub>공개하기</button></p>`:warn?`<p class="mkm-warn">${warn}</p>`:''}</div>
  <div class="mkm-scroll"><p class="mko-sec">진열 상품 ${rows.length}${rows.length-shown?` <em>· 숨김 ${rows.length-shown}</em>`:''}</p>
    <ul class="mkm-list" aria-busy="${loading||MKM.upBusy}">${MKM.upBusy?SkelRow():''}${loading&&!rows.length?SkelRow()+SkelRow()+SkelRow():rows.length?rows.map(ListingRow).join(''):MKM.upBusy?'':`<li class="mkm-empty">${pxi('tent')}<b>아직 진열한 물건이 없어요</b><span>아래에서 종류를 고르고 올려 보세요</span></li>`}</ul></div>
  ${MKM.edit?'':UploadActionBar()}`}

function mkmOn(){const ov=$('#mkMyOv');return !!(ov&&ov.classList.contains('on'))}
function mkmPaint(){const ov=$('#mkMyOv');if(!ov)return;const body=ov.querySelector('.mko-body');const sc=body.querySelector('.mkm-scroll'),top=sc?sc.scrollTop:0;
  const ae=document.activeElement,fid=ae&&ae.id&&body.contains(ae)?ae.id:'';let ss=null;try{ss=ae&&ae.selectionStart}catch(e){}
  body.innerHTML=ShopManageModal();const sc2=body.querySelector('.mkm-scroll');if(sc2)sc2.scrollTop=top;
  ov.classList.toggle('mkm-editing',!!MKM.edit);
  if(MKM.edit){const i=body.querySelector('.mkm-pe input');if(i){const row=i.closest('.mkm-row');const sc3=body.querySelector('.mkm-scroll');if(row&&sc3){const rt=row.offsetTop-sc3.offsetTop;if(rt<sc3.scrollTop||rt+row.offsetHeight>sc3.scrollTop+sc3.clientHeight)sc3.scrollTop=Math.max(0,rt-8)}i.focus({preventScroll:true});try{i.select()}catch(e){}}}
  else if(fid){const f=document.getElementById(fid);if(f){f.focus({preventScroll:true});try{ss!=null&&f.setSelectionRange(ss,ss)}catch(e){}}}}
function mkMyOpen(){if(vis()){toast('내 홈피로 돌아와서 가판대를 열어 주세요');return}if(typeof window.jailOn==='function'&&window.jailOn()){toast('수감자는 가판대를 열 수 없어요');return}if(big())return;const ov=$('#mkMyOv');const was=ov.classList.contains('on');
  if(!was){Object.assign(MKM,{openAt:Date.now(),edit:'',menu:'',arm:'',draft:null,ttMsg:'',ttErr:false,upPr:null});try{typeof galStart==='function'&&galStart()}catch(e){}setTimeout(()=>{if(mkmOn()&&!mkmTyping())mkmPaint()},6100)}
  mkmPaint();ov.classList.add('on');if(!was)mkSfx('select')}
function mkmTyping(){const a=document.activeElement;return !!(a&&a.closest&&a.closest('#mkMyOv')&&/INPUT|SELECT/.test(a.tagName))}
function mkStallItem(type,ref){const S=myStall();let x=S.items.find(i=>i.type===type&&i.ref===ref);if(!x){x={type,ref};S.items.push(x)}return x}
function mkDropItem(type,ref){const S=myStall();S.items=S.items.filter(i=>!(i.type===type&&i.ref===ref));myStallSave()}
const mkPub=()=>{try{typeof publishMyRoom==='function'&&publishMyRoom()}catch(e){}};

async function mkPriceSave(f){const k=f.dataset.mkpef;if(MKM.busy[k])return;const inp=f.querySelector('input'),err=f.querySelector('.mkm-err'),raw=String(inp.value).trim();
  if(!prOk(raw)){err.hidden=false;err.textContent=`0 이상 숫자로 적어 주세요`;mkSfx('error');try{fxShake(inp)}catch(e){}return}
  const v=+raw,[type,ref]=splitK(k);
  if(type==='rc'){const S=rcsGet();MKM.edit='';if(+S[ref]!==v){S[ref]=v;rcsSet(S);mkSfx('success');toast(`가격을 ${v}코인으로 바꿨어요`)}mkmPaint();mkPaint();return}
  const g=(typeof GAL!=='undefined'?GAL:[]).find(x=>x.id===ref);MKM.edit='';if(!g||galPrice(g)===v){mkmPaint();return}
  const old=g.price;g.price=v;MKM.busy[k]=1;mkmPaint();mkPaint();
  try{const be=await backend();if(typeof be.galSetPrice!=='function')throw new Error('no');await be.galSetPrice(ref,v);mkSfx('success');toast(`가격을 ${v}코인으로 바꿨어요`)}
  catch(e){const g2=GAL.find(x=>x.id===ref)||g;g2.price=old;mkSfx('error');toast(e&&e.code==='permission-denied'?'가격을 못 바꿨어요 · Firebase 규칙을 새로 게시해 주세요':'가격을 못 바꿨어요 · 인터넷 연결을 확인해 주세요')}
  delete MKM.busy[k];mkmPaint();mkPaint()}

async function mkRecall(k){if(MKM.busy[k])return;
  if(MKM.arm!==k){MKM.arm=k;mkSfx('tap');mkmPaint();setTimeout(()=>{if(MKM.arm===k){MKM.arm='';mkmOn()&&mkmPaint()}},4000);return}
  MKM.arm='';MKM.menu='';const [type,ref]=splitK(k);
  if(type==='rc'){const S=rcsGet();delete S[ref];rcsSet(S);mkDropItem(type,ref);mkSfx('reject');toast('레시피를 가판대에서 내렸어요');mkmPaint();mkPaint();return}
  const g=(typeof GAL!=='undefined'?GAL:[]).find(x=>x.id===ref);if(!g){mkmPaint();return}
  const me=typeof GAL_UID!=='undefined'?GAL_UID:'';
  if((g.buys||[]).some(u=>u&&u!==me)){mkStallItem(type,ref).on=false;myStallSave();toast('산 사람이 있어서 지우지 않고 숨겼어요');mkmPaint();mkPaint();return}
  MKM.busy[k]=1;const idx=GAL.indexOf(g);GAL=GAL.filter(x=>x!==g);mkmPaint();mkPaint();
  try{const be=await backend();await be.galDel(g.id);mkDropItem(type,ref);mkSfx('reject');const R=mkRs();if(R[g.id]){try{const v=R[g.id];if(v&&typeof v==='object'){madeAdd(v.m,v.img)}else{CO.own.gal[v]=1;coSave()}}catch(x){}delete R[g.id];mkRsSave(R);toast('가판대에서 내렸어요 · 보관함으로 돌아왔어요')}else toast('가판대에서 내렸어요')}
  catch(e){GAL.splice(Math.max(0,Math.min(idx,GAL.length)),0,g);mkSfx('error');toast('내리지 못했어요 · 인터넷 연결을 확인해 주세요')}
  delete MKM.busy[k];mkmPaint();mkPaint()}

async function mkUpGo(){if(MKM.upBusy||vis()||big())return;const c=MKM.cat,pi=$('#mkUpPr'),raw=String(pi&&pi.value||'').trim();
  if(!prOk(raw)){const e=$('#mkUpErr');if(e)e.hidden=false;mkSfx('error');try{fxShake(pi)}catch(x){}return}const v=+raw;
  if(c==='rc'){const sel=$('#mkUpRc'),k=sel&&sel.value;if(!k)return;const S=rcsGet();if(Object.keys(S).length>=RC_MAX&&!(k in S)){toast('레시피는 12개까지 올릴 수 있어요');return}
    S[k]=v;rcsSet(S);mkStallItem('rc',k).on=true;myStallSave();MKM.upPr=null;mkSfx('success');toast(`레시피를 ${v}코인에 올렸어요`);mkmPaint();mkPaint();return}
  if(!INVK(c))return;
  if(!MKM.src){toast('보관함에서 팔 것을 골라 주세요 · 지금 쓰는 건 팔 수 없어요');return}
  if(MKM.src){const g=mkInv(c).find(x=>x.id===MKM.src);if(!g){MKM.src='';mkmPaint();return}const me=typeof GAL_UID!=='undefined'?GAL_UID:'';
    if(GAL.some(x=>x.uid===me&&x.img===g.img)){toast('이미 가판대에 올린 그림이에요');return}
    MKM.upBusy=true;mkmPaint();
    try{const be=await backend();if(typeof be.galAdd!=='function')throw new Error('no');const ref=await be.galAdd({nick:String(typeof NICK!=='undefined'&&NICK||'익명').slice(0,10),kind:c,img:g.img,code:'',price:v});
      if(g.petc){try{const cc=catCfg();cc.custom='';cc.small='';if(cc.breed==='custom')cc.breed='persian';catSave(cc);typeof catDraw==='function'&&catDraw()}catch(x){}}else if(g.rp){try{window.RPX&&RPX.remove&&RPX.remove(c,g.rp.id)}catch(x){}}else if(g.made){try{madeDel(c,g.made.id)}catch(x){}const R=mkRs();if(ref&&ref.id)R[ref.id]={m:c,img:g.img};mkRsSave(R)}else{try{delete CO.own.gal[g.id];coSave()}catch(x){}const R=mkRs();if(ref&&ref.id)R[ref.id]=g.id;mkRsSave(R)}MKM.src='';mkSfx('success');toast(`보관함의 ${RPNM[c]} ${v}원에 올렸어요 · 보관함에서 빠졌어요`);try{galStart();galRender()}catch(x){}}
    catch(e){mkSfx('error');toast('올리지 못했어요 · 인터넷 연결이나 Firebase 규칙을 확인해 주세요')}
    MKM.upBusy=false;MKM.upPr=null;if(mkmOn())mkmPaint();mkPaint();return}
  const t=$(c==='room'?'#galUpRoom':'#galUpChar');if(!t||typeof galUp!=='function'){toast('잠시 후 다시 눌러 주세요');return}
  MKM.upBusy=true;mkmPaint();try{GAL_UP_PRICE=v}catch(e){}t.dataset.arm='1';t.dataset.t=t.textContent;
  try{await galUp(c,t)}catch(e){}MKM.upBusy=false;MKM.upPr=null;if(mkmOn())mkmPaint();mkPaint()}

function mkTtInput(i){MKM.draft=i.value;const S=myStall(),f=i.closest('form'),h=$('#mkTtHint'),v=i.value.trim(),empty=!v;
  f.querySelector('.mkm-cnt').textContent=`${[...i.value].length}/${TT_MAX}`;f.querySelector('[type=submit]').disabled=empty||v===S.title;
  MKM.ttErr=empty;MKM.ttMsg=empty?'간판 이름을 적어 주세요':v===S.title?'':'저장을 누르면 바뀌어요';if(h){h.textContent=MKM.ttMsg||'간판에 보이는 이름이에요';h.classList.toggle('is-err',empty)}f.classList.toggle('is-err',empty)}
function mkTtSave(byBlur){const i=$('#mkTitle');if(!i)return;const S=myStall(),v=i.value.trim().slice(0,TT_MAX),h=$('#mkTtHint'),f=i.closest('form');
  if(!v){if(byBlur){i.value=S.title;MKM.draft=null;MKM.ttErr=false;MKM.ttMsg='빈 이름은 저장되지 않아요 · 원래 이름으로 되돌렸어요';f.classList.remove('is-err');f.querySelector('.mkm-cnt').textContent=`${[...S.title].length}/${TT_MAX}`;if(h){h.textContent=MKM.ttMsg;h.classList.remove('is-err')}}else{mkSfx('error');try{fxShake(i)}catch(e){}}return}
  MKM.draft=null;if(v===S.title)return;S.title=v;myStallSave();i.value=v;MKM.ttErr=false;MKM.ttMsg='✓ 간판 이름을 저장했어요';
  if(h){h.textContent=MKM.ttMsg;h.classList.remove('is-err')}f.querySelector('[type=submit]').disabled=true;mkSfx('success');toast('간판 이름을 바꿨어요');mkPaint();
  setTimeout(()=>{if(MKM.ttMsg==='✓ 간판 이름을 저장했어요'){MKM.ttMsg='';const h2=$('#mkTtHint');h2&&(h2.textContent='간판에 보이는 이름이에요')}},2600)}

function mkUp(kind){if(vis()||big())return;let v=parseInt(($('#mkUpPr')||{}).value,10);if(!Number.isFinite(v))v=kind==='room'?CO_PRICE.room:CO_PRICE.char;try{GAL_UP_PRICE=Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,v))}catch(e){}
  const t=$(kind==='room'?'#galUpRoom':'#galUpChar');if(!t||typeof galUp!=='function'){toast('잠시 후 다시 눌러 주세요');return}t.dataset.arm='1';t.dataset.t=t.textContent;try{galUp(kind,t)}catch(e){}$('#mkMyOv').classList.remove('on');toast(kind==='room'?'내 미니룸을 올리는 중이에요':'내 캐릭터를 올리는 중이에요')}
/* 붙이기 */
function mkMount(){const pg=$('#pgCoin');if(!pg||$('#cfMkt'))return;
  try{Object.assign(PXM,{fcat:['............','.K........K.','.KK......KK.','.KKKKKKKKKK.','.K........K.','.K.KK..KK.K.','.K........K.','.K...KK...K.','.K..K..K..K.','..K......K..','...KKKKKK...','............'],ffork:['............','.K.K.K..KK..','.K.K.K.KKK..','.K.K.K.KKK..','.KKKKK.KKK..','..KKK..KKK..','...K....KK..','...K....KK..','...K....KK..','...K....KK..','...K....KK..','............'],fchef:['............','...KK.KK....','..K..K..K...','.K.......K..','.K.......K..','..K.....K...','..KKKKKKK...','..K.....K...','..K.....K...','..KKKKKKK...','............','............'],fpaw:['............','..KK....KK..','..KK....KK..','KK..KKKK..KK','KK.KKKKKK.KK','...KKKKKK...','..KKKKKKKK..','..KKKKKKKK..','...KKKKKK...','............','............','............'],horn:['............','.........KK.','.......KK.K.','.....KK...K.','.KKKK.....K.','.K........K.','.K........K.','.KKKK.....K.','..K..KK...K.','..K....KK.K.','..KK.....KK.','............'],clock:['....KKKK....','..KK....KK..','.K....K...K.','.K....K...K.','K.....K....K','K.....KKK..K','K..........K','K..........K','.K........K.','.K........K.','..KK....KK..','....KKKK....'],search:['............','...KKKK.....','..K....K....','.K......K...','.K......K...','.K......K...','.K......K...','..K....K....','...KKKKKK...','.......KKK..','........KKK.','.........KK.'],tent:['.....KK.....','....KKKK....','...KKKKKK...','..KKKKKKKK..','.KKKKKKKKKK.','K.K.K..K.K.K','.K........K.','.K..KKKK..K.','.K..K..K..K.','.K..K..K..K.','.KKKKKKKKKK.','............']})}catch(e){}
  const tabs=pg.querySelector('.shop-tabs');if(tabs&&!tabs.querySelector('[data-shopt=mkt]')){const s=tabs.querySelector('[data-shopt=shop]');if(s)s.textContent='공식 상점';
    const m=tabs.querySelector('[data-shopt=mis]');(m||tabs.lastChild).insertAdjacentHTML('beforebegin',`<button type="button" class="chip" role="tab" data-shopt="mkt">자유시장 ${pxi('tent')}</button>`)}
  const sec=document.createElement('section');sec.id='cfMkt';sec.className='shop-pane';sec.hidden=true;
  sec.innerHTML=`<div class="mk-top"><label class="mk-q">${pxi('search')}<input id="mkQ" type="search" placeholder="상점 이름, 품목 검색..." aria-label="상점 이름, 품목 검색"></label><span id="mkCnt" class="mk-count" title="영업 중인 가판대"></span></div><p id="mkBan" class="mk-ban"></p>
    <div id="mkPlaza" class="mk-plaza"></div><div id="mkSheet" class="mk-sheet" hidden></div>
    <button type="button" id="mkFab" class="mk-fab"></button>`;
  const mis=$('#cfMis');(mis||pg.lastChild).insertAdjacentElement(mis?'beforebegin':'afterend',sec);
  document.body.insertAdjacentHTML('beforeend','<div class="ov" id="mkShopOv"><div class="modal mko" role="dialog" aria-modal="true"><div class="mko-body"></div></div></div><div class="ov" id="mkMyOv"><div class="modal mko" role="dialog" aria-modal="true"><div class="mko-body"></div></div></div>')}
mkMount();
{const _stM=shopTab;shopTab=function(t){const r=_stM.apply(this,arguments);try{const m=$('#cfMkt');if(m){m.hidden=SHOP_T!=='mkt';if(SHOP_T==='mkt'){$('#cfMis').hidden=true;$('#cfShop').hidden=true;try{typeof galStart==='function'&&galStart()}catch(e){}mkPaint()}else{MK_SEL=''}}}catch(e){}return r}}
/* 갤러리 목록이 새로 오면 광장도 새로 */
{const _grM=galRender;galRender=function(){const r=_grM.apply(this,arguments);try{if(typeof SHOP_T!=='undefined'&&SHOP_T==='mkt')mkPaint()}catch(e){}return r}}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='mkQ'){MK_Q=e.target.value;MK_SEL='';mkPaint()}});
document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('[data-mkrcpr]');if(!i)return;const S=rcsGet();const k=i.dataset.mkrcpr;if(!(k in S))return;let v=Math.round(+i.value);if(!Number.isFinite(v))v=CO_PRICE.rc;v=Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,v));i.value=v;S[k]=v;rcsSet(S);try{playSfx('tap')}catch(x){}toast(`가격을 ${v}코인으로 바꿨어요`);mkPaint()});
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-mkotab],[data-mkup],[data-mkst],[data-mkx],[data-mkmore],[data-mkshop],[data-mkchat],[data-mkvisit],[data-mkclose],[data-mkbuy],#mkFab,[data-mkmy],[data-mkopen],[data-mkput],[data-mkaddrc],[data-mkaddgal]');
  if(!t){const ov=e.target.closest&&e.target.closest('#mkShopOv,#mkMyOv');if(ov&&e.target===ov)ov.classList.remove('on');return}
  e.preventDefault();const D=t.dataset;
  if(D.mkotab){mkShopOpen(MKO_ID,D.mkotab);return}
  if(D.mkup){mkUp(D.mkup);return}
  if(D.mkst){if(t.classList.contains('is-empty'))return;MK_SEL=MK_SEL===D.mkst?'':D.mkst;try{playSfx('tap')}catch(x){}mkPaint();return}
  if(D.mkx!==undefined){MK_SEL='';mkSheetPaint();return}
  if(D.mkmore!==undefined){MK_MORE=!MK_MORE;mkPaint();return}
  if(D.mkclose!==undefined){t.closest('.ov').classList.remove('on');return}
  if(D.mkshop){mkShopOpen(D.mkshop);return}
  if(D.mkchat){const s=mkFind(D.mkchat);if(!s||!s.uid||s.sample)return;if(vis()){toast('내 홈피로 돌아와서 대화해 주세요');return}try{pmOpen({uid:s.uid,name:s.nick})}catch(x){}return}
  if(D.mkvisit){$('#mkShopOv').classList.remove('on');try{go('party');goRoom(D.mkvisit)}catch(x){}return}
  if(D.mkbuy){if(vis()){toast('내 홈피로 돌아와서 사 주세요');return}const k=D.mktid||D.mkbuy;if(MK_BUSY.has(k))return;MK_BUSY.add(k);setTimeout(()=>MK_BUSY.delete(k),4000);
    const G=$('#galGrid');if(!G){toast('잠시 후 다시 눌러 주세요');return}const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.gsbuy=D.mkbuy;G.appendChild(b);$('#mkShopOv').classList.remove('on');try{b.click()}finally{setTimeout(()=>b.remove(),8000)}setTimeout(()=>{try{mkSheetPaint()}catch(z){}},1500);return}
  if(t.id==='mkFab'||D.mkmy!==undefined){mkMyOpen();return}
  if(D.mkopen!==undefined){const S=myStall();S.isOpen=!S.isOpen;myStallSave();try{playSfx(S.isOpen?'success':'tap')}catch(x){}toast(S.isOpen?'가판대를 열었어요':'가판대를 닫았어요');mkMyOpen();mkPaint();return}
  if(D.mkput){const [type,ref]=D.mkput.split('|');const S=myStall();
    let x=S.items.find(i=>i.type===type&&i.ref===ref);if(!x){x={type,ref,on:false};S.items.push(x)}else x.on=x.on===false;myStallSave();try{playSfx('tap')}catch(y){}mkMyOpen();mkPaint();return}
  if(D.mkaddrc!==undefined){$('#mkMyOv').classList.remove('on');try{go('party');setSub('draw')}catch(x){}return}
  if(D.mkaddgal!==undefined){$('#mkMyOv').classList.remove('on');try{shopTab('shop');const b=$('#galUp1');b&&b.click()}catch(x){}return}},true);
const st=document.createElement('style');st.textContent=`
#pgCoin .shop-tabs{grid-template-columns:repeat(3,1fr)!important}
#pgCoin .shop-tabs .chip .pxi{width:12px;height:12px;vertical-align:-1px}
#cfMkt{position:relative;padding-bottom:64px}
#cfMkt .mk-top{display:flex;flex-direction:column;gap:6px;margin:0 0 10px}
#cfMkt .mk-count{margin:0;font-size:11.5px;color:#444}#cfMkt .mk-count b{color:#111}
#cfMkt .mk-q{display:flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid #E6E6E6;border-radius:999px;background:#fff}
#cfMkt .mk-q .pxi{width:13px;height:13px;flex:none}
#cfMkt .mk-q input{flex:1;min-width:0;min-height:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:16px!important;transform:scale(.75);transform-origin:left center;width:133%!important;margin-right:-33%}
.mk-plaza{position:relative;overflow:hidden;border-radius:16px;padding:0 10px 12px;background:repeating-conic-gradient(#efe3cb 0 25%,#e9dbbf 0 50%) 0 0/16px 16px}
.mk-sky{height:46px;margin:0 -10px 6px;background:linear-gradient(#d8eefc,#eef7fd);position:relative;border-bottom:4px solid #b9d98f}
.mk-sky i{position:absolute;top:12px;width:28px;height:8px;border-radius:4px;background:#fff;box-shadow:8px -5px 0 0 #fff}
.mk-sky i:nth-child(1){left:12%}.mk-sky i:nth-child(2){left:52%;top:20px}.mk-sky i:nth-child(3){left:80%}
.mk-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:8px 0 6px;border-bottom:5px solid #d2b48a;box-shadow:0 2px 0 #c3a275}
.mk-stall{display:flex;flex-direction:column;align-items:center;gap:3px;min-height:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;cursor:pointer;color:#222}
.mk-stall.is-empty{visibility:hidden}
.mk-sign{position:relative;display:flex;flex-direction:column;align-items:center;max-width:100%;padding:4px 8px;border-radius:9px;background:#fff;box-shadow:0 1px 0 rgba(0,0,0,.06);font-size:10px;line-height:1.3}
.mk-sign b{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:130px}
.mk-sign span{display:inline-flex;align-items:center;gap:2px;color:#a07400;font-weight:700}.mk-sign img{width:9px;height:11px}
.mk-sign::after{content:"";position:absolute;bottom:-5px;left:50%;margin-left:-5px;border:5px solid transparent;border-top-color:#fff;border-bottom:0}
.mk-ex{position:absolute;top:-7px;right:-6px;padding:0 4px;border-radius:5px;background:#eee;color:#888;font-size:8.5px;font-style:normal}
.mk-tent{position:relative;width:96px;height:62px;margin-top:4px}
.mk-awn{position:absolute;top:0;left:0;right:0;height:18px;border-radius:6px 6px 3px 3px;background:repeating-linear-gradient(90deg,var(--awn) 0 12px,#fff 12px 24px)}
.mk-awn::after{content:"";position:absolute;left:0;right:0;bottom:-5px;height:6px;background:radial-gradient(circle at 6px 0,var(--awn) 5px,transparent 5.5px) 0 0/12px 6px repeat-x}
.mk-own{position:absolute;left:50%;top:14px;width:34px;height:34px;margin-left:-17px;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.mk-own img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}.mk-own .pxi{width:22px;height:22px}
.mk-cnt{position:absolute;left:6px;right:6px;bottom:0;height:16px;border-radius:3px;background:#c99b62;box-shadow:inset 0 -3px 0 #b5864f}
.mk-nm{font-size:10.5px;font-weight:700}
.mk-stall.on .mk-sign{background:var(--accent-point)}.mk-stall.on .mk-sign::after{border-top-color:var(--accent-point)}
.mk-stall.is-mine .mk-nm{color:#6a7d00}
.mk-walk{position:relative;height:30px;margin:2px 0}
.mk-walk .pxi{position:absolute;left:var(--x);bottom:0;width:18px;height:18px;animation:mkw 6s ease-in-out infinite alternate}
.mk-say{position:absolute;left:calc(var(--x) + 18px);bottom:12px;padding:1px 6px;border-radius:7px;background:#fff;font-size:9px;white-space:nowrap}
@keyframes mkw{to{transform:translateX(26px)}}
@media (prefers-reduced-motion:reduce){.mk-walk .pxi{animation:none}}
.mk-none{text-align:center;font-size:11.5px;color:#888;padding:24px 0}
.mk-more{display:block;margin:10px auto 0;min-height:0!important;padding:4px 10px!important;border:0!important;border-radius:999px!important;background:#fff!important;box-shadow:none!important;font-size:10.5px!important;color:#555!important}
.mk-sheet{position:sticky;bottom:58px;z-index:5;margin:-40px 6px 0;padding:10px 12px;border-radius:16px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.12)}
.mks-h{display:flex;align-items:center;gap:6px}.mks-h b{flex:1;display:inline-flex;align-items:center;gap:5px;font-size:12.5px}.mks-h .pxi{width:15px;height:15px}
.mks-visit,.mks-x{min-height:0!important;padding:2px 8px!important;border:1px solid #E3E3E3!important;border-radius:999px!important;background:#fff!important;box-shadow:none!important;font-size:10px!important;color:#555!important}
.mks-x{border:0!important;padding:2px 4px!important}
.mks-who{display:flex;align-items:center;gap:5px;margin:6px 0;font-size:11px;color:#666}.mks-ava{width:18px;height:18px;display:inline-flex;overflow:hidden}.mks-ava img{width:100%;height:100%;object-fit:contain}.mks-ava .pxi{width:14px;height:14px}
.mks-items{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.mks-it{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;border:1px solid #EEE;border-radius:10px;background:#fafafa;font-size:10px}
.mks-im{width:34px;height:34px;display:flex;align-items:center;justify-content:center;overflow:hidden}.mks-im img{width:100%;height:100%;object-fit:contain}.mks-im .pxi{width:20px;height:20px}
.mks-in{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mks-ip{display:inline-flex;align-items:center;gap:2px;font-weight:700}.mks-ip img{width:9px;height:11px}
.mks-acts{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
.mks-b{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:0!important;padding:7px 0!important;border:0!important;border-radius:10px!important;background:#f1f1f1!important;box-shadow:none!important;font-size:11px!important;color:#333!important}
.mks-b .pxi{width:13px;height:13px}.mks-b.is-go{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}.mks-b:disabled{opacity:.45}
.mk-fab{position:sticky;bottom:10px;z-index:6;display:flex;align-items:center;justify-content:center;gap:6px;margin:12px auto 0;min-height:0!important;padding:8px 16px!important;border:0!important;border-radius:999px!important;background:color-mix(in srgb,var(--accent-point) 55%,#fff)!important;box-shadow:0 4px 14px rgba(0,0,0,.1)!important;font-size:11.5px!important;font-weight:700;color:#222!important}
.mk-fab .pxi{width:15px;height:15px}.mk-fab:disabled{opacity:.45}
#mkShopOv,#mkMyOv{z-index:60!important;padding-top:calc(env(safe-area-inset-top) + 64px)!important;align-items:flex-start}
.mko{max-width:420px}
.mko-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.mko-head b{display:inline-flex;align-items:center;gap:5px;font-size:13px}.mko-head .pxi{width:15px;height:15px}
.mko-l{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:0;max-height:55vh;overflow:auto}
.mko-l li{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #F0F0F0}
.mko-im{flex:none;width:38px;height:38px;border-radius:8px;background:#f6f6f6;display:flex;align-items:center;justify-content:center;overflow:hidden}.mko-im img{width:100%;height:100%;object-fit:contain}.mko-im .pxi{width:20px;height:20px}
.mko-n{flex:1;min-width:0;display:flex;flex-direction:column;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mko-n em{font-style:normal;font-size:10px;color:#999}
.mko-p{flex:none;display:inline-flex;align-items:center;gap:2px;font-size:11.5px;font-weight:700}.mko-p img{width:10px;height:12px}
.mko-b{flex:none;display:inline-flex;align-items:center;gap:3px;min-height:0!important;padding:5px 10px!important;border:0!important;border-radius:999px!important;background:#f1f1f1!important;box-shadow:none!important;font-size:10.5px!important;color:#333!important}
.mko-b .pxi{width:12px;height:12px}.mko-b.is-buy{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}.mko-b:disabled{opacity:.45}
.mkm-open{display:flex;gap:8px;align-items:center;margin:6px 0 4px}
.mkm-tg{flex:none;min-height:0!important;padding:6px 12px!important;border:0!important;border-radius:999px!important;background:#eee!important;box-shadow:none!important;font-size:11px!important;font-weight:700}
.mkm-tg.on{background:var(--accent-point)!important;color:var(--on-accent)!important}
#mkTitle{flex:1;min-width:0;min-height:0!important;padding:6px 10px!important;border:1px solid #E3E3E3!important;border-radius:999px!important;background:#fff!important;font-size:16px!important;transform:scale(.75);transform-origin:left center;width:133%!important;margin-right:-33%}
.mkm-pr{flex:none;display:inline-flex;align-items:center;gap:2px;padding:1px 6px;border:1px solid #E3E3E3;border-radius:7px}.mkm-pr img{width:10px;height:12px}
.mkm-pr input{width:44px!important;height:22px!important;min-height:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:16px!important;transform:scale(.7);transform-origin:left center;margin:0 -13px 0 2px!important;text-align:left}
.mkm-none{justify-content:center;font-size:11px;color:#999}
.mkm-add{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}`;document.head.appendChild(st);
{const st2=document.createElement('style');st2.textContent=`
/* v317 자유시장 디자인 (참고 이미지 배치) */
#cfMkt .mk-top{flex-direction:row!important;align-items:center;gap:8px!important}
#cfMkt .mk-q{flex:1}
#cfMkt .mk-count{flex:none;display:inline-flex;align-items:center;gap:4px;padding:6px 11px;border:1px solid #E6E6E6;border-radius:999px;background:#fff;font-size:12px}
#cfMkt .mk-count .pxi{width:14px;height:14px}
.mk-plaza{padding:0 8px 14px!important;background:repeating-linear-gradient(0deg,#cbc4b8 0 1px,transparent 1px 15px),repeating-linear-gradient(90deg,#cbc4b8 0 1px,transparent 1px 26px),#dcd6cb!important}
.mk-sky{height:74px!important;margin:0 -8px 4px!important;background:linear-gradient(#cfe9fb,#eaf5fd 70%)!important;border-bottom:0!important;overflow:hidden}
.mk-town{position:absolute;left:0;right:0;bottom:0;height:34px;background:
  linear-gradient(#e8a97c,#e8a97c) 8% 100%/14% 20px no-repeat,linear-gradient(#efe4d0,#efe4d0) 9% 100%/12% 14px no-repeat,
  linear-gradient(#b9b2d6,#b9b2d6) 50% 100%/10% 34px no-repeat,linear-gradient(#efe4d0,#efe4d0) 50% 100%/16% 22px no-repeat,
  linear-gradient(#e8a97c,#e8a97c) 86% 100%/15% 22px no-repeat,linear-gradient(#efe4d0,#efe4d0) 86% 100%/13% 15px no-repeat,
  linear-gradient(#93c47d,#93c47d) 0 100%/100% 8px no-repeat}
.mk-town::after{content:"";position:absolute;left:0;right:0;bottom:0;height:12px;background:radial-gradient(circle at 10px 12px,#7fb36a 9px,transparent 9.5px) 0 0/28px 12px repeat-x}
.mk-row{position:relative;gap:14px!important;padding:12px 6px 8px!important;border-bottom:7px solid #bfb7aa!important;box-shadow:0 -2px 0 #e9e4da inset,0 2px 0 #aaa192!important}
.mk-lamp{position:absolute;bottom:4px;width:3px;height:44px;background:#6b6b6b;border-radius:2px}
.mk-lamp::before{content:"";position:absolute;top:-8px;left:-4px;width:11px;height:10px;border-radius:3px;background:#f7d96b;box-shadow:0 0 0 2px #6b6b6b}
.mk-lamp.l{left:2px}.mk-lamp.r{right:2px}
.mk-say{position:absolute!important;left:50%;top:46%;transform:translate(-50%,-50%);bottom:auto!important;padding:3px 8px!important;border-radius:9px!important;background:#fff!important;font-size:10px!important;box-shadow:0 1px 0 rgba(0,0,0,.06);z-index:1}
.mk-sign{padding:5px 10px!important;border-radius:10px!important;font-size:10.5px!important}
.mk-sign b{max-width:120px!important}
.mk-tent{width:112px!important;height:76px!important}
.mk-awn{height:22px!important;border-radius:5px 5px 2px 2px!important;background:repeating-linear-gradient(90deg,var(--awn) 0 14px,#fff 14px 28px)!important}
.mk-awn::after{height:7px!important;bottom:-6px!important;background:radial-gradient(circle at 7px 0,var(--awn) 6px,transparent 6.5px) 0 0/14px 7px repeat-x!important}
.mk-awn::before{content:"";position:absolute;top:22px;left:4px;width:4px;height:44px;background:#c9a06a;box-shadow:96px 0 0 #c9a06a}
.mk-own{top:18px!important;width:40px!important;height:40px!important;margin-left:-20px!important}
.mk-cnt{left:4px!important;right:4px!important;height:18px!important;background:#d0a46c!important;box-shadow:inset 0 -4px 0 #b98a52,inset 0 2px 0 #e2bb88!important}
.mk-pot{position:absolute;left:10px;bottom:16px;width:12px;height:10px;border-radius:2px;background:#b5734a}
.mk-pot::before{content:"";position:absolute;left:-2px;top:-9px;width:16px;height:10px;border-radius:7px 7px 3px 3px;background:#7fb36a}
.mk-tent.is-big{width:96px!important;height:80px!important;flex:none}
.mk-tent.is-big .mk-own{width:44px!important;height:44px!important;margin-left:-22px!important}
.mk-tent.is-big .mk-awn::before{box-shadow:80px 0 0 #c9a06a}
.mk-sheet{padding:12px!important;border-radius:18px!important}
.mks-top{display:flex;gap:10px;align-items:flex-start}
.mks-r{flex:1;min-width:0}
.mks-h b .pxi{width:14px;height:14px;color:#e0a800}
.mks-who{margin:2px 0 6px!important;font-size:10.5px!important;gap:4px!important}.mks-who .pxi{width:12px;height:12px}.mks-sep{color:#ccc}
.mks-items{gap:5px!important}.mks-it{padding:5px 3px!important;border-radius:10px!important}
.mks-acts{margin-top:10px!important}.mks-b{padding:8px 0!important;border-radius:999px!important}
.mk-fab{padding:8px 18px!important;background:var(--accent-point)!important;color:var(--on-accent)!important}
#mkShopOv .mko{padding:14px!important;border-radius:20px!important}
.mko-top{display:flex;gap:10px;align-items:flex-start}
.mko-r{flex:1;min-width:0}
.mko-h{display:flex;align-items:center;gap:6px}.mko-h b{flex:1;display:inline-flex;align-items:center;gap:4px;font-size:13.5px}.mko-h .pxi{width:14px;height:14px;color:#e0a800}
.mko-x{flex:none;min-height:0!important;padding:2px 4px!important;border:0!important;background:none!important;box-shadow:none!important;font-size:14px!important;color:#666!important}
.mko-say{position:relative;margin:4px 0 0;padding:7px 10px;border:1px solid #E6E6E6;border-radius:12px;background:#fff;font-size:11px;line-height:1.4}
.mko-say::before{content:"";position:absolute;left:-6px;bottom:8px;border:6px solid transparent;border-right-color:#E6E6E6;border-left:0}
.mko-tabs{display:flex;gap:4px;margin:12px 0 4px}
.mko-tabs button{flex:1;min-height:0!important;padding:7px 0!important;border:0!important;border-radius:999px!important;background:#f1f1f1!important;box-shadow:none!important;font-size:11.5px!important;color:#555!important}
.mko-tabs button[aria-selected=true]{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
#mkShopOv .mko-l{gap:6px!important;margin-top:8px!important}
#mkShopOv .mko-l li{padding:8px!important;border:1px solid #EEE!important;border-radius:14px!important;gap:10px!important}
#mkShopOv .mko-im{width:52px!important;height:52px!important;border-radius:10px!important}
#mkShopOv .mko-n{gap:3px}#mkShopOv .mko-n b{font-size:12.5px}
#mkShopOv .mko-p{font-size:12px!important}
#mkShopOv .mko-b.is-buy{padding:7px 12px!important}
.mko-info{margin:10px 0 0;display:grid;gap:0}.mko-info div{display:flex;justify-content:space-between;padding:9px 2px;border-bottom:1px solid #F0F0F0;font-size:12px}.mko-info dt{color:#888}.mko-info dd{margin:0;font-weight:700}
.mko-foot{display:flex;align-items:center;justify-content:center;gap:5px;margin:10px 0 0;padding:7px 0;border-radius:999px;background:#f5f5f5;font-size:10.5px;color:#666}.mko-foot .pxi{width:12px;height:12px}
.mko-sec{margin:12px 2px 0;font-size:12px;font-weight:700}
.mkm-up{display:flex;flex-wrap:wrap;gap:6px;align-items:center}`;document.head.appendChild(st2)}
{const st3=document.createElement('style');st3.textContent=`
/* v318 광장 디테일: 계단 · 나무 · 고양이 · 안내 배너 */
#cfMkt .mk-ban{display:flex;align-items:center;gap:6px;margin:0 0 10px;padding:7px 12px;border-radius:999px;background:color-mix(in srgb,var(--accent-point) 16%,#fff);font-size:11px;color:#444}
#cfMkt .mk-ban .pxi{width:14px;height:14px;flex:none}#cfMkt .mk-ban span{flex:1}
#cfMkt .mk-bcat{flex:none;width:26px;height:26px;object-fit:contain;image-rendering:pixelated;margin:-6px 0}
.mk-row{grid-template-columns:1fr 46px 1fr!important;gap:4px!important}
.mk-mid{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-height:100%}
.mk-stairs{display:block;width:40px;height:44px;background:repeating-linear-gradient(180deg,#e8e2d6 0 7px,#c8c0b2 7px 9px);border-radius:3px 3px 0 0}
.mk-walker{width:30px;height:34px;object-fit:contain;image-rendering:pixelated;margin-bottom:-4px;position:relative;z-index:1}
.mk-mid .mk-say{position:static!important;transform:none!important;margin:0 0 4px;white-space:nowrap}
.mk-tree{position:absolute;bottom:6px;width:30px;height:34px;border-radius:50% 50% 45% 45%;background:#8dc277;box-shadow:inset -4px -4px 0 #74ad62;z-index:0}
.mk-tree.l{left:-8px}.mk-tree.r{right:-8px}
.mk-tree::after{content:"";position:absolute;left:13px;bottom:-6px;width:5px;height:8px;background:#9b7653}
.mk-lamp{z-index:1}
.mk-stall{position:relative;z-index:1}
.mk-own img{image-rendering:auto}
.mk-pet{position:absolute;right:10px;bottom:14px;width:22px;height:22px;object-fit:contain;image-rendering:pixelated;z-index:2}
.mk-tent.is-big .mk-pet{right:6px;width:24px;height:24px}
.mk-town{height:44px!important;background:
  linear-gradient(#c9b8de,#c9b8de) 50% 100%/12% 44px no-repeat,linear-gradient(#f2e8d6,#f2e8d6) 50% 100%/24% 28px no-repeat,
  linear-gradient(#e8a97c,#e8a97c) 12% 100%/16% 22px no-repeat,linear-gradient(#f2e8d6,#f2e8d6) 13% 100%/14% 15px no-repeat,
  linear-gradient(#e8a97c,#e8a97c) 88% 100%/16% 24px no-repeat,linear-gradient(#f2e8d6,#f2e8d6) 87% 100%/14% 16px no-repeat,
  linear-gradient(#93c47d,#93c47d) 0 100%/100% 8px no-repeat!important}
.mk-town::before{content:"";position:absolute;left:50%;bottom:30px;margin-left:-6px;width:12px;height:12px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #a996c4}`;document.head.appendChild(st3)}
{const st4=document.createElement('style');st4.textContent=`
/* v319 광장 다시 그리기 (참고 이미지 구성) */
#cfMkt .mk-ban{display:none!important}
.mk-plaza{padding:0!important;background:#eadfd8!important;border-radius:18px!important}
.mk-sky{height:96px!important;margin:0!important;background:linear-gradient(#a9dcf7,#d9effb)!important}
.mk-sky i{background:#fff!important}
.mk-town{height:52px!important;background:linear-gradient(#a8d58a,#a8d58a) 0 100%/100% 10px no-repeat!important}
.mk-town::before,.mk-town::after{display:none!important}
.mk-town b{position:absolute;bottom:8px;display:block;background:#f3ead8}
.mk-town .d1{left:20%;width:44px;height:22px}.mk-town .d1::before{content:"";position:absolute;left:-2px;right:-2px;top:-16px;height:18px;border-radius:24px 24px 0 0;background:#f0a15f}
.mk-town .d2{left:36%;width:36px;height:18px}.mk-town .d2::before{content:"";position:absolute;left:-2px;right:-2px;top:-14px;height:16px;border-radius:20px 20px 0 0;background:#6f8fd6}
.mk-town .d3{left:62%;width:40px;height:16px}.mk-town .d3::before{content:"";position:absolute;left:-2px;right:-2px;top:-12px;height:14px;border-radius:22px 22px 0 0;background:#f08aa0}
.mk-town .tw{left:76%;width:20px;height:40px}.mk-town .tw::before{content:"";position:absolute;left:-3px;right:-3px;top:-10px;height:12px;clip-path:polygon(50% 0,100% 100%,0 100%);background:#e07b5a}
.mk-ter{position:relative;height:108px;background:linear-gradient(#93cf62,#93cf62) 0 0/100% 6px no-repeat}
.mk-wall{position:absolute;top:6px;bottom:0;width:calc(50% - 38px);background:radial-gradient(ellipse 9px 6px at 50% 50%,#d8d4ce 62%,#aaa59d 66%,transparent 72%) 0 0/20px 13px,radial-gradient(ellipse 9px 6px at 50% 50%,#d8d4ce 62%,#aaa59d 66%,transparent 72%) 10px 6.5px/20px 13px,#bdb7ae;box-shadow:inset 0 5px 0 #86c454}
.mk-wall.l{left:0}.mk-wall.r{right:0}
.mk-bigstairs{position:absolute;left:50%;top:0;bottom:0;width:76px;margin-left:-38px;background:repeating-linear-gradient(180deg,#f1ede6 0 9px,#cfc8bc 9px 11px);box-shadow:inset 6px 0 0 #d9d3c8,inset -6px 0 0 #d9d3c8}
.mk-bigtree{position:absolute;top:-62px;width:64px;height:58px;border-radius:50% 50% 45% 45%;background:#7cc35a;box-shadow:inset -8px -8px 0 #63a948,14px 10px 0 -6px #8fd06a;z-index:1}
.mk-bigtree::after{content:"";position:absolute;left:28px;bottom:-14px;width:10px;height:18px;background:#9b6b45}
.mk-bigtree.l{left:-10px}.mk-bigtree.r{right:-10px}
.mk-ban2{position:absolute;top:-34px;width:24px;height:34px;border-radius:2px 2px 8px 8px;background:#fbf2d8;display:flex;align-items:flex-start;justify-content:center;padding-top:5px;z-index:2;box-shadow:0 -6px 0 -3px #b7834f}
.mk-ban2::after{content:"";position:absolute;left:11px;top:-8px;width:3px;height:72px;background:#b7834f;z-index:-1}
.mk-ban2 .pxi{width:14px;height:14px;color:#c08a3a}
.mk-ban2.l{left:22%}.mk-ban2.r{right:22%}
.mk-fence{position:absolute;top:-12px;height:12px;width:22%;background:linear-gradient(#b98552,#b98552) 0 3px/100% 3px no-repeat,repeating-linear-gradient(90deg,#a8743f 0 4px,transparent 4px 22px)}
.mk-fence.l{left:24%}.mk-fence.r{right:24%}
.mk-row{grid-template-columns:1fr 50px 1fr!important;padding:16px 10px 14px!important;border:0!important;box-shadow:none!important;background:repeating-linear-gradient(90deg,rgba(0,0,0,.05) 0 1px,transparent 1px 30px),repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0 1px,transparent 1px 16px),#ece2dc;position:relative;margin-bottom:22px}
.mk-row::after{content:"";position:absolute;left:0;right:0;bottom:-22px;height:22px;background:radial-gradient(ellipse 9px 6px at 50% 50%,#d8d4ce 62%,#aaa59d 66%,transparent 72%) 0 0/20px 13px,radial-gradient(ellipse 9px 6px at 50% 50%,#d8d4ce 62%,#aaa59d 66%,transparent 72%) 10px 6.5px/20px 13px,#bdb7ae;box-shadow:inset 0 3px 0 #e6e0d6}
.mk-row.is-last{margin-bottom:0;min-height:60px}.mk-row.is-last::after{display:none}
.mk-tree,.mk-stairs{display:none!important}
.mk-lamp{bottom:10px!important;height:50px!important;width:4px!important;background:#4b4f57!important}
.mk-lamp::before{top:-12px!important;left:-5px!important;width:14px!important;height:14px!important;border-radius:4px 4px 2px 2px!important;background:#ffe38a!important;box-shadow:0 0 0 2px #4b4f57,0 0 10px 2px rgba(255,220,120,.6)!important}
.mk-lamp.l{left:8px!important}.mk-lamp.r{right:8px!important}
.mk-empty{grid-column:1/-1;justify-self:center;align-self:center;position:relative;margin:18px 0;padding:8px 18px;border-radius:14px;background:#fff8e6;font-size:12px;color:#444;box-shadow:0 1px 0 rgba(0,0,0,.06)}
.mk-empty::after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-top-color:#fff8e6;border-bottom:0}
.mk-bush{position:absolute;bottom:-6px;width:70px;height:34px;border-radius:40px 40px 0 0;background:#7cc35a;box-shadow:inset -8px -6px 0 #63a948;z-index:2}
.mk-bush.l{left:-14px}.mk-bush.r{right:-14px}
.mk-plaza{position:relative;overflow:hidden}
.mk-more{margin:8px auto 10px!important}`;document.head.appendChild(st4)}
{const st5=document.createElement('style');st5.textContent=`
/* v320 광장 배경 = 보내 주신 그림 (자르기만: 위 · 바닥 줄 · 바닥 타일 · 아래) */
.mk-plaza{background:#efe6e2!important}
.mk-bgtop,.mk-bgbot{display:block;width:100%;height:auto}
.mk-bgtop{margin-bottom:-2px}
.mk-imgrow{margin:0!important;padding:10px 10px 40px!important;background:url(img/market/row.jpg) center bottom/100% auto no-repeat,url(img/market/tile.jpg) center top/auto 32px repeat!important;box-shadow:none!important;border:0!important;min-height:120px}
.mk-imgrow::after{display:none!important}
.mk-imgrow .mk-lamp{display:none!important}
.mk-imgrow .mk-empty{margin:26px 0 6px!important;background:#fffbea!important;border:2px solid #efe3bf;color:#3d3a33!important;font-size:12.5px!important}
.mk-imgrow .mk-empty::after{border-top-color:#efe3bf!important}
.mk-bgbot{margin-top:-1px}`;document.head.appendChild(st5)}
{const st6=document.createElement('style');st6.textContent=`
/* v321 가판대 디자인 (참고 이미지): 위 그림의 계단 양옆 단 위에 4개 · 옆 깃발 · 진열 상자 · 고양이 */
.mk-topwrap{position:relative}
.mk-slot{position:absolute;width:44%;display:flex;justify-content:center;z-index:2}
.mk-slot.s0{left:1%;top:1%}.mk-slot.s1{right:1%;top:1%}
.mk-slot.s2{left:0;bottom:1%}.mk-slot.s3{right:0;bottom:1%}
.mk-slot .mk-stall{gap:1px!important}
.mk-slot .mk-sign{padding:3px 8px!important;font-size:9.5px!important;border-radius:9px!important;border:1.5px solid #e8dfcf}
.mk-slot .mk-sign::after{border-top-color:#fff!important}
.mk-slot .mk-tent{width:104px!important;height:66px!important;margin-top:3px!important}
.mk-slot .mk-nm{display:none}
.mk-say-top{position:absolute!important;left:50%!important;top:36%!important;transform:translate(-50%,-50%)!important;z-index:3}
.mk-awn{height:20px!important}
.mk-awn::before{top:20px!important;height:36px!important}
.mk-own{top:15px!important;width:36px!important;height:36px!important;margin-left:-18px!important}
.mk-flag{position:absolute;left:-10px;top:4px;width:18px;height:26px;border-radius:2px 2px 7px 7px;background:var(--awn);display:flex;align-items:flex-start;justify-content:center;padding-top:4px;z-index:3;box-shadow:0 -5px 0 -3px #8c6a45}
.mk-flag::after{content:"";position:absolute;left:7px;top:-6px;width:2px;height:60px;background:#8c6a45;z-index:-1}
.mk-flag .pxi{width:12px;height:12px;color:#fff}
.mk-tent.is-r .mk-flag{left:auto;right:-10px}
.mk-crate{position:absolute;left:6px;bottom:15px;width:22px;height:10px;border-radius:2px;background:#c0875a;box-shadow:inset 0 -3px 0 #a26f45}
.mk-crate::before{content:"";position:absolute;left:1px;right:1px;top:-6px;height:8px;border-radius:5px 5px 2px 2px;background:radial-gradient(circle at 4px 4px,#7fbf5a 3.5px,transparent 4px) 0 0/7px 8px repeat-x}
.mk-tent.is-r .mk-crate{left:auto;right:30px}
.mk-pot{display:none!important}
.mk-pet{right:8px!important;bottom:13px!important;width:20px!important;height:20px!important}
.mk-tent.is-r .mk-pet{right:auto!important;left:8px!important}
.mk-tent.is-big .mk-flag{display:none}`;document.head.appendChild(st6)}
{const st7=document.createElement('style');st7.textContent=`
/* v322 가판대가 땅에 서게: 위 단 = 그림의 위쪽 잔디 선(위에서 53%) · 아래 단 = 바닥(아래에서 4%) · 바닥 줄 = 돌담 바로 위 */
.mk-slot.s0,.mk-slot.s1{top:auto!important;bottom:47%!important}
.mk-slot.s2,.mk-slot.s3{top:auto!important;bottom:3.5%!important}
.mk-slot .mk-stall,.mk-imgrow .mk-stall{justify-content:flex-end}
.mk-slot .mk-tent .mk-cnt,.mk-imgrow .mk-tent .mk-cnt{bottom:0!important}
.mk-imgrow{padding-bottom:36px!important;align-items:end}
.mk-imgrow .mk-mid{align-self:end}`;document.head.appendChild(st7)}
{const st8=document.createElement('style');st8.textContent=`
/* v323 가판대 = 보내 주신 가판대 그림 (자르기 · 크기만) · 주인 캐릭터는 진열대 뒤에 */
.mk-st2{position:relative;display:block;width:100%;max-width:150px;aspect-ratio:300/232;margin-top:2px}
.mk-st2-img{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;-webkit-user-select:none;user-select:none}
.mk-st2-own{position:absolute;left:35%;width:30%;bottom:22%;height:40%;z-index:1;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.mk-st2-own img{width:100%;height:100%;object-fit:contain;object-position:bottom}
.mk-st2.is-big{width:112px;max-width:112px;flex:none}
.mk-imgrow{grid-template-columns:1fr 34px 1fr!important;padding:12px 8% 34px!important;min-height:150px!important}
.mk-imgrow .mk-stall{width:100%}
.mk-imgrow .mk-sign{margin-bottom:-4px;position:relative;z-index:3}
.mk-mid .mk-say{font-size:9px!important;padding:2px 6px!important}
.mk-stall.on .mk-st2-img{filter:drop-shadow(0 0 3px var(--accent-point))}`;document.head.appendChild(st8)}
{const st9=document.createElement('style');st9.textContent=`
/* v325 가판대 이름은 가판대 간판 안에 · 위 말풍선(이름 · 최저가) 없애기 */
.mk-st2-nm{position:absolute;left:41%;width:29.5%;top:9.6%;height:8.2%;z-index:3;display:block;text-align:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:0 2px;box-sizing:border-box;font-size:8px;font-weight:700;color:#5b3d22;line-height:1.45;letter-spacing:-.03em;pointer-events:none}
.mk-st2-nm.is-long{font-size:6.5px}
.mk-st2.is-big .mk-st2-nm{font-size:7px}.mk-st2.is-big .mk-st2-nm.is-long{font-size:5.5px}
.mk-imgrow{padding-top:6px!important;min-height:120px!important}
.mk-stall.on .mk-st2-nm{color:#2c5d00}`;document.head.appendChild(st9)}
{const s10=document.createElement('style');s10.textContent=`
/* v326 상점 안 상품 = 카드 (그림 · 이름 · 가격 · 구매하기) */
#mkShopOv .mko-grid{display:grid!important;grid-template-columns:repeat(3,1fr);gap:8px!important;max-height:56vh}
#mkShopOv .mko-grid li.mko-card{flex-direction:column;align-items:center;gap:4px!important;padding:10px 6px 8px!important;border:1px solid #EEE!important;border-radius:16px!important;background:#fafafa}
#mkShopOv .mko-card .mko-im{width:100%!important;height:64px!important;border-radius:10px!important;background:none!important}
#mkShopOv .mko-card .mko-im img{object-fit:contain}
#mkShopOv .mko-card .mko-n{align-items:center;text-align:center;gap:2px}
#mkShopOv .mko-card .mko-n b{font-size:12px}
#mkShopOv .mko-card .mko-p{justify-content:center;font-size:12px!important}
#mkShopOv .mko-card .mko-p img{width:12px;height:14px}
#mkShopOv .mko-card .mko-b{margin-top:2px;padding:5px 10px!important;font-size:10.5px!important}`;document.head.appendChild(s10)}
{const s11=document.createElement('style');s11.textContent=`
/* v327 판매자 줄 · 상점 안 이름 말풍선 없애기 */
#mkSheet .mks-who,#mkShopOv .mks-who,#mkShopOv .mko-say{display:none!important}
#mkSheet .mks-h{margin-bottom:6px}`;document.head.appendChild(s11)}
{const s12=document.createElement('style');s12.textContent=`
/* v328 상점 창: 「영업 중」 줄 훨씬 작게 · 상품 카드도 작게 (한 줄 4개) */
#mkShopOv .mko-foot{display:inline-flex!important;width:auto!important;margin:8px auto 0!important;padding:2px 8px!important;background:none!important;font-size:9.5px!important;color:#999!important;gap:3px!important}
#mkShopOv .mko-body{display:flex;flex-direction:column}
#mkShopOv .mko-foot .pxi{width:10px!important;height:10px!important}
#mkShopOv .mko-grid{grid-template-columns:repeat(4,1fr)!important;gap:6px!important}
#mkShopOv .mko-grid li.mko-card{padding:6px 4px!important;border-radius:12px!important;gap:2px!important}
#mkShopOv .mko-card .mko-im{height:44px!important}
#mkShopOv .mko-card .mko-n b{font-size:10.5px!important}
#mkShopOv .mko-card .mko-p{font-size:10.5px!important}
#mkShopOv .mko-card .mko-p img{width:10px!important;height:12px!important}
#mkShopOv .mko-card .mko-b{padding:3px 8px!important;font-size:9.5px!important}`;document.head.appendChild(s12)}
/* 이벤트 (기존 클릭 처리보다 먼저 받아요) */
window.addEventListener('click',e=>{const ov=$('#mkMyOv');if(!ov||!ov.classList.contains('on')||!ov.contains(e.target))return;
  const t=e.target.closest('[data-mkmenu],[data-mkpe],[data-mkpecancel],[data-mkrecall],[data-mkcat],[data-mkupgo],[data-mkput],[data-mkpub]');
  if(!t){if(MKM.menu&&!e.target.closest('.mkm-pop')){MKM.menu='';MKM.arm='';mkmPaint()}return}
  e.preventDefault();e.stopImmediatePropagation();if(t.disabled)return;const D=t.dataset;
  if(D.mkmenu!==undefined){MKM.menu=MKM.menu===D.mkmenu?'':D.mkmenu;MKM.arm='';MKM.edit='';mkSfx('tap');mkmPaint();return}
  if(D.mkpe!==undefined){if(MKM.busy[D.mkpe])return;MKM.edit=D.mkpe;MKM.menu='';MKM.arm='';mkSfx('tap');mkmPaint();return}
  if(D.mkpecancel!==undefined){MKM.edit='';mkmPaint();return}
  if(D.mkput!==undefined){const [type,ref]=splitK(D.mkput);const x=mkStallItem(type,ref);x.on=x.on===false;myStallSave();MKM.menu='';mkSfx('tap');toast(x.on?'다시 진열했어요':'숨겼어요 · 광장에 안 보여요');if(type==='rc')mkPub();mkmPaint();mkPaint();return}
  if(D.mkrecall!==undefined){mkRecall(D.mkrecall);return}
  if(D.mkcat!==undefined){if(t.getAttribute('aria-disabled')==='true'){mkSfx('error');toast('펫 판매는 곧 열려요');return}if(MKM.cat!==D.mkcat){MKM.cat=D.mkcat;MKM.upPr=null;MKM.src='';mkSfx('tap');mkmPaint()}return}
  if(D.mkupgo!==undefined){mkUpGo();return}
  if(D.mkpub!==undefined){try{ls('fridge-chef-roompub','1')}catch(x){}mkPub();mkSfx('success');toast('내 홈피를 공개했어요 · 이제 레시피가 시장에 보여요');mkmPaint();return}},true);
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('#mkMyOv form');if(!f)return;e.preventDefault();e.stopImmediatePropagation();
  if(f.dataset.mkpef!==undefined)mkPriceSave(f);else if(f.dataset.mktf!==undefined)mkTtSave(false)},true);
document.addEventListener('input',e=>{const i=e.target;if(!i||!i.closest||!i.closest('#mkMyOv'))return;
  if(i.id==='mkTitle'){mkTtInput(i);return}
  if(i.id==='mkUpPr'){MKM.upPr=i.value;const ok=prOk(i.value),er=$('#mkUpErr'),b=$('#mkMyOv [data-mkupgo]');if(er)er.hidden=ok;if(b){const c=MKM.cat;b.disabled=!ok||MKM.upBusy||c==='pet'||(c==='rc'&&!$('#mkUpRc'))||(INVK(c)&&!MKM.src)}return}
  const pf=i.closest('.mkm-pe');if(pf){const er=pf.querySelector('.mkm-err'),ok=prOk(i.value);er.hidden=ok;if(!ok)er.textContent=`0 이상 숫자로 적어 주세요`;pf.querySelector('[type=submit]').disabled=!ok}},true);
document.addEventListener('focusout',e=>{if(e.target&&e.target.id==='mkTitle'&&mkmOn())mkTtSave(true)},true);
document.addEventListener('keydown',e=>{if(!mkmOn())return;if(e.key==='Escape'&&(MKM.edit||MKM.menu)){e.stopPropagation();MKM.edit='';MKM.menu='';mkmPaint()}},true);
/* 영업 중을 바꾸면 홈피(레시피 판매 목록)도 새로 */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#mkMyOv [data-mkopen]'))setTimeout(mkPub,0)});
/* 키보드가 올라와도 창이 가려지지 않게 */

document.addEventListener('focusin',e=>{const i=e.target;if(!i||!i.closest||!i.closest('#mkMyOv')||!/INPUT|SELECT/.test(i.tagName))return;setTimeout(()=>{try{i.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(x){}},320)});
/* 갤러리가 새로 오면 (입력 중이 아닐 때만) 창도 새로 */
{const _grK=galRender;galRender=function(){const r=_grK.apply(this,arguments);try{if(mkmOn()&&!mkmTyping()&&!MKM.edit)mkmPaint()}catch(e){}return r}}

/* ── 레시피는 홈피가 아니라 「내 가게」에서 팔아요 ── */
/* 가판대를 닫거나 숨긴 레시피는 홈피 공개 데이터(rcp · soc)에서 빠져요 */
{const _mrdM=myRoomData;myRoomData=function(){const d=_mrdM.apply(this,arguments);try{const S=myStall();if(d.rcp){const hid=new Set(S.items.filter(x=>x.type==='rc'&&x.on===false).map(x=>x.ref));
  Object.keys(d.rcp).forEach(k=>{if(!S.isOpen||hid.has(k))delete d.rcp[k]});if(!Object.keys(d.rcp).length)delete d.rcp;
  if(Array.isArray(d.soc)){d.soc=d.soc.filter(s=>{const u=shUnpack({rc:s});const k=u&&u.r?rcsKey(u.r):'';return !!(k&&d.rcp&&k in d.rcp)});if(!d.soc.length)delete d.soc}}else if(d.soc)delete d.soc}catch(e){}return d}}
/* 다른 사람 가게: 공개 홈피에 올라온 판매 레시피 */
let MK_ROOMS=[],MK_ROOMS_AT=0;
async function mkRoomsLoad(){if(Date.now()-MK_ROOMS_AT<60000)return;MK_ROOMS_AT=Date.now();try{const be=await backend();if(!be||typeof be.roomList!=='function')return;const L=await be.roomList();
  MK_ROOMS=(L||[]).filter(r=>r&&r.owner&&r.rcp&&Object.keys(r.rcp).length&&r.soc&&r.soc.length);if(MK_ROOMS.length&&typeof SHOP_T!=='undefined'&&SHOP_T==='mkt')mkPaint()}catch(e){}}
function mkRcItems(r){const out=[];(r.soc||[]).forEach(s=>{const u=shUnpack({rc:s});if(!u||!u.r)return;const k=rcsKey(u.r);if(!(k in r.rcp))return;
  out.push({tradeId:'rc:'+String(r.owner).slice(0,30)+':'+k.slice(0,40),type:'rc',ref:k,name:String(u.r.name||'레시피'),img:'',price:Number.isInteger(r.rcp[k])?r.rcp[k]:CO_PRICE.rc,ts:0,buys:0,rc:s,r:u.r,owner:r.owner})});return out}
{const _ms=mkStalls;mkStalls=function(){const L=_ms();try{const me=typeof GAL_UID!=='undefined'?GAL_UID:'';MK_ROOMS.forEach(r=>{if(r.owner===me)return;const its=mkRcItems(r);if(!its.length)return;
  let s=L.find(x=>x.uid===r.owner);if(!s){s={id:'u:'+r.owner,uid:r.owner,nick:String(r.nick||'익명').slice(0,10),code:r.code||'',items:[],sample:false,ava:r.ava||''};L.push(s)}
  if(!s.code)s.code=r.code||'';if(!s.ava&&r.ava)s.ava=r.ava;s.items.push(...its);s.min=Math.min(...s.items.map(i=>i.price));s.title=`${s.nick}네 ${[...new Set(s.items.map(i=>kindNm[i.type]))].join(' · ')}`})}catch(e){}return L}}
{const _mp=mkPaint;mkPaint=function(){const r=_mp.apply(this,arguments);mkRoomsLoad();return r}}
function mkRcFind(id){for(const r of MK_ROOMS){const it=mkRcItems(r).find(i=>i.tradeId===id);if(it)return it}return null}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mkrcbuy]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
  if(vis()){toast('내 홈피로 돌아와서 사 주세요');return}if(MK_BUSY.has(b.dataset.mkrcbuy))return;const it=mkRcFind(b.dataset.mkrcbuy);if(!it){toast('판매가 끝난 레시피예요');return}
  const have=typeof rdHave==='function'&&rdHave(it.r);if(have){mkSfx('select');$('#mkShopOv').classList.remove('on');MK_SEL='';try{mkSheetPaint()}catch(z){}try{igOpenRecipe(have.id)}catch(x){}return}
  const x={r:it.r,rc:it.rc},key='rc:'+igHash(it.rc);if(CO.own.gal[key]){coRcTake(x);mkAfterBuy();return}
  coAsk(b,`'${String(it.name).slice(0,20)}' 사기`,it.price,()=>{MK_BUSY.add(it.tradeId);setTimeout(()=>MK_BUSY.delete(it.tradeId),4000);CO.own.gal[key]=1;coSave();try{coRcTake(x)}catch(z){}
    if(it.price>0&&typeof ibSend==='function'){try{ibSend(it.owner,{kind:'sale',gk:'rc',gid:it.ref.slice(0,40),amt:it.price}).catch(()=>{})}catch(z){}}mkAfterBuy()})},true);
function mkAfterBuy(){try{if($('#mkShopOv').classList.contains('on'))mkShopOpen(MKO_ID)}catch(z){}try{mkSheetPaint()}catch(z){}}
/* 레시피 상세의 「레시피 팔기 · 내 미니홈피에서 팔기」는 없애요 (팔기는 자유시장 › 내 노점상에서) */
{const _rdM=renderDetail;renderDetail=function(){const r=_rdM.apply(this,arguments);try{const D=$('#detail');if(D){D.querySelectorAll('.dl-sell,.rcs-row').forEach(x=>x.remove());const a=D.querySelector('.dl-acts');a&&a.style.setProperty('--n',a.children.length)}}catch(e){}return r}}

{const s13=document.createElement('style');s13.textContent=`/* v330 내 노점상 관리 창 */
#mkMyOv .mko{display:flex!important;flex-direction:column;padding:0!important;border-radius:20px!important;overflow:hidden;max-height:calc(var(--mk-vh,100dvh) - env(safe-area-inset-top) - 80px)!important;width:min(420px,calc(100vw - 24px))}
#mkMyOv .mko-body{display:flex;flex-direction:column;flex:1;min-height:0}
#mkMyOv .mkm-hd{flex:none;padding:14px 16px 6px}
#mkMyOv .mkm-top{display:flex;align-items:center;justify-content:space-between;margin:0 0 10px}
#mkMyOv .mkm-top b{display:inline-flex;align-items:center;gap:6px;font-size:15px}
#mkMyOv .mkm-top .pxi{width:18px;height:18px}
#mkMyOv .mkm-x{min-height:44px!important;min-width:44px;margin:-10px -10px -10px 0;font-size:12px!important}
#mkMyOv .mkm-meta{display:flex;gap:8px;align-items:center}
#mkMyOv .mkm-sw{flex:none;display:inline-flex;align-items:center;gap:7px;min-height:44px!important;padding:0 12px 0 8px!important;border:1px solid #E6E6E6!important;border-radius:999px!important;background:#fff!important;box-shadow:none!important;font-size:12px!important;white-space:nowrap;color:#777!important}
#mkMyOv .mkm-sw i{position:relative;width:34px;height:20px;border-radius:999px;background:#E2E2E2;transition:background .15s}
#mkMyOv .mkm-sw i::after{content:'';position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:4px;background:#fff;transition:transform .15s}
#mkMyOv .mkm-sw.on{border-color:color-mix(in srgb,var(--accent-point) 70%,#fff)!important;color:#222!important;font-weight:700}
#mkMyOv .mkm-sw.on i{background:var(--accent-point)}#mkMyOv .mkm-sw.on i::after{transform:translateX(14px)}
#mkMyOv .mkm-tt{flex:1;min-width:0;display:flex;align-items:center;gap:6px;min-height:44px;padding:0 4px 0 12px;border:1px solid #E6E6E6;border-radius:12px;background:#fff}
#mkMyOv .mkm-tt:focus-within{border-color:var(--accent-point)}#mkMyOv .mkm-tt.is-err{border-color:#f2a3a3}
#mkMyOv .mkm-tt input{flex:1;min-width:0;height:40px!important;min-height:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:16px!important;outline:0}
#mkMyOv .mkm-cnt{flex:none;font-size:10px;color:#aaa}
#mkMyOv .mkm-btn{flex:none;min-height:36px!important;padding:0 12px!important;border:1px solid #E6E6E6!important;border-radius:10px!important;background:#fff!important;box-shadow:none!important;font-size:12px!important;white-space:nowrap;color:#444!important}
#mkMyOv .mkm-btn.is-buy{border-color:transparent!important;background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
#mkMyOv .mkm-btn:disabled{opacity:.4}
#mkMyOv .mkm-hint{margin:5px 2px 0;font-size:10.5px;color:#999;min-height:14px}#mkMyOv .mkm-hint.is-err{color:#d65a5a}
#mkMyOv .mkm-warn{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 0;padding:8px 10px;border-radius:10px;background:#fff8e6;font-size:11px;color:#8a6d1f}
#mkMyOv .mkm-scroll{flex:1;min-height:80px;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:4px 16px 12px}
#mkMyOv .mko-sec{margin:6px 2px 8px;font-size:12px;font-weight:700}#mkMyOv .mko-sec em{font-style:normal;font-weight:400;color:#aaa}
#mkMyOv .mkm-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
#mkMyOv .mkm-row{position:relative;display:grid;grid-template-columns:44px minmax(0,1fr) auto 44px;align-items:center;gap:8px;padding:6px 2px 6px 6px;border:1px solid #EFEFEF;border-radius:14px;background:#fff}
#mkMyOv .mkm-row.is-off{background:#FAFAFA}#mkMyOv .mkm-row.is-off .mko-im,#mkMyOv .mkm-row.is-off .mkm-info b{opacity:.5}
#mkMyOv .mkm-row .mko-im{width:44px!important;height:44px!important;border-radius:10px;background:#F6F6F6;display:flex;align-items:center;justify-content:center;overflow:hidden}
#mkMyOv .mkm-row .mko-im img{width:100%;height:100%;object-fit:contain}#mkMyOv .mkm-row .mko-im .pxi{width:22px;height:22px}
#mkMyOv .mkm-info{display:flex;flex-direction:column;gap:3px;min-width:0}
#mkMyOv .mkm-info b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mkMyOv .mkm-info em{display:flex;align-items:center;gap:5px;font-style:normal;font-size:10px;color:#999;white-space:nowrap;overflow:hidden}
#mkMyOv .mkm-badge{flex:none;padding:1px 6px;border-radius:6px;background:#EEE;color:#888;font-size:9.5px}
#mkMyOv .mkm-badge.on{background:color-mix(in srgb,var(--accent-point) 45%,#fff);color:#3d4a00}
#mkMyOv .mkm-prb{display:inline-flex;align-items:center;gap:3px;min-height:44px!important;padding:0 8px!important;border:0!important;border-radius:10px!important;background:#F6F6F6!important;box-shadow:none!important;font-size:12.5px!important;white-space:nowrap;color:#222!important}
#mkMyOv .mkm-prb img{width:11px;height:13px}
#mkMyOv .mkm-pen{width:9px;height:9px;margin-left:1px;background:linear-gradient(135deg,transparent 30%,#aaa 30% 70%,transparent 70%);opacity:.8}
#mkMyOv .mkm-kebab{width:44px;height:44px;min-height:0!important;padding:0!important;border:0!important;border-radius:10px!important;background:none!important;box-shadow:none!important;display:flex;align-items:center;justify-content:center}
#mkMyOv .mkm-kebab i{width:4px;height:4px;background:#888;box-shadow:0 -7px 0 #888,0 7px 0 #888}
#mkMyOv .mkm-kebab[aria-expanded=true]{background:#F2F2F2!important}
#mkMyOv .mkm-pop{position:absolute;right:6px;top:calc(100% - 4px);z-index:3;display:flex;flex-direction:column;min-width:150px;padding:4px;border:1px solid #EAEAEA;border-radius:12px;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.08)}
#mkMyOv .mkm-pop button{min-height:44px!important;padding:0 12px!important;border:0!important;border-radius:8px!important;background:none!important;box-shadow:none!important;text-align:left;font-size:12.5px!important;white-space:nowrap;color:#333!important}
#mkMyOv .mkm-pop button:active{background:#F5F5F5!important}
#mkMyOv .mkm-pop .is-del{color:#d65a5a!important}#mkMyOv .mkm-pop .is-arm{background:#fdeeee!important;font-weight:700}
#mkMyOv .mkm-pe{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:4px 2px 2px}
#mkMyOv .mkm-pr{display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:0 10px;border:1px solid #E3E3E3;border-radius:10px;background:#fff}
#mkMyOv .mkm-pr:focus-within{border-color:var(--accent-point)}
#mkMyOv .mkm-pr img{width:11px;height:13px}
#mkMyOv .mkm-pr input{width:56px!important;height:36px!important;min-height:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;font-size:16px!important;outline:0}
#mkMyOv .mkm-pe .mkm-pr{flex:1}#mkMyOv .mkm-pe .mkm-pr input{width:100%!important}
#mkMyOv .mkm-err{flex-basis:100%;margin:2px 2px 0;font-size:10.5px;color:#d65a5a}
#mkMyOv .mkm-spin{display:inline-block;width:10px;height:10px;border:2px solid #ccc;border-top-color:#666;border-radius:50%;animation:mkmSpin .7s linear infinite}
@keyframes mkmSpin{to{transform:rotate(360deg)}}
#mkMyOv .mkm-row.is-skel .mko-im,#mkMyOv .mkm-row.is-skel .mkm-info b,#mkMyOv .mkm-row.is-skel .mkm-info em,#mkMyOv .mkm-sk{background:linear-gradient(90deg,#F1F1F1 25%,#F8F8F8 50%,#F1F1F1 75%);background-size:200% 100%;animation:mkmSk 1.2s ease-in-out infinite;border-radius:6px}
#mkMyOv .mkm-row.is-skel .mkm-info b{height:12px;width:60%}#mkMyOv .mkm-row.is-skel .mkm-info em{height:9px;width:40%}#mkMyOv .mkm-sk{width:56px;height:28px}
@keyframes mkmSk{to{background-position:-200% 0}}
#mkMyOv .mkm-empty{display:flex;flex-direction:column;align-items:center;gap:4px;padding:26px 0;color:#999;font-size:11px}
#mkMyOv .mkm-empty b{font-size:12.5px;color:#666}#mkMyOv .mkm-empty .pxi{width:26px;height:26px;opacity:.5}
#mkMyOv .mkm-bar{position:sticky;bottom:0;flex:none;padding:10px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #F0F0F0;background:#fff}
#mkMyOv .mkm-cats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:3px;border:1px solid #EEE;border-radius:12px}
#mkMyOv .mkm-cat{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:44px!important;padding:2px 0!important;border:0!important;border-radius:9px!important;background:none!important;box-shadow:none!important;font-size:10.5px!important;white-space:nowrap;color:#666!important}
#mkMyOv .mkm-cat .pxi{width:14px;height:14px}
#mkMyOv .mkm-cat.on{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
#mkMyOv .mkm-cat.is-soon{opacity:.38}
#mkMyOv .mkm-what{margin:7px 2px;font-size:10.5px;color:#999;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mkMyOv .mkm-sel{display:block;width:100%;min-height:40px!important;margin:7px 0;padding:0 10px!important;border:1px solid #E3E3E3!important;border-radius:10px!important;background:#fff!important;font-size:16px!important}
#mkMyOv .mkm-go{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center}
#mkMyOv .mkm-pr-up{min-height:44px}#mkMyOv .mkm-pr-up span{font-size:11px;color:#999;margin-right:2px;white-space:nowrap}#mkMyOv .mkm-pr-up input{flex:1;width:100%!important}
#mkMyOv .mkm-upb{display:inline-flex;align-items:center;gap:5px;min-height:44px!important;padding:0 20px!important;border:0!important;border-radius:12px!important;background:var(--accent-point)!important;color:var(--on-accent)!important;box-shadow:none!important;font-size:13px!important;font-weight:700;white-space:nowrap}
#mkMyOv .mkm-upb:disabled{opacity:.4}#mkMyOv .mkm-upb .pxi{width:13px;height:13px}
#mkMyOv .mkm-bar .mkm-err{margin-top:6px}
`;document.head.appendChild(s13)}
{const s14=document.createElement('style');s14.textContent=`
/* v330 가판대 카드: 물건 바로 사기 */
#mkSheet .mks-items{max-height:min(38vh,260px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-bottom:2px}
#mkSheet .mks-it{gap:3px!important;padding:6px 4px 5px!important}
#mkSheet .mks-buy{width:100%;min-height:30px!important;margin-top:2px;padding:0!important;border:0!important;border-radius:8px!important;background:#F1F1F1!important;box-shadow:none!important;font-size:11px!important;white-space:nowrap;color:#666!important}
#mkSheet .mks-buy.is-buy{background:var(--accent-point)!important;color:var(--on-accent)!important;font-weight:700}
#mkSheet .mks-buy:disabled{opacity:.6}
#mkSheet .mks-acts{grid-template-columns:1fr!important}
#mkMyOv .mkm-info em{font-size:9.5px}`;document.head.appendChild(s14)}

/* ── v331 시장을 지금 보고 있는 사람만 광장에 (가짜 구경꾼 없음) ──
   시장 화면이 보이는 동안: 내 자리 쓰기(mkhere/{uid}) · 45초마다 살아있음 · 2분 넘게 소식 없는 사람은 빠져요 · 나가면 지워요 */
const MKH={on:false,L:[],un:null,beat:0,re:0,be:null,sig:''};
function mkHereList(){const now=Date.now(),seen=new Set();return MKH.L.filter(p=>p&&p.uid&&now-p.ts<120000&&!seen.has(p.uid)&&seen.add(p.uid))}
function mkWalkers(ri,nRows){const L=mkHereList(),k=Math.max(1,nRows);return L.filter((p,j)=>j%k===ri).slice(0,3).map(p=>`<span class="mk-who"><span class="mk-say">${esc(p.nick||'익명')}</span><img class="mk-walker" src="${esc(p.ava||'img/default-char.png')}" alt=""></span>`).join('')}
function mkHereSoft(){const sig=mkHereList().map(p=>p.uid+(p.ava||'').length).join(',');if(sig===MKH.sig)return;MKH.sig=sig;mkPaint()}
async function mkHereStart(){if(MKH.on)return;MKH.on=true;try{const be=await backend();if(!MKH.on||!be||typeof be.mkHere!=='function'){return}MKH.be=be;
  const ava=(typeof MYAVA==='object'&&MYAVA&&MYAVA.img)||'';/* v443 수감 중이면 시장에 내 캐릭터를 안 올려요 */const jl=()=>typeof window.jailOn==='function'&&window.jailOn();if(!jl())be.mkHere({nick:String(typeof NICK!=='undefined'&&NICK||'나'),ava}).catch(()=>{});
  MKH.beat=setInterval(()=>{if(!jl())be.mkHereBeat().catch(()=>{})},45000);
  const sub=()=>{try{MKH.un&&MKH.un()}catch(e){}try{MKH.un=be.mkHereWatch(L=>{MKH.L=L||[];mkHereSoft()},()=>{MKH.L=[];mkHereSoft()})}catch(e){MKH.un=null}};
  sub();MKH.re=setInterval(()=>{sub();mkHereSoft()},60000)}catch(e){}}
function mkHereStop(){if(!MKH.on)return;MKH.on=false;clearInterval(MKH.beat);clearInterval(MKH.re);try{MKH.un&&MKH.un()}catch(e){}MKH.un=null;MKH.L=[];MKH.sig='';try{MKH.be&&MKH.be.mkHereDel().catch(()=>{})}catch(e){}}
function mkHereSync(){const P=$('#cfMkt');const show=!!(P&&!P.hidden&&P.offsetParent!==null&&document.visibilityState==='visible');show?mkHereStart():mkHereStop()}
setInterval(mkHereSync,3000);document.addEventListener('visibilitychange',mkHereSync);window.addEventListener('pagehide',mkHereStop);
{const _mpH=mkPaint;mkPaint=function(){const r=_mpH.apply(this,arguments);setTimeout(mkHereSync,0);return r}}
{const s15=document.createElement('style');s15.textContent=`
/* v331 접속자 */
.mk-imgrow .mk-mid{flex-direction:row!important;align-items:flex-end!important;justify-content:center;gap:2px}
.mk-who{display:flex;flex-direction:column;align-items:center;min-width:0}
.mk-who .mk-say{max-width:64px;overflow:hidden;text-overflow:ellipsis;font-size:9px!important;padding:2px 6px!important}
.mk-mid-empty{display:flex;justify-content:center;gap:4px;margin-top:6px}`;document.head.appendChild(s15)}
{const s16=document.createElement('style');s16.textContent=`
/* v333 가격 고칠 때: 올리기 줄 숨김 · 목록 칸 넉넉히 · 키보드가 올라와도 창 높이를 줄이지 않아요 */
#mkMyOv .mko{max-height:calc(100dvh - env(safe-area-inset-top) - 80px)!important}
#mkMyOv.mkm-editing .mkm-hint,#mkMyOv.mkm-editing .mkm-warn{display:none}
#mkMyOv .mkm-scroll{min-height:140px}
#mkMyOv .mkm-row.is-edit{border-color:color-mix(in srgb,var(--accent-point) 70%,#fff);background:color-mix(in srgb,var(--accent-point) 8%,#fff)}
#mkMyOv .mkm-pe{flex-wrap:nowrap}#mkMyOv .mkm-pe .mkm-err{display:none}#mkMyOv .mkm-pe .mkm-err:not([hidden]){display:block}
#mkMyOv .mkm-pe{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px}#mkMyOv .mkm-pe .mkm-err{grid-column:1/-1}`;document.head.appendChild(s16)}

/* ── v334 「내 가판대 관리」 버튼 없음 · 광장의 내 가판대를 누르면 관리 창 · 내 가판대는 포인트색 네온 ── */
{const _maM=mkAll;mkAll=function(){const r=_maM.apply(this,arguments);try{if(!vis()&&!big()&&!r.L.some(s=>s.mine)){const S=myStall(),nick=String(typeof NICK!=='undefined'&&NICK||'나').slice(0,10);
  r.L.unshift({id:'me',uid:'me',nick,code:'',items:[],min:0,title:S.title||`${nick}네 가판대`,ava:(typeof MYAVA==='object'&&MYAVA&&MYAVA.img)||'',mine:true,closed:true})}}catch(e){}return r}}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mkPlaza [data-mkst="me"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();MK_SEL='';try{mkSheetPaint()}catch(x){}mkMyOpen()},true);
{const s17=document.createElement('style');s17.textContent=`
/* v334 내 가판대 네온 */
#mkFab{display:none!important}
#mkPlaza .mk-stall.is-mine .mk-st2-img{filter:drop-shadow(0 0 1.5px var(--accent-point)) drop-shadow(0 0 5px var(--accent-point)) drop-shadow(0 0 11px color-mix(in srgb,var(--accent-point) 70%,transparent));animation:mkNeon 2.4s ease-in-out infinite}
#mkPlaza .mk-stall.is-mine .mk-st2-nm{box-shadow:0 0 6px var(--accent-point)}
#mkPlaza .mk-stall.is-mine.is-closed .mk-st2-img{animation:none;opacity:.75;filter:drop-shadow(0 0 1.5px var(--accent-point)) drop-shadow(0 0 4px color-mix(in srgb,var(--accent-point) 60%,transparent))}
@keyframes mkNeon{50%{filter:drop-shadow(0 0 1px var(--accent-point)) drop-shadow(0 0 3px var(--accent-point)) drop-shadow(0 0 7px color-mix(in srgb,var(--accent-point) 50%,transparent))}}
@media (prefers-reduced-motion:reduce){#mkPlaza .mk-stall.is-mine .mk-st2-img{animation:none}}`;document.head.appendChild(s17)}
{const s18=document.createElement('style');s18.textContent=`
/* v335 네온 범위 줄임 */
#mkPlaza .mk-stall.is-mine .mk-st2-img{filter:drop-shadow(0 0 1px var(--accent-point)) drop-shadow(0 0 2.5px var(--accent-point))!important;animation:mkNeon2 2.4s ease-in-out infinite!important}
#mkPlaza .mk-stall.is-mine.is-closed .mk-st2-img{animation:none!important;filter:drop-shadow(0 0 1px var(--accent-point)) drop-shadow(0 0 2px color-mix(in srgb,var(--accent-point) 60%,transparent))!important}
#mkPlaza .mk-stall.is-mine .mk-st2-nm{box-shadow:0 0 3px var(--accent-point)!important}
@keyframes mkNeon2{50%{filter:drop-shadow(0 0 .5px var(--accent-point)) drop-shadow(0 0 1.5px var(--accent-point))}}
@media (prefers-reduced-motion:reduce){#mkPlaza .mk-stall.is-mine .mk-st2-img{animation:none!important}}`;document.head.appendChild(s18)}

/* ── v337 보관함(산 캐릭터 · 미니룸)을 내 가판대에서 다시 팔기 · 올리면 보관함에서 빠지고, 내리면 돌아와요 ── */
const MK_RS_K='fridge-chef-resell';
function mkRs(){try{const o=JSON.parse(localStorage.getItem(MK_RS_K)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return {}}}
function mkRsSave(o){try{localStorage.setItem(MK_RS_K,JSON.stringify(o))}catch(e){}}
function mkInv(kind){if(kind==='pet'){try{const cc=catCfg();return cc.custom?[{id:'p:custom',img:cc.custom,nick:'내 펫',made:null,petc:true}]:[]}catch(e){return []}}if(RPK(kind)){try{return ((window.RPX&&RPX.inv&&RPX.inv()[kind])||[]).map(x=>({id:'r:'+x.id,img:x.src,nick:'제작',made:null,rp:x}))}catch(e){return []}}let M=[],B=[];try{M=(typeof madeGet==='function'?madeGet()[kind]:[]).map(x=>({id:'m:'+x.id,img:x.img,nick:'제작',made:x}))}catch(e){}try{B=(typeof invItems==='function'?invItems()[kind]:[])||[]}catch(e){}return [...M,...B]}
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mkMyOv [data-mksrc]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();if(b.getAttribute('aria-disabled')==='true'){mkSfx('error');toast('지금 쓰고 있는 건 팔 수 없어요');return}MKM.src=b.dataset.mksrc;mkSfx('tap');mkmPaint()},true);
{const s19=document.createElement('style');s19.textContent=`
/* v337 올릴 것 고르기 (지금 내 것 / 보관함) */
#mkMyOv .mkm-src{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin:7px 0 6px;padding:1px}
#mkMyOv .mkm-src::-webkit-scrollbar{display:none}
#mkMyOv .mkm-srcb{flex:none;width:52px;display:flex;flex-direction:column;align-items:center;gap:1px;min-height:0!important;padding:3px 2px!important;border:1px solid #ECECEC!important;border-radius:9px!important;background:#F6F6F6!important;box-shadow:none!important}
#mkMyOv .mkm-srcb img,#mkMyOv .mkm-srcb .pxi{width:30px;height:30px;object-fit:contain;image-rendering:pixelated}
#mkMyOv .mkm-srcb span{max-width:100%;font-size:8.5px!important;color:#777;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mkMyOv .mkm-srcb.on{border-color:var(--accent-point)!important;background:color-mix(in srgb,var(--accent-point) 18%,#fff)!important}`;document.head.appendChild(s19)}
{const s20=document.createElement('style');s20.textContent=`
/* v340 지금 쓰는 것은 못 팔아요 */
#mkMyOv .mkm-srcb{position:relative}#mkMyOv .mkm-srcb.is-used{opacity:.45}
#mkMyOv .mkm-used{position:absolute;left:2px;top:2px;padding:0 3px;border-radius:4px;background:#666;color:#fff;font-size:7.5px;font-style:normal;line-height:1.5}`;document.head.appendChild(s20)}
/* ── v354 자유시장 = 옆으로 넓어지는 맵 · 지금 시장에 있는 사람 캐릭터가 돌아다녀요 · 내 캐릭터는 ◀ ▶ · 점프로 움직여요
   맵: 한 화면에 가판대 4개(위 · 아래 층 2개씩) · 가판대가 더 생기면 오른쪽으로 한 화면씩 늘어나요 (옆으로 밀어서 봐요)
   다른 사람 캐릭터는 각자 기기에서 알아서 돌아다녀요 (실시간 위치는 주고받지 않아요) ── */
const MKX={me:null,others:{},raf:0,last:0,V:0,W:0,F:[],keys:{l:false,r:false},follow:true,built:false};
function mkxMeInfo(){return {nick:String(typeof NICK!=='undefined'&&NICK||'나').slice(0,10),ava:(typeof MYAVA==='object'&&MYAVA&&MYAVA.img)||'img/default-char.png'}}
function mkxBuild(){const pl=$('#mkPlaza');if(!pl||big()||!pl.offsetParent)return;
  const stalls=[...pl.querySelectorAll('.mk-stall:not(.is-empty)')];const empty=pl.querySelector('.mk-empty');const more=pl.querySelector('.mk-more');
  const V=pl.clientWidth||324;const r0=pl.querySelector('.mk-imgrow');const s0=stalls[0];
  const sW=s0?s0.getBoundingClientRect().width||124:Math.round(V*0.383);const rowH=Math.max(120,Math.round(V*138/324));const topH=Math.round(V*439/692),botH=Math.round(V*102/692);
  const n=stalls.length,NF=Math.max(2,Math.ceil(n/2)),W=V;MKX.V=V;MKX.W=W;MKX.NF=NF;MKX.topH=topH;MKX.rowH=rowH;/* v442 옆으로 넓어지지 않고 아래로 층이 늘어나요(한 층에 가판대 2개) */
  const sc0=pl.querySelector('.mkx-scroll');const keep=sc0?sc0.scrollLeft:0;
  const wrap=document.createElement('div');wrap.className='mkx-scroll';
  const map=document.createElement('div');map.className='mkx-map';map.style.width=W+'px';map.style.setProperty('--V',V+'px');
  map.innerHTML=`<div class="mkx-top" style="height:${topH}px"></div>${Array.from({length:NF},(_,k)=>`<div class="mkx-floor" data-f="${k}" style="height:${rowH}px"></div>`).join('')}<div class="mkx-bot" style="height:${botH}px"></div><div class="mkx-chars"></div>`;
  const floors=[...map.querySelectorAll('.mkx-floor')];
  stalls.forEach((st,i)=>{const f=Math.floor(i/2),c=i%2;const x=c*(V/2)+(c===0?V*0.08:8);st.style.left=Math.round(x)+'px';st.style.width=Math.round(sW)+'px';st.classList.add('mkx-st');floors[f].appendChild(st)});
  if(empty&&!n){floors[0].appendChild(empty)}
  wrap.appendChild(map);pl.innerHTML='';pl.appendChild(wrap);if(more)pl.appendChild(more);
  MKX.F=Array.from({length:NF},(_,k)=>topH+rowH*(k+1)-26);/* 층마다 발 높이 */
  MKX.prog=true;wrap.scrollLeft=keep;wrap.addEventListener('scroll',()=>{if(MKX.prog){MKX.prog=false;return}MKX.follow=false;clearTimeout(MKX.ft);MKX.ft=setTimeout(()=>MKX.follow=true,2500)},{passive:true});
  map.addEventListener('click',e=>{if(e.target.closest('.mk-stall,.mkx-c'))return;const r=map.getBoundingClientRect();const y=e.clientY-r.top,x=e.clientX-r.left;const f=Math.max(0,Math.min(NF-1,Math.floor((y-topH)/rowH)));const me=mkxMe();if(f!==me.f){me.f=f;me.vy=-170;me.y=0}me.tx=Math.max(8,Math.min(W-38,x-15));MKX.follow=true});
  MKX.built=true;mkxSync();mkxDraw();mkxLoop()}
function mkxMe(){if(!MKX.me){MKX.me={id:'me',x:MKX.V*0.5-15,f:1,y:0,vy:0,tx:null,face:1,me:true}}return MKX.me}
function mkxSync(){const me=mkxMe();me.x=Math.max(8,Math.min(MKX.W-38,me.x));const L=mkHereList();const myId=typeof GAL_UID!=='undefined'?GAL_UID:'';const seen=new Set();
  L.forEach(p=>{if(!p.uid||p.uid===myId)return;seen.add(p.uid);let o=MKX.others[p.uid];if(!o){o=MKX.others[p.uid]={id:p.uid,x:Math.random()*(MKX.W-40)+8,f:Math.floor(Math.random()*Math.max(1,(MKX.F||[]).length||2)),y:0,vy:0,tx:null,wait:Math.random()*2,face:1}}o.nick=p.nick||'익명';o.ava=p.ava||'img/default-char.png'});
  Object.keys(MKX.others).forEach(k=>{if(!seen.has(k))delete MKX.others[k]})}
function mkxDraw(){const layer=document.querySelector('#mkPlaza .mkx-chars');if(!layer)return;const me=mkxMe(),mi=mkxMeInfo();const jl=typeof window.jailOn==='function'&&window.jailOn();const all=[...(jl?[]:[{...me,nick:mi.nick,ava:mi.ava}]),...Object.values(MKX.others)];
  const have=new Set();all.forEach(c=>{have.add(c.id);let el=layer.querySelector(`[data-cid="${CSS.escape(c.id)}"]`);if(!el){el=document.createElement('span');el.className='mkx-c'+(c.me?' is-me':'');el.dataset.cid=c.id;el.innerHTML=`<span class="mkx-nm"></span><img alt="" draggable="false">`;layer.appendChild(el)}
    const nm=el.querySelector('.mkx-nm');if(nm.textContent!==c.nick)nm.textContent=c.nick;const im=el.querySelector('img');if(im.getAttribute('src')!==c.ava)im.setAttribute('src',c.ava)});
  [...layer.children].forEach(el=>{if(!have.has(el.dataset.cid))el.remove()});mkxPos()}
function mkxPos(){const layer=document.querySelector('#mkPlaza .mkx-chars');if(!layer)return;const list=[mkxMe(),...Object.values(MKX.others)];
  list.forEach(c=>{const el=layer.querySelector(`[data-cid="${CSS.escape(c.id)}"]`);if(!el)return;if(c.f>=(MKX.F||[]).length)c.f=Math.max(0,(MKX.F||[]).length-1);const fy=MKX.F[c.f]||0;el.style.transform=`translate(${Math.round(c.x)}px,${Math.round(fy-34+c.y)}px)`;el.style.zIndex=String(10+c.f*10+(c.me?5:0));el.classList.toggle('flip',c.face<0)})}
function mkxStep(c,dt,ai){const sp=c.me||c.remote?110:45;let dir=0;
  if(c.me){if(MKX.keys.l)dir=-1;else if(MKX.keys.r)dir=1;else if(c.tx!=null){const d=c.tx-c.x;if(Math.abs(d)<3)c.tx=null;else dir=Math.sign(d)}}
  else if(c.remote){if(c.tx!=null){const d=c.tx-c.x;if(Math.abs(d)<3)c.tx=null;else dir=Math.sign(d)}}
  else{if(c.tx==null){c.wait-=dt;if(c.wait<=0){c.tx=Math.random()*(MKX.W-46)+8;if(Math.random()<.25){const nf=Math.max(1,(MKX.F||[]).length);c.f=Math.max(0,Math.min(nf-1,c.f+(Math.random()<.5?-1:1)));c.vy=-170}}}else{const d=c.tx-c.x;if(Math.abs(d)<3){c.tx=null;c.wait=1+Math.random()*3;if(Math.random()<.3&&c.y===0)c.vy=-180}else dir=Math.sign(d)}}
  if(dir){c.x+=dir*sp*dt;c.face=dir}c.x=Math.max(8,Math.min(MKX.W-38,c.x));
  if(c.vy||c.y<0){c.vy+=620*dt;c.y+=c.vy*dt;if(c.y>=0){c.y=0;c.vy=0}}}
function mkxLoop(){if(MKX.raf)return;MKX.last=performance.now();const tick=t=>{MKX.raf=0;const pl=$('#mkPlaza');if(!pl||!pl.offsetParent||document.hidden||!pl.querySelector('.mkx-chars'))return;
    const dt=Math.min(.05,(t-MKX.last)/1000);MKX.last=t;mkxStep(mkxMe(),dt);Object.values(MKX.others).forEach(o=>mkxStep(o,dt,true));mkxPos();
    const me=mkxMe(),sc=pl.querySelector('.mkx-scroll');if(sc&&MKX.follow&&(MKX.keys.l||MKX.keys.r||me.tx!=null)){const vx=me.x-sc.scrollLeft;const want=vx<MKX.V*.25?me.x-MKX.V*.25:vx>MKX.V*.75-30?me.x-MKX.V*.75+30:null;if(want!=null){const nv=Math.max(0,Math.min(MKX.W-MKX.V,want));if(Math.abs(nv-sc.scrollLeft)>=1){MKX.prog=true;sc.scrollLeft=nv}}}
    MKX.raf=requestAnimationFrame(tick)};MKX.raf=requestAnimationFrame(tick)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mkxLoop()});
/* 조작: ◀ ▶ 누르고 있는 동안 걷기 · 점프 · 키보드 ← → 스페이스 */
const mkxHold=(k,on)=>{MKX.keys[k]=on;if(on){mkxMe().tx=null;MKX.follow=true;mkxLoop()}};
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#mkPlaza [data-mkx]');if(!b)return;e.preventDefault();const k=b.dataset.mkx;
  if(k==='j'){const me=mkxMe();if(me.y===0){me.vy=-210;try{playSfx('tap')}catch(x){}}mkxLoop();return}mkxHold(k,true);try{b.setPointerCapture(e.pointerId)}catch(x){}});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>document.addEventListener(ev,e=>{const b=e.target.closest&&e.target.closest('#mkPlaza [data-mkx]');if(b&&b.dataset.mkx!=='j')mkxHold(b.dataset.mkx,false)}));
document.addEventListener('keydown',e=>{if(!$('#mkPlaza')||!$('#mkPlaza').offsetParent||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))return;if(e.key==='ArrowLeft')mkxHold('l',true);else if(e.key==='ArrowRight')mkxHold('r',true);else if(e.key===' '||e.key==='ArrowUp'){const me=mkxMe();if(me.y===0)me.vy=-210;mkxLoop();e.preventDefault()}});
document.addEventListener('keyup',e=>{if(e.key==='ArrowLeft')mkxHold('l',false);else if(e.key==='ArrowRight')mkxHold('r',false)});

/* v355 미니룸과 같은 방식: 아무 캐릭터나 톡 → 폴짝 점프 · 내 캐릭터는 끌어서 옮기기 · 바닥을 톡 → 그쪽으로 걸어가요 (◀ ▶ 점프 버튼 없음) */
function mkxJump(c,el){if(c.y!==0||c.vy)return;c.vy=-210;try{playSfx('jump')}catch(x){}if(el){el.classList.remove('jmp');void el.offsetWidth;el.classList.add('jmp');setTimeout(()=>{el.classList.remove('jmp');try{playSfx('land')}catch(x){}},620)}mkxLoop()}
let MKX_DRAG=null;
document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('#mkPlaza .mkx-c');if(!el||e.button>0)return;e.preventDefault();e.stopPropagation();const id=el.dataset.cid;const c=id==='me'?mkxMe():MKX.others[id];if(!c)return;
  MKX_DRAG={id,el,x0:e.clientX,y0:e.clientY,moved:false,pid:e.pointerId};try{el.setPointerCapture(e.pointerId)}catch(x){}},true);
document.addEventListener('pointermove',e=>{const D=MKX_DRAG;if(!D||e.pointerId!==D.pid||D.id!=='me')return;const dx=e.clientX-D.x0,dy=e.clientY-D.y0;if(!D.moved&&Math.hypot(dx,dy)<6)return;D.moved=true;D.el.classList.add('drag');
  const map=document.querySelector('#mkPlaza .mkx-map');if(!map)return;const r=map.getBoundingClientRect();const me=mkxMe();me.tx=null;me.x=Math.max(8,Math.min(MKX.W-38,e.clientX-r.left-15));const y=e.clientY-r.top;const f=Math.max(0,Math.min((MKX.NF||2)-1,Math.floor((y-(MKX.topH||0))/(MKX.rowH||1))));if(f!==me.f){me.f=f}me.face=dx<0?-1:1;MKX.follow=true;mkxPos()},true);
document.addEventListener('pointerup',e=>{const D=MKX_DRAG;if(!D||e.pointerId!==D.pid)return;MKX_DRAG=null;D.el.classList.remove('drag');const c=D.id==='me'?mkxMe():MKX.others[D.id];if(c&&!D.moved)mkxJump(c,D.el);else{try{playSfx('land')}catch(x){}}},true);
document.addEventListener('pointercancel',()=>{if(MKX_DRAG){MKX_DRAG.el.classList.remove('drag');MKX_DRAG=null}},true);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#mkPlaza .mkx-c')){e.preventDefault();e.stopPropagation()}},true);
{const st=document.createElement('style');st.textContent=`#mkPlaza .mkx-ctl{display:none!important}
#mkPlaza .mkx-c{pointer-events:auto;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none}
#mkPlaza .mkx-c.is-me{cursor:grab}#mkPlaza .mkx-c.drag{cursor:grabbing}#mkPlaza .mkx-c.drag img{filter:drop-shadow(0 4px 2px rgba(0,0,0,.18))}
#mkPlaza .mkx-c.jmp img{animation:mkxSq .6s ease-out}
@keyframes mkxSq{0%{transform:scale(1.15,.8)}18%{transform:scale(.88,1.14)}55%{transform:scale(1,1)}82%{transform:scale(1.14,.86)}100%{transform:scale(1,1)}}
#mkPlaza .mkx-c.flip.jmp img{animation-name:mkxSqF}
@keyframes mkxSqF{0%{transform:scale(-1.15,.8)}18%{transform:scale(-.88,1.14)}55%{transform:scale(-1,1)}82%{transform:scale(-1.14,.86)}100%{transform:scale(-1,1)}}`;document.head.appendChild(st)}
{const _mpX=mkPaint;mkPaint=function(){const r=_mpX.apply(this,arguments);try{mkxBuild()}catch(e){console.warn(e)}return r}}
{const _hs=mkHereSoft;mkHereSoft=function(){const r=_hs.apply(this,arguments);try{mkxSync();mkxDraw()}catch(e){}return r}}
{const st=document.createElement('style');st.textContent=`
#mkPlaza{position:relative}
#mkPlaza .mkx-scroll{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;overscroll-behavior-x:contain}
#mkPlaza .mkx-scroll::-webkit-scrollbar{display:none}
#mkPlaza .mkx-map{position:relative}
#mkPlaza .mkx-top{background:url(img/market/top.jpg) left top/var(--V) auto repeat-x}
#mkPlaza .mkx-floor{position:relative;background:url(img/market/row.jpg) left bottom/var(--V) auto repeat-x,url(img/market/tile.jpg) left top/auto 32px repeat}
#mkPlaza .mkx-bot{background:url(img/market/bottom.jpg) left top/var(--V) auto repeat-x;margin-top:-1px}
#mkPlaza .mkx-floor>.mk-stall{position:absolute!important;bottom:34px;margin:0!important;z-index:2}
#mkPlaza .mkx-floor>.mk-empty{position:absolute;left:0;right:0;top:40%;text-align:center}
#mkPlaza .mkx-chars{position:absolute;inset:0;pointer-events:none}
#mkPlaza .mkx-c{position:absolute;left:0;top:0;width:30px;display:flex;flex-direction:column;align-items:center;will-change:transform}
#mkPlaza .mkx-c img{width:30px;height:34px;object-fit:contain;image-rendering:pixelated}
#mkPlaza .mkx-c.flip img{transform:scaleX(-1)}
#mkPlaza .mkx-nm{position:absolute;bottom:36px;left:50%;transform:translateX(-50%);max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:1px 5px;border-radius:6px;background:rgba(255,255,255,.92);font-size:8.5px;line-height:1.4;color:#333}
#mkPlaza .mkx-c.is-me .mkx-nm{background:var(--accent-point);color:var(--on-accent);font-weight:700}
#mkPlaza .mkx-ctl{position:absolute;right:8px;bottom:8px;z-index:30;display:flex;gap:4px}
#mkPlaza .mkx-ctl button{min-width:40px;min-height:36px!important;padding:0 8px!important;border:0!important;border-radius:10px!important;background:rgba(255,255,255,.88)!important;box-shadow:0 1px 0 rgba(0,0,0,.08)!important;font-size:11px!important;color:#333!important;touch-action:none;-webkit-user-select:none;user-select:none}
#mkPlaza .mkx-ctl button:active{background:var(--accent-point)!important}
html[data-ui=big] #mkPlaza .mkx-ctl{display:none}`;document.head.appendChild(st)}

{const s21=document.createElement('style');s21.textContent=`
/* v357 가판대 카드의 물건: 한 줄에 하나씩 · 이름이 잘리지 않게 (그림 · 이름/가격 · 구매) */
#mkSheet .mks-items{display:flex!important;flex-direction:column;gap:5px!important}
#mkSheet .mks-it{display:grid!important;grid-template-columns:36px minmax(0,1fr) auto;grid-template-rows:auto auto;column-gap:8px;row-gap:1px!important;align-items:center;justify-items:start;padding:5px 6px!important;text-align:left}
#mkSheet .mks-it .mks-im{grid-row:1/3;grid-column:1;width:36px!important;height:36px!important;display:flex;align-items:center;justify-content:center}
#mkSheet .mks-it .mks-im img,#mkSheet .mks-it .mks-im .pxi{max-width:100%;max-height:100%;object-fit:contain}
#mkSheet .mks-it .mks-in{grid-column:2;grid-row:1;max-width:100%;white-space:normal!important;overflow:hidden;text-overflow:clip;word-break:keep-all;overflow-wrap:anywhere;font-size:11px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#mkSheet .mks-it .mks-ip{grid-column:2;grid-row:2;font-size:10.5px}
#mkSheet .mks-it .mks-buy{grid-column:3;grid-row:1/3;width:auto!important;min-width:44px;min-height:32px!important;margin:0!important;padding:0 10px!important}`;document.head.appendChild(s21)}

/* ── v358 누가 가판대를 열면 앱 쓰는 모두에게 보여요: 내 가판대 정보(간판 · 영업 중 · 판매 레시피)를 mkstall/{내 uid}에 올리고, 모두의 것을 받아요
   (예전처럼 홈피를 「공개」로 할 필요가 없어요 · 문을 닫으면 내 물건은 다른 사람 광장에서 빠져요) ── */
let MKS={},MKS_UN=null,MKS_SIG='',MKS_T=0;
function mksMine(){const S=myStall();let d={};try{d=myRoomData()||{}}catch(e){}const av=(typeof MYAVA==='object'&&MYAVA&&typeof MYAVA.img==='string'&&MYAVA.img.length<=90000)?MYAVA.img:'';return {...(MKS_AVA_OK&&av?{ava:av}:{}),nick:String(typeof NICK!=='undefined'&&NICK||'익명').slice(0,10),title:S.title||'',isOpen:!!S.isOpen,soc:Array.isArray(d.soc)?d.soc:[],rcp:d.rcp&&typeof d.rcp==='object'?d.rcp:{}}}
let MKS_AVA_OK=true;
function mksPush(){clearTimeout(MKS_T);MKS_T=setTimeout(async()=>{try{if(typeof VISIT!=='undefined'&&VISIT)return;if(!mksReady()){mksPush();return}const d=mksMine();const sig=JSON.stringify(d);if(sig===MKS_SIG)return;const be=await backend();if(!be||typeof be.mkStallPut!=='function')return;try{await be.mkStallPut(d)}catch(x){/* 규칙을 아직 안 바꿨으면 캐릭터 없이 다시 */if(d.ava){MKS_AVA_OK=false;delete d.ava;await be.mkStallPut(d)}else throw x}MKS_SIG=sig}catch(e){}},1500)}
async function mksWatch(){if(MKS_UN)return;try{const be=await backend();if(!be||typeof be.mkStallWatch!=='function')return;try{MKS_ME=be.uid||''}catch(x){}MKS_UN=be.mkStallWatch(L=>{const o={};(L||[]).forEach(x=>{if(x&&x.uid)o[x.uid]=x});MKS=o;try{mksAdopt()}catch(e){}
  MK_ROOMS=[...Object.values(o).filter(x=>x.isOpen&&x.rcp&&Object.keys(x.rcp).length&&Array.isArray(x.soc)&&x.soc.length).map(x=>({owner:x.uid,nick:x.nick,code:'',rcp:x.rcp,soc:x.soc})),
    ...(MK_ROOMS||[]).filter(r=>r&&r.owner&&!o[r.owner])];MK_ROOMS_AT=Date.now();try{mkPaint()}catch(e){}},()=>{MKS_UN=null})}catch(e){MKS_UN=null}}
{const _msS=mkStalls;mkStalls=function(){let L=_msS();try{L=L.filter(s=>{const d=s.uid&&MKS[s.uid];return !(d&&d.isOpen===false&&!s.mine)});L.forEach(s=>{const d=s.uid&&MKS[s.uid];if(d&&d.title&&!s.mine)s.sign=String(d.title).slice(0,12)})}catch(e){}return L}}
setTimeout(()=>{try{mksPush()}catch(e){}},5000);setInterval(()=>{try{if(!document.hidden)mksPush()}catch(e){}},60000);/* v396 내 캐릭터가 바뀌면 가판대에도 */
{const _mssv=myStallSave;myStallSave=function(){const r=_mssv.apply(this,arguments);mksPush();return r}}
if(typeof rcsSet==='function'){const _rsv=rcsSet;window.rcsSet=rcsSet=function(){const r=_rsv.apply(this,arguments);mksPush();return r}}
{const _mpS=mkPaint;mkPaint=function(){const r=_mpS.apply(this,arguments);mksWatch();return r}}
setTimeout(()=>{mksPush();mksWatch()},3000);setInterval(mksPush,60000);

{const s22=document.createElement('style');s22.textContent=`
/* v361 물건 이름이 다 보이게: 글자 작게 · 줄 수 제한 없이 줄바꿈 (가판대 카드 · 상점 창) */
#mkSheet .mks-it .mks-in{font-size:10px!important;line-height:1.3!important;display:block!important;-webkit-line-clamp:unset!important;overflow:visible!important;white-space:normal!important;word-break:keep-all;overflow-wrap:anywhere}
#mkSheet .mks-it .mks-ip{font-size:10px!important}
#mkSheet .mks-it .mks-buy{min-width:40px;padding:0 8px!important;font-size:10.5px!important}
/* v448 글자 안 겹치게: 그림 왼쪽 · 오른쪽에 (이름) · 가격 · 버튼을 위아래로 */
#mkSheet .mks-it{grid-template-columns:40px minmax(0,1fr)!important;grid-template-rows:none!important;grid-auto-rows:auto;row-gap:3px!important}
#mkSheet .mks-it .mks-im{grid-row:1/span 3!important;width:40px!important;height:40px!important}
#mkSheet .mks-it .mks-in,#mkSheet .mks-it .mks-ip,#mkSheet .mks-it .mks-buy{grid-column:2!important;grid-row:auto!important}
#mkSheet .mks-it .mks-ip{white-space:nowrap}
#mkSheet .mks-it .mks-buy{width:100%!important;min-width:0!important;min-height:24px!important;height:24px;padding:0 6px!important;font-size:10.5px!important}
#mkShopOv .mko-card .mko-n,#mkShopOv .mko-card .mko-n b{display:block!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;-webkit-line-clamp:unset!important;font-size:9.5px!important;line-height:1.25!important;word-break:keep-all;overflow-wrap:anywhere;text-align:center}`;document.head.appendChild(s22)}
{const s23=document.createElement('style');s23.textContent=`
/* v364 내 노점상 창: 간격 · 글자 더 작게 */
#mkMyOv .mkm-hd{padding:12px 14px 4px}
#mkMyOv .mkm-scroll{padding:2px 14px 8px}
#mkMyOv .mko-sec{margin:4px 2px 6px;font-size:11px}
#mkMyOv .mkm-list{gap:4px}
#mkMyOv .mkm-row{grid-template-columns:34px minmax(0,1fr) auto 32px;gap:6px;padding:4px 2px 4px 5px;border-radius:12px}
#mkMyOv .mkm-row .mko-im{width:34px!important;height:34px!important;border-radius:8px}
#mkMyOv .mkm-row .mko-im .pxi{width:18px;height:18px}
#mkMyOv .mkm-info{gap:2px}#mkMyOv .mkm-info b{font-size:11px}#mkMyOv .mkm-info em{font-size:9px}
#mkMyOv .mkm-badge{font-size:8.5px;padding:0 5px}
#mkMyOv .mkm-prb{min-height:32px!important;padding:0 7px!important;font-size:11px!important;border-radius:8px!important}
#mkMyOv .mkm-kebab{width:32px;height:32px}#mkMyOv .mkm-kebab i{width:3px;height:3px;box-shadow:0 -5px 0 #888,0 5px 0 #888}
#mkMyOv .mkm-bar{padding:8px 14px calc(10px + env(safe-area-inset-bottom))}
#mkMyOv .mkm-cats{gap:2px;padding:2px;border-radius:10px}
#mkMyOv .mkm-cat{min-height:34px!important;font-size:9.5px!important;gap:1px;border-radius:8px!important}#mkMyOv .mkm-cat .pxi{width:12px;height:12px}
#mkMyOv .mkm-what{margin:5px 2px;font-size:9.5px}
#mkMyOv .mkm-src{margin:4px 0;gap:3px}
#mkMyOv .mkm-srcb{width:44px;padding:2px!important;border-radius:8px!important}#mkMyOv .mkm-srcb img,#mkMyOv .mkm-srcb .pxi{width:24px;height:24px}#mkMyOv .mkm-srcb span{font-size:8px!important}
#mkMyOv .mkm-go{gap:6px}
#mkMyOv .mkm-pr-up{min-height:36px;padding:0 8px;border-radius:9px}#mkMyOv .mkm-pr-up span{font-size:10px}#mkMyOv .mkm-pr input{height:32px!important}
#mkMyOv .mkm-upb{min-height:36px!important;padding:0 16px!important;border-radius:10px!important;font-size:12px!important}
#mkMyOv .mkm-top{margin:0 0 6px}#mkMyOv .mkm-top b{font-size:13px}
#mkMyOv .mkm-sw,#mkMyOv .mkm-tt{min-height:38px!important}#mkMyOv .mkm-sw{font-size:11px!important}
#mkMyOv .mkm-hint{font-size:9.5px;margin-top:3px}`;document.head.appendChild(s23)}
/* v379 다른 사람 가판대의 주인 캐릭터 = 그 사람 진짜 캐릭터 (예전엔 팔고 있는 캐릭터 그림이 대신 보였어요)
   · 미니홈피(공개) 캐릭터 → 지금 시장에 와 있는 캐릭터 → 전에 본 캐릭터(기기 저장) 순서, 없으면 기본 캐릭터 */
const MK_AVA_K='fridge-chef-mkava';let MK_AVA={};try{MK_AVA=JSON.parse(localStorage.getItem(MK_AVA_K)||'{}')||{}}catch(e){MK_AVA={}}
let MK_AVA_T=0;function mkAvaPut(uid,a){if(!uid||!a||typeof a!=='string'||MK_AVA[uid]===a)return;MK_AVA[uid]=a;clearTimeout(MK_AVA_T);MK_AVA_T=setTimeout(()=>{try{const ks=Object.keys(MK_AVA);if(ks.length>150)ks.slice(0,ks.length-150).forEach(k=>delete MK_AVA[k]);/* v426 다른 사람 캐릭터 그림은 폰에 저장하지 않아요(저장 공간) */}catch(e){}},800)}
let MK_AVA_AT=0;async function mkAvaLoad(){if(Date.now()-MK_AVA_AT<60000)return;MK_AVA_AT=Date.now();try{const be=await backend();if(!be||typeof be.roomList!=='function')return;const L=await be.roomList();let ch=false;(L||[]).forEach(r=>{if(r&&r.owner&&r.ava&&MK_AVA[r.owner]!==r.ava){mkAvaPut(r.owner,r.ava);ch=true}});if(ch&&typeof SHOP_T!=='undefined'&&SHOP_T==='mkt')mkPaint()}catch(e){}}
{const _msA=mkStalls;mkStalls=function(){const L=_msA();try{const here={};mkHereList().forEach(p=>{if(p.uid&&p.ava){here[p.uid]=p.ava;mkAvaPut(p.uid,p.ava)}});
  L.forEach(s=>{if(s.mine||s.sample||!s.uid)return;const pa=((typeof PARTY!=='undefined'&&PARTY.avatars)||{})[s.uid];const md=(typeof MKS!=='undefined'&&MKS[s.uid])||null;const a=(md&&typeof md.ava==='string'&&md.ava)||(pa&&typeof pa.img==='string'&&pa.img)||MK_AVA[s.uid]||here[s.uid]||'';if(a&&a!==MK_AVA[s.uid])mkAvaPut(s.uid,a);s.ava=a})}catch(e){}return L}}
{const _mpA=mkPaint;mkPaint=function(){const r=_mpA.apply(this,arguments);mkAvaLoad();return r}}
/* ── v398 자유시장 실시간: 다른 사람 캐릭터가 움직이면 같이 보여요 · 채팅을 치면 캐릭터 위에 말풍선 5초 ──
   · 내 자리(가로 비율 px · 층 pf)는 움직일 때만 0.8초에 한 번 mkhere/{내 uid}에 올려요
   · 채팅: 40자까지 · 말풍선은 5초 · 아래 「채팅」 창에 이번에 본 말들이 쌓여요(이 폰에만, 최근 40개) */
const MKC={last:{px:null,pf:null},t:0,log:[],seen:{},open:(()=>{try{return localStorage.getItem('mkcOpen')!=='0'}catch(e){return true}})()};
function mkcSend(d){try{if(typeof window.jailOn==='function'&&window.jailOn())return Promise.resolve();const be=MKH.be;if(!be||typeof be.mkHereMove!=='function')return Promise.resolve();return be.mkHereMove(d).catch(()=>{})}catch(e){return Promise.resolve()}}
setInterval(()=>{if(!MKH.on||!MKX.built||!MKX.W)return;const me=mkxMe();const dest=me.tx!=null?me.tx:me.x;const px=Math.round(dest/MKX.W*1000)/1000;
  if(MKC.last.px!=null&&Math.abs(px-MKC.last.px)<.008&&MKC.last.pf===me.f)return;MKC.last={px,pf:me.f};mkcSend({px,pf:me.f})},800);
/* v442 말풍선: 캐릭터를 다시 그려도(가판대가 바뀌어도) 7초 동안 남아요 */
const MKB={};
function mkcBubble(id,text,keep){if(!keep)MKB[id]={text,until:Date.now()+7000};const el=document.querySelector(`#mkPlaza .mkx-c[data-cid="${CSS.escape(id)}"]`);if(!el)return;let b=el.querySelector('.mkx-bub');if(!b){b=document.createElement('span');b.className='mkx-bub';el.prepend(b)}
  if(keep&&b.textContent===text&&b.classList.contains('on'))return;b.textContent=text;b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(b._t);const left=Math.max(500,(MKB[id]?MKB[id].until:Date.now()+7000)-Date.now());b._t=setTimeout(()=>b.classList.remove('on'),left)}
function mkcBubRe(){const now=Date.now();for(const [id,v] of Object.entries(MKB)){if(v.until<now){delete MKB[id];continue}mkcBubble(id,v.text,true)}}
function mkcLog(nick,text,me){if(!me&&!MKC.open)MKC.unread=true;MKC.log.push({nick,text,me,t:Date.now()});MKC.log=MKC.log.slice(-40);mkcPaint()}
function mkcApply(){const myId=typeof GAL_UID!=='undefined'?GAL_UID:'';mkHereList().forEach(p=>{if(!p.uid||p.uid===myId)return;const o=MKX.others[p.uid];
    if(o&&p.px!=null&&MKX.W){o.remote=true;const tx=Math.max(8,Math.min(MKX.W-38,p.px*MKX.W));if(p.pf!=null&&p.pf!==o.f){o.f=p.pf;o.vy=-170;o.y=0}if(Math.abs(tx-o.x)>2)o.tx=tx}
    if(p.st&&MKC.seen[p.uid]!==p.st){const first=MKC.seen[p.uid]===undefined;MKC.seen[p.uid]=p.st;if(p.say&&Date.now()-p.st<60000){mkcBubble(p.uid,p.say);mkcLog(p.nick||'익명',p.say,false)}else if(!first&&p.say){mkcLog(p.nick||'익명',p.say,false)}}});mkxLoop()}
{const _mhs=mkHereSoft;mkHereSoft=function(){const r=_mhs.apply(this,arguments);try{if(MKX.built){mkxSync();mkxDraw();mkcApply()}}catch(e){}return r}}
{const _mxb=mkxBuild;mkxBuild=function(){const r=_mxb.apply(this,arguments);try{mkcMount();mkcApply();mkcBubRe()}catch(e){}try{mkJailBan()}catch(e){}return r}}
/* v443 수감 중 안내 · 시장 채팅 막기 */
function mkJailBan(){const P=$('#cfMkt');if(!P)return;const jl=typeof window.jailOn==='function'&&window.jailOn();let b=document.getElementById('mkJailBan');
  if(!jl){if(b)b.remove();const i=document.getElementById('mkcIn');if(i&&i.disabled){i.disabled=false;i.placeholder='채팅'}return}
  if(!b){P.insertAdjacentHTML('afterbegin',`<div id="mkJailBan">${pxi('tJail')}<span>수감 중이에요 · 남은 형기 <u>${window.jailHms(window.jailLeft())}</u></span><button type="button" data-jlgo>감옥 가기</button></div>`)}
  const i=document.getElementById('mkcIn');if(i){i.disabled=true;i.placeholder='수감 중에는 시장 채팅을 이용할 수 없어요'}}
{const _mxd=mkxDraw;mkxDraw=function(){const r=_mxd.apply(this,arguments);try{mkcBubRe()}catch(e){}return r}}
function mkcPaint(){const L=document.querySelector('#mkChat .mkc-log');if(!L)return;L.innerHTML=MKC.log.map(m=>`<p class="${m.me?'me':''}"><b>${esc(m.nick)}</b>${esc(m.text)}</p>`).join('')||'<p class="mkc-empty">아직 조용해요</p>';L.scrollTop=L.scrollHeight;
  const c=document.getElementById('mkChat');if(c)c.classList.toggle('has-new',!!MKC.unread&&!MKC.open)}
function mkcMount(){const pl=$('#mkPlaza');if(!pl||big()||document.getElementById('mkChat'))return;
  pl.insertAdjacentHTML('afterend',`<div id="mkChat" class="mkc${MKC.open?' open':''}"><div class="mkc-log" aria-live="polite"></div><form class="mkc-f" autocomplete="off"><button type="button" class="mkc-tg" aria-label="채팅 기록 열기·닫기"><svg class="mkc-ic" viewBox="0 0 13 12" aria-hidden="true" shape-rendering="crispEdges"><path d="M2 1h9v1h1v6h-1v1H7l-3 2v-2H2v-1H1V2h1z" fill="#fff"/><path d="M4 4h1v1H4zM6 4h1v1H6zM8 4h1v1H8z" fill="#2A2D36"/></svg><svg class="mkc-cv" viewBox="0 0 8 5" aria-hidden="true"><path d="M0 5L4 1L8 5z" fill="#fff"/></svg><i class="mkc-n"></i></button><input type="text" id="mkcIn" maxlength="40" placeholder="채팅" enterkeyhint="send" aria-label="채팅"><button type="submit" class="mkc-go">보내기</button></form></div>`);const i=document.getElementById('mkcIn');if(i){i.value=MKC.draft||'';i.oninput=()=>{MKC.draft=i.value};if(MKC.focus){i.focus();MKC.focus=false}}mkcPaint()}
document.addEventListener('focusout',e=>{if(e.target&&e.target.id==='mkcIn'&&!document.contains(e.target))MKC.focus=true},true);
document.addEventListener('submit',e=>{if(!(e.target.closest&&e.target.closest('#mkChat .mkc-f')))return;e.preventDefault();const i=document.getElementById('mkcIn');const t=(i&&i.value||'').replace(/\s+/g,' ').trim().slice(0,40);if(!t)return;
  if(vis()){toast('내 홈피로 돌아와서 말해 주세요');return}if(typeof window.jailOn==='function'&&window.jailOn()){toast('수감 중에는 시장 채팅을 이용할 수 없어요');return}i.value='';MKC.draft='';mkcBubble('me',t);mkcLog(String(typeof NICK!=='undefined'&&NICK||'나').slice(0,10),t,true);try{playSfx('tap')}catch(x){}mkcSend({say:t})},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mkChat .mkc-tg');if(!b)return;e.preventDefault();MKC.open=!MKC.open;if(MKC.open)MKC.unread=false;try{localStorage.setItem('mkcOpen',MKC.open?'1':'0')}catch(x){}document.getElementById('mkChat').classList.toggle('open',MKC.open);mkcPaint()},true);
{const st=document.createElement('style');st.textContent=`
#mkPlaza .mkx-c{overflow:visible}
#mkPlaza .mkx-bub{position:absolute;bottom:100%;left:50%;transform:translate(-50%,-2px) scale(.6);max-width:120px;width:max-content;padding:3px 7px;border-radius:9px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.18);font-size:10px;line-height:1.3;color:#222;white-space:normal;word-break:keep-all;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:3}
#mkPlaza .mkx-bub::after{content:"";position:absolute;left:50%;top:100%;margin-left:-4px;border:4px solid transparent;border-top-color:#fff}
#mkPlaza .mkx-bub.on{opacity:1;transform:translate(-50%,-4px) scale(1)}
.mkc{margin-top:8px;display:flex;flex-direction:column;gap:6px}
.mkc-log{display:none;max-height:140px;overflow-y:auto;padding:8px 10px;border-radius:12px;background:#FAFAFA;font-size:12px;line-height:1.5}
.mkc.open .mkc-log{display:block}.mkc-log p{margin:0}.mkc-log b{margin-right:6px;color:#555}.mkc-log p.me b{color:#7A9A00}.mkc-empty{color:#AAA}
.mkc-f{display:flex;gap:6px;align-items:center}
.mkc-tg{position:relative;flex:0 0 auto;width:34px;height:34px;min-height:0!important;padding:0!important;border-radius:50%!important;border:1px solid #EEE!important;background:#fff!important;box-shadow:none!important;display:grid;place-items:center}
.mkc-n{position:absolute;right:-3px;top:-3px;min-width:14px;padding:0 3px;border-radius:7px;background:var(--accent-point);font-size:9px;font-style:normal;line-height:14px;text-align:center}.mkc-n:empty{display:none}
.mkc-f input{flex:1;min-width:0;font-size:13px;padding:8px 12px;border-radius:999px;border:1px solid #E6E6E6;background:#fff}
.mkc-go{flex:0 0 auto;min-height:0!important;padding:8px 12px!important;border-radius:999px!important;border:0!important;background:var(--accent-point)!important;color:var(--on-accent)!important;font-size:12px!important;font-weight:700;box-shadow:none!important}
html[data-ui=big] #mkChat{display:none!important}`;document.head.appendChild(st)}
/* v400 채팅 · 말풍선을 옛 게임 시장처럼: 말풍선은 흰 바탕 + 검은 테두리 · 채팅창은 반투명 검정 바탕에 「닉네임 : 말」 */
{const st=document.createElement('style');st.textContent=`
#mkPlaza .mkx-bub{background:#fff!important;border:1px solid #222!important;border-radius:3px!important;box-shadow:none!important;padding:3px 6px!important;font-family:Galmuri11,Galmuri9,"NEXON Lv1 Gothic",sans-serif!important;font-size:10px!important;line-height:1.35!important;color:#111!important;max-width:110px!important}
#mkPlaza .mkx-bub::after{border-top-color:#fff!important;margin-left:-4px;top:100%}
#mkPlaza .mkx-bub::before{content:"";position:absolute;left:50%;top:100%;margin-left:-5px;border:5px solid transparent;border-top-color:#222}
#mkChat.mkc{margin-top:6px;gap:0;border-radius:6px;overflow:hidden;background:rgba(20,22,28,.78);border:1px solid rgba(255,255,255,.15)}
#mkChat .mkc-log{display:block!important;height:62px;max-height:none;padding:6px 8px;border-radius:0;background:none;font-family:Galmuri11,Galmuri9,"NEXON Lv1 Gothic",sans-serif;font-size:11px;line-height:1.45;color:#F2F2F2}
#mkChat.open .mkc-log{height:150px}
#mkChat .mkc-log p{white-space:pre-wrap;word-break:break-all}#mkChat .mkc-log b{margin:0;color:#fff;font-weight:400}#mkChat .mkc-log b::after{content:" : "}
#mkChat .mkc-log p.me{color:#FFF6A8}#mkChat .mkc-log p.me b{color:#FFF6A8}#mkChat .mkc-empty{color:rgba(255,255,255,.45)}
#mkChat .mkc-f{gap:4px;padding:4px;background:rgba(0,0,0,.35);border-top:1px solid rgba(255,255,255,.12)}
#mkChat .mkc-tg{width:28px;height:26px;border-radius:4px!important;border:1px solid rgba(255,255,255,.25)!important;background:rgba(255,255,255,.08)!important;color:#fff}
#mkChat .mkc-tg svg{width:14px;height:14px;color:#fff;fill:currentColor}#mkChat .mkc-tg .pxi{color:#fff}
#mkChat .mkc-f input{height:26px!important;padding:3px 8px!important;border-radius:4px!important;border:1px solid rgba(255,255,255,.25)!important;background:rgba(255,255,255,.92)!important;box-shadow:none!important;font-family:Galmuri11,"NEXON Lv1 Gothic",sans-serif;font-size:12px;color:#111}
#mkChat .mkc-go{height:26px;padding:0 10px!important;border-radius:4px!important;font-size:11px!important;font-family:Galmuri11,"NEXON Lv1 Gothic",sans-serif}`;document.head.appendChild(st)}
/* v404 채팅창: 아이콘 가운데 정렬 · 접기/펼치기 · 더 넓은 기록 칸 · 작은 글씨와 입력칸 */
{const st=document.createElement('style');st.textContent=`
#mkChat .mkc-log{display:none!important}
#mkChat.open .mkc-log{display:block!important;height:210px!important;font-size:10px!important;line-height:1.5!important;padding:6px 8px!important}
#mkChat .mkc-f{gap:4px;padding:3px 4px}
#mkChat .mkc-tg{width:34px!important;height:22px!important;display:flex!important;align-items:center;justify-content:center;gap:3px;padding:0!important}
#mkChat .mkc-tg .mkc-ic{width:14px;height:13px;display:block;flex:0 0 auto}
#mkChat .mkc-tg .mkc-cv{width:7px;height:5px;display:block;flex:0 0 auto;transition:transform .2s}
#mkChat.open .mkc-tg .mkc-cv{transform:rotate(180deg)}
#mkChat .mkc-n{display:none!important}
#mkChat.has-new .mkc-tg::after{content:"";position:absolute;right:2px;top:2px;width:5px;height:5px;border-radius:50%;background:var(--accent-point)}
#mkChat .mkc-f input{height:22px!important;min-height:0!important;padding:2px 7px!important;font-size:11px!important;line-height:1!important}
#mkChat .mkc-go{height:22px!important;min-height:0!important;padding:0 8px!important;font-size:10px!important}`;document.head.appendChild(st)}
/* ── v409 「건우네가 시장에서 자꾸 사라져요」 고침
   ① 갤러리는 최근 150개만 받아서, 물건을 예전에 올린 가판대는 새 물건이 쌓이면 목록에서 빠졌어요
      → 영업 중인 가판대인데 물건이 안 보이면 그 사람 물건만 따로 받아 와요(10분마다 한 번)
   ② 가구 · 벽지 · 바닥으로 올린 물건은 갤러리에서 걸러져서 가판대가 비어 보였어요 → 같이 받아요(share.js)
   ③ 같은 사람이 폰 두 곳(홈 화면 앱 · 브라우저 등)에서 열면, 가판대를 닫아 둔 쪽이 「영업 안 함」을 1분마다 올려서 깜빡였어요
      → 서버에 있는 내 가판대 상태를 먼저 읽고, 서버 쪽이 더 최근이면 그걸 따라요. 읽기 전에는 올리지 않아요 ── */
let MKS_READY=false,MKS_RT=0,MKS_ME='';const MK_XG={},MK_XT={};
function mksReady(){if(MKS_READY)return true;if(!MKS_RT)MKS_RT=Date.now();if(Date.now()-MKS_RT>20000){MKS_READY=true;return true}return false}
function mkGalAll(){const G=typeof GAL!=='undefined'&&Array.isArray(GAL)?GAL:[];const have=new Set(G.map(g=>g&&g.id));const ex=[];Object.values(MK_XG).forEach(L=>L.forEach(g=>{if(g&&!have.has(g.id)){have.add(g.id);ex.push(g)}}));return ex.length?G.concat(ex):G}
async function mkXFetch(uid){if(!uid||MK_XT[uid]&&Date.now()-MK_XT[uid]<600000)return;MK_XT[uid]=Date.now();try{const be=await backend();if(!be||typeof be.galByUid!=='function')return;
  const L=await be.galByUid(uid);MK_XG[uid]=(L||[]).filter(g=>g&&g.img&&(typeof galOk!=='function'||galOk(g.img))&&['char','room','furn','wall','floor','pet'].includes(g.kind));if(MK_XG[uid].length)try{mkPaint()}catch(e){}}catch(e){}}
function mksAdopt(){const me=MKS_ME||(typeof GAL_UID!=='undefined'?GAL_UID:'');const d=me&&MKS[me];
  if(d){const S=myStall();const st=d.ts&&d.ts.toMillis?d.ts.toMillis():0;
    if(st>(+S.t||0)+2000&&(S.isOpen!==!!d.isOpen||(d.title&&d.title!==S.title))){S.isOpen=!!d.isOpen;if(d.title)S.title=String(d.title).slice(0,20);S.t=st;try{localStorage.setItem(MK_K,JSON.stringify(S))}catch(e){}try{MKS_SIG=JSON.stringify(mksMine())}catch(e){}try{mkPaint()}catch(e){}}}
  MKS_READY=true;
  /* 영업 중인데 물건이 안 보이는 가판대 → 그 사람 물건 받기 */
  const G=typeof GAL!=='undefined'&&Array.isArray(GAL)?GAL:[];const has=new Set(G.map(g=>g&&g.uid));
  Object.values(MKS).forEach(x=>{if(x&&x.uid&&x.isOpen&&!has.has(x.uid))mkXFetch(x.uid)});if(me&&!has.has(me))mkXFetch(me)}
/* 내가 가판대를 바꾼 시각을 같이 저장(서버 것과 비교용) */
{const _mss2=myStallSave;myStallSave=function(){try{myStall().t=Date.now()}catch(e){}return _mss2.apply(this,arguments)}}
window.mkPaint=mkPaint;
})();
