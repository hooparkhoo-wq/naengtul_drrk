/* 냉털 셰프 — 배경음악(BGM) 플레이어 + 레트로 효과음(SFX)
   · 곡은 하나만 골라요. 고른 곡이 모든 탭·패널에서 끊기지 않고 이어서 나와요(반복).
   · 오른쪽 위 ♪ 버튼 → 싸이월드 BGM 플레이어(제목 흐름 · ▶/❚❚ · ■ · ◀◀ · ▶▶ · 볼륨 · LIST 곡 목록)
   · 음악 파일: assets/music/ 에 원래 이름 그대로 (encodeURI 로 불러와요)
   · 자동재생 제한 때문에 첫 터치(손을 뗄 때)·클릭·키 입력 때 재생을 시작해요.
   · 효과음은 파일 없이 Web Audio 8비트 신스: playSfx('tap'|'select'|'success'|'copy'|'error'|'reject'|'alarm'|'fortune') */
const MUSIC_DIR='music/';
// 기본 목록(폴더 목록을 못 읽을 때만 사용). 평소에는 music 폴더 안 파일을 그대로 읽어 와요.
const BGM_DEFAULT=['02. Home Menu.mp3','1-01. Opening Theme.mp3','1-02. 1200 AM (Sunny).mp3','1-03. 100 AM (Sunny).mp3','2-32. 700 AM (Snowy).mp3','2-24. 1100 PM (Rainy).mp3',
  '01. Initial Setup.mp3','03. Theme Shop.mp3','03. Welcome to the New World!.mp3','02. Running Through the New World.mp3','01. Ready to Go!.mp3',"01. 'Puzzles ~ Professor Layton's Theme' ~from PRESS START 2008~.mp3"];
// 예전 버전에서 저장한 곡 이름 → 파일 이름
const BGM_LEGACY={home:'02. Home Menu.mp3',intro:'1-01. Opening Theme.mp3',h0000:'1-02. 1200 AM (Sunny).mp3',h0100:'1-03. 100 AM (Sunny).mp3',h0700:'2-32. 700 AM (Snowy).mp3',h2300:'2-24. 1100 PM (Rainy).mp3',
  charSetup:'01. Initial Setup.mp3',charShop:'03. Theme Shop.mp3',partyWelcome:'03. Welcome to the New World!.mp3',partyRun:'02. Running Through the New World.mp3',recipe:'01. Ready to Go!.mp3',luck:"01. 'Puzzles ~ Professor Layton's Theme' ~from PRESS START 2008~.mp3"};
const AUDIO_EXT=/\.(mp3|m4a|aac|ogg|oga|wav)$/i;
// 파일 이름 → 보기 좋은 제목: 확장자·앞 번호(01. / 1-02.) 떼고, 1200 AM → 12:00 AM
function cleanTitle(f){let t=f.replace(AUDIO_EXT,'').replace(/^\s*\d+(-\d+)?\s*[.)_-]\s*/,'').trim();
  t=t.replace(/^'(.*)'\s*~.*$/,'$1').replace(/^(\d{1,2})(\d{2}) (AM|PM)/,'$1:$2 $3');return t||f}
let BGM_LIST=[],BGM_FILES={};
function setTracks(files){const seen=new Set();const L=[];for(const f of files){const n=String(f).split('/').pop();if(!AUDIO_EXT.test(n)||seen.has(n))continue;seen.add(n);L.push(n)}
  L.sort((a,b)=>a.localeCompare(b,'ko',{numeric:true}));if(!L.length)return false;
  BGM_LIST=L.map(f=>[f,cleanTitle(f),f]);BGM_FILES=Object.fromEntries(L.map(f=>[f,f]));return true}
setTracks(BGM_DEFAULT);
const bgmTitle=k=>(BGM_LIST.find(x=>x[0]===k)||[,'—'])[1];
const bgmUrl=k=>MUSIC_DIR+encodeURI(k).replace(/'/g,'%27').replace(/!/g,'%21').replace(/#/g,'%23').replace(/\?/g,'%3F');
const BGM={muted:false,sfx:true,started:false,cur:'',a:null,b:null,missing:new Set(),vol:.45,sel:'02. Home Menu.mp3',want:'',open:false,list:false};
try{const v=JSON.parse(localStorage.getItem('fridge-chef-bgm')||'{}');if(typeof v.muted==='boolean')BGM.muted=v.muted;if(typeof v.sfx==='boolean')BGM.sfx=v.sfx;
  if(v.sel)BGM.sel=BGM_LEGACY[v.sel]||v.sel;if(typeof v.vol==='number')BGM.vol=Math.max(0,Math.min(1,v.vol))}catch(e){}
const bgmSave=()=>{try{localStorage.setItem('fridge-chef-bgm',JSON.stringify({muted:BGM.muted,sfx:BGM.sfx,sel:BGM.sel,vol:BGM.vol}))}catch(e){}};
// 예전 코드(nav.js)가 탭마다 부르는 함수 — 이제는 어느 탭이든 고른 곡 하나
function trackFor(){return BGM.sel}
let bgmWarned=false;
function mkAudio(){const a=new Audio();a.preload='none';a.volume=0;a.loop=true;a.setAttribute('playsinline','');
  a.addEventListener('error',()=>{const k=a.dataset.k;if(!k||a!==BGM.a)return;BGM.missing.add(k);BGM.cur='';
    if(!bgmWarned){bgmWarned=true;toast(BGM.missing.size>=BGM_LIST.length||k===BGM.sel?'이 곡 파일이 없어요. GitHub의 app/src/main/assets/music 폴더를 확인해 주세요':'곡 파일을 찾지 못했어요')}
    bgmUI()});
  ['playing','pause'].forEach(ev=>a.addEventListener(ev,()=>{if(a===BGM.a)bgmUI()}));return a}
function fade(a,to,ms,done){if(!a){done&&done();return}const from=a.volume,t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k<1)requestAnimationFrame(step);else done&&done()};requestAnimationFrame(step)}
function bgmPlay(key){key=key||BGM.sel;BGM.want=key;if(BGM.muted||!BGM.started||BGM.missing.has(key))return bgmUI();
  if(BGM.cur===key&&BGM.a&&!BGM.a.paused)return;
  const old=BGM.a;const nw=BGM.b&&BGM.b!==old?BGM.b:mkAudio();nw.dataset.k=key;nw.loop=true;
  nw.src=bgmUrl(key);nw.volume=0;const p=nw.play();if(p&&p.catch)p.catch(err=>{if(err&&err.name==='NotAllowedError'){BGM.started=false;BGM.cur='';bgmUI()}});BGM.b=old;BGM.a=nw;BGM.cur=key;
  fade(nw,BGM.vol,600);if(old&&old!==nw)fade(old,0,600,()=>{old.pause()});bgmUI()}
function bgmStop(){[BGM.a,BGM.b].forEach(a=>a&&fade(a,0,400,()=>{a.pause();bgmUI()}));BGM.cur=''}
function bgmPick(k){if(!BGM_FILES[k])return;BGM.sel=k;BGM.muted=false;BGM.started=true;BGM.missing.delete(k);bgmSave();BGM.cur='';bgmPlay(k);playSfx('select')}
const bgmStep=d=>{const i=BGM_LIST.findIndex(x=>x[0]===BGM.sel);bgmPick(BGM_LIST[(i+d+BGM_LIST.length)%BGM_LIST.length][0])};
const bgmIsPlaying=()=>!!(BGM.a&&!BGM.a.paused&&!BGM.muted&&BGM.cur);

/* ── 싸이월드 BGM 플레이어 ── */
(function(){const p=document.createElement('section');p.id='bgmPlayer';p.className='cy-player';p.hidden=true;p.setAttribute('aria-label','배경음악 플레이어');
  p.innerHTML=`<div class="cyp-top"><span class="cyp-lbl">BGM</span><div class="cyp-title" id="cypTitleBox"><span id="cypTitle"></span></div></div>
    <div class="cyp-ctl">
      <button type="button" data-bgm="play" id="cypPlay" aria-label="재생"></button>
      <button type="button" data-bgm="stop" aria-label="정지">■</button>
      <button type="button" data-bgm="prev" aria-label="이전 곡">◀◀</button>
      <button type="button" data-bgm="next" aria-label="다음 곡">▶▶</button>
      <input type="range" id="cypVol" min="0" max="100" aria-label="볼륨">
      <button type="button" data-bgm="list" id="cypListBtn" class="cyp-listbtn" aria-pressed="false">LIST</button>
    </div>
    <ol class="cyp-list" id="cypList" hidden></ol>
    <p class="cyp-foot"><span><b id="cypCount"></b> · 모든 화면에서 재생</span><button type="button" data-bgm="close">닫기</button></p>`;
  document.body.appendChild(p);
  p.addEventListener('click',e=>{e.stopPropagation();const k=e.target.closest('[data-bgmk]');if(k){bgmPick(BGM_LIST[+k.dataset.bgmk][0]);return}
    const b=e.target.closest('[data-bgm]');if(!b)return;const a=b.dataset.bgm;BGM.started=true;ac();
    if(a==='play'){if(bgmIsPlaying()){BGM.muted=true;bgmStop()}else{BGM.muted=false;BGM.cur='';bgmPlay(BGM.sel)}bgmSave();playSfx('tap')}
    else if(a==='stop'){BGM.muted=true;bgmSave();bgmStop();if(BGM.a)BGM.a.currentTime=0;playSfx('reject')}
    else if(a==='prev')bgmStep(-1);else if(a==='next')bgmStep(1);
    else if(a==='list'){BGM.list=!BGM.list;playSfx('tap')}
    else if(a==='close'){bgmOpen(false);return}
    fxPop(b);bgmUI()});
  $('#cypVol').addEventListener('input',e=>{BGM.vol=(+e.target.value)/100;if(BGM.a)BGM.a.volume=BGM.vol;bgmSave()});})();
function bgmOpen(on){BGM.open=on;const p=$('#bgmPlayer');p.hidden=!on;$('#bgmBtn').setAttribute('aria-expanded',on);if(on){fxPop(p);const cur=$('#cypList [aria-current=true]');cur&&cur.scrollIntoView({block:'nearest'})}bgmUI()}
document.addEventListener('click',e=>{if(BGM.open&&!e.target.closest('#bgmPlayer,#bgmBtn'))bgmOpen(false)});

function bgmUI(){const b=$('#bgmBtn'),s=$('#sfxBtn');if(!b)return;const on=bgmIsPlaying();b.setAttribute('aria-pressed',on);b.setAttribute('aria-label','배경음악 플레이어 열기');
  b.innerHTML=pxi(on||!BGM.muted?'noteOn':'noteOff');const miss=BGM.missing.has(BGM.sel);b.classList.toggle('is-missing',miss);b.title=miss?'음악 파일이 없어요 (assets/music 폴더)':'배경음악: '+bgmTitle(BGM.sel);
  if(s){s.setAttribute('aria-pressed',BGM.sfx);s.setAttribute('aria-label',BGM.sfx?'효과음 끄기':'효과음 켜기');s.title=s.getAttribute('aria-label');s.innerHTML=pxi(BGM.sfx?'sfxOn':'sfxOff')}
  const t=$('#cypTitle');if(!t)return;const idx=BGM_LIST.findIndex(x=>x[0]===BGM.sel);
  t.textContent=`${idx+1}. ${bgmTitle(BGM.sel)}${miss?'  (파일 없음)':''}`;$('#cypTitleBox').classList.toggle('is-run',on);
  const pl=$('#cypPlay');pl.textContent=on?'❚❚':'▶';pl.setAttribute('aria-label',on?'일시정지':'재생');pl.setAttribute('aria-pressed',on);
  $('#cypVol').value=Math.round(BGM.vol*100);$('#cypList').hidden=!BGM.list;$('#cypListBtn').setAttribute('aria-pressed',BGM.list);
  const ol=$('#cypList');const sig=BGM_LIST.map(x=>x[0]).join('|');if(ol.dataset.sig!==sig){ol.dataset.sig=sig;ol.innerHTML=BGM_LIST.map(([k,t],i)=>`<li><button type="button" data-bgmk="${i}" title="${esc(k)}"><span class="cyp-no">${i+1}.</span>${esc(t)}</button></li>`).join('')}
  ol.querySelectorAll('[data-bgmk]').forEach(x=>{const k=BGM_LIST[+x.dataset.bgmk][0];x.setAttribute('aria-current',k===BGM.sel?'true':'false');x.classList.toggle('is-miss',BGM.missing.has(k))});
  const c=$('#cypCount');if(c)c.textContent=`${BGM_LIST.length}곡`}

// ── 효과음: Web Audio 8비트 신스 ──
let AC=null;
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state==='suspended')AC.resume();return AC}
function tone(f,t0,dur,type,vol,slide){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,c.currentTime+t0);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,c.currentTime+t0+dur);g.gain.setValueAtTime(0,c.currentTime+t0);g.gain.linearRampToValueAtTime(vol||.08,c.currentTime+t0+.008);
  g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+t0+dur);o.connect(g).connect(c.destination);o.start(c.currentTime+t0);o.stop(c.currentTime+t0+dur+.02)}
const SFX={
  tap:()=>tone(880,0,.05,'square',.05),
  select:()=>{tone(660,0,.04,'square',.05);tone(990,.04,.05,'square',.05)},
  success:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,i*.07,.09,'square',.06))},
  copy:()=>{tone(784,0,.06,'square',.06);tone(1175,.06,.1,'square',.06)},
  error:()=>{tone(196,0,.12,'sawtooth',.07);tone(147,.1,.16,'sawtooth',.07)},
  reject:()=>tone(330,0,.12,'square',.06,165),
  alarm:()=>{[784,988,1175,1568].forEach((f,i)=>tone(f,i*.09,.1,'square',.07));[1568,1175,1568].forEach((f,i)=>tone(f,.42+i*.11,.1,'square',.06))},
  fortune:()=>{for(let i=0;i<8;i++)tone(400+i*90,i*.07,.06,'triangle',.06);tone(1568,.62,.25,'square',.06);tone(2093,.72,.3,'square',.05)}
};
function playSfx(k){if(!BGM.sfx||!SFX[k])return;try{SFX[k]()}catch(e){}}

$('#bgmBtn').addEventListener('click',e=>{e.stopPropagation();BGM.started=true;ac();bgmOpen(!BGM.open);fxPop($('#bgmBtn'));playSfx('tap');
  if(!BGM.muted&&!bgmIsPlaying())bgmPlay(BGM.sel)});
$('#sfxBtn').addEventListener('click',e=>{e.stopPropagation();BGM.sfx=!BGM.sfx;bgmSave();bgmUI();fxPop($('#sfxBtn'));playSfx('tap');toast(BGM.sfx?'효과음을 켰어요':'효과음을 껐어요')});
// 첫 사용자 동작에서 고른 곡 재생 시작
['pointerup','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(BGM.started)return;if(e.target.closest&&e.target.closest('#bgmBtn,#sfxBtn,#bgmPlayer'))return;BGM.started=true;ac();bgmPlay(BGM.sel)},{passive:true}));
bgmUI();

/* ── music 폴더 곡 목록 읽기 ──
   ① music/list.json : GitHub Actions가 웹·APK를 만들 때 폴더 안 파일 이름으로 자동 생성
   ② (웹 주소가 ○○.github.io 일 때) GitHub에 폴더 안 파일 목록을 직접 물어봄 — 하루 동안 기억
   ③ 둘 다 안 되면 기본 목록 */
async function bgmLoadList(){let files=null;
  try{const r=await fetch(MUSIC_DIR+'list.json',{cache:'no-store'});if(r.ok){const j=await r.json();files=Array.isArray(j)?j:(j&&j.files)}}catch(e){}
  if(!files&&/\.github\.io$/i.test(location.hostname)){const owner=location.hostname.split('.')[0];const repo=location.pathname.split('/').filter(Boolean)[0]||(owner+'.github.io');
    const ck='fridge-chef-musiclist:'+owner+'/'+repo;
    try{const c=JSON.parse(localStorage.getItem(ck)||'null');if(c&&Date.now()-c.t<864e5&&Array.isArray(c.f))files=c.f}catch(e){}
    if(!files)try{const api=`https://api.github.com/repos/${owner}/${repo}`;
      let r=await fetch(api+'/contents/app/src/main/assets/music');
      if(r.ok){const j=await r.json();if(Array.isArray(j))files=j.filter(x=>x.type==='file').map(x=>x.name)}
      else{r=await fetch(api+'/git/trees/main?recursive=1');if(r.ok){const j=await r.json();files=(j.tree||[]).filter(x=>x.type==='blob'&&/\/assets\/music\/[^/]+$/.test(x.path)).map(x=>x.path.split('/').pop())}}
      if(files)try{localStorage.setItem(ck,JSON.stringify({t:Date.now(),f:files}))}catch(e){}}catch(e){}}
  if(files&&setTracks(files)){if(!BGM_FILES[BGM.sel]){BGM.sel=BGM_FILES['02. Home Menu.mp3']?'02. Home Menu.mp3':BGM_LIST[0][0];bgmSave()}bgmUI()}}
bgmLoadList();
