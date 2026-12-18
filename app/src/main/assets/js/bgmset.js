/* ── v254 음악 정리 ──
   ① 오른쪽 위 연두색 ♪ 버튼 = 배경음악 켜기 / 끄기만 해요 (플레이어 창은 안 열려요)
   ② 그 플레이어(곡 목록 · 재생 · 이전/다음 · 볼륨)는 미니홈피 설정 → 「내 홈피 BGM」 칸에 들어가요.
      목록에서 곡을 고르면 배경음악도, 내 홈피 BGM도 그 곡이 돼요 (v251 동기화 그대로) */
(function(){const old=$('#bgmBtn');if(!old)return;const b=old.cloneNode(true);old.replaceWith(b);
  b.addEventListener('click',e=>{e.stopPropagation();BGM.started=true;ac();const on=bgmIsPlaying();
    if(on){BGM.muted=true;bgmStop()}else{BGM.muted=false;BGM.cur='';bgmPlay(BGM.sel)}bgmSave();bgmUI();fxPop(b);playSfx('tap');toast(on?'배경음악을 껐어요':'배경음악을 켰어요')})})();
bgmOpen=function(){BGM.open=false;const p=$('#bgmPlayer');if(p)p.hidden=false;try{bgmUI()}catch(e){}};
{const _bui=bgmUI;bgmUI=function(){const r=_bui.apply(this,arguments);try{const b=$('#bgmBtn');const on=bgmIsPlaying();b.setAttribute('aria-label',on?'배경음악 끄기':'배경음악 켜기');b.removeAttribute('aria-expanded')}catch(e){}return r}}
(function(){const p=$('#bgmPlayer'),sec=$('#pSet .rb-set');if(!p||!sec)return;
  sec.appendChild(p);p.hidden=false;p.classList.add('cyp-in');BGM.list=true;BGM.open=false;try{bgmUI()}catch(e){}})();
(function(){const st=document.createElement('style');st.textContent=`
#bgmPlayer.cyp-in{position:static!important;top:auto!important;right:auto!important;width:auto!important;max-width:none!important;z-index:auto!important;margin:8px 0 0!important;transform:none!important}
#bgmPlayer.cyp-in [data-bgm=close],#bgmPlayer.cyp-in [data-bgm=list]{display:none!important}
#bgmPlayer.cyp-in .cyp-list{max-height:240px;overflow:auto}
#pSet .rb-set .rb-row,#pSet .rb-set>.t-caption{display:none!important}`;document.head.appendChild(st)})();
