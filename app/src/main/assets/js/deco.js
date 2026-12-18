/* ── 홈 › 꾸미기 패널 (v112) ──
   홈 왼쪽 목록에서 「설정」 위에 「꾸미기」를 두고, 꾸미는 것 네 가지를 접었다 폈다 하는 칸으로 모아요.
     ① 캐릭터 (사진 → ChatGPT → 픽셀 캐릭터)   ② 고양이 (미니룸 고양이 품종 · 내 이미지)
     ③ 미니룸 (방 배경 만들기 · 올리기)          ④ 다른 사람이 올린 것 (모두의 갤러리: 캐릭터 · 미니룸)
   원래 설정 패널에 있던 칸을 그대로 옮겨 와서 기능은 같아요. go('char')는 꾸미기 › 캐릭터를 펼쳐요. */
(function(){const rail=$('#pSub'),main=$('#mhMain');if(!rail||!main||$('#pDeco'))return;
  const setBtn=rail.querySelector('[data-sub="set"]');
  setBtn&&setBtn.insertAdjacentHTML('beforebegin',`<button type="button" role="tab" data-sub="deco" aria-selected="false">${typeof pxi==='function'?pxi('shirt'):''}<span>꾸미기</span></button>`);
  const pane=document.createElement('div');pane.className='pane mh-deco-pane';pane.id='pDeco';pane.hidden=true;main.appendChild(pane);
  if(typeof PANES==='object')PANES.deco='#pDeco';
  const box=(id,ico,t,c)=>`<details class="mh-char dc-sec" id="${id}"><summary><span class="mh-char-ava dc-ico" aria-hidden="true">${ico}</span><span class="mh-char-t"><b class="t-title">${t}</b><span class="t-caption">${c}</span></span><span class="mh-char-arr" aria-hidden="true">›</span></summary><div class="dc-body"></div></details>`;
  pane.innerHTML=box('dcChar','<span id="dcCharAva"></span>','캐릭터','사진 → ChatGPT → 픽셀 캐릭터')
    +box('dcCat','<img src="img/cats/persian-sit.png" alt="" id="dcCatIco">','고양이','미니룸 고양이 고르기 · 내 이미지')
    +box('dcRoom','<img alt="" id="dcRoomIco">','미니룸','방 배경 만들기 · 올리기')
    +box('dcGal',typeof pxi==='function'?pxi('heart'):'♥','다른 사람이 올린 것','모두의 캐릭터 · 미니룸 구경');
  const body=id=>pane.querySelector(`#${id} .dc-body`);
  /* ① 캐릭터: 원래 「내 캐릭터 만들기」 속 내용(#pgChar)을 그대로 옮기고, 갤러리는 ④로 */
  const pc=$('#pgChar'),gal=$('#galSec'),oldChar=$('#mhChar');
  if(pc)body('dcChar').appendChild(pc);if(gal)body('dcGal').appendChild(gal);if(oldChar)oldChar.remove();
  /* ② 고양이 */const cs=$('#catSet');if(cs){body('dcCat').appendChild(cs);const h=cs.querySelector('h3');h&&(h.hidden=true)}
  /* ③ 미니룸 */const rd=document.querySelector('#pSet .mh-deco');if(rd){body('dcRoom').appendChild(rd);const h=rd.querySelector('h3');h&&(h.hidden=true)}
  pane.addEventListener('toggle',e=>{const d=e.target;if(!d.open)return;playSfx('tap');
    if(d.id==='dcChar'){typeof renderChar==='function'&&renderChar()}
    if(d.id==='dcGal'){typeof galStart==='function'&&galStart();const g=$('#galSec .gal-head');g&&(g.hidden=true)}
    if(d.id==='dcCat'){try{catSetPaint()}catch(x){}}
    if(d.id==='dcRoom'){try{renderRooms()}catch(x){}}},true);})();
function decoIcons(){const a=$('#dcCharAva');if(a&&typeof AVATAR!=='undefined')a.innerHTML=AVATAR.svg(MYAVA,40,NICK||'나');
  try{const c=catCfg(),ci=$('#dcCatIco');if(ci)ci.src=c.breed==='custom'&&c.custom?c.custom:`img/cats/${CAT_NAME[c.breed]?c.breed:'persian'}-sit.png`}catch(e){}
  try{const r=$('#dcRoomIco');if(r)r.src=roomSrc()}catch(e){}}
{const _ssD=setSub;setSub=function(k){const r=_ssD.apply(this,arguments);if(k==='deco'){decoIcons();try{renderRooms()}catch(e){}}return r}}
if(typeof charOpen==='function'){charOpen=function(){if(typeof setSub==='function')setSub('deco');const d=$('#dcChar');if(!d)return;d.open=true;typeof renderChar==='function'&&renderChar();setTimeout(()=>d.scrollIntoView({block:'start',behavior:'smooth'}),80)}}
if(typeof renderChar==='function'){const _rcD=renderChar;renderChar=function(){const r=_rcD.apply(this,arguments);decoIcons();return r}}
decoIcons();
/* v244: 누른 순간 잠깐 포인트 색 · 콩 모션 (iPhone은 :active가 짧아서 클래스로 한 번 더) */
document.addEventListener('pointerdown',e=>{const s=e.target.closest&&e.target.closest('.mh-deco-pane .dc-sec>summary');if(!s)return;s.classList.remove('dc-tap');void s.offsetWidth;s.classList.add('dc-tap');setTimeout(()=>s.classList.remove('dc-tap'),340)},{passive:true});
