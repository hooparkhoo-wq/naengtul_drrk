/* v297: 레시피 버튼 아이콘 = 도트 아이콘 (별 · 달력 · 하트 · 휴지통 · 코인) — 별과 하트엔 연두 반짝 + */
try{PXC.A='#cfe82e';PXC.a='#9fb800';
  PXM.dlStar=['.............A..','.......K....AAA.','......KWK....A..','......KWK.......','.KKKKKWWWKKKKK..','.KWWWWWWWWWWWK..','..KWWWWWWWWWK...','...KWWWWWWWK....','....KWWWWWK.....','...KWWWWWWWK....','...KWWKKKWWK....','..KWWK...KWWK...','..KWK.....KWK...','..KK.......KK...','................','................'];
  PXM.dlStarOn=PXM.dlStar.map(r=>r.replace(/W/g,'Y'));
  const hp=PXM.heart.map(r=>r.padEnd(16,'.').slice(0,16).split(''));[[12,10],[11,11],[12,11],[13,11],[12,12]].forEach(([x,y])=>{if(hp[y])hp[y][x+2]='A'});PXM.dlHeart=hp.map(r=>r.join(''));
  PXM.dlHeartOn=PXM.dlHeart.map(r=>r.replace(/W/g,'R'));
  PXM.dlTrash=['................','......KKKK......','..KKKKKKKKKKKK..','..KLLLLLLLLLLK..','..KKKKKKKKKKKK..','...KLLLLLLLLK...','...KLDLLDLLDK...','...KLDLLDLLDK...','...KLDLLDLLDK...','...KLDLLDLLDK...','...KLDLLDLLDK...','...KLDLLDLLDK...','...KLLLLLLLLK...','...KKKKKKKKKK...','................','................'];
}catch(e){}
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
  /* v282: 버튼 = 아이콘 + 글자 (★ 즐겨찾기 · 📅 식단에 넣기 · ♡ 위시에 담기 · 🗑 지우기) */
  btns.forEach(b=>{const t=b.textContent.replace(/\s+/g,' ').trim();let ic='',lb=t.replace(/^[^\p{L}\p{N}]+/u,'');
    if(b.classList.contains('favbig')){ic=pxi(b.classList.contains('on')||b.getAttribute('aria-pressed')==='true'?'dlStarOn':'dlStar');lb=lb||'즐겨찾기'}
    else if(/식단/.test(t))ic=pxi('cal');else if(/위시/.test(t))ic=pxi(/담김|빼기/.test(t)?'dlHeartOn':'dlHeart');else if(/지우|삭제/.test(t))ic=pxi('dlTrash');
    if(ic){b.innerHTML=`<span class="dl-ic" aria-hidden="true">${ic}</span><span class="dl-lb">${esc(lb)}</span>`}});
  if(btns.length>=2){const bar=document.createElement('div');bar.className='dl-acts';btns[0].before(bar);btns.forEach(b=>bar.appendChild(b));const ra=q('.rt-acts',dh);if(ra&&!ra.children.length)ra.remove();bar.style.setProperty('--n',bar.children.length)}
  /* ⑤ 작은 글자 줄 */
  const links=[q('.ig-keep',db),q('.sh-share',db),q('.ig-src',db),...(q('.ig-dacts',dh)?[...q('.ig-dacts',dh).querySelectorAll('button')]:[])].filter(x=>x&&getComputedStyle(x).display!=='none');
  const acts=q('.dl-acts',dh);if(links.length){const ln=document.createElement('div');ln.className='dl-links';(acts||dh.lastElementChild).after(ln);links.forEach(x=>{x.classList.add('dl-link');ln.appendChild(x)})}
  const ida=q('.ig-dacts',dh);if(ida)ida.classList.add('dl-gone');
  const rcs=q('.rcs-row',dh);if(rcs){const after=q('.dl-links',dh)||acts;after&&after.after(rcs);
    /* v293: 버튼 줄에 「레시피 팔기」 — 누르면 가격 칸이 열려요 (판매 중이면 「판매 중」) */
    if(acts){const on=!!rcs.querySelector('.rcs-on');rcs.hidden=!on;acts.insertAdjacentHTML('beforeend',`<button type="button" class="dl-sell${on?' on':''}" aria-expanded="${on}"><span class="dl-ic" aria-hidden="true">${pxi('coin')}</span><span class="dl-lb">${on?'판매 중':'레시피 팔기'}</span></button>`);acts.style.setProperty('--n',acts.children.length)}}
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
/* v280: 레시피 상세 글꼴은 프리텐다드 · 여백과 글씨 크기는 보내 준 그림대로 (사진 → 칩 → 이름 → 출처 → 버튼 → 카드) */
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #detail{padding:16px 16px 20px!important}
html:not([data-ui=big]) #detail .rph-detail{aspect-ratio:3/1!important;max-height:none!important;margin:0 0 14px!important;border-radius:12px!important}
html:not([data-ui=big]) #detail .rph-detail img{width:100%;height:100%;object-fit:cover}
html:not([data-ui=big]) #detail .dl-srcchip{top:9px;right:9px;padding:3px 10px;font-size:11px;font-weight:500;box-shadow:0 1px 3px rgba(0,0,0,.08)}
html:not([data-ui=big]) #detail .dh>.meta{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px!important}
html:not([data-ui=big]) #detail .dh>.meta .pill{padding:3px 8px!important;border-radius:6px!important;font-size:11.5px!important;font-weight:500;line-height:1.3;border:0!important;background:#F1F1F1!important;color:#555!important}
html:not([data-ui=big]) #detail .dh>.meta .pill:nth-child(1){background:#FBEBD5!important;color:#8a5a1c!important}
html:not([data-ui=big]) #detail .dh>.meta .pill:nth-child(2){background:color-mix(in srgb,var(--accent-point) 32%,#fff)!important;color:#5d6b00!important}
html:not([data-ui=big]) #detail .dh>h2{font-size:20px!important;font-weight:800!important;line-height:1.3!important;margin:0 0 4px!important}
html:not([data-ui=big]) #detail .igt-btn{font-size:12px!important;margin:0 0 12px!important;padding:0!important;color:#555!important}
html:not([data-ui=big]) #detail .dl-srcrow{gap:6px!important;margin:0 0 12px!important}
html:not([data-ui=big]) #detail .dl-who{font-size:13.5px!important;font-weight:500}
html:not([data-ui=big]) #detail .dl-srcrow .btn2{font-size:11px!important;padding:4px 9px!important;color:#333!important}
html:not([data-ui=big]) #detail .dl-acts{margin:0 0 8px!important;border-radius:10px}
html:not([data-ui=big]) #detail .dl-acts>button{min-height:36px!important;font-size:12.5px!important;font-weight:500}
html:not([data-ui=big]) #detail .dl-links{margin:0 0 14px!important;gap:2px 8px}
html:not([data-ui=big]) #detail .dl-link{font-size:11px!important;color:#999!important;text-decoration:none!important}
html:not([data-ui=big]) #detail .dl-links .dl-link+.dl-link::before{content:"·";margin-right:8px;color:#bbb}
html:not([data-ui=big]) #detail .rcs-row{margin:-6px 0 12px!important}
html:not([data-ui=big]) #detail .dl-card{padding:14px 14px 12px!important;border-radius:12px!important;margin:0 0 18px!important}
html:not([data-ui=big]) #detail .dl-h{font-size:15px!important;font-weight:700!important}
html:not([data-ui=big]) #detail .dl-ihead{margin-bottom:10px!important}
html:not([data-ui=big]) #detail .dl-ing .isv-row{font-size:13.5px!important;margin:0 0 7px!important;line-height:1.45}
html:not([data-ui=big]) #detail .dl-ing .isv-lab{font-weight:600;flex:none}
html:not([data-ui=big]) #detail .dl-ing .isv-lab::after{content:":"}
html:not([data-ui=big]) #detail .dl-ing .isv-row.own .isv-lab{color:#2f9e4b!important}
html:not([data-ui=big]) #detail .dl-ing .isv-row.need .isv-lab{color:#d9363e!important}
html:not([data-ui=big]) #detail .dl-more{font-size:11.5px!important;margin:2px 0 0!important}
html:not([data-ui=big]) #detail .dl-hr{margin:14px 0 12px!important}
html:not([data-ui=big]) #detail .dl-card ol.steps li{font-size:13.5px!important;line-height:1.5!important;padding:6px 0!important;border:0!important;gap:12px}
html:not([data-ui=big]) #detail .dl-card ol.steps li::before{font-size:13.5px!important;line-height:1.5!important;min-width:22px!important;width:auto!important;margin-right:10px!important}
html:not([data-ui=big]) #detail .dl-card ol.steps li{display:flex!important;grid-template-columns:none!important;padding-left:0!important;gap:0!important}
html:not([data-ui=big]) #detail .dl-card ol.steps li>span{margin:0!important;padding:0!important}
html:not([data-ui=big]) #detail .pair-sec h3,html:not([data-ui=big]) #detail .co-ph b,html:not([data-ui=big]) #detail .co-ph h3{font-size:15px!important;font-weight:700!important}`;document.head.appendChild(st)})();
/* v282: 사진은 자르지 않고 원래 비율 그대로 · 글꼴은 프리텐다드(굵기 400/600/800만 써서 글씨가 깨지지 않게) · 버튼 아이콘과 간격 */
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #detail .rph-detail{aspect-ratio:auto!important;height:auto!important;max-height:none!important;min-height:0!important}
html:not([data-ui=big]) #detail .rph-detail img{position:static!important;width:100%!important;height:auto!important;max-height:none!important;object-fit:contain!important;display:block}
html:not([data-ui=big]) #detail .dh>h2,html:not([data-ui=big]) #detail .dl-h{font-weight:800!important}
html:not([data-ui=big]) #detail .dl-ing .isv-lab,html:not([data-ui=big]) #detail .dl-card ol.steps li::before,html:not([data-ui=big]) #detail .dh>.meta .pill,html:not([data-ui=big]) #detail .dl-who{font-weight:600!important}
html:not([data-ui=big]) #detail .dl-acts>button{gap:4px!important;font-size:11.5px!important;font-weight:600!important;min-height:38px!important;padding:6px 0!important;color:#222!important;overflow:hidden}
html:not([data-ui=big]) #detail .dl-acts .dl-ic{font-size:13px;flex:none;line-height:1;font-weight:400;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif!important}
html:not([data-ui=big]) #detail .dl-acts .favbig .dl-ic,html:not([data-ui=big]) #detail .dl-acts .rt-wish .dl-ic{font-size:15px;color:#222}
html:not([data-ui=big]) #detail .dl-acts .dl-lb{font-weight:600!important}
html:not([data-ui=big]) #detail .dl-srcrow .btn2{font-weight:600!important;gap:4px}`;document.head.appendChild(st)})();
/* v290: 글꼴은 원래대로(앱 기본) · 「썸네일 글씨로 이름 다시 읽기」와 「@계정 인스타 레시피」 글자 숨김 (레이아웃은 그대로) */
(function(){const st=document.createElement('style');st.textContent=`
#detail .igt-btn,#detail .dl-who{display:none!important}
html:not([data-ui=big]) #detail .dl-acts>button{font-size:10.5px!important;gap:3px!important;letter-spacing:-.02em}
html:not([data-ui=big]) #detail .dl-acts .dl-ic{font-size:12px!important}`;document.head.appendChild(st)})();
/* v292: 재료 · 조리 순서 카드 글씨만 프리텐다드로, 한 단계 작게 (굵기는 앱에 있는 400/600/800만) */
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #detail .dl-card,html:not([data-ui=big]) #detail .dl-card *{font-family:"Pretendard",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",sans-serif!important;font-synthesis:none;letter-spacing:-.01em}
html:not([data-ui=big]) #detail .dl-card .dl-h{font-size:14px!important;font-weight:800!important}
html:not([data-ui=big]) #detail .dl-card .dl-ing .isv-row{font-size:12.5px!important;font-weight:400;line-height:1.5!important;margin:0 0 5px!important}
html:not([data-ui=big]) #detail .dl-card .dl-ing .isv-lab{font-weight:600!important}
html:not([data-ui=big]) #detail .dl-card .dl-more{font-size:11px!important}
html:not([data-ui=big]) #detail .dl-card ol.steps li{font-size:12.5px!important;line-height:1.55!important;padding:5px 0!important;font-weight:400}
html:not([data-ui=big]) #detail .dl-card ol.steps li::before{font-family:"Pretendard",sans-serif!important;font-size:12.5px!important;font-weight:800!important;min-width:20px!important}
html:not([data-ui=big]) #detail .dl-card .measure-tg .chip{font-size:11px!important;font-weight:600}`;document.head.appendChild(st)})();
/* v293: 레시피 상세 전체 글씨를 프리텐다드로 · 한 단계 작게 (굵기 400/600/800) · 버튼 5개는 아이콘 위 · 글자 아래 */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#detail .dl-sell');if(!b)return;e.preventDefault();const f=$('#detail .rcs-row');if(!f)return;f.hidden=!f.hidden;b.setAttribute('aria-expanded',String(!f.hidden));try{playSfx('tap')}catch(x){}if(!f.hidden){const i=f.querySelector('input');i&&i.focus()}},true);
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #detail,html:not([data-ui=big]) #detail *{font-family:"Pretendard",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",sans-serif!important;font-synthesis:none;letter-spacing:-.01em}
html:not([data-ui=big]) #detail .dh>.meta .pill{font-size:10.5px!important;font-weight:600!important;padding:3px 7px!important}
html:not([data-ui=big]) #detail .dh>h2{font-size:18px!important;font-weight:800!important}
html:not([data-ui=big]) #detail .dh>.pt,html:not([data-ui=big]) #detail .dh p.pt{font-size:12px!important;color:#777!important;margin:0 0 8px!important;font-weight:400}
html:not([data-ui=big]) #detail .dl-srcrow .btn2{font-size:10.5px!important;font-weight:600!important}
html:not([data-ui=big]) #detail .dl-acts>button{flex-direction:column!important;gap:2px!important;min-height:46px!important;font-size:10.5px!important;font-weight:600!important;padding:5px 0!important}
html:not([data-ui=big]) #detail .dl-acts .dl-ic{font-size:14px!important}
html:not([data-ui=big]) #detail .dl-acts .dl-sell.on{background:color-mix(in srgb,var(--accent-point) 25%,#fff)!important}
html:not([data-ui=big]) #detail .dl-links,html:not([data-ui=big]) #detail .dl-link{font-size:10.5px!important}
html:not([data-ui=big]) #detail .rcs-row{font-size:11.5px!important}
html:not([data-ui=big]) #detail .pg-qbox{font-size:11.5px!important;line-height:1.55!important;font-weight:400}
html:not([data-ui=big]) #detail .pg-qbox b,html:not([data-ui=big]) #detail .tipbox b,html:not([data-ui=big]) #detail .box>b{display:block;font-size:13px!important;font-weight:800!important;margin-bottom:2px}
html:not([data-ui=big]) #detail .tipbox{font-size:12px!important;line-height:1.55!important;font-weight:400}
html:not([data-ui=big]) #detail .btns button,html:not([data-ui=big]) #detail .db>div>.btn2,html:not([data-ui=big]) #detail .db button.btn2{font-size:11.5px!important;font-weight:600!important}
html:not([data-ui=big]) #detail h3,html:not([data-ui=big]) #detail .co-ph b{font-size:14px!important;font-weight:800!important}
html:not([data-ui=big]) #detail .soc-cmt,html:not([data-ui=big]) #detail .soc-cmt *{font-size:12px}`;document.head.appendChild(st)})();
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #detail .dl-acts .dl-ic{display:grid;place-items:center;height:22px}
html:not([data-ui=big]) #detail .dl-acts .dl-ic .pxi{width:22px!important;height:22px!important;display:block}
html:not([data-ui=big]) #detail .dl-acts>button{gap:4px!important;min-height:54px!important;font-size:11px!important}
html:not([data-ui=big]) #detail .dl-srcrow .sv-cap::after{content:" ▾";font-size:9px}
html:not([data-ui=big]) #detail .dl-srcrow .btn2{padding:5px 11px!important}`;document.head.appendChild(st)})();
/* v297: 함께 먹으면 좋은 레시피의 이유는 접지 않고 늘 보여요 */
(function(){const st=document.createElement('style');st.textContent=`
html:not([data-ui=big]) #detail .pair-sec.co-why .pair-why,html:not([data-ui=big]) .pair-sec.co-why:not(.is-why) .pair-why{display:block!important}
.pair-sec .co-whyb{display:none!important}`;document.head.appendChild(st)})();
/* v299: 「@계정 인스타 레시피」 같은 출처 한 줄 · 「파티 게시물에 공유」 글자 빼기 */
{const _rdP2=renderDetail;renderDetail=function(){const r=_rdP2.apply(this,arguments);try{document.querySelectorAll('#detail .dh>.pt,#detail .dh p.pt').forEach(p=>{if(/(인스타|유튜브|블로그|틱톡)\s*레시피|가져온 레시피|^@/.test(p.textContent.trim()))p.remove()})}catch(e){}return r}}
(function(){const st=document.createElement('style');st.textContent=`#detail .sh-share{display:none!important}`;document.head.appendChild(st)})();
/* v302: 「@누구 인스타 레시피」 줄(어떤 모양이든) · 아래 작은 글자 줄(원문 게시물 보기 · 공유하기 · 이 글 숨기기) 지우기 */
{const _rdP3=renderDetail;renderDetail=function(){const r=_rdP3.apply(this,arguments);try{document.querySelectorAll('#detail .dh>p,#detail .dh>div:not([class])').forEach(p=>{const t=p.textContent.trim();if(t.length<60&&(/(인스타|유튜브|블로그|틱톡)\s*레시피|가져온 레시피/.test(t)||/^@[\w.]+.{0,20}레시피$/.test(t)))p.remove()})}catch(e){}return r}}
(function(){const st=document.createElement('style');st.textContent=`#detail .dl-links{display:none!important}`;document.head.appendChild(st)})();
