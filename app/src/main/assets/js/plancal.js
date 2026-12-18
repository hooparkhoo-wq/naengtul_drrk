/* ── 식단일정: 한 달 캘린더 (접었다 폈다) ──
   · 「일주일 식단」 아래에 접히는 칸으로 한 달 달력을 보여 줘요. 날마다 메뉴 개수와 첫 메뉴 이름이 작게 보여요.
   · 날짜를 누르면 달력 아래에 그날 칸이 열리고, 주간 식단처럼 메뉴를 누르면 바로 고치고 「비어 있음」을 누르면 바로 써요.
   · 펼침 상태는 'fridge-chef-mcal'에 기억해요. 지난 날짜는 흐리게(고칠 수 없음) 보여요. */
let MC_Y=0,MC_M=0,MC_SEL='';
function mcalInit(){const sec=$('#planSec');if(!sec||$('#mcal'))return;const t=today();MC_Y=t.getFullYear();MC_M=t.getMonth();
  sec.insertAdjacentHTML('afterend',`<details class="mcal" id="mcal"${ls('fridge-chef-mcal')==='1'?' open':''}><summary><b>한 달 식단</b><span class="t-caption" id="mcalSum"></span><span class="mc-arr" aria-hidden="true">›</span></summary>
    <div class="mc-nav"><button type="button" class="stk-nav" data-mcm="-1" aria-label="이전 달">‹</button><b id="mcalMon"></b><button type="button" class="stk-nav" data-mcm="1" aria-label="다음 달">›</button></div>
    <div class="mc-grid" id="mcalGrid" role="grid"></div><div class="plan pl-scope mc-day" id="mcalDay"></div></details>`);
  $('#mcal').addEventListener('toggle',e=>{ls('fridge-chef-mcal',e.currentTarget.open?'1':'0');if(e.currentTarget.open){playSfx('tap');mcalRender()}});
  $('#mcal').addEventListener('click',e=>{
    const n=e.target.closest('[data-mcm]');if(n){MC_M+=+n.dataset.mcm;if(MC_M<0){MC_M=11;MC_Y--}if(MC_M>11){MC_M=0;MC_Y++}MC_SEL='';playSfx('select');mcalRender();return}
    const c=e.target.closest('[data-mcd]');if(c){MC_SEL=MC_SEL===c.dataset.mcd?'':c.dataset.mcd;playSfx('select');mcalRender();return}
    const x=e.target.closest('#mcalDay [data-unplan]');if(x){const [k,...r]=x.dataset.unplan.split('|'),id=r.join('|');PLAN[k]=(PLAN[k]||[]).filter(v=>v!==id);if(!PLAN[k].length)delete PLAN[k];savePlan();playSfx('reject');renderPlan();mcalRender();return}
    const o=e.target.closest('#mcalDay [data-open]');if(o){playSfx('select');go('recipe');st.sel=o.dataset.open;render();setTimeout(()=>{const d=$('#detail');d&&d.scrollIntoView({block:'start'})},60)}})}
function mcalName(v){return planIsTxt(v)?planTxt(v):(findR(v)||{}).name||''}
function mcalRender(){const box=$('#mcal');if(!box)return;const t=ymd(today());
  const total=Object.keys(PLAN).filter(k=>k>=t).reduce((a,k)=>a+(PLAN[k]||[]).length,0);$('#mcalSum').textContent=total?`앞으로 ${total}개 적혀 있어요`:'';
  if(!box.open)return;$('#mcalMon').textContent=`${MC_Y}년 ${MC_M+1}월`;
  const first=new Date(MC_Y,MC_M,1),days=new Date(MC_Y,MC_M+1,0).getDate(),lead=first.getDay();
  let h=['일','월','화','수','목','금','토'].map((w,i)=>`<span class="mc-w${i===0?' sun':i===6?' sat':''}">${w}</span>`).join('');
  for(let i=0;i<lead;i++)h+='<span class="mc-c mc-x"></span>';
  for(let d=1;d<=days;d++){const k=`${MC_Y}-${String(MC_M+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,L=(PLAN[k]||[]).map(mcalName).filter(Boolean),past=k<t;
    h+=`<button type="button" class="mc-c${k===t?' today':''}${past?' past':''}${k===MC_SEL?' on':''}${L.length?' has':''}" data-mcd="${k}"${past?' disabled':''} aria-label="${MC_M+1}월 ${d}일${L.length?' · '+esc(L.join(', ')):''}"><b>${d}</b>${L.length?`<i>${esc(L[0])}</i>${L.length>1?`<em>+${L.length-1}</em>`:''}`:''}</button>`}
  $('#mcalGrid').innerHTML=h;
  const dbox=$('#mcalDay');if(MC_SEL){const d=new Date(MC_SEL+'T00:00:00'),diff=Math.round((d-new Date(t+'T00:00:00'))/864e5);dbox.innerHTML=planDayHTML(MC_SEL,d,diff);dbox.hidden=false}else{dbox.innerHTML='';dbox.hidden=true}}
{const _rp=renderPlan;renderPlan=function(){const r=_rp.apply(this,arguments);mcalInit();mcalRender();return r}}
mcalInit();mcalRender();
/* ── v243 식단일정: 일주일 식단은 빼고 한 달 달력만 · 날짜를 누르면 그 앞뒤 일주일(앞 3일 · 그날 · 뒤 3일)을 보고 고쳐요 ──
   (부모님 모드는 예전 그대로) · 주 칸의 ‹ › 로 일주일씩 옮길 수 있어요 · 그 주에 장볼 재료도 같이 보여요 */
const mcBig=()=>document.documentElement.dataset.ui==='big';
function mcWeekHTML(k){const t=ymd(today()),base=new Date(k+'T00:00:00'),T0=new Date(t+'T00:00:00'),ds=[];for(let i=-3;i<=3;i++){const d=new Date(base);d.setDate(base.getDate()+i);ds.push(d)}
  const need=new Map();for(const d of ds)for(const id of (PLAN[ymd(d)]||[])){const r=findR(id);if(!r)continue;try{for(const g of ev(r).reqMiss){const n=nm(g);need.set(n,(need.get(n)||0)+1)}}catch(e){}}
  const f=ds[0],l=ds[6];
  return `<div class="mcw-h"><button type="button" class="stk-nav" data-mcw="-7" aria-label="이전 일주일">‹</button><b>${f.getMonth()+1}.${f.getDate()} ~ ${l.getMonth()+1}.${l.getDate()} 식단</b><button type="button" class="stk-nav" data-mcw="7" aria-label="다음 일주일">›</button><button type="button" class="btn--text" data-mcclose>닫기</button></div>`
    +ds.map(d=>{const kk=ymd(d);const diff=Math.round((d-T0)/864e5);return planDayHTML(kk,d,diff).replace('class="day','class="day'+(kk===k?' mcw-sel':'')+(kk<t?' mcw-past':''))}).join('')
    +(need.size?`<p class="shop"><b>이 주에 장볼 재료</b> ${[...need.keys()].map(esc).join(', ')}</p>`:'')}
{const _mcr=mcalRender;mcalRender=function(){const box=$('#mcal');if(box&&!mcBig()&&!box.open){box.open=true}_mcr.apply(this,arguments);try{if(mcBig()||!box)return;
    box.querySelectorAll('#mcalGrid .mc-c[disabled]').forEach(b=>b.disabled=false);/* 지난 날짜도 눌러서 그 주를 볼 수 있어요 */
    const dbox=$('#mcalDay');if(MC_SEL){dbox.innerHTML=mcWeekHTML(MC_SEL);dbox.hidden=false;dbox.classList.add('mcw')}else{dbox.classList.remove('mcw')}}catch(e){}}}
document.addEventListener('click',e=>{if(mcBig())return;const sm=e.target.closest&&e.target.closest('#mcal>summary');if(sm){e.preventDefault();return}/* 한 달 달력은 늘 펼쳐 둬요 */
  const w=e.target.closest&&e.target.closest('#mcalDay [data-mcw]');if(w){e.preventDefault();e.stopPropagation();const d=new Date(MC_SEL+'T00:00:00');d.setDate(d.getDate()+(+w.dataset.mcw));MC_SEL=ymd(d);if(d.getMonth()!==MC_M||d.getFullYear()!==MC_Y){MC_Y=d.getFullYear();MC_M=d.getMonth()}try{playSfx('select')}catch(x){}mcalRender();return}
  if(e.target.closest&&e.target.closest('#mcalDay [data-mcclose]')){e.preventDefault();e.stopPropagation();MC_SEL='';mcalRender()}},true);
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #pPlan #planSec{display:none!important}
html:not([data-ui=big]) #mcal>summary{cursor:default;list-style:none}
html:not([data-ui=big]) #mcal>summary .mc-arr{display:none}
html:not([data-ui=big]) #mcal>summary::-webkit-details-marker{display:none}
.mcw-h{display:flex;align-items:center;gap:8px;margin:10px 0 6px}.mcw-h b{flex:1;text-align:center}
#mcalDay.mcw .day.mcw-sel{outline:1.5px solid var(--c-primary,#c8e64b);outline-offset:2px;border-radius:6px}
#mcalDay.mcw .day.mcw-past{opacity:.6}`;document.head.appendChild(st)})();
setTimeout(()=>{try{mcalRender()}catch(e){}},300);
