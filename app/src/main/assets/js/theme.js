/* 냉털 셰프 — 화면 색 테마 고르기 (20종)
   실제 색은 css/ui.css 맨 위 프리셋에만 있어요. 여기서는 data-theme 값만 바꾸고 기억해요. */
const THEMES=[['preset-01','레몬 민트'],['preset-02','버터 코랄'],['preset-03','라임 스카이'],['preset-04','피치 코발트'],['preset-05','피스타치오 오렌지'],
  ['preset-06','라벤더 라임'],['preset-07','스카이 체리'],['preset-08','샌드 바이올렛'],['preset-09','민트 핑크'],['preset-10','멜론 골드'],
  ['white-01','화이트 & 민트'],['white-02','화이트 & 코발트 블루'],['white-03','화이트 & 토마토 코랄'],['white-04','화이트 & 라임 옐로우'],['white-05','화이트 & 일렉트릭 바이올렛'],
  ['white-06','화이트 & 체리 레드'],['white-07','화이트 & 스카이 시안'],['white-08','화이트 & 핫 핑크'],['white-09','화이트 & 포레스트 그린'],['white-10','화이트 & 탠저린 오렌지']];
const curTheme=()=>document.documentElement.dataset.theme||'preset-01';
function setTheme(t){if(!THEMES.some(x=>x[0]===t))t='preset-01';document.documentElement.dataset.theme=t;try{localStorage.setItem('fridge-chef-theme',t)}catch(e){}themeUI()}
function themeUI(){const t=curTheme();const sel=$('#themeSel');if(sel)sel.value=t;document.querySelectorAll('.theme-sw [data-theme-set]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.themeSet===t))}
(function(){const side=document.querySelector('.side');if(!side)return;const d=document.createElement('details');d.className='mine theme-pick';
  // 견본 칸: 버튼마다 자기 data-theme가 있어서 그 테마의 색으로 칠해져요 (ui.css)
  const sw=THEMES.map(([k,n])=>`<button type="button" data-theme-set="${k}" aria-label="${n}" title="${n}" data-theme="${k}"></button>`).join('');
  d.innerHTML=`<summary>화면 색 테마</summary><label class="bgm-pick t-caption">테마<select id="themeSel" class="input input--sm">${THEMES.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label><div class="theme-sw">${sw}</div>`;
  side.appendChild(d);
  $('#themeSel').addEventListener('change',e=>{setTheme(e.target.value);playSfx&&playSfx('select');toast('화면 색을 바꿨어요')});
  d.querySelector('.theme-sw').addEventListener('click',e=>{const b=e.target.closest('[data-theme-set]');if(!b)return;setTheme(b.dataset.themeSet);toast('화면 색을 바꿨어요')});
  themeUI()})();
