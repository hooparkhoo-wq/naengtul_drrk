/* ── v108 소셜 · 파티 화면 손보기 ──
   ① 「계정·설정」을 누르면 연결 칸(인스타 피드 · 유튜브 · 블로그)이 목록 맨 아래가 아니라 버튼 바로 아래에서 열려요.
   ② 팔로우 목록을 싸이월드 「일촌 파도타기」처럼: 소셜 탭 위 「🌊 파도타기」를 펼쳐 계정을 고르면 그 계정 레시피만 모아 보고,
      「프로필 ↗」로 원래 계정(인스타 · 유튜브 · 블로그)에 바로 가요. 「전체 보기」로 돌아와요.
   ③ 레시피 상세의 「접기 ▲」·파티 게시물 레시피: 누르는 동안 화면이 살짝 움직여도 손을 뗀 자리에서 바로 눌리게 해요.
   ④ 파티 게시물의 레시피 카드를 누르면 그 자리에서 재료 · 조리 순서가 펼쳐져요(다시 누르면 접혀요). */

/* ── 누르는 동안 화면이 움직여도 눌리게: 손을 뗄 때(pointerup) 바로 처리하고, 뒤따라오는 클릭은 버려요 ── */
const TAPF={down:null,t:0,pt:{x:-99,y:-99}};
function tapFix(sel,fn){document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest(sel);if(el)TAPF.down={sel,el,x:e.clientX,y:e.clientY}},true);
  document.addEventListener('pointerup',e=>{const d=TAPF.down;if(!d||d.sel!==sel)return;TAPF.down=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>24)return;if(fn(d.el,e)===false)return;TAPF.t=Date.now();TAPF.pt={x:e.clientX,y:e.clientY}},true)}
window.addEventListener('click',e=>{if(Date.now()-TAPF.t<600&&Math.hypot(e.clientX-TAPF.pt.x,e.clientY-TAPF.pt.y)<40){e.preventDefault();e.stopImmediatePropagation()}},true);
tapFix('#detail .dl-close',()=>{if(typeof dlClose!=='function')return false;dlClose()});

/* ── ① 계정·설정을 버튼 바로 아래로 ── */
(function(){const c=$('#igCfg'),h=IG_SEC&&IG_SEC.querySelector('.ig-head');if(c&&h&&h.nextElementSibling!==c)h.after(c)})();

/* ── ② 팔로우 파도타기 ── */
let WAVE='';
function waveList(){const A=igAccts(),P=igPosts(),seen=new Set(),L=[];
  for(const a of A){if(seen.has(a.h))continue;seen.add(a.h);L.push({h:a.h,name:igWho(a.h),kind:igIsYt(a.h)?'유튜브':'인스타',home:igIsYt(a.h)?(a.home||''):`https://www.instagram.com/${a.h}/`})}
  for(const p of P){if(seen.has(p.a)||!socIsBlog(p.a))continue;seen.add(p.a);L.push({h:p.a,name:igWho(p.a),kind:'블로그',home:(String(p.url||'').match(/^https:\/\/(?:m\.)?blog\.naver\.com\/[\w-]+/)||[''])[0].replace('//m.','//')})}
  return L.map(x=>({...x,n:P.filter(p=>p.a===x.h&&igCardR(p)).length}))}
function waveRender(){const head=IG_SEC&&IG_SEC.querySelector('.ig-head');if(!head)return;let w=$('#igWave');
  if(!w){(($('#igCfg')&&$('#igCfg').parentElement===IG_SEC)?$('#igCfg'):head).insertAdjacentHTML('afterend',`<div class="ig-wave" id="igWave"><label class="wv-l"><span class="wv-t">🌊 파도타기</span><select id="igWaveSel" aria-label="팔로우 파도타기"></select></label><span class="wv-bar" id="igWaveBar"></span></div>`);w=$('#igWave')}
  const L=waveList(),sel=$('#igWaveSel');if(!sel)return;
  const opts=`<option value="">전체 (${L.length}명 팔로우 중)</option>`+L.map(x=>`<option value="${esc(x.h)}">${esc(x.kind==='인스타'?'@'+x.h:x.name.replace(/^[✎▶]\s*/,''))} · ${x.kind} · 레시피 ${x.n}</option>`).join('');
  if(sel.dataset.sig!==opts){sel.innerHTML=opts;sel.dataset.sig=opts}if(WAVE&&!L.some(x=>x.h===WAVE))WAVE='';sel.value=WAVE;
  const cur=L.find(x=>x.h===WAVE),bar=$('#igWaveBar');
  if(bar)bar.innerHTML=cur?`<b>${esc(cur.kind==='인스타'?'@'+cur.h:cur.name.replace(/^[✎▶]\s*/,''))}</b>의 레시피 ${cur.n}개만 보는 중 ${cur.home?`<a class="chip" href="${esc(cur.home)}" target="_blank" rel="noopener">프로필 ↗</a>`:''}<button type="button" class="chip" id="igWaveAll">전체 보기</button>`:'';
  waveApply()}
function waveApply(){const f=$('#igFeed');if(!f)return;if(!WAVE){f.querySelectorAll('.card.wv-hide').forEach(c=>c.classList.remove('wv-hide'));f.classList.remove('is-wave');return}
  const ids=new Set(igPosts().filter(p=>p.a===WAVE).map(p=>{const r=igCardR(p);return r&&r.id}).filter(Boolean));f.classList.add('is-wave');
  f.querySelectorAll('.card[data-id]').forEach(c=>c.classList.toggle('wv-hide',!ids.has(c.dataset.id)))}
{const _igr=igRender;igRender=function(){if(WAVE&&!IG_MORE)IG_MORE=true;const o=_igr.apply(this,arguments);try{waveRender()}catch(e){}return o}}
document.addEventListener('change',e=>{if(e.target.id!=='igWaveSel')return;WAVE=e.target.value;playSfx('select');igRender();const f=$('#igWave');f&&f.scrollIntoView({block:'start',behavior:'smooth'})});
document.addEventListener('click',e=>{if(!e.target.closest('#igWaveAll'))return;WAVE='';IG_MORE=false;playSfx('tap');igRender()});
waveRender();

/* ── ④ 파티 게시물 레시피: 누르면 그 자리에서 조리법 ── */
const SH_RC={};
if(typeof shRecipeHTML==='function'){const _sh2=shRecipeHTML;shRecipeHTML=function(p){const h=_sh2.apply(this,arguments);if(!h||!p||!p.rc)return h;const k='s'+igHash(p.rc);SH_RC[k]=p;
  return h.replace('<div class="sh-rc"',`<div class="sh-rc" data-shk="${k}" role="button" tabindex="0" aria-expanded="false" aria-label="눌러서 조리법 보기"`)}}
function shStepsHTML(p){const u=shUnpack(p);if(!u)return '';const r=u.r||u.raw,steps=Array.isArray(r.steps)?r.steps:[],req=(r.req||[]).map(x=>String(x).split('|').join(' 또는 ')),opt=(r.opt||[]).map(x=>String(x).split('|').join(' 또는 '));
  return `<div class="sh-steps"><p class="sh-ing"><b>재료</b> ${esc(req.join(', ')||'-')}${opt.length?` <span class="t-caption">· 있으면 좋아요: ${esc(opt.join(', '))}</span>`:''}</p>
    ${steps.length?`<ol class="sh-ol">${steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:'<p class="t-caption">조리 순서가 적혀 있지 않은 레시피예요. 원문 보기로 확인해 주세요.</p>'}${r.tip?`<p class="t-caption sh-tip">💡 ${esc(r.tip)}</p>`:''}</div>`}
function shToggle(card){const p=SH_RC[card.dataset.shk];if(!p)return;const nx=card.nextElementSibling;
  if(nx&&nx.classList.contains('sh-steps')){nx.remove();card.setAttribute('aria-expanded','false');playSfx('tap');return}
  card.insertAdjacentHTML('afterend',shStepsHTML(p));card.setAttribute('aria-expanded','true');playSfx('select')}
tapFix('.sh-rc[data-shk]',(card,e)=>{if(e.target.closest('button,a,input,select,figure.sh-ph[data-socsrc]'))return false;shToggle(card)});
document.addEventListener('keydown',e=>{if((e.key!=='Enter'&&e.key!==' ')||!e.target.matches||!e.target.matches('.sh-rc[data-shk]'))return;e.preventDefault();shToggle(e.target)});
