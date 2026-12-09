/* ── 레시피 사진: 레시피마다 음식 사진 1장 ──
   우선순위: ① 내가 고른 사진(갤러리 업로드 · 음식 스티커)  ② 인스타 게시물 사진(r.img)  ③ 명예의 전당: 만개의레시피 원문 대표 사진  ④ 메뉴 종류별 기본 그림(앱 안 SVG)
   저장: localStorage 'fridge-chef-rphoto' = {레시피id:{img:data URL(480×360 JPEG),from:'upload'|'sticker',ts}}
   목록 카드: 왼쪽 정사각형 썸네일 + 오른쪽 글(만개의레시피 목록처럼) · 상세: 위쪽 큰 사진
   사진은 테마 색 영향 없이 원본 색 그대로 보여요(.rph img{filter:none}). */
const RP_KEY='fridge-chef-rphoto',RP_W=480,RP_H=360;
const rpMap=()=>{const m0=typeof lsCached==='function'?lsCached(RP_KEY):lsJ(RP_KEY,{}),m=m0&&typeof m0==='object'&&!Array.isArray(m0)?{...m0}:{};return m&&typeof m==='object'&&!Array.isArray(m)?m:{}};
const rpOkImg=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
// 인스타 레시피는 저장 전(ig-)·저장 후(my-ig-) id가 달라서 둘 다 찾아봐요
function rpGet(id){const m=rpMap();id=String(id||'');const v=m[id]||m[id.replace(/^my-ig-/,'ig-')]||m[id.replace(/^ig-/,'my-ig-')];return v&&rpOkImg(v.img)?v:null}
function rpSet(id,v){const m=rpMap();if(v)m[id]={...v,ts:Date.now()};else{delete m[id];delete m[String(id).replace(/^my-ig-/,'ig-')];delete m[String(id).replace(/^ig-/,'my-ig-')]}
  try{localStorage.setItem(RP_KEY,JSON.stringify(m));return true}catch(e){playSfx('error');toast('폰 저장 공간이 가득 찼어요. 안 쓰는 사진이나 스티커를 지워 주세요');return false}}

/* ── 기본 그림: 메뉴 이름으로 종류를 골라요 ── */
const RP_KINDS=[['stew',/찌개|전골|짜글이|조림|[^가-힣]?탕$|탕\s|감자탕|닭볶음탕/],['soup',/국$|국\s|미역국|된장국|북엇국|스프|수프/],
  ['noodle',/면|라면|국수|파스타|우동|짜장|짬뽕|냉면|스파게티|칼국수|라볶이/],['rice',/덮밥|볶음밥|밥$|밥\s|비빔밥|김밥|주먹밥|리조또|카레|오므라이스|죽$|솥밥/],
  ['egg',/계란|달걀|[^가-힣]전$|^.{1,6}전$|부침|오믈렛|스크램블|에그|지단|계란찜/],['grill',/구이|스테이크|삼겹|불고기|갈비|바베큐|목살|수육|보쌈/],
  ['fried',/튀김|치킨|가라아게|까스|커틀릿|강정|나초|감자튀김|크로켓/],['stir',/볶음|볶이|제육|잡채|두루치기/],
  ['salad',/샐러드|무침|나물|겉절이|냉채|피클|냉국/],['bread',/토스트|샌드위치|빵|버거|피자|핫도그|또띠아|퀘사디아|브런치/]];
function rpKind(r){const n=String(r&&r.name||'');for(const [k,re] of RP_KINDS)if(re.test(n))return k;return (r&&Array.isArray(r.tags)&&r.tags.includes('drink'))?'snack':'plate'}
const RP_BG={stew:'#F4E2CC',soup:'#E9F0E4',noodle:'#F7E8C8',rice:'#EEF1E6',egg:'#FBF0CF',grill:'#F3DED6',fried:'#F8E7CC',stir:'#F1E3D3',salad:'#E6F1DE',bread:'#F6E6D2',snack:'#F2E4DA',plate:'#EFE8DE'};
const rpBowl=(rim,inner)=>`<ellipse cx="80" cy="96" rx="44" ry="8" fill="#000" opacity=".08"/><path d="M34 62 Q36 98 80 98 Q124 98 126 62 Z" fill="${rim}"/><ellipse cx="80" cy="62" rx="46" ry="15" fill="${rim}"/><ellipse cx="80" cy="62" rx="41" ry="12" fill="${inner}"/>`;
const rpPlate=`<ellipse cx="80" cy="98" rx="56" ry="9" fill="#000" opacity=".08"/><ellipse cx="80" cy="78" rx="62" ry="24" fill="#FFFFFF"/><ellipse cx="80" cy="78" rx="48" ry="17" fill="#F4F1EC"/>`;
const RP_ART={
  stew:`<ellipse cx="80" cy="100" rx="48" ry="8" fill="#000" opacity=".1"/><path d="M30 58 Q32 100 80 100 Q128 100 130 58 Z" fill="#3A2A22"/><ellipse cx="80" cy="58" rx="50" ry="17" fill="#2A1E18"/><ellipse cx="80" cy="58" rx="43" ry="13" fill="#D8432A"/>
    <rect x="58" y="50" width="11" height="9" rx="2" fill="#FFF6E6"/><rect x="84" y="55" width="11" height="9" rx="2" fill="#FFF6E6"/><rect x="96" y="47" width="10" height="8" rx="2" fill="#FFF6E6"/>
    <circle cx="74" cy="62" r="3.5" fill="#6DB33F"/><circle cx="74" cy="62" r="1.4" fill="#DDF3C8"/><circle cx="104" cy="60" r="3.5" fill="#6DB33F"/><circle cx="66" cy="52" r="3" fill="#6DB33F"/><circle cx="90" cy="49" r="3" fill="#B8341F"/>
    <path d="M62 34 q5 -7 0 -14 M80 30 q5 -7 0 -14 M98 34 q5 -7 0 -14" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`,
  soup:rpBowl('#FFFFFF','#EED9A8')+`<path d="M58 60 q6 -6 12 0 t12 0" stroke="#2F5D3A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M84 66 q6 -5 12 0" stroke="#2F5D3A" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="96" y="55" width="9" height="8" rx="2" fill="#FFF8EC"/><circle cx="66" cy="68" r="2.5" fill="#7BBF4A"/>`,
  noodle:rpBowl('#FFFFFF','#E9A74A')+`<path d="M48 60 q8 -8 16 0 t16 0 t16 0 t16 0" stroke="#F8DE8E" stroke-width="4" fill="none"/><path d="M52 67 q8 -8 16 0 t16 0 t16 0" stroke="#F8DE8E" stroke-width="4" fill="none"/>
    <ellipse cx="96" cy="58" rx="10" ry="7" fill="#fff"/><circle cx="96" cy="58" r="4.5" fill="#F4A21B"/><circle cx="64" cy="56" r="3" fill="#5DAE3B"/><circle cx="72" cy="60" r="3" fill="#5DAE3B"/><rect x="110" y="20" width="4" height="52" rx="2" fill="#B98A57" transform="rotate(18 112 46)"/><rect x="118" y="20" width="4" height="52" rx="2" fill="#B98A57" transform="rotate(22 120 46)"/>`,
  rice:rpBowl('#FFFFFF','#FAFAF4')+`<path d="M44 62 Q80 30 116 62 Z" fill="#FBFBF6"/><g fill="#E9E6DA"><ellipse cx="60" cy="56" rx="2" ry="1"/><ellipse cx="74" cy="50" rx="2" ry="1"/><ellipse cx="92" cy="52" rx="2" ry="1"/><ellipse cx="104" cy="58" rx="2" ry="1"/></g>
    <path d="M68 44 q12 -10 26 0 q6 8 -4 12 q-12 6 -22 -2 q-6 -5 0 -10z" fill="#FFFFFF" stroke="#EEE" /><circle cx="81" cy="47" r="6" fill="#F6AE16"/><circle cx="58" cy="58" r="3.5" fill="#5DAE3B"/><circle cx="106" cy="55" r="3.5" fill="#E2552E"/>`,
  egg:rpPlate+`<path d="M44 76 Q46 60 80 60 Q114 60 116 76 Q114 90 80 90 Q46 90 44 76Z" fill="#F6C945"/><path d="M50 70 Q80 62 110 70" stroke="#F9DC7A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M56 76 l8 -5 l8 5 l8 -5 l8 5 l8 -5 l8 5" stroke="#D33A2C" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="104" cy="84" r="3" fill="#5DAE3B"/>`,
  grill:`<ellipse cx="80" cy="100" rx="58" ry="8" fill="#000" opacity=".1"/><rect x="22" y="44" width="116" height="54" rx="10" fill="#3D3A38"/><g stroke="#55504C" stroke-width="3"><path d="M30 56h100M30 68h100M30 80h100M30 92h100"/></g>
    <path d="M36 62 q20 -12 40 0 l-4 14 q-18 8 -34 -2z" fill="#C8604A"/><path d="M80 58 q22 -10 44 2 l-4 14 q-20 8 -38 -2z" fill="#D06B52"/><path d="M50 80 q22 -10 44 2 l-4 12 q-20 8 -38 -2z" fill="#C25B44"/>
    <g stroke="#6B2A1E" stroke-width="2.5" stroke-linecap="round"><path d="M46 62l8 8M58 60l8 8M92 60l8 8M104 60l8 8M64 82l8 8M76 82l8 8"/></g><ellipse cx="120" cy="88" rx="12" ry="6" fill="#6DB33F"/>`,
  stir:`<ellipse cx="74" cy="100" rx="50" ry="8" fill="#000" opacity=".1"/><rect x="118" y="66" width="38" height="8" rx="4" fill="#2C2A28" transform="rotate(-12 118 70)"/><ellipse cx="72" cy="72" rx="54" ry="26" fill="#2E2C2A"/><ellipse cx="72" cy="70" rx="46" ry="20" fill="#3F3B38"/>
    <g><rect x="44" y="62" width="14" height="8" rx="3" fill="#E8743B"/><rect x="66" y="56" width="14" height="8" rx="3" fill="#8B4A2B"/><rect x="88" y="64" width="14" height="8" rx="3" fill="#E8743B"/><rect x="56" y="74" width="14" height="8" rx="3" fill="#8B4A2B"/><rect x="80" y="74" width="12" height="7" rx="3" fill="#C9502B"/>
    <ellipse cx="74" cy="68" rx="6" ry="3" fill="#5BA544"/><ellipse cx="98" cy="76" rx="6" ry="3" fill="#5BA544"/><ellipse cx="50" cy="74" rx="5" ry="3" fill="#F2D06B"/></g>`,
  fried:rpPlate+`<g><path d="M48 70 q6 -12 18 -6 q10 6 2 14 q-12 8 -20 -8z" fill="#E2A13B"/><path d="M70 64 q8 -12 20 -4 q8 8 -2 14 q-12 6 -18 -10z" fill="#D9932C"/><path d="M60 80 q8 -10 18 -4 q8 8 -2 12 q-12 4 -16 -8z" fill="#E8AE48"/><path d="M84 78 q8 -10 18 -2 q6 8 -4 12 q-10 2 -14 -10z" fill="#DB9A35"/>
    <circle cx="56" cy="68" r="1.6" fill="#F7D48A"/><circle cx="80" cy="66" r="1.6" fill="#F7D48A"/><circle cx="70" cy="82" r="1.6" fill="#F7D48A"/></g><ellipse cx="112" cy="70" rx="10" ry="5" fill="#fff" stroke="#E5DED3"/><ellipse cx="112" cy="69" rx="7" ry="3" fill="#D8432A"/>`,
  salad:rpPlate+`<g><ellipse cx="62" cy="72" rx="14" ry="7" fill="#5DAE4B" transform="rotate(-20 62 72)"/><ellipse cx="82" cy="66" rx="15" ry="7" fill="#8CCB5E" transform="rotate(10 82 66)"/><ellipse cx="96" cy="76" rx="14" ry="7" fill="#4E9A3E" transform="rotate(-10 96 76)"/><ellipse cx="72" cy="82" rx="13" ry="6" fill="#7DC055" transform="rotate(14 72 82)"/>
    <circle cx="70" cy="68" r="5" fill="#E2412F"/><circle cx="92" cy="70" r="5" fill="#E2412F"/><circle cx="84" cy="80" r="4" fill="#F2C744"/><rect x="58" y="76" width="9" height="4" rx="2" fill="#F08A3C"/></g>`,
  bread:`<ellipse cx="80" cy="100" rx="56" ry="8" fill="#000" opacity=".1"/><rect x="24" y="56" width="112" height="40" rx="8" fill="#C98B4F"/><rect x="24" y="56" width="112" height="6" rx="3" fill="#B67A42"/>
    <path d="M40 76 q0 -22 22 -22 q22 0 22 22 v14 h-44z" fill="#B97A3D"/><path d="M44 78 q0 -18 18 -18 q18 0 18 18 v10 h-36z" fill="#EBC27C"/><path d="M80 76 q0 -22 22 -22 q22 0 22 22 v14 h-44z" fill="#B97A3D"/><path d="M84 78 q0 -18 18 -18 q18 0 18 18 v10 h-36z" fill="#EBC27C"/>
    <ellipse cx="62" cy="76" rx="9" ry="6" fill="#fff"/><circle cx="62" cy="76" r="4" fill="#F4A21B"/><rect x="90" y="70" width="24" height="6" rx="3" fill="#F2C744"/><rect x="92" y="78" width="20" height="5" rx="2.5" fill="#E35A4A"/>`,
  snack:rpPlate+`<g stroke="#A97A4A" stroke-width="3" stroke-linecap="round"><path d="M46 92 L92 54"/><path d="M68 94 L114 56"/></g><g><rect x="52" y="76" width="12" height="10" rx="3" fill="#C8604A" transform="rotate(-40 58 81)"/><rect x="64" y="66" width="12" height="10" rx="3" fill="#6DB33F" transform="rotate(-40 70 71)"/><rect x="76" y="58" width="12" height="10" rx="3" fill="#C8604A" transform="rotate(-40 82 63)"/>
    <rect x="74" y="78" width="12" height="10" rx="3" fill="#E8B34A" transform="rotate(-40 80 83)"/><rect x="86" y="68" width="12" height="10" rx="3" fill="#C8604A" transform="rotate(-40 92 73)"/><rect x="98" y="60" width="12" height="10" rx="3" fill="#E8B34A" transform="rotate(-40 104 65)"/></g>`,
  plate:rpPlate+`<path d="M52 78 Q60 58 80 58 Q100 58 108 78 Q94 88 80 88 Q66 88 52 78Z" fill="#D9A066"/><ellipse cx="70" cy="70" rx="8" ry="5" fill="#E8743B"/><ellipse cx="90" cy="68" rx="8" ry="5" fill="#8B4A2B"/><circle cx="80" cy="76" r="5" fill="#5DAE3B"/><circle cx="96" cy="78" r="3.5" fill="#F2C744"/><circle cx="64" cy="80" r="3.5" fill="#5DAE3B"/>`};
const RP_SVG={};
function rpFallback(r){const k=rpKind(r);if(RP_SVG[k])return RP_SVG[k];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice"><rect width="160" height="100" fill="${RP_BG[k]}"/><rect y="88" width="160" height="12" fill="#000" opacity=".03"/><g transform="translate(0 -6)">${RP_ART[k]}</g></svg>`;
  return RP_SVG[k]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
function rpSrc(r){const u=rpGet(r.id);if(u)return {src:u.img,by:u.from};if(r.img&&/^https:\/\//.test(r.img)){const L=typeof igImgSrcs==='function'?igImgSrcs(r.img):[r.img];if(L.length)return {src:L[0],alt:L.slice(1).join('|'),by:'insta'}}
  if(r.hall){const h=hpGet(r);if(h)return {src:h,by:'hall'};hpWant(r)}return {src:rpFallback(r),by:'basic'}}
const RP_CAM='<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5 3h6l1 2h2v8H2V5h2z" fill="none" stroke="#222" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8" cy="9" r="2.4" fill="none" stroke="#222" stroke-width="1.6"/></svg>';
function rphotoHTML(r,where){const s=rpSrc(r),fb=rpFallback(r);
  return `<figure class="rph rph-${where}${s.by==='basic'?' is-basic':''}${s.by==='hall'?' is-hall':''}" data-rid="${esc(r.id)}" style="--rp-bg:${RP_BG[rpKind(r)]}"><img src="${esc(s.src)}" alt="${esc(r.name)} 사진" loading="lazy" referrerpolicy="no-referrer" data-alt="${esc(s.alt||'')}" data-fb="${esc(fb)}" onerror="window.rpImgErr&&rpImgErr(this)">${
    (r.ig||/instagram\.com|instagr\.am|youtu/i.test(r.src||''))?''/* 인스타·유튜브 레시피는 사진을 고르지 않아요: 게시물 사진을 자동으로, 안 되면 기본 그림 */
    :where==='detail'?`<button type="button" class="chip rph-edit" data-rphoto="${esc(r.id)}">사진 변경</button>`:`<button type="button" class="rph-cam" data-rphoto="${esc(r.id)}" aria-label="${esc(r.name)} 사진 변경">${RP_CAM}</button>`}${s.by==='insta'?`<span class="rph-tag">${/youtu/i.test(r.src||'')?'유튜브':'인스타'}</span>`:s.by==='sticker'?'<span class="rph-tag">내 스티커</span>':s.by==='hall'?'<span class="rph-tag">사진 · 만개의레시피</span>':''}</figure>`}

/* ── 사진 고르는 창 ── */
document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="rpOv"><div class="modal rp-sheet" role="dialog" aria-modal="true" aria-labelledby="rpT">
  <h2 id="rpT">사진 변경</h2><p class="t-caption" id="rpName"></p>
  <figure class="rph rph-sheet"><img id="rpPrev" alt=""></figure>
  <div class="rp-acts"><button type="button" class="chip" id="rpPick">갤러리에서 고르기</button><button type="button" class="chip" id="rpReset">기본 그림으로</button></div>
  <input type="file" id="rpFile" accept="image/*" hidden>
  <p class="mh-sh"><b>내 음식 스티커에서 고르기</b></p><div class="rp-stk" id="rpStk"></div>
  <div class="stk-btns"><button type="button" class="btn btn--primary" id="rpClose">닫기</button></div></div></div>`);
let RP_T=null,RP_PENDING=null;// RP_T: 레시피 id 또는 '__form'(추가·수정 화면)
const rpRecipe=id=>id==='__form'?{id:editId||'__new',name:$('#f-name').value||'새 레시피',tags:[],img:(MY.find(x=>x.id===editId)||{}).img}:findR(id)||IGR.find(x=>x.id===id)||{id,name:''};
function rpAllStickers(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||!k.startsWith('fridge-chef-stk:'))continue;const L=JSON.parse(localStorage.getItem(k)||'[]');
  if(Array.isArray(L))for(const s of L)if(s&&s.id&&rpOkImg(s.img))out.push(s)}}catch(e){}return out.sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,60)}
function rpCurSrc(){if(RP_T==='__form'){if(RP_PENDING)return RP_PENDING==='reset'?rpFallback(rpRecipe('__form')):RP_PENDING.img;return rpSrc(rpRecipe('__form')).src}return rpSrc(rpRecipe(RP_T)).src}
function rpOpen(id){RP_T=id;const r=rpRecipe(id);$('#rpName').textContent=r.name||'';$('#rpPrev').src=rpCurSrc();
  const S=rpAllStickers();$('#rpStk').innerHTML=S.length?S.map(s=>`<button type="button" class="stk-t" data-rpstk="${esc(s.id)}" aria-label="${esc(s.name||'음식 스티커')} 고르기"><img src="${s.img}" alt=""><span>${esc(s.name||'')}</span></button>`).join('')
    :'<p class="t-caption">아직 만든 스티커가 없어요. 파티 → 게시물에서 음식 사진으로 스티커를 만들 수 있어요.</p>';
  $('#rpOv').classList.add('on');document.body.style.overflow='hidden';playSfx('select');fxPop($('#rpOv .modal'))}
function rpClose(){$('#rpOv').classList.remove('on');if(!document.querySelector('.ov.on'))document.body.style.overflow=''}
function rpLoad(src){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src})}
// 갤러리 사진: 가운데를 4:3으로 잘라 480×360 JPEG (목록 카드는 정사각형으로 가운데만 보여요)
async function rpFromFile(file){const url=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(file)});const im=await rpLoad(url);
  const c=document.createElement('canvas');c.width=RP_W;c.height=RP_H;const x=c.getContext('2d');const k=Math.max(RP_W/im.width,RP_H/im.height),w=im.width*k,h=im.height*k;
  x.imageSmoothingQuality='high';x.drawImage(im,(RP_W-w)/2,(RP_H-h)/2,w,h);return c.toDataURL('image/jpeg',.82)}
// 스티커: 따뜻한 밝은 바탕 위에 가운데로
async function rpFromSticker(img){const im=await rpLoad(img);const c=document.createElement('canvas');c.width=RP_W;c.height=RP_H;const x=c.getContext('2d');
  x.fillStyle='#FFF7EC';x.fillRect(0,0,RP_W,RP_H);const k=Math.min(RP_W*.8/im.width,RP_H*.86/im.height),w=im.width*k,h=im.height*k;x.drawImage(im,(RP_W-w)/2,(RP_H-h)/2,w,h);return c.toDataURL('image/jpeg',.85)}
function rpApply(v){// v: {img,from} | 'reset'
  if(RP_T==='__form'){RP_PENDING=v;rpFormPaint();$('#rpPrev').src=rpCurSrc();playSfx(v==='reset'?'reject':'success');fxPop($('#rpPrev'));toast(v==='reset'?'기본 그림으로 바꿨어요 (저장하면 적용돼요)':'사진을 골랐어요 (저장하면 적용돼요)');return}
  if(!rpSet(RP_T,v==='reset'?null:v))return;$('#rpPrev').src=rpCurSrc();rpRefresh();playSfx(v==='reset'?'reject':'success');fxPop($('#rpPrev'));
  toast(v==='reset'?'기본 그림으로 바꿨어요':'레시피 사진을 바꿨어요');const f=document.querySelector(`#detail .rph`);f&&fxPop(f)}
// 진짜 음식 사진이 있는 메뉴인지 (내가 고른 사진 · 인스타/유튜브 사진 · 명예의 전당 원문 사진). 사진 목록을 아직 못 받았으면 숨기지 않아요
function rpHas(r){if(!HP_LIST||!Object.keys(HP_LIST).length)return true;if(rpGet(r.id))return true;if(r.img&&/^https:\/\//.test(r.img)&&(typeof igIsImg!=='function'||igIsImg(r.img)))return true;return !!(r.hall&&hpGet(r))}
function rpRefresh(){render();if(typeof igRender==='function')igRender()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rphoto]');if(!b)return;e.preventDefault();e.stopPropagation();rpOpen(b.dataset.rphoto)},true);
$('#rpPick').addEventListener('click',()=>{playSfx('tap');$('#rpFile').click()});
$('#rpFile').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;if(!/^image\//.test(f.type||'image/')){playSfx('error');toast('사진 파일만 쓸 수 있어요');return}
  try{rpApply({img:await rpFromFile(f),from:'upload'})}catch(x){playSfx('error');toast('사진을 열지 못했어요')}});
$('#rpStk').addEventListener('click',async e=>{const b=e.target.closest('[data-rpstk]');if(!b)return;const s=rpAllStickers().find(x=>x.id===b.dataset.rpstk);if(!s)return;
  try{rpApply({img:await rpFromSticker(s.img),from:'sticker'})}catch(x){playSfx('error');toast('스티커를 쓰지 못했어요')}});
$('#rpReset').addEventListener('click',()=>rpApply('reset'));
$('#rpClose').addEventListener('click',()=>{playSfx('tap');rpClose()});
$('#rpOv').addEventListener('click',e=>{if(e.target.id==='rpOv')rpClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#rpOv').classList.contains('on'))rpClose()});

/* ── 레시피 추가·수정 화면: 사진 칸 ── */
function rpFormPaint(){const im=$('#rpFormImg');if(!im)return;im.src=rpCurSrcForm()}
function rpCurSrcForm(){const t=RP_T;RP_T='__form';const s=rpCurSrc();RP_T=t;return s}
const _ofRp=openForm;openForm=function(){RP_PENDING=null;const out=_ofRp.apply(this,arguments);rpFormPaint();return out};
$('#f-name').addEventListener('input',()=>{if(!RP_PENDING)rpFormPaint()});
// 저장 버튼: core.js가 먼저 저장(st.sel=새 레시피 id)한 뒤, 고른 사진을 그 레시피에 붙여요
$('#form').addEventListener('submit',()=>{if(!RP_PENDING)return;if($('#ov').classList.contains('on'))return;const id=st.sel;if(!id)return;
  rpSet(id,RP_PENDING==='reset'?null:RP_PENDING);RP_PENDING=null;rpRefresh()});

/* ── 명예의 전당: 만개의레시피 원문 대표 사진(og:image) ──
   ① 기본: GitHub Actions가 배포할 때 원문 페이지들을 읽어 만든 hall-img.json(같은 사이트 안 파일)을 읽어요 → 아이폰 웹에서도 차단 없이 동작
   ② 목록에 없는 레시피만 폰에서 직접 찾아봐요(앱(APK)이 대신 읽기 → 공개 중계 서버). 찾은 주소는 'fridge-chef-hallimg2'에 기억, 못 찾으면 3일 뒤 다시.
   사진의 저작권은 각 원문 작성자에게 있어서, 사진 위에 출처를 표시하고 상세에 원문 링크가 함께 있어요. */
const HP_KEY='fridge-chef-hallimg2',HP_Q=[],HP_ING=new Set();let HP_RUN=false,HP_N=0,HP_LIST=null;
try{localStorage.removeItem('fridge-chef-hallimg')}catch(e){}// 예전 실패 기록은 지워요
fetch('hall-img.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>{HP_LIST=j&&typeof j==='object'&&!Array.isArray(j)?j:{};rpRefresh()});
const hpMap=()=>{const m0=typeof lsCached==='function'?lsCached(HP_KEY):lsJ(HP_KEY,{}),m=m0&&typeof m0==='object'&&!Array.isArray(m0)?{...m0}:{};return m&&typeof m==='object'&&!Array.isArray(m)?m:{}};
function hpGet(r){const b=HP_LIST&&HP_LIST[String(r.id).replace(/^h/,'')];if(typeof b==='string'&&/^https:\/\/[^\s"'<>]+$/.test(b))return b;const v=hpMap()[r.id];return v&&v.u&&/^https:\/\//.test(v.u)?v.u:''}
function hpWant(r){if(!HP_LIST)return;// 목록 파일을 먼저 읽고 나서
  if(!r||!r.hall||!/^https:\/\/m\.10000recipe\.com\/recipe\/\d+$/.test(r.src||''))return;const v=hpMap()[r.id];
  if(v&&(v.u||Date.now()-(v.t||0)<3*864e5))return;if(HP_ING.has(r.id)||HP_N>=80||typeof igFetch!=='function')return;HP_ING.add(r.id);HP_Q.push(r);setTimeout(hpPump,0)}
function hpParse(h){h=String(h||'');const m=h.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i)||h.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i)||h.match(/id=["']main_thumbs["'][^>]*src=["']([^"']+)["']/i);
  if(!m)return '';let u=m[1].replace(/&amp;/g,'&').trim();if(u.startsWith('//'))u='https:'+u;u=u.replace(/^http:\/\//i,'https://');return /^https:\/\/[^\s"'<>]{4,2500}$/.test(u)?u:''}
async function hpPump(){if(HP_RUN)return;HP_RUN=true;
  while(HP_Q.length){const r=HP_Q.shift();HP_N++;let u='';try{u=hpParse(await igFetch(r.src))}catch(e){}
    const m=hpMap();m[r.id]={u,t:Date.now()};try{localStorage.setItem(HP_KEY,JSON.stringify(m))}catch(e){}HP_ING.delete(r.id);if(u)hpPaint(r,u);await new Promise(ok=>setTimeout(ok,250))}
  HP_RUN=false}
// 다시 그리지 않고, 화면에 있는 그 레시피 사진만 바꿔 끼워요(실패하면 기본 그림으로)
function hpPaint(r,u){document.querySelectorAll(`.rph[data-rid="${CSS.escape(r.id)}"]`).forEach(f=>{if(!f.classList.contains('is-basic'))return;const im=f.querySelector('img');if(!im)return;
  im.onerror=()=>{im.onerror=null;im.src=im.dataset.fb;f.classList.add('is-basic');f.classList.remove('is-hall');const t=f.querySelector('.rph-tag');t&&t.remove()};
  im.src=u;f.classList.remove('is-basic');f.classList.add('is-hall');if(!f.querySelector('.rph-tag'))f.insertAdjacentHTML('beforeend','<span class="rph-tag">사진 · 만개의레시피</span>');fxPop(f)})}

// 사진이 안 열리면: 다음 후보 주소(data-alt, | 로 구분) → 다 안 되면 기본 그림
function rpImgErr(im){const a=(im.dataset.alt||'').split('|').filter(Boolean);if(a.length){im.dataset.alt=a.slice(1).join('|');im.src=a[0];return}
  im.onerror=null;if(im.dataset.fb&&im.getAttribute('src')!==im.dataset.fb){im.src=im.dataset.fb;const f=im.closest('.rph');if(f){f.classList.add('is-basic');const t=f.querySelector('.rph-tag');t&&t.remove()}}else if(!im.dataset.fb)im.remove()}
rpRefresh();
