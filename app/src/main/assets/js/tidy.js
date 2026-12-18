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
