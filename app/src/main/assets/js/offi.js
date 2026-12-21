/* ── 파밍 › 공식시장 (v386) ──
   · 자유시장 아래 탭. 헤어 · 성형(얼굴)을 원(코인)으로 사서 제작소 › 캐릭터 › 나눠서 만들기에 바로 입혀요
   · 상품 그림은 운영자가 ChatGPT로 만든 그림만 넣어요(앱이 임의로 그리지 않아요). 그림은 img/offi/ 에 128칸 격자로 손질해 둬요
   · 산 것: 'fridge-chef-offi-own' = {id:1} (기기 저장) */
(function(){
/* [id, 종류(hair|face), 이름, 그림, 값] — 그림이 들어오면 여기에 줄을 더해요 */
const OFFI=[];
const OWN_K='fridge-chef-offi-own';let OWN={};try{OWN=JSON.parse(localStorage.getItem(OWN_K)||'{}')||{}}catch(e){OWN={}}
const ownSave=()=>{try{localStorage.setItem(OWN_K,JSON.stringify(OWN))}catch(e){}};
let OT='hair',OSEL='';
const vis=()=>typeof VISIT!=='undefined'&&!!VISIT;
function paint(){const sec=$('#cfOffi');if(!sec||sec.hidden)return;const L=OFFI.filter(x=>x[1]===OT);const sel=L.find(x=>x[0]===OSEL);
  sec.innerHTML=`<div class="rp-tabs" role="tablist"><button type="button" role="tab" data-oft="hair" aria-selected="${OT==='hair'}">헤어</button><button type="button" role="tab" data-oft="face" aria-selected="${OT==='face'}">성형</button></div>
  ${L.length?`<div class="of-grid">${L.map(([id,k,n,src,pr])=>`<button type="button" class="of-it${OSEL===id?' on':''}" data-ofi="${id}"><img src="${src}" alt="" loading="lazy"><b>${esc(n)}</b><span>${OWN[id]?'보유':Number(pr).toLocaleString()+'원'}</span></button>`).join('')}</div>`
  :`<div class="of-empty">${pxi('tShop')}<p>곧 입고</p></div>`}
  ${sel?`<div class="row rp-row of-act"><button type="button" class="btn btn--primary" data-ofbuy>${OWN[sel[0]]?'입어 보기':`사기 · ${Number(sel[4]).toLocaleString()}원`}</button></div>`:''}`}
(function(){const pg=$('#pgCoin'),tabs=pg&&pg.querySelector('.shop-tabs');if(!tabs)return;
  if(!tabs.querySelector('[data-shopt=offi]')){const b=document.createElement('button');b.type='button';b.className='chip';b.setAttribute('role','tab');b.dataset.shopt='offi';b.innerHTML=`${pxi('tShop')}<span class="cf-rl">공식시장</span>`;const m=tabs.querySelector('[data-shopt=mkt]');m?m.after(b):tabs.append(b)}
  if(!$('#cfOffi')){const sec=document.createElement('section');sec.id='cfOffi';sec.className='shop-pane';sec.hidden=true;(pg.querySelector('.cf-main')||pg).appendChild(sec)}})();
{const _st=shopTab;shopTab=function(t){const r=_st.apply(this,arguments);try{const sec=$('#cfOffi');if(sec){sec.hidden=SHOP_T!=='offi';if(SHOP_T==='offi'){['#cfShop','#cfMis','#cfMkt','#cfStk','#cfWork'].forEach(q=>{const e=$(q);if(e)e.hidden=true});paint()}}}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#cfOffi [data-oft],#cfOffi [data-ofi],#cfOffi [data-ofbuy]');if(!b)return;e.preventDefault();
  if(b.dataset.oft){OT=b.dataset.oft;OSEL='';try{playSfx('select')}catch(x){}paint();return}
  if(b.dataset.ofi){OSEL=OSEL===b.dataset.ofi?'':b.dataset.ofi;try{playSfx('tap')}catch(x){}paint();return}
  const it=OFFI.find(x=>x[0]===OSEL);if(!it)return;const wear=()=>{if(window.CPX)CPX.add(it[1],it[3])};
  if(vis()){toast('내 미니홈피로 돌아와서 사 주세요');return}
  if(OWN[it[0]]){wear();return}
  coAsk(b,`${it[2]} 사기`,it[4],()=>{if(!coSpend(it[4],'공식시장 · '+it[2])){toast('원이 모자라요');return}OWN[it[0]]=1;ownSave();try{playSfx('success')}catch(x){}toast('샀어요 · 제작소에서 입혀 볼게요');paint();wear()})},true);
const st=document.createElement('style');st.textContent=`
#cfOffi{display:flex;flex-direction:column;gap:12px}#cfOffi[hidden]{display:none}
.of-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.of-it{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px!important;min-height:0!important;border-radius:12px!important;border:1px solid #EEE!important;background:#fff!important;box-shadow:none!important}
.of-it.on{border-color:var(--accent-point)!important;background:#FAFFE6!important}
.of-it img{width:100%;aspect-ratio:1;object-fit:contain;image-rendering:pixelated}
.of-it b{font-size:10px;line-height:1.2;text-align:center;word-break:keep-all}.of-it span{font-size:10px;color:#888}
.of-empty{display:flex;flex-direction:column;align-items:center;gap:6px;padding:40px 0;color:#AAA;font-size:12px}.of-empty svg{width:28px;height:28px;opacity:.5}
html[data-ui=big] #pgCoin [data-shopt=offi]{display:none!important}`;document.head.appendChild(st);
})();
