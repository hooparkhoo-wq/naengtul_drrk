/* ── 홈 › 설정 패널 안의 「내 캐릭터 만들기」 ──
   아래 탭에서 캐릭터를 빼고, 원래 캐릭터 화면(#pgChar: 프롬프트 · ChatGPT · 이미지 올리기 · 모두의 갤러리)을 통째로 여기로 옮겨요.
   go('char')를 부르면 홈 › 설정으로 와서 이 칸을 펼쳐요. */
(function(){const pc=$('#pgChar'),set=$('#pSet');if(!pc||!set)return;
  pc.classList.remove('page');pc.classList.add('mh-charin');
  set.insertAdjacentHTML('afterbegin',`<details class="mh-char" id="mhChar"><summary><span class="mh-char-ava" id="mhCharAva" aria-hidden="true"></span><span class="mh-char-t"><b class="t-title">내 캐릭터 만들기</b><span class="t-caption">사진 → ChatGPT → 픽셀 캐릭터 · 모두의 갤러리</span></span><span class="mh-char-arr" aria-hidden="true">›</span></summary></details>`);
  $('#mhChar').appendChild(pc);
  $('#mhChar').addEventListener('toggle',e=>{if(e.currentTarget.open){typeof renderChar==='function'&&renderChar();typeof galStart==='function'&&galStart();playSfx('tap')}})})();
function charAvaPaint(){const a=$('#mhCharAva');if(a&&typeof AVATAR!=='undefined')a.innerHTML=AVATAR.svg(MYAVA,48,NICK||'나')}
function charOpen(){const d=$('#mhChar');if(!d)return;d.open=true;typeof renderChar==='function'&&renderChar();setTimeout(()=>d.scrollIntoView({block:'start',behavior:'smooth'}),80)}
if(typeof renderChar==='function'){const _rcHs=renderChar;renderChar=function(){const r=_rcHs.apply(this,arguments);charAvaPaint();return r}}
charAvaPaint();
