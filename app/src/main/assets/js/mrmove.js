/* ── 미니룸 캐릭터: 톡 누르면 메이플처럼 점프 · 내 캐릭터는 움직이기 ──
   · 아무 캐릭터나 톡 → 폴짝 점프 (찌그러졌다 늘어나는 메이플 느낌 + 효과음)
   · 내 캐릭터: 끌어서 옮기기, 또는 미니룸 바닥을 톡 누르면 그쪽으로 걸어가요(가는 방향으로 몸을 돌려요)
   · 옮긴 자리는 방마다 이 폰에 기억해요: 'fridge-chef-mrpos'  (부모님 모드에는 미니룸이 없어요) */
SFX.jump=()=>{tone(392,0,.07,'square',.05,660);tone(660,.07,.09,'square',.04,990)};
SFX.land=()=>tone(180,0,.05,'triangle',.05,120);
const MR_KEY='fridge-chef-mrpos',MR_X=[8,92],MR_Y=[6,36];
const mrRoomKey=()=>VISIT?'v:'+VISIT:'me';
const mrAll=()=>{const m=lsJ(MR_KEY,{});return m&&typeof m==='object'?m:{}};
function mrSave(u,x,y){const m=mrAll(),k=mrRoomKey();(m[k]=m[k]||{})[u]={x:+x.toFixed(1),y:+y.toFixed(1)};ls(MR_KEY,JSON.stringify(m));typeof liveMoved==='function'&&liveMoved(x,y)}
const mrMine=s=>s.classList.contains('guest')||(!VISIT&&s.dataset.pview===myKey());
const mrId=s=>s.classList.contains('guest')?'guest':s.dataset.pview;
const clamp=(v,[a,b])=>Math.max(a,Math.min(b,v));
function mrApply(){const room=$('#townRows .mroom');if(!room)return;const P=mrAll()[mrRoomKey()]||{};
  room.querySelectorAll('.slot').forEach(s=>{if(!mrMine(s))return;s.classList.add('mr-me');const p=P[mrId(s)];if(p){s.style.setProperty('--x',p.x+'%');s.style.setProperty('--y',p.y+'%')}
    else if(s.classList.contains('guest')){let h=0;for(const c of myCode())h=(h*31+c.charCodeAt(0))>>>0;s.style.setProperty('--x',(18+h%28)+'%');s.style.setProperty('--y',(10+(h>>5)%22)+'%')}/* 놀러 간 첫 자리는 사람마다 달라서 겹치지 않아요 */})}
const _rtMv=renderTown;renderTown=function(){_rtMv.apply(this,arguments);mrApply()};
const mrReduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function mrJump(s,quiet){if(!s||s.classList.contains('mr-jump'))return;if(!quiet&&mrMine(s)&&typeof liveJumped==='function')liveJumped();playSfx('jump');if(mrReduce())return;s.classList.add('mr-jump');
  const a=s.querySelector('.ava');const done=()=>{s.classList.remove('mr-jump');playSfx('land')};a?a.addEventListener('animationend',done,{once:true}):setTimeout(done,600)}
function mrFace(s,dx){if(Math.abs(dx)<.5)return;s.style.setProperty('--fx',dx>0?-1:1)}// 그림이 왼쪽을 보고 있어서, 오른쪽으로 갈 땐 뒤집어요
function mrWalk(s,x,y){const cx=parseFloat(s.style.getPropertyValue('--x'))||50,cy=parseFloat(s.style.getPropertyValue('--y'))||30;x=clamp(x,MR_X);y=clamp(y,MR_Y);
  const d=Math.hypot(x-cx,y-cy);if(d<1){mrJump(s);return}const ms=Math.min(2200,Math.max(350,d*28));mrFace(s,x-cx);
  s.style.setProperty('--mv',ms+'ms');s.classList.add('mr-walk');s.style.setProperty('--x',x.toFixed(1)+'%');s.style.setProperty('--y',y.toFixed(1)+'%');
  clearTimeout(s._wt);s._wt=setTimeout(()=>{s.classList.remove('mr-walk');s.style.removeProperty('--mv')},ms);mrSave(mrId(s),x,y);playSfx('tap')}
// 누르기 · 끌기
let MR_DRAG=null;
document.addEventListener('pointerdown',e=>{const s=e.target.closest('#townRows .mroom .slot');if(!s||e.button>0||e.target.closest('.st-badge,.bgm-note,.mr-bub'))return;/* 상태 배지·말풍선은 원래대로 */const room=s.closest('.mroom');
  MR_DRAG={s,room,x0:e.clientX,y0:e.clientY,moved:false,mine:mrMine(s),id:e.pointerId};if(MR_DRAG.mine){try{s.setPointerCapture(e.pointerId)}catch(x){}}},true);
document.addEventListener('pointermove',e=>{const D=MR_DRAG;if(!D||!D.mine||e.pointerId!==D.id)return;const dx=e.clientX-D.x0,dy=e.clientY-D.y0;
  if(!D.moved&&Math.hypot(dx,dy)<(e.pointerType==='mouse'?7:16))return;/* v126: 손가락이 살짝 떨려도 움직이지 않고 제자리 점프 */if(!D.moved){D.moved=true;D.s.classList.add('mr-drag')}e.preventDefault();
  const R=D.room.getBoundingClientRect(),x=clamp((e.clientX-R.left)/R.width*100,MR_X),y=clamp((R.bottom-e.clientY)/R.height*100-4,MR_Y);
  mrFace(D.s,x-(parseFloat(D.s.style.getPropertyValue('--x'))||50));D.s.style.setProperty('--x',x.toFixed(1)+'%');D.s.style.setProperty('--y',y.toFixed(1)+'%')},{passive:false});
document.addEventListener('pointerup',e=>{const D=MR_DRAG;if(!D||e.pointerId!==D.id)return;MR_DRAG=null;
  if(D.moved){D.s.classList.remove('mr-drag');mrSave(mrId(D.s),parseFloat(D.s.style.getPropertyValue('--x')),parseFloat(D.s.style.getPropertyValue('--y')));playSfx('land');D.s._noClick=true;setTimeout(()=>D.s._noClick=false,50)}
  else mrJump(D.s)});
document.addEventListener('pointercancel',()=>{if(MR_DRAG){MR_DRAG.s.classList.remove('mr-drag');MR_DRAG=null}});
// 바닥을 톡 → 내 캐릭터가 걸어가요
document.addEventListener('click',e=>{const room=e.target.closest('#townRows .mroom');if(!room||e.target.closest('.slot,.mr-bub,button:not(.slot),a'))return;
  const me=room.querySelector('.slot.mr-me');if(!me)return;const R=room.getBoundingClientRect();mrWalk(me,(e.clientX-R.left)/R.width*100,(R.bottom-e.clientY)/R.height*100-3)});
mrApply();
