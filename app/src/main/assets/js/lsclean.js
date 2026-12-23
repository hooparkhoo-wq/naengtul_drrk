/* ── v426 폰 저장 공간 정리 (앱을 열 때 한 번, 버전이 바뀌면 다시) ──────────────
   지운 것(다시 받아 오거나 안 쓰는 것만 · 내 냉장고 · 레시피 · 사진 · 가구 같은 내 자료는 그대로):
   · 없어진 기능의 자료: 캐릭터 부품(charparts), 공식시장(offi-own), 옛 실패 기록(hallimg)
   · 다시 받으면 되는 임시 저장: 주식 시세 묶음(stockdata), 다른 사람 캐릭터 그림 모음(mkava)
   · 놀러 간 친구 방의 음식 스티커 보드 사본(stk:room:… · stk-old:room:… · stkvc:…)
   · (v427) 소셜 글 작은 사진은 지우지 않아요 — 예전 글 사진이 그걸로 보여서
──────────────────────────────────────────────────────────────── */
(function(){const V='v426';let ls;try{ls=window.localStorage;if(ls.getItem('fridge-chef-lsclean')===V)return}catch(e){return}
  const rm=k=>{try{ls.removeItem(k)}catch(e){}};
  ['fridge-chef-charparts','fridge-chef-charparts2','fridge-chef-offi-own','fridge-chef-stockdata','fridge-chef-mkava','fridge-chef-hallimg'].forEach(rm);
  const ks=[];try{for(let i=0;i<ls.length;i++){const k=ls.key(i);if(k)ks.push(k)}}catch(e){}
  ks.forEach(k=>{if(/^fridge-chef-(stk:room:|stk-old:room:|stkvc:)/.test(k))rm(k)});
  try{ls.setItem('fridge-chef-lsclean',V)}catch(e){}
})();
