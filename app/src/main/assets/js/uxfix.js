/* ── v124 손 터치 · 입력 손보기 ──
   ① 소셜에서 누른 게 가끔 안 먹던 것: 영상 미리보기 · 자동 확인으로 화면이 바뀌는 순간에 누르면 눌림이 사라졌어요.
      → 손가락을 뗐는데 0.35초 안에 눌림이 안 오면, 누른 그 자리의 버튼 · 카드를 대신 눌러 줘요(제대로 눌렸으면 아무것도 안 해요).
      손가락이 닿아 있는 동안에는 영상 미리보기를 새로 붙이거나 떼지 않아요.
   ② 글자 칸 오른쪽에 작은 ✕: 누르면 칸에 적힌 걸 한 번에 지워요(칸을 누르고 있을 때 · 글자가 있을 때만 보여요). */

/* ── ① 사라진 눌림 살리기 (소셜 칸 안) ── */
const TR={d:null,t:0,click:0};
const TR_ACT='button,a[href],summary,label,[role=button],[data-id],.card,.gal-t,[data-socopen],[data-gal]';
window.addEventListener('pointerdown',e=>{TR.d=null;if(!e.isPrimary||e.button>0)return;const sec=document.getElementById('igSec');if(!sec||!sec.contains(e.target))return;
  if(e.target.closest('input,textarea,select,video.is-full,iframe,[contenteditable]'))return;const el=e.target.closest(TR_ACT);if(!el)return;
  TR.d={el,x:e.clientX,y:e.clientY,t:Date.now()}},true);
window.addEventListener('click',()=>{TR.click=Date.now()},true);
window.addEventListener('pointerup',e=>{const d=TR.d;TR.d=null;if(!d||Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||Date.now()-d.t>700)return;
  const up=Date.now(),x=e.clientX,y=e.clientY;clearTimeout(TR.t);
  TR.t=setTimeout(()=>{if(TR.click>=up-30)return;/* 제대로 눌렸어요 */
    if(typeof TAPF!=='undefined'&&Date.now()-TAPF.t<800)return;if(typeof IGM_T!=='undefined'&&Date.now()-IGM_T<800)return;
    let el=d.el;if(!el.isConnected){const h=document.elementFromPoint(x,y);el=h&&h.closest(TR_ACT)}
    if(!el||!el.isConnected||el.disabled||el.closest('[hidden]'))return;el.click()},350)},true);
window.addEventListener('pointercancel',()=>{TR.d=null},true);
/* 손가락이 닿아 있는 동안 영상 미리보기 붙이기/떼기 잠깐 멈춤 */
const TR_TOUCH={on:0};window.addEventListener('pointerdown',()=>TR_TOUCH.on=Date.now(),true);window.addEventListener('pointerup',()=>TR_TOUCH.on=0,true);window.addEventListener('pointercancel',()=>TR_TOUCH.on=0,true);
if(typeof socScan==='function'){const _ss=socScan;let tq=0;socScan=function(){if(TR_TOUCH.on&&Date.now()-TR_TOUCH.on<3000){clearTimeout(tq);tq=setTimeout(()=>socScan(),400);return}return _ss.apply(this,arguments)}}

/* ── ② 한 번에 지우기 ✕ ── */
const CLR=document.createElement('button');CLR.type='button';CLR.className='clr-x';CLR.hidden=true;CLR.setAttribute('aria-label','입력한 글자 모두 지우기');CLR.textContent='✕';document.body.appendChild(CLR);
let CLR_EL=null;
const clrOk=el=>!!(el&&((el.tagName==='TEXTAREA')||(el.tagName==='INPUT'&&/^(text|search|url|email|tel|)$/i.test(el.getAttribute('type')||'')))&&!el.readOnly&&!el.disabled&&!el.closest('.no-clr'));
function clrPlace(){const el=CLR_EL;if(!el||!el.isConnected||document.activeElement!==el||!el.value){CLR.hidden=true;return}
  const r=el.getBoundingClientRect();if(!r.width||r.width<60){CLR.hidden=true;return}
  const sz=26,ta=el.tagName==='TEXTAREA',top=ta?r.top+6:r.top+(r.height-sz)/2;
  CLR.style.left=(r.right-sz-6)+'px';CLR.style.top=top+'px';CLR.hidden=false;
  el.classList.add('has-clr')}
document.addEventListener('focusin',e=>{const el=e.target;if(!clrOk(el)){CLR_EL=null;CLR.hidden=true;return}CLR_EL=el;clrPlace()});
document.addEventListener('input',e=>{if(e.target===CLR_EL)clrPlace()},true);
document.addEventListener('focusout',e=>{if(e.target===CLR_EL)setTimeout(()=>{if(document.activeElement!==CLR_EL){CLR.hidden=true;CLR_EL&&CLR_EL.classList.remove('has-clr')}},150)});
window.addEventListener('scroll',()=>{if(!CLR.hidden)clrPlace()},{passive:true,capture:true});window.addEventListener('resize',()=>{if(!CLR.hidden)clrPlace()});
window.visualViewport&&visualViewport.addEventListener('resize',()=>{if(!CLR.hidden)clrPlace()});
/* 칸의 포커스(키보드)를 놓치지 않게 pointerdown에서 바로 지워요 */
CLR.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const el=CLR_EL;if(!el)return;
  el.value='';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));el.focus({preventScroll:true});
  CLR.hidden=true;typeof playSfx==='function'&&playSfx('tap')});
CLR.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});
/* 칸이 움직여도(안내 문구가 생기는 등) ✕가 따라가게 */
/* v182: 늘 돌던 반복(초당 8번)을 ✕가 보일 때만 돌려요 */let CLR_LOOP=false;function clrLoop(){const on=!CLR.hidden||(CLR_EL&&document.activeElement===CLR_EL&&CLR_EL.value);if(!on||document.hidden){CLR_LOOP=false;return}clrPlace();setTimeout(()=>requestAnimationFrame(clrLoop),120)}
function clrKick(){if(!CLR_LOOP){CLR_LOOP=true;requestAnimationFrame(clrLoop)}}['focusin','input','resize'].forEach(ev=>window.addEventListener(ev,()=>setTimeout(clrKick,0),true));clrKick();

/* ── v125 소셜 「팔로우 고르기」 · 「계정·설정」 · 「지금 업데이트」 움직임 없애기 ──
   누를 때 튀는 효과 · 펼칠 때 통통 효과 · 고른 뒤 화면이 미끄러지는 스크롤을 없애고, 바로 바뀌기만 해요. */
window.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#igCfgBtn');if(!b)return;e.stopImmediatePropagation();e.preventDefault();
  const c=$('#igCfg');if(!c)return;c.hidden=!c.hidden;b.setAttribute('aria-expanded',String(!c.hidden));b.setAttribute('aria-pressed',String(!c.hidden));playSfx('select')},true);
window.addEventListener('change',e=>{if(!e.target||e.target.id!=='igWaveSel')return;e.stopImmediatePropagation();WAVE=e.target.value;playSfx('select');igRender()},true);

/* ── v126 ──
   ① 미니룸 캐릭터: 톡 누르면 제자리 점프(손가락이 살짝 움직여 끌기로 잘못 읽히거나 터치가 취소돼도 점프해요)
   ② 모두의 갤러리: 내가 올린 캐릭터 · 미니룸에 작은 「✕」 → 한 번 더 누르면 지워져요. 미니룸 배경을 눌러도 튀는 효과 없이 바로 열려요. */
{const _mj=mrJump;mrJump=function(s){if(s)s._jt=Date.now();return _mj.apply(this,arguments)}}
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('#townRows .mroom .slot');if(!s||s._noClick||e.target.closest('.st-badge,.bgm-note,.mr-bub'))return;
  if(Date.now()-(s._jt||0)>500)mrJump(s)});
window.addEventListener('pointercancel',e=>{const s=e.target.closest&&e.target.closest('#townRows .mroom .slot');if(s&&!s.classList.contains('mr-drag')&&Date.now()-(s._jt||0)>500)mrJump(s)},true);

if(typeof galOpen==='function'){galOpen=function(id){GAL_VID=id;$('#galDel').dataset.arm='';galPaintView();$('#galVw').classList.add('on');document.body.style.overflow='hidden';playSfx('select')}}
{const _gr2=galRender;galRender=function(){_gr2.apply(this,arguments);if(!GAL_UID)return;
  document.querySelectorAll('#galGrid .gal-t[data-gal]').forEach(t=>{const g=GAL.find(x=>x.id===t.dataset.gal);if(!g||g.uid!==GAL_UID||t.querySelector('.gal-del'))return;
    t.insertAdjacentHTML('beforeend','<span class="gal-del" role="button" tabindex="0" aria-label="내가 올린 그림 지우기">✕</span>')})}}
async function galDelTile(x){const t=x.closest('.gal-t'),id=t&&t.dataset.gal;if(!id)return;const g=GAL.find(v=>v.id===id);if(!g||!GAL_UID||g.uid!==GAL_UID){x.remove();toast('내가 올린 그림만 지울 수 있어요');return}/* v128: 본인 것만 */
  if(!x.dataset.arm){x.dataset.arm='1';x.textContent='지우기?';x.classList.add('is-arm');playSfx('tap');setTimeout(()=>{if(x.isConnected&&x.dataset.arm){x.dataset.arm='';x.textContent='✕';x.classList.remove('is-arm')}},4000);return}
  x.dataset.arm='';try{const be=await backend();await be.galDel(id);GAL=GAL.filter(g=>g.id!==id);playSfx('reject');toast('갤러리에서 지웠어요');galRender()}catch(err){toast('지우지 못했어요. 인터넷 연결을 확인해 주세요');playSfx('error')}}
for(const ev of ['pointerdown','pointerup','contextmenu'])window.addEventListener(ev,e=>{if(e.target.closest&&e.target.closest('#galGrid .gal-del'))e.stopPropagation()},true);
window.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('#galGrid .gal-del');if(!x)return;e.preventDefault();e.stopPropagation();galDelTile(x)},true);
window.addEventListener('keydown',e=>{const x=e.target.closest&&e.target.closest('#galGrid .gal-del');if(!x||(e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();e.stopPropagation();galDelTile(x)},true);
try{galRender()}catch(e){}

/* ── v129 소셜 팔로우 목록을 「★일촌 파도타기」와 같은 모양으로 ──
   같은 상자 · 글꼴 · 글씨 크기 · 색(머리줄 연두)으로 펼쳐지는 목록. 고르면 그 계정 레시피만 보여요(움직임 없이). */
const swLab=x=>x.kind==='인스타'?'@'+x.h:String(x.name||x.h).replace(/^[✎▶]\s*/,'');
function swRender(){const w=$('#igWave');if(!w)return;let box=w.querySelector('.sw-wave');
  if(!box){w.insertAdjacentHTML('afterbegin',`<div class="mv-wave mini sw-wave"><button type="button" class="mv-wave-btn" id="swBtn" aria-haspopup="true" aria-expanded="false" aria-controls="swList"><span class="mv-wave-cur" id="swCur"></span><span class="mv-arr" aria-hidden="true">▾</span></button>
    <div class="mv-wave-list" id="swList" hidden><ul role="listbox" aria-label="팔로우한 계정"></ul></div></div>`);box=w.querySelector('.sw-wave')}
  const L=waveList(),cur=L.find(x=>x.h===WAVE);$('#swCur').textContent=cur?`${swLab(cur)} · ${cur.kind}`:`★팔로우 ${L.length} · 전체 보기`;
  const h=`<li class="mv-wave-h" aria-hidden="true">★팔로우 목록</li><li><button type="button" role="option" data-swh="" aria-selected="${!WAVE}">전체 보기</button></li>`+
    (L.length?L.map(x=>`<li><button type="button" role="option" data-swh="${esc(x.h)}" aria-selected="${WAVE===x.h}"><span>${esc(swLab(x))}</span><small>${esc(x.kind)} · ${x.n}</small></button></li>`).join(''):'<li class="mv-wave-empty">팔로우한 계정이 없어요.</li>');
  const ul=box.querySelector('ul');if(ul.dataset.sig!==h){ul.innerHTML=h;ul.dataset.sig=h}}
function swOpen(on){const L=$('#swList'),b=$('#swBtn');if(!L||!b)return;L.hidden=!on;b.setAttribute('aria-expanded',String(on))}
{const _wr=waveRender;waveRender=function(){const o=_wr.apply(this,arguments);try{swRender()}catch(e){}return o}}
document.addEventListener('click',e=>{const box=e.target.closest&&e.target.closest('#igWave .sw-wave');
  if(!box){if($('#swList')&&!$('#swList').hidden)swOpen(false);return}
  if(e.target.closest('#swBtn')){swOpen($('#swList').hidden);playSfx('select');return}
  const it=e.target.closest('[data-swh]');if(it){WAVE=it.dataset.swh;if(!WAVE)IG_MORE=false;swOpen(false);playSfx('select');igRender()}},true);
try{swRender()}catch(e){}

/* ── v130 친구 홈 구경 중: 「식단일정」은 볼 수 없고, 「꾸미기」도 설정처럼 잠금 안내만 보여요 ── */
const VLOCK={'#pDeco':['🔒 내 파티룸에서만 꾸미기·설정이 가능해요','지금은 친구 파티룸을 구경하는 중이라 캐릭터, 고양이, 미니룸 꾸미기, 모두의 갤러리 올리기 같은 꾸미기를 바꿀 수 없어요.','deco'],
  '#pPlan':['🔒 식단일정은 내 파티룸에서만 볼 수 있어요','지금은 친구 파티룸을 구경하는 중이라 친구네 식단일정은 볼 수 없어요. 내 파티룸으로 돌아가면 우리 식단일정을 볼 수 있어요.','plan']};
function vlockPaint(){const vis=typeof VISIT!=='undefined'&&!!VISIT;for(const [sel,[t,c,sub]] of Object.entries(VLOCK)){const p=$(sel);if(!p)continue;
  if(!p.querySelector(':scope>.set-lock.vlock'))p.insertAdjacentHTML('afterbegin',`<div class="set-lock vlock"><p><b>${t}</b></p><p class="t-caption">${c}</p><button type="button" class="chip" data-vlockback="${sub}">← 내 파티룸으로 돌아가기</button></div>`);
  p.classList.toggle('is-vlocked',vis)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vlockback]');if(!b)return;playSfx('select');const sub=b.dataset.vlockback;goRoom('').then(()=>setSub(sub))});
{const _rtV=renderTown;renderTown=function(){const r=_rtV.apply(this,arguments);try{vlockPaint()}catch(e){}return r}}
{const _ssV=setSub;setSub=function(){const r=_ssV.apply(this,arguments);try{vlockPaint()}catch(e){}return r}}
try{vlockPaint()}catch(e){}

/* ── v133 「팔로우 중」 접이식 요약 행 ──
   기본은 「팔로우 중 · 3개 ▾」 한 줄만. 누르면 계정 목록(계정명 · 연결 상태 · 최근 확인 · 언팔로우)이 펼쳐지고, 다시 누르면 접혀요.
   펼침 상태는 앱을 쓰는 동안(이번 실행) 기억해요. 아래 피드 주소 · 자동 확인 · 새글 등록 칸도 같은 모양의 한 줄 행으로. */
(function(){const cfg=$('#igCfg'),acc=$('#igAccts');if(!cfg||!acc||$('#cfgFollow'))return;
  const h=acc.previousElementSibling&&acc.previousElementSibling.classList.contains('cfg-h')?acc.previousElementSibling:null;
  const d=document.createElement('details');d.className='cfg-more cfg-follow';d.id='cfgFollow';
  d.innerHTML='<summary aria-controls="igAccts"><span class="cf-t">팔로우 중</span><span class="cf-n" id="cfgFollowN"></span></summary>';
  (h||acc).before(d);h&&h.remove();d.append(acc);
  try{d.open=sessionStorage.getItem('fridge-chef-cfg-follow')==='1'}catch(e){}
  d.addEventListener('toggle',()=>{try{sessionStorage.setItem('fridge-chef-cfg-follow',d.open?'1':'0')}catch(e){}});
  const man=cfg.querySelector('details.ig-man>summary');man&&(man.textContent='새글 등록 · 가져오기')})();
function cfgFollowN(){const el=$('#cfgFollowN');if(!el)return;const n=igAccts().length;el.textContent=`· ${n}개`;
  const d=$('#cfgFollow');d&&d.classList.toggle('is-empty',!n)}
{const _igrF=igRender;igRender=function(){const r=_igrF.apply(this,arguments);try{cfgFollowN()}catch(e){}return r}}
try{cfgFollowN()}catch(e){}

/* ── v135 친구 홈피 구경 중에는 오른쪽 목록에서 식단일정 · 위시 · 꾸미기 · 설정 탭을 아예 숨겨요 (홈 · 게시물 · 방명록만) ── */
const VHIDE=['plan','wish','deco','set'];
function vtabPaint(){const vis=typeof VISIT!=='undefined'&&!!VISIT;let moved=false;
  document.querySelectorAll('#pSub [data-sub]').forEach(b=>{const h=vis&&VHIDE.includes(b.dataset.sub);b.hidden=h;b.classList.toggle('vis-hide',h)});
  if(vis&&typeof pSub!=='undefined'&&VHIDE.includes(pSub)&&!vtabPaint.busy){vtabPaint.busy=true;try{setSub('home')}finally{vtabPaint.busy=false}moved=true}return moved}
{const _rtT=renderTown;renderTown=function(){const r=_rtT.apply(this,arguments);try{vtabPaint()}catch(e){}return r}}
{const _ssT=setSub;setSub=function(k){if(typeof VISIT!=='undefined'&&VISIT&&VHIDE.includes(k)&&!vtabPaint.busy)k='home';const r=_ssT.call(this,k);try{vtabPaint()}catch(e){}return r}}
try{vtabPaint()}catch(e){}
