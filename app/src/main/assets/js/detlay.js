/* ── v278 레시피 상세 레이아웃 (보내 준 그림의 배치만 · 글꼴과 색은 앱 그대로) ──
   ① 큰 사진(둥근 모서리) + 오른쪽 위 출처 칩(인스타 · 유튜브 · 블로그)
   ② 시간 · 난이도 · 도구 칩 → 이름 → 「썸네일 글씨로 이름 다시 읽기」
   ③ 「@계정 인스타 레시피」 + [페이지 열기 ↗] [원문 글 전체 보기] 한 줄
   ④ [즐겨찾기 | 식단에 넣기 | 위시에 담기 | 지우기] 한 칸에 나란히
   ⑤ 작은 글자 줄: 내 레시피로 저장 · 원문 게시물 · 공유
   ⑥ 카드 하나에 「재료」(오른쪽에 정량/눈대중) · 보유 · 추가 필요 · ▾대체 및 기본 양념 → 구분선 → 「조리 순서」 01 02…
   ⑦ 함께 먹으면 좋은 레시피 · 댓글은 그 아래 그대로 */
function dlLayout(){const D=$('#detail');if(!D||document.documentElement.dataset.ui==='big')return;const dh=D.querySelector(':scope>.dh'),db=D.querySelector(':scope>.db');if(!dh||!db||D.querySelector('.dl-card'))return;
  const q=(s,r)=>(r||D).querySelector(s);
  /* ① 사진 + 출처 칩 */
  const fig=q('.rph-detail',dh),src=q('.meta .pill.ig',dh)||q('.meta .pill.yt',dh)||q('.meta .pill.blog',dh),srcA=q('.ig-dsrc',dh);
  if(fig&&src){const t=src.textContent.trim();fig.insertAdjacentHTML('beforeend',srcA&&srcA.href?`<a class="dl-srcchip" href="${esc(srcA.href)}" target="_blank" rel="noopener">🔗 ${esc(t)}</a>`:`<span class="dl-srcchip">🔗 ${esc(t)}</span>`);src.remove()}
  dh.querySelectorAll('.meta .pill').forEach(p=>{if(!p.textContent.trim()&&!p.children.length)p.remove()});
  /* ③ 출처 줄 */
  const sv=q('.sv-row',dh),igSrc=q('.ig-src',db);let who='';if(igSrc){const m=igSrc.textContent.match(/@[\w.]+/);if(m)who=m[0]}
  if(sv){const kind=src?src.textContent.trim():'';if(who||kind)sv.insertAdjacentHTML('afterbegin',`<span class="dl-who">${esc(who)}${who&&kind?' ':''}${kind?esc(kind)+' 레시피':''}</span>`);sv.classList.add('dl-srcrow')}
  /* ④ 버튼 한 줄 */
  const btns=[q(':scope>.favbig',dh),q(':scope>.planbtn',dh),...dh.querySelectorAll('.rt-acts>button')].filter(Boolean);
  if(btns.length>=2){const bar=document.createElement('div');bar.className='dl-acts';btns[0].before(bar);btns.forEach(b=>bar.appendChild(b));const ra=q('.rt-acts',dh);if(ra&&!ra.children.length)ra.remove();bar.style.setProperty('--n',bar.children.length)}
  /* ⑤ 작은 글자 줄 */
  const links=[q('.ig-keep',db),q('.sh-share',db),q('.ig-src',db),...(q('.ig-dacts',dh)?[...q('.ig-dacts',dh).querySelectorAll('button')]:[])].filter(x=>x&&getComputedStyle(x).display!=='none');
  const acts=q('.dl-acts',dh);if(links.length){const ln=document.createElement('div');ln.className='dl-links';(acts||dh.lastElementChild).after(ln);links.forEach(x=>{x.classList.add('dl-link');ln.appendChild(x)})}
  const ida=q('.ig-dacts',dh);if(ida)ida.classList.add('dl-gone');
  const rcs=q('.rcs-row',dh);if(rcs){const after=q('.dl-links',dh)||acts;after&&after.after(rcs)}
  /* ⑥ 재료 + 조리 순서 카드 */
  const box=q('.isv-box',db)||q('.box',db),tg=q('.measure-tg',db),h3=[...db.querySelectorAll('h3')].find(h=>/조리 순서/.test(h.textContent)),ol=q('ol.steps',db);
  const card=document.createElement('section');card.className='dl-card';
  if(box){const head=document.createElement('div');head.className='dl-ihead';head.innerHTML='<b class="dl-h">재료</b>';card.appendChild(head);if(tg)head.appendChild(tg);
    const bt=box.querySelector(':scope>b');if(bt&&/재료/.test(bt.textContent))bt.remove();
    const extra=[...box.querySelectorAll(':scope>.small')];const ing=document.createElement('div');ing.className='dl-ing';[...box.childNodes].forEach(n=>{if(!extra.includes(n))ing.appendChild(n)});card.appendChild(ing);
    if(extra.length){const det=document.createElement('details');det.className='dl-more';const sm=extra[0].textContent.match(/대체:\s*([^·]+?)(?:\s*·|$)/);det.innerHTML=`<summary>대체 및 기본 양념 보기${sm?` (${esc(sm[1].trim().slice(0,18))} 등)`:''}</summary>`;extra.forEach(x=>det.appendChild(x));card.appendChild(det)}
    box.remove()}
  else if(tg){const head=document.createElement('div');head.className='dl-ihead';head.innerHTML='<b class="dl-h">조리</b>';head.appendChild(tg);card.appendChild(head)}
  if(ol){if(card.children.length)card.insertAdjacentHTML('beforeend','<hr class="dl-hr">');if(h3){h3.className='dl-h';card.appendChild(h3)}card.appendChild(ol)}
  if(card.children.length)db.prepend(card);
  db.querySelectorAll(':scope>div').forEach(d=>{if(!d.children.length&&!d.textContent.trim())d.remove()});db.classList.add('dl-db')}
{const _rdL=renderDetail;renderDetail=function(){const r=_rdL.apply(this,arguments);try{dlLayout()}catch(e){}return r}}
try{dlLayout()}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #detail .rph-detail{position:relative;border-radius:14px!important;overflow:hidden}
#detail .dl-srcchip{position:absolute;top:10px;right:10px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.9);color:#222!important;font-size:11.5px;text-decoration:none!important;line-height:1.3;z-index:2}
#detail .dl-gone{display:none!important}
#detail .dl-srcrow{display:flex!important;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0!important}
#detail .dl-who{font-size:13px;margin-right:2px}
#detail .dl-srcrow .btn2{padding:4px 10px!important;min-height:0!important;font-size:11.5px!important;border:1px solid #E3E3E3!important;border-radius:999px!important;background:#fff!important;box-shadow:none!important}
#detail .dl-acts{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));margin:10px 0 6px;border:1px solid #E3E3E3;border-radius:10px;overflow:hidden;background:#fff}
#detail .dl-acts>button{margin:0!important;min-height:40px!important;padding:6px 2px!important;border:0!important;border-radius:0!important;border-left:1px solid #EDEDED!important;background:none!important;box-shadow:none!important;font-size:12px!important;display:flex!important;align-items:center;justify-content:center;gap:4px;white-space:nowrap;color:#222!important}
#detail .dl-acts>button:first-child{border-left:0!important}
#detail .dl-acts>button[aria-pressed=true],#detail .dl-acts>.favbig.on{background:color-mix(in srgb,var(--accent-point) 25%,#fff)!important}
#detail .dl-acts .favbig svg{width:14px;height:14px;display:inline-block!important}
#detail .dl-links{display:flex;flex-wrap:wrap;gap:2px 10px;margin:2px 0 8px;font-size:11.5px}
#detail .dl-link{all:unset;cursor:pointer;color:#888!important;font-size:11.5px!important;text-decoration:underline;text-underline-offset:2px;display:inline-flex!important;gap:2px;background:none!important;border:0!important;padding:0!important;margin:0!important;min-height:0!important;box-shadow:none!important;width:auto!important;border-radius:0!important}
#detail .dl-link span{font:inherit!important;color:inherit!important}
#detail .dl-card{border:1px solid #E6E6E6;border-radius:14px;background:#fff;padding:14px 14px 10px;margin:4px 0 14px}
#detail .dl-ihead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
#detail .dl-h{font-size:15px!important;font-weight:700;margin:0 0 6px!important}
#detail .dl-ihead .dl-h{margin:0!important}
#detail .dl-ihead .measure-tg{margin:0!important;display:inline-flex;border:1px solid #E3E3E3;border-radius:10px;padding:2px;gap:2px}
#detail .dl-ihead .measure-tg .chip{min-height:0!important;padding:3px 9px!important;font-size:11px!important;border:0!important;box-shadow:none!important}
#detail .dl-ing .isv-row{display:flex;gap:6px;align-items:baseline;margin:4px 0;font-size:13px}
#detail .dl-ing .isv-row.own::before,#detail .dl-ing .isv-row.need::before{content:"";flex:none;width:8px;height:8px;border-radius:50%;transform:translateY(-1px)}
#detail .dl-ing .isv-row.own::before{background:#3DBA5B}#detail .dl-ing .isv-row.need::before{background:#E5484D}
#detail .dl-more{margin:6px 0 2px;font-size:11.5px;color:#888}
#detail .dl-more>summary{cursor:pointer;list-style:none}#detail .dl-more>summary::before{content:"▾ "}#detail .dl-more[open]>summary::before{content:"▴ "}
#detail .dl-more>summary::-webkit-details-marker{display:none}
#detail .dl-more .small{display:block;margin-top:4px}
#detail .dl-hr{border:0;border-top:1px solid #EFEFEF;margin:12px 0}
#detail .dl-card ol.steps{margin:0!important}
#detail .dl-db{display:block!important}`;document.head.appendChild(st)})();
