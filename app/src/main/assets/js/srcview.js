/* ── v232 소셜 레시피 원문 보기 ──
   상세 화면 제목 아래에 「원문」 줄을 둬요.
   · 📄 원문 게시물 열기 ↗ : 인스타 · 유튜브 · 블로그 글을 바로 열어요(게시물 주소가 없으면 그 계정 페이지)
   · 원문 글 전체 보기 : 앱이 받아 둔 글 전체(캡션)를 앱 안에서 그대로 펼쳐 봐요 — 재료·순서가 이상할 때 바로 대조할 수 있게 */
function svUrl(r){const u=String(r.src||'');if(/^https:\/\//.test(u))return u;try{const p=typeof igPostOf==='function'?igPostOf(r):null;if(p&&/^https:\/\//.test(p.url||''))return p.url;const h=r.from||(p&&p.a)||'';
    if(h&&typeof igIsYt==='function'&&igIsYt(h))return '';if(h&&/^[\w.]{1,30}$/.test(h)&&h!=='me')return `https://www.instagram.com/${h}/`}catch(e){}return ''}
function svCap(r){try{return isvCapOf(r)||''}catch(e){return ''}}
const svWhere=u=>/youtu/i.test(u)?'유튜브':/blog|naver|tistory/i.test(u)?'블로그':/instagram/i.test(u)?'인스타':'원문';
{const _rdS=renderDetail;renderDetail=function(e){_rdS.apply(this,arguments);try{const r=e&&e.r;const d=$('#detail');if(!d||!r||d.querySelector('.sv-row'))return;if(!(r.ig||r.igp||(r.mine&&r.src)||r.from))return;
    const u=svUrl(r),cap=svCap(r);if(!u&&!cap)return;const h2=d.querySelector('.dh h2');if(!h2)return;const who=r.from&&typeof igWho==='function'?igWho(r.from):'';
    const prof=u&&/instagram\.com\/[\w.]+\/$/.test(u);
    const html=`<div class="sv-row">${u?`<a class="btn2 sv-open" href="${esc(u)}" target="_blank" rel="noopener">📄 ${prof?`${esc(who||'계정')} 페이지 열기`:`${svWhere(u)} 원문 열기`} ↗</a>`:''}${cap?`<button type="button" class="btn2 sv-cap" aria-expanded="false">원문 글 전체 보기</button>`:''}</div>${cap?`<div class="sv-box" hidden><div class="sv-txt">${esc(cap.replace(/\n…더 보기$/,'')).replace(/\n/g,'<br>')}</div><p class="small sv-note">${who?esc(who)+'님이 쓴 ':''}원문 그대로예요. 글과 사진의 저작권은 원작자에게 있어요.${/…더 보기$/.test(cap)?' 글이 잘려 있으면 「원문 열기」로 전체를 봐 주세요.':''}</p></div>`:''}`;
    /* 제목 바로 아래(✎ · 썸네일 이름 다시 읽기 줄 뒤, 즐겨찾기 버튼 앞) */const fb=d.querySelector('.dh .favbig');if(fb)fb.insertAdjacentHTML('beforebegin',html);else h2.insertAdjacentHTML('afterend',html);
    const b=d.querySelector('.sv-cap');if(b)b.addEventListener('click',()=>{const x=d.querySelector('.sv-box');const open=x.hidden;x.hidden=!open;b.setAttribute('aria-expanded',String(open));b.textContent=open?'원문 글 접기':'원문 글 전체 보기';try{playSfx('tap')}catch(e){}});
  }catch(x){}}}
(function(){const st=document.createElement('style');st.textContent=`
.sv-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 6px}
.sv-row .btn2{display:inline-flex;align-items:center;gap:4px;text-decoration:none}
.sv-box{margin:4px 0 10px;padding:12px 14px;border:1px solid var(--line,#e5e5e5);border-radius:12px;background:var(--bg2,#fafafa);max-height:60vh;overflow:auto}
.sv-txt{white-space:normal;word-break:keep-all;overflow-wrap:anywhere;line-height:1.6;font-size:.95em}
.sv-note{margin:8px 0 0;opacity:.7}`;document.head.appendChild(st)})();
