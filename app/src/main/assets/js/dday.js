/* ── v214 미니홈피 기념일 디데이 ──
   프로필에 날짜를 정하면 그날부터 며칠째인지 보여 줘요: 「💕 우리가 함께한 날 · 123일째 · 2026.08.12부터 · 200일까지 77일」.
   · 정한 날이 1일째(오늘 정하면 1일째). 앞으로의 날짜면 D-5 처럼 남은 날을 보여 줘요.
   · 파티 중이면 파티원 모두 같은 기념일을 봐요(한 명이 바꾸면 모두 바뀌어요). 혼자면 내 폰에만.
   · 내 미니홈피에 놀러 온 사람도 볼 수 있어요(공유 서버 규칙 rooms에 dday 칸이 있어야 해요 · 없으면 조용히 빼고 올려요). */
const DD_K='fridge-chef-dday';
const ddLocal=()=>{try{const o=JSON.parse(localStorage.getItem(DD_K)||'null');return o&&/^\d{4}-\d{2}-\d{2}$/.test(o.d)?o:null}catch(e){return null}};
const ddClean=o=>o&&typeof o==='object'&&/^\d{4}-\d{2}-\d{2}$/.test(String(o.d||''))?{t:String(o.t||'').slice(0,16)||'우리가 함께한 날',d:String(o.d)}:null;
function ddNow(){try{if(typeof VISIT!=='undefined'&&VISIT)return ddClean(typeof VROOM!=='undefined'&&VROOM&&VROOM.dday);if(PARTY.id)return ddClean(PARTY.dday)||null;return ddLocal()}catch(e){return null}}
function ddCalc(ds){const [y,m,d]=ds.split('-').map(Number);const t0=new Date(y,m-1,d);const n=new Date();const t1=new Date(n.getFullYear(),n.getMonth(),n.getDate());return Math.round((t1-t0)/864e5)}
function ddHTML(mine){const o=ddNow();if(!o)return mine?'<p class="mh-dday"><button type="button" class="btn--text" data-ddedit="1">💕 기념일(디데이) 정하기</button></p>':'';
  const diff=ddCalc(o.d),day=diff+1;const [y,m,d]=o.d.split('-');const big=diff<0?`D-${-diff}`:diff===0?'D-day · 1일째':`${day.toLocaleString()}일째`;
  let next='';if(diff>=0){const nx=Math.ceil((day+1)/100)*100;const left=nx-day;next=`${nx}일까지 ${left}일`;const yrs=Math.floor(diff/365.2425);const ann=new Date(+y+yrs+1,+m-1,+d);const al=Math.round((ann-new Date(new Date().toDateString()))/864e5);if(al>0&&al<left)next=`${yrs+1}주년까지 ${al}일`}
  return `<p class="mh-dday" style="margin:4px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:baseline"><span>💕 ${esc(o.t)}</span><b style="font-size:1.25em">${big}</b><span class="t-caption">${y}.${m}.${d}${diff>=0?'부터':''}${next?' · '+next:''}</span>${mine?'<button type="button" class="btn--text" data-ddedit="1" style="font-size:12px">바꾸기</button>':''}</p>`}
let DD_EDIT=false;
function ddForm(){const o=ddNow()||{t:'우리가 함께한 날',d:''};return `<form class="dd-form" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0"><input type="text" class="dd-t" maxlength="16" value="${esc(o.t)}" placeholder="이름 (예: 우리가 함께한 날)" aria-label="기념일 이름" style="flex:1 1 140px;min-width:0"><input type="date" class="dd-d" value="${esc(o.d)}" aria-label="기념일 날짜" required><button type="submit" class="go">저장</button>${ddNow()?'<button type="button" class="btn--text" data-ddclear="1">지우기</button>':''}<button type="button" class="btn--text" data-ddcancel="1">닫기</button></form>`}
/* v215: 작게 · 제목(내 냉장고) 아래 한 줄로 · 하트 없이. 정하기/바꾸기는 프로필의 「기분 · 말풍선 · 소개글 · 디데이」 줄에서 */
function ddMiniHTML(){const o=ddNow();if(!o)return '';const diff=ddCalc(o.d);const [y,m,d]=o.d.split('-');const big=diff<0?`D-${-diff}`:diff===0?'D-day':`${(diff+1).toLocaleString()}일째`;
  return `${esc(o.t)} <b>${big}</b> <span style="opacity:.7">· ${y}.${m}.${d}</span>`}
function ddPaintMini(){try{const h=[...document.querySelectorAll('.phead')].find(e=>e.querySelector('.fname'))||null;if(!h)return;let el=h.querySelector('.dd-mini');const html=ddMiniHTML();if(!html){el&&el.remove();return}
    if(!el){const t=h.querySelector('h2');if(!t)return;t.insertAdjacentHTML('afterend','<p class="dd-mini t-caption" style="margin:2px 0 0;font-size:12px"></p>');el=h.querySelector('.dd-mini')}if(el.innerHTML!==html)el.innerHTML=html}catch(e){}}
{const _rpD=renderProfile;renderProfile=function(){_rpD.apply(this,arguments);try{ddPaintMini();const box=$('#mhProf');if(!box)return;const mine=typeof isMine==='function'?isMine():true;if(!mine)return;
    const acts=box.querySelector('.mh-acts');if(acts&&!acts.querySelector('[data-ddedit]'))acts.insertAdjacentHTML('beforeend',`<button type="button" class="btn--text" data-ddedit="1">디데이</button>`);
    if(DD_EDIT){(acts||box.querySelector('.mh-name')).insertAdjacentHTML('afterend',ddForm())}}catch(e){}}}
setInterval(ddPaintMini,3000);
async function ddSave(o){try{if(o)localStorage.setItem(DD_K,JSON.stringify(o));else localStorage.removeItem(DD_K)}catch(e){}
  if(PARTY.id){PARTY.dday=o;try{await backend();await BE.setFields(PARTY.id,[[['dday'],o||undefined]])}catch(e){toast('파티원에게 보내지 못했어요 · 인터넷 연결을 확인해 주세요')}}
  try{typeof publishMyRoom==='function'&&publishMyRoom()}catch(e){}try{renderProfile()}catch(e){}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-ddedit],[data-ddcancel],[data-ddclear]');if(!t)return;e.stopPropagation();
  if(t.dataset.ddclear){DD_EDIT=false;ddSave(null);playSfx('reject');toast('기념일을 지웠어요');return}DD_EDIT=t.dataset.ddedit?!DD_EDIT:false;playSfx('tap');renderProfile();if(DD_EDIT){const i=$('#mhProf .dd-d');i&&i.focus()}},true);
document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('.dd-form');if(!f)return;e.preventDefault();const d=f.querySelector('.dd-d').value,t=f.querySelector('.dd-t').value.trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){toast('날짜를 골라 주세요');return}
  DD_EDIT=false;const o={t:t.slice(0,16)||'우리가 함께한 날',d};ddSave(o);playSfx('success');const n=ddCalc(d);toast(n<0?`${o.t}까지 D-${-n}`:`${o.t}부터 오늘이 ${(n+1).toLocaleString()}일째예요`)});
/* 파티: 받은 내용에서 기념일 읽기 */
{const _arD=applyRemote;applyRemote=function(d){try{if(d)PARTY.dday=ddClean(d.dday)}catch(e){}const r=_arD.apply(this,arguments);try{renderProfile()}catch(e){}return r}}
/* 내 미니홈피(코드)에 올리기: 규칙에 dday 칸이 없으면 빼고 다시 올려요 */
let DD_NORULE=false;
{const _rdD=myRoomData;myRoomData=function(){const d=_rdD.apply(this,arguments);try{const o=PARTY.id?ddClean(PARTY.dday):ddLocal();if(o&&!DD_NORULE)d.dday=o}catch(e){}return d}}
{const _rbD=roomBE;roomBE=async function(){const be=await _rbD.apply(this,arguments);if(be&&!be.__dd&&be.roomPut){const put=be.roomPut;be.roomPut=async(code,d)=>{try{return await put(code,d)}catch(e){if(d&&d.dday&&/permission/.test(String(e&&(e.code||e.message)||''))){DD_NORULE=true;const x={...d};delete x.dday;return put(code,x)}throw e}};be.__dd=1}return be}}
/* 자정이 지나면 날짜 다시 세기 */

