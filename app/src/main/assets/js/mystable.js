/* ── v468 내 레시피가 생겼다 없어졌다 하지 않게 ──
   원인: 소셜 레시피 자동 정리(gateMy · recFixSplit · igMyDedupe · igOneMergeMy)가 지운 레시피를
         자동 저장(igSave 조용히)이 다시 넣고, 다음 정리 때 또 지우는 일이 되풀이될 수 있어요.
         내가 직접 저장한 소셜 레시피도 자동 정리에 걸려 사라질 수 있었어요.
   고침: ① 직접 저장 · 즐겨찾기 · 산 레시피 · 직접 만든 레시피 · 이름을 고친 레시피는 자동 정리가 지우지 못해요(바로 되돌려요)
         ② 자동 정리가 지운 레시피는 30일 동안 자동 저장이 다시 넣지 않아요 */
(function(){
  const KEEP_K='fridge-chef-keep',TOMB_K='fridge-chef-tomb';
  const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'')||d}catch(e){return d}};
  const KEEP=new Set(rd(KEEP_K,[]));let TOMB=rd(TOMB_K,{});
  const now=()=>Date.now(),DAY=864e5;
  for(const [k,t] of Object.entries(TOMB))if(now()-t>30*DAY)delete TOMB[k];
  const svK=()=>{try{localStorage.setItem(KEEP_K,JSON.stringify([...KEEP].slice(-3000)))}catch(e){}};
  const svT=()=>{try{localStorage.setItem(TOMB_K,JSON.stringify(TOMB))}catch(e){}};
  const nk=s=>String(s||'').replace(/\s+/g,'');
  const keep=id=>{if(id&&!KEEP.has(id)){KEEP.add(id);svK()}};
  const isProt=r=>{if(!r||!r.id)return false;const id=String(r.id);return KEEP.has(id)||(typeof FAV!=='undefined'&&FAV.has(id))||/^my-buy-/.test(id)||!!r.uname||!/^my-(ig|sh)-/.test(id)};
  /* 지금 있는 레시피 중 같은 것(같은 원문 + 같은 이름, 또는 같은 조리순서)이 있으면 되돌리지 않아요(중복 정리와 다투지 않게) */
  const sig=r=>String((r&&r.steps||[]).join('')).replace(/[^가-힣a-z0-9]/gi,'').slice(0,160);
  const twin=r=>MY.some(m=>m&&m.id!==r.id&&((m.src&&m.src===r.src&&nk(m.name)===nk(r.name))||(sig(r).length>=20&&sig(m)===sig(r))));
  function guard(name,{restore=true}={}){const f=window[name];if(typeof f!=='function')return;
    window[name]=function(){const before=new Map(MY.map((r,i)=>[r&&r.id,[r,i]]));const out=f.apply(this,arguments);
      try{const after=new Set(MY.map(r=>r&&r.id));const back=[];
        for(const [id,[r]] of before){if(!id||after.has(id))continue;
          if(restore&&isProt(r)&&!twin(r))back.push(r);else{TOMB[id]=now()}}
        if(back.length){MY.unshift(...back);try{localStorage.setItem('fridge-chef-my',JSON.stringify(MY))}catch(e){}ALLING=null;
          /* 소셜 글의 저장 표시도 다시 달아요 */
          try{const P=igPosts();let ch=false;for(const r of back)for(const p of P)if(!p.saved&&r.src&&p.url===r.src){p.saved=r.id;ch=true}if(ch)igW(IGK.p,P)}catch(e){}
          try{renderCats();render()}catch(e){}}
        svT()}catch(e){}
      return out}}
  /* 자동 정리 함수들 */
  ['gateMy','recFixSplit','igMyDedupe','igOneMergeMy'].forEach(n=>guard(n));
  /* 언팔로우 보관(iguStash)은 일부러 빼는 거라 되돌리지 않아요(다시 팔로우하면 돌아와요) */
  /* 자동 저장: 정리로 지워진 레시피는 다시 넣지 않아요 · 직접 저장은 지켜요 */
  if(typeof igSave==='function'){const _s=igSave;igSave=window.igSave=function(p,quiet){
    try{const man=Date.now()-(window.__MYMAN||0)<180e3;const o=igRecipe(p),r=o&&o.r;if(r&&quiet&&TOMB[r.id]&&!man)return false;
      const res=_s.apply(this,arguments);if(res&&r&&(!quiet||man)){keep(r.id);if(TOMB[r.id]){delete TOMB[r.id];svT()}}return res}catch(e){return _s.apply(this,arguments)}}}
  /* v469 내가 직접 넣은 소셜 글(주소 · 캡션 붙여넣기)은 자동 검사(레시피 같지 않으면 숨김)를 건너뛰고 꼭 보이게 · 내 레시피에도 저장 */
  if(typeof gateApply==='function'){const _g=gateApply;gateApply=window.gateApply=function(o,p){if(p&&p.force)return o;return _g.apply(this,arguments)}}
  if(typeof igSmart==='function'){const _sm=igSmart;igSmart=window.igSmart=async function(raw){const t=String(raw||'');window.__MYMAN=Date.now();
    let before=new Set();try{before=new Set(igPosts().map(p=>p.id))}catch(e){}
    const urls=t.match(/https?:\/\/[^\s<>"']+/g)||[];const codes=urls.map(u=>{try{return (typeof igPostCode==='function'&&igPostCode(u))||''}catch(e){return ''}}).concat(urls.map(u=>(u.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/)||[])[1]||'')).filter(Boolean);
    const out=await _sm.apply(this,arguments);
    try{const P=igPosts();let ch=false;const hit=P.filter(p=>!before.has(p.id)||urls.includes(p.url)||urls.includes(p.id)||codes.some(c=>String(p.url||p.id).includes(c)));
      for(const p of hit){if(!p.force){p.force=1;ch=true}if(p.via!=='manual'){p.via='manual';ch=true}}
      if(ch){igW(IGK.p,P)}
      /* 숨겨 둔 글이면 숨김도 풀어요 */
      try{const RH=JSON.parse(localStorage.getItem('fridge-chef-rhide')||'{}');let rc=false;for(const p of hit){for(const k of Object.keys(RH.p||{}))if(k===String(p.id)||(p.url&&String(p.url).includes(k))||(p.url&&k.includes(String(p.url).replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'')))){delete RH.p[k];rc=true}}if(rc)localStorage.setItem('fridge-chef-rhide',JSON.stringify(RH))}catch(e){}
      if(hit.length){try{IG_POOLSIG='';for(const p of igPosts())try{delete p.__r}catch(e){}}catch(e){}
        const P2=igPosts();let k=0;for(const h of hit){const p=P2.find(x=>x.id===h.id);if(!p)continue;const o=igRecipe(p);if(o&&o.r&&!igIsSaved(p)){if(igSave(p,true))k++}else if(o&&o.r)keep(o.r.id)}
        try{igPool();renderCats();render();if(typeof igRender==='function')igRender()}catch(e){}}
    }catch(e){}
    return out}}
  /* 산 레시피 · 공유로 가져온 레시피 · 즐겨찾기한 레시피는 지켜요 */
  const markNew=()=>{try{for(const r of MY)if(r&&r.id&&(/^my-buy-/.test(r.id)||(typeof FAV!=='undefined'&&FAV.has(r.id))))keep(r.id)}catch(e){}};
  setTimeout(markNew,1500);setInterval(markNew,20000);
  document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-shtake],[data-sh-take],[data-rbtake],[data-rdtake],[data-cotake]');if(t)setTimeout(()=>{try{if(MY[0])keep(MY[0].id)}catch(x){}},400)},true);
  /* 직접 지우면 지킴을 풀어요 */
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#detail [data-act]');if(!b||b.dataset.act==='edit')return;if(/한 번 더/.test(b.textContent||'')){const id=b.dataset.id;if(KEEP.delete(id))svK()}},true);
  /* 지킴이: 몇 초마다 지켜야 할 레시피가 빠졌는지 봐요(어디서 빠졌든) · 내가 지운 것 · 언팔로우 보관 · 숨김은 빼고 */
  let SNAP=new Map(MY.map(r=>[r&&r.id,r]));const USERDEL=new Set();
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#detail [data-act]');if(b&&b.dataset.act!=='edit'&&/한 번 더/.test(b.textContent||''))USERDEL.add(b.dataset.id)},true);
  function watch(){try{const ids=new Set(MY.map(r=>r&&r.id));const back=[];const RH=rd('fridge-chef-rhide',{}),UNF=rd('fridge-chef-my-unf',{});
      const unf=new Set(Object.values(UNF||{}).flat().map(r=>r&&r.id));const rhm=(RH&&RH.my)||{};
      for(const [id,r] of SNAP){if(!id||ids.has(id))continue;if(USERDEL.has(id)||rhm[id]||unf.has(id)){KEEP.delete(id);continue}
        if(isProt(r)&&!twin(r))back.push(r);else TOMB[id]=now()}
      if(back.length){MY.unshift(...back);try{localStorage.setItem('fridge-chef-my',JSON.stringify(MY))}catch(e){}ALLING=null;try{renderCats();render()}catch(e){}}
      SNAP=new Map(MY.map(r=>[r&&r.id,r]));svT();svK()}catch(e){}}
  setInterval(watch,4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(watch,500)});
  window.MYSTABLE={KEEP,TOMB:()=>TOMB,watch};
})();
