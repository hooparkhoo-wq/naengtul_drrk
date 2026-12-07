/* ── 메뉴추천 필터를 작게: 모드는 한 줄 칩, 시간·도구·난이도는 한 줄 요약을 눌러 펼쳐요 ── */
(function(){const T=$('#rtools'),F=T&&T.querySelector('.filters');if(!T||!F||$('#rFold'))return;
  T.insertAdjacentHTML('beforeend','<details class="rfold" id="rFold"><summary><span class="rf-sum" id="rfSum"></span><span class="rf-arr" aria-hidden="true">필터 ›</span></summary></details>');
  $('#rFold').appendChild(F);$('#rFold').addEventListener('toggle',()=>playSfx('tap'))})();
function rfPaint(){const s=$('#rfSum');if(!s)return;const all=Object.keys(TOOLS).length,tl=st.tools.size;
  s.textContent=`⏱ ${st.time>=120?'시간 제한 없음':st.time+'분 이내'} · 도구 ${tl===all?'전부':tl+'개'} · 난이도 ${['하','중','상'].filter(d=>st.diff.has(d)).join('·')||'없음'}`}
{const _rr=render;render=function(){const r=_rr.apply(this,arguments);rfPaint();return r}}
rfPaint();
