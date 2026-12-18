/* ── v295 레시피 글 정리 (원인과 고침) ──
   원인 ①: 인스타 글이 「공구 안내(23:59까지 공구중! 18개입) · 가격(개당) · 조리 문장(전자레인지 용기에 밥130g)」처럼
           숫자가 들어간 줄을 재료 줄로 읽어서, 「까지공구중개입 · 개당 · 전자레인지용기밥」 같은 가짜 재료가 생겼어요.
   원인 ②: 한 글에 레시피가 여러 개(1️⃣ 2️⃣ 3️⃣)면 숫자 이모지의 「⃣」 조각만 남아 조리 순서에 네모(□)로 보였어요.
   원인 ③: 「꿀팁 요놈 강추」처럼 상품 추천 한마디가 「실패 줄이는 팁」으로 들어갔어요.
   고침: 가짜 재료 · 이상한 원문 줄 · 상품 팁은 빼고, 숫자 이모지는 (2)처럼 바꿔요. 새로 읽는 글과 이미 저장된 내 레시피 모두 */
const RX_BADN=/(공구|개입|개당|까지|할인|구매|판매|주문|배송|링크|프로필|가격|증정|이벤트|용기|완성|레인지|후기|리뷰|만들|넣어|넣고|볶아|끓여|섞어|뿌려|해주|하기|인분|세트|무료|택배|원$)/;
const RX_BADL=/(\d{1,2}\s*:\s*\d{2}|공구|개입|개당|할인|구매|판매|주문|배송|링크|프로필|무료|택배|이벤트|완성된|용기에|넣어|넣고|볶아|볶다|끓여|섞어|뿌려|만들어|해주)/;
const RX_PROMO=/(강추|공구|구매|링크|할인|프로필|이벤트|광고|협찬|쿠폰|주문|배송)/;
const rxKey=s=>String(s||'').replace(/(\d|#|\*)\uFE0F?\u20E3/g,'($1)').replace(/[\uFE0F\u20E3\u200D]/g,'');
function rxBadName(n){n=String(n||'').replace(/\s+/g,'');if(!n)return true;if(RX_BADN.test(n))return true;try{if(n.length>6&&typeof igKnown==='function'&&!igKnown(n))return true}catch(e){}return false}
function rxClean(r){if(!r||typeof r!=='object')return false;let ch=false;
  const fix=L=>{if(!Array.isArray(L))return L;const o=L.map(g=>String(g).split('|').filter(x=>!rxBadName(x)).join('|')).filter(Boolean);if(o.length!==L.length||o.some((x,i)=>x!==L[i]))ch=true;return o};
  r.req=fix(r.req);r.opt=fix(r.opt);
  if(Array.isArray(r.ingd)){const o=r.ingd.filter(x=>Array.isArray(x)&&!RX_BADL.test(String(x[1]||''))&&!String(x[0]||'').split('|').every(rxBadName));if(o.length!==r.ingd.length){r.ingd=o;ch=true}}
  if(Array.isArray(r.steps)){const o=r.steps.map(s=>rxKey(s).replace(/\s{2,}/g,' ').trim());if(o.some((x,i)=>x!==r.steps[i])){r.steps=o;ch=true}}
  if(r.tip){const t=rxKey(r.tip).trim();if(t.length<8||RX_PROMO.test(t)){r.tip='';ch=true}else if(t!==r.tip){r.tip=t;ch=true}}
  if(r.name){const n=rxKey(r.name);if(n!==r.name){r.name=n;ch=true}}
  return ch}
{const _irX=igRecipe;igRecipe=function(p){const o=_irX.apply(this,arguments);try{if(o&&o.r)rxClean(o.r)}catch(e){}return o}}
/* 이미 저장된 내 레시피도 한 번 정리 */
(function(){try{let n=0;(MY||[]).forEach(r=>{if(rxClean(r))n++});(IGR||[]).forEach(r=>rxClean(r));if(n){saveMy();ALLING=null;try{render()}catch(e){}}}catch(e){}})();
{const _rdX=renderDetail;renderDetail=function(e){try{if(e&&e.r&&rxClean(e.r)){ALLING=null;if(e.r.mine)saveMy();e=ev(e.r)}}catch(x){}return _rdX.call(this,e)}}
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #detail,html:not([data-ui=big]) #detail *{font-family:"Pretendard",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif!important}`;document.head.appendChild(st)})();
