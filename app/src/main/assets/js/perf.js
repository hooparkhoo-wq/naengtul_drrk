/* ── v182 성능 · 발열 · 배터리 (가장 먼저 불러와요) ──
   1) 타이머 모음: 1초 이상 반복 타이머 12개를 한 곳에서 묶어 돌리고(가까운 것끼리 한 번에 깨움), 앱이 화면 밖(백그라운드)이면 멈춰요.
      요리 타이머(알람)는 화면 밖에서도 그대로 울려요. 1초 미만 반복도 화면 밖이면 건너뛰어요.
   2) 저장소 읽기 캐시: 큰 저장 칸(소셜 글 · 사진 · 계정)을 매번 JSON으로 다시 읽지 않고 메모리에 둔 값을 써요(쓰기 · 다른 탭 변경 때만 다시 읽기).
      소셜 글 저장은 0.4초 모아서 한 번에(화면을 떠나거나 닫을 때는 바로 저장).
   3) 화면 밖이면 반복 애니메이션도 멈춰요(html.pg-bg). */
(function(){
  window.pgIdle=window.requestIdleCallback?(cb,o)=>requestIdleCallback(cb,o||{timeout:2500}):cb=>setTimeout(()=>cb({didTimeout:false,timeRemaining:()=>8}),200);
  /* 1) 타이머 모음 */
  const _si=window.setInterval.bind(window),_ci=window.clearInterval.bind(window),_st=window.setTimeout.bind(window),_ct=window.clearTimeout.bind(window);
  const EXEMPT=/TIMERS|tRing|alarm/;const T=new Map();let seq=1e9,hubT=null;
  function arm(){if(hubT){_ct(hubT);hubT=null}let m=Infinity;for(const t of T.values())if(!document.hidden||t.ex)m=Math.min(m,t.next);if(m===Infinity)return;
    hubT=_st(hub,Math.max(50,Math.ceil((m-Date.now())/250)*250))}
  function hub(){hubT=null;const now=Date.now();for(const [id,t] of [...T]){if(!T.has(id)||document.hidden&&!t.ex)continue;if(now>=t.next-200){t.next=now+t.ms;try{t.f.apply(window,t.a)}catch(e){_st(()=>{throw e})}}}arm()}
  window.setInterval=function(f,ms,...a){if(typeof f!=='function')return _si(f,ms,...a);ms=Math.max(0,+ms||0);const ex=EXEMPT.test(String(f));
    if(ms<1000)return ex?_si(f,ms,...a):_si(function(){if(!document.hidden)f.apply(this,a)},ms);
    const id=++seq;T.set(id,{f,ms,a,ex,next:Date.now()+ms});arm();return id};
  window.clearInterval=function(id){if(T.delete(id)){arm();return}return _ci(id)};
  /* 2) 저장소 읽기 캐시 · 모아서 저장 */
  const LSC=new Map(),PEND=new Map();let pendT=null;const SP=Storage.prototype,_g=SP.getItem,_s=SP.setItem,_r=SP.removeItem,_c=SP.clear;
  const isLS=s=>{try{return s===window.localStorage}catch(e){return false}};
  function flush(k){const L=k?(PEND.has(k)?[[k,PEND.get(k)]]:[]):[...PEND];
    for(const [kk,v] of L){PEND.delete(kk);try{localStorage.setItem(kk,JSON.stringify(v));LSC.delete(kk)/* 저장 중에 줄어들었을 수 있어서 다음에 다시 읽어요 */}catch(e){LSC.delete(kk);try{toast('폰 저장 공간이 부족해요')}catch(x){}}}
    if(!PEND.size&&pendT){_ct(pendT);pendT=null}}
  SP.getItem=function(k){if(isLS(this)&&PEND.has(k))flush(k);return _g.call(this,k)};
  SP.setItem=function(k,v){if(isLS(this)){PEND.delete(k);LSC.delete(k)}return _s.call(this,k,v)};
  SP.removeItem=function(k){if(isLS(this)){PEND.delete(k);LSC.delete(k)}return _r.call(this,k)};
  SP.clear=function(){if(isLS(this)){PEND.clear();LSC.clear()}return _c.call(this)};
  window.addEventListener('storage',e=>{if(e.key)LSC.delete(e.key);else LSC.clear()});
  /* 읽기 전용으로 쓰는 큰 칸만: 돌려받은 값은 고치지 말고, 고칠 땐 복사해서 */
  window.lsCached=k=>{if(PEND.has(k))return PEND.get(k);if(LSC.has(k))return LSC.get(k);let v=null;try{v=JSON.parse(_g.call(localStorage,k)||'null')}catch(e){}LSC.set(k,v);return v};
  window.lsDefer=(k,v)=>{PEND.set(k,v);LSC.set(k,v);if(!pendT)pendT=_st(()=>{pendT=null;flush()},400);return true};
  window.lsFlush=()=>flush();
  ['pagehide','beforeunload'].forEach(ev=>window.addEventListener(ev,()=>flush()));
  /* 3) 화면 밖 */
  document.addEventListener('visibilitychange',()=>{document.documentElement.classList.toggle('pg-bg',document.hidden);if(document.hidden)flush();arm()});
})();
