/* 냉털 셰프 — 공통 마이크로 모션 · 피드백
   toast(문장)     : 아래쪽 토스트 (복사·저장 완료 등)
   fxPop(요소)     : 선택 시 0.96 → 1.04 → 1.0 탄성
   fxShake(요소)   : 잘못된 입력 · 중복 선택 시 흔들기
   btnLoading(버튼, true/false) : 비동기 처리 중 스피너 버튼 */
let toastT=null;
function toast(t){const el=$('#toast');if(!el)return;el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2200)}
const reduceMotion=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function fxRun(el,cls){if(!el||reduceMotion())return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
  /* v182: 애니메이션이 안 끝나는(숨은) 요소에 끝 알림 리스너가 계속 쌓이던 것 → 하나만 두고 1.2초 뒤 정리 */if(el.__fxEnd)el.removeEventListener('animationend',el.__fxEnd);clearTimeout(el.__fxT);
  const end=()=>{el.classList.remove(cls);el.removeEventListener('animationend',end);el.__fxEnd=null};el.__fxEnd=end;el.addEventListener('animationend',end);el.__fxT=setTimeout(end,1200)}
const fxPop=el=>fxRun(el,'fx-pop');
const sfx=k=>{if(typeof playSfx==='function')playSfx(k)};
const fxShake=el=>{fxRun(el,'fx-shake');sfx('error')};
function btnLoading(b,on){if(!b)return;b.classList.toggle('is-loading',!!on);b.disabled=!!on;b.setAttribute('aria-busy',on?'true':'false')}
// 선택형 요소를 누르면 자동으로 톡 튀게 (칩 · 탭 · 재료 · 카드 · 캐릭터)
const POP_SEL='.tool,.chip,.mode,.fview button,.pick7 button,.mchips button,.subtabs button,.it,.dd,.card,.slot,.tabbar button,.btn,.ghost,.btn2,.go,.go2,.add,.fav,.favbig,.planbtn,.dtalk,.qrow button,.lb,.po,.bgm-btn,.theme-sw button';
const isOn=t=>t.matches('[aria-pressed=true],[aria-selected=true],[aria-current=page],.on,.sel')||!!t.querySelector('input:checked');
// 누르는 순간(pointerdown) 바로 톡 튀게 — 손을 떼기 전에 반응해서 즉각적으로 느껴져요
// 상태 뱃지처럼 '안쪽의 작은 버튼'을 누를 땐 바깥 칸을 튀기지 않아요 (누르는 사이 위치가 바뀌면 클릭이 빗나가서)
document.addEventListener('pointerdown',e=>{if(e.target.closest('.st-badge,.mroom-inv'))return;const t=e.target.closest(POP_SEL);if(t)fxPop(t)},{capture:true,passive:true});
document.addEventListener('click',e=>{const t=e.target.closest(POP_SEL);if(!t)return;if(e.detail===0)fxPop(t);/* 키보드 선택 */
  const was=isOn(t);if(!t.closest('.bgm-btn'))sfx(t.closest('.tabbar')?'tap':(was&&!t.closest('.subtabs')?'reject':'select'));
  // 선택된 상태로 바뀌면 민트 빛이 한 번 퍼져요
  requestAnimationFrame(()=>{const n=t.isConnected?t:null;if(n&&isOn(n)&&!was)fxRun(n,'fx-hl')})},true);
// 드롭다운(옵션)을 바꿔도 같은 팝
document.addEventListener('change',e=>{const t=e.target;if(t.matches&&t.matches('select'))fxPop(t)},true);
// 이미 있는 재료를 또 넣으려 하면 입력칸을 흔들어요
document.addEventListener('click',e=>{if(!e.target.closest('#putBtn'))return;setTimeout(()=>{const m=$('#putmsg');if(m&&/이미|없어요|못/.test(m.textContent))fxShake($('#q'));else if(m&&m.textContent)sfx('success')},30)});
