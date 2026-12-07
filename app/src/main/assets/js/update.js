/* ── 새 버전 자동 적용 (v116) ──
   아이폰 홈 화면 앱은 앱을 완전히 닫지 않으면 예전 화면 파일을 계속 쓰는 경우가 있어서, 새로 고친 내용이 안 보일 때가 있었어요.
   앱을 열 때와 다시 돌아올 때 서버의 index.html을 캐시 없이 읽어 버전(?v=…)을 비교하고, 새 버전이 있으면 바로 새로 불러와요.
   글을 쓰는 중(입력 칸에 커서가 있을 때)에는 기다렸다가 다음에 바꿔요. 같은 버전으로 두 번 새로 고치지는 않아요(무한 새로 고침 방지). */
(function(){const cur=(()=>{const s=document.querySelector('script[src*="js/core.js"]');const m=s&&s.getAttribute('src').match(/[?&]v=([\w.-]+)/);return m?m[1]:''})();if(!cur||location.protocol==='file:')return;
  const num=v=>{const m=String(v).match(/v(\d+)$/);return m?+m[1]:0};
  async function check(){if(document.hidden)return;const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;
    try{const r=await fetch(location.pathname.replace(/[^/]*$/,'')+'index.html?ts='+Date.now(),{cache:'no-store'});if(!r.ok)return;const t=await r.text();const m=t.match(/js\/core\.js\?v=([\w.-]+)/);if(!m)return;const nv=m[1];
      if(nv===cur||num(nv)<=num(cur))return;if(sessionStorage.getItem('upd-tried')===nv)return;sessionStorage.setItem('upd-tried',nv);
      try{toast('새 버전으로 바꾸는 중이에요')}catch(e){}setTimeout(()=>location.replace(location.pathname+'?u='+encodeURIComponent(nv)+location.hash),500)}catch(e){}}
  setTimeout(check,1500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(check,400)});setInterval(check,10*60*1000)})();
