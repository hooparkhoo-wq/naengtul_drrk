/* ── v255 정리 ──
   위시: 작게 한 줄씩 · 「먹었어요 / 삭제」는 ⋯ 를 눌렀을 때만
   음식 스티커: 상태 글자 · 「○개의 요리」 · 「이 달 컬렉션 이미지로 저장」 숨김, 「다시 맞추기」는 찍기 · 불러오기 옆 버튼으로
   방명록: 이름 칸을 없앤 뒤 어긋난 줄 바로잡기
   파티원: 「👥 2명 ▾」를 눌렀을 때만 목록 · 연결됨 줄은 문제가 있을 때만 */
/* 위시 ⋯ */
{const _rw=renderWish;renderWish=function(){const r=_rw.apply(this,arguments);try{document.querySelectorAll('#wishList .wi').forEach(li=>{const b=li.querySelector('.wi-b');if(!b||li.querySelector('.wi-more'))return;
    li.insertAdjacentHTML('beforeend','<button type="button" class="wi-more" aria-label="더 보기" aria-expanded="false">⋯</button>')})}catch(e){}return r}}
document.addEventListener('click',e=>{const m=e.target.closest&&e.target.closest('.wi-more');if(!m)return;e.preventDefault();e.stopPropagation();const li=m.closest('.wi');const on=!li.classList.contains('wi-open');
  document.querySelectorAll('#wishList .wi.wi-open').forEach(x=>{x.classList.remove('wi-open');const b=x.querySelector('.wi-more');b&&b.setAttribute('aria-expanded','false')});
  if(on){li.classList.add('wi-open');m.setAttribute('aria-expanded','true')}try{playSfx('tap')}catch(x){}},true);
try{renderWish()}catch(e){}
/* 스티커 「다시 맞추기」 버튼 */
function tdStkRe(){try{const a=$('#stkSec .stk-acts');if(!a)return;let b=$('#stkReBtn');const ok=!!PARTY.id&&!VISIT;
  if(!b){a.insertAdjacentHTML('afterbegin','<button type="button" class="chip" id="stkReBtn">다시 맞추기</button>');b=$('#stkReBtn')}b.hidden=!ok}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#stkReBtn');if(!b)return;e.preventDefault();e.stopPropagation();
  try{typeof spNote2==='function'&&spNote2()}catch(x){}const r=$('#stkResync');if(r)setTimeout(()=>r.click(),0);else toast('파티에 들어가 있을 때만 맞출 수 있어요')},true);
{const _rsT=renderStk;renderStk=function(){const r=_rsT.apply(this,arguments);tdStkRe();return r}}
tdStkRe();
/* 파티원 목록 접기 */
let PK_OPEN=false;
{const _rpT=renderParty;renderParty=function(){const r=_rpT.apply(this,arguments);try{const b=$('#party');if(!b||!PARTY.id)return r;
    const m=b.querySelector('.pk-mem');if(m){const ul=m.querySelector('ul'),p=m.querySelector(':scope>p');const n=ul?ul.querySelectorAll('li').length:0;
      if(p)p.outerHTML=`<button type="button" class="pk-tog" aria-expanded="${PK_OPEN}">👥 ${n}명 ${PK_OPEN?'▴':'▾'}</button>`;if(ul)ul.hidden=!PK_OPEN}
    const s=b.querySelector('.pk-stat');if(s&&/🟢/.test(s.textContent))s.remove()}catch(e){}return r}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.pk-tog');if(!t)return;e.preventDefault();e.stopPropagation();PK_OPEN=!PK_OPEN;try{playSfx('tap')}catch(x){}renderParty()},true);
try{renderParty()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#wishTop .wish-top{gap:0!important}
#wishTop .wish-top li{display:flex!important;align-items:center;justify-content:space-between;gap:8px;padding:7px 0!important;background:none!important;border-radius:0!important;border-bottom:1px dashed color-mix(in srgb,var(--surface-sub) 12%,transparent)}
#wishTop .wish-top li .t-caption{display:none!important}
#wishTop .wish-top li .wi-link b{font-weight:400}
#wishList .wish-groups,#wishList{gap:var(--s4)!important}
#wishList .wish-h .ava{height:22px!important}
#wishList .wi{grid-template-columns:1fr auto auto!important;padding:6px 0!important;gap:2px 8px!important}
#wishList .wi .wi-b{display:none!important;grid-column:1/-1}
#wishList .wi.wi-open .wi-b{display:flex!important}
#wishList .wi:not(:has(.wi-b)) .wi-more{display:none}
.wi-more{min-height:0!important;padding:0 4px!important;border:0!important;background:none!important;color:var(--c-text-muted,#999)!important;font-size:16px;line-height:1;box-shadow:none!important}
#wishList .wi .pill,#wishTop .pill{font-size:11px!important;padding:2px 8px!important;min-height:0!important}
#stkSync,#stkPeers,#stkCnt,#stkSaveMon{display:none!important}
#gbForm{grid-template-columns:minmax(0,1fr) auto!important;align-items:end}
#gbForm .chat-send,#gbForm button[type=submit]{width:auto!important;padding:0 14px!important;min-height:36px!important}
#party .pk-tog{min-height:0!important;padding:4px 10px!important;border:0!important;border-radius:999px!important;background:var(--surface-sub-soft,#f2f2f2)!important;color:var(--c-text)!important;font:inherit;font-size:13px;box-shadow:none!important;margin:2px 0 4px}
#party .pk-mem ul[hidden]{display:none!important}`;document.head.appendChild(st)})();
/* ── v256 모두의 갤러리 ──
   버튼 한 줄: [캐릭터][미니룸][내 것] ……… [＋ 올리기] (지금 고른 종류로 올려요 · 두 번 눌러 확인)
   캐릭터는 냉장고처럼 인벤토리 칸 안에 · 작은 ✕는 없애요(지우기는 크게 본 화면의 「지우기」로) */
(function(){const s=$('#galSec');if(!s)return;const tabs=s.querySelector('.gal-tabs'),up=s.querySelector('.gal-up');if(!tabs)return;
  const mine=tabs.querySelector('[data-galk=mine]');if(mine)mine.textContent='내 것';
  tabs.insertAdjacentHTML('beforeend','<button type="button" class="chip gal-up1" id="galUp1">＋ 올리기</button>');if(up)up.hidden=true})();
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#galUp1');if(!b)return;e.preventDefault();e.stopPropagation();
  const kind=GAL_K==='room'?'room':'char';
  if(!b.dataset.arm){b.dataset.arm='1';b.textContent=kind==='room'?'미니룸 공개 · 한 번 더':'캐릭터 공개 · 한 번 더';try{playSfx('tap')}catch(x){}setTimeout(()=>{if(b.dataset.arm){b.dataset.arm='';b.textContent='＋ 올리기'}},5000);return}
  b.dataset.arm='';b.textContent='＋ 올리기';const t=$(kind==='room'?'#galUpRoom':'#galUpChar');if(!t)return;t.dataset.arm='1';t.dataset.t=t.textContent;galUp(kind,t)},true);
{const _grI=galRender;galRender=function(){const r=_grI.apply(this,arguments);try{const G=$('#galGrid');if(!G)return r;G.querySelectorAll('.gal-del').forEach(x=>x.remove());
    G.querySelectorAll('.gal-inv-empty').forEach(x=>x.remove());if(G.classList.contains('k-char')){const n=G.querySelectorAll('.gal-t').length;const cs=getComputedStyle(G).gridTemplateColumns;const cols=Math.max(1,cs&&cs!=='none'?cs.split(' ').filter(Boolean).length:5);
      const need=Math.max(cols*2,Math.ceil(n/cols)*cols)-n;if(need>0)G.insertAdjacentHTML('beforeend','<span class="gal-inv-empty" aria-hidden="true"></span>'.repeat(need))}}catch(e){}return r}}
addEventListener('resize',()=>{try{const G=$('#galGrid');G&&G.classList.contains('k-char')&&galRender()}catch(e){}});
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='dcGal'&&e.target.open)setTimeout(()=>{try{galRender()}catch(x){}},60)},true);
(function(){const st=document.createElement('style');st.textContent=`
#galSec>p.t-caption:not(.gal-tip),#galCnt,#galSec .gal-up{display:none!important}
#galSec .gal-tabs{display:flex!important;flex-wrap:nowrap!important;gap:4px!important;align-items:center;overflow-x:auto;scrollbar-width:none}
#galSec .gal-tabs::-webkit-scrollbar{display:none}
#galSec .gal-tabs .chip{flex:0 0 auto;white-space:nowrap;padding:4px 10px!important;min-height:0!important;font-size:12.5px!important}
#galSec .gal-tabs .gal-up1{margin-left:auto}
#galGrid .gal-del{display:none!important}
#galGrid.k-char{grid-template-columns:repeat(auto-fill,56px)!important;gap:4px!important;justify-content:start}
#galGrid .gal-t.is-char,#galGrid .gal-inv-empty{position:relative;box-sizing:border-box;width:56px;height:56px;padding:3px;border-radius:6px;background:#EEEEEE!important;box-shadow:inset 0 0 0 1px #E1E1E1!important;display:grid;place-items:center;overflow:hidden}
#galGrid .gal-t.is-char .gal-im{width:100%;height:100%;aspect-ratio:auto!important;background:none!important;border-radius:0}
#galGrid .gal-t.is-char .gal-cap{display:none!important}
#galGrid .gal-t.is-char .co-badge{transform:scale(.8);transform-origin:top right}
#galGrid.k-mix .gal-t.is-char{justify-self:start}
#charPrompt,#charNote,#wishTop{display:none!important}`;document.head.appendChild(st)})();
