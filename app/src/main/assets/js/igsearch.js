/* ── v169 소셜 레시피 검색 ──
   소셜 탭 필터 위에 검색 칸. 요리 이름 · 재료 · 계정 이름으로 찾아요. 낱말을 여러 개 쓰면 모두 들어간 레시피만 (예: 「계란 대파」).
   검색 중에는 「이전 글 더 보기」 없이 맞는 레시피를 모두 보여 줘요. */
let IGQ='',IGQ_ON=false;
/* v171: 「내가 가져온 글」 — 게시물 주소 · 캡션 · 영상 주소를 직접 붙여 넣어 가져온 글만 */
let IGM=(()=>{try{return localStorage.getItem('fridge-chef-ig-mine')==='1'}catch(e){return false}})();
const igqN=s=>String(s||'').toLowerCase().replace(/[\s·,()@▶✎#]/g,'');
function igqOk(r){if(!IGQ)return true;if(!r)return false;const hay=igqN([r.name,...(r.req||[]),...(r.opt||[]),r.from?igWho(r.from):'',r.from||'',r.point||'',typeof cuisOf==='function'?cuisOf(r):''].join(' '));
  return IGQ.split(/[\s,]+/).map(igqN).filter(Boolean).every(w=>hay.includes(w))}
{const _cq=igCardR;igCardR=function(p){const r=_cq.apply(this,arguments);if(IGQ_ON&&IGM&&r&&!(p&&p.via==='manual'))return null;if(IGQ_ON&&IGQ&&r&&!igqOk(r))return null;return r}}
{const _rq=igRender;igRender=function(){const m=IG_MORE;if(IGQ||IGM)IG_MORE=true;IGQ_ON=true;let x;try{x=_rq.apply(this,arguments)}finally{IG_MORE=m;IGQ_ON=false}
  try{const f=$('#igTools');if(f&&!$('#igQ')){f.insertAdjacentHTML('afterbegin','<div class="rsearch ig-search"><input class="search" id="igQ" type="search" enterkeyhint="search" autocomplete="off" placeholder="소셜 레시피 검색 (예: 떡볶이, 계란 대파, 계정 이름)" aria-label="소셜 레시피 검색"></div>');const q=$('#igQ');q.value=IGQ}
    {const md=f&&f.querySelector('.modes');if(md&&!$('#igMine'))md.insertAdjacentHTML('beforeend','<button type="button" class="chip" id="igMine" aria-pressed="false">내가 가져온 글</button>');const b=$('#igMine');if(b){b.setAttribute('aria-pressed',IGM);b.classList.toggle('on',IGM)}const a0=f&&f.querySelector('[data-igm="all"]');if(a0){const on=!IGF.ready&&!IGM;a0.classList.toggle('on',on);a0.setAttribute('aria-pressed',on)}}
    const F=$('#igFeed');if(F){const o=F.querySelector('.igq-none');o&&o.remove();if((IGQ||IGM)&&!F.querySelector('.ig-card'))F.insertAdjacentHTML('afterbegin',`<p class="t-caption igq-none">${IGQ?`「${esc(IGQ)}」에 맞는 `:''}${IGM?'내가 가져온 ':''}소셜 레시피가 없어요.${IGM?' 게시물 · 영상 주소를 「연결하기」 칸에 붙여 넣으면 여기에 모여요.':''}</p>`);
      F.querySelectorAll('.ig-other,#igMore').forEach(e=>e.hidden=!!(IGQ||IGM))}}catch(e){}
  return x}}
{let t=0;/* v418 한글 조합 중에는 다시 그리지 않고, 조합이 끝나면 검색 */document.addEventListener('compositionend',e=>{if(e.target&&e.target.id==='igQ')e.target.dispatchEvent(new Event('input',{bubbles:true}))},true);document.addEventListener('input',e=>{if(e.target.id!=='igQ'||e.isComposing)return;clearTimeout(t);t=setTimeout(()=>{IGQ=e.target.value.trim();igRender();const q=$('#igQ');if(q&&document.activeElement!==q){q.focus({preventScroll:true});try{q.setSelectionRange(q.value.length,q.value.length)}catch(x){}}},220)})}
document.addEventListener('keydown',e=>{if(e.target.id==='igQ'&&e.key==='Enter'){e.preventDefault();e.target.blur()}});
try{if(typeof TAB!=='undefined'&&TAB==='insta')igRender()}catch(e){}
/* 검색 칸에 글자를 넣는 중에도 목록은 바로 다시 그려요(설정 칸 입력 중 다시 그리기 미루기에서 검색 칸은 빼요) */
{const _gb=iggBusy;iggBusy=function(){const a=document.activeElement;if(a&&a.id==='igQ')return false;return _gb.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest('#igMine');if(!b)return;IGM=!IGM;try{localStorage.setItem('fridge-chef-ig-mine',IGM?'1':'0')}catch(x){}playSfx('tap');igRender()});
document.addEventListener('click',e=>{if(e.target.closest('#igTools [data-igm]')&&IGM){IGM=false;try{localStorage.setItem('fridge-chef-ig-mine','0')}catch(x){}}},true);
