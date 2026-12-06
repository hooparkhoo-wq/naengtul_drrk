/* ── 홈피 뮤직플레이어 (프로필 옆, 오늘의 한마디 자리에 작게 한 줄) ──
   싸이월드 미니홈피 BGM 플레이어처럼: ▶/❚❚ · ◀◀ · ▶▶ · 곡 제목(흐르는 글씨) · 볼륨
   · 친구 홈피에 놀러 가면 그 홈피 BGM이 먼저 나와요 (roombgm.js)
   · 내 홈피에서는 앱 BGM(오른쪽 위 ♪ 플레이어와 같은 곡)을 틀어요 */
function mhpSong(){if(bgmIsPlaying()&&BGM.cur)return BGM.cur;const r=typeof rbRoomSong==='function'?rbRoomSong():'';return r||BGM.sel}
function mhpHTML(){const f=mhpSong(),on=bgmIsPlaying(),i=BGM_LIST.findIndex(x=>x[0]===f);
  return `<div class="mh-player${on?' is-on':''}" role="group" aria-label="홈피 뮤직플레이어">
    <button type="button" class="mhp-b mhp-play" data-mhp="play" aria-label="${on?'일시정지':'재생'}" aria-pressed="${on}">${on?'❚❚':'▶'}</button>
    <button type="button" class="mhp-b" data-mhp="prev" aria-label="이전 곡">◀◀</button>
    <button type="button" class="mhp-b" data-mhp="next" aria-label="다음 곡">▶▶</button>
    <span class="mhp-t"><span class="mhp-tx">♪ ${i>=0?i+1+'. ':''}${esc(bgmTitle(f))}${BGM.missing.has(f)?' (파일 없음)':''}</span></span>
    <input type="range" class="mhp-vol" min="0" max="100" value="${Math.round(BGM.vol*100)}" aria-label="볼륨"></div>`}
function mhpPaint(){const el=document.querySelector('#mhProf .mh-player');if(!el)return;const f=mhpSong(),on=bgmIsPlaying(),i=BGM_LIST.findIndex(x=>x[0]===f);
  el.classList.toggle('is-on',on);const p=el.querySelector('.mhp-play');p.textContent=on?'❚❚':'▶';p.setAttribute('aria-label',on?'일시정지':'재생');p.setAttribute('aria-pressed',on);
  const t=el.querySelector('.mhp-tx'),tx=`♪ ${i>=0?i+1+'. ':''}${bgmTitle(f)}${BGM.missing.has(f)?' (파일 없음)':''}`;if(t.textContent!==tx)t.textContent=tx;
  const v=el.querySelector('.mhp-vol');if(document.activeElement!==v)v.value=Math.round(BGM.vol*100);
  const box=el.querySelector('.mhp-t');box.classList.toggle('is-run',on&&t.scrollWidth>box.clientWidth+2)}
const _bgmUIMhp=bgmUI;bgmUI=function(){_bgmUIMhp.apply(this,arguments);mhpPaint()};
const _rpMhp=renderProfile;renderProfile=function(){_rpMhp.apply(this,arguments);if(!document.querySelector('#mhProf .mh-player')){const n=document.querySelector('#mhProf .mh-name');n&&n.insertAdjacentHTML('afterend',mhpHTML())}mhpPaint()};
// 앱을 켜고 처음 누른 곳이 ▶면, 그 터치로 BGM이 먼저 켜져요. 누르기 직전 상태를 기억해 두고 그걸로 판단해요
let mhpWas=null;addEventListener('pointerdown',e=>{mhpWas=e.target.closest&&e.target.closest('#mhProf [data-mhp]')?bgmIsPlaying():null},true);
document.addEventListener('click',e=>{const b=e.target.closest('#mhProf [data-mhp]');if(!b)return;e.stopPropagation();BGM.started=true;ac();const a=b.dataset.mhp;const was=mhpWas==null?bgmIsPlaying():mhpWas;mhpWas=null;
  if(a==='play'){if(was){BGM.muted=true;bgmStop();playSfx('tap')}
    else{const r=typeof rbRoomSong==='function'?rbRoomSong():'';if(r&&typeof rbStart==='function')rbStart(r,true);else{BGM.muted=false;BGM.cur='';bgmPlay(BGM.sel)}playSfx('select')}bgmSave()}
  else if(a==='prev')bgmStep(-1);else if(a==='next')bgmStep(1);
  fxPop(b);bgmUI();setTimeout(mhpPaint,450)},true);
document.addEventListener('input',e=>{const v=e.target.closest('#mhProf .mhp-vol');if(!v)return;BGM.vol=(+v.value)/100;if(BGM.a)BGM.a.volume=BGM.vol;bgmSave();const c=$('#cypVol');if(c)c.value=v.value});
renderProfile();
