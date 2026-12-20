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
const kindNm={char:'캐릭터',room:'미니룸',rc:'레시피',skin:'스킨',pet:'펫'};
const kindIc={char:'tChar',room:'house',rc:'tRecipe',skin:'spark',pet:'heart'};
let MY_ST=null,MK_SAVET=0;
function myStall(){if(MY_ST)return MY_ST;try{const o=JSON.parse(localStorage.getItem(MK_K)||'null');MY_ST=o&&typeof o==='object'?{isOpen:!!o.isOpen,title:String(o.title||'').slice(0,20),items:Array.isArray(o.items)?o.items:[]}:{isOpen:false,title:'',items:[]}}catch(e){MY_ST={isOpen:false,title:'',items:[]}}return MY_ST}
function myStallSave(){clearTimeout(MK_SAVET);MK_SAVET=setTimeout(()=>{try{localStorage.setItem(MK_K,JSON.stringify(MY_ST))}catch(e){}},600)}
const tid=(type,ref)=>type+':'+String(ref).slice(0,60);
/* 다른 사람 가판대 */
function mkStalls(){const G=typeof GAL!=='undefined'&&Array.isArray(GAL)?GAL:[];const me=typeof GAL_UID!=='undefined'?GAL_UID:'';const by={};
  G.forEach(g=>{if(!g||!g.uid||g.uid===me||!g.img)return;const s=by[g.uid]||(by[g.uid]={id:'u:'+g.uid,uid:g.uid,nick:String(g.nick||'익명').slice(0,10),code:g.code||'',items:[],sample:false});
    if(!s.code&&g.code)s.code=g.code;s.items.push({tradeId:tid(g.kind,g.id),type:g.kind==='room'?'room':'char',ref:g.id,name:g.kind==='room'?'미니룸':'캐릭터',img:g.img,price:galPrice(g),ts:+g.ts||0,buys:(g.buys||[]).length})});
  const L=Object.values(by).map(s=>{s.min=Math.min(...s.items.map(i=>i.price));const ks=[...new Set(s.items.map(i=>kindNm[i.type]))];s.title=`${s.nick}네 ${ks.join(' · ')}`;s.ava=(s.items.find(i=>i.type==='char')||{}).img||'';return s});
  return L.sort((a,b)=>b.items.length-a.items.length)}
function mkMine(){const S=myStall();if(!S.isOpen)return null;const it=mkMyItems().filter(i=>!S.items.some(x=>x.type===i.type&&x.ref===i.ref&&x.on===false));
  if(!it.length)return null;const ava=(typeof MYAVA==='object'&&MYAVA&&MYAVA.img)||'';return {id:'me',uid:'me',nick:String(typeof NICK!=='undefined'&&NICK||'나').slice(0,10),code:'',items:it,min:Math.min(...it.map(i=>i.price)),title:S.title||`${String(typeof NICK!=='undefined'&&NICK||'나').slice(0,8)}네 가판대`,ava,mine:true}}
/* 내가 팔 수 있는 것 (공식 BGM · 확정 고양이는 처음부터 빠져요) */
function mkMyItems(){const out=[];try{const me=typeof GAL_UID!=='undefined'?GAL_UID:'';(typeof GAL!=='undefined'?GAL:[]).filter(g=>g&&g.uid===me&&g.img).forEach(g=>out.push({tradeId:tid(g.kind,g.id),type:g.kind==='room'?'room':'char',ref:g.id,name:g.kind==='room'?'미니룸':'캐릭터',img:g.img,price:galPrice(g)}))}catch(e){}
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
function miniStall(s,i,cls){const nm=String(s.mine&&myStall().title?myStall().title:`${s.nick||''}네`);return `<span class="mk-st2 ${cls||''}"><span class="mk-st2-own">${ava(s)}</span><img class="mk-st2-img" src="img/market/stall.png" alt="" draggable="false"><span class="mk-st2-nm${nm.length>6?' is-long':''}">${esc(nm)}</span></span>`}
function miniStallOld(s,i,cls){const k=(i<0?0:i);const c=MK_AWN[k%MK_AWN.length];return `<span class="mk-tent ${cls||''}${k%2?' is-r':''}" style="--awn:${c}"><i class="mk-flag">${pxi(MK_FLAG[k%MK_FLAG.length])}</i><i class="mk-awn"></i><span class="mk-own">${ava(s)}</span>${mkPet(s)}<i class="mk-cnt"></i><i class="mk-crate"></i></span>`}
function stallHTML(s,i){return `<button type="button" class="mk-stall${s.mine?' is-mine':''}${s.sample?' is-sample':''}${MK_SEL===s.id?' on':''}" data-mkst="${esc(s.id)}" data-i="${i}" aria-label="${esc(s.title)} 가판대">
  ${miniStall(s,i)}</button>`}
function mkPaint(){const P=$('#cfMkt');if(!P||P.hidden)return;const {L,n}=mkAll();const F=mkFilter(L);const show=MK_MORE?F:F.slice(0,8);
  const rows=[];for(let i=0;i<show.length;i+=2)rows.push(show.slice(i,i+2));
  const cnt=$('#mkCnt');const ban=$('#mkBan');if(ban)ban.innerHTML=`${pxi('horn')}<span>현재 <b>${n}</b>개의 유저 가판대가 영업 중이에요!</span><img class="mk-bcat" src="img/cats/persian-sit.png" alt="">`;if(cnt){cnt.innerHTML=`${pxi('pMem')}<b>${n}</b>`;cnt.setAttribute('aria-label',`현재 ${n}개의 가판대가 영업 중이에요`)}
  const pl=$('#mkPlaza');if(!pl)return;
  const slots=[],rest=show;rows.length=0;for(let i=0;i<rest.length;i+=2)rows.push(rest.slice(i,i+2));
  const scene=`<div class="mk-topwrap"><img class="mk-bgtop" src="img/market/top.jpg" alt="" aria-hidden="true">${slots.map((st,k)=>`<div class="mk-slot s${k}">${stallHTML(st,k)}</div>`).join('')}${slots.length?`<span class="mk-say mk-say-top" aria-hidden="true">${MK_SAY[0]}</span>`:''}</div>`;
  const floor=(inner,ri,last)=>`<div class="mk-row mk-imgrow">${inner}</div>`;
  pl.innerHTML=scene+(rows.length?rows.map((r,ri)=>floor(`${stallHTML(r[0],ri*2)}<span class="mk-mid" aria-hidden="true"><span class="mk-say">${MK_SAY[ri%MK_SAY.length]}</span>${ri===0?'<img class="mk-walker" src="img/default-char.png" alt="">':''}</span>${r[1]?stallHTML(r[1],ri*2+1):'<span class="mk-stall is-empty" aria-hidden="true"></span>'}`,ri,ri===rows.length-1)).join(''):'')+(show.length?'':floor(`<p class="mk-empty">${MK_Q.trim()?'찾는 가판대가 없어요':'아직 열린 가판대가 없어요'}</p>`,0,false))+'<img class="mk-bgbot" src="img/market/bottom.jpg" alt="" aria-hidden="true">'+`
    ${F.length>8?`<button type="button" class="mk-more" data-mkmore>${MK_MORE?'접기':`가판대 더 보기 ${F.length-8}`}</button>`:''}`;
  const fab=$('#mkFab');if(fab){fab.hidden=big();fab.disabled=vis();fab.innerHTML=`${pxi('tent')}<span>${myStall().isOpen?'내 가판대 관리':'내 노점상 열기'}</span>`}
  mkSheetPaint()}
function mkFind(id){return mkAll().L.find(s=>s.id===id)}
function mkIl(s){return !!(s.code&&typeof friends==='function'&&friends().some(f=>f.code===s.code))}
function mkIdx(id){const {L}=mkAll();return Math.max(0,mkFilter(L).findIndex(s=>s.id===id))}
function mkSheetPaint(){const sh=$('#mkSheet');if(!sh)return;const s=MK_SEL&&mkFind(MK_SEL);if(!s){sh.hidden=true;return}sh.hidden=false;const il=mkIl(s);
  sh.innerHTML=`<div class="mks-top">${miniStall(s,mkIdx(s.id),'is-big')}<div class="mks-r"><div class="mks-h"><b>${pxi('star')} ${esc(s.nick)}네 가판대</b><button type="button" class="mks-x" data-mkx aria-label="닫기">✕</button></div>
    <p class="mks-who">판매자 : ${esc(s.nick)}${s.mine?' (나)':''}${il?` <span class="mks-sep">|</span> ${pxi('pMem')} 일촌`:''}${s.sample?' <span class="mks-sep">|</span> 예시':''}</p>
    <div class="mks-items">${s.items.slice(0,3).map(i=>`<span class="mks-it"><span class="mks-im">${i.img?`<img src="${esc(i.img)}" alt="" loading="lazy">`:pxi(kindIc[i.type]||'spark')}</span><span class="mks-in">${esc(i.name)}</span><span class="mks-ip">${coImg()}${i.price}</span></span>`).join('')}</div></div></div>
  <div class="mks-acts">${s.mine?`<button type="button" class="mks-b" data-mkmy>가판대 관리</button>`:`<button type="button" class="mks-b" data-mkchat="${esc(s.id)}"${s.sample||!s.uid?' disabled':''}>${pxi('chat')} 대화/교환</button>`}<button type="button" class="mks-b is-go" data-mkshop="${esc(s.id)}">${pxi('bag')} 상점 들어가기</button></div>`}
/* 가판대 안 */
let MKO_TAB='items',MKO_ID='';
function mkAgo(t){if(!t)return '';const m=Math.max(1,Math.round((Date.now()-t)/6e4));return m<60?`${m}분 전`:m<1440?`${Math.round(m/60)}시간 전`:`${Math.round(m/1440)}일 전`}
function mkShopOpen(id,tab){const s=mkFind(id);if(!s)return;MKO_ID=id;if(tab)MKO_TAB=tab;else if(!$('#mkShopOv').classList.contains('on'))MKO_TAB='items';const ov=$('#mkShopOv');const il=mkIl(s);
  const last=Math.max(0,...s.items.map(i=>i.ts||0)),first=Math.min(...s.items.map(i=>i.ts||Date.now())),sold=s.items.reduce((a,i)=>a+(i.buys||0),0);
  ov.querySelector('.mko-body').innerHTML=`<div class="mko-top">${miniStall(s,mkIdx(s.id),'is-big')}<div class="mko-r"><div class="mko-h"><b>${esc(s.nick)}네 가판대 ${pxi('star')}</b><button type="button" class="mko-x" data-mkclose aria-label="닫기">✕</button></div>
      <p class="mks-who">판매자 : ${esc(s.nick)}${s.mine?' (나)':''}${il?` <span class="mks-sep">|</span> 일촌`:''}</p><p class="mko-say">${esc(s.title)}</p></div></div>
    <p class="mko-sec">판매 상품 (${s.items.length})</p>
    ${true?`<ul class="mko-l mko-grid">${s.items.map(i=>{const g=i.type==='char'||i.type==='room'?(typeof GAL!=='undefined'?GAL:[]).find(x=>x.id===i.ref):null;const own=g&&typeof galOwned==='function'&&galOwned(g);
      return `<li class="mko-card"><span class="mko-im">${i.img?`<img src="${esc(i.img)}" alt="" loading="lazy">`:pxi(kindIc[i.type]||'spark')}</span><span class="mko-n"><b>${esc(i.name)}</b><span class="mko-p">${coImg()}${Number(i.price).toLocaleString('ko-KR')}</span></span>
      ${s.sample?'<button type="button" class="mko-b" disabled>예시</button>':s.mine?'<button type="button" class="mko-b" disabled>내 것</button>':`<button type="button" class="mko-b is-buy" data-mkbuy="${esc(i.ref)}" data-mktid="${esc(i.tradeId)}">${own?'쓰기':'구매하기'}</button>`}</li>`}).join('')}</ul>`
    :`<dl class="mko-info"><div><dt>판매자</dt><dd>${esc(s.nick)}${il?' (일촌)':''}</dd></div><div><dt>파는 물건</dt><dd>${s.items.length}개</dd></div>${s.sample?'':`<div><dt>팔린 횟수</dt><dd>${sold}번</dd></div><div><dt>처음 올린 날</dt><dd>${first&&isFinite(first)?new Date(first).toLocaleDateString('ko-KR'):'-'}</dd></div>`}</dl>`}
    ${s.sample?'<p class="mko-foot">예시 가판대예요 · 살 수 없어요</p>':`<p class="mko-foot">${pxi('clock')||''} 영업 중${last?` · 마지막 올림 ${mkAgo(last)}`:''}</p>`}`;
  ov.classList.add('on');try{playSfx('select')}catch(e){}}
/* 내 노점상 */
function mkMyOpen(){if(vis()){toast('내 홈피로 돌아와서 가판대를 열어 주세요');return}if(big())return;const ov=$('#mkMyOv');const S=myStall();const items=mkMyItems();
  const on=i=>!S.items.some(x=>x.type===i.type&&x.ref===i.ref&&x.on===false);
  ov.querySelector('.mko-body').innerHTML=`<p class="mh-sh mko-head"><b>${pxi('tent')} 내 노점상</b><button type="button" class="btn--text" data-mkclose>닫기</button></p>
    <div class="mkm-open"><button type="button" class="mkm-tg${S.isOpen?' on':''}" data-mkopen aria-pressed="${S.isOpen}">${S.isOpen?'영업 중':'문 닫음'}</button><input id="mkTitle" maxlength="20" placeholder="가판대 간판" value="${esc(S.title)}" aria-label="가판대 간판"></div>
    <ul class="mko-l">${items.length?items.map(i=>`<li><span class="mko-im">${i.img?`<img src="${esc(i.img)}" alt="" loading="lazy">`:pxi(kindIc[i.type])}</span><span class="mko-n">${esc(i.name)}<em>${kindNm[i.type]}</em></span>
      ${i.type==='rc'?`<label class="mkm-pr">${coImg()}<input type="number" inputmode="numeric" min="0" max="999" value="${i.price}" data-mkrcpr="${esc(i.ref)}" aria-label="가격"></label>`:`<span class="mko-p">${coImg()}${i.price}</span>`}
      <button type="button" class="mko-b${on(i)?' is-buy':''}" data-mkput="${esc(i.type+'|'+i.ref)}">${on(i)?'진열 중':'진열'}</button></li>`).join(''):'<li class="mkm-none">진열할 물건이 없어요</li>'}</ul>
    <div class="mkm-add"><span class="mkm-up"><label class="mkm-pr">${coImg()}<input id="mkUpPr" type="number" inputmode="numeric" min="0" max="999" value="${CO_PRICE.char}" aria-label="올릴 가격"></label><button type="button" class="mko-b" data-mkup="char">${pxi('tChar')} 내 캐릭터 올리기</button><button type="button" class="mko-b" data-mkup="room">${pxi('house')} 내 미니룸 올리기</button></span><button type="button" class="mko-b" disabled>스킨</button><button type="button" class="mko-b" disabled>펫</button></div>`;
  ov.classList.add('on');try{playSfx('select')}catch(e){}}
function mkUp(kind){if(vis()||big())return;let v=parseInt(($('#mkUpPr')||{}).value,10);if(!Number.isFinite(v))v=kind==='room'?CO_PRICE.room:CO_PRICE.char;try{GAL_UP_PRICE=Math.max(0,Math.min(999,v))}catch(e){}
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
document.addEventListener('input',e=>{if(e.target&&e.target.id==='mkQ'){MK_Q=e.target.value;MK_SEL='';mkPaint()}
  if(e.target&&e.target.id==='mkTitle'){const S=myStall();S.title=e.target.value.slice(0,20);myStallSave()}});
document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('[data-mkrcpr]');if(!i)return;const S=rcsGet();const k=i.dataset.mkrcpr;if(!(k in S))return;let v=Math.round(+i.value);if(!Number.isFinite(v))v=CO_PRICE.rc;v=Math.max(0,Math.min(999,v));i.value=v;S[k]=v;rcsSet(S);try{playSfx('tap')}catch(x){}toast(`가격을 ${v}코인으로 바꿨어요`);mkPaint()});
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
    const G=$('#galGrid');if(!G){toast('잠시 후 다시 눌러 주세요');return}const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.gsbuy=D.mkbuy;G.appendChild(b);$('#mkShopOv').classList.remove('on');try{b.click()}finally{setTimeout(()=>b.remove(),8000)}return}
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
window.mkPaint=mkPaint;
})();
