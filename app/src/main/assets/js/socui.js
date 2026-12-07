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
  if(!w){(($('#igCfg')&&$('#igCfg').parentElement===IG_SEC)?$('#igCfg'):head).insertAdjacentHTML('afterend',`<div class="ig-wave" id="igWave"><label class="wv-l"><select id="igWaveSel" aria-label="팔로우한 계정 골라 보기"></select></label><span class="wv-bar" id="igWaveBar"></span></div>`);w=$('#igWave')}
  const L=waveList(),sel=$('#igWaveSel');if(!sel)return;
  const opts=`<option value="">팔로우 ${L.length} · 전체 보기</option>`+L.map(x=>`<option value="${esc(x.h)}">${esc(x.kind==='인스타'?'@'+x.h:x.name.replace(/^[✎▶]\s*/,''))} · ${x.kind} · 레시피 ${x.n}</option>`).join('');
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

/* ── v110: 계정·설정을 미니멀하게 ──
   · 소셜 탭에는 제목 · 「지금 업데이트」 · 「계정·설정」 · 파도타기 · 레시피 목록만 보여요.
   · 「계정·설정」을 눌러야 그 자리에서 열려요:
       ① 연결하기(인스타 · 유튜브 · 블로그 주소나 캡션 붙여 넣기) ② 팔로우 중인 계정 목록
       ③ 접어 둔 칸: 인스타 피드 주소 직접 넣기 · 자동 확인 설정 · 캡션 직접 등록 */
(function(){const cfg=$('#igCfg'),q=$('#igQuick');if(!cfg)return;
  if(q&&q.parentElement!==cfg)cfg.prepend(q);
  const qt=q&&q.querySelector('.ig-qt');if(qt)qt.innerHTML='<b>연결하기</b><span class="t-caption">인스타 · 유튜브 · 블로그 주소나 게시물 캡션을 붙여 넣어요</span>';
  const go=$('#igGo');if(go)go.textContent='연결';
  const acc=$('#igAccts');if(acc&&!acc.previousElementSibling?.classList?.contains('cfg-h'))acc.insertAdjacentHTML('beforebegin','<p class="cfg-h"><b>팔로우 중</b></p>');
  if(acc&&q)q.after(acc.previousElementSibling,acc);
  const add=$('#igAddA'),guide=$('#igGuide');if(add&&guide&&!$('#cfgFeed')){const d=document.createElement('details');d.className='cfg-more';d.id='cfgFeed';d.innerHTML='<summary>인스타 피드 주소 직접 넣기</summary>';d.append(add,guide);acc?acc.after(d):cfg.append(d)}
  const opts=cfg.querySelector('.ig-opts');if(opts&&!$('#cfgOpts')){const d=document.createElement('details');d.className='cfg-more';d.id='cfgOpts';d.innerHTML='<summary>자동 확인 · 자동 저장</summary>';opts.before(d);d.append(opts)}
  const relay=cfg.querySelector('.ig-relay');relay&&(relay.hidden=true);
  const man=cfg.querySelector('.ig-man');if(man)man.classList.add('cfg-more');
  const cap=document.querySelector('#pgInsta .phead .t-caption');cap&&(cap.hidden=true);
  const st=$('#igStat');st&&st.classList.add('ig-stat-min')})();
/* 연결 결과 안내가 뜨면(공유하기로 보낸 글 · 붙여 넣기 결과) 계정·설정 칸을 열어서 보이게 해요 */
(function(){const m=$('#igQMsg'),c=$('#igCfg'),b=$('#igCfgBtn');if(!m||!c)return;new MutationObserver(()=>{if(m.textContent.trim()&&c.hidden){c.hidden=false;b&&(b.setAttribute('aria-expanded','true'),b.setAttribute('aria-pressed','true'))}}).observe(m,{childList:true,subtree:true,characterData:true})})();

/* ── v113: 소셜 레시피 카드를 메뉴추천 카드와 같은 모양으로 ──
   소셜 카드에만 「@계정 인스타 레시피」 같은 한 줄 설명(.pt)이 제목 아래 큰 글씨로 붙어 있어서 달라 보였어요.
   → 그 줄은 빼고, 출처는 다른 칩(명예의 전당 · 내 레시피)처럼 작은 칩 「인스타 · @계정」으로 보여 줘요.
   글에서 뽑은 진짜 설명(직접 쓴 한 줄 포인트)은 메뉴추천 카드처럼 그대로 둬요. */
{const _cdU=card;card=function(e){let h=_cdU.apply(this,arguments);const r=e&&e.r;if(!r)return h;
  const soc=r.ig||/instagram\.com|instagr\.am|youtu/i.test(r.src||'')||(typeof socIsBlog==='function'&&socIsBlog(r.from));if(!soc)return h;
  const who=r.from?String(igWho(r.from)||'').replace(/^[✎▶]\s*/,''):'';
  h=h.replace(/<p class="pt">[^<]*(인스타|유튜브|블로그)(에서 가져온)?\s*레시피<\/p>/,'');
  if(who)h=h.replace(/(<span class="pill ig">)([^<]*)(<\/span>)/,(m,a,b,c)=>`${a}${b} · ${esc(who.slice(0,16))}${c}`);
  return h}}
if(typeof igRender==='function')igRender();if(typeof render==='function')render();

/* ── v114: 소셜 카드 제목을 메뉴추천처럼 짧게 ──
   소셜 글 제목은 「제 입맛에는 선재스님 무생채 레시피가 1등이네요 (feat. 오이깍두기)」처럼 길어서 카드에서 3줄로 커 보였어요.
   카드에는 제목에서 음식 이름만 뽑아 보여 줘요(무생채 · 만둣국 · 김칼국수). 원래 제목은 레시피를 펼치면 그대로 보여요.
   음식 이름을 못 찾으면 원래 제목을 두 줄까지만 보여 줘요. */
const DISH_END=/(볶음밥|비빔밥|김밥|덮밥|칼국수|국수|라면|우동|냉면|쫄면|짜장면?|짬뽕|파스타|스파게티|리조또|전골|찌개|국|탕|볶음|무침|나물|부침개|전|찜|조림|구이|죽|떡볶이|떡국|만두|샐러드|샌드위치|토스트|김치|깍두기|생채|장아찌|절임|피클|카레|커리|스테이크|수프|스프|쌈|말이|튀김|강정|케이크|쿠키|머핀|빵|라떼|에이드|스무디|그라탕|덮죽|솥밥|주먹밥|오믈렛|오므라이스|볶음면|잡채|수육|보쌈|족발|제육|불고기|갈비|닭갈비|닭볶음탕|계란말이|계란찜|두부조림)$/;
function socDish(t){let s=String(t||'').replace(/\([^)]*\)|\[[^\]]*\]|【[^】]*】|<[^>]*>/g,' ').replace(/[^\p{L}\p{N}\s]/gu,' ');
  const toks=s.split(/\s+/).map(w=>w.replace(/(까지|에서|으로|로|에|을|를|이|가|은|는|도|만|와|과|랑|이랑|의|레시피|만들기|만드는법|황금레시피|요리)+$/,'')).filter(w=>w.length>=2&&!/^(레시피|요리|오늘|초간단|간단|황금|백종원|자취생|집밥|반찬|한그릇|그릇)$/.test(w));
  const c=toks.filter(w=>DISH_END.test(w)&&w.length<=10);return c.length?c[c.length-1]:''}
{const _cdT=card;card=function(e){let h=_cdT.apply(this,arguments);const r=e&&e.r;if(!r)return h;
  const soc=r.ig||/instagram\.com|instagr\.am|youtu|blog\.naver|tistory\.com/i.test(r.src||'')||(typeof socIsBlog==='function'&&socIsBlog(r.from));if(!soc||String(r.name||'').length<=10)return h;
  const d=socDish(r.name);if(!d)return h.replace('<h3>','<h3 class="h3-clamp">');return h.replace(/<h3>[^<]*<\/h3>/,`<h3 title="${esc(r.name)}">${esc(d)}</h3>`)}}
if(typeof igRender==='function')igRender();if(typeof render==='function')render();
