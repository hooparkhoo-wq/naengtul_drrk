/* ── 내 홈피 BGM: 주인이 고른 노래가, 놀러 온 사람에게 나와요 ──
   주인: 파티 → 설정의 「내 홈피 BGM」에서 music 폴더의 곡 중 하나를 골라요(저장 'fridge-chef-roombgm' → 공개 방 문서 bgm 필드)
   방문자: 그 방에 들어가면 그 곡으로 바뀌고, 내 방으로 돌아오면 원래 듣던 음악으로 돌아가요. 음악을 꺼 둔 사람은 「▶ 듣기」를 눌러야 나와요. */
const rbMine=()=>{const f=ls('fridge-chef-roombgm')||'';return BGM_FILES[f]?f:''};
const rbOk=f=>typeof f==='string'&&!!BGM_FILES[f];
const RB={cur:'',prev:false,forced:false};
function rbRoomSong(){return VISIT&&VROOM&&rbOk(VROOM.bgm)?VROOM.bgm:''}
function rbStart(f,force){if(!RB.cur)RB.prev=bgmIsPlaying();RB.cur=f;if(BGM.muted&&!force){rbFoot();return}
  if(BGM.muted){BGM.muted=false;RB.forced=true}BGM.started=true;BGM.cur='';bgmPlay(f);rbFoot()}
function rbEnd(){const was=RB.cur;RB.cur='';if(!was)return;if(RB.forced){RB.forced=false;BGM.muted=true;bgmStop()}else if(RB.prev&&!BGM.muted){BGM.cur='';bgmPlay(BGM.sel)}else bgmStop();bgmUI()}
function rbSync(){const want=rbRoomSong();if(want===RB.cur){rbFoot();return}
  if(want){rbStart(want,false);if(!BGM.muted)toast(`🎵 이 홈피 BGM · ${bgmTitle(want)}`)}else rbEnd();rbFoot()}
// 미니룸 제목 줄에 지금 홈피 BGM 표시
function rbFoot(){const h=$('#townRows .mh-rt');if(!h)return;let el=h.querySelector('.mr-bgm');const f=VISIT?rbRoomSong():rbMine();
  if(!f){el&&el.remove();return}if(!el){h.insertAdjacentHTML('beforeend','<button type="button" class="mr-bgm" id="rbNow"></button>');el=h.querySelector('.mr-bgm')}
  const playing=VISIT?(RB.cur===f&&bgmIsPlaying()):false;el.innerHTML=`🎵 ${esc(bgmTitle(f))}${VISIT?`<b>${playing?' · 끄기':' · ▶ 듣기'}</b>`:''}`;el.setAttribute('aria-label',VISIT?(playing?'홈피 BGM 끄기':'홈피 BGM 듣기'):'내 홈피 BGM (설정에서 바꾸기)')}
document.addEventListener('click',e=>{const b=e.target.closest('#rbNow');if(!b)return;e.stopPropagation();fxPop(b);
  if(!VISIT){playSfx('select');setSub('set');setTimeout(()=>{const s=$('#rbSel');s&&s.scrollIntoView({block:'center'})},80);return}
  const f=rbRoomSong();if(!f)return;if(RB.cur===f&&bgmIsPlaying()){bgmStop();playSfx('tap')}else{rbStart(f,true);playSfx('select')}setTimeout(rbFoot,450)},true);
const _rtRb=renderTown;renderTown=function(){_rtRb.apply(this,arguments);rbSync()};
// 파티 → 설정: 내 홈피 BGM 고르기
$('#pSet').insertAdjacentHTML('afterbegin',`<section class="rb-set" aria-labelledby="rbT"><h3 class="t-title" id="rbT">내 홈피 BGM</h3>
  <p class="t-caption">내 홈피에 놀러 온 사람에게 이 노래가 나와요. music 폴더에 곡을 넣으면 목록에 같이 생겨요.</p>
  <div class="rb-row"><select id="rbSel" class="input input--sm" aria-label="내 홈피 BGM"></select><button type="button" class="chip" id="rbTry">미리듣기</button></div></section>`);
function rbFill(){const s=$('#rbSel');if(!s)return;const cur=rbMine();s.innerHTML='<option value="">없음 (놀러 온 사람 음악 그대로)</option>'+BGM_LIST.map(([f,t])=>`<option value="${esc(f)}">${esc(t)}</option>`).join('');s.value=cur}
$('#rbSel').addEventListener('change',e=>{const f=e.target.value;ls('fridge-chef-roombgm',f||null);playSfx('select');fxPop(e.target);
  toast(f?`내 홈피 BGM을 「${bgmTitle(f)}」로 정했어요`:'내 홈피 BGM을 껐어요');pubSig='';publishMyRoom();rbFoot()});
$('#rbTry').addEventListener('click',e=>{const f=$('#rbSel').value;if(!f){toast('먼저 곡을 골라 주세요');return}fxPop(e.currentTarget);if(BGM.muted)BGM.muted=false;BGM.started=true;BGM.cur='';bgmPlay(f);bgmSave();toast(`🎵 미리듣기 · ${bgmTitle(f)}`)});
const _ssRb=setSub;setSub=function(k){_ssRb.apply(this,arguments);if(k==='set')rbFill()};
rbFill();setTimeout(rbFill,2500);rbFoot();
/* v250: 내 홈피 BGM을 정하면 프로필 뮤직플레이어 · 오른쪽 위 ♪ 플레이어도 그 노래부터 나와요 (앱을 켤 때도 그 노래부터) */
function rbUseAsMine(f,play){try{if(!f||!BGM_FILES[f]||VISIT)return;BGM.sel=f;if(play&&bgmIsPlaying()){BGM.cur='';bgmPlay(f)}bgmSave();bgmUI()}catch(e){}}
$('#rbSel').addEventListener('change',e=>{const f=e.target.value;if(f)rbUseAsMine(f,true)});
try{const f0=rbMine();if(f0&&!VISIT&&!bgmIsPlaying()){BGM.sel=f0;bgmUI()}}catch(e){}
/* v251: 두 목록을 하나로 — 플레이어(오른쪽 위 ♪ · 프로필)에서 곡을 고르거나 ◀◀ ▶▶ 로 바꾸면 「내 홈피 BGM」도 그 곡으로 (내 방에서만, 놀러 간 방에서는 안 바뀌어요) */
let RB_PUBT=0;
{const _bpk=bgmPick;bgmPick=function(k){const r=_bpk.apply(this,arguments);try{if(!VISIT&&BGM_FILES[k]&&rbMine()!==k){ls('fridge-chef-roombgm',k);const s=$('#rbSel');if(s)s.value=k;rbFoot();clearTimeout(RB_PUBT);RB_PUBT=setTimeout(()=>{try{pubSig='';publishMyRoom()}catch(e){}},2500)}}catch(e){}return r}}
