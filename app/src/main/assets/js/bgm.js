/* 냉털 셰프 — 배경음악(BGM) 매니저 + 레트로 효과음(SFX)
   · 음악 파일: assets/music/ 에 원래 이름 그대로 두고 encodeURI 로 불러와요.
   · 브라우저/웹뷰 자동재생 제한 → 첫 터치·키 입력 때 재생 시작.
   · 오른쪽 위 버튼 2개: ♪ 배경음악 / 🔈 효과음 각각 켜고 끄기(기억함).
   · 같은 곡이면 탭을 옮겨도 이어서, 다른 곡이면 0.6초 페이드로 교체.
   · 처음 실행 때는 오프닝 곡(1-01. Opening Theme)을 한 번 듣고 냉장고 곡으로 넘어가요.
   · 효과음은 파일 없이 Web Audio 로 만든 8비트 신스: playSfx('tap'|'select'|'success'|'copy'|'error'|'reject'|'fortune') */
const MUSIC_DIR='music/';
const BGM_FILES={
  home:'02. Home Menu.mp3',
  h0000:'1-02. 1200 AM (Sunny).mp3',
  h0100:'1-03. 100 AM (Sunny).mp3',
  h0700:'2-32. 700 AM (Snowy).mp3',
  h2300:'2-24. 1100 PM (Rainy).mp3',
  charSetup:'01. Initial Setup.mp3',
  charShop:'03. Theme Shop.mp3',
  partyWelcome:'03. Welcome to the New World!.mp3',
  partyRun:'02. Running Through the New World.mp3',
  recipe:'01. Ready to Go!.mp3',
  luck:"01. 'Puzzles ~ Professor Layton's Theme' ~from PRESS START 2008~.mp3",
  intro:'1-01. Opening Theme.mp3'
};
const bgmUrl=k=>MUSIC_DIR+encodeURI(BGM_FILES[k]).replace(/'/g,'%27').replace(/!/g,'%21');
const BGM={muted:false,sfx:true,started:false,cur:'',a:null,b:null,missing:new Set(),vol:.45,
  pick:{fridge:'home',char:'charSetup',party:'partyWelcome'},introDone:false,want:''};
try{const v=JSON.parse(localStorage.getItem('fridge-chef-bgm')||'{}');if(typeof v.muted==='boolean')BGM.muted=v.muted;if(typeof v.sfx==='boolean')BGM.sfx=v.sfx;
  if(v.pick)Object.assign(BGM.pick,v.pick);if(v.homeMode)BGM.pick.fridge=v.homeMode;BGM.introDone=!!v.introDone}catch(e){}
const bgmSave=()=>{try{localStorage.setItem('fridge-chef-bgm',JSON.stringify({muted:BGM.muted,sfx:BGM.sfx,pick:BGM.pick,introDone:BGM.introDone}))}catch(e){}};
function homeTrack(){const m=BGM.pick.fridge;if(m!=='auto')return m;const h=new Date().getHours();return h===0?'h0000':h<5?'h0100':h<11?'h0700':h>=22?'h2300':'home'}
function trackFor(tab){return {fridge:homeTrack(),char:BGM.pick.char,party:BGM.pick.party,recipe:'recipe',luck:'luck'}[tab]||'home'}
let bgmWarned=false;
function mkAudio(){const a=new Audio();a.preload='none';a.volume=0;a.setAttribute('playsinline','');
  a.addEventListener('error',()=>{const k=a.dataset.k;if(!k||a!==BGM.a)return;BGM.missing.add(k);BGM.cur='';
    // 오프닝이 없으면 화면 곡으로, 화면 곡이 없으면 기본 곡으로
    if(k==='intro'){BGM.introDone=true;bgmSave();bgmPlay(trackFor(TAB))}else if(k!=='home'&&!BGM.missing.has('home'))bgmPlay('home');
    else if(!bgmWarned){bgmWarned=true;toast('배경음악 파일이 없어요. GitHub의 app/src/main/assets/music 폴더에 mp3를 올려 주세요')}
    bgmUI()});return a}
function fade(a,to,ms,done){if(!a){done&&done();return}const from=a.volume,t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k<1)requestAnimationFrame(step);else done&&done()};requestAnimationFrame(step)}
function bgmPlay(key,once){if(!key)return;BGM.want=key;if(BGM.muted||!BGM.started||BGM.missing.has(key))return;
  if(BGM.cur===key&&BGM.a&&!BGM.a.paused)return;
  const old=BGM.a;const nw=BGM.b&&BGM.b!==old?BGM.b:mkAudio();nw.dataset.k=key;nw.loop=!once;nw.onended=once?()=>{BGM.introDone=true;bgmSave();BGM.cur='';bgmPlay(trackFor(TAB))}:null;
  nw.src=bgmUrl(key);nw.volume=0;const p=nw.play();if(p&&p.catch)p.catch(err=>{if(err&&err.name==='NotAllowedError'){BGM.started=false;BGM.cur=''}});BGM.b=old;BGM.a=nw;BGM.cur=key;
  fade(nw,BGM.vol,600);if(old)fade(old,0,600,()=>{old.pause()})}
function bgmStop(){[BGM.a,BGM.b].forEach(a=>a&&fade(a,0,400,()=>a.pause()));BGM.cur=''}
function bgmUI(){const b=$('#bgmBtn'),s=$('#sfxBtn');if(!b)return;const on=!BGM.muted;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'배경음악 끄기':'배경음악 켜기');
  b.innerHTML=pxi(on?'noteOn':'noteOff');const miss=BGM.want&&BGM.missing.has(BGM.want);b.classList.toggle('is-missing',miss);b.title=miss?'음악 파일이 없어요 (assets/music 폴더)':b.getAttribute('aria-label');
  if(s){s.setAttribute('aria-pressed',BGM.sfx);s.setAttribute('aria-label',BGM.sfx?'효과음 끄기':'효과음 켜기');s.title=s.getAttribute('aria-label');s.innerHTML=pxi(BGM.sfx?'sfxOn':'sfxOff')}
  ['fridge','char','party'].forEach(k=>{const el=$('#bgmPick-'+k);if(el)el.value=BGM.pick[k]})}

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

$('#bgmBtn').addEventListener('click',e=>{e.stopPropagation();BGM.muted=!BGM.muted;BGM.started=true;bgmSave();if(BGM.muted)bgmStop();else bgmPlay(trackFor(TAB));bgmUI();fxPop($('#bgmBtn'));playSfx('tap');toast(BGM.muted?'배경음악을 껐어요':'배경음악을 켰어요')});
$('#sfxBtn').addEventListener('click',e=>{e.stopPropagation();BGM.sfx=!BGM.sfx;bgmSave();bgmUI();fxPop($('#sfxBtn'));playSfx('tap');toast(BGM.sfx?'효과음을 켰어요':'효과음을 껐어요')});
// 첫 사용자 동작에서 시작 (처음 실행이면 오프닝 → 냉장고 곡)
['pointerup','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,e=>{if(BGM.started)return;if(e.target.closest&&e.target.closest('#bgmBtn,#sfxBtn'))return;BGM.started=true;ac();
  if(!BGM.introDone&&TAB==='fridge')bgmPlay('intro',true);else bgmPlay(trackFor(TAB));bgmUI()},{passive:true}));
// 화면별 곡 고르기 (냉장고 화면 아래 '음악 설정')
(function(){const side=document.querySelector('.side');if(!side)return;const d=document.createElement('details');d.className='mine bgm-set';
  const sel=(k,label,opts)=>`<label class="bgm-pick t-caption">${label}<select id="bgmPick-${k}" class="input input--sm">${opts.map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>`;
  d.innerHTML=`<summary>음악 설정</summary>
    ${sel('fridge','냉장고 채우기',[['home','Home Menu (기본)'],['auto','시간대 자동'],['h0000','12:00 AM · Sunny'],['h0100','1:00 AM · Sunny'],['h0700','7:00 AM · Snowy'],['h2300','11:00 PM · Rainy']])}
    ${sel('char','캐릭터 만들기',[['charSetup','Initial Setup'],['charShop','Theme Shop']])}
    ${sel('party','파티 커뮤니티',[['partyWelcome','Welcome to the New World!'],['partyRun','Running Through the New World']])}
    <button type="button" class="btn" id="bgmIntro">오프닝 곡 다시 듣기</button>`;
  side.appendChild(d);
  d.addEventListener('change',e=>{const m=e.target.id.match(/^bgmPick-(\w+)$/);if(!m)return;BGM.pick[m[1]]=e.target.value;bgmSave();BGM.started=true;if(TAB===m[1])bgmPlay(trackFor(TAB));playSfx('select');toast('음악을 바꿨어요')});
  $('#bgmIntro').onclick=()=>{BGM.started=true;BGM.muted=false;bgmSave();BGM.cur='';bgmPlay('intro',true);bgmUI()}})();
