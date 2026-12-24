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
  if(btns.length>=2){const bar=document.createElement('div');bar.className='dl-acts';btns[0].before(bar);btns.forEach(b=>bar.appendChild(b));const ra=q('.rt-acts',dh);if(ra&&!ra.children.length)ra.remove();/* v434 버튼 줄에 「게시물 올리기」(내 홈피 게시물로 · 원래 아래 작은 글자 「파티 게시물에 공유」와 같아요) */
    const shb=q('.sh-share',db);if(shb&&shb.dataset.shrid){bar.insertAdjacentHTML('beforeend',`<button type="button" class="dl-post" data-shrid="${esc(shb.dataset.shrid)}"><span class="dl-ic" aria-hidden="true">${pxi('post')}</span><span class="dl-lb">게시물 올리기</span></button>`);shb.remove()}
    bar.style.setProperty('--n',bar.children.length)}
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
html body #detail .dl-acts .dl-post .dl-lb{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;word-break:keep-all;line-height:1.15;text-align:center}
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

/* ── v305 「@계정 페이지 열기」 버튼 지우기 · 위시 창에서는 「레시피 팔기」 없음 ── */
function dlTrim(){const D=$('#detail');if(!D)return;
  D.querySelectorAll('.sv-open').forEach(a=>{if(/페이지 열기/.test(a.textContent))a.remove()});
  const sr=D.querySelector('.dl-srcrow');if(sr&&!sr.querySelector('a,button'))sr.hidden=true;
  if(D.closest('#wrOv')||D.closest('#wrBody')){D.querySelectorAll('.dl-sell,.rcs-row').forEach(x=>x.remove());const a=D.querySelector('.dl-acts');a&&a.style.setProperty('--n',a.children.length)}}
{const _rdT=renderDetail;renderDetail=function(){const r=_rdT.apply(this,arguments);try{dlTrim()}catch(e){}return r}}

/* ── v305 재료 원문 칸 지우기 · 조리 순서 각 줄에 그 단계에서 쓰는 재료 양을 작게 ──
   r.ingd = [[냉장고 매칭 이름(|대체), 원문 한 줄]] → 단계 글에 그 재료가 나오면 그 단계에, 못 찾은 양념은 「양념·소스·붓」 단계(없으면 첫 단계)에 */
let DL_RID='';const DL_PART=/(으로|에서|에게|하고|이랑|을|를|이|가|은|는|과|와|에|로|도|만|랑)$/;
const DL_SAUCE=/간장|맛술|술$|설탕|당$|알룰로스|올리고|물엿|시럽|소스|액젓|액$|식초|기름|고춧가루|고추장|된장|후추|소금|마늘|생강|꿀|케첩|마요|청$|육수/;
function dlTok(s){return (String(s).match(/[가-힣]+/g)||[]).map(t=>t.replace(DL_PART,'')).filter(Boolean)}
function dlHit(names,s,toks){return names.some(n=>n&&(s.includes(n)||toks.some(t=>(t.length>=2&&(n.endsWith(t)||n.includes(t)))||(t.length===1&&n.length>1&&n.startsWith(t)&&/^[닭소돼]/.test(t)))))}
function dlAmts(r){const D=$('#detail');if(!D||!r)return;D.querySelectorAll('.pg-ingd').forEach(x=>x.hidden=true);
  const lis=[...D.querySelectorAll('.dl-card ol.steps>li, ol.steps>li')];D.querySelectorAll('.dl-amt').forEach(x=>x.remove());
  const I=(Array.isArray(r.ingd)?r.ingd:[]).filter(x=>Array.isArray(x)&&x[1]&&/\d|약간|조금|적당|한\s?(줌|꼬집)|컵|큰술|작은술|숟/.test(x[1]));if(!lis.length||!I.length)return;
  const S=lis.map(li=>{const c=li.cloneNode(true);c.querySelectorAll('.dl-amt').forEach(x=>x.remove());const s=c.textContent;return {s,toks:dlTok(s),a:[]}});
  const left=[];I.forEach(([n,t])=>{const names=String(n||'').split('|').map(x=>x.trim()).filter(Boolean);const i=S.findIndex(o=>dlHit(names,o.s,o.toks));if(i>=0)S[i].a.push(t);else left.push([names,t])});
  left.forEach(([names,t])=>{let i=-1;if(names.some(x=>DL_SAUCE.test(x)))i=S.findIndex(o=>/양념|소스|간장|붓/.test(o.s));if(i<0)i=S.findIndex(o=>o.a.length);if(i<0)i=0;S[i].a.push(t)});
  S.forEach((o,i)=>{if(!o.a.length)return;const seen=new Set(),a=o.a.filter(x=>{const k=String(x).trim();if(seen.has(k))return false;seen.add(k);return true});
    let host=lis[i].querySelector(':scope>span:last-child')||lis[i];host.insertAdjacentHTML('beforeend',`<span class="dl-amt">${a.map(x=>esc(String(x).slice(0,40))).join(' · ')}</span>`)})}
/* 「조리 순서가 이상하면 …」 줄 → 위 칩 줄의 버튼 하나로 (누르면 아래에 펼쳐져요) */
function dlFixRow(){const D=$('#detail');if(!D)return;const f=D.querySelector('.soc-free2'),m=D.querySelector('.dh .meta');if(!f||!m)return;
  if(!f.open||f.dataset.dlp){f.classList.add('dl-fhid');f.dataset.dlp='1'}
  m.querySelectorAll('.dl-fixp').forEach(x=>x.remove());const bt=D.querySelector('.btns [data-act=edit]');const row=bt&&bt.parentElement;
  dlKRow(D)}
function dlKRow(D){if(D.querySelector('.dl-fixp'))return;const bt=D.querySelector('.btns [data-act=edit]');const row=bt&&bt.parentElement;const h='<button type="button" class="btn2 dl-fixp">Claude로 정리</button>';
  if(row)row.insertAdjacentHTML('beforeend',h);else{const c=D.querySelector('.dl-card');c&&c.insertAdjacentHTML('afterend',`<div class="btns dl-krow">${h}</div>`)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#detail .dl-fixp');if(!b)return;e.preventDefault();const k=$('#detail [data-socorg]');if(k){k.click();return}const f=$('#detail .soc-free2');if(!f){dlClaudeMine(b);return}const on=!f.open;f.open=on;f.classList.toggle('dl-fhid',!on);b.classList.toggle('on',on);if(on)f.scrollIntoView({block:'nearest',behavior:'smooth'})});
{const _rdA=renderDetail;renderDetail=function(e){const r0=_rdA.apply(this,arguments);try{DL_RID=e&&e.r&&e.r.id||''}catch(x){}try{dlAmts(e&&e.r)}catch(x){}try{dlFixRow()}catch(x){}return r0}}
(function(){const st=document.createElement('style');st.textContent=`
#detail .pg-ingd{display:none!important}
#detail .dl-amt{display:block;margin-top:2px;font-size:11.5px;line-height:1.45;color:#8a8a8a;font-weight:400}
#detail .dh .meta{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none}
#detail .dh .meta::-webkit-scrollbar{display:none}
#detail .dh .meta>*{flex:0 0 auto;white-space:nowrap}
#detail .dl-fixp{cursor:pointer;border:0;font:inherit}
#detail .dl-fixp.on{background:color-mix(in srgb,var(--accent-point) 35%,#fff)!important}
#detail .soc-free2.dl-fhid{display:none!important}
#detail .soc-free2>summary{display:none}
#detail .btns:has([data-act=edit]){display:flex!important;align-items:center!important;gap:8px!important}
#detail .btns [data-act=edit],#detail .btns [data-act=del]{display:inline-flex!important;align-items:center;justify-content:center;min-height:0!important;height:34px;padding:0 16px!important;margin:0!important;border:0!important;border-radius:10px!important;background:#f1f1f1!important;color:#222!important;text-decoration:none!important;font-size:13px!important;line-height:1!important;box-shadow:none!important}
#detail .btns [data-act=del].armed,#detail .btns [data-act=del][aria-pressed=true]{background:#fde8e8!important;color:#d9363e!important}`;document.head.appendChild(st)})();
/* v306: 레시피 카드의 출처 칩(내 레시피 · 인스타 · @계정 · 유튜브 · 블로그 · 명예의 전당) 지우기 — 「재료 %」는 그대로 */
(function(){const st=document.createElement('style');st.textContent=`
.card .meta .pill.my,.card .meta .pill.ig,.card .meta .pill.yt,.card .meta .pill.blog,.card .meta .pill.hall{display:none!important}`;document.head.appendChild(st)})();
/* v307: 수정 · 삭제 · Claude로 정리 — 작게 한 줄 (키가 있으면 바로 정리, 없으면 무료 정리 방법이 아래에 펼쳐져요) */
function dlClaudeKey(){const D=$('#detail');if(!D)return;if(D.querySelector('[data-socorg]')||D.querySelector('.btns [data-act=edit]'))dlKRow(D)}
{const _rdK=renderDetail;renderDetail=function(){const r=_rdK.apply(this,arguments);try{dlClaudeKey()}catch(e){}return r}}
(function(){const st=document.createElement('style');st.textContent=`
#detail .btns:has([data-act=edit]),#detail .btns.dl-krow{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:6px!important;margin-top:12px!important}
#detail .btns [data-act=edit],#detail .btns [data-act=del],#detail .btns .dl-fixp{height:28px!important;padding:0 11px!important;border-radius:8px!important;font-size:11.5px!important;font-weight:600!important;flex:0 0 auto!important;width:auto!important;min-width:0!important}
#detail .btns .dl-fixp{display:inline-flex!important;align-items:center;justify-content:center;min-height:0!important;margin:0!important;border:0!important;background:color-mix(in srgb,var(--accent-point) 35%,#fff)!important;color:#222!important;text-decoration:none!important;line-height:1!important;box-shadow:none!important}
#detail .btns .dl-fixp.on{background:var(--accent-point)!important}`;document.head.appendChild(st)})();
/* v307: 원문 재료 보기(접힌 줄)도 지워요 — 양은 조리 순서에 */
(function(){const st=document.createElement('style');st.textContent=`#detail .isv-src{display:none!important}
/* 내 레시피 상점: 글자 작게 (가격 칸은 아이폰 확대 방지로 16px을 줄여 보여요) */
#pDraw .rcm-n{font-size:11.5px!important}
#pDraw .rcm-pr{padding:1px 6px!important;border-radius:7px!important;gap:2px!important}
#pDraw .rcm-pr input{font-size:16px!important;width:44px!important;height:22px!important;line-height:22px!important;transform:scale(.7);transform-origin:left center;margin:0 -13px 0 2px!important;padding:0!important;text-align:left!important}
#pDraw .rcm-off,#pDraw .rcm-go,#pDraw .rcm-add{font-size:10.5px!important;padding:4px 9px!important;border-radius:8px!important}
#pDraw .rcm-ph{width:32px!important;height:32px!important}
#pDraw .rcm-l li{padding:5px 6px!important;gap:7px!important}`;document.head.appendChild(st)})();
/* v308: 레시피 상세의 댓글 칸 없애기 */
(function(){const st=document.createElement('style');st.textContent=`#detail .soc-cmt{display:none!important}`;document.head.appendChild(st)})();

/* v309: 원문 글이 없는 내 레시피도 「Claude로 정리」 — 레시피 내용을 부탁과 함께 복사하고 Claude를 열어요 → 답을 붙여 넣으면 재료 · 조리 순서 · 양을 채워요 (이름은 그대로) */
function dlMineText(r){const L=[r.name||''];const I=Array.isArray(r.ingd)&&r.ingd.length?r.ingd.map(x=>x[1]):[...(r.req||[]),...(r.opt||[])];
  if(I.length)L.push('','재료',...I.map(x=>String(x)));if(r.steps&&r.steps.length)L.push('','만드는 법',...r.steps.map((x,i)=>`${i+1}. ${x}`));if(r.tip)L.push('','팁',String(r.tip));return L.join('\n')}
function dlClaudeMine(b){const id=DL_RID||st.sel;const i=MY.findIndex(x=>x&&x.id===id);const r=i>=0?MY[i]:null;if(!r||i<0){toast('내 레시피만 정리할 수 있어요');return}
  const pr=socPrompt(dlMineText(r),r.src||'',true);try{navigator.clipboard.writeText(pr)}catch(x){}const q=encodeURIComponent(pr);try{window.open(q.length<7000?'https://claude.ai/new?q='+q:'https://claude.ai/new','_blank','noopener')}catch(x){}
  const D=$('#detail');let pn=D.querySelector('.dl-kpanel');if(!pn){(b.closest('.btns')||b).insertAdjacentHTML('afterend',`<div class="dl-kpanel"><textarea rows="3" placeholder="Claude 답을 여기에 붙여 넣어 주세요" aria-label="Claude 답"></textarea><button type="button" class="btn2 dl-kfill">채우기</button></div>`);pn=D.querySelector('.dl-kpanel')}
  pn.hidden=false;b.classList.add('on');try{playSfx('tap')}catch(x){}toast('부탁할 글을 복사했어요 · Claude 답을 아래 칸에 붙여 넣어 주세요')}
function dlKFill(t){const id=DL_RID||st.sel;const i=MY.findIndex(x=>x&&x.id===id);if(i<0)return false;try{const o=parseOut(t);if(!o||o.error)throw new Error(o&&o.error||'형식');const n=norm({...o,name:o.name||MY[i].name,id:'my-tmp'},0);if(!n||!n.req.length||!n.steps.length)throw new Error('형식');
    const keep=MY[i];MY[i]={...keep,req:n.req,opt:n.opt||[],steps:n.steps,...(n.ingd?{ingd:n.ingd}:{}),...(n.tip?{tip:n.tip}:{}),...(n.time?{time:n.time}:{}),...(n.tools&&n.tools.length?{tools:n.tools}:{}),...(n.diff?{diff:n.diff}:{}),name:keep.name,id:keep.id};
    saveMy();ALLING=null;try{playSfx('success')}catch(x){}toast(`'${keep.name}' 조리 순서를 정리했어요`);try{render()}catch(x){}try{renderDetail(ev(MY[i]))}catch(x){}return true}
  catch(x){try{playSfx('error')}catch(e){}toast('답을 읽지 못했어요 · 코드 블록 전체를 복사했는지 확인해 주세요');return false}}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('#detail .dl-kfill');if(!b)return;e.preventDefault();const ta=b.parentElement.querySelector('textarea');let t=ta.value;
  if(!t){try{t=await Promise.race([navigator.clipboard.readText(),new Promise(r=>setTimeout(()=>r(''),1500))])}catch(x){}if(t)ta.value=t}if(!t){ta.focus();return}dlKFill(t)});
document.addEventListener('input',e=>{const ta=e.target.closest&&e.target.closest('#detail .dl-kpanel textarea');if(ta&&/\}\s*`*\s*$/.test(ta.value))dlKFill(ta.value)});
(function(){const st=document.createElement('style');st.textContent=`
#detail .dl-kpanel{display:flex;gap:6px;align-items:stretch;margin:8px 0 0}
#detail .dl-kpanel textarea{flex:1;min-height:0!important;height:56px!important;padding:8px 10px!important;font-size:12px!important;line-height:1.4!important;border:1px solid #E3E3E3!important;border-radius:8px!important;background:#fff!important;resize:vertical}
#detail .dl-kpanel .dl-kfill{flex:none;min-height:0!important;padding:0 12px!important;border:0!important;border-radius:8px!important;background:var(--accent-point)!important;color:var(--on-accent)!important;font-size:11.5px!important;font-weight:600!important;box-shadow:none!important}`;document.head.appendChild(st)})();

/* v330 상세 버튼 줄: 「한 번 더 누르면 …」처럼 글자가 바뀌어도 칸 밖으로 넘치지 않게 (아이콘 + 두 줄 작은 글자) */
(function(){const fix=b=>{if(b.querySelector('.dl-ic'))return;const t=b.textContent.trim();if(!t)return;const arm=/한 번 더/.test(t);
  b.innerHTML=`<span class="dl-ic" aria-hidden="true">${pxi(/지우|삭제/.test(t)?'dlTrash':'spark')}</span><span class="dl-lb${arm?' dl-arm':''}">${esc(arm?'한 번 더 누르면 지워요':t)}</span>`};
  const mo=new MutationObserver(()=>{document.querySelectorAll('#detail .dl-acts>button').forEach(fix)});
  const go=()=>{const d=$('#detail');if(d)mo.observe(d,{childList:true,subtree:true,characterData:true})};go();
  const st=document.createElement('style');st.textContent=`#detail .dl-acts>button{overflow:hidden;min-width:0}#detail .dl-acts .dl-lb{max-width:100%;overflow:hidden;text-overflow:ellipsis}#detail .dl-acts .dl-lb.dl-arm{white-space:normal!important;font-size:9.5px!important;line-height:1.15;word-break:keep-all;text-align:center;color:#d65a5a}`;document.head.appendChild(st)})();
