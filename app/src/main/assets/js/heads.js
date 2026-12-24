/* ── v152 화면 제목 정리 ──
   · 홈(파티 미니홈피): 「파티 미니홈피」와 설명 대신 미니홈피 이름만 크게. 누르면 그 자리에서 이름 바꾸기(친구 방 구경 중엔 친구 방 이름)
   · 냉장고: 미니홈피 이름 대신 「냉장고 채우기」
   · 소셜: 「지금 업데이트」를 누르면 파티원과 맞추기도 같이 해요(「파티원과 지금 맞추기」 버튼은 숨김) */
const HH=document.querySelector('#pgParty>.phead');
function headPaint(){if(HH){const h=HH.querySelector('h2');if(h&&!h.querySelector('input')){const v=typeof VISIT!=='undefined'&&VISIT;
    const name=v?((typeof VROOM!=='undefined'&&VROOM&&VROOM.name)||'친구 미니홈피'):fridgeName();
    /* v432 친구 방 구경 중에는 큰 제목(방 이름)을 빼요 */
    h.hidden=!!v;h.innerHTML=v?'':`<button type="button" class="fname" aria-label="미니홈피 이름 바꾸기">${esc(name)}<span class="fname-ed" aria-hidden="true">✎</span></button>`}
    const p=HH.querySelector('p');if(p)p.hidden=true}
  const ft=document.querySelector('.side>h2');if(ft&&!ft.querySelector('input'))ft.textContent='냉장고 채우기'}
{const _rf=renderFname;renderFname=function(){const x=_rf.apply(this,arguments);try{headPaint()}catch(e){}return x}}
{const _rt=renderTown;renderTown=function(){const x=_rt.apply(this,arguments);try{headPaint()}catch(e){}return x}}
if(HH)HH.addEventListener('click',e=>{const h=HH.querySelector('h2');if(e.target.closest('.fname')&&h)editFname(h)});
/* editFname이 끝나면 renderFname()을 부르니까 제목이 다시 그려져요 */
document.addEventListener('click',e=>{if(!e.target.closest('#igNow'))return;const g=$('#sshGo');if(g&&typeof PARTY!=='undefined'&&PARTY.id)setTimeout(()=>g.click(),0)},true);
headPaint();
